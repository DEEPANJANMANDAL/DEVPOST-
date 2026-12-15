import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowLeft, BookOpen, Search, Shield, Award, Terminal, CheckCircle2, AlertTriangle, FileText, ChevronRight, HelpCircle, Eye, RefreshCw, Bookmark, Sliders, Flame, Bot, Users, Cpu, Edit3, Compass } from 'lucide-react';
import { Investigation, Clue, RedHerring, Warning, MissingClue, TwistLeak, ChapterInsight } from '../types';
import { CopilotDrawer } from './CopilotDrawer';
import { InvestigationBoard } from './InvestigationBoard';
import { CharacterKnowledgeTracker } from './CharacterKnowledgeTracker';
import { SuspectTracker } from './SuspectTracker';
import { WhatIfSimulator } from './WhatIfSimulator';
import { MysteryEditorModal } from './MysteryEditorModal';
import { GenreSelector } from './GenreSelector';

interface WorkspaceProps {
  investigation: Investigation;
  onBackToDashboard: () => void;
  onOpenProgramme: () => void;
  onOpenShortcuts: () => void;
  onUpdateInvestigation: (updated: Investigation) => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  investigation,
  onBackToDashboard,
  onOpenProgramme,
  onOpenShortcuts,
  onUpdateInvestigation,
}) => {
  const [activeTab, setActiveTab] = useState<'manuscript' | 'clues' | 'herrings' | 'timeline' | 'warnings' | 'reports'>('manuscript');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState<number>(0);
  const [selectedClue, setSelectedClue] = useState<Clue | null>(
    investigation.analysis?.clues?.[0] || null
  );
  const [isReanalyzing, setIsReanalyzing] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Advanced feature modals & drawers
  const [showCopilot, setShowCopilot] = useState<boolean>(false);
  const [showBoard, setShowBoard] = useState<boolean>(false);
  const [showKnowledgeTracker, setShowKnowledgeTracker] = useState<boolean>(false);
  const [showSuspectTracker, setShowSuspectTracker] = useState<boolean>(false);
  const [showSimulator, setShowSimulator] = useState<boolean>(false);
  const [showEditor, setShowEditor] = useState<boolean>(false);
  const [showGenreSelector, setShowGenreSelector] = useState<boolean>(false);
  const [currentGenre, setCurrentGenre] = useState<string>('Detective Mystery');

  const [timelineFilterType, setTimelineFilterType] = useState<string>('all');

  const currentChapter = investigation.chapters[selectedChapterIndex] || investigation.chapters[0];

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.key === 'j' || e.key === 'ArrowDown') {
        setSelectedChapterIndex(prev => Math.min(investigation.chapters.length - 1, prev + 1));
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        setSelectedChapterIndex(prev => Math.max(0, prev - 1));
      } else if (e.key === '?') {
        onOpenShortcuts();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [investigation.chapters.length, onOpenShortcuts]);

  const handleOverrideClueStatus = (clueId: string, newStatus: Clue['status']) => {
    const updatedClues = investigation.analysis.clues.map(c => 
      c.id === clueId ? { ...c, status: newStatus } : c
    );
    const updated = {
      ...investigation,
      analysis: { ...investigation.analysis, clues: updatedClues }
    };
    onUpdateInvestigation(updated);
    showNotification(`Clue status updated to "${newStatus}" (Writer Override applied).`);
  };

  const handleReanalyze = async () => {
    setIsReanalyzing(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: investigation.title,
          chapters: investigation.chapters
        })
      });
      const data = await res.json();
      if (res.ok && !data.error) {
        const updated = { ...investigation, analysis: data };
        onUpdateInvestigation(updated);
        showNotification('AI Detective re-analysis completed successfully.');
      } else {
        throw new Error(data.error || 'Analysis error');
      }
    } catch (err: any) {
      showNotification(err.message || 'Failed to re-analyze manuscript.');
    } finally {
      setIsReanalyzing(false);
    }
  };

  const chapterInsight = investigation.analysis?.chapterInsights?.find(
    ci => ci.chapterNumber === currentChapter?.number
  );

  const chapterClues = investigation.analysis?.clues?.filter(
    c => c.plantedChapter === currentChapter?.number || c.payoffChapter === currentChapter?.number
  ) || [];

  const breakdown = investigation.analysis?.scoreBreakdown || {
    clueEstablishment: 18,
    setupPayoffConsistency: 16,
    redHerringResolution: 10,
    revealFairness: 14,
    logicalConsistency: 10,
    characterKnowledgeConsistency: 10
  };

  return (
    <div className="min-h-screen bg-[#0A0908] text-[#F1E7D5] font-sans flex flex-col h-screen overflow-hidden">
      {/* Top Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-[#2A1D17] bg-[#211813] shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToDashboard}
            className="p-2 text-[#B8A998] hover:text-[#F1E7D5] rounded-lg bg-[#0A0908] border border-[#2A1D17] transition-all"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-serif font-bold text-[#F1E7D5]">{investigation.title}</h1>
              <span className="px-2 py-0.5 rounded bg-[#2A1D17] font-mono text-[10px] text-[#C9A45C]">
                Fairness: {investigation.analysis?.fairnessScore ?? 90}%
              </span>
            </div>
            <span className="text-xs text-[#B8A998] font-mono">Genre: {currentGenre}</span>
          </div>
        </div>

        {/* Workspace Advanced Module Buttons */}
        <div className="hidden xl:flex items-center gap-2">
          <button onClick={() => setShowCopilot(true)} className="px-3 py-1.5 text-xs font-mono bg-[#2A1D17] hover:bg-[#32231c] text-[#C9A45C] border border-[#C9A45C]/30 rounded-lg flex items-center gap-1.5 transition-all">
            <Bot className="w-3.5 h-3.5" /> AI Copilot
          </button>
          <button onClick={() => setShowBoard(true)} className="px-3 py-1.5 text-xs font-mono bg-[#2A1D17] hover:bg-[#32231c] text-[#F1E7D5] border border-[#2A1D17] rounded-lg flex items-center gap-1.5 transition-all">
            <Compass className="w-3.5 h-3.5 text-[#C9A45C]" /> Evidence Board
          </button>
          <button onClick={() => setShowKnowledgeTracker(true)} className="px-3 py-1.5 text-xs font-mono bg-[#2A1D17] hover:bg-[#32231c] text-[#F1E7D5] border border-[#2A1D17] rounded-lg flex items-center gap-1.5 transition-all">
            <Users className="w-3.5 h-3.5 text-[#C9A45C]" /> Character Map
          </button>
          <button onClick={() => setShowSuspectTracker(true)} className="px-3 py-1.5 text-xs font-mono bg-[#2A1D17] hover:bg-[#32231c] text-[#F1E7D5] border border-[#2A1D17] rounded-lg flex items-center gap-1.5 transition-all">
            <Shield className="w-3.5 h-3.5 text-amber-400" /> Suspects
          </button>
          <button onClick={() => setShowSimulator(true)} className="px-3 py-1.5 text-xs font-mono bg-[#2A1D17] hover:bg-[#32231c] text-[#F1E7D5] border border-[#2A1D17] rounded-lg flex items-center gap-1.5 transition-all">
            <Cpu className="w-3.5 h-3.5 text-[#C9A45C]" /> What-if
          </button>
          <button onClick={() => setShowGenreSelector(true)} className="px-3 py-1.5 text-xs font-mono bg-[#2A1D17] hover:bg-[#32231c] text-[#F1E7D5] border border-[#2A1D17] rounded-lg flex items-center gap-1.5 transition-all">
            <Sliders className="w-3.5 h-3.5 text-[#C9A45C]" /> Genre Lens
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleReanalyze}
            disabled={isReanalyzing}
            className="px-3.5 py-2 text-xs font-mono text-[#B8A998] hover:text-[#F1E7D5] bg-[#0A0908] border border-[#2A1D17] rounded-lg transition-all flex items-center gap-2 disabled:opacity-50"
            title="Re-run AI Analysis"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReanalyzing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Re-Analyze</span>
          </button>
          <button
            onClick={onOpenShortcuts}
            className="p-2 text-[#B8A998] hover:text-[#F1E7D5] bg-[#0A0908] border border-[#2A1D17] rounded-lg transition-all"
            title="Keyboard Shortcuts (?)"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-[#15110E] border-b border-[#2A1D17] px-6 py-2 flex items-center gap-2 overflow-x-auto shrink-0">
        <button
          onClick={() => setActiveTab('manuscript')}
          className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all whitespace-nowrap ${activeTab === 'manuscript' ? 'bg-[#2A1D17] text-[#C9A45C] font-bold' : 'text-[#B8A998] hover:text-[#F1E7D5]'}`}
        >
          Manuscript Viewer
        </button>
        <button
          onClick={() => setActiveTab('clues')}
          className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all whitespace-nowrap ${activeTab === 'clues' ? 'bg-[#2A1D17] text-[#C9A45C] font-bold' : 'text-[#B8A998] hover:text-[#F1E7D5]'}`}
        >
          Clue Inventory ({investigation.analysis?.clues?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('herrings')}
          className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all whitespace-nowrap ${activeTab === 'herrings' ? 'bg-[#2A1D17] text-[#C9A45C] font-bold' : 'text-[#B8A998] hover:text-[#F1E7D5]'}`}
        >
          Red Herrings
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all whitespace-nowrap ${activeTab === 'timeline' ? 'bg-[#2A1D17] text-[#C9A45C] font-bold' : 'text-[#B8A998] hover:text-[#F1E7D5]'}`}
        >
          Evidence Timeline
        </button>
        <button
          onClick={() => setActiveTab('warnings')}
          className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all whitespace-nowrap ${activeTab === 'warnings' ? 'bg-[#2A1D17] text-[#C9A45C] font-bold' : 'text-[#B8A998] hover:text-[#F1E7D5]'}`}
        >
          Warnings & Spoilers
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-3 py-1.5 text-xs font-mono rounded-lg transition-all whitespace-nowrap ${activeTab === 'reports' ? 'bg-[#2A1D17] text-[#C9A45C] font-bold' : 'text-[#B8A998] hover:text-[#F1E7D5]'}`}
        >
          Fairness Report & Export
        </button>
      </div>

      {notification && (
        <div className="bg-[#C9A45C] text-[#0A0908] px-4 py-2 text-xs font-mono font-bold text-center shrink-0 flex items-center justify-center gap-2 shadow-md">
          <Sparkles className="w-4 h-4" /> {notification}
        </div>
      )}

      {/* Three-Panel Investigation Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT SIDEBAR: Chapters */}
        <aside className="w-80 bg-[#15110E] border-r border-[#2A1D17] flex flex-col shrink-0">
          <div className="p-4 border-b border-[#2A1D17] flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-[#B8A998]">Chapters ({investigation.chapters.length})</span>
            <span className="text-[10px] font-mono text-[#C9A45C]">Use J / K to Navigate</span>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {investigation.chapters.map((ch, idx) => (
              <div
                key={ch.number}
                onClick={() => {
                  setSelectedChapterIndex(idx);
                  setActiveTab('manuscript');
                }}
                className={`p-3.5 rounded-xl cursor-pointer transition-all border ${selectedChapterIndex === idx ? 'bg-[#2A1D17] border-[#C9A45C] shadow-md' : 'bg-[#0A0908]/50 border-transparent hover:bg-[#211813]/50'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-[#C9A45C]">Ch. {ch.number}</span>
                  <span className="text-[10px] font-mono text-[#B8A998]">{ch.wordCount} words</span>
                </div>
                <h4 className="text-sm font-serif font-semibold text-[#F1E7D5] truncate">{ch.title}</h4>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-[#2A1D17] bg-[#0A0908]/50">
            <div className="text-[11px] font-mono text-[#B8A998] mb-1">Investigation Fairness Score</div>
            <div className="w-full bg-[#2A1D17] rounded-full h-2 overflow-hidden">
              <div
                className="bg-[#C9A45C] h-full rounded-full"
                style={{ width: `${investigation.analysis?.fairnessScore || 90}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center mt-2 text-[10px] font-mono text-[#C9A45C]">
              <span>{investigation.analysis?.clues?.length || 0} Chekhov's Guns</span>
              <span>{investigation.analysis?.fairnessScore || 90}% Sound</span>
            </div>
          </div>
        </aside>

        {/* CENTRE PANEL: Manuscript Viewer or Tabs */}
        <main className="flex-1 bg-[#0A0908] flex flex-col overflow-y-auto p-8">
          {activeTab === 'manuscript' && (
            <div className="max-w-3xl mx-auto w-full space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-[#2A1D17]">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-[#C9A45C] block mb-1">Chapter {currentChapter.number}</span>
                  <h2 className="text-2xl md:text-3xl font-serif text-[#F1E7D5]">{currentChapter.title}</h2>
                </div>
                <span className="px-3 py-1 rounded bg-[#211813] border border-[#2A1D17] font-mono text-xs text-[#B8A998]">
                  {currentChapter.wordCount} words
                </span>
              </div>

              <div className="prose prose-invert max-w-none font-serif text-[#F1E7D5]/90 leading-relaxed space-y-6 text-lg">
                {currentChapter.content.split('\n\n').map((paragraph, pIdx) => (
                  <p key={pIdx} className="relative">
                    {paragraph}
                  </p>
                ))}
              </div>

              {chapterClues.length > 0 && (
                <div className="mt-12 p-6 rounded-2xl bg-[#211813] border border-[#C9A45C]/30 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#C9A45C] uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" /> Evidence Planted in This Chapter
                  </div>
                  <div className="space-y-3">
                    {chapterClues.map(c => (
                      <div
                        key={c.id}
                        onClick={() => setSelectedClue(c)}
                        className="p-4 rounded-xl bg-[#0A0908] border border-[#2A1D17] hover:border-[#C9A45C]/50 cursor-pointer transition-all flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono text-[#C9A45C]">{c.id.toUpperCase()}</span>
                            <span className="text-sm font-serif font-semibold text-[#F1E7D5]">{c.title}</span>
                          </div>
                          <p className="text-xs text-[#B8A998]">{c.description}</p>
                          {c.quote && <p className="text-[11px] font-mono text-[#C9A45C] mt-2 italic">"{c.quote}"</p>}
                        </div>
                        <span className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase ${c.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                          {c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'clues' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="pb-6 border-b border-[#2A1D17]">
                <h2 className="text-2xl font-serif text-[#F1E7D5]">Chekhov's Gun Inventory</h2>
                <p className="text-sm text-[#B8A998] mt-1">All planted evidence, weapons, and motifs tracked across chapters.</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {investigation.analysis?.clues?.map(c => (
                  <div key={c.id} className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded bg-[#2A1D17] font-mono text-xs text-[#C9A45C]">{c.id.toUpperCase()}</span>
                        <h3 className="text-lg font-serif font-semibold text-[#F1E7D5]">{c.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="text-[#B8A998]">Planted: Ch. {c.plantedChapter}</span>
                        <span>→</span>
                        <span className="text-[#C9A45C]">Payoff: Ch. {c.payoffChapter || 'Pending'}</span>
                      </div>
                    </div>

                    <p className="text-sm text-[#B8A998] leading-relaxed">{c.description}</p>
                    {c.quote && (
                      <p className="text-xs font-mono text-[#C9A45C] bg-[#0A0908] p-3 rounded-xl border border-[#2A1D17] italic">
                        Passage: "{c.quote}"
                      </p>
                    )}
                    <p className="text-xs font-mono text-[#B8A998] bg-[#0A0908] p-3 rounded-xl border border-[#2A1D17]">
                      <strong>Fairness Note:</strong> {c.fairnessNote}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-[#2A1D17] text-xs">
                      <span className="font-mono text-[#B8A998]">Writer's Override:</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOverrideClueStatus(c.id, 'resolved')}
                          className={`px-3 py-1 rounded font-mono ${c.status === 'resolved' ? 'bg-emerald-500 text-[#0A0908] font-bold' : 'bg-[#0A0908] text-[#B8A998] border border-[#2A1D17]'}`}
                        >
                          Mark Resolved
                        </button>
                        <button
                          onClick={() => handleOverrideClueStatus(c.id, 'unresolved')}
                          className={`px-3 py-1 rounded font-mono ${c.status === 'unresolved' ? 'bg-amber-500 text-[#0A0908] font-bold' : 'bg-[#0A0908] text-[#B8A998] border border-[#2A1D17]'}`}
                        >
                          Mark Unresolved
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'herrings' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="pb-6 border-b border-[#2A1D17]">
                <h2 className="text-2xl font-serif text-[#F1E7D5]">Red Herrings & Misdirections</h2>
                <p className="text-sm text-[#B8A998] mt-1">Evaluating how effectively false leads keep suspects obscured without cheating.</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {investigation.analysis?.redHerrings?.map(rh => (
                  <div key={rh.id} className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-serif font-semibold text-[#F1E7D5]">{rh.title}</h3>
                      <span className="text-xs font-mono px-3 py-1 rounded bg-[#2A1D17] text-amber-400">Chapter {rh.chapter}</span>
                    </div>
                    <p className="text-sm text-[#B8A998] leading-relaxed">{rh.description}</p>
                    {rh.resolutionNote && <p className="text-xs text-[#C9A45C] font-mono">Resolution: {rh.resolutionNote}</p>}
                    <div className="flex items-center justify-between text-xs font-mono text-[#C9A45C]">
                      <span>Convincing Score: {rh.convincingScore}%</span>
                      <span>Status: {rh.resolved ? 'Resolved & Explained' : 'Active Misdirection'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="pb-6 border-b border-[#2A1D17] flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif text-[#F1E7D5]">Interactive Clue Timeline</h2>
                  <p className="text-sm text-[#B8A998] mt-1">Chronological mapping of plant to payoff across all chapters.</p>
                </div>
              </div>

              <div className="space-y-8 relative before:absolute before:inset-0 before:left-6 before:w-0.5 before:bg-[#C9A45C]/30">
                {investigation.chapters.map(ch => {
                  const chClues = investigation.analysis?.clues?.filter(c => c.plantedChapter === ch.number || c.payoffChapter === ch.number) || [];
                  const chHerrings = investigation.analysis?.redHerrings?.filter(rh => rh.chapter === ch.number) || [];

                  return (
                    <div key={ch.number} className="relative pl-14 space-y-4">
                      <div className="absolute left-4 top-1.5 w-5 h-5 rounded-full bg-[#C9A45C] border-4 border-[#0A0908] flex items-center justify-center text-[9px] font-bold text-[#0A0908]">
                        {ch.number}
                      </div>

                      <div className="p-5 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono text-[#C9A45C]">Chapter {ch.number}: {ch.title}</span>
                          <span className="text-[10px] font-mono text-[#B8A998]">{ch.wordCount} words</span>
                        </div>

                        {chClues.map(c => (
                          <div
                            key={c.id}
                            onClick={() => setSelectedClue(c)}
                            className="p-4 rounded-xl bg-[#0A0908] border border-[#C9A45C]/30 hover:border-[#C9A45C] cursor-pointer transition-all flex items-center justify-between"
                          >
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#C9A45C]/20 text-[#C9A45C]">
                                  {c.plantedChapter === ch.number ? '🌱 Clue Planted' : '🎯 Clue Payoff'}
                                </span>
                                <span className="text-sm font-serif font-semibold text-[#F1E7D5]">{c.title}</span>
                              </div>
                              <p className="text-xs text-[#B8A998]">{c.description}</p>
                            </div>
                            <span className="text-xs font-mono text-[#C9A45C]">Ch. {c.plantedChapter} → {c.payoffChapter || 'Pending'}</span>
                          </div>
                        ))}

                        {chHerrings.map(rh => (
                          <div key={rh.id} className="p-4 rounded-xl bg-[#0A0908] border border-amber-600/30 text-xs space-y-1">
                            <span className="font-mono text-amber-400 block">🐟 Red Herring: {rh.title}</span>
                            <p className="text-[#B8A998]">{rh.description}</p>
                          </div>
                        ))}

                        {chClues.length === 0 && chHerrings.length === 0 && (
                          <p className="text-xs text-[#B8A998]/60 italic">No major clues or red herrings registered in this chapter.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'warnings' && (
            <div className="max-w-4xl mx-auto w-full space-y-8">
              <div className="pb-6 border-b border-[#2A1D17] flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif text-[#F1E7D5]">Missing Clue Detector & Twist Leakage</h2>
                  <p className="text-sm text-[#B8A998] mt-1">Forensic alerts identifying unsupported deductions and accidental spoilers.</p>
                </div>
                <button
                  onClick={() => setShowEditor(true)}
                  className="px-4 py-2 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" /> Open AI Mystery Editor
                </button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-serif text-[#C9A45C]">Missing Clue Fairness Warnings</h3>
                {investigation.analysis?.missingClues && investigation.analysis.missingClues.length > 0 ? (
                  investigation.analysis.missingClues.map((mc, idx) => (
                    <div key={idx} className="p-6 rounded-2xl bg-amber-950/25 border border-amber-600/40 space-y-3">
                      <div className="flex items-center gap-2 text-amber-400 font-mono text-xs">
                        <AlertTriangle className="w-4 h-4" /> FAIRNESS WARNING · Chapter {mc.chapter}
                      </div>
                      <h4 className="text-base font-serif font-semibold text-[#F1E7D5]">Unsupported Conclusion: "{mc.unsupportedConclusion}"</h4>
                      <p className="text-sm text-[#B8A998] leading-relaxed">
                        <strong>Missing Information:</strong> {mc.missingInfo}
                      </p>
                      <p className="text-xs font-mono text-[#C9A45C]">
                        <strong>Suggested Location to Plant Clue:</strong> {mc.suggestedLocation}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] text-sm text-[#B8A998]">
                    No missing clue fairness warnings detected.
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-6 border-t border-[#2A1D17]">
                <h3 className="text-lg font-serif text-[#C9A45C]">Twist Leakage Detector</h3>
                {investigation.analysis?.twistLeaks && investigation.analysis.twistLeaks.length > 0 ? (
                  investigation.analysis.twistLeaks.map((tl, idx) => (
                    <div key={idx} className="p-6 rounded-2xl bg-rose-950/25 border border-rose-600/40 space-y-3">
                      <div className="flex items-center gap-2 text-rose-400 font-mono text-xs">
                        <Flame className="w-4 h-4" /> SPOILER LEAK · Reveal Chapter {tl.revealChapter} (Severity: {tl.severity})
                      </div>
                      <p className="text-sm text-[#B8A998] leading-relaxed">
                        <strong>Why it exposes the twist:</strong> {tl.whyExposes}
                      </p>
                      <p className="text-xs font-mono text-[#C9A45C]">
                        <strong>Suggested Rewrite:</strong> {tl.suggestedRewrite}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] text-sm text-[#B8A998]">
                    No premature twist leakages detected.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="max-w-4xl mx-auto w-full space-y-8">
              <div className="pb-6 border-b border-[#2A1D17] flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif text-[#F1E7D5]">Mystery Fairness Scorecard & Export Centre</h2>
                  <p className="text-sm text-[#B8A998] mt-1">Professional investigation report and data portability.</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(investigation, null, 2));
                      const dlAnchorElem = document.createElement('a');
                      dlAnchorElem.setAttribute("href", dataStr);
                      dlAnchorElem.setAttribute("download", `${investigation.title}_investigation.json`);
                      dlAnchorElem.click();
                      showNotification('Investigation exported as JSON successfully.');
                    }}
                    className="px-4 py-2 bg-[#211813] hover:bg-[#2A1D17] border border-[#C9A45C]/40 text-[#C9A45C] rounded-xl text-xs font-mono transition-all"
                  >
                    Export JSON
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-2 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl text-xs font-mono font-bold transition-all"
                  >
                    Print Report
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-[#F1E7D5]">Clue Establishment</span>
                    <span className="text-[#C9A45C] font-bold">{breakdown.clueEstablishment} / 25</span>
                  </div>
                  <div className="w-full bg-[#0A0908] rounded-full h-2">
                    <div className="bg-[#C9A45C] h-full rounded-full" style={{ width: `${(breakdown.clueEstablishment / 25) * 100}%` }}></div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-[#F1E7D5]">Setup & Payoff Consistency</span>
                    <span className="text-[#C9A45C] font-bold">{breakdown.setupPayoffConsistency} / 20</span>
                  </div>
                  <div className="w-full bg-[#0A0908] rounded-full h-2">
                    <div className="bg-[#C9A45C] h-full rounded-full" style={{ width: `${(breakdown.setupPayoffConsistency / 20) * 100}%` }}></div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-[#F1E7D5]">Red-Herring Resolution</span>
                    <span className="text-[#C9A45C] font-bold">{breakdown.redHerringResolution} / 15</span>
                  </div>
                  <div className="w-full bg-[#0A0908] rounded-full h-2">
                    <div className="bg-[#C9A45C] h-full rounded-full" style={{ width: `${(breakdown.redHerringResolution / 15) * 100}%` }}></div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-[#F1E7D5]">Reveal Fairness</span>
                    <span className="text-[#C9A45C] font-bold">{breakdown.revealFairness} / 20</span>
                  </div>
                  <div className="w-full bg-[#0A0908] rounded-full h-2">
                    <div className="bg-[#C9A45C] h-full rounded-full" style={{ width: `${(breakdown.revealFairness / 20) * 100}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-2xl bg-[#211813] border border-[#C9A45C]/30 space-y-4">
                <h3 className="text-lg font-serif text-[#F1E7D5]">Executive Detective Summary</h3>
                <p className="text-sm text-[#B8A998] leading-relaxed">{investigation.analysis?.summary}</p>
              </div>
            </div>
          )}
        </main>

        {/* RIGHT SIDEBAR: AI Detective Assistant */}
        <aside className="w-96 bg-[#15110E] border-l border-[#2A1D17] flex flex-col shrink-0 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-[#2A1D17]">
            <div className="w-8 h-8 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-serif font-bold text-[#F1E7D5]">AI Detective Assistant</h3>
              <span className="text-[10px] font-mono text-[#C9A45C]">Chapter {currentChapter.number} Insights</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#211813] border border-[#2A1D17] space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#C9A45C]">
              <Eye className="w-4 h-4" /> Inspector's Log
            </div>
            <p className="text-xs text-[#B8A998] leading-relaxed">
              {chapterInsight?.insight || 'No specific insights recorded for this chapter yet.'}
            </p>
          </div>

          <button
            onClick={() => setShowCopilot(true)}
            className="w-full py-3 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <Bot className="w-4 h-4" /> Open AI Detective Copilot
          </button>

          {investigation.analysis?.missingClues && investigation.analysis.missingClues.length > 0 && (
            <div
              onClick={() => setActiveTab('warnings')}
              className="p-4 rounded-xl bg-amber-950/20 border border-amber-600/40 cursor-pointer hover:border-amber-500 transition-all space-y-2"
            >
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                <AlertTriangle className="w-4 h-4" /> Missing Clue Warnings ({investigation.analysis.missingClues.length})
              </div>
              <p className="text-xs text-[#B8A998] truncate">
                {investigation.analysis.missingClues[0].unsupportedConclusion}
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Advanced Modals & Drawers */}
      {showCopilot && <CopilotDrawer investigation={investigation} onClose={() => setShowCopilot(false)} />}
      {showBoard && <InvestigationBoard investigation={investigation} onClose={() => setShowBoard(false)} />}
      {showKnowledgeTracker && <CharacterKnowledgeTracker investigation={investigation} onClose={() => setShowKnowledgeTracker(false)} />}
      {showSuspectTracker && <SuspectTracker investigation={investigation} onClose={() => setShowSuspectTracker(false)} />}
      {showSimulator && <WhatIfSimulator investigation={investigation} onClose={() => setShowSimulator(false)} />}
      {showEditor && <MysteryEditorModal investigation={investigation} onClose={() => setShowEditor(false)} onApplyEdit={() => {}} />}
      {showGenreSelector && <GenreSelector currentGenre={currentGenre} onSelectGenre={(g) => setCurrentGenre(g)} onClose={() => setShowGenreSelector(false)} />}
    </div>
  );
};
