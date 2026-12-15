import test from 'node:test';
import assert from 'node:assert/strict';
import { computeArrowArcs, computeChapterChartSeries, computePieSlices } from './chartMath.ts';
import { STOPPED_CLOCK_INVESTIGATION } from '../data/stoppedClockMystery.ts';

test('computePieSlices computes proportional angles summing to 360 degrees', () => {
  const { total, slices } = computePieSlices([
    { id: 'a', label: 'Resolved', value: 3, color: '#10b981' },
    { id: 'b', label: 'Unresolved', value: 1, color: '#f59e0b' },
    { id: 'c', label: 'Empty', value: 0, color: '#ffffff' },
  ]);

  assert.equal(total, 4);
  assert.equal(slices.length, 2);
  assert.equal(slices[0].percentage, 75);
  assert.equal(slices[1].percentage, 25);
  assert.equal(slices[0].startAngle, 0);
  assert.equal(slices[0].endAngle, 270);
  assert.equal(slices[1].startAngle, 270);
  assert.equal(slices[1].endAngle, 360);
  assert.ok(slices[0].path.includes('A 86 86'));
});

test('computePieSlices returns empty array when all values are zero', () => {
  const result = computePieSlices([
    { id: 'x', label: 'Zero', value: 0, color: '#000' },
  ]);
  assert.equal(result.total, 0);
  assert.deepEqual(result.slices, []);
});

test('computeChapterChartSeries aggregates chapters from Stopped Clock demo', () => {
  const series = computeChapterChartSeries(STOPPED_CLOCK_INVESTIGATION);
  assert.equal(series.length, STOPPED_CLOCK_INVESTIGATION.chapters.length);
  const ch1 = series[0];
  assert.equal(ch1.chapterNumber, 1);
  assert.ok(ch1.cluesPlanted >= 1);
  const ch7 = series[series.length - 1];
  assert.ok(ch7.payoffsLanded >= 1);
});

test('computeArrowArcs maps chapter nodes and clue/gap Bezier arcs', () => {
  const { nodePositions, arcs } = computeArrowArcs(STOPPED_CLOCK_INVESTIGATION);
  assert.equal(nodePositions.length, STOPPED_CLOCK_INVESTIGATION.chapters.length);
  assert.ok(arcs.some((arc) => arc.kind === 'payoff'));
  assert.ok(arcs.some((arc) => arc.kind === 'herring'));
  assert.ok(arcs.some((arc) => arc.kind === 'gap'));
  for (const arc of arcs) {
    assert.ok(arc.path.startsWith('M '));
    assert.ok(Number.isFinite(arc.midX) && Number.isFinite(arc.midY));
  }
});
