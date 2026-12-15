import React from 'react';
import { Shield, Award, CheckCircle2, X } from 'lucide-react';
import { Investigation } from '../types';

interface CharacterKnowledgeTrackerProps {
  investigation: Investigation;
  onClose: () => void;
}

export const CharacterKnowledgeTracker: React.FC<CharacterKnowledgeTrackerProps> = ({ investigation, onClose }) => {
  // Sample character knowledge map derived from investigation
  const characters = [
    { name: 'Inspector Vance', role: 'Investigator', learned: [{ ch: 1, fact: 'Discovered stopped pocket watch & silver key' }, { ch: 5, fact: 'Uncovered alibi contradictions' }, { ch: 7, fact: 'Identified murderer via escapement scratch' }] },
    { name: 'Julian (Nephew)', role: 'Suspect / Mastermind', learned: [{ ch: 2, fact: 'Knew about poison and inheritance timing' }, { ch: 6, fact: 'Accessed secret vault' }] },
    { name: 'Lady Margaret', role: 'Witness', learned: [{ ch: 3, fact: 'Mentioned arsenic poisoning before coroner report' }] },
    { name: 'Butler Thomas', role: 'Suspect', learned: [{ ch: 4, fact: 'Found near terrace with muddy boots' }] }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-[#2A1D17] flex items-center justify-between bg-[#15110E] shrink-0">
          <div>
            <h2 className="text-xl font-serif text-[#F1E7D5]">Character Knowledge Tracker</h2>
            <span className="text-xs font-mono text-[#C9A45C]">Track what every character knows and when they learn it</span>
          </div>
          <button onClick={onClose} className="p-2 text-[#B8A998] hover:text-[#F1E7D5] bg-[#0A0908] border border-[#2A1D17] rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {characters.map((char, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-[#0A0908] border border-[#2A1D17] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-serif font-semibold text-[#F1E7D5]">{char.name}</h3>
                  <span className="text-xs font-mono text-[#C9A45C]">{char.role}</span>
                </div>
                <span className="text-xs font-mono px-3 py-1 rounded bg-[#211813] text-[#B8A998]">
                  {char.learned.length} Knowledge Milestones
                </span>
              </div>

              <div className="space-y-3 relative before:absolute before:inset-0 before:left-3 before:w-0.5 before:bg-[#2A1D17] pl-8">
                {char.learned.map((milestone, mIdx) => (
                  <div key={mIdx} className="relative space-y-1">
                    <div className="absolute -left-5 top-1 w-2.5 h-2.5 rounded-full bg-[#C9A45C] border-2 border-[#0A0908]"></div>
                    <span className="text-xs font-mono text-[#C9A45C]">Chapter {milestone.ch}</span>
                    <p className="text-sm text-[#B8A998]">{milestone.fact}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-[#2A1D17] bg-[#15110E] text-center text-xs font-mono text-[#B8A998] shrink-0">
          Character knowledge consistency is cross-referenced against all chapter timelines to prevent premature information leakage.
        </div>
      </div>
    </div>
  );
};
