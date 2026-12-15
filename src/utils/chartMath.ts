import { Investigation } from '../types';

export interface PieSliceInput {
  id: string;
  label: string;
  value: number;
  color: string;
}

export interface PieSliceGeometry extends PieSliceInput {
  percentage: number;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  path: string;
  innerLabelX: number;
  innerLabelY: number;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
}

export function describeDonutArc(
  cx: number,
  cy: number,
  outerRadius: number,
  innerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const safeEnd = Math.min(endAngle, startAngle + 359.95);
  const startOuter = polarToCartesian(cx, cy, outerRadius, safeEnd);
  const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
  const startInner = polarToCartesian(cx, cy, innerRadius, safeEnd);
  const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);
  const largeArcFlag = safeEnd - startAngle <= 180 ? '0' : '1';

  return [
    `M ${startOuter.x.toFixed(2)} ${startOuter.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${endOuter.x.toFixed(2)} ${endOuter.y.toFixed(2)}`,
    `L ${endInner.x.toFixed(2)} ${endInner.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${startInner.x.toFixed(2)} ${startInner.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function computePieSlices(
  items: PieSliceInput[],
  cx = 110,
  cy = 110,
  outerRadius = 86,
  innerRadius = 50
): { total: number; slices: PieSliceGeometry[] } {
  const positive = items.filter((item) => item.value > 0);
  const total = positive.reduce((sum, item) => sum + item.value, 0);

  if (total <= 0) {
    return { total: 0, slices: [] };
  }

  let currentAngle = 0;
  const slices: PieSliceGeometry[] = positive.map((item) => {
    const ratio = item.value / total;
    const sweep = ratio * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sweep;
    const midAngle = startAngle + sweep / 2;
    currentAngle = endAngle;

    const midPoint = polarToCartesian(cx, cy, (outerRadius + innerRadius) / 2, midAngle);
    return {
      ...item,
      percentage: Math.round(ratio * 100),
      startAngle,
      endAngle,
      midAngle,
      path: describeDonutArc(cx, cy, outerRadius, innerRadius, startAngle, endAngle),
      innerLabelX: Number(midPoint.x.toFixed(2)),
      innerLabelY: Number(midPoint.y.toFixed(2)),
    };
  });

  return { total, slices };
}

export interface ChapterBarDatum {
  chapterNumber: number;
  title: string;
  cluesPlanted: number;
  payoffsLanded: number;
  redHerrings: number;
  fairnessAlerts: number;
}

export function computeChapterChartSeries(investigation: Investigation): ChapterBarDatum[] {
  const chapters = investigation.chapters || [];
  const clues = investigation.analysis?.clues || [];
  const herrings = investigation.analysis?.redHerrings || [];
  const missingClues = investigation.analysis?.missingClues || [];
  const twistLeaks = investigation.analysis?.twistLeaks || [];
  const warnings = investigation.analysis?.warnings || [];

  return chapters.map((ch) => {
    const num = ch.number;
    return {
      chapterNumber: num,
      title: ch.title,
      cluesPlanted: clues.filter((c) => c.plantedChapter === num).length,
      payoffsLanded: clues.filter((c) => c.payoffChapter === num).length,
      redHerrings: herrings.filter((rh) => rh.chapter === num).length,
      fairnessAlerts:
        missingClues.filter((mc) => mc.chapter === num).length +
        twistLeaks.filter((tl) => (tl.leakChapter || tl.revealChapter) === num).length +
        warnings.filter((w) => w.chapter === num).length,
    };
  });
}

export interface ArrowFlowArc {
  id: string;
  label: string;
  kind: 'payoff' | 'unresolved' | 'herring' | 'gap';
  fromChapter: number;
  toChapter: number;
  description: string;
  path: string;
  midX: number;
  midY: number;
  arrowAngleDeg: number;
  color: string;
}

export function computeArrowArcs(
  investigation: Investigation,
  width = 760,
  nodeY = 128,
  padX = 56
): {
  nodePositions: Array<{ chapterNumber: number; title: string; x: number; y: number; alertCount: number; clueCount: number }>;
  arcs: ArrowFlowArc[];
} {
  const chapters = investigation.chapters || [];
  const count = Math.max(1, chapters.length);
  const usableWidth = Math.max(120, width - padX * 2);

  const clues = investigation.analysis?.clues || [];
  const herrings = investigation.analysis?.redHerrings || [];
  const missingClues = investigation.analysis?.missingClues || [];
  const twistLeaks = investigation.analysis?.twistLeaks || [];

  const getX = (chNum: number) => {
    if (count === 1) return width / 2;
    const clampedIdx = Math.max(0, Math.min(count - 1, chNum - 1));
    return padX + (clampedIdx / (count - 1)) * usableWidth;
  };

  const nodePositions = chapters.map((ch) => ({
    chapterNumber: ch.number,
    title: ch.title,
    x: Number(getX(ch.number).toFixed(2)),
    y: nodeY,
    clueCount: clues.filter((c) => c.plantedChapter === ch.number || c.payoffChapter === ch.number).length,
    alertCount:
      missingClues.filter((m) => m.chapter === ch.number).length +
      twistLeaks.filter((t) => (t.leakChapter || t.revealChapter) === ch.number).length,
  }));

  const arcs: ArrowFlowArc[] = [];

  // Clue Plant -> Payoff / Unresolved arcs (top arcs)
  clues.forEach((c, idx) => {
    const startX = getX(c.plantedChapter);
    const targetChapter = c.payoffChapter && c.payoffChapter >= 1 ? c.payoffChapter : Math.min(count, c.plantedChapter + 1);
    const endX = getX(targetChapter);
    const span = Math.abs(endX - startX);
    const heightOffset = 34 + Math.min(68, span * 0.22) + (idx % 3) * 14;
    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.max(14, nodeY - heightOffset);
    const midX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
    const midY = 0.25 * nodeY + 0.5 * ctrlY + 0.25 * nodeY;
    const dx = endX - startX;
    const angle = (Math.atan2(0, dx >= 0 ? 1 : -1) * 180) / Math.PI;

    const kind: ArrowFlowArc['kind'] = c.status === 'resolved' ? 'payoff' : 'unresolved';
    const color = kind === 'payoff' ? '#D1AA5C' : '#F59E0B';

    arcs.push({
      id: `arc-clue-${c.id}`,
      label: c.title,
      kind,
      fromChapter: c.plantedChapter,
      toChapter: targetChapter,
      description: c.payoffChapter
        ? `Planted in Ch. ${c.plantedChapter} → Paid off in Ch. ${c.payoffChapter}`
        : `Planted in Ch. ${c.plantedChapter} (Payoff still pending)`,
      path: `M ${startX.toFixed(1)} ${nodeY} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${nodeY}`,
      midX: Number(midX.toFixed(1)),
      midY: Number(midY.toFixed(1)),
      arrowAngleDeg: angle,
      color,
    });
  });

  // Red Herrings & Missing Clue Gaps (lower arcs)
  herrings.forEach((rh, idx) => {
    const startX = getX(rh.chapter);
    const endCh = Math.min(count, rh.chapter + 1);
    const endX = getX(endCh === rh.chapter ? Math.max(1, rh.chapter - 1) : endCh);
    const ctrlX = (startX + endX) / 2;
    const ctrlY = nodeY + 62 + (idx % 2) * 18;
    const midX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
    const midY = 0.25 * nodeY + 0.5 * ctrlY + 0.25 * nodeY;

    arcs.push({
      id: `arc-rh-${rh.id}`,
      label: rh.title,
      kind: 'herring',
      fromChapter: rh.chapter,
      toChapter: endCh,
      description: `Red Herring in Ch. ${rh.chapter} (${rh.resolved ? 'Resolved' : 'Unresolved distraction'})`,
      path: `M ${startX.toFixed(1)} ${nodeY} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${nodeY}`,
      midX: Number(midX.toFixed(1)),
      midY: Number(midY.toFixed(1)),
      arrowAngleDeg: endX >= startX ? 0 : 180,
      color: '#FB923C',
    });
  });

  missingClues.forEach((mc, idx) => {
    const startCh = Math.max(1, mc.chapter - 2);
    const startX = getX(startCh);
    const endX = getX(mc.chapter);
    const ctrlX = (startX + endX) / 2;
    const ctrlY = nodeY + 84 + (idx % 2) * 16;
    const midX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
    const midY = 0.25 * nodeY + 0.5 * ctrlY + 0.25 * nodeY;

    arcs.push({
      id: `arc-gap-${idx}`,
      label: mc.unsupportedConclusion,
      kind: 'gap',
      fromChapter: startCh,
      toChapter: mc.chapter,
      description: `Missing setup before Ch. ${mc.chapter}: ${mc.suggestedLocation}`,
      path: `M ${startX.toFixed(1)} ${nodeY} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${nodeY}`,
      midX: Number(midX.toFixed(1)),
      midY: Number(midY.toFixed(1)),
      arrowAngleDeg: 0,
      color: '#F43F5E',
    });
  });

  return { nodePositions, arcs };
}
