import React from 'react';
import { Award, CheckCircle2, Sparkles, X } from 'lucide-react';
import { Achievement } from '../types';

interface ProgrammeModalProps {
  achievements: Achievement[];
  onClose: () => void;
}

export const ProgrammeModal: React.FC<ProgrammeModalProps> = ({ achievements, onClose }) => {
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="programme-modal-title"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between shrink-0 bg-[#15110E]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="programme-modal-title" className="text-xl font-serif text-[#F1E7D5]">Detective Programme & Achievements</h2>
              <span className="text-xs font-mono text-[#C9A45C]">Unlocked: {unlockedCount} of {achievements.length} Tickets</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Detective Programme"
            className="p-2 text-[#B8A998] hover:text-[#F1E7D5] rounded-lg bg-[#0A0908] border border-[#2A1D17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Achievement List Grid */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border transition-all flex items-start gap-4 ${ach.unlocked ? 'bg-[#2A1D17] border-[#C9A45C]/40' : 'bg-[#0A0908]/50 border-[#2A1D17] opacity-60'}`}
              >
                <div className="text-2xl p-2 rounded-lg bg-[#0A0908] border border-[#2A1D17] shrink-0">
                  {ach.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-serif font-semibold text-[#F1E7D5] truncate">{ach.title}</h3>
                    {ach.unlocked ? (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Unlocked
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#2A1D17] text-[#B8A998]">
                        {ach.progress || 'Locked'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#B8A998] leading-relaxed">{ach.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#2A1D17] bg-[#15110E] text-center text-xs font-mono text-[#B8A998] shrink-0">
          Complete investigations and track clue chains to unlock all 19 detective badges.
        </div>
      </div>
    </div>
  );
};
