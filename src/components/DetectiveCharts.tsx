import React, { useMemo, useState } from 'react';
import { Investigation } from '../types';
import {
  computeArrowArcs,
  computeChapterChartSeries,
  computePieSlices,
} from '../utils/chartMath';
import { RevolverCylinderBadge, RevolverIcon } from './DetectiveMotifs';

interface EvidencePieChartProps {
  investigation?: Investigation;
  customStats?: {
    resolvedClues: number;
    unresolvedClues: number;
    redHerrings: number;
    fairnessAlerts: number;
  };
  title?: string;
  subtitle?: string;
}

export const EvidencePieChart: React.FC<EvidencePieChartProps> = ({
  investigation,
  customStats,
  title = 'Evidence Composition Pie',
  subtitle = 'Distribution of clues, herrings, and fairness gaps',
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const counts = useMemo(() => {
    if (customStats) return customStats;
    const clues = investigation?.analysis?.clues || [];
    const herrings = investigation?.analysis?.redHerrings || [];
    const alerts =
      (investigation?.analysis?.missingClues?.length || 0) +
      (investigation?.analysis?.twistLeaks?.length || 0) +
      (investigation?.analysis?.warnings?.length || 0);

    return {
      resolvedClues: clues.filter((c) => c.status === 'resolved').length,
      unresolvedClues: clues.filter((c) => c.status === 'unresolved').length,
      redHerrings: herrings.length,
      fairnessAlerts: alerts,
    };
  }, [customStats, investigation]);

  const { total, slices } = useMemo(
    () =>
      computePieSlices([
        { id: 'resolved', label: 'Payoffs Resolved', value: counts.resolvedClues, color: '#34D399' },
        { id: 'unresolved', label: 'Pending Setups', value: counts.unresolvedClues, color: '#E2BD6B' },
        { id: 'herrings', label: 'Red Herrings', value: counts.redHerrings, color: '#FB923C' },
        { id: 'alerts', label: 'Fairness Alerts', value: counts.fairnessAlerts, color: '#F43F5E' },
      ]),
    [counts]
  );

  const activeSlice = slices.find((s) => s.id === hoveredId) || null;

  return (
    <div className="detective-box rounded-2xl overflow-hidden flex flex-col h-full">
      <div className="heading-plaque px-5 py-3.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#E2BD6B] block">
            Pie Breakdown
          </span>
          <h3 className="text-base font-serif font-bold truncate" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h3>
        </div>
        <RevolverCylinderBadge className="w-5 h-5 text-[#E2BD6B] shrink-0" />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="note-box rounded-lg px-3 py-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          {subtitle}
        </div>

        {total === 0 ? (
          <div className="py-10 text-center text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
            No extracted items to plot yet.
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <svg viewBox="0 0 220 220" className="w-40 h-40 shrink-0" role="img" aria-label={title}>
              <circle cx="110" cy="110" r="92" fill="rgba(17, 13, 11, 0.45)" stroke="rgba(209, 170, 92, 0.2)" strokeWidth="1" />
              {slices.map((slice) => {
                const isActive = hoveredId === slice.id;
                return (
                  <g
                    key={slice.id}
                    onMouseEnter={() => setHoveredId(slice.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="cursor-pointer"
                  >
                    <path
                      d={slice.path}
                      fill={slice.color}
                      fillOpacity={hoveredId && !isActive ? 0.45 : 0.92}
                      stroke="#120E0C"
                      strokeWidth="2.5"
                      style={{
                        transform: isActive ? 'scale(1.04)' : 'scale(1)',
                        transformOrigin: '110px 110px',
                        transition: 'transform 160ms ease, fill-opacity 160ms ease',
                      }}
                    />
                  </g>
                );
              })}
              <circle cx="110" cy="110" r="46" fill="var(--bg-elevated)" stroke="rgba(209, 170, 92, 0.3)" strokeWidth="1.2" />
              <text
                x="110"
                y="104"
                textAnchor="middle"
                className="font-serif font-bold text-2xl tabular-nums"
                fill="var(--text-primary)"
              >
                {activeSlice ? `${activeSlice.percentage}%` : total}
              </text>
              <text
                x="110"
                y="123"
                textAnchor="middle"
                className="font-mono uppercase text-[9px]"
                fill="#E2BD6B"
              >
                {activeSlice ? activeSlice.label.slice(0, 14) : 'TOTAL ITEMS'}
              </text>
            </svg>

            <div className="w-full space-y-2">
              {slices.map((slice) => (
                <button
                  key={slice.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(slice.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setHoveredId((prev) => (prev === slice.id ? null : slice.id))}
                  className={`w-full text-left px-3 py-2 rounded-lg border flex items-center justify-between gap-2 text-xs font-mono transition-colors ${
                    hoveredId === slice.id ? 'border-[#E2BD6B] bg-[#241B15]' : 'border-[#C9A45C]/20 bg-[#120E0C]/70'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: slice.color }} />
                    <span className="text-[#F5ECE0]">{slice.label}</span>
                  </span>
                  <span className="tabular-nums text-[#E2BD6B] shrink-0">
                    {slice.value} ({slice.percentage}%)
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface ChapterClueBarChartProps {
  investigation: Investigation;
  onSelectChapter?: (chapterNumber: number) => void;
}

export const ChapterClueBarChart: React.FC<ChapterClueBarChartProps> = ({
  investigation,
  onSelectChapter,
}) => {
  const [hoverCh, setHoverCh] = useState<number | null>(null);
  const series = useMemo(() => computeChapterChartSeries(investigation), [investigation]);

  const maxVal = Math.max(
    2,
    ...series.map((s) => Math.max(s.cluesPlanted + s.payoffsLanded, s.redHerrings + s.fairnessAlerts, 1))
  );

  const width = 540;
  const height = 215;
  const padL = 34;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = series.length > 0 ? plotW / series.length : plotW;

  const trendPoints = series
    .map((s, idx) => {
      const cx = padL + idx * stepX + stepX / 2;
      const activity = s.cluesPlanted + s.payoffsLanded;
      const cy = padT + plotH - (activity / maxVal) * plotH;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  const hovered = series.find((s) => s.chapterNumber === hoverCh) || null;

  return (
    <div className="detective-box rounded-2xl overflow-hidden flex flex-col h-full">
      <div className="heading-plaque px-5 py-3.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#E2BD6B] block">
            Chapter Momentum Graph
          </span>
          <h3 className="text-base font-serif font-bold truncate" style={{ color: 'var(--text-primary)' }}>
            Clues, Payoffs &amp; Alerts by Chapter
          </h3>
        </div>
        <RevolverIcon className="w-6 h-4 text-[#E2BD6B] shrink-0" />
      </div>

      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5 text-[#E2BD6B]">
              <span className="w-2.5 h-2.5 bg-[#D1AA5C] inline-block rounded-xs" /> Planted
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 bg-emerald-400 inline-block rounded-xs" /> Payoffs
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 bg-rose-500 inline-block rounded-xs" /> Herrings / Alerts
            </span>
          </div>
          {hovered && (
            <span className="text-[#E2BD6B] tabular-nums">
              Ch.{hovered.chapterNumber}: {hovered.cluesPlanted} planted · {hovered.payoffsLanded} payoff · {hovered.redHerrings + hovered.fairnessAlerts} flags
            </span>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[360px] h-auto" role="img" aria-label="Chapter clue and payoff chart">
            <defs>
              <marker id="trendArrowHead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M1,1 L7,4 L1,7 Z" fill="#F5ECE0" />
              </marker>
            </defs>

            {/* Horizontal reference rules */}
            {[0, 0.5, 1].map((frac, idx) => {
              const y = padT + plotH * (1 - frac);
              const val = Math.round(maxVal * frac);
              return (
                <g key={idx}>
                  <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(209, 170, 92, 0.16)" strokeDasharray="3 4" />
                  <text x={padL - 8} y={y + 3} textAnchor="end" fill="#B8A998" className="text-[10px] font-mono tabular-nums">
                    {val}
                  </text>
                </g>
              );
            })}

            {series.map((s, idx) => {
              const groupX = padL + idx * stepX;
              const barW = Math.max(7, Math.min(13, stepX * 0.22));
              const center = groupX + stepX / 2;

              const hPlant = Math.max(s.cluesPlanted > 0 ? 6 : 0, (s.cluesPlanted / maxVal) * plotH);
              const hPayoff = Math.max(s.payoffsLanded > 0 ? 6 : 0, (s.payoffsLanded / maxVal) * plotH);
              const alertSum = s.redHerrings + s.fairnessAlerts;
              const hAlert = Math.max(alertSum > 0 ? 6 : 0, (alertSum / maxVal) * plotH);

              const baseY = padT + plotH;
              const isHover = hoverCh === s.chapterNumber;

              return (
                <g
                  key={s.chapterNumber}
                  onMouseEnter={() => setHoverCh(s.chapterNumber)}
                  onMouseLeave={() => setHoverCh(null)}
                  onClick={() => onSelectChapter?.(s.chapterNumber)}
                  className={onSelectChapter ? 'cursor-pointer' : undefined}
                >
                  {isHover && (
                    <rect
                      x={groupX + 4}
                      y={padT}
                      width={Math.max(10, stepX - 8)}
                      height={plotH}
                      rx="6"
                      fill="rgba(209, 170, 92, 0.08)"
                    />
                  )}
                  <rect x={center - barW * 1.6} y={baseY - hPlant} width={barW} height={hPlant} rx="2" fill="#D1AA5C" />
                  <rect x={center - barW * 0.45} y={baseY - hPayoff} width={barW} height={hPayoff} rx="2" fill="#34D399" />
                  <rect x={center + barW * 0.7} y={baseY - hAlert} width={barW} height={hAlert} rx="2" fill="#F43F5E" />

                  <text
                    x={center}
                    y={height - 10}
                    textAnchor="middle"
                    fill={isHover ? '#E2BD6B' : '#C2B3A0'}
                    className="text-[10px] font-mono tabular-nums"
                  >
                    Ch.{s.chapterNumber}
                  </text>
                </g>
              );
            })}

            {/* Moving arrow trajectory trendline */}
            {series.length > 1 && (
              <polyline
                fill="none"
                stroke="#F5ECE0"
                strokeOpacity="0.8"
                strokeWidth="1.7"
                markerEnd="url(#trendArrowHead)"
                points={trendPoints}
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

interface DynamicArrowFlowGraphProps {
  investigation: Investigation;
  onSelectChapter?: (chapterNumber: number) => void;
  title?: string;
}

export const DynamicArrowFlowGraph: React.FC<DynamicArrowFlowGraphProps> = ({
  investigation,
  onSelectChapter,
  title = 'Dynamic Clue-Flow Arrow Graph',
}) => {
  const [selectedArcId, setSelectedArcId] = useState<string | null>(null);
  const { nodePositions, arcs } = useMemo(() => computeArrowArcs(investigation), [investigation]);

  const activeArc = arcs.find((a) => a.id === selectedArcId) || arcs[0] || null;

  return (
    <div className="detective-box rounded-2xl overflow-hidden">
      <div className="heading-plaque px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#E2BD6B] block">
            Causal Trajectory Map
          </span>
          <h3 className="text-base md:text-lg font-serif font-bold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
          <span className="flex items-center gap-1.5 text-[#E2BD6B]">
            <span className="w-3 h-0.5 bg-[#D1AA5C] inline-block" /> Plant → Payoff
          </span>
          <span className="flex items-center gap-1.5 text-amber-400">
            <span className="w-3 h-0.5 bg-amber-400 inline-block" /> Red Herring
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-3 h-0.5 bg-rose-500 inline-block" /> Missing Setup
          </span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="w-full overflow-x-auto rounded-xl border border-[#C9A45C]/25 bg-[#100C0A]/85 p-3">
          <svg viewBox="0 0 760 228" className="w-full min-w-[540px] h-auto" role="img" aria-label="Dynamic moving arrow clue graph">
            <defs>
              <marker id="arrowPayoff" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#D1AA5C" />
              </marker>
              <marker id="arrowUnresolved" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#F59E0B" />
              </marker>
              <marker id="arrowHerring" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#FB923C" />
              </marker>
              <marker id="arrowGap" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
                <path d="M0,0.5 L6,3.5 L0,6.5 Z" fill="#F43F5E" />
              </marker>
            </defs>

            {/* Spine rail connecting chapters */}
            {nodePositions.length > 1 && (
              <line
                x1={nodePositions[0].x}
                y1={128}
                x2={nodePositions[nodePositions.length - 1].x}
                y2={128}
                stroke="rgba(209, 170, 92, 0.32)"
                strokeWidth="2"
              />
            )}

            {/* Dynamic moving directional beads along spine */}
            {nodePositions.slice(0, -1).map((node, i) => {
              const nextNode = nodePositions[i + 1];
              const midX = (node.x + nextNode.x) / 2;
              return (
                <g key={`rail-arrow-${node.chapterNumber}`} transform={`translate(${midX}, 128)`}>
                  <g className="animate-arrow-glide">
                    <path d="M -5 -4 L 1 0 L -5 4" fill="none" stroke="#E2BD6B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M 1 -4 L 7 0 L 1 4" fill="none" stroke="#E2BD6B" strokeOpacity="0.65" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </g>
              );
            })}

            {/* Causal Curved Arrows */}
            {arcs.map((arc) => {
              const isSelected = activeArc?.id === arc.id;
              const markerId =
                arc.kind === 'payoff'
                  ? 'url(#arrowPayoff)'
                  : arc.kind === 'unresolved'
                    ? 'url(#arrowUnresolved)'
                    : arc.kind === 'herring'
                      ? 'url(#arrowHerring)'
                      : 'url(#arrowGap)';
              return (
                <g
                  key={arc.id}
                  onClick={() => setSelectedArcId(arc.id)}
                  onMouseEnter={() => setSelectedArcId(arc.id)}
                  className="cursor-pointer"
                >
                  <path
                    d={arc.path}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={isSelected ? 2.6 : 1.5}
                    strokeOpacity={isSelected ? 0.98 : 0.62}
                    strokeDasharray={arc.kind === 'gap' ? '5 4' : undefined}
                    markerEnd={markerId}
                  />
                  {/* Moving directional chevron badge at curve apex */}
                  <g transform={`translate(${arc.midX}, ${arc.midY})`}>
                    <circle r={isSelected ? 7.5 : 5.5} fill="#14100D" stroke={arc.color} strokeWidth="1.4" />
                    <g transform={`rotate(${arc.arrowAngleDeg})`} className="animate-arrow-glide">
                      <path
                        d="M -2.5 -2.5 L 1.5 0 L -2.5 2.5"
                        fill="none"
                        stroke={arc.color}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  </g>
                </g>
              );
            })}

            {/* Chapter Nodes */}
            {nodePositions.map((node) => (
              <g
                key={node.chapterNumber}
                onClick={() => onSelectChapter?.(node.chapterNumber)}
                className={onSelectChapter ? 'cursor-pointer' : undefined}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="16"
                  fill="#1C1511"
                  stroke={node.alertCount > 0 ? '#F43F5E' : '#D1AA5C'}
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill="#F5ECE0"
                  className="font-mono text-[11px] font-bold tabular-nums"
                >
                  {node.chapterNumber}
                </text>
                <text
                  x={node.x}
                  y={node.y + 30}
                  textAnchor="middle"
                  fill="#C2B3A0"
                  className="font-mono text-[9px] tabular-nums"
                >
                  Ch.{node.chapterNumber}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Active Arc Readout */}
        {activeArc && (
          <div className="note-box rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5 min-w-0">
              <div className="font-mono uppercase tracking-wider text-[10px]" style={{ color: activeArc.color }}>
                Ch. {activeArc.fromChapter} → Ch. {activeArc.toChapter} · {activeArc.kind.toUpperCase()}
              </div>
              <div className="font-serif font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                {activeArc.label}
              </div>
              <p style={{ color: 'var(--text-secondary)' }}>{activeArc.description}</p>
            </div>
            {onSelectChapter && (
              <button
                type="button"
                onClick={() => onSelectChapter(activeArc.fromChapter)}
                className="btn-steel px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap shrink-0"
              >
                Inspect Ch. {activeArc.fromChapter}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface FairnessRadarChartProps {
  investigation: Investigation;
}

export const FairnessRadarChart: React.FC<FairnessRadarChartProps> = ({ investigation }) => {
  const b = investigation.analysis?.scoreBreakdown || {
    clueEstablishment: 20,
    setupPayoffConsistency: 16,
    redHerringResolution: 12,
    revealFairness: 16,
    logicalConsistency: 8,
    characterKnowledgeConsistency: 8,
  };

  const axes = [
    { label: 'Clues', ratio: Math.min(1, b.clueEstablishment / 25) },
    { label: 'Payoffs', ratio: Math.min(1, b.setupPayoffConsistency / 20) },
    { label: 'Herrings', ratio: Math.min(1, b.redHerringResolution / 15) },
    { label: 'Reveal', ratio: Math.min(1, b.revealFairness / 20) },
    { label: 'Logic', ratio: Math.min(1, b.logicalConsistency / 10) },
    { label: 'Knowledge', ratio: Math.min(1, b.characterKnowledgeConsistency / 10) },
  ];

  const cx = 130;
  const cy = 115;
  const maxR = 76;

  const getPoint = (idx: number, r: number) => {
    const angle = ((idx * 60 - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = axes
    .map((ax, idx) => {
      const p = getPoint(idx, Math.max(0.12, ax.ratio) * maxR);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="detective-box rounded-2xl overflow-hidden flex flex-col h-full">
      <div className="heading-plaque px-5 py-3.5 flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#E2BD6B] block">
            Fairness Radar
          </span>
          <h3 className="text-base font-serif font-bold" style={{ color: 'var(--text-primary)' }}>
            6-Axis Structural Balance
          </h3>
        </div>
        <span className="font-mono text-xs font-bold text-[#E2BD6B] tabular-nums">
          {investigation.analysis?.fairnessScore ?? 0}%
        </span>
      </div>

      <div className="p-5 flex-1 flex items-center justify-center">
        <svg viewBox="0 0 260 230" className="w-56 h-52" role="img" aria-label="6-axis fairness radar chart">
          {[0.33, 0.66, 1].map((ring, rIdx) => {
            const pts = axes
              .map((_, idx) => {
                const p = getPoint(idx, maxR * ring);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <polygon
                key={rIdx}
                points={pts}
                fill="none"
                stroke="rgba(209, 170, 92, 0.22)"
                strokeWidth="1"
              />
            );
          })}

          {axes.map((ax, idx) => {
            const outer = getPoint(idx, maxR);
            const lbl = getPoint(idx, maxR + 18);
            return (
              <g key={ax.label}>
                <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="rgba(209, 170, 92, 0.2)" strokeWidth="1" />
                <text
                  x={lbl.x}
                  y={lbl.y + 3}
                  textAnchor="middle"
                  fill="#D1C3B0"
                  className="font-mono text-[9.5px]"
                >
                  {ax.label}
                </text>
              </g>
            );
          })}

          <polygon
            points={polygonPoints}
            fill="rgba(209, 170, 92, 0.28)"
            stroke="#E2BD6B"
            strokeWidth="2"
          />

          {axes.map((ax, idx) => {
            const p = getPoint(idx, Math.max(0.12, ax.ratio) * maxR);
            return <circle key={ax.label} cx={p.x} cy={p.y} r="3.5" fill="#F5ECE0" stroke="#D1AA5C" strokeWidth="1.5" />;
          })}
        </svg>
      </div>
    </div>
  );
};
