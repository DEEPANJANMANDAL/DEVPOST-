import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Plus,
  Upload,
  Award,
  ArrowRight,
  CheckCircle2,
  Trash2,
  FileText,
  AlertTriangle,
  Sun,
  Moon,
  Scissors,
  GitMerge,
  RotateCcw,
  Bookmark,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CrossedPistolsCrest, RevolverCylinderBadge, RevolverIcon } from './DetectiveMotifs';
import { ChapterClueBarChart, DynamicArrowFlowGraph, EvidencePieChart } from './DetectiveCharts';
import evidenceSceneImg from '../assets/images/detective_evidence_scene_1797332632081.jpg';
import revolverWatchImg from '../assets/images/revolver_pocketwatch_still_1797332634366.jpg';
import corkDossierImg from '../assets/images/detective_cork_dossier_1797332632951.jpg';
import { Chapter, Investigation, MysteryGenre } from '../types';
import {
  countWords,
  hasExplicitChapterHeadings,
  mergeChapterWithNext,
  segmentManuscriptIntoChapters,
  splitChapterInHalf,
  validateManuscriptInput,
} from '../utils/segmenter';
import { validateMysteryAnalysis } from '../utils/fairnessEngine';

interface DashboardProps {
  investigations: Investigation[];
  activeInvestigation: Investigation;
  isLightReading: boolean;
  onToggleTheme: () => void;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
  onSelectInvestigation: (inv: Investigation, initialTab?: string) => void;
  onSaveInvestigation: (inv: Investigation) => void;
  onLoadStoppedClockDemo: () => void;
  onLoadBlackwoodSample: () => void;
  onOpenProgramme: () => void;
  onOpenLanding: () => void;
  onDeleteInvestigation: (id: string) => void;
  initialShowNewModal?: boolean;
  onClearInitialShowNewModal?: () => void;
}

const GENRES: MysteryGenre[] = [
  'Detective Mystery',
  'Psychological Thriller',
  'Crime Fiction',
  'Murder Mystery',
  'Cozy Mystery',
  'Suspense Thriller',
  'Gothic Mystery',
  'Science Fiction Mystery',
  'Fantasy Mystery',
];

