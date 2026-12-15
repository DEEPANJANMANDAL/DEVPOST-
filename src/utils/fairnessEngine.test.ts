import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSuspectSuspicion,
  detectKnowledgeInconsistencies,
  pruneBrokenConnections,
  validateMysteryAnalysis,
  evaluateAchievements,
} from './fairnessEngine';
import { INITIAL_ACHIEVEMENTS, SAMPLE_INVESTIGATION } from '../data/sampleMystery';

test('validateMysteryAnalysis normalizes malformed AI JSON and deduplicates IDs', () => {
  const raw = {
    summary: 'Valid summary',
    fairnessScore: 140, // out of range
    clues: [
      { id: 'c1', title: 'Watch', plantedChapter: 99, payoffChapter: 2, confidence: 95 },
      { id: 'c1', title: 'Duplicate ID Key', plantedChapter: -3, confidence: 'low' },
    ],
    redHerrings: [
      { id: 'c1', title: 'Colliding ID Herring', chapter: 5, convincingScore: 150, resolved: false },
    ],
    timelineConnections: [
      { id: 't1', fromId: 'c1', toId: 'nonexistent', type: 'Leads to' },
      { id: 't2', fromId: 'c1', toId: 'c1_2', type: 'Supports' },
    ],
  };

  const validated = validateMysteryAnalysis(raw, 5);
  assert.equal(validated.fairnessScore, 100);
  assert.equal(validated.clues.length, 2);
  assert.notEqual(validated.clues[0].id, validated.clues[1].id);
  assert.equal(validated.clues[0].plantedChapter, 5); // clamped to chapterCount
  assert.equal(validated.clues[1].plantedChapter, 1); // clamped to 1
  assert.equal(validated.clues[0].confidence, 'High');
  assert.equal(validated.clues[1].confidence, 'Low');
  assert.notEqual(validated.redHerrings[0].id, 'c1');
  assert.equal(validated.redHerrings[0].convincingScore, 100);
  // Broken connection t1 should be pruned; valid connection t2 kept
  assert.equal(validated.timelineConnections?.length, 1);
  assert.equal(validated.timelineConnections?.[0].id, 't2');
});

test('calculateSuspectSuspicion derives score from manuscript evidence', () => {
  const highSuspect = calculateSuspectSuspicion({
    id: 's1',
    name: 'Dr. Sterling',
    motive: 'Debt & forged deeds',
    opportunity: 'Was in the house',
    alibi: 'Contradicted',
    evidenceAgainst: ['Muddy hem', 'Watch winding habit', 'Safe combination'],
    evidenceSupporting: [],
    contradictions: ['Claimed he never went outside'],
  });
  const lowSuspect = calculateSuspectSuspicion({
    id: 's2',
    name: 'Visitor',
    motive: 'None',
    opportunity: 'None',
    alibi: 'Verified at train station',
    evidenceAgainst: [],
    evidenceSupporting: ['Train ticket', 'Stationmaster witness'],
    contradictions: [],
  });
  assert.ok(highSuspect > 75);
  assert.ok(lowSuspect < 20);
});

test('detectKnowledgeInconsistencies flags facts used before learned', () => {
  const issues = detectKnowledgeInconsistencies([
    {
      character: 'Lady Margaret',
      role: 'Witness',
      milestones: [
        { chapter: 5, fact: 'Victim died of arsenic', usedInChapter: 3 },
        { chapter: 2, fact: 'Front door was locked', usedInChapter: 4 },
      ],
    },
  ]);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].character, 'Lady Margaret');
  assert.equal(issues[0].usedChapter, 3);
  assert.equal(issues[0].learnedChapter, 5);
});

test('pruneBrokenConnections removes dangling references', () => {
  const valid = new Set(['c1', 'c2']);
  const pruned = pruneBrokenConnections(
    [
      { id: '1', fromId: 'c1', toId: 'c2', type: 'Supports' },
      { id: '2', fromId: 'c1', toId: 'deleted', type: 'Leads to' },
      { id: '3', fromId: 'c1', toId: 'c1', type: 'Supports' },
    ],
    valid
  );
  assert.equal(pruned.length, 1);
  assert.equal(pruned[0].id, '1');
});

test('evaluateAchievements dynamically unlocks badges on user progress', () => {
  const base = INITIAL_ACHIEVEMENTS.map((a) => ({ ...a, unlocked: false }));
  const { updated, newlyUnlocked } = evaluateAchievements(
    base,
    [{ ...SAMPLE_INVESTIGATION, isDemo: false }],
    { overrides: 1, exports: 1, whatIfRuns: 1, timelineEdits: 1 }
  );
  assert.ok(newlyUnlocked.length >= 5);
  assert.equal(updated.find((a) => a.id === 'ach-1')?.unlocked, true);
  assert.equal(updated.find((a) => a.id === 'ach-4')?.unlocked, true);
  assert.equal(updated.find((a) => a.id === 'ach-8')?.unlocked, true);
});
