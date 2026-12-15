import React, { useState } from 'react';
import { Sparkles, Shield, RefreshCw, X, ArrowRight } from 'lucide-react';
import { Investigation } from '../types';

interface WhatIfSimulatorProps {
  investigation: Investigation;
  onClose: () => void;
}

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({ investigation, onClose }) => {
  const [scenario, setScenario] = useState<string>('remove_watch');
  const [simulating, setSimulating] = useState<boolean>(false);
  const [simResult, setSimResult] = useState<string | null>(null);

  const handleRunSimulation = () => {
    setSimulating(true);
    setTimeout(() => {
      setSimulating(false);
      if (scenario === 'remove_watch') {
        setSimResult('If the stopped clock/silver key clue is removed, fairness score drops from 78% to 42%. The final reveal in Chapter 7 becomes an unearned Deus ex machina with zero prior physical establishment.');
      } else if (scenario === 'change_murderer') {
        setSimResult('If Butler Thomas becomes the murderer, existing clues regarding the raven key (Chapter 1) and vault access (Chapter 6) no longer connect logically, requiring extensive rewrites in Chapters 3-5.');
      } else {
        setSimResult('Testing reveal two chapters earlier: The clue chain becomes heavily frontloaded, resulting in a premature solution before the middle act red herrings resolve.');
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-2xl w-full p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2A1D17] border border-[#C9A45C]/40 flex items-center justify-center text-[#C9A45C]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xl font-serif text-[#F1E7D5]">What-if Mystery Simulator</h3>
              <span className="text-xs font-mono text-[#C9A45C]">Test narrative changes on a temporary sandbox copy</span>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-[#B8A998] hover:text-[#F1E7D5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block text-xs font-mono uppercase tracking-wider text-[#B8A998]">Select Hypothetical Change</label>
          <select
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-[#0A0908] border border-[#2A1D17] text-sm text-[#F1E7D5] font-serif"
          >
            <option value="remove_watch">What if the stopped clock & silver key clue is removed?</option>
            <option value="change_murderer">What if Butler Thomas becomes the actual murderer?</option>
            <option value="early_reveal">What if the final reveal happens two chapters earlier?</option>
          </select>

          <button
            onClick={handleRunSimulation}
            disabled={simulating}
            className="w-full py-3 text-xs font-mono uppercase tracking-wider text-[#0A0908] bg-[#C9A45C] hover:bg-[#d4b068] rounded-xl font-bold transition-all flex items-center justify-center gap-2"
          >
            {simulating ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Simulate Impact on Fairness & Clues'}
          </button>

          {simResult && (
            <div className="p-6 rounded-xl bg-[#0A0908] border border-[#C9A45C]/40 space-y-3">
              <span className="text-xs font-mono text-[#C9A45C] block">Sandbox Simulation Result:</span>
              <p className="text-sm text-[#B8A998] leading-relaxed font-serif">{simResult}</p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[#2A1D17] text-center text-xs font-mono text-[#B8A998]">
          Sandbox mode ensures your original manuscript remains unmodified until you choose to apply changes.
        </div>
      </div>
    </div>
  );
};