export const Dashboard: React.FC<DashboardProps> = ({
  investigations,
  activeInvestigation,
  isLightReading,
  onToggleTheme,
  isAudioPlaying = false,
  onToggleAudio,
  onSelectInvestigation,
  onSaveInvestigation,
  onLoadStoppedClockDemo,
  onLoadBlackwoodSample,
  onOpenProgramme,
  onOpenLanding,
  onDeleteInvestigation,
  initialShowNewModal = false,
  onClearInitialShowNewModal,
}) => {
  const [showNewModal, setShowNewModal] = useState<boolean>(initialShowNewModal);
  const [filterMode, setFilterMode] = useState<'all' | 'reports'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // New investigation wizard state
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newGenre, setNewGenre] = useState<string>('Detective Mystery');
  const [newText, setNewText] = useState<string>('');
  const [previewChapters, setPreviewChapters] = useState<Chapter[] | null>(null);
  const [hadExplicitHeadings, setHadExplicitHeadings] = useState<boolean>(true);
  const [uploadInfo, setUploadInfo] = useState<string | null>(null);

  // Analysis queue state
  const [isParsingFile, setIsParsingFile] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [progressStage, setProgressStage] = useState<string>('');
  const [completedChaptersCount, setCompletedChaptersCount] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [interruptedState, setInterruptedState] = useState<{
    chapters: Chapter[];
    nextChapterIdx: number;
    accumulated: any[];
  } | null>(null);

  const submittingRef = useRef<boolean>(false);

  const closeModal = () => {
    if (isAnalyzing || isParsingFile) return;
    setShowNewModal(false);
    setErrorMsg('');
    setInterruptedState(null);
    onClearInitialShowNewModal?.();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg('');
    setUploadInfo(null);

    if (file.size === 0) {
      setErrorMsg('The selected file is empty.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('File exceeds the 15 MB limit. Please split or upload a smaller manuscript.');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!['txt', 'md', 'text', 'pdf', 'docx'].includes(ext)) {
      setErrorMsg(`Unsupported file format ".${ext}". Supported formats: TXT, MD, PDF, DOCX.`);
      return;
    }

    if (!newTitle.trim()) {
      setNewTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    setIsParsingFile(true);
    try {
      if (ext === 'txt' || ext === 'md' || ext === 'text') {
        const text = await file.text();
        if (!text.trim()) {
          throw new Error('The uploaded text file is empty.');
        }
        setNewText(text);
        setPreviewChapters(null);
        setUploadInfo(`Loaded ${file.name} (${countWords(text).toLocaleString()} words)`);
      } else {
        // Read binary as base64 and parse on server (PDF / DOCX)
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
        }
        const dataBase64 = btoa(binary);

        const res = await fetch('/api/parse-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, dataBase64 }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Failed to read ${ext.toUpperCase()} file.`);
        }
        setNewText(data.text);
        setPreviewChapters(null);
        setUploadInfo(`Extracted ${data.fileType}: ${file.name} (${Number(data.wordCount).toLocaleString()} words)`);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not read the uploaded manuscript.');
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleSegmentPreview = () => {
    setErrorMsg('');
    const check = validateManuscriptInput(newText);
    if (!check.valid) {
      setErrorMsg(check.error || 'Invalid manuscript.');
      return;
    }
    const explicit = hasExplicitChapterHeadings(newText);
    const segmented = segmentManuscriptIntoChapters(newText, newTitle.trim() || 'Opening');
    setHadExplicitHeadings(explicit);
    setPreviewChapters(segmented);
  };

  const runAnalysisQueue = async (
    chaptersToAnalyze: Chapter[],
    startIdx = 0,
    priorAccumulated: any[] = []
  ) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsAnalyzing(true);
    setErrorMsg('');
    setInterruptedState(null);

    const accumulated = [...priorAccumulated];
    const sharedEvidenceIndex: { clues: any[]; characters: any[] } = {
      clues: [],
      characters: [],
    };

    priorAccumulated.forEach((item) => {
      if (Array.isArray(item?.newClues)) sharedEvidenceIndex.clues.push(...item.newClues);
      if (Array.isArray(item?.characterKnowledge)) sharedEvidenceIndex.characters.push(...item.characterKnowledge);
    });

    try {
      // Stage 1: Progressive chapter-by-chapter pass for multi-chapter or long manuscripts
      if (chaptersToAnalyze.length > 1) {
        for (let i = startIdx; i < chaptersToAnalyze.length; i++) {
          const ch = chaptersToAnalyze[i];
          setCompletedChaptersCount(i);
          setProgressStage(`Analysing Chapter ${ch.number} of ${chaptersToAnalyze.length}: ${ch.title}...`);

          const chRes = await fetch('/api/analyze-chapter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: newTitle.trim(),
              genre: newGenre,
              chapter: ch,
              sharedEvidenceIndex,
            }),
          });
          const chData = await chRes.json();
          if (!chRes.ok) {
            setInterruptedState({
              chapters: chaptersToAnalyze,
              nextChapterIdx: i,
              accumulated,
            });
            throw new Error(chData.error || `Interrupted at Chapter ${ch.number}`);
          }

          accumulated.push({ chapterNumber: ch.number, ...chData });
          if (Array.isArray(chData.newClues)) sharedEvidenceIndex.clues.push(...chData.newClues);
          if (Array.isArray(chData.characterKnowledge)) sharedEvidenceIndex.characters.push(...chData.characterKnowledge);
        }
      }

      setCompletedChaptersCount(chaptersToAnalyze.length);
      setProgressStage('Cross-checking clues, red herrings, and reveal fairness across entire manuscript...');

      // Final synthesis stage
      const synthRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          genre: newGenre,
          chapters: chaptersToAnalyze,
          accumulatedFindings: accumulated.length > 0 ? accumulated : undefined,
        }),
      });
      const synthData = await synthRes.json();
      if (!synthRes.ok) {
        setInterruptedState({
          chapters: chaptersToAnalyze,
          nextChapterIdx: chaptersToAnalyze.length,
          accumulated,
        });
        throw new Error(synthData.error || 'Failed to synthesize fairness report.');
      }

      const validatedAnalysis = validateMysteryAnalysis(synthData, chaptersToAnalyze.length);

      const newInv: Investigation = {
        id: `inv-${Date.now()}`,
        title: newTitle.trim(),
        author: newAuthor.trim() || 'Anonymous Author',
        genre: validatedAnalysis.detectedGenre || newGenre,
        dateCreated: new Date().toISOString().split('T')[0],
        lastModified: new Date().toISOString(),
        chapters: chaptersToAnalyze.map((ch) => {
          const ins = validatedAnalysis.chapterInsights.find((ci) => ci.chapterNumber === ch.number);
          return ins?.summary ? { ...ch, summary: ins.summary } : ch;
        }),
        analysis: validatedAnalysis,
        analysisProgress: {
          status: 'completed',
          currentStage: 'Completed',
          completedChapters: chaptersToAnalyze.length,
          totalChapters: chaptersToAnalyze.length,
        },
        savedReport: true,
      };

      onSaveInvestigation(newInv);
      setShowNewModal(false);
      setNewTitle('');
      setNewAuthor('');
      setNewText('');
      setPreviewChapters(null);
      setUploadInfo(null);
      onClearInitialShowNewModal?.();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Analysis failed. Please verify your connection and Gemini API key.');
    } finally {
      setIsAnalyzing(false);
      setProgressStage('');
      submittingRef.current = false;
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnalyzing || isParsingFile) return;

    const check = validateManuscriptInput(newText);
    if (!check.valid) {
      setErrorMsg(check.error || 'Manuscript text is required.');
      return;
    }
    if (!newTitle.trim()) {
      setErrorMsg('Please enter a manuscript title.');
      return;
    }

    const chaptersToAnalyze =
      previewChapters && previewChapters.length > 0
        ? previewChapters
        : segmentManuscriptIntoChapters(newText, newTitle.trim());

    await runAnalysisQueue(chaptersToAnalyze, 0, []);
  };

  const handleSaveWithoutAI = () => {
    const check = validateManuscriptInput(newText);
    if (!check.valid || !newTitle.trim()) {
      setErrorMsg('Please provide a title and manuscript text before saving.');
      return;
    }
    const chapters =
      previewChapters && previewChapters.length > 0
        ? previewChapters
        : segmentManuscriptIntoChapters(newText, newTitle.trim());

    const draftInv: Investigation = {
      id: `inv-${Date.now()}`,
      title: newTitle.trim(),
      author: newAuthor.trim() || 'Anonymous Author',
      genre: newGenre,
      dateCreated: new Date().toISOString().split('T')[0],
      lastModified: new Date().toISOString(),
      chapters,
      analysis: validateMysteryAnalysis(
        {
          summary: 'Manuscript segmented and saved. Run Re-Analyze inside the workspace when ready for AI clue extraction.',
          fairnessScore: 0,
          scoreBreakdown: {
            clueEstablishment: 0,
            setupPayoffConsistency: 0,
            redHerringResolution: 0,
            revealFairness: 0,
            logicalConsistency: 0,
            characterKnowledgeConsistency: 0,
          },
          clues: [],
          redHerrings: [],
          warnings: [],
          missingClues: [],
          twistLeaks: [],
          chapterInsights: chapters.map((ch) => ({
            chapterNumber: ch.number,
            title: ch.title,
            insight: 'Pending AI analysis.',
            sentiment: 'neutral',
          })),
        },
        chapters.length
      ),
      analysisProgress: {
        status: 'interrupted',
        currentStage: 'Saved without AI analysis',
        completedChapters: 0,
        totalChapters: chapters.length,
      },
      savedReport: false,
    };

    onSaveInvestigation(draftInv);
    setShowNewModal(false);
    setNewTitle('');
    setNewAuthor('');
    setNewText('');
    setPreviewChapters(null);
    setInterruptedState(null);
    onClearInitialShowNewModal?.();
  };

  // Real statistics computed strictly from stored investigations
  const totalStories = investigations.length;
  const totalClues = investigations.reduce((acc, inv) => acc + (inv.analysis?.clues?.length || 0), 0);
  const resolvedPayoffs = investigations.reduce(
    (acc, inv) => acc + (inv.analysis?.clues?.filter((c) => c.status === 'resolved').length || 0),
    0
  );
  const unresolvedHerrings = investigations.reduce(
    (acc, inv) => acc + (inv.analysis?.redHerrings?.filter((rh) => !rh.resolved).length || 0),
    0
  );
  const fairnessIssues = investigations.reduce(
    (acc, inv) =>
      acc +
      (inv.analysis?.warnings?.length || 0) +
      (inv.analysis?.missingClues?.length || 0) +
      (inv.analysis?.twistLeaks?.length || 0),
    0
  );

  const visibleInvestigations =
    filterMode === 'reports' ? investigations.filter((i) => i.savedReport) : investigations;

  return (
    <div
      className="min-h-screen detective-bg font-sans transition-colors"
      style={{ color: 'var(--text-primary)' }}
    >
      {/* Top Header */}
      <header
        className="flex items-center justify-between gap-6 px-6 md:px-8 py-4 border-b backdrop-blur-md sticky top-0 z-20 shadow-lg"
        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
      >
        <button
          type="button"
          onClick={onOpenLanding}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C9A45C]"
        >
          <CrossedPistolsCrest className="w-7 h-7 text-[#C9A45C]" />
          <span className="text-lg font-serif font-bold tracking-wide" style={{ color: 'var(--text-primary)' }}>
            Chekhov&apos;s Gunners
          </span>
        </button>

        <div className="flex items-center gap-2.5 shrink-0">
          {onToggleAudio && (
            <button
              type="button"
              onClick={onToggleAudio}
              className={`px-3 py-2 text-xs font-mono uppercase tracking-wider rounded-lg flex items-center gap-1.5 whitespace-nowrap ${
                isAudioPlaying ? 'btn-brass font-bold' : 'btn-steel'
              }`}
              aria-label={isAudioPlaying ? 'Mute noir suspense score' : 'Play noir suspense score'}
              title="Toggle Suspense Music"
            >
              {isAudioPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden md:inline">{isAudioPlaying ? 'Score On' : 'Noir Score'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="btn-steel p-2 rounded-lg text-xs"
            aria-label={isLightReading ? 'Switch to dark mode' : 'Switch to light reading mode'}
            title={isLightReading ? 'Dark Mode' : 'Light Reading Mode'}
          >
            {isLightReading ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenProgramme}
            className="hidden sm:flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider rounded-lg btn-steel whitespace-nowrap"
          >
            <Award className="w-4 h-4 text-[#E2BD6B]" /> Programme
          </button>

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="btn-brass px-4 py-2 text-xs font-mono uppercase tracking-widest rounded-lg font-bold flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> New Investigation
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Compact Stored Statistics Strip */}
        <section aria-label="Workspace Statistics" className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          <div className="detective-box p-4 rounded-xl space-y-2">
            <div className="note-box px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Stories Analysed</div>
            <span className="text-3xl font-serif font-bold tabular-nums block px-1">{totalStories}</span>
          </div>
          <div className="detective-box p-4 rounded-xl space-y-2">
            <div className="note-box px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Clues Discovered</div>
            <span className="text-3xl font-serif font-bold text-[#E2BD6B] tabular-nums block px-1">{totalClues}</span>
          </div>
          <div className="detective-box p-4 rounded-xl space-y-2">
            <div className="note-box px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Setups Resolved</div>
            <span className="text-3xl font-serif font-bold text-emerald-500 tabular-nums block px-1">{resolvedPayoffs}</span>
          </div>
          <div className="detective-box p-4 rounded-xl space-y-2">
            <div className="note-box px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Unresolved Herrings</div>
            <span className="text-3xl font-serif font-bold text-amber-500 tabular-nums block px-1">{unresolvedHerrings}</span>
          </div>
          <div className="detective-box p-4 rounded-xl col-span-2 md:col-span-1 space-y-2">
            <div className="note-box px-2.5 py-1 rounded text-[11px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Fairness Issues</div>
            <span className="text-3xl font-serif font-bold text-rose-400 tabular-nums block px-1">{fairnessIssues}</span>
          </div>
        </section>

        {/* Visual Case Room Analytics: Pie Chart, Chapter Graph & Dynamic Moving Arrow Flow */}
        <section aria-label="Case Room Visual Analytics" className="mb-10 space-y-6">
          <div className="detective-box rounded-2xl overflow-hidden relative">
            <div className="relative h-28 sm:h-32 w-full bg-[#140F0C] overflow-hidden">
              <img
                src={corkDossierImg}
                alt="Detective evidence wall with pinned photographs and red string"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#120D0B]/95 via-[#120D0B]/75 to-[#120D0B]/40" />
              <div className="absolute inset-0 px-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#E2BD6B] block">
                    Case Room Telemetry · Active Manuscript
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#F7EFE2]">
                    {activeInvestigation.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectInvestigation(activeInvestigation, 'timeline')}
                  className="btn-brass px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-xl font-bold flex items-center gap-2 whitespace-nowrap"
                >
                  Inspect Full Timeline <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EvidencePieChart
              customStats={{
                resolvedClues: resolvedPayoffs,
                unresolvedClues: Math.max(0, totalClues - resolvedPayoffs),
                redHerrings: investigations.reduce(
                  (acc, inv) => acc + (inv.analysis?.redHerrings?.length || 0),
                  0
                ),
                fairnessAlerts: fairnessIssues,
              }}
              title="Portfolio Evidence Pie Chart"
              subtitle={`Aggregated across ${totalStories} stored manuscript${totalStories === 1 ? '' : 's'}.`}
            />
            <ChapterClueBarChart
              investigation={activeInvestigation}
              onSelectChapter={() => onSelectInvestigation(activeInvestigation, 'timeline')}
            />
          </div>

          <DynamicArrowFlowGraph
            investigation={activeInvestigation}
            onSelectChapter={() => onSelectInvestigation(activeInvestigation, 'timeline')}
            title={`Moving Arrow Clue Flow — ${activeInvestigation.title}`}
          />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Investigation History & Saved Reports */}
          <div className="lg:col-span-2 space-y-6">
            <div className="heading-plaque rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2.5">
                  <RevolverIcon className="w-6 h-4 text-[#E2BD6B]" />
                  <h1 className="text-2xl font-serif font-bold">Investigation History</h1>
                </div>
                <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#100D0B] border border-[#C9A45C]/25">
                  <button
                    type="button"
                    onClick={() => setFilterMode('all')}
                    className={`px-3 py-1 text-xs font-mono rounded-md transition-colors ${filterMode === 'all' ? 'btn-brass font-bold' : 'text-[#C2B3A0] hover:text-[#F5ECE0]'}`}
                  >
                    All Cases ({investigations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterMode('reports')}
                    className={`px-3 py-1 text-xs font-mono rounded-md transition-colors ${filterMode === 'reports' ? 'btn-brass font-bold' : 'text-[#C2B3A0] hover:text-[#F5ECE0]'}`}
                  >
                    Saved Reports
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="btn-steel px-3 py-1.5 rounded-lg text-xs font-mono"
              >
                + Upload or Paste Story
              </button>
            </div>

            {visibleInvestigations.length === 0 ? (
              <div className="detective-box p-10 rounded-2xl text-center space-y-3">
                <FileText className="w-8 h-8 text-[#C9A45C] mx-auto" />
                <h2 className="text-lg font-serif font-bold">No saved reports yet</h2>
                <div className="note-box rounded-lg p-3 max-w-md mx-auto">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Open an investigation and save or export a report to see it listed here.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleInvestigations.map((inv) => {
                  const totalWords = inv.chapters.reduce((acc, ch) => acc + ch.wordCount, 0);
                  return (
                    <div
                      key={inv.id}
                      className={`detective-box rounded-2xl overflow-hidden transition-all ${
                        activeInvestigation.id === inv.id ? 'ring-1 ring-[#E2BD6B]/70' : ''
                      }`}
                    >
                      <div className="heading-plaque px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                          <RevolverCylinderBadge className="w-4 h-4 text-[#E2BD6B] shrink-0" />
                          <h2 className="text-lg font-serif font-bold truncate">{inv.title}</h2>
                          {inv.isDemo && (
                            <span className="text-[11px] font-mono text-[#E2BD6B]">· Demonstration</span>
                          )}
                        </div>
                        <span className="text-xs font-mono font-bold text-[#E2BD6B] tabular-nums">
                          Score: {inv.analysis?.fairnessScore ?? 0}%
                        </span>
                      </div>

                      <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="note-box rounded-lg px-3.5 py-2 flex flex-wrap items-center gap-2 text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                          <span>By {inv.author}</span>
                          <span aria-hidden="true">·</span>
                          <span>{inv.genre || 'Detective Mystery'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{inv.chapters.length} Chapters</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{totalWords.toLocaleString()} words</span>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                          {inv.savedReport && (
                            <button
                              type="button"
                              onClick={() => onSelectInvestigation(inv, 'reports')}
                              className="btn-steel px-3 py-2 text-xs font-mono rounded-lg flex items-center gap-1.5"
                              aria-label={`View report for ${inv.title}`}
                            >
                              <Bookmark className="w-3.5 h-3.5 text-[#8CD3DF]" /> Report
                            </button>
                          )}
                          {investigations.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(inv.id)}
                              className="btn-oxblood p-2 rounded-lg"
                              aria-label={`Delete ${inv.title}`}
                              title="Delete Investigation"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onSelectInvestigation(inv)}
                            className="btn-brass px-4 py-2 text-xs font-mono uppercase tracking-wider rounded-xl font-bold flex items-center gap-2 whitespace-nowrap"
                          >
                            Open Case <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Sample Cases & Quick Actions */}
          <div className="space-y-6">
            <div className="detective-box rounded-2xl overflow-hidden">
              <div className="relative aspect-[16/9] w-full bg-[#140F0C] overflow-hidden">
                <img
                  src={revolverWatchImg}
                  alt="Antique revolver and stopped pocket watch on detective desk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18120F] via-[#18120F]/30 to-transparent" />
                <span className="absolute bottom-2.5 left-4 text-[10px] font-mono uppercase tracking-widest text-[#E2BD6B] bg-[#120D0A]/85 border border-[#C9A45C]/40 px-2 py-0.5 rounded">
                  GUIDED 7-CHAPTER DEMO
                </span>
              </div>
              <div className="heading-plaque px-5 py-3.5 flex items-center gap-2">
                <RevolverIcon className="w-5 h-3.5 text-[#E2BD6B]" />
                <h2 className="text-lg font-serif font-bold">The Mystery of the Stopped Clock</h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="note-box rounded-lg p-3.5">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Built-in 7-chapter interactive demonstration featuring a multi-payoff key, a missing vault clue, an unresolved red herring, and an early twist leak.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onLoadStoppedClockDemo}
                  className="btn-brass w-full py-2.5 text-xs font-mono uppercase tracking-wider rounded-xl font-bold"
                >
                  Run Guided Demo
                </button>
              </div>
            </div>

            <div className="detective-box rounded-2xl overflow-hidden">
              <div className="relative aspect-[16/9] w-full bg-[#140F0C] overflow-hidden">
                <img
                  src={evidenceSceneImg}
                  alt="Evidence dossier, pocket watch, flintlock pistol, and magnifying lens"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#18120F] via-[#18120F]/30 to-transparent" />
                <span className="absolute bottom-2.5 left-4 text-[10px] font-mono uppercase tracking-widest text-[#8CD3DF] bg-[#120D0A]/85 border border-[#4E939E]/50 px-2 py-0.5 rounded">
                  94% FAIRNESS BENCHMARK
                </span>
              </div>
              <div className="heading-plaque px-5 py-3.5 flex items-center gap-2">
                <RevolverCylinderBadge className="w-4 h-4 text-[#8CD3DF]" />
                <h2 className="text-lg font-serif font-bold">Murder at Blackwood Manor</h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="note-box rounded-lg p-3.5">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Classic 7-chapter country house mystery demonstrating a 94% fairness score and clean pocket-watch chain.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onLoadBlackwoodSample}
                  className="btn-steel w-full py-2.5 text-xs font-mono uppercase tracking-wider rounded-xl font-semibold"
                >
                  Open Blackwood Manor
                </button>
              </div>
            </div>

            <div className="detective-box rounded-2xl overflow-hidden">
              <div className="heading-plaque px-5 py-3.5">
                <h2 className="text-lg font-serif font-bold">Editorial Principle</h2>
              </div>
              <div className="p-5 space-y-3">
                <div className="note-box rounded-lg p-3.5">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Every AI finding includes a confidence level and supporting passage. You can override, reclassify, or undo any suggestion inside the workspace.
                  </p>
                </div>
                <div className="pt-2 space-y-2 font-mono text-xs text-[#E2BD6B]">
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> Plant it in Act I</div>
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> Track it in Act II</div>
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5" /> Pay it off in Act III</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 text-[#F1E7D5]">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-lg font-serif">Confirm Deletion</h3>
            </div>
            <p className="text-xs text-[#B8A998] leading-relaxed">
              Are you sure you want to delete this investigation and all saved analysis reports? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-3 border-t border-[#2A1D17]">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 text-xs font-mono text-[#B8A998] hover:text-[#F1E7D5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteInvestigation(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 text-xs font-mono font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-lg"
              >
                Delete Investigation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Investigation Modal: Paste / Upload TXT, PDF, DOCX + Chapter Segmentation Preview */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-[#F1E7D5]">
            <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-serif text-[#F1E7D5]">New Manuscript Investigation</h2>
                <span className="text-xs font-mono text-[#C9A45C]">Supports Paste, TXT, MD, PDF, and DOCX</span>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={isAnalyzing || isParsingFile}
                className="px-2 py-1 text-[#B8A998] hover:text-[#F1E7D5] font-mono text-sm disabled:opacity-40"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex-1 overflow-y-auto p-6 space-y-5">
              {errorMsg && (
                <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 font-mono space-y-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                  {interruptedState && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          runAnalysisQueue(
                            interruptedState.chapters,
                            interruptedState.nextChapterIdx,
                            interruptedState.accumulated
                          )
                        }
                        className="px-3 py-1.5 bg-[#C9A45C] text-[#0A0908] font-bold rounded-lg flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Resume from Chapter {Math.min(interruptedState.nextChapterIdx + 1, interruptedState.chapters.length)}
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveWithoutAI}
                        className="px-3 py-1.5 bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] rounded-lg"
                      >
                        Save Segmented Manuscript & Analyse Later
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="inv-title" className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-1.5">
                    Manuscript Title
                  </label>
                  <input
                    id="inv-title"
                    type="text"
                    required
                    disabled={isAnalyzing}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. The Midnight Cipher"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] font-serif text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="inv-author" className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-1.5">
                    Author Name
                  </label>
                  <input
                    id="inv-author"
                    type="text"
                    disabled={isAnalyzing}
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] font-sans text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="inv-genre" className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-1.5">
                    Genre Lens
                  </label>
                  <select
                    id="inv-genre"
                    disabled={isAnalyzing}
                    value={newGenre}
                    onChange={(e) => setNewGenre(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] focus:outline-none focus:border-[#C9A45C] text-sm"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* File Upload */}
              <div className="p-4 rounded-xl bg-[#0A0908] border border-[#2A1D17] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 text-[#C9A45C]" />
                  <div>
                    <span className="text-xs font-mono text-[#F1E7D5] block">
                      {isParsingFile ? 'Extracting manuscript text...' : 'Upload Manuscript File'}
                    </span>
                    <span className="text-[11px] text-[#B8A998]">
                      {uploadInfo || 'Supports TXT, MD, PDF, and DOCX (up to 15 MB)'}
                    </span>
                  </div>
                </div>
                <label className="px-4 py-2 text-xs font-mono uppercase bg-[#211813] hover:bg-[#2A1D17] border border-[#C9A45C]/40 text-[#C9A45C] rounded-lg cursor-pointer transition-colors">
                  Browse File
                  <input
                    type="file"
                    accept=".txt,.md,.text,.pdf,.docx"
                    disabled={isAnalyzing || isParsingFile}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Manuscript Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="inv-text" className="text-xs font-mono uppercase tracking-wider text-[#B8A998]">
                    Manuscript Content ({countWords(newText).toLocaleString()} words)
                  </label>
                  <button
                    type="button"
                    disabled={isAnalyzing || !newText.trim()}
                    onClick={handleSegmentPreview}
                    className="text-xs font-mono text-[#C9A45C] hover:underline disabled:opacity-40"
                  >
                    Preview & Adjust Chapters
                  </button>
                </div>
                <textarea
                  id="inv-text"
                  required
                  rows={6}
                  disabled={isAnalyzing}
                  value={newText}
                  onChange={(e) => {
                    setNewText(e.target.value);
                    if (previewChapters) setPreviewChapters(null);
                  }}
                  placeholder="Paste your story here (e.g., Chapter 1: ... Chapter 2: ...). Missing chapter headings are segmented automatically."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] font-sans text-sm leading-relaxed"
                />
              </div>

              {/* Chapter Segmentation Preview & Manual Adjustment */}
              {previewChapters && (
                <div className="p-4 rounded-xl bg-[#0A0908] border border-[#C9A45C]/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#C9A45C]">
                      Detected {previewChapters.length} Chapter{previewChapters.length === 1 ? '' : 's'}
                      {!hadExplicitHeadings && ' (Auto-segmented — headings missing)'}
                    </span>
                    <span className="text-[#B8A998]">Rename, split, or merge chapters below</span>
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                    {previewChapters.map((ch, idx) => (
                      <div key={ch.number} className="flex items-center gap-2 p-2.5 rounded-lg bg-[#211813] border border-[#2A1D17]">
                        <span className="text-xs font-mono text-[#C9A45C] w-10 shrink-0">Ch.{ch.number}</span>
                        <input
                          type="text"
                          value={ch.title}
                          onChange={(e) => {
                            const next = previewChapters.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            );
                            setPreviewChapters(next);
                          }}
                          className="flex-1 bg-transparent border-b border-[#2A1D17] focus:border-[#C9A45C] text-xs text-[#F1E7D5] px-1 py-0.5 focus:outline-none"
                        />
                        <span className="text-[11px] font-mono text-[#B8A998] tabular-nums shrink-0">{ch.wordCount}w</span>
                        <button
                          type="button"
                          onClick={() => setPreviewChapters(splitChapterInHalf(previewChapters, idx))}
                          title="Split chapter in half"
                          className="p-1 text-[#B8A998] hover:text-[#C9A45C]"
                        >
                          <Scissors className="w-3.5 h-3.5" />
                        </button>
                        {idx < previewChapters.length - 1 && (
                          <button
                            type="button"
                            onClick={() => setPreviewChapters(mergeChapterWithNext(previewChapters, idx))}
                            title="Merge with next chapter"
                            className="p-1 text-[#B8A998] hover:text-[#C9A45C]"
                          >
                            <GitMerge className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Investigation Progress Bar */}
              {isAnalyzing && (
                <div className="p-4 rounded-xl bg-[#0A0908] border border-[#C9A45C]/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#C9A45C] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin" /> {progressStage || 'Conducting investigation...'}
                    </span>
                    <span className="text-[#B8A998] tabular-nums">
                      {completedChaptersCount} / {(previewChapters || segmentManuscriptIntoChapters(newText)).length} chapters
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#2A1D17] overflow-hidden">
                    <div
                      className="h-full bg-[#C9A45C] transition-all"
                      style={{
                        width: `${Math.max(
                          10,
                          Math.round(
                            (completedChaptersCount /
                              Math.max(1, (previewChapters || segmentManuscriptIntoChapters(newText)).length)) *
                              100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#2A1D17]">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={handleSaveWithoutAI}
                  className="text-xs font-mono text-[#B8A998] hover:text-[#F1E7D5] disabled:opacity-40"
                >
                  Save Draft Without AI
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isAnalyzing || isParsingFile}
                    onClick={closeModal}
                    className="px-4 py-2 text-xs font-mono text-[#B8A998] hover:text-[#F1E7D5] disabled:opacity-40"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isAnalyzing || isParsingFile}
                    className="px-6 py-2.5 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
                  >
                    {isAnalyzing ? 'Investigating...' : 'Begin Investigation'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
