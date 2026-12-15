import {
  Achievement,
  CharacterKnowledge,
  Clue,
  ConfidenceLevel,
  FairnessScoreBreakdown,
  Investigation,
  MysteryAnalysis,
  RedHerring,
  SuspectProfile,
  TimelineConnection,
} from '../types';

function clamp(n: number, min: number, max: number): number {
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function normalizeConfidence(val: unknown): ConfidenceLevel {
  if (typeof val === 'string') {
    const lower = val.toLowerCase();
    if (lower === 'high') return 'High';
    if (lower === 'low') return 'Low';
    return 'Medium';
  }
  if (typeof val === 'number') {
    if (val >= 80) return 'High';
    if (val >= 50) return 'Medium';
    return 'Low';
  }
  return 'Medium';
}

export function clampChapter(ch: unknown, maxChapter: number): number {
  const num = typeof ch === 'number' ? Math.round(ch) : parseInt(String(ch || '1'), 10);
  if (Number.isNaN(num) || num < 1) return 1;
  return Math.min(num, Math.max(1, maxChapter));
}

export function calculateSuspectSuspicion(suspect: Omit<SuspectProfile, 'suspicionLevel'>): number {
  let score = 10;
  score += Math.min(45, (suspect.evidenceAgainst?.length || 0) * 15);
  score += Math.min(30, (suspect.contradictions?.length || 0) * 15);
  if (suspect.motive && !suspect.motive.toLowerCase().includes('none') && !suspect.motive.toLowerCase().includes('unknown')) {
    score += 12;
  }
  if (suspect.opportunity && !suspect.opportunity.toLowerCase().includes('none')) {
    score += 10;
  }
  score -= Math.min(30, (suspect.evidenceSupporting?.length || 0) * 10);
  return clamp(score, 0, 100);
}

export function detectKnowledgeInconsistencies(
  knowledgeList: CharacterKnowledge[]
): Array<{ character: string; fact: string; learnedChapter: number; usedChapter: number }> {
  const issues: Array<{ character: string; fact: string; learnedChapter: number; usedChapter: number }> = [];
  for (const ck of knowledgeList) {
    for (const m of ck.milestones) {
      if (typeof m.usedInChapter === 'number' && m.usedInChapter < m.chapter) {
        issues.push({
          character: ck.character,
          fact: m.fact,
          learnedChapter: m.chapter,
          usedChapter: m.usedInChapter,
        });
      } else if (m.isPremature) {
        issues.push({
          character: ck.character,
          fact: m.fact,
          learnedChapter: m.chapter,
          usedChapter: m.usedInChapter ?? m.chapter,
        });
      }
    }
  }
  return issues;
}

export function pruneBrokenConnections(
  connections: TimelineConnection[],
  validEvidenceIds: Set<string>
): TimelineConnection[] {
  return connections.filter(
    (conn) => validEvidenceIds.has(conn.fromId) && validEvidenceIds.has(conn.toId) && conn.fromId !== conn.toId
  );
}

export function validateMysteryAnalysis(raw: any, chapterCount: number): MysteryAnalysis {
  const safeMaxCh = Math.max(1, chapterCount);
  const input = raw && typeof raw === 'object' ? raw : {};

  // Deduplicate and validate clues
  const seenClueIds = new Set<string>();
  const rawClues = Array.isArray(input.clues) ? input.clues : [];
  const clues: Clue[] = [];

  rawClues.forEach((c: any, idx: number) => {
    let id = typeof c?.id === 'string' && c.id.trim() ? c.id.trim() : `c${idx + 1}`;
    while (seenClueIds.has(id)) {
      id = `${id}_${idx + 1}`;
    }
    seenClueIds.add(id);

    const plantedChapter = clampChapter(c?.plantedChapter, safeMaxCh);
    const payoffChapter =
      c?.payoffChapter !== null && c?.payoffChapter !== undefined && c?.payoffChapter !== ''
        ? clampChapter(c.payoffChapter, safeMaxCh)
        : null;

    const validStatuses = ['resolved', 'unresolved', 'red_herring', 'overridden', 'set_aside'];
    const status = validStatuses.includes(c?.status)
      ? c.status
      : payoffChapter !== null
        ? 'resolved'
        : 'unresolved';

    clues.push({
      id,
      title: String(c?.title || `Evidence Item ${idx + 1}`).slice(0, 120),
      category: c?.category || 'physical',
      plantedChapter,
      payoffChapter,
      status,
      description: String(c?.description || 'No description provided.'),
      fairnessNote: String(c?.fairnessNote || 'Editorial fairness check pending.'),
      confidence: normalizeConfidence(c?.confidence),
      quote: typeof c?.quote === 'string' ? c.quote : undefined,
      importance: normalizeConfidence(c?.importance || 'Medium'),
      characters: Array.isArray(c?.characters) ? c.characters.map(String) : [],
      contributesToSolution: Boolean(c?.contributesToSolution ?? (status === 'resolved')),
      sufficientlyEstablished: Boolean(c?.sufficientlyEstablished ?? true),
      uncertain: Boolean(c?.uncertain),
      markedIncorrect: Boolean(c?.markedIncorrect),
    });
  });

  // Deduplicate and validate red herrings
  const seenRhIds = new Set<string>();
  const rawHerrings = Array.isArray(input.redHerrings) ? input.redHerrings : [];
  const redHerrings: RedHerring[] = [];

  rawHerrings.forEach((rh: any, idx: number) => {
    let id = typeof rh?.id === 'string' && rh.id.trim() ? rh.id.trim() : `rh${idx + 1}`;
    while (seenRhIds.has(id) || seenClueIds.has(id)) {
      id = `${id}_${idx + 1}`;
    }
    seenRhIds.add(id);

    redHerrings.push({
      id,
      title: String(rh?.title || `Red Herring ${idx + 1}`).slice(0, 120),
      chapter: clampChapter(rh?.chapter, safeMaxCh),
      description: String(rh?.description || 'Potential misdirection.'),
      whySuspicious: typeof rh?.whySuspicious === 'string' ? rh.whySuspicious : undefined,
      relatedCharacters: Array.isArray(rh?.relatedCharacters) ? rh.relatedCharacters.map(String) : [],
      convincingScore: clamp(Number(rh?.convincingScore ?? 70), 0, 100),
      resolved: Boolean(rh?.resolved),
      resolutionNote: typeof rh?.resolutionNote === 'string' ? rh.resolutionNote : undefined,
      isFair: rh?.isFair !== undefined ? Boolean(rh.isFair) : Boolean(rh?.resolved),
      uncertain: Boolean(rh?.uncertain),
      markedIncorrect: Boolean(rh?.markedIncorrect),
    });
  });

  // Score breakdown
  const sb = input.scoreBreakdown || {};
  const scoreBreakdown: FairnessScoreBreakdown = {
    clueEstablishment: clamp(Number(sb.clueEstablishment ?? 20), 0, 25),
    setupPayoffConsistency: clamp(Number(sb.setupPayoffConsistency ?? 16), 0, 20),
    redHerringResolution: clamp(Number(sb.redHerringResolution ?? 12), 0, 15),
    revealFairness: clamp(Number(sb.revealFairness ?? 16), 0, 20),
    logicalConsistency: clamp(Number(sb.logicalConsistency ?? 8), 0, 10),
    characterKnowledgeConsistency: clamp(Number(sb.characterKnowledgeConsistency ?? 8), 0, 10),
  };

  const breakdownTotal =
    scoreBreakdown.clueEstablishment +
    scoreBreakdown.setupPayoffConsistency +
    scoreBreakdown.redHerringResolution +
    scoreBreakdown.revealFairness +
    scoreBreakdown.logicalConsistency +
    scoreBreakdown.characterKnowledgeConsistency;

  const fairnessScore =
    typeof input.fairnessScore === 'number' && !Number.isNaN(input.fairnessScore)
      ? clamp(input.fairnessScore, 0, 100)
      : breakdownTotal;

  const warnings = (Array.isArray(input.warnings) ? input.warnings : []).map((w: any) => ({
    chapter: clampChapter(w?.chapter, safeMaxCh),
    type: w?.type || 'logic_gap',
    message: String(w?.message || 'Potential structural concern detected.'),
    isIntentionalAmbiguity: Boolean(w?.isIntentionalAmbiguity),
  }));

  const missingClues = (Array.isArray(input.missingClues) ? input.missingClues : []).map((mc: any, idx: number) => ({
    id: mc?.id || `mc${idx + 1}`,
    unsupportedConclusion: String(mc?.unsupportedConclusion || 'Unsupported conclusion'),
    chapter: clampChapter(mc?.chapter, safeMaxCh),
    passage: String(mc?.passage || ''),
    missingInfo: String(mc?.missingInfo || 'Required setup not found in earlier chapters.'),
    suggestedLocation: String(mc?.suggestedLocation || 'Earlier in Act I or II'),
    confidence: normalizeConfidence(mc?.confidence || 'Medium'),
  }));

  const twistLeaks = (Array.isArray(input.twistLeaks) ? input.twistLeaks : []).map((tl: any, idx: number) => ({
    id: tl?.id || `tl${idx + 1}`,
    passage: String(tl?.passage || ''),
    revealChapter: clampChapter(tl?.revealChapter, safeMaxCh),
    leakChapter: tl?.leakChapter ? clampChapter(tl.leakChapter, safeMaxCh) : undefined,
    whyExposes: String(tl?.whyExposes || 'Passage may give away the twist prematurely.'),
    severity: normalizeConfidence(tl?.severity || 'Medium'),
    suggestedRewrite: String(tl?.suggestedRewrite || 'Subtly mask intent while preserving foreshadowing.'),
  }));

  const chapterInsights = (Array.isArray(input.chapterInsights) ? input.chapterInsights : []).map((ci: any, idx: number) => ({
    chapterNumber: clampChapter(ci?.chapterNumber ?? idx + 1, safeMaxCh),
    title: String(ci?.title || `Chapter ${idx + 1}`),
    summary: typeof ci?.summary === 'string' ? ci.summary : undefined,
    insight: String(ci?.insight || 'No specific insights recorded.'),
    sentiment: ['positive', 'warning', 'neutral'].includes(ci?.sentiment) ? ci.sentiment : 'neutral',
  }));

  const suspects: SuspectProfile[] = (Array.isArray(input.suspects) ? input.suspects : []).map((s: any, idx: number) => {
    const base = {
      id: String(s?.id || `sus${idx + 1}`),
      name: String(s?.name || `Suspect ${idx + 1}`),
      motive: String(s?.motive || 'Unknown'),
      opportunity: String(s?.opportunity || 'Unverified'),
      alibi: String(s?.alibi || 'None provided'),
      evidenceAgainst: Array.isArray(s?.evidenceAgainst) ? s.evidenceAgainst.map(String) : [],
      evidenceSupporting: Array.isArray(s?.evidenceSupporting) ? s.evidenceSupporting.map(String) : [],
      contradictions: Array.isArray(s?.contradictions) ? s.contradictions.map(String) : [],
    };
    return {
      ...base,
      suspicionLevel: calculateSuspectSuspicion(base),
    };
  });

  const characterKnowledge: CharacterKnowledge[] = (Array.isArray(input.characterKnowledge) ? input.characterKnowledge : []).map((ck: any) => ({
    character: String(ck?.character || 'Unknown Character'),
    role: String(ck?.role || 'Character'),
    milestones: (Array.isArray(ck?.milestones) ? ck.milestones : []).map((m: any) => ({
      chapter: clampChapter(m?.chapter, safeMaxCh),
      fact: String(m?.fact || ''),
      usedInChapter: typeof m?.usedInChapter === 'number' ? clampChapter(m.usedInChapter, safeMaxCh) : undefined,
      isPremature: Boolean(m?.isPremature),
    })),
  }));

  const validIds = new Set<string>([...clues.map((c) => c.id), ...redHerrings.map((rh) => rh.id)]);
  const rawConns = Array.isArray(input.timelineConnections) ? input.timelineConnections : [];
  const timelineConnections = pruneBrokenConnections(
    rawConns.map((conn: any, idx: number) => ({
      id: String(conn?.id || `conn_${idx + 1}`),
      fromId: String(conn?.fromId || ''),
      toId: String(conn?.toId || ''),
      type: conn?.type || 'Leads to',
      note: typeof conn?.note === 'string' ? conn.note : undefined,
    })),
    validIds
  );

  const setups = Array.isArray(input.setups) ? input.setups : undefined;
  const reveals = Array.isArray(input.reveals) ? input.reveals : undefined;
  const contradictions = Array.isArray(input.contradictions) ? input.contradictions : undefined;
  const recommendations = Array.isArray(input.recommendations) ? input.recommendations : undefined;

  return {
    summary: String(input.summary || 'Manuscript analysis complete. Review clues, setups, and editorial warnings below.'),
    detectedGenre: typeof input.detectedGenre === 'string' ? input.detectedGenre : undefined,
    fairnessScore,
    scoreBreakdown,
    deductionReasons: Array.isArray(input.deductionReasons) ? input.deductionReasons.map(String) : undefined,
    strongestParts: Array.isArray(input.strongestParts) ? input.strongestParts.map(String) : undefined,
    weakestParts: Array.isArray(input.weakestParts) ? input.weakestParts.map(String) : undefined,
    clues,
    redHerrings,
    setups,
    reveals,
    warnings,
    missingClues,
    twistLeaks,
    contradictions,
    characterKnowledge,
    suspects,
    timelineConnections,
    chapterInsights,
    recommendations,
  };
}

export interface UserActionStats {
  overrides: number;
  exports: number;
  whatIfRuns: number;
  timelineEdits: number;
}

export function evaluateAchievements(
  current: Achievement[],
  investigations: Investigation[],
  actions: UserActionStats
): { updated: Achievement[]; newlyUnlocked: Achievement[] } {
  const nonDemoCount = investigations.filter((i) => !i.isDemo).length;
  const totalClues = investigations.reduce((acc, inv) => acc + (inv.analysis?.clues?.length || 0), 0);
  const resolvedClues = investigations.reduce(
    (acc, inv) => acc + (inv.analysis?.clues?.filter((c) => c.status === 'resolved').length || 0),
    0
  );
  const resolvedHerrings = investigations.reduce(
    (acc, inv) => acc + (inv.analysis?.redHerrings?.filter((rh) => rh.resolved).length || 0),
    0
  );
  const maxChapters = investigations.reduce((max, inv) => Math.max(max, inv.chapters.length), 0);
  const totalChapters = investigations.reduce((acc, inv) => acc + inv.chapters.length, 0);
  const maxFairness = investigations.reduce((max, inv) => Math.max(max, inv.analysis?.fairnessScore || 0), 0);
  const missingCluesFound = investigations.reduce((acc, inv) => acc + (inv.analysis?.missingClues?.length || 0), 0);
  const allResolvedInSome = investigations.some(
    (inv) => inv.analysis?.clues?.length > 0 && inv.analysis.clues.every((c) => c.status === 'resolved' || c.status === 'set_aside')
  );
  const multiChapterClue = investigations.some((inv) =>
    inv.analysis?.clues?.some((c) => c.payoffChapter !== null && c.payoffChapter - c.plantedChapter >= 4)
  );

  const unlockConditions: Record<string, { unlocked: boolean; progress?: string }> = {
    'ach-1': { unlocked: investigations.length >= 1 },
    'ach-2': { unlocked: resolvedClues >= 4, progress: `${Math.min(resolvedClues, 4)}/4` },
    'ach-3': { unlocked: resolvedHerrings >= 3, progress: `${Math.min(resolvedHerrings, 3)}/3` },
    'ach-4': { unlocked: maxFairness >= 90 },
    'ach-5': { unlocked: multiChapterClue },
    'ach-6': { unlocked: investigations.length >= 3, progress: `${Math.min(investigations.length, 3)}/3` },
    'ach-7': { unlocked: missingCluesFound >= 1 },
    'ach-8': { unlocked: actions.overrides >= 1, progress: `${Math.min(actions.overrides, 3)}/3` },
    'ach-9': { unlocked: nonDemoCount >= 1 },
    'ach-10': { unlocked: maxFairness === 100 },
    'ach-11': { unlocked: maxChapters >= 7 },
    'ach-12': { unlocked: totalChapters >= 10, progress: `${Math.min(totalChapters, 10)}/10` },
    'ach-13': { unlocked: actions.timelineEdits >= 1 },
    'ach-14': { unlocked: allResolvedInSome },
    'ach-15': { unlocked: actions.exports >= 1, progress: `${Math.min(actions.exports, 5)}/5` },
    'ach-16': { unlocked: actions.whatIfRuns >= 1 },
    'ach-17': { unlocked: totalClues >= 5, progress: `${Math.min(totalClues, 5)}/5` },
    'ach-19': { unlocked: resolvedClues >= 1 },
  };

  const newlyUnlocked: Achievement[] = [];
  const temp = current.map((ach) => {
    const cond = unlockConditions[ach.id];
    if (!cond) return ach;
    const nowUnlocked = ach.unlocked || cond.unlocked;
    if (nowUnlocked && !ach.unlocked) {
      newlyUnlocked.push({ ...ach, unlocked: true, progress: cond.progress ?? ach.progress });
    }
    return {
      ...ach,
      unlocked: nowUnlocked,
      progress: cond.progress ?? ach.progress,
    };
  });

  // Grand Detective (ach-18): unlock if all other 18 are unlocked
  const othersUnlocked = temp.filter((a) => a.id !== 'ach-18' && a.unlocked).length;
  const updated = temp.map((ach) => {
    if (ach.id !== 'ach-18') return ach;
    const grandUnlocked = ach.unlocked || othersUnlocked >= 18;
    if (grandUnlocked && !ach.unlocked) {
      newlyUnlocked.push({ ...ach, unlocked: true, progress: '18/18' });
    }
    return { ...ach, unlocked: grandUnlocked, progress: `${othersUnlocked}/18` };
  });

  return { updated, newlyUnlocked };
}
