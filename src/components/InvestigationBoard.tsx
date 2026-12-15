import React, { useState, useMemo, useRef } from 'react';
import { Sparkles, X, Link2, Trash2, BookOpen } from 'lucide-react';
import { BoardCard, ConnectionType, Investigation, TimelineConnection } from '../types';

interface InvestigationBoardProps {
  investigation: Investigation;
  onUpdateInvestigation: (updated: Investigation) => void;
  onJumpToChapter: (chapterNum: number) => void;
  onClose: () => void;
}

const CONNECTION_TYPES: ConnectionType[] = [
  'Supports',
  'Contradicts',
  'Leads to',
  'Misleads',
  'Resolves',
  'Depends on',
];

const CONNECTION_COLORS: Record<ConnectionType, string> = {
  Supports: '#34D399',
  Contradicts: '#F43F5E',
  'Leads to': '#C9A45C',
  Misleads: '#F59E0B',
  Resolves: '#60A5FA',
  'Depends on': '#A78BFA',
};

export const InvestigationBoard: React.FC<InvestigationBoardProps> = ({
  investigation,
  onUpdateInvestigation,
  onJumpToChapter,
  onClose,
}) => {
  const initialCards: BoardCard[] = useMemo(() => {
    if (investigation.boardCards && investigation.boardCards.length > 0) {
      return investigation.boardCards;
    }
    const cards: BoardCard[] = [];
    const clues = investigation.analysis?.clues || [];
    const herrings = investigation.analysis?.redHerrings || [];
    const suspects = investigation.analysis?.suspects || [];
    const reveals = investigation.analysis?.reveals || [];

    clues.forEach((c, idx) => {
      cards.push({
        id: c.id,
        refId: c.id,
        kind: 'clue',
        title: c.title,
        subtitle: c.description,
        chapter: c.plantedChapter,
        x: 40 + (idx % 3) * 280,
        y: 40 + Math.floor(idx / 3) * 190,
      });
    });

    herrings.forEach((rh, idx) => {
      cards.push({
        id: rh.id,
        refId: rh.id,
        kind: 'red_herring',
        title: rh.title,
        subtitle: rh.description,
        chapter: rh.chapter,
        x: 60 + ((clues.length + idx) % 3) * 280,
        y: 60 + Math.floor((clues.length + idx) / 3) * 190,
      });
    });

    suspects.slice(0, 3).forEach((s, idx) => {
      cards.push({
        id: s.id,
        refId: s.id,
        kind: 'character',
        title: s.name,
        subtitle: `Motive: ${s.motive}`,
        chapter: 1,
        x: 60 + idx * 280,
        y: 420,
      });
    });

    reveals.forEach((rev, idx) => {
      cards.push({
        id: rev.id,
        refId: rev.id,
        kind: 'reveal',
        title: rev.title,
        subtitle: rev.description,
        chapter: rev.chapter,
        x: 320 + idx * 280,
        y: 590,
      });
    });

    return cards;
  }, [investigation]);

  const [cards, setCards] = useState<BoardCard[]>(initialCards);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(cards[0]?.id || null);
  const [connectFromId, setConnectFromId] = useState<string>('');
  const [connectToId, setConnectToId] = useState<string>('');
  const [connectType, setConnectType] = useState<ConnectionType>('Leads to');
  const draggingRef = useRef<{ id: string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const connections = investigation.analysis?.timelineConnections || [];

  const persistBoard = (nextCards: BoardCard[], nextConnections: TimelineConnection[]) => {
    onUpdateInvestigation({
      ...investigation,
      boardCards: nextCards,
      analysis: {
        ...investigation.analysis,
        timelineConnections: nextConnections,
      },
    });
  };

  const handlePointerDown = (e: React.PointerEvent, card: BoardCard) => {
    if ((e.target as HTMLElement).closest('button')) return;
    draggingRef.current = {
      id: card.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: card.x,
      origY: card.y,
    };
    setSelectedCardId(card.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = draggingRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setCards((prev) =>
      prev.map((c) =>
        c.id === drag.id
          ? { ...c, x: Math.max(12, drag.origX + dx), y: Math.max(12, drag.origY + dy) }
          : c
      )
    );
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = null;
    persistBoard(cards, connections);
  };

  const handleAddConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectFromId || !connectToId || connectFromId === connectToId) return;
    const newConn: TimelineConnection = {
      id: `conn_${Date.now()}`,
      fromId: connectFromId,
      toId: connectToId,
      type: connectType,
    };
    const nextConnections = [...connections, newConn];
    persistBoard(cards, nextConnections);
    setConnectFromId('');
    setConnectToId('');
  };

  const handleRemoveConnection = (id: string) => {
    const nextConnections = connections.filter((c) => c.id !== id);
    persistBoard(cards, nextConnections);
  };

  const selectedCard = cards.find((c) => c.id === selectedCardId) || null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A0908]/95 backdrop-blur-md flex flex-col p-4 md:p-6 overflow-hidden text-[#F1E7D5]"
      role="dialog"
      aria-label="Detective Evidence Board"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#2A1D17] shrink-0">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-[#C9A45C]" />
          <div>
            <h2 className="text-xl font-serif text-[#F1E7D5]">Investigation Evidence Board</h2>
            <span className="text-xs font-mono text-[#B8A998]">
              Drag cards to arrange · Connect clues, characters, red herrings & reveals
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Evidence Board"
          className="p-2 text-[#B8A998] hover:text-[#F1E7D5] bg-[#211813] border border-[#2A1D17] rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Add Connection Toolbar */}
      <form
        onSubmit={handleAddConnection}
        className="mt-3 p-3 rounded-xl bg-[#211813] border border-[#2A1D17] flex flex-wrap items-center gap-2.5 text-xs font-mono shrink-0"
      >
        <Link2 className="w-4 h-4 text-[#C9A45C]" />
        <select
          aria-label="Source evidence card"
          value={connectFromId}
          onChange={(e) => setConnectFromId(e.target.value)}
          className="px-2.5 py-1.5 rounded-lg bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5]"
        >
          <option value="">From card...</option>
          {cards.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} (Ch. {c.chapter})
            </option>
          ))}
        </select>
        <select
          aria-label="Connection type"
          value={connectType}
          onChange={(e) => setConnectType(e.target.value as ConnectionType)}
          className="px-2.5 py-1.5 rounded-lg bg-[#0A0908] border border-[#2A1D17] text-[#C9A45C]"
        >
          {CONNECTION_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Target evidence card"
          value={connectToId}
          onChange={(e) => setConnectToId(e.target.value)}
          className="px-2.5 py-1.5 rounded-lg bg-[#0A0908] border border-[#2A1D17] text-[#F1E7D5]"
        >
          <option value="">To card...</option>
          {cards.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} (Ch. {c.chapter})
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!connectFromId || !connectToId || connectFromId === connectToId}
          className="px-3.5 py-1.5 rounded-lg bg-[#C9A45C] text-[#0A0908] font-bold disabled:opacity-40"
        >
          Add Connection
        </button>
      </form>

      {/* Main Board & Inspector */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 mt-4 min-h-0">
        {/* Draggable Canvas */}
        <div className="flex-1 relative bg-[#0D0B09] border border-[#2A1D17] rounded-2xl overflow-auto min-h-[380px]">
          <div
            className="relative min-w-[920px] min-h-[720px]"
            style={{
              backgroundImage: 'radial-gradient(rgba(201,164,92,0.14) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* SVG Arrow Connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
              <defs>
                {CONNECTION_TYPES.map((t) => (
                  <marker
                    key={t}
                    id={`arrow-${t.replace(/\s+/g, '-')}`}
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M 0 0 L 8 4 L 0 8 z" fill={CONNECTION_COLORS[t]} />
                  </marker>
                ))}
              </defs>
              {connections.map((conn) => {
                const fromCard = cards.find((c) => c.id === conn.fromId);
                const toCard = cards.find((c) => c.id === conn.toId);
                if (!fromCard || !toCard) return null;
                const x1 = fromCard.x + 120;
                const y1 = fromCard.y + 65;
                const x2 = toCard.x + 120;
                const y2 = toCard.y + 65;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2 - 18;
                const color = CONNECTION_COLORS[conn.type] || '#C9A45C';
                return (
                  <g key={conn.id}>
                    <path
                      d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                      stroke={color}
                      strokeWidth="2"
                      fill="none"
                      strokeOpacity="0.8"
                      markerEnd={`url(#arrow-${conn.type.replace(/\s+/g, '-')})`}
                    />
                    <text
                      x={mx}
                      y={my}
                      fill={color}
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                      textAnchor="middle"
                    >
                      {conn.type}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Empty state */}
            {cards.length === 0 && (
              <div className="p-12 text-center text-sm text-[#B8A998]">
                No evidence cards found yet. Run AI analysis on your manuscript to populate the board.
              </div>
            )}

            {/* Draggable Cards */}
            {cards.map((card) => {
              const kindLabel =
                card.kind === 'red_herring'
                  ? 'Red Herring'
                  : card.kind === 'character'
                    ? 'Suspect / Character'
                    : card.kind === 'reveal'
                      ? 'Reveal'
                      : 'Clue';
              const borderHighlight =
                selectedCardId === card.id
                  ? 'border-[#C9A45C] ring-2 ring-[#C9A45C]/30'
                  : card.kind === 'red_herring'
                    ? 'border-amber-600/40'
                    : card.kind === 'reveal'
                      ? 'border-blue-500/40'
                      : 'border-[#2A1D17]';

              return (
                <div
                  key={card.id}
                  onPointerDown={(e) => handlePointerDown(e, card)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  style={{ left: `${card.x}px`, top: `${card.y}px`, touchAction: 'none' }}
                  className={`absolute w-60 p-4 rounded-xl bg-[#211813] border shadow-xl cursor-grab active:cursor-grabbing select-none ${borderHighlight}`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                    <span className="text-[#C9A45C]">{kindLabel}</span>
                    <span className="text-[#B8A998]">Ch. {card.chapter}</span>
                  </div>
                  <h3 className="text-sm font-serif font-semibold text-[#F1E7D5] mb-1 truncate">{card.title}</h3>
                  <p className="text-[11px] text-[#B8A998] line-clamp-2 leading-relaxed">{card.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Side Panel: Selected Card & Active Connections */}
        <div className="w-full lg:w-80 bg-[#211813] border border-[#2A1D17] rounded-2xl p-5 flex flex-col gap-4 shrink-0 overflow-y-auto max-h-72 lg:max-h-none">
          {selectedCard ? (
            <div className="space-y-3 pb-4 border-b border-[#2A1D17]">
              <span className="text-[11px] font-mono text-[#C9A45C] uppercase">Selected Card · Ch. {selectedCard.chapter}</span>
              <h3 className="text-lg font-serif text-[#F1E7D5]">{selectedCard.title}</h3>
              <p className="text-xs text-[#B8A998] leading-relaxed">{selectedCard.subtitle}</p>
              <button
                type="button"
                onClick={() => {
                  onJumpToChapter(selectedCard.chapter);
                  onClose();
                }}
                className="w-full py-2 text-xs font-mono bg-[#0A0908] border border-[#C9A45C]/40 text-[#C9A45C] rounded-lg flex items-center justify-center gap-2 hover:bg-[#2A1D17]"
              >
                <BookOpen className="w-3.5 h-3.5" /> Jump to Chapter {selectedCard.chapter}
              </button>
            </div>
          ) : (
            <p className="text-xs text-[#B8A998]">Click any card to view its manuscript source.</p>
          )}

          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase text-[#B8A998]">Active Connections ({connections.length})</h4>
            {connections.length === 0 ? (
              <p className="text-xs text-[#B8A998]/70">Use the toolbar above to link cards.</p>
            ) : (
              connections.map((conn) => {
                const fromTitle = cards.find((c) => c.id === conn.fromId)?.title || conn.fromId;
                const toTitle = cards.find((c) => c.id === conn.toId)?.title || conn.toId;
                return (
                  <div key={conn.id} className="p-2.5 rounded-lg bg-[#0A0908] border border-[#2A1D17] flex items-center justify-between gap-2 text-[11px] font-mono">
                    <div className="min-w-0">
                      <span className="text-[#F1E7D5] truncate block">{fromTitle}</span>
                      <span style={{ color: CONNECTION_COLORS[conn.type] }}>{conn.type}</span>{' '}
                      <span className="text-[#B8A998] truncate">{toTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveConnection(conn.id)}
                      aria-label={`Remove connection ${fromTitle} to ${toTitle}`}
                      className="p-1 text-[#B8A998] hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
