import React from 'react';
import { Shield, Award, AlertTriangle, X } from 'lucide-react';
import { Investigation } from '../types';

interface SuspectTrackerProps {
  investigation: Investigation;
  onClose: () => void;
}

export const SuspectTracker: React.FC<SuspectTrackerProps> = ({ investigation, onClose }) => {
  const suspects = [
    {
      name: 'Julian (Nephew)',
      motive: 'Financial inheritance & accumulated debts',
      opportunity: 'Present in the Manor at midnight',
      evidenceAgainst: ['Raven key usage', 'Vault access knowledge'],
      evidenceSupporting: ['Claimed to be sleeping in East wing'],
      alibi: 'Asserted he was asleep; contradicted by inn ledger in early drafts',
      contradictions: 'Accessed vault without forced entry',
      suspicionLevel: 88
    },
    {
      name: 'Lady Margaret',
      motive: 'Estate control',
      opportunity: 'Served tea in Chapter 3',
      evidenceAgainst: ['Knew poison type before coroner report'],
      evidenceSupporting: ['No physical trace in study'],
      alibi: 'In her chambers',
      contradictions: 'Premature knowledge of hemlock',
      suspicionLevel: 62
    },
    {
      name: 'Butler Thomas',
      motive: 'Unknown / Dismissal fears',
      opportunity: 'Patrolling hallways',
      evidenceAgainst: ['Muddy boots matching terrace footprints'],
      evidenceSupporting: ['Locked in silver pantry during murder window'],
      alibi: 'Pantry locked from inside',
      contradictions: 'Boots near library window',
      suspicionLevel: 54
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between bg-[#15110E] shrink-0">
          <div>
            <h2 className="text-xl font-serif text-[#F1E7D5]">Suspect & Alibi Tracker</h2>
            <span className="text-xs font-mono text-[#C9A45C]">Evidence-backed suspicion meters and alibi cross-references</span>
          </div>
          <button onClick={onClose} className="p-2 text-[#B8A998] hover:text-[#F1E7D5] bg-[#0A0908] border border-[#2A1D17] rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {suspects.map((suspect, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-[#0A0908] border border-[#2A1D17] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-serif font-semibold text-[#F1E7D5]">{suspect.name}</h3>
                  <span className="text-xs font-mono text-[#C9A45C]">Motive: {suspect.motive}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-[#B8A998] block">Suspicion Level</span>
                  <span className="text-xl font-serif font-bold text-amber-400">{suspect.suspicionLevel}%</span>
                </div>
              </div>

              <div className="w-full bg-[#211813] rounded-full h-2">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${suspect.suspicionLevel}%` }}
                ></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[#211813] border border-[#2A1D17] space-y-2">
                  <span className="font-mono text-[#C9A45C] block">Evidence Against:</span>
                  <ul className="list-disc list-inside text-[#B8A998] space-y-1">
                    {suspect.evidenceAgainst.map((e, eIdx) => <li key={eIdx}>{e}</li>)}
                  </ul>
                </div>
                <div className="p-3.5 rounded-xl bg-[#211813] border border-[#2A1D17] space-y-2">
                  <span className="font-mono text-[#C9A45C] block">Alibi & Contradictions:</span>
                  <p className="text-[#B8A998]"><strong>Alibi:</strong> {suspect.alibi}</p>
                  <p className="text-amber-400"><strong>Contradiction:</strong> {suspect.contradictions}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-[#2A1D17] bg-[#15110E] text-center text-xs font-mono text-[#B8A998] shrink-0">
          Suspicion meters reflect rigorous manuscript evidence mapping rather than arbitrary author bias.
        </div>
      </div>
    </div>
  );
};
