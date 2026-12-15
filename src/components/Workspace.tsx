import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  ArrowLeft,
  Shield,
  Award,
  AlertTriangle,
  HelpCircle,
  Eye,
  RefreshCw,
  Sliders,
  Flame,
  Bot,
  Users,
  Cpu,
  Edit3,
  Compass,
  Search,
  Undo2,
  Redo2,
  Sun,
  Moon,
  Link2,
  BookOpen,
  Play,
  SkipForward,
  CheckCircle2,
  Download,
  Printer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DynamicMovingArrow, RevolverIcon } from './DetectiveMotifs';
import {
  ChapterClueBarChart,
  DynamicArrowFlowGraph,
  EvidencePieChart,
  FairnessRadarChart,
} from './DetectiveCharts';
import { Clue, ConnectionType, Investigation, TimelineConnection } from '../types';
import { CopilotDrawer } from './CopilotDrawer';
import { InvestigationBoard } from './InvestigationBoard';
import { CharacterKnowledgeTracker } from './CharacterKnowledgeTracker';
import { SuspectTracker } from './SuspectTracker';
import { WhatIfSimulator } from './WhatIfSimulator';
import { MysteryEditorModal } from './MysteryEditorModal';
import { GenreSelector } from './GenreSelector';
import { GlobalSearchModal } from './GlobalSearchModal';
import { countWords } from '../utils/segmenter';
import { pruneBrokenConnections, validateMysteryAnalysis } from '../utils/fairnessEngine';

export type WorkspaceTab = 'manuscript' | 'clues' | 'herrings' | 'timeline' | 'warnings' | 'reports';

interface WorkspaceProps {
  investigation: Investigation;
  initialTab?: WorkspaceTab;
  initialModule?: string | null;
  demoWalkthroughActive?: boolean;
  isLightReading: boolean;
  onToggleTheme: () => void;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
  onDismissDemoWalkthrough?: () => void;
  onBackToDashboard: () => void;
  onOpenProgramme: () => void;
  onOpenShortcuts: () => void;
  onUpdateInvestigation: (updated: Investigation, actionType?: 'override' | 'export' | 'whatif' | 'timeline') => void;
}

const DEMO_STEPS = [
  { step: 1, title: '1. Open Sample Manuscript', tab: 'manuscript' as WorkspaceTab, chapterIdx: 0, detail: 'Inspecting "The Mystery of the Stopped Clock" (7 chapters).' },
  { step: 2, title: '2. AI Investigation Scan', tab: 'manuscript' as WorkspaceTab, chapterIdx: 0, detail: 'Scanning all 7 chapters for setups, clues, motives, and spoilers.' },
  { step: 3, title: '3. Extract Planted Clues', tab: 'clues' as WorkspaceTab, chapterIdx: 0, detail: 'Extracted the Antique Silver Key with multi-chapter payoffs (Ch. 1 -> Ch. 6 & 7).' },
  { step: 4, title: '4. Build Evidence Timeline', tab: 'timeline' as WorkspaceTab, chapterIdx: 0, detail: 'Mapped chronological clue chains with directional golden connectors.' },
  { step: 5, title: '5. Highlight Missing Clue', tab: 'warnings' as WorkspaceTab, chapterIdx: 5, detail: 'Flagged Ch. 6: Julian knows the vault combination with no prior setup.' },
  { step: 6, title: '6. Show Unresolved Red Herring', tab: 'herrings' as WorkspaceTab, chapterIdx: 3, detail: 'Flagged Ch. 4: Butler Thomas’s muddy boots are never explained.' },
  { step: 7, title: '7. Explain Early Reveal Leak', tab: 'warnings' as WorkspaceTab, chapterIdx: 1, detail: 'Flagged Ch. 2: Narration prematurely reveals Julian is the mastermind.' },
  { step: 8, title: '8. Display Fairness Scorecard', tab: 'reports' as WorkspaceTab, chapterIdx: 6, detail: 'Transparent 74/100 editorial estimate with concrete rewrite guidance.' },
];

