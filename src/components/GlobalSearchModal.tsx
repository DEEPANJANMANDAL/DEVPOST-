import React, { useState, useMemo } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { Investigation } from '../types';

interface GlobalSearchModalProps {
  investigation: Investigation;
  onJumpToChapter: (chapterNum: number) => void;
  onSelectTab: (tab: 'manuscript' | 'clues' | 'herrings' | 'timeline' | 'warnings' | 'reports') => void;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  investigation,
  onJumpToChapter,
  onSelectTab,
  onClose,
}) => {
  const [query, setQuery] = useState<string>('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const items: Array<{ kind: string; title: string; subtitle: string; chapter?: number; tab: 'manuscript' | 'clues' | 'herrings' | 'warnings' }> = [];

    investigation.analysis?.clues?.forEach((c) => {
      if (
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.quote || '').toLowerCase().includes(q)
      ) {
        items.push({
          kind: 'Clue',
          title: c.title,
          subtitle: `Ch. ${c.plantedChapter} · ${c.description}`,
          chapter: c.plantedChapter,
          tab: 'clues',
        });
      }
    });

    investigation.analysis?.redHerrings?.forEach((rh) => {
      if (rh.title.toLowerCase().includes(q) || rh.description.toLowerCase().includes(q)) {
        items.push({
          kind: 'Red Herring',
          title: rh.title,
          subtitle: `Ch. ${rh.chapter} · ${rh.description}`,
          chapter: rh.chapter,
          tab: 'herrings',
        });
      }
    });

    investigation.analysis?.missingClues?.forEach((mc) => {
      if (mc.unsupportedConclusion.toLowerCase().includes(q) || mc.missingInfo.toLowerCase().includes(q)) {
        items.push({
          kind: 'Missing Clue',
          title: mc.unsupportedConclusion,
          subtitle: `Ch. ${mc.chapter} · ${mc.missingInfo}`,
          chapter: mc.chapter,
          tab: 'warnings',
        });
      }
    });

    investigation.chapters.forEach((ch) => {
      if (ch.title.toLowerCase().includes(q) || ch.content.toLowerCase().includes(q)) {
        items.push({
          kind: 'Chapter Text',
          title: ch.title,
          subtitle: ch.content.slice(0, 120) + '...',
          chapter: ch.number,
          tab: 'manuscript',
        });
      }
    });

    return items;
  }, [query, investigation]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
      role="dialog"
      aria-label="Global Search"
    >
      <div className="bg-[#211813] border border-[#2A1D17] rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden text-[#F1E7D5]">
        <div className="p-4 border-b border-[#2A1D17] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#C9A45C]" />
          <input
            type="text"
            autoFocus
            aria-label="Search across clues, red herrings, warnings, and chapters"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clues, red herrings, warnings, or manuscript passages..."
            className="flex-1 bg-transparent text-sm text-[#F1E7D5] placeholder-[#B8A998]/50 focus:outline-none"
          />
          <button type="button" onClick={onClose} aria-label="Close Search" className="p-1 text-[#B8A998] hover:text-[#F1E7D5]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-2">
          {!query.trim() ? (
            <p className="p-6 text-center text-xs font-mono text-[#B8A998]">
              Type a keyword (e.g. "watch", "key", "poison", "arsenic") to search across all findings.
            </p>
          ) : results.length === 0 ? (
            <p className="p-6 text-center text-xs font-mono text-[#B8A998]">
              No manuscript items match "{query}".
            </p>
          ) : (
            results.map((r, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (r.chapter) onJumpToChapter(r.chapter);
                  onSelectTab(r.tab);
                  onClose();
                }}
                className="w-full text-left p-3.5 rounded-xl bg-[#0A0908] border border-[#2A1D17] hover:border-[#C9A45C]/50 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-mono text-[#C9A45C] uppercase block">{r.kind}</span>
                  <div className="text-sm font-serif font-semibold text-[#F1E7D5] truncate">{r.title}</div>
                  <div className="text-xs text-[#B8A998] truncate">{r.subtitle}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#C9A45C] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
