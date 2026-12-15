import React from 'react';
import { Shield, X } from 'lucide-react';
import { Investigation } from '../types';
import { calculateSuspectSuspicion } from '../utils/fairnessEngine';

interface SuspectTrackerProps {
  investigation: Investigation;
  onClose: () => void;
}

export const SuspectTracker: React.FC<SuspectTrackerProps> = ({ investigation, onClose }) => {
  const suspects = investigation.analysis?.suspects || [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-label="Suspect and Alibi Tracker"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-[#F1E7D5]">
        <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between bg-[#15110E] shrink-0">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-[#C9A45C]" />
            <div>
              <h2 className="text-xl font-serif text-[#F1E7D5]">Suspicion & Alibi Tracker</h2>
              <span className="text-xs font-mono text-[#C9A45C]">
                Suspicion meters calculated strictly from manuscript evidence and contradictions
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Suspect Tracker"
            className="p-2 text-[#B8A998] hover:text-[#F1E7D5] bg-[#0A0908] border border-[#2A1D17] rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {suspects.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#0A0908] border border-[#2A1D17] text-center space-y-2">
              <p className="text-sm font-serif text-[#F1E7D5]">No suspects profiled in this manuscript.</p>
              <p className="text-xs text-[#B8A998]">
                If this story is a mystery with suspects, re-run AI analysis to extract motives, opportunities, and alibis.
              </p>
            </div>
          ) : (
            suspects.map((suspect) => {
              const computedLevel = calculateSuspectSuspicion(suspect);
              return (
                <div key={suspect.id} className="p-6 rounded-2xl bg-[#0A0908] border border-[#2A1D17] space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-serif font-semibold text-[#F1E7D5]">{suspect.name}</h3>
                      <span className="text-xs font-mono text-[#C9A45C]">Motive: {suspect.motive}</span>
                      <span className="block text-xs text-[#B8A998] mt-0.5">Opportunity: {suspect.opportunity}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono text-[#B8A998] block">Evidence-Based Suspicion</span>
                      <span className="text-2xl font-serif font-bold text-amber-400 tabular-nums">{computedLevel}%</span>
                    </div>
                  </div>

                  <div className="w-full bg-[#211813] rounded-full h-2 overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${computedLevel}%` }} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#211813] border border-[#2A1D17] space-y-2">
                      <span className="font-mono text-[#C9A45C] block">Evidence Against</span>
                      {suspect.evidenceAgainst.length > 0 ? (
                        <ul className="list-disc list-inside text-[#B8A998] space-y-1">
                          {suspect.evidenceAgainst.map((e, i) => <li key={i}>{e}</li>)}
                        </ul>
                      ) : (
                        <p className="text-[#B8A998]/60 italic">None recorded.</p>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#211813] border border-[#2A1D17] space-y-2">
                      <span className="font-mono text-emerald-400 block">Evidence Supporting</span>
                      {suspect.evidenceSupporting.length > 0 ? (
                        <ul className="list-disc list-inside text-[#B8A998] space-y-1">
                          {suspect.evidenceSupporting.map((e, i) => <li key={i}>{e}</li>)}
                        </ul>
                      ) : (
                        <p className="text-[#B8A998]/60 italic">None recorded.</p>
                      )}
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#211813] border border-[#2A1D17] space-y-2">
                      <span className="font-mono text-amber-400 block">Alibi & Contradictions</span>
                      <p className="text-[#B8A998]"><strong>Alibi:</strong> {suspect.alibi}</p>
                      {suspect.contradictions.length > 0 ? (
                        <ul className="list-disc list-inside text-amber-300 space-y-1">
                          {suspect.contradictions.map((c, i) => <li key={i}>{c}</li>)}
                        </ul>
                      ) : (
                        <p className="text-[#B8A998]/60 italic">No contradictions found.</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
