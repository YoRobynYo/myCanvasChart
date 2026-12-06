import assert from 'node:assert/strict';
import test from 'node:test';
import type { Candle } from '../../src/ict-models/ict-4/candle.ts';
import { detectCandlePatternAt } from '../../src/ict-models/ict-4/patterns.ts';
import { detectStructureBreaks } from '../../src/ict-models/ict-4/overlay-2.ts';

function candle(time: number, open: number, high: number, low: number, close: number): Candle {
  return { time, open, high, low, close };
}

test('ICT 4 names common single-candle patterns', () => {
  assert.equal(detectCandlePatternAt([candle(1, 99, 101, 90, 100)], 0).pattern, 'hammer');
  assert.equal(detectCandlePatternAt([candle(1, 100, 111, 99.9, 101)], 0).pattern, 'shooting-star');
  assert.equal(detectCandlePatternAt([candle(1, 100, 110.5, 99.5, 110)], 0).pattern, 'bullish-marubozu');
  assert.equal(detectCandlePatternAt([candle(1, 110, 110.5, 99.5, 100)], 0).pattern, 'bearish-marubozu');
});

test('ICT 4 names engulfing and three-candle star patterns', () => {
  const bullishEngulf = [candle(1, 105, 106, 99, 100), candle(2, 99, 108, 98, 107)];
  assert.equal(detectCandlePatternAt(bullishEngulf, 1).pattern, 'bullish-engulfing');
  const morningStar = [candle(1, 100, 101, 89, 90), candle(2, 91, 91.5, 90.5, 90.8), candle(3, 90, 99, 89, 98)];
  assert.equal(detectCandlePatternAt(morningStar, 2).pattern, 'morning-star');
  const eveningStar = [candle(1, 90, 101, 89, 100), candle(2, 99, 99.5, 98.5, 99.2), candle(3, 100, 101, 91, 92)];
  assert.equal(detectCandlePatternAt(eveningStar, 2).pattern, 'evening-star');
});

test('ICT 4 confirms a close above a confirmed swing as BOS', () => {
  const bars = [
    candle(1, 7, 8, 5, 7),
    candle(2, 8, 9, 6, 8),
    candle(3, 9, 10, 7, 9),
    candle(4, 8, 9, 6, 8),
    candle(5, 8, 8.5, 6, 8),
    candle(6, 8, 11, 7, 11),
  ];
  const breaks = detectStructureBreaks(bars, 2);
  assert.equal(breaks.length, 1);
  assert.equal(breaks[0]?.label, 'BOS');
  assert.equal(breaks[0]?.direction, 'bullish');
  assert.equal(breaks[0]?.pivotIndex, 2);
});
