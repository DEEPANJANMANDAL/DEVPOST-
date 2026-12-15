import React from 'react';
import { Terminal, X } from 'lucide-react';

interface ShortcutsModalProps {
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ onClose }) => {
  const shortcuts = [
    { key: 'J / ArrowDown', desc: 'Navigate to next chapter' },
    { key: 'K / ArrowUp', desc: 'Navigate to previous chapter' },
    { key: 'F', desc: 'Mark clue payoff / resolve evidence' },
    { key: 'X', desc: 'Set aside item or red herring' },
    { key: '?', desc: 'Open keyboard shortcuts guide' },
    { key: 'Esc', desc: 'Close dialogs and modals' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#2A1D17]">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[#C9A45C]" />
            <h3 className="text-lg font-serif text-[#F1E7D5]">Keyboard Shortcuts</h3>
          </div>
          <button onClick={onClose} className="p-1 text-[#B8A998] hover:text-[#F1E7D5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 font-mono text-xs">
          {shortcuts.map((s, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-[#0A0908] border border-[#2A1D17]">
              <span className="text-[#B8A998]">{s.desc}</span>
              <kbd className="px-2.5 py-1 rounded bg-[#2A1D17] text-[#C9A45C] border border-[#C9A45C]/30 font-bold">{s.key}</kbd>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#2A1D17] text-center text-[11px] font-mono text-[#B8A998]">
          Press <kbd className="px-1.5 py-0.5 rounded bg-[#2A1D17] text-[#C9A45C]">Esc</kbd> to close.
        </div>
      </div>
    </div>
  );
};
