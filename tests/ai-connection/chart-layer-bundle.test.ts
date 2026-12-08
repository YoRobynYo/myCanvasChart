import assert from 'node:assert/strict';
import test from 'node:test';
import type { OHLCBar } from '@tradecanvas/chart';
import { buildChartScreenshotLayerBundle } from '../../src/ai-setup-rebuild/chart-layer-bundle.ts';

const start = Date.UTC(2025, 0, 1, 0, 0, 0);
const highs = [102, 104, 110, 106, 105, 103, 104];
const lows = [98, 99, 101, 100, 99, 97, 100];
const bars: OHLCBar[] = highs.map((high, index) => ({
  time: start + index * 60_000,
  open: 100,
  high,
  low: lows[index]!,
  close: 100.5,
  volume: 1,
}));
const screenshot = new Blob(['chart image'], { type: 'image/png' });
const metadata = {
  chartIndex: 2,
  provider: 'Coinbase',
  symbol: 'BTC-USD',
  timeframe: '1m',
  activeModels: { base: true, ict1: true, ict2: false, ict4: false },
};
const off = { base: false, ict1: false, ict2: false, ict4: false };

function capture(options: Partial<Parameters<typeof buildChartScreenshotLayerBundle>[0]> = {}) {
  return buildChartScreenshotLayerBundle({
    screenshot,
    chart: metadata,
    layerToggles: off,
    bars,
    visibleTimeRange: null,
    nowMs: bars.at(-1)!.time + 60_000,
    ...options,
  });
}

test('bundle preserves screenshot and chart metadata and describes visual-only ICT Base', () => {
  const bundle = capture({ layerToggles: { ...off, base: true } });
  assert.equal(bundle.screenshot, screenshot);
  assert.deepEqual(bundle.chart, metadata);
  assert.equal(bundle.context.schemaVersion, 1);
  assert.equal(bundle.context.candleWindow.completedOnly, true);
  assert.equal(bundle.context.layers.base.enabled, true);
  assert.deepEqual(bundle.context.layers.base.outputs, []);
  assert.match(bundle.context.layers.base.meaning, /no trading signal/i);
  assert.match(bundle.context.purpose, /not sent to any provider/i);
});

test('only enabled layers produce structured output, aligned to visible completed candles', () => {
  const visibleFrom = bars[1]!.time;
  const visibleTo = bars[5]!.time;
  const bundle = capture({
    layerToggles: { ...off, ict1: true, ict2: true, ict4: true },
    visibleTimeRange: { from: visibleFrom, to: visibleTo },
  });
  assert.equal(bundle.context.layers.ict1.enabled, true);
  assert.ok(bundle.context.layers.ict1.outputs.some((point) => point.kind === 'high' && point.price === 110));
  assert.equal(bundle.context.layers.ict2.supported, false);
  assert.deepEqual(bundle.context.layers.ict2.levels, []);
  assert.deepEqual(bundle.context.layers.ict2.events, []);
  assert.equal(bundle.context.layers.ict4.enabled, true);
  assert.ok(bundle.context.layers.ict4.candlePatterns.every((pattern) => pattern.time >= visibleFrom && pattern.time <= visibleTo));
  assert.deepEqual(bundle.context.layers.base.outputs, []);
  assert.equal(bundle.context.candleWindow.count, bars.length);
  assert.equal(bundle.context.candleWindow.visibleFrom, visibleFrom);
});

test('disabled layers return no calculated signals and the forming final bar is excluded', () => {
  const bundle = capture({
    layerToggles: off,
    nowMs: bars.at(-1)!.time + 1_000,
  });
  assert.equal(bundle.context.candleWindow.count, bars.length - 1);
  assert.equal(bundle.context.candleWindow.lastTime, bars.at(-2)!.time);
  assert.deepEqual(bundle.context.layers.ict1.outputs, []);
  assert.deepEqual(bundle.context.layers.ict2.levels, []);
  assert.deepEqual(bundle.context.layers.ict2.events, []);
  assert.deepEqual(bundle.context.layers.ict4.structureBreaks, []);
  assert.deepEqual(bundle.context.layers.ict4.candlePatterns, []);
  assert.deepEqual(bundle.context.layers.ict4.orderBlocks, []);
});
