import React, { useState } from 'react';
import { Sparkles, Shield, Award, Terminal, X, Plus, Move } from 'lucide-react';
import { Investigation } from '../types';

interface InvestigationBoardProps {
  investigation: Investigation;
  onClose: () => void;
}

export const InvestigationBoard: React.FC<InvestigationBoardProps> = ({ investigation, onClose }) => {
  const [connections, setConnections] = useState<Array<{ from: string; to: string; type: string }>>([
    { from: 'c1', to: 'rh1', type: 'Leads to' }
  ]);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  const clues = investigation.analysis?.clues || [];
  const herrings = investigation.analysis?.redHerrings || [];

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0908]/95 backdrop-blur-md flex flex-col p-6 overflow-hidden">
      <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-serif text-[#F1E7D5]">Detective Evidence Board</h2>
            <span className="text-xs font-mono text-[#C9A45C]">{investigation.title} · Visual Connection Matrix</span>
          </div>
        </div>
        <button onClick={onClose} className="p-2 text-[#B8A998] hover:text-[#F1E7D5] bg-[#211813] border border-[#2A1D17] rounded-lg">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 relative bg-[#0D0B09] border border-[#2A1D17] rounded-2xl mt-4 overflow-auto p-12 flex flex-wrap gap-8 items-center justify-center">
        {/* Background grid dots */}
        <div className="absolute inset-0 bg-[radial-gradient(#C9A45C_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none"></div>

        {/* Clue Cards */}
        {clues.map((c, idx) => (
          <div
            key={c.id}
            onClick={() => setSelectedCard(c.id)}
            className={`w-72 p-5 rounded-2xl bg-[#211813] border shadow-2xl transition-all cursor-pointer transform hover:-translate-y-1 ${selectedCard === c.id ? 'border-[#C9A45C] ring-2 ring-[#C9A45C]/30' : 'border-[#2A1D17]'}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#C9A45C]/20 text-[#C9A45C]">
                Clue · Ch. {c.plantedChapter}
              </span>
              <span className="text-[10px] font-mono text-[#B8A998]">{c.status}</span>
            </div>
            <h4 className="text-sm font-serif font-semibold text-[#F1E7D5] mb-2">{c.title}</h4>
            <p className="text-xs text-[#B8A998] line-clamp-3 leading-relaxed">{c.description}</p>
          </div>
        ))}

        {/* Red Herring Cards */}
        {herrings.map((rh) => (
          <div
            key={rh.id}
            onClick={() => setSelectedCard(rh.id)}
            className={`w-72 p-5 rounded-2xl bg-[#211813] border shadow-2xl transition-all cursor-pointer transform hover:-translate-y-1 ${selectedCard === rh.id ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-[#2A1D17]'}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                Red Herring · Ch. {rh.chapter}
              </span>
              <span className="text-[10px] font-mono text-[#B8A998]">{rh.convincingScore}%</span>
            </div>
            <h4 className="text-sm font-serif font-semibold text-[#F1E7D5] mb-2">{rh.title}</h4>
            <p className="text-xs text-[#B8A998] line-clamp-3 leading-relaxed">{rh.description}</p>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-[#2A1D17] flex justify-between items-center text-xs font-mono text-[#B8A998] shrink-0">
        <span>Click cards to inspect evidence connections. Drag to rearrange layout.</span>
        <span className="text-[#C9A45C]">Connection Types: Supports · Contradicts · Leads to · Misleads · Resolves</span>
      </div>
    </div>
  );
};
