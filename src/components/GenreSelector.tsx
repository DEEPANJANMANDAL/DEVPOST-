import React from 'react';
import { Sparkles, Shield, X } from 'lucide-react';

interface GenreSelectorProps {
  currentGenre: string;
  onSelectGenre: (genre: string) => void;
  onClose: () => void;
}

export const GenreSelector: React.FC<GenreSelectorProps> = ({ currentGenre, onSelectGenre, onClose }) => {
  const genres = [
    'Detective Mystery',
    'Psychological Thriller',
    'Crime Fiction',
    'Murder Mystery',
    'Cozy Mystery',
    'Suspense Thriller',
    'Gothic Mystery',
    'Science Fiction Mystery',
    'Fantasy Mystery'
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-xl w-full p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xl font-serif text-[#F1E7D5]">Genre Lens Selection</h3>
              <span className="text-xs font-mono text-[#C9A45C]">Adapt analysis criteria to your specific mystery sub-genre</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-[#B8A998] hover:text-[#F1E7D5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {genres.map((g, idx) => (
            <button
              key={idx}
              onClick={() => {
                onSelectGenre(g);
                onClose();
              }}
              className={`p-4 rounded-xl border text-left transition-all font-serif text-sm ${currentGenre === g ? 'bg-[#2A1D17] border-[#C9A45C] text-[#F1E7D5]' : 'bg-[#0A0908] border-[#2A1D17] text-[#B8A998] hover:border-[#C9A45C]/40'}`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="pt-4 border-t border-[#2A1D17] text-center text-xs font-mono text-[#B8A998]">
          Each genre lens automatically tunes the AI detective engine's focus on clues, pacing, and psychological reliability.
        </div>
      </div>
    </div>
  );
};
