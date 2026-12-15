import React from 'react';
import { Sparkles, X, Check } from 'lucide-react';
import { MysteryGenre } from '../types';

interface GenreSelectorProps {
  currentGenre: string;
  detectedGenre?: string;
  onSelectGenre: (genre: string) => void;
  onClose: () => void;
}

const GENRES: { name: MysteryGenre; emphasis: string }[] = [
  { name: 'Detective Mystery', emphasis: 'Strict fair-play clue establishment & deductive logic' },
  { name: 'Psychological Thriller', emphasis: 'Unreliable narration, perspective shifts & inner tension' },
  { name: 'Crime Fiction', emphasis: 'Forensic evidence chains, motive & procedural accuracy' },
  { name: 'Murder Mystery', emphasis: 'Means, motive, opportunity & alibi contradictions' },
  { name: 'Cozy Mystery', emphasis: 'Social dialogue clues, tight suspect circles & clean payoffs' },
  { name: 'Suspense Thriller', emphasis: 'Pacing, spoiler containment & escalating stakes' },
  { name: 'Gothic Mystery', emphasis: 'Environmental atmosphere, hidden rooms & family secrets' },
  { name: 'Science Fiction Mystery', emphasis: 'Consistent speculative tech rules established early' },
  { name: 'Fantasy Mystery', emphasis: 'Magic system constraints established prior to solutions' },
];

export const GenreSelector: React.FC<GenreSelectorProps> = ({
  currentGenre,
  detectedGenre,
  onSelectGenre,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-label="Genre Lens Selection"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-2xl w-full p-6 md:p-8 shadow-2xl space-y-6 text-[#F1E7D5]">
        <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17]">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#C9A45C]" />
            <div>
              <h2 className="text-xl font-serif text-[#F1E7D5]">Genre Lens Selection</h2>
              <span className="text-xs font-mono text-[#C9A45C]">
                {detectedGenre ? `Auto-detected: ${detectedGenre} · Manual override active` : 'Adapt fairness evaluation criteria by sub-genre'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Genre Lens"
            className="p-1.5 text-[#B8A998] hover:text-[#F1E7D5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {GENRES.map((g) => {
            const active = currentGenre === g.name;
            return (
              <button
                key={g.name}
                type="button"
                onClick={() => {
                  onSelectGenre(g.name);
                  onClose();
                }}
                className={`p-4 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-[#2A1D17] border-[#C9A45C] text-[#F1E7D5]'
                    : 'bg-[#0A0908] border-[#2A1D17] text-[#B8A998] hover:border-[#C9A45C]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-serif text-sm font-semibold text-[#F1E7D5]">{g.name}</span>
                  {active && <Check className="w-4 h-4 text-[#C9A45C]" />}
                </div>
                <p className="text-[11px] text-[#B8A998] leading-relaxed">{g.emphasis}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
