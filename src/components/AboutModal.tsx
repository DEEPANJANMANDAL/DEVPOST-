import React from 'react';
import { Sparkles, X } from 'lucide-react';

interface AboutModalProps {
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-xl w-full p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 id="about-modal-title" className="text-xl font-serif text-[#F1E7D5]">About Chekhov's Gunners</h3>
              <span className="text-xs font-mono text-[#C9A45C]">Master Manuscript Detective & Clue Tracker</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close About dialog"
            className="p-1 text-[#B8A998] hover:text-[#F1E7D5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-[#B8A998] leading-relaxed font-serif">
          <p>
            "Every clue has a purpose. Every mystery has an answer."
          </p>
          <p className="font-sans text-xs">
            Named after Anton Chekhov's famous dramatic principle ("If in the first act you have hung a pistol on the wall, then in the following one it should be fired"), Chekhov's Gunners is an advanced manuscript analysis platform for mystery, thriller, and fiction writers.
          </p>
          <p className="font-sans text-xs">
            Powered by state-of-the-art Gemini intelligence, the platform inspects your narrative chapter-by-chapter, verifying that clues are planted early, red herrings are convincing, and final reveals are thoroughly earned.
          </p>
        </div>

        <div className="pt-4 border-t border-[#2A1D17] flex justify-between items-center text-xs font-mono text-[#C9A45C]">
          <span>Plant it. Track it. Pay it off.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#C9A45C] text-[#0A0908] rounded-lg font-bold hover:bg-[#d4b068] transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