export const Workspace: React.FC<WorkspaceProps> = ({
  investigation,
  initialTab = 'manuscript',
  initialModule = null,
  demoWalkthroughActive = false,
  isLightReading,
  onToggleTheme,
  isAudioPlaying = false,
  onToggleAudio,
  onDismissDemoWalkthrough,
  onBackToDashboard,
  onOpenProgramme,
  onOpenShortcuts,
  onUpdateInvestigation,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [mobilePane, setMobilePane] = useState<'chapters' | 'center' | 'assistant'>('center');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState<number>(0);
  const [focusedClueIndex, setFocusedClueIndex] = useState<number>(0);
  const [selectedClue, setSelectedClue] = useState<Clue | null>(investigation.analysis?.clues?.[0] || null);
  const [isEditingChapter, setIsEditingChapter] = useState<boolean>(false);
  const [chapterSearch, setChapterSearch] = useState<string>('');
  const [isReanalyzing, setIsReanalyzing] = useState<boolean>(false);
  const [reanalyzeError, setReanalyzeError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Undo / Redo stacks
  const [undoStack, setUndoStack] = useState<Investigation[]>([]);
  const [redoStack, setRedoStack] = useState<Investigation[]>([]);

  // Guided demo walkthrough state
  const [demoStepIdx, setDemoStepIdx] = useState<number>(0);
  const [demoAutoPlaying, setDemoAutoPlaying] = useState<boolean>(demoWalkthroughActive);

  // Advanced drawers & modals
  const [showCopilot, setShowCopilot] = useState<boolean>(initialModule === 'copilot');
  const [showBoard, setShowBoard] = useState<boolean>(initialModule === 'board');
  const [showKnowledgeTracker, setShowKnowledgeTracker] = useState<boolean>(initialModule === 'characters');
  const [showSuspectTracker, setShowSuspectTracker] = useState<boolean>(initialModule === 'suspects');
  const [showSimulator, setShowSimulator] = useState<boolean>(initialModule === 'whatif');
  const [showEditor, setShowEditor] = useState<boolean>(false);
  const [showGenreSelector, setShowGenreSelector] = useState<boolean>(initialModule === 'genre');
  const [showGlobalSearch, setShowGlobalSearch] = useState<boolean>(false);

  // Timeline filters & connection creator
  const [timelineChapterFilter, setTimelineChapterFilter] = useState<string>('all');
  const [timelineTypeFilter, setTimelineTypeFilter] = useState<string>('all');
  const [timelineStatusFilter, setTimelineStatusFilter] = useState<string>('all');
  const [timelineCharacterFilter, setTimelineCharacterFilter] = useState<string>('all');
  const [savedFilterPreset, setSavedFilterPreset] = useState<string>('');
  const [newConnFrom, setNewConnFrom] = useState<string>('');
  const [newConnTo, setNewConnTo] = useState<string>('');
  const [newConnType, setNewConnType] = useState<ConnectionType>('Leads to');

  const currentChapter = investigation.chapters[selectedChapterIndex] || investigation.chapters[0];
  const clues = investigation.analysis?.clues || [];
  const herrings = investigation.analysis?.redHerrings || [];

  const showNotice = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3200);
  };

  // Sync initialModule / initialTab when changed from landing feature cards
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!initialModule) return;
    if (initialModule === 'copilot') setShowCopilot(true);
    else if (initialModule === 'board') setShowBoard(true);
    else if (initialModule === 'characters') setShowKnowledgeTracker(true);
    else if (initialModule === 'suspects') setShowSuspectTracker(true);
    else if (initialModule === 'whatif') setShowSimulator(true);
    else if (initialModule === 'genre') setShowGenreSelector(true);
  }, [initialModule]);

  // Guided demo auto-advance
  useEffect(() => {
    if (!demoWalkthroughActive || !demoAutoPlaying) return;
    const step = DEMO_STEPS[demoStepIdx];
    if (step) {
      setActiveTab(step.tab);
      setSelectedChapterIndex(Math.min(investigation.chapters.length - 1, step.chapterIdx));
    }
    if (demoStepIdx >= DEMO_STEPS.length - 1) {
      setDemoAutoPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setDemoStepIdx((prev) => Math.min(DEMO_STEPS.length - 1, prev + 1));
    }, 1800);
    return () => clearTimeout(timer);
  }, [demoWalkthroughActive, demoAutoPlaying, demoStepIdx, investigation.chapters.length]);

  const applyWithUndo = (
    updated: Investigation,
    actionType?: 'override' | 'export' | 'whatif' | 'timeline'
  ) => {
    setUndoStack((prev) => [...prev.slice(-19), investigation]);
    setRedoStack([]);
    onUpdateInvestigation({ ...updated, lastModified: new Date().toISOString() }, actionType);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, investigation]);
    onUpdateInvestigation(previous);
    showNotice('Undid last change.');
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, investigation]);
    onUpdateInvestigation(next);
    showNotice('Redid change.');
  };

  const handleOverrideClueStatus = (clueId: string, newStatus: Clue['status']) => {
    const updatedClues = clues.map((c) => (c.id === clueId ? { ...c, status: newStatus } : c));
    const updated: Investigation = {
      ...investigation,
      analysis: { ...investigation.analysis, clues: updatedClues },
    };
    applyWithUndo(updated, 'override');
    if (selectedClue?.id === clueId) {
      setSelectedClue({ ...selectedClue, status: newStatus });
    }
    showNotice(`Updated clue status to "${newStatus.replace('_', ' ')}".`);
  };

  const handleMarkClueIncorrect = (clueId: string) => {
    const updatedClues = clues.map((c) =>
      c.id === clueId ? { ...c, markedIncorrect: !c.markedIncorrect, status: !c.markedIncorrect ? ('set_aside' as const) : c.status } : c
    );
    applyWithUndo(
      { ...investigation, analysis: { ...investigation.analysis, clues: updatedClues } },
      'override'
    );
    showNotice('Recorded editorial feedback on AI finding.');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(targetTag)) return;

      if (e.key === 'Escape') {
        setShowCopilot(false);
        setShowBoard(false);
        setShowKnowledgeTracker(false);
        setShowSuspectTracker(false);
        setShowSimulator(false);
        setShowEditor(false);
        setShowGenreSelector(false);
        setShowGlobalSearch(false);
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        onOpenShortcuts();
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        setShowGlobalSearch(true);
        return;
      }

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (activeTab === 'clues' && clues.length > 0) {
          const nextIdx = Math.min(clues.length - 1, focusedClueIndex + 1);
          setFocusedClueIndex(nextIdx);
          setSelectedClue(clues[nextIdx]);
        } else {
          setSelectedChapterIndex((prev) => Math.min(investigation.chapters.length - 1, prev + 1));
        }
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeTab === 'clues' && clues.length > 0) {
          const prevIdx = Math.max(0, focusedClueIndex - 1);
          setFocusedClueIndex(prevIdx);
          setSelectedClue(clues[prevIdx]);
        } else {
          setSelectedChapterIndex((prev) => Math.max(0, prev - 1));
        }
      } else if (e.key === 'ArrowLeft') {
        setSelectedChapterIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight') {
        setSelectedChapterIndex((prev) => Math.min(investigation.chapters.length - 1, prev + 1));
      } else if (e.key === 'Enter' && activeTab === 'clues' && clues[focusedClueIndex]) {
        const clue = clues[focusedClueIndex];
        setSelectedClue(clue);
        setSelectedChapterIndex(Math.max(0, Math.min(investigation.chapters.length - 1, clue.plantedChapter - 1)));
        setActiveTab('manuscript');
      } else if ((e.key === 'f' || e.key === 'F') && selectedClue) {
        handleOverrideClueStatus(selectedClue.id, 'resolved');
      } else if ((e.key === 'x' || e.key === 'X') && selectedClue) {
        handleOverrideClueStatus(selectedClue.id, 'set_aside');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, clues, focusedClueIndex, investigation.chapters.length, onOpenShortcuts, selectedClue]);

  const handleReanalyze = async () => {
    if (isReanalyzing) return;
    setIsReanalyzing(true);
    setReanalyzeError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: investigation.title,
          genre: investigation.genre,
          chapters: investigation.chapters,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }
      const validated = validateMysteryAnalysis(data, investigation.chapters.length);
      applyWithUndo({
        ...investigation,
        analysis: validated,
        savedReport: true,
      });
      showNotice('AI Detective analysis updated.');
    } catch (err: any) {
      setReanalyzeError(err?.message || 'Could not complete AI re-analysis.');
    } finally {
      setIsReanalyzing(false);
    }
  };

  const handleChapterContentChange = (newContent: string) => {
    const updatedChapters = investigation.chapters.map((ch, idx) =>
      idx === selectedChapterIndex ? { ...ch, content: newContent, wordCount: countWords(newContent) } : ch
    );
    applyWithUndo({ ...investigation, chapters: updatedChapters });
  };

  const handleAddTimelineConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConnFrom || !newConnTo || newConnFrom === newConnTo) return;
    const existing = investigation.analysis?.timelineConnections || [];
    const validIds = new Set([...clues.map((c) => c.id), ...herrings.map((rh) => rh.id)]);
    const next: TimelineConnection[] = pruneBrokenConnections(
      [
        ...existing,
        {
          id: `tc_${Date.now()}`,
          fromId: newConnFrom,
          toId: newConnTo,
          type: newConnType,
        },
      ],
      validIds
    );
    applyWithUndo(
      { ...investigation, analysis: { ...investigation.analysis, timelineConnections: next } },
      'timeline'
    );
    setNewConnFrom('');
    setNewConnTo('');
    showNotice('Added timeline connection.');
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(investigation, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `${investigation.title.replace(/\s+/g, '_')}_report.json`;
    a.click();
    onUpdateInvestigation({ ...investigation, savedReport: true }, 'export');
    showNotice('Exported full JSON report.');
  };

  const handleExportMarkdown = () => {
    const a = investigation.analysis;
    const md = [
      `# ${investigation.title} — Chekhov's Gunners Report`,
      `Author: ${investigation.author} | Genre: ${investigation.genre}`,
      `Editorial Fairness Estimate: ${a.fairnessScore}/100`,
      '',
      `## Executive Summary`,
      a.summary,
      '',
      `## Clues (${a.clues.length})`,
      ...a.clues.map((c) => `- **${c.title}** (Ch. ${c.plantedChapter} -> Payoff Ch. ${c.payoffChapter ?? 'Pending'}) [${c.status}] — ${c.description}`),
      '',
      `## Missing Clue Warnings (${a.missingClues.length})`,
      ...a.missingClues.map((m) => `- Ch. ${m.chapter}: ${m.unsupportedConclusion} (Suggested: ${m.suggestedLocation})`),
      '',
      `## Red Herrings (${a.redHerrings.length})`,
      ...a.redHerrings.map((r) => `- **${r.title}** (Ch. ${r.chapter}) — Resolved: ${r.resolved ? 'Yes' : 'No'}`),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${investigation.title.replace(/\s+/g, '_')}_report.md`;
    link.click();
    URL.revokeObjectURL(url);
    onUpdateInvestigation({ ...investigation, savedReport: true }, 'export');
    showNotice('Downloaded Markdown report.');
  };

  const chapterInsight = investigation.analysis?.chapterInsights?.find(
    (ci) => ci.chapterNumber === currentChapter?.number
  );

  const chapterClues = clues.filter(
    (c) => c.plantedChapter === currentChapter?.number || c.payoffChapter === currentChapter?.number
  );
  const chapterHerrings = herrings.filter((rh) => rh.chapter === currentChapter?.number);

  const allCharacters = useMemo(() => {
    const set = new Set<string>();
    clues.forEach((c) => c.characters?.forEach((ch) => set.add(ch)));
    herrings.forEach((rh) => rh.relatedCharacters?.forEach((ch) => set.add(ch)));
    return Array.from(set);
  }, [clues, herrings]);

  const breakdown = investigation.analysis?.scoreBreakdown || {
    clueEstablishment: 20,
    setupPayoffConsistency: 16,
    redHerringResolution: 12,
    revealFairness: 16,
    logicalConsistency: 8,
    characterKnowledgeConsistency: 8,
  };

  // Helper to highlight clue & red-herring quotes inline in chapter text
  const renderHighlightedParagraph = (paragraph: string) => {
    const highlights: Array<{ text: string; kind: 'clue' | 'payoff' | 'herring'; label: string }> = [];
    chapterClues.forEach((c) => {
      if (c.quote && paragraph.toLowerCase().includes(c.quote.toLowerCase())) {
        highlights.push({
          text: c.quote,
          kind: c.payoffChapter === currentChapter?.number ? 'payoff' : 'clue',
          label: c.title,
        });
      }
    });
    if (chapterSearch.trim() && paragraph.toLowerCase().includes(chapterSearch.trim().toLowerCase())) {
      highlights.push({ text: chapterSearch.trim(), kind: 'herring', label: 'Search match' });
    }

    if (highlights.length === 0) return paragraph;

    const target = highlights[0];
    const idx = paragraph.toLowerCase().indexOf(target.text.toLowerCase());
    if (idx === -1) return paragraph;

    const before = paragraph.slice(0, idx);
    const match = paragraph.slice(idx, idx + target.text.length);
    const after = paragraph.slice(idx + target.text.length);

    const highlightClass =
      target.kind === 'payoff'
        ? 'bg-emerald-500/20 border-b border-emerald-400 px-1 rounded-xs'
        : target.kind === 'herring'
          ? 'bg-amber-500/25 border-b border-amber-400 px-1 rounded-xs'
          : 'bg-[#C9A45C]/25 border-b border-[#C9A45C] px-1 rounded-xs';

    return (
      <>
        {before}
        <mark className={highlightClass} title={target.label}>
          {match}
        </mark>
        {after}
      </>
    );
  };

  const activeDemoStep = DEMO_STEPS[demoStepIdx];

  return (
    <div
      className="min-h-screen detective-bg font-sans flex flex-col h-screen overflow-hidden transition-colors"
      style={{ color: 'var(--text-primary)' }}
    >
      {/* Top Workspace Bar */}
      <header
        className="flex items-center justify-between gap-2 md:gap-4 px-3 md:px-6 py-3 border-b shrink-0 shadow-md"
        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-hidden">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="btn-steel p-2 rounded-lg shrink-0"
            aria-label="Back to Dashboard"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="flex items-center gap-2 min-w-0">
              <RevolverIcon className="w-5 h-3.5 text-[#E2BD6B] hidden sm:block shrink-0" />
              <h1 className="text-sm sm:text-base font-serif font-bold truncate">{investigation.title}</h1>
              {investigation.isDemo && (
                <span className="text-[11px] font-mono text-[#E2BD6B] shrink-0 whitespace-nowrap hidden sm:inline">· Demo</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] font-mono whitespace-nowrap truncate" style={{ color: 'var(--text-secondary)' }}>
              <span className="hidden sm:inline">{investigation.genre || 'Detective Mystery'}</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-[#E2BD6B] tabular-nums">Score {investigation.analysis?.fairnessScore ?? 0}%</span>
              <span className="hidden md:inline" aria-hidden="true">·</span>
              <span className="hidden md:inline">Autosaved</span>
            </div>
          </div>
        </div>

        {/* Workspace Module Launchers */}
        <div className="hidden xl:flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={() => setShowCopilot(true)} className="btn-brass px-2.5 py-1.5 text-xs font-mono rounded-lg font-bold flex items-center gap-1.5 whitespace-nowrap">
            <Bot className="w-3.5 h-3.5" /> Copilot
          </button>
          <button type="button" onClick={() => setShowBoard(true)} className="btn-steel px-2.5 py-1.5 text-xs font-mono rounded-lg flex items-center gap-1.5 whitespace-nowrap">
            <Compass className="w-3.5 h-3.5 text-[#8CD3DF]" /> Board
          </button>
          <button type="button" onClick={() => setShowKnowledgeTracker(true)} className="btn-steel px-2.5 py-1.5 text-xs font-mono rounded-lg flex items-center gap-1.5 whitespace-nowrap">
            <Users className="w-3.5 h-3.5 text-[#8CD3DF]" /> Characters
          </button>
          <button type="button" onClick={() => setShowSuspectTracker(true)} className="btn-steel px-2.5 py-1.5 text-xs font-mono rounded-lg flex items-center gap-1.5 whitespace-nowrap">
            <Shield className="w-3.5 h-3.5 text-amber-300" /> Suspects
          </button>
          <button type="button" onClick={() => setShowSimulator(true)} className="btn-steel px-2.5 py-1.5 text-xs font-mono rounded-lg flex items-center gap-1.5 whitespace-nowrap">
            <Cpu className="w-3.5 h-3.5 text-[#8CD3DF]" /> What-if
          </button>
          <button type="button" onClick={() => setShowEditor(true)} className="btn-steel px-2.5 py-1.5 text-xs font-mono rounded-lg flex items-center gap-1.5 whitespace-nowrap">
            <Edit3 className="w-3.5 h-3.5 text-[#E2BD6B]" /> AI Editor
          </button>
          <button type="button" onClick={() => setShowGenreSelector(true)} className="btn-steel px-2.5 py-1.5 text-xs font-mono rounded-lg flex items-center gap-1.5 whitespace-nowrap">
            <Sliders className="w-3.5 h-3.5 text-[#E2BD6B]" /> Genre
          </button>
        </div>

        {/* Utility Icons */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleAudio && (
            <button
              type="button"
              onClick={onToggleAudio}
              className={`p-2 rounded-lg ${isAudioPlaying ? 'btn-brass' : 'btn-steel'}`}
              aria-label={isAudioPlaying ? 'Mute noir suspense score' : 'Play noir suspense score'}
              title="Toggle Noir Suspense Score"
            >
              {isAudioPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowGlobalSearch(true)}
            className="btn-steel p-2 rounded-lg"
            aria-label="Global Search"
            title="Search all findings (/)"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="hidden sm:inline-flex btn-steel p-2 rounded-lg disabled:opacity-35"
            aria-label="Undo"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="hidden sm:inline-flex btn-steel p-2 rounded-lg disabled:opacity-35"
            aria-label="Redo"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn-steel p-2 rounded-lg"
            aria-label={isLightReading ? 'Switch to dark mode' : 'Switch to light reading mode'}
            title="Toggle Dark/Light Reading Mode"
          >
            {isLightReading ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleReanalyze}
            disabled={isReanalyzing}
            className="btn-brass px-3 py-1.5 text-xs font-mono font-bold rounded-lg flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
            title="Re-run AI Analysis"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReanalyzing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isReanalyzing ? 'Analysing...' : 'Re-Analyse'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="btn-steel p-2 rounded-lg"
            aria-label="Keyboard Shortcuts"
            title="Keyboard Shortcuts (?)"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Primary Workspace Sub-Navigation Tabs (Story / Report / Investigation Modules) */}
      <nav
        aria-label="Workspace Sections"
        className="border-b px-3 md:px-6 py-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 shrink-0"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
          {[
            { id: 'manuscript', label: 'Story' },
            { id: 'clues', label: `Clues (${clues.length})` },
            { id: 'herrings', label: `Red Herrings (${herrings.length})` },
            { id: 'timeline', label: 'Timeline' },
            { id: 'warnings', label: `Warnings (${(investigation.analysis?.missingClues?.length || 0) + (investigation.analysis?.twistLeaks?.length || 0)})` },
            { id: 'reports', label: 'Report' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as WorkspaceTab);
                setMobilePane('center');
              }}
              className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id ? 'btn-brass font-bold' : 'hover:bg-white/5'
              }`}
              style={activeTab !== tab.id ? { color: 'var(--text-secondary)' } : undefined}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Mobile pane switcher — always visible without horizontal scrolling */}
        <div className="flex lg:hidden items-center justify-between gap-1.5 pt-1.5 border-t text-[11px] font-mono shrink-0" style={{ borderColor: 'var(--border-hairline)' }}>
          <button
            type="button"
            onClick={() => setMobilePane('chapters')}
            className={`flex-1 py-1.5 rounded-lg text-center ${mobilePane === 'chapters' ? 'btn-brass font-bold' : 'btn-steel'}`}
          >
            Chapters
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('center')}
            className={`flex-1 py-1.5 rounded-lg text-center ${mobilePane === 'center' ? 'btn-brass font-bold' : 'btn-steel'}`}
          >
            View
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('assistant')}
            className={`flex-1 py-1.5 rounded-lg text-center ${mobilePane === 'assistant' ? 'btn-brass font-bold' : 'btn-steel'}`}
          >
            Detective
          </button>
        </div>
      </nav>

      {/* Guided Demonstration Banner (when Demo is active) */}
      {demoWalkthroughActive && activeDemoStep && (
        <div className="bg-[#2A1D17] border-b border-[#C9A45C]/40 px-4 md:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[#C9A45C] font-bold uppercase">Interactive Demo</span>
            <span className="font-serif text-sm text-[#F1E7D5]">{activeDemoStep.title}:</span>
            <span className="text-[#B8A998]">{activeDemoStep.detail}</span>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <button
              type="button"
              onClick={() => setDemoAutoPlaying((p) => !p)}
              className="px-2.5 py-1 rounded bg-[#0A0908] border border-[#C9A45C]/40 text-[#C9A45C] flex items-center gap-1"
            >
              <Play className="w-3 h-3" /> {demoAutoPlaying ? 'Pause' : 'Auto-Play'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDemoAutoPlaying(false);
                const next = (demoStepIdx + 1) % DEMO_STEPS.length;
                setDemoStepIdx(next);
                setActiveTab(DEMO_STEPS[next].tab);
                setSelectedChapterIndex(Math.min(investigation.chapters.length - 1, DEMO_STEPS[next].chapterIdx));
              }}
              className="px-2.5 py-1 rounded bg-[#C9A45C] text-[#0A0908] font-bold flex items-center gap-1"
            >
              Next <SkipForward className="w-3 h-3" />
            </button>
            {onDismissDemoWalkthrough && (
              <button type="button" onClick={onDismissDemoWalkthrough} className="px-2 py-1 text-[#B8A998] hover:text-[#F1E7D5]">
                Exit Demo
              </button>
            )}
          </div>
        </div>
      )}

      {/* Status & Error Banners */}
      {notification && (
        <div className="bg-[#C9A45C] text-[#0A0908] px-4 py-1.5 text-xs font-mono font-bold text-center shrink-0">
          {notification}
        </div>
      )}
      {reanalyzeError && (
        <div className="bg-rose-950/90 border-b border-rose-500/40 text-rose-200 px-4 py-2 text-xs font-mono flex items-center justify-between shrink-0">
          <span>{reanalyzeError}</span>
          <button type="button" onClick={handleReanalyze} className="underline text-[#C9A45C]">Retry</button>
        </div>
      )}

      {/* Main Three-Panel Investigation Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT SIDEBAR: Chapters & Quick Navigation */}
        <aside
          className={`${mobilePane === 'chapters' ? 'flex w-full' : 'hidden'} lg:flex lg:w-72 border-r flex-col shrink-0`}
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-hairline)' }}>
            <span className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Chapters ({investigation.chapters.length})
            </span>
            <span className="text-[10px] font-mono text-[#C9A45C]">J / K</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {investigation.chapters.map((ch, idx) => (
              <button
                key={ch.number}
                type="button"
                onClick={() => {
                  setSelectedChapterIndex(idx);
                  setActiveTab('manuscript');
                  setMobilePane('center');
                }}
                className={`w-full text-left p-3 rounded-xl transition-all border ${
                  selectedChapterIndex === idx
                    ? 'border-[#C9A45C]'
                    : 'border-transparent hover:border-[#C9A45C]/30'
                }`}
                style={{
                  backgroundColor: selectedChapterIndex === idx ? 'var(--bg-card)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between text-[11px] font-mono mb-0.5">
                  <span className="text-[#C9A45C]">Ch. {ch.number}</span>
                  <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>{ch.wordCount} words</span>
                </div>
                <div className="text-sm font-serif font-semibold truncate">{ch.title}</div>
              </button>
            ))}

            {/* Quick Mobile Module Links */}
            <div className="pt-4 mt-4 border-t space-y-1 xl:hidden" style={{ borderColor: 'var(--border-hairline)' }}>
              <span className="text-[10px] font-mono uppercase px-2 block mb-1" style={{ color: 'var(--text-secondary)' }}>Tools</span>
              <button type="button" onClick={() => setShowCopilot(true)} className="w-full text-left px-3 py-2 text-xs font-mono rounded-lg hover:bg-[#2A1D17] flex items-center gap-2">
                <Bot className="w-3.5 h-3.5 text-[#C9A45C]" /> AI Detective Copilot
              </button>
              <button type="button" onClick={() => setShowBoard(true)} className="w-full text-left px-3 py-2 text-xs font-mono rounded-lg hover:bg-[#2A1D17] flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-[#C9A45C]" /> Evidence Board
              </button>
              <button type="button" onClick={() => setShowKnowledgeTracker(true)} className="w-full text-left px-3 py-2 text-xs font-mono rounded-lg hover:bg-[#2A1D17] flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-[#C9A45C]" /> Character Knowledge
              </button>
              <button type="button" onClick={() => setShowSuspectTracker(true)} className="w-full text-left px-3 py-2 text-xs font-mono rounded-lg hover:bg-[#2A1D17] flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-[#C9A45C]" /> Suspect Tracker
              </button>
              <button type="button" onClick={() => setShowSimulator(true)} className="w-full text-left px-3 py-2 text-xs font-mono rounded-lg hover:bg-[#2A1D17] flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-[#C9A45C]" /> What-If Simulator
              </button>
              <button type="button" onClick={() => setShowEditor(true)} className="w-full text-left px-3 py-2 text-xs font-mono rounded-lg hover:bg-[#2A1D17] flex items-center gap-2">
                <Edit3 className="w-3.5 h-3.5 text-[#C9A45C]" /> AI Mystery Editor
              </button>
              <button type="button" onClick={() => setShowGenreSelector(true)} className="w-full text-left px-3 py-2 text-xs font-mono rounded-lg hover:bg-[#2A1D17] flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-[#C9A45C]" /> Genre Lens
              </button>
            </div>
          </div>

          <div className="p-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex justify-between text-[11px] font-mono mb-1.5">
              <span style={{ color: 'var(--text-secondary)' }}>Editorial Fairness</span>
              <span className="text-[#C9A45C] tabular-nums">{investigation.analysis?.fairnessScore ?? 0}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#2A1D17] overflow-hidden">
              <div className="bg-[#C9A45C] h-full" style={{ width: `${investigation.analysis?.fairnessScore ?? 0}%` }} />
            </div>
          </div>
        </aside>

        {/* CENTRE PANEL */}
        <main className={`${mobilePane === 'center' ? 'flex' : 'hidden'} lg:flex flex-1 flex-col overflow-y-auto p-6 md:p-8`}>
          {/* STORY / MANUSCRIPT VIEWER & EDITOR */}
          {activeTab === 'manuscript' && currentChapter && (
            <div className="max-w-3xl mx-auto w-full space-y-6">
              <div className="heading-plaque rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-[#E2BD6B] block mb-1">
                    Chapter {currentChapter.number} of {investigation.chapters.length}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-serif font-bold">{currentChapter.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label="Filter text in current chapter"
                    value={chapterSearch}
                    onChange={(e) => setChapterSearch(e.target.value)}
                    placeholder="Find in chapter..."
                    className="px-3 py-1.5 rounded-lg border text-xs bg-[#110D0B] focus:outline-none focus:border-[#C9A45C]"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setIsEditingChapter((e) => !e)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-lg ${
                      isEditingChapter ? 'btn-brass font-bold' : 'btn-steel'
                    }`}
                  >
                    {isEditingChapter ? 'Done Editing' : 'Edit Text'}
                  </button>
                </div>
              </div>

              {isEditingChapter ? (
                <textarea
                  aria-label="Edit chapter content"
                  rows={16}
                  value={currentChapter.content}
                  onChange={(e) => handleChapterContentChange(e.target.value)}
                  className="w-full p-5 rounded-xl border font-serif text-base leading-relaxed focus:outline-none focus:border-[#C9A45C]"
                  style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                />
              ) : (
                <div className="detective-box rounded-2xl p-6 md:p-8 font-serif leading-relaxed space-y-5 text-lg">
                  {currentChapter.content.split('\n\n').map((para, pIdx) => (
                    <p key={pIdx}>{renderHighlightedParagraph(para)}</p>
                  ))}
                </div>
              )}

              {/* Highlighted Clues & Herrings in this chapter */}
              {(chapterClues.length > 0 || chapterHerrings.length > 0) && (
                <div className="mt-8 detective-box rounded-2xl overflow-hidden">
                  <div className="heading-plaque px-5 py-3">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#E2BD6B] font-bold">
                      Evidence & Misdirection in Chapter {currentChapter.number}
                    </h3>
                  </div>
                  <div className="p-5 space-y-2.5">
                    {chapterClues.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedClue(c);
                          setMobilePane('assistant');
                        }}
                        className="w-full text-left p-4 rounded-xl border hover:border-[#C9A45C]/60 transition-all flex items-center justify-between gap-4"
                        style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-hairline)' }}
                      >
                        <div>
                          <div className="text-xs font-mono text-[#C9A45C] mb-0.5">
                            {c.plantedChapter === currentChapter.number ? 'Clue Planted' : 'Payoff'} · Confidence: {c.confidence}
                          </div>
                          <div className="text-sm font-serif font-semibold">{c.title}</div>
                          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{c.description}</p>
                        </div>
                        <span className="text-xs font-mono text-[#C9A45C] shrink-0">{c.status}</span>
                      </button>
                    ))}
                    {chapterHerrings.map((rh) => (
                      <div
                        key={rh.id}
                        className="p-4 rounded-xl border border-amber-600/35"
                        style={{ backgroundColor: 'var(--bg-primary)' }}
                      >
                        <div className="text-xs font-mono text-amber-400 mb-0.5">
                          Red Herring · {rh.resolved ? 'Resolved' : 'Unresolved'}
                        </div>
                        <div className="text-sm font-serif font-semibold">{rh.title}</div>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{rh.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CLUES TAB */}
          {activeTab === 'clues' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="heading-plaque rounded-xl px-5 py-4 space-y-2.5">
                <h2 className="text-2xl font-serif font-bold" title="Chekhov's Gun: A seemingly minor detail introduced early that becomes essential later.">
                  Chekhov&apos;s Gun Inventory
                </h2>
                <div className="note-box rounded-lg px-3.5 py-2">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    Press J/K to focus, F to mark payoff, X to set aside, Enter to jump to passage. It suggests; the writer decides.
                  </p>
                </div>
              </div>

              {clues.length === 0 ? (
                <div className="p-10 rounded-2xl border text-center space-y-2" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                  <p className="text-sm font-serif">No clues extracted yet.</p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    If your story has no mystery clues or hasn't been analysed yet, click Re-Analyse above.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {clues.map((c, idx) => {
                    const isFocused = idx === focusedClueIndex;
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          setFocusedClueIndex(idx);
                          setSelectedClue(c);
                        }}
                        className={`p-6 rounded-2xl border space-y-4 transition-all ${
                          isFocused ? 'border-[#C9A45C]' : ''
                        }`}
                        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: isFocused ? '#C9A45C' : 'var(--border-hairline)' }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 text-xs font-mono text-[#C9A45C] mb-1">
                              <span>{c.id.toUpperCase()}</span>
                              <span>·</span>
                              <span>{c.category || 'clue'}</span>
                              <span>·</span>
                              <span>Confidence: {c.confidence}</span>
                              {c.uncertain && <span>· Uncertain</span>}
                              {c.markedIncorrect && <span className="text-rose-400">· Marked Incorrect</span>}
                            </div>
                            <h3 className="text-lg font-serif font-semibold">{c.title}</h3>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-mono">
                            <span>Planted: Ch. {c.plantedChapter}</span>
                            <span>→</span>
                            <span className="text-[#C9A45C]">Payoff: Ch. {c.payoffChapter ?? 'Pending'}</span>
                          </div>
                        </div>

                        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{c.description}</p>
                        {c.quote && (
                          <p className="text-xs font-mono text-[#C9A45C] p-3 rounded-xl border italic" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-hairline)' }}>
                            “{c.quote}”
                          </p>
                        )}
                        <p className="text-xs font-mono p-3 rounded-xl border" style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}>
                          <strong>Fairness Note:</strong> {c.fairnessNote}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t text-xs font-mono" style={{ borderColor: 'var(--border-hairline)' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChapterIndex(Math.max(0, Math.min(investigation.chapters.length - 1, c.plantedChapter - 1)));
                              setActiveTab('manuscript');
                            }}
                            className="text-[#C9A45C] hover:underline flex items-center gap-1"
                          >
                            <BookOpen className="w-3.5 h-3.5" /> Open Ch. {c.plantedChapter} Passage
                          </button>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOverrideClueStatus(c.id, 'resolved')}
                              className={`px-2.5 py-1 rounded ${c.status === 'resolved' ? 'bg-emerald-600 text-white font-bold' : 'border'}`}
                              style={c.status !== 'resolved' ? { borderColor: 'var(--border-hairline)' } : undefined}
                            >
                              Payoff (F)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOverrideClueStatus(c.id, 'unresolved')}
                              className={`px-2.5 py-1 rounded ${c.status === 'unresolved' ? 'bg-amber-600 text-white font-bold' : 'border'}`}
                              style={c.status !== 'unresolved' ? { borderColor: 'var(--border-hairline)' } : undefined}
                            >
                              Unresolved
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOverrideClueStatus(c.id, 'red_herring')}
                              className={`px-2.5 py-1 rounded ${c.status === 'red_herring' ? 'bg-[#C9A45C] text-[#0A0908] font-bold' : 'border'}`}
                              style={c.status !== 'red_herring' ? { borderColor: 'var(--border-hairline)' } : undefined}
                            >
                              Red Herring
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOverrideClueStatus(c.id, 'set_aside')}
                              className={`px-2.5 py-1 rounded ${c.status === 'set_aside' ? 'bg-slate-600 text-white font-bold' : 'border'}`}
                              style={c.status !== 'set_aside' ? { borderColor: 'var(--border-hairline)' } : undefined}
                            >
                              Set Aside (X)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMarkClueIncorrect(c.id)}
                              className="px-2.5 py-1 rounded border text-rose-400 hover:border-rose-500"
                              style={{ borderColor: 'var(--border-hairline)' }}
                            >
                              {c.markedIncorrect ? 'Unmark Incorrect' : 'Mark Incorrect'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* RED HERRINGS TAB */}
          {activeTab === 'herrings' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="pb-5 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                <h2 className="text-2xl font-serif" title="Red Herring: A misleading detail or false trail designed to divert suspicion.">
                  Red Herrings & False Leads
                </h2>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  Tracks how convincingly false leads operate and flags unresolved distractions.
                </p>
              </div>

              {herrings.length === 0 ? (
                <div className="p-10 rounded-2xl border text-center space-y-2" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                  <p className="text-sm font-serif">No red herrings detected in this manuscript.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {herrings.map((rh) => (
                    <div key={rh.id} className="p-6 rounded-2xl border space-y-3" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-lg font-serif font-semibold">{rh.title}</h3>
                        <span className={`text-xs font-mono ${rh.resolved ? 'text-emerald-400' : 'text-amber-400'}`}>
                          Chapter {rh.chapter} · {rh.resolved ? 'Resolved' : 'Unresolved Red Herring'}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{rh.description}</p>
                      {rh.whySuspicious && (
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <strong>Why Suspicious:</strong> {rh.whySuspicious}
                        </p>
                      )}
                      {rh.resolutionNote && (
                        <p className="text-xs font-mono text-[#C9A45C]">
                          <strong>Resolution:</strong> {rh.resolutionNote}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs font-mono" style={{ borderColor: 'var(--border-hairline)' }}>
                        <span className="tabular-nums">Convincing Score: {rh.convincingScore}%</span>
                        <span>{rh.isFair === false ? 'Flagged: Potentially Unfair Misdirection' : 'Fair Misdirection'}</span>
                        {rh.uncertain && <span className="text-amber-400">Authorial Intention Uncertain</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* INTERACTIVE CLUE TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="pb-5 border-b space-y-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-2xl font-serif">Interactive Clue Timeline</h2>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Chronological chapter trace with animated golden evidence links, filters, and connection builder.
                    </p>
                  </div>
                  {savedFilterPreset && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimelineChapterFilter('all');
                        setTimelineTypeFilter('all');
                        setTimelineStatusFilter('all');
                        setTimelineCharacterFilter('all');
                        setSavedFilterPreset('');
                      }}
                      className="text-xs font-mono text-[#C9A45C] hover:underline"
                    >
                      Clear Saved Filter ({savedFilterPreset})
                    </button>
                  )}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <select
                    aria-label="Filter timeline by chapter"
                    value={timelineChapterFilter}
                    onChange={(e) => setTimelineChapterFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}
                  >
                    <option value="all">All Chapters</option>
                    {investigation.chapters.map((ch) => (
                      <option key={ch.number} value={String(ch.number)}>Chapter {ch.number}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Filter timeline by type"
                    value={timelineTypeFilter}
                    onChange={(e) => setTimelineTypeFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}
                  >
                    <option value="all">All Types</option>
                    <option value="clues">Clues & Payoffs</option>
                    <option value="herrings">Red Herrings</option>
                    <option value="reveals">Reveals</option>
                  </select>
                  <select
                    aria-label="Filter timeline by status"
                    value={timelineStatusFilter}
                    onChange={(e) => setTimelineStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="resolved">Resolved</option>
                    <option value="unresolved">Unresolved</option>
                  </select>
                  {allCharacters.length > 0 && (
                    <select
                      aria-label="Filter timeline by character"
                      value={timelineCharacterFilter}
                      onChange={(e) => setTimelineCharacterFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border"
                      style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}
                    >
                      <option value="all">All Characters</option>
                      {allCharacters.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSavedFilterPreset(`${timelineTypeFilter}/${timelineStatusFilter}`);
                      showNotice('Filter preset saved.');
                    }}
                    className="px-2.5 py-1.5 rounded-lg border text-[#C9A45C]"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    Save Filter
                  </button>
                </div>

                {/* Add Missing Connection Form */}
                {clues.length >= 2 && (
                  <form onSubmit={handleAddTimelineConnection} className="p-3 rounded-xl border flex flex-wrap items-center gap-2 text-xs font-mono" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                    <Link2 className="w-3.5 h-3.5 text-[#C9A45C]" />
                    <select aria-label="From evidence" value={newConnFrom} onChange={(e) => setNewConnFrom(e.target.value)} className="px-2 py-1 rounded bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5]">
                      <option value="">From evidence...</option>
                      {clues.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                    <select aria-label="Link type" value={newConnType} onChange={(e) => setNewConnType(e.target.value as ConnectionType)} className="px-2 py-1 rounded bg-[#0A0908] border border-[#2A1D17] text-[#C9A45C]">
                      <option value="Leads to">Leads to</option>
                      <option value="Supports">Supports</option>
                      <option value="Resolves">Resolves</option>
                      <option value="Contradicts">Contradicts</option>
                      <option value="Misleads">Misleads</option>
                      <option value="Depends on">Depends on</option>
                    </select>
                    <select aria-label="To evidence" value={newConnTo} onChange={(e) => setNewConnTo(e.target.value)} className="px-2 py-1 rounded bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5]">
                      <option value="">To evidence...</option>
                      {[...clues, ...herrings].map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                    </select>
                    <button type="submit" disabled={!newConnFrom || !newConnTo || newConnFrom === newConnTo} className="px-3 py-1 rounded bg-[#C9A45C] text-[#0A0908] font-bold disabled:opacity-40">
                      Link
                    </button>
                  </form>
                )}
              </div>

              {/* Visual Moving-Arrow Flow Graph across Chapters */}
              <DynamicArrowFlowGraph
                investigation={investigation}
                onSelectChapter={(chNum) => {
                  setSelectedChapterIndex(Math.max(0, Math.min(investigation.chapters.length - 1, chNum - 1)));
                  setActiveTab('manuscript');
                }}
                title="Interactive Moving-Arrow Clue Graph"
              />

              {/* Chronological Nodes with Golden Spine & Dynamic Moving Arrows */}
              <div className="relative pl-12 space-y-5">
                <div
                  className="absolute left-[22px] top-3 bottom-3 w-[2px] border-l-2 border-dashed border-[#C9A45C]/45 pointer-events-none"
                  aria-hidden="true"
                />

                {investigation.chapters.map((ch, chIdx) => {
                  if (timelineChapterFilter !== 'all' && String(ch.number) !== timelineChapterFilter) return null;

                  const chClues = clues.filter((c) => {
                    const matchCh = c.plantedChapter === ch.number || c.payoffChapter === ch.number;
                    const matchStatus = timelineStatusFilter === 'all' || c.status === timelineStatusFilter;
                    const matchChar = timelineCharacterFilter === 'all' || (c.characters || []).includes(timelineCharacterFilter);
                    return matchCh && matchStatus && matchChar;
                  });
                  const chHerrings = herrings.filter((rh) => {
                    const matchCh = rh.chapter === ch.number;
                    const matchStatus = timelineStatusFilter === 'all' || (timelineStatusFilter === 'resolved' ? rh.resolved : !rh.resolved);
                    const matchChar = timelineCharacterFilter === 'all' || (rh.relatedCharacters || []).includes(timelineCharacterFilter);
                    return matchCh && matchStatus && matchChar;
                  });
                  const chReveals = (investigation.analysis?.reveals || []).filter((rev) => rev.chapter === ch.number);

                  const showClues = timelineTypeFilter === 'all' || timelineTypeFilter === 'clues';
                  const showHerrings = timelineTypeFilter === 'all' || timelineTypeFilter === 'herrings';
                  const showReveals = timelineTypeFilter === 'all' || timelineTypeFilter === 'reveals';

                  return (
                    <div key={ch.number} className="relative space-y-3">
                      <div className="absolute -left-10 top-4 w-5 h-5 rounded-full bg-[#C9A45C] text-[#0A0908] font-mono text-[10px] font-bold flex items-center justify-center shadow">
                        {ch.number}
                      </div>

                      <div className="detective-box p-5 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChapterIndex(ch.number - 1);
                              setActiveTab('manuscript');
                            }}
                            className="text-[#C9A45C] hover:underline font-semibold"
                          >
                            {ch.title}
                          </button>
                          <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>{ch.wordCount} words</span>
                        </div>

                        {showClues &&
                          chClues.map((c) => {
                            const isPayoff = c.payoffChapter === ch.number;
                            return (
                              <div
                                key={`${c.id}-${ch.number}`}
                                onClick={() => setSelectedClue(c)}
                                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-wrap items-center justify-between gap-2 ${
                                  isPayoff ? 'border-emerald-500/40' : c.status === 'unresolved' ? 'border-amber-500/40' : 'border-[#C9A45C]/30'
                                }`}
                                style={{ backgroundColor: 'var(--bg-primary)' }}
                              >
                                <div>
                                  <span className={`text-[10px] font-mono uppercase block ${isPayoff ? 'text-emerald-400' : 'text-[#C9A45C]'}`}>
                                    {isPayoff ? 'Payoff / Resolution' : 'Clue Planted'} · {c.status}
                                  </span>
                                  <span className="text-sm font-serif font-semibold">{c.title}</span>
                                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{c.description}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedChapterIndex(ch.number - 1);
                                    setActiveTab('manuscript');
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-mono rounded border text-[#C9A45C]"
                                  style={{ borderColor: 'var(--border-hairline)' }}
                                >
                                  Open Passage
                                </button>
                              </div>
                            );
                          })}

                        {showHerrings &&
                          chHerrings.map((rh) => (
                            <div key={rh.id} className="p-3.5 rounded-xl border border-amber-500/40 text-xs" style={{ backgroundColor: 'var(--bg-primary)' }}>
                              <span className="font-mono text-amber-400 block mb-0.5">
                                Red Herring · {rh.resolved ? 'Resolved' : 'Unresolved'}
                              </span>
                              <div className="text-sm font-serif font-semibold">{rh.title}</div>
                              <p className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>{rh.description}</p>
                            </div>
                          ))}

                        {showReveals &&
                          chReveals.map((rev) => (
                            <div key={rev.id} className="p-3.5 rounded-xl border border-blue-500/40 text-xs" style={{ backgroundColor: 'var(--bg-primary)' }}>
                              <span className="font-mono text-blue-400 block mb-0.5">Reveal ({rev.type})</span>
                              <div className="text-sm font-serif font-semibold">{rev.title}</div>
                              <p className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>{rev.description}</p>
                            </div>
                          ))}

                        {(!showClues || chClues.length === 0) &&
                          (!showHerrings || chHerrings.length === 0) &&
                          (!showReveals || chReveals.length === 0) && (
                            <p className="text-xs italic" style={{ color: 'var(--text-secondary)' }}>
                              No matching clue milestones in this chapter.
                            </p>
                          )}
                      </div>
                      {chIdx < investigation.chapters.length - 1 && (
                        <div className="flex justify-start pl-4">
                          <DynamicMovingArrow direction="down" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* WARNINGS, MISSING CLUES & TWIST LEAKAGE */}
          {activeTab === 'warnings' && (
            <div className="max-w-4xl mx-auto w-full space-y-8">
              <div className="heading-plaque rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="text-2xl font-serif font-bold">Missing Clue Detector & Twist Leakage</h2>
                  <div className="note-box rounded-lg px-3.5 py-2">
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      Editorial fairness warnings and spoiler-leak alerts backed by chapter references.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEditor(true)}
                  className="btn-brass px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" /> Suggest Fix in AI Editor
                </button>
              </div>

              {/* Missing Clues */}
              <div className="space-y-4">
                <h3 className="text-lg font-serif text-[#C9A45C]">Missing Clues (Fair-Play Check)</h3>
                {investigation.analysis?.missingClues?.length > 0 ? (
                  investigation.analysis.missingClues.map((mc, idx) => (
                    <div key={idx} className="p-6 rounded-2xl bg-amber-950/20 border border-amber-600/40 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono text-amber-400">
                        <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> FAIRNESS WARNING · Chapter {mc.chapter}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedChapterIndex(Math.max(0, mc.chapter - 1));
                            setActiveTab('manuscript');
                          }}
                          className="underline"
                        >
                          Jump to Ch. {mc.chapter}
                        </button>
                      </div>
                      <h4 className="text-base font-serif font-semibold">Unsupported Conclusion: “{mc.unsupportedConclusion}”</h4>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        <strong>Missing Information:</strong> {mc.missingInfo}
                      </p>
                      {mc.passage && (
                        <p className="text-xs font-mono text-amber-200 bg-[#0A0908] p-3 rounded-xl border border-amber-900/40 italic">
                          Passage: “{mc.passage}”
                        </p>
                      )}
                      <p className="text-xs font-mono text-[#C9A45C]">
                        <strong>Suggested Location:</strong> {mc.suggestedLocation}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 rounded-2xl border text-xs" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}>
                    No missing clue warnings detected.
                  </div>
                )}
              </div>

              {/* Twist Leaks */}
              <div className="space-y-4 pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                <h3 className="text-lg font-serif text-[#C9A45C]">Twist Leakage Detector</h3>
                {investigation.analysis?.twistLeaks?.length > 0 ? (
                  investigation.analysis.twistLeaks.map((tl, idx) => (
                    <div key={idx} className="p-6 rounded-2xl bg-rose-950/20 border border-rose-600/40 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono text-rose-400">
                        <span className="flex items-center gap-2">
                          <Flame className="w-4 h-4" /> TWIST LEAK · Severity: {tl.severity} · Reveal Ch. {tl.revealChapter}
                        </span>
                        {tl.leakChapter && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChapterIndex(Math.max(0, tl.leakChapter! - 1));
                              setActiveTab('manuscript');
                            }}
                            className="underline"
                          >
                            Jump to Ch. {tl.leakChapter}
                          </button>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        <strong>Why it exposes the twist:</strong> {tl.whyExposes}
                      </p>
                      {tl.passage && (
                        <p className="text-xs font-mono text-rose-200 bg-[#0A0908] p-3 rounded-xl border border-rose-900/40 italic">
                          “{tl.passage}”
                        </p>
                      )}
                      <p className="text-xs font-mono text-[#C9A45C]">
                        <strong>Suggested Rewrite Approach:</strong> {tl.suggestedRewrite}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 rounded-2xl border text-xs" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}>
                    No premature twist leaks detected.
                  </div>
                )}
              </div>

              {/* Continuity Warnings */}
              {investigation.analysis?.warnings?.length > 0 && (
                <div className="space-y-3 pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                  <h3 className="text-lg font-serif text-[#C9A45C]">Logic & Continuity Notes</h3>
                  {investigation.analysis.warnings.map((w, idx) => (
                    <div key={idx} className="p-4 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                      <span className="font-mono text-amber-400 block mb-1">Chapter {w.chapter} · {w.type}</span>
                      <p style={{ color: 'var(--text-secondary)' }}>{w.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REPORTS & EXPORT CENTRE */}
          {activeTab === 'reports' && (
            <div className="max-w-4xl mx-auto w-full space-y-8">
              <div className="pb-5 border-b flex flex-wrap items-center justify-between gap-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div>
                  <h2 className="text-2xl font-serif">Mystery Fairness Report & Export Centre</h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    AI-generated editorial estimate — not an objective literary measurement.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 no-print">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="px-3.5 py-2 rounded-xl border text-xs font-mono flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)', color: '#C9A45C' }}
                  >
                    <Download className="w-3.5 h-3.5" /> Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    className="px-3.5 py-2 rounded-xl border text-xs font-mono flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)', color: '#C9A45C' }}
                  >
                    <Download className="w-3.5 h-3.5" /> Export Markdown
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateInvestigation({ ...investigation, savedReport: true }, 'export');
                      window.print();
                    }}
                    className="px-4 py-2 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl text-xs font-mono font-bold flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                </div>
              </div>

              {/* Overall Scorecard */}
              <div className="p-6 rounded-2xl border flex flex-wrap items-center justify-between gap-4" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                <div>
                  <span className="text-xs font-mono text-[#C9A45C] uppercase block">Editorial Fairness Estimate</span>
                  <h3 className="text-xl font-serif">{investigation.title}</h3>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {investigation.chapters.length} Chapters · {investigation.chapters.reduce((a, b) => a + b.wordCount, 0).toLocaleString()} words · {investigation.genre}
                  </p>
                </div>
                <div className="text-4xl font-serif font-bold text-[#C9A45C] tabular-nums">
                  {investigation.analysis?.fairnessScore ?? 0}/100
                </div>
              </div>

              {/* Visual Analytics Grid: Pie Chart, Fairness Radar & Chapter Bar Graph */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <EvidencePieChart
                  investigation={investigation}
                  title="Manuscript Evidence Composition"
                  subtitle="Proportions of resolved payoffs, pending clues, red herrings, and warnings."
                />
                <FairnessRadarChart investigation={investigation} />
              </div>

              <ChapterClueBarChart
                investigation={investigation}
                onSelectChapter={(chNum) => {
                  setSelectedChapterIndex(Math.max(0, Math.min(investigation.chapters.length - 1, chNum - 1)));
                  setActiveTab('manuscript');
                }}
              />

              {/* 6-Category Transparent Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: 'Clue Establishment', val: breakdown.clueEstablishment, max: 25 },
                  { label: 'Setup & Payoff Consistency', val: breakdown.setupPayoffConsistency, max: 20 },
                  { label: 'Red-Herring Resolution', val: breakdown.redHerringResolution, max: 15 },
                  { label: 'Reveal Fairness', val: breakdown.revealFairness, max: 20 },
                  { label: 'Logical Consistency', val: breakdown.logicalConsistency, max: 10 },
                  { label: 'Character Knowledge Consistency', val: breakdown.characterKnowledgeConsistency, max: 10 },
                ].map((cat) => (
                  <div key={cat.label} className="p-4 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                    <div className="flex justify-between text-xs font-mono">
                      <span>{cat.label}</span>
                      <span className="text-[#C9A45C] tabular-nums">{cat.val} / {cat.max}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#0A0908] overflow-hidden">
                      <div className="bg-[#C9A45C] h-full" style={{ width: `${(cat.val / cat.max) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Executive Summary & Strengths / Weaknesses */}
              <div className="p-6 rounded-2xl border space-y-4" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
                <h3 className="text-lg font-serif">Executive Detective Assessment</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{investigation.analysis?.summary}</p>

                {investigation.analysis?.strongestParts && investigation.analysis.strongestParts.length > 0 && (
                  <div className="pt-3 border-t text-xs space-y-1" style={{ borderColor: 'var(--border-hairline)' }}>
                    <span className="font-mono text-emerald-400 block">Strongest Elements</span>
                    <ul className="list-disc list-inside space-y-1" style={{ color: 'var(--text-secondary)' }}>
                      {investigation.analysis.strongestParts.map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                )}

                {investigation.analysis?.deductionReasons && investigation.analysis.deductionReasons.length > 0 && (
                  <div className="pt-3 border-t text-xs space-y-1" style={{ borderColor: 'var(--border-hairline)' }}>
                    <span className="font-mono text-amber-400 block">Deductions & Weakest Areas</span>
                    <ul className="list-disc list-inside space-y-1" style={{ color: 'var(--text-secondary)' }}>
                      {investigation.analysis.deductionReasons.map((d, i) => <li key={i}>{d}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* RIGHT SIDEBAR: AI Detective Assistant */}
        <aside
          className={`${mobilePane === 'assistant' ? 'flex w-full' : 'hidden'} lg:flex lg:w-88 border-l flex-col shrink-0 overflow-y-auto p-5 space-y-5`}
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#C9A45C]" />
              <div>
                <h3 className="text-sm font-serif font-bold">Detective Assistant</h3>
                <span className="text-[11px] font-mono text-[#C9A45C]">Chapter {currentChapter?.number} Insights</span>
              </div>
            </div>
          </div>

          {/* Current Chapter Insight */}
          <div className="p-4 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}>
            <div className="flex items-center gap-2 text-xs font-mono text-[#C9A45C]">
              <Eye className="w-3.5 h-3.5" /> Inspector's Note
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {chapterInsight?.insight || 'No specific insights recorded for this chapter yet.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCopilot(true)}
            className="w-full py-2.5 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2"
          >
            <Bot className="w-4 h-4" /> Ask AI Detective Copilot
          </button>

          {/* Selected Clue Inspector */}
          {selectedClue && (
            <div className="p-4 rounded-xl border border-[#C9A45C]/40 space-y-2.5" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#C9A45C]">Selected Clue</span>
                <span>Confidence: {selectedClue.confidence}</span>
              </div>
              <h4 className="text-sm font-serif font-semibold">{selectedClue.title}</h4>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{selectedClue.description}</p>
              <div className="text-[11px] font-mono text-[#C9A45C]">
                Planted Ch. {selectedClue.plantedChapter} → Payoff Ch. {selectedClue.payoffChapter ?? 'Pending'}
              </div>
            </div>
          )}

          {/* Warnings Summary */}
          {(investigation.analysis?.missingClues?.length > 0 || investigation.analysis?.twistLeaks?.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('warnings');
                setMobilePane('center');
              }}
              className="w-full text-left p-4 rounded-xl bg-amber-950/20 border border-amber-600/40 hover:border-amber-500 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  {investigation.analysis.missingClues.length} Missing Clues · {investigation.analysis.twistLeaks.length} Twist Leaks
                </span>
              </div>
              <p className="text-xs text-[#B8A998]">Click to inspect fairness warnings and suggested fixes.</p>
            </button>
          )}

          {/* Programme Quick Link */}
          <button
            type="button"
            onClick={onOpenProgramme}
            className="w-full p-4 rounded-xl border flex items-center justify-between transition-colors hover:border-[#C9A45C]/50"
            style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center gap-2.5 text-left">
              <Award className="w-4 h-4 text-[#C9A45C]" />
              <div>
                <div className="text-xs font-serif font-semibold">Programme & Tickets</div>
                <div className="text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>19 Detective Achievements</div>
              </div>
            </div>
            <CheckCircle2 className="w-4 h-4 text-[#C9A45C]" />
          </button>
        </aside>
      </div>

      {/* Modals & Drawers */}
      {showCopilot && <CopilotDrawer investigation={investigation} onClose={() => setShowCopilot(false)} />}
      {showBoard && (
        <InvestigationBoard
          investigation={investigation}
          onUpdateInvestigation={(upd) => applyWithUndo(upd, 'timeline')}
          onJumpToChapter={(chNum) => {
            setSelectedChapterIndex(Math.max(0, Math.min(investigation.chapters.length - 1, chNum - 1)));
            setActiveTab('manuscript');
          }}
          onClose={() => setShowBoard(false)}
        />
      )}
      {showKnowledgeTracker && (
        <CharacterKnowledgeTracker
          investigation={investigation}
          onJumpToChapter={(chNum) => {
            setSelectedChapterIndex(Math.max(0, Math.min(investigation.chapters.length - 1, chNum - 1)));
            setActiveTab('manuscript');
          }}
          onClose={() => setShowKnowledgeTracker(false)}
        />
      )}
      {showSuspectTracker && <SuspectTracker investigation={investigation} onClose={() => setShowSuspectTracker(false)} />}
      {showSimulator && (
        <WhatIfSimulator
          investigation={investigation}
          onSimulateRun={() => onUpdateInvestigation(investigation, 'whatif')}
          onClose={() => setShowSimulator(false)}
        />
      )}
      {showEditor && (
        <MysteryEditorModal
          investigation={investigation}
          initialChapterNumber={currentChapter?.number}
          onApplyChapterRevision={(chNum, content) => {
            const updatedChapters = investigation.chapters.map((c) =>
              c.number === chNum ? { ...c, content, wordCount: countWords(content) } : c
            );
            applyWithUndo({ ...investigation, chapters: updatedChapters });
            showNotice(`Applied editorial revision to Chapter ${chNum}.`);
          }}
          onClose={() => setShowEditor(false)}
        />
      )}
      {showGenreSelector && (
        <GenreSelector
          currentGenre={investigation.genre || 'Detective Mystery'}
          detectedGenre={investigation.analysis?.detectedGenre}
          onSelectGenre={(g) => {
            applyWithUndo({ ...investigation, genre: g });
            showNotice(`Genre Lens switched to ${g}.`);
          }}
          onClose={() => setShowGenreSelector(false)}
        />
      )}
      {showGlobalSearch && (
        <GlobalSearchModal
          investigation={investigation}
          onJumpToChapter={(chNum) => {
            setSelectedChapterIndex(Math.max(0, Math.min(investigation.chapters.length - 1, chNum - 1)));
          }}
          onSelectTab={(t) => setActiveTab(t)}
          onClose={() => setShowGlobalSearch(false)}
        />
      )}
    </div>
  );
};
