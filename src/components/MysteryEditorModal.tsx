import React, { useState } from 'react';
import { Sparkles, CheckCircle2, X, AlertTriangle, RefreshCw } from 'lucide-react';
import { Investigation } from '../types';

interface MysteryEditorModalProps {
  investigation: Investigation;
  initialChapterNumber?: number;
  onClose: () => void;
  onApplyChapterRevision: (chapterNumber: number, updatedContent: string) => void;
}

interface EditorSuggestion {
  title: string;
  rationale: string;
  beforeExcerpt: string;
  afterExcerpt: string;
}

export const MysteryEditorModal: React.FC<MysteryEditorModalProps> = ({
  investigation,
  initialChapterNumber,
  onClose,
  onApplyChapterRevision,
}) => {
  const [targetChapterNum, setTargetChapterNum] = useState<number>(
    initialChapterNumber || investigation.chapters[0]?.number || 1
  );
  const [focusArea, setFocusArea] = useState<string>('Strengthen clue setup & foreshadowing');
  const [issueDescription, setIssueDescription] = useState<string>(
    investigation.analysis?.missingClues?.[0]?.missingInfo ||
      investigation.analysis?.twistLeaks?.[0]?.whyExposes ||
      'Strengthen fair-play clues without spoiling the reveal.'
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<EditorSuggestion | null>(null);
  const [applied, setApplied] = useState<boolean>(false);

  const selectedChapter =
    investigation.chapters.find((c) => c.number === targetChapterNum) || investigation.chapters[0];

  const handleGenerate = async () => {
    if (!selectedChapter || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setSuggestion(null);

    try {
      const res = await fetch('/api/editor-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapter: selectedChapter,
          focusArea,
          issueDescription,
          genre: investigation.genre,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate editorial suggestion.');
      }
      setSuggestion(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to generate editorial revision.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAndApply = () => {
    if (!suggestion || !selectedChapter) return;
    const before = suggestion.beforeExcerpt.trim();
    const after = suggestion.afterExcerpt.trim();
    let updatedContent = selectedChapter.content;

    if (before && updatedContent.includes(before)) {
      updatedContent = updatedContent.replace(before, after);
    } else {
      updatedContent = `${updatedContent}\n\n${after}`;
    }

    onApplyChapterRevision(selectedChapter.number, updatedContent);
    setApplied(true);
    setTimeout(() => onClose(), 1000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-label="AI Mystery Editor"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-[#F1E7D5]">
        <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between bg-[#15110E] shrink-0">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#C9A45C]" />
            <div>
              <h2 className="text-xl font-serif text-[#F1E7D5]">AI Mystery Editor</h2>
              <span className="text-xs font-mono text-[#C9A45C]">
                Before-and-after revision proposals — writer approval required
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Mystery Editor"
            className="p-1.5 text-[#B8A998] hover:text-[#F1E7D5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {applied ? (
            <div className="p-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h3 className="text-lg font-serif text-[#F1E7D5]">Revision Approved & Applied</h3>
              <p className="text-xs font-mono text-[#C9A45C]">
                Chapter {selectedChapter?.number} updated. Use Undo in the workspace if needed.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="editor-ch" className="block text-xs font-mono uppercase text-[#B8A998] mb-1.5">
                    Target Chapter
                  </label>
                  <select
                    id="editor-ch"
                    value={targetChapterNum}
                    onChange={(e) => setTargetChapterNum(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-sm text-[#F1E7D5]"
                  >
                    {investigation.chapters.map((ch) => (
                      <option key={ch.number} value={ch.number}>
                        {ch.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="editor-focus" className="block text-xs font-mono uppercase text-[#B8A998] mb-1.5">
                    Editorial Focus
                  </label>
                  <select
                    id="editor-focus"
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-sm text-[#F1E7D5]"
                  >
                    <option value="Strengthen clue setup & foreshadowing">Strengthen clue setup & foreshadowing</option>
                    <option value="Conceal premature spoiler / twist leak">Conceal premature spoiler / twist leak</option>
                    <option value="Make red herring fairer and more convincing">Make red herring fairer and more convincing</option>
                    <option value="Strengthen character motivation">Strengthen character motivation</option>
                    <option value="Improve reveal pacing & payoff">Improve reveal pacing & payoff</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="editor-issue" className="block text-xs font-mono uppercase text-[#B8A998] mb-1.5">
                  What Should the Revision Address?
                </label>
                <input
                  id="editor-issue"
                  type="text"
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-sm text-[#F1E7D5] focus:outline-none focus:border-[#C9A45C]"
                />
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-2.5 bg-[#C9A45C] hover:bg-[#d4b068] text-[#0A0908] rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Drafting Before-and-After Revision...
                  </>
                ) : (
                  'Generate Editorial Proposal'
                )}
              </button>

              {errorMsg && (
                <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200 font-mono flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {suggestion && (
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-xl bg-[#0A0908] border border-[#2A1D17]">
                    <h3 className="text-sm font-serif font-semibold text-[#C9A45C] mb-1">{suggestion.title}</h3>
                    <p className="text-xs text-[#B8A998]">{suggestion.rationale}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-[#0A0908] border border-rose-900/40 space-y-2">
                      <span className="text-xs font-mono text-rose-400 uppercase block">Before (Original)</span>
                      <p className="text-xs font-serif text-[#B8A998] leading-relaxed whitespace-pre-wrap">
                        {suggestion.beforeExcerpt}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#0A0908] border border-emerald-900/40 space-y-2">
                      <span className="text-xs font-mono text-emerald-400 uppercase block">After (Proposed)</span>
                      <p className="text-xs font-serif text-[#F1E7D5] leading-relaxed whitespace-pre-wrap">
                        {suggestion.afterExcerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#2A1D17]">
                    <button
                      type="button"
                      onClick={() => setSuggestion(null)}
                      className="px-4 py-2 text-xs font-mono text-[#B8A998] hover:text-[#F1E7D5]"
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      onClick={handleApproveAndApply}
                      className="px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold"
                    >
                      Approve & Apply Change
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
