import React from 'react';
import { AlertTriangle, BookOpen, Users, X } from 'lucide-react';
import { Investigation } from '../types';
import { detectKnowledgeInconsistencies } from '../utils/fairnessEngine';

interface CharacterKnowledgeTrackerProps {
  investigation: Investigation;
  onJumpToChapter: (chapterNum: number) => void;
  onClose: () => void;
}

export const CharacterKnowledgeTracker: React.FC<CharacterKnowledgeTrackerProps> = ({
  investigation,
  onJumpToChapter,
  onClose,
}) => {
  const characters = investigation.analysis?.characterKnowledge || [];
  const inconsistencies = detectKnowledgeInconsistencies(characters);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-label="Character Knowledge Tracker"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-[#F1E7D5]">
        <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between bg-[#15110E] shrink-0">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-[#C9A45C]" />
            <div>
              <h2 className="text-xl font-serif text-[#F1E7D5]">Character Knowledge Tracker</h2>
              <span className="text-xs font-mono text-[#C9A45C]">
                Who knows what, when they learn it, and premature-knowledge alerts
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Character Knowledge Tracker"
            className="p-2 text-[#B8A998] hover:text-[#F1E7D5] bg-[#0A0908] border border-[#2A1D17] rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {inconsistencies.length > 0 && (
            <div className="p-5 rounded-xl bg-amber-950/30 border border-amber-600/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                <AlertTriangle className="w-4 h-4" /> Premature Character Knowledge Detected ({inconsistencies.length})
              </div>
              {inconsistencies.map((inc, i) => (
                <p key={i} className="text-xs text-[#F1E7D5]/90 leading-relaxed">
                  <strong>{inc.character}</strong> acts on or references “{inc.fact}” in{' '}
                  <span className="font-mono text-amber-300">Chapter {inc.usedChapter}</span> before it is learned/established in{' '}
                  <span className="font-mono text-[#C9A45C]">Chapter {inc.learnedChapter}</span>.
                </p>
              ))}
            </div>
          )}

          {characters.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#0A0908] border border-[#2A1D17] text-center space-y-2">
              <p className="text-sm font-serif text-[#F1E7D5]">No character knowledge milestones extracted yet.</p>
              <p className="text-xs text-[#B8A998]">
                Run AI manuscript analysis on your story to map what each character learns chapter by chapter.
              </p>
            </div>
          ) : (
            characters.map((char, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-[#0A0908] border border-[#2A1D17] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-serif font-semibold text-[#F1E7D5]">{char.character}</h3>
                    <span className="text-xs font-mono text-[#C9A45C]">{char.role}</span>
                  </div>
                  <span className="text-xs font-mono text-[#B8A998] tabular-nums">
                    {char.milestones.length} Milestones
                  </span>
                </div>

                <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-[#2A1D17] pl-8">
                  {char.milestones.map((m, mIdx) => {
                    const premature = m.isPremature || (typeof m.usedInChapter === 'number' && m.usedInChapter < m.chapter);
                    return (
                      <div key={mIdx} className="relative space-y-1">
                        <div
                          className={`absolute -left-5 top-1.5 w-2.5 h-2.5 rounded-full border-2 border-[#0A0908] ${
                            premature ? 'bg-amber-400' : 'bg-[#C9A45C]'
                          }`}
                        />
                        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                          <button
                            type="button"
                            onClick={() => {
                              onJumpToChapter(m.usedInChapter ?? m.chapter);
                              onClose();
                            }}
                            className="text-[#C9A45C] hover:underline flex items-center gap-1"
                          >
                            <BookOpen className="w-3 h-3" /> Chapter {m.chapter}
                          </button>
                          {typeof m.usedInChapter === 'number' && (
                            <span className="text-[#B8A998]">· Used in Ch. {m.usedInChapter}</span>
                          )}
                          {premature && (
                            <span className="text-amber-400">· Premature Knowledge Flag</span>
                          )}
                        </div>
                        <p className="text-sm text-[#B8A998]">{m.fact}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
