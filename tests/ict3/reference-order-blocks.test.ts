import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeReferenceOrderBlocks,
  DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
  type ReferenceOrderBlockSettings,
} from '../../src/ict3/reference-order-blocks.ts';
import type { Candle } from '../../src/ict3/supply-demand.ts';

const baseTime = Date.UTC(2026, 5, 12, 8);

function bar(index: number, open: number, high: number, low: number, close: number): Candle {
  return { time: baseTime + index * 60_000, open, high, low, close };
}

function bullishBreakSetup(): Candle[] {
  return [
    bar(0, 9, 10, 8, 9),
    bar(1, 10, 12, 9, 11), // first confirmed high after an initial low leg
    bar(2, 10.2, 11, 9.5, 10),
    bar(3, 10, 10.5, 9.7, 10.1),
    bar(4, 10.1, 10.4, 9.8, 10),
    bar(5, 12, 13, 10, 12.1), // small body, but closes above the swing high
  ];
}

function settings(overrides: Partial<ReferenceOrderBlockSettings> = {}): ReferenceOrderBlockSettings {
  return {
    ...DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
    showInternal: true,
    showSwing: false,
    ...overrides,
  };
}

test('uses reference-style defaults for internal/swing lengths and order-block display', () => {
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.internalLength, 5);
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.swingLength, 50);
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.maxOrderBlocks, 5);
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.volatilityFilter, 'atr');
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.mitigationSource, 'high-low');
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.fillOpacityPercent, 20);
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.showInternal, true);
  assert.equal(DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS.showSwing, false);
});

test('creates a bullish internal OB from a confirmed close break without an ICT 3 displacement gate', () => {
  const blocks = analyzeReferenceOrderBlocks(
    bullishBreakSetup(),
    settings({ internalLength: 2, swingLength: 50, volatilityFilter: 'mean-range' }),
  );
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].kind, 'internal');
  assert.equal(blocks[0].direction, 'bullish');
  assert.equal(blocks[0].sourceIndex, 1);
  assert.equal(blocks[0].pivotIndex, 1);
  assert.equal(blocks[0].breakIndex, 5);
  assert.equal(blocks[0].low, 9);
  assert.equal(blocks[0].high, 12);
});

test('does not create an OB from a wick above the swing high without a closing break', () => {
  const bars = bullishBreakSetup();
  bars[5] = bar(5, 11, 13, 10, 11.9);
  assert.equal(
    analyzeReferenceOrderBlocks(bars, settings({ internalLength: 2, volatilityFilter: 'mean-range' })).length,
    0,
  );
});

test('supports the reference-style swing structure independently of internal structure', () => {
  const blocks = analyzeReferenceOrderBlocks(
    bullishBreakSetup(),
    settings({ internalLength: 50, swingLength: 2, showInternal: false, showSwing: true, volatilityFilter: 'mean-range' }),
  );
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].kind, 'swing');
  assert.equal(blocks[0].direction, 'bullish');
});

test('applies the configured high/low or close mitigation rule', () => {
  const bars = [...bullishBreakSetup(), bar(6, 11, 11.2, 8.5, 10)];
  const highLowMitigation = analyzeReferenceOrderBlocks(
    bars,
    settings({ internalLength: 2, volatilityFilter: 'mean-range', mitigationSource: 'high-low' }),
  );
  const closeMitigation = analyzeReferenceOrderBlocks(
    bars,
    settings({ internalLength: 2, volatilityFilter: 'mean-range', mitigationSource: 'close' }),
  );
  assert.equal(highLowMitigation.length, 0);
  assert.equal(closeMitigation.length, 1);
});

test('keeps returned order blocks within the configured three-day window', () => {
  const bars = bullishBreakSetup();
  bars[1].time = baseTime - 4 * 24 * 60 * 60_000;
  assert.equal(
    analyzeReferenceOrderBlocks(bars, settings({ internalLength: 2, volatilityFilter: 'mean-range' })).length,
    0,
  );
});
