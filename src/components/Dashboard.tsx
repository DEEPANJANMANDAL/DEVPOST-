import React, { useState } from 'react';
import { Sparkles, Plus, Upload, FileText, Award, BarChart3, Clock, ArrowRight, Shield, CheckCircle2, AlertTriangle, BookOpen, Trash2 } from 'lucide-react';
import { Investigation } from '../types';
import { segmentManuscriptIntoChapters } from '../utils/segmenter';

interface DashboardProps {
  investigations: Investigation[];
  activeInvestigation: Investigation;
  onSelectInvestigation: (inv: Investigation) => void;
  onNewInvestigation: (title: string, author: string, chapters: any[], analysis: any) => void;
  onLoadSample: () => void;
  onOpenProgramme: () => void;
  onOpenLanding: () => void;
  onDeleteInvestigation: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  investigations,
  activeInvestigation,
  onSelectInvestigation,
  onNewInvestigation,
  onLoadSample,
  onOpenProgramme,
  onOpenLanding,
  onDeleteInvestigation,
}) => {
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newText, setNewText] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!newTitle) {
      setNewTitle(file.name.replace(/\.[^/.]+$/, ''));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setNewText(content);
      }
    };
    reader.readAsText(file);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) return;

    setIsAnalyzing(true);
    setErrorMsg('');
    try {
      const chapters = segmentManuscriptIntoChapters(newText, newTitle);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          chapters
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze manuscript');
      }

      onNewInvestigation(newTitle, newAuthor || 'Anonymous Author', chapters, data);
      setShowNewModal(false);
      setNewTitle('');
      setNewAuthor('');
      setNewText('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Analysis failed. Please check your API key in Settings > Secrets.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const totalStories = investigations.length;
  const totalClues = investigations.reduce((acc, inv) => acc + (inv.analysis?.clues?.length || 0), 0);
  const resolvedPayoffs = investigations.reduce((acc, inv) => acc + (inv.analysis?.clues?.filter(c => c.status === 'resolved').length || 0), 0);
  const unresolvedHerrings = investigations.reduce((acc, inv) => acc + (inv.analysis?.redHerrings?.filter(rh => !rh.resolved).length || 0), 0);
  const fairnessIssues = investigations.reduce((acc, inv) => acc + (inv.analysis?.warnings?.length || 0) + (inv.analysis?.missingClues?.length || 0), 0);

  return (
    <div className="min-h-screen bg-[#0A0908] text-[#F1E7D5] font-sans">
      <header className="flex items-center justify-between px-8 py-5 border-b border-[#2A1D17] bg-[#211813]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3 cursor-pointer" onClick={onOpenLanding}>
          <div className="w-9 h-9 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="text-lg font-serif tracking-wide font-bold text-[#F1E7D5]">Chekhov's Gunners</span>
            <span className="block text-[9px] font-mono tracking-widest text-[#C9A45C]/80 uppercase">Detective Workspace</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onOpenProgramme}
            className="px-3.5 py-2 text-xs font-mono uppercase tracking-wider text-[#B8A998] hover:text-[#F1E7D5] bg-[#2A1D17] border border-[#2A1D17] hover:border-[#C9A45C]/40 rounded-lg transition-all flex items-center gap-2"
          >
            <Award className="w-4 h-4 text-[#C9A45C]" /> Programme (19 Achievements)
          </button>
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 text-xs font-mono uppercase tracking-widest text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-lg font-bold shadow-lg shadow-[#C9A45C]/20 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Investigation
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <section className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          <div className="p-5 rounded-xl bg-[#211813] border border-[#2A1D17] shadow-sm">
            <span className="text-xs font-mono text-[#B8A998] block mb-1">Stories Analysed</span>
            <span className="text-3xl font-serif font-bold text-[#F1E7D5] tabular-nums">{totalStories}</span>
          </div>
          <div className="p-5 rounded-xl bg-[#211813] border border-[#2A1D17] shadow-sm">
            <span className="text-xs font-mono text-[#B8A998] block mb-1">Total Clues Found</span>
            <span className="text-3xl font-serif font-bold text-[#C9A45C] tabular-nums">{totalClues}</span>
          </div>
          <div className="p-5 rounded-xl bg-[#211813] border border-[#2A1D17] shadow-sm">
            <span className="text-xs font-mono text-[#B8A998] block mb-1">Resolved Payoffs</span>
            <span className="text-3xl font-serif font-bold text-emerald-400 tabular-nums">{resolvedPayoffs}</span>
          </div>
          <div className="p-5 rounded-xl bg-[#211813] border border-[#2A1D17] shadow-sm">
            <span className="text-xs font-mono text-[#B8A998] block mb-1">Active Red Herrings</span>
            <span className="text-3xl font-serif font-bold text-amber-400 tabular-nums">{unresolvedHerrings}</span>
          </div>
          <div className="p-5 rounded-xl bg-[#211813] border border-[#2A1D17] shadow-sm col-span-2 md:col-span-1">
            <span className="text-xs font-mono text-[#B8A998] block mb-1">Fairness Warnings</span>
            <span className="text-3xl font-serif font-bold text-rose-400 tabular-nums">{fairnessIssues}</span>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif text-[#F1E7D5]">Investigation Records</h2>
              <button
                onClick={onLoadSample}
                className="text-xs font-mono text-[#C9A45C] hover:underline flex items-center gap-1"
              >
                + Load Sample Mystery
              </button>
            </div>

            <div className="space-y-4">
              {investigations.map((inv) => (
                <div
                  key={inv.id}
                  className={`p-6 rounded-2xl border transition-all bg-[#211813] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${activeInvestigation.id === inv.id ? 'border-[#C9A45C] shadow-lg shadow-[#C9A45C]/10' : 'border-[#2A1D17] hover:border-[#C9A45C]/40'}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-serif text-[#F1E7D5] font-semibold">{inv.title}</h3>
                      <span className="px-2.5 py-0.5 rounded bg-[#2A1D17] font-mono text-[10px] text-[#C9A45C]">
                        {inv.chapters.length} Chapters
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-[#B8A998] font-mono">
                      <span>By {inv.author}</span>
                      <span>·</span>
                      <span>Created {inv.dateCreated}</span>
                      <span>·</span>
                      <span className="text-[#C9A45C]">Fairness: {inv.analysis?.fairnessScore ?? 90}%</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    {investigations.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteInvestigation(inv.id);
                        }}
                        className="p-2 text-[#B8A998] hover:text-rose-400 rounded-lg transition-colors"
                        title="Delete Investigation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onSelectInvestigation(inv)}
                      className="px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      Open Case <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-[#211813] border border-[#2A1D17] space-y-4">
              <h3 className="text-lg font-serif text-[#F1E7D5]">Master Detective Protocol</h3>
              <p className="text-xs text-[#B8A998] leading-relaxed">
                Chekhov's Gunners continuously monitors your manuscript's narrative logic. When an editor or sleuth inspects a chapter, all planted clues and red herrings are cross-referenced instantly.
              </p>
              <div className="pt-4 border-t border-[#2A1D17] space-y-3 font-mono text-xs">
                <div className="flex items-center gap-2 text-[#C9A45C]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Plant it in Act I</span>
                </div>
                <div className="flex items-center gap-2 text-[#C9A45C]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Track it through Act II</span>
                </div>
                <div className="flex items-center gap-2 text-[#C9A45C]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Pay it off in Act III</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#2A1D17] border border-[#C9A45C]/30 space-y-4">
              <h3 className="text-lg font-serif text-[#F1E7D5]">Sample Mystery Archive</h3>
              <p className="text-xs text-[#B8A998] leading-relaxed">
                Explore "Murder at Blackwood Manor" pre-loaded with complete clue chains and detective notes.
              </p>
              <button
                onClick={onLoadSample}
                className="w-full py-2.5 text-xs font-mono uppercase tracking-wider text-[#F1E7D5] bg-[#0A0908] border border-[#C9A45C]/40 hover:border-[#C9A45C] rounded-xl font-semibold transition-all"
              >
                Load Sample Case
              </button>
            </div>
          </div>
        </div>
      </main>

      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-2xl w-full p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17]">
              <div>
                <h3 className="text-xl font-serif text-[#F1E7D5]">New Manuscript Investigation</h3>
                <span className="text-xs font-mono text-[#C9A45C]">Upload TXT/MD file or Paste Story</span>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-[#B8A998] hover:text-[#F1E7D5] font-mono text-sm"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-600/40 text-xs text-rose-300 font-mono">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-2">Manuscript Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. The Midnight Cipher"
                    className="w-full px-4 py-3 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] font-serif text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-2">Author Name</label>
                  <input
                    type="text"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="e.g. Dame Agatha"
                    className="w-full px-4 py-3 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] font-sans text-sm"
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0A0908] border border-[#2A1D17] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 text-[#C9A45C]" />
                  <div>
                    <span className="text-xs font-mono text-[#F1E7D5] block">Upload Manuscript File</span>
                    <span className="text-[10px] text-[#B8A998]">Supports TXT, MD documents</span>
                  </div>
                </div>
                <label className="px-4 py-2 text-xs font-mono uppercase bg-[#211813] hover:bg-[#2A1D17] border border-[#C9A45C]/40 text-[#C9A45C] rounded-lg cursor-pointer transition-all">
                  Browse File
                  <input type="file" accept=".txt,.md,.text" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#B8A998] mb-2">Manuscript Content / Chapters</label>
                <textarea
                  required
                  rows={6}
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="Paste your story or chapters here. Chapters will be segmented automatically..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5] placeholder-[#B8A998]/40 focus:outline-none focus:border-[#C9A45C] font-sans text-sm leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2A1D17]">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-5 py-2.5 text-xs font-mono text-[#B8A998] hover:text-[#F1E7D5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="px-6 py-2.5 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" /> Segmenting & Analyzing...
                    </>
                  ) : (
                    'Begin Investigation'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
