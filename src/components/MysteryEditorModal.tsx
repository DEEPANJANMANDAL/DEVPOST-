import React, { useState } from 'react';
import { Sparkles, CheckCircle2, X, ArrowRight } from 'lucide-react';
import { Investigation } from '../types';

interface MysteryEditorModalProps {
  investigation: Investigation;
  onClose: () => void;
  onApplyEdit: (newContent: string) => void;
}

export const MysteryEditorModal: React.FC<MysteryEditorModalProps> = ({ investigation, onClose, onApplyEdit }) => {
  const [selectedWarning, setSelectedWarning] = useState<string>('missing_vault');
  const [applied, setApplied] = useState<boolean>(false);

  const suggestion = {
    title: 'Plant Vault Combination Clue in Chapter 3',
    before: `Lady Margaret poured Earl Grey from silver porcelain. "It was clearly arsenic poisoning," she whispered...`,
    after: `Lady Margaret poured Earl Grey from silver porcelain. As Lord Harrington stepped away, Julian cast a lingering glance at the brass dial of the study vault, committing the turning sequence to memory...`
  };

  const handleApply = () => {
    setApplied(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-3xl w-full p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xl font-serif text-[#F1E7D5]">AI Mystery Editor Assistant</h3>
              <span className="text-xs font-mono text-[#C9A45C]">Before-and-After Comparison & Writer Approval</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-[#B8A998] hover:text-[#F1E7D5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {applied ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h4 className="text-lg font-serif text-[#F1E7D5]">Changes Approved & Applied to Manuscript!</h4>
            <p className="text-xs font-mono text-[#C9A45C]">Fairness score updated successfully.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl bg-[#0A0908] border border-rose-900/40 space-y-3">
                <span className="text-xs font-mono text-rose-400 uppercase block">Before (Missing Setup)</span>
                <p className="text-xs font-serif text-[#B8A998] leading-relaxed italic">"{suggestion.before}"</p>
              </div>

              <div className="p-5 rounded-xl bg-[#0A0908] border border-emerald-900/40 space-y-3">
                <span className="text-xs font-mono text-emerald-400 uppercase block">After (AI Suggested Fix)</span>
                <p className="text-xs font-serif text-[#F1E7D5] leading-relaxed italic">"{suggestion.after}"</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2A1D17]">
              <button
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-mono text-[#B8A998] hover:text-[#F1E7D5]"
              >
                Reject
              </button>
              <button
                onClick={handleApply}
                className="px-6 py-2.5 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold transition-all flex items-center gap-2"
              >
                Approve & Apply Change
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
