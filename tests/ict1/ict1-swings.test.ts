import test from 'node:test';
import assert from 'node:assert/strict';
import { findConfirmedSwings, type IctCandle } from '../../src/ict-models/ict-1/swings.ts';

function candlesFromExtremes(highs: number[], lows: number[]): IctCandle[] {
  return highs.map((high, index) => ({
    time: index * 60_000,
    open: (high + lows[index]) / 2,
    high,
    low: lows[index],
    close: (high + lows[index]) / 2,
  }));
}

test('confirms alternating pivots and classifies HH and LL', () => {
  const bars = candlesFromExtremes(
    [10, 10, 11, 10, 9, 10, 12, 10, 9, 10, 13, 10, 9, 9],
    [8, 8, 9, 8, 7, 8, 9, 8, 6, 8, 9, 8, 7, 8],
  );
  const swings = findConfirmedSwings(bars);
  assert.deepEqual(swings.map(({ index, label }) => [index, label]), [
    [2, 'SH'],
    [4, 'SL'],
    [6, 'HH'],
    [8, 'LL'],
    [10, 'HH'],
  ]);
});

test('does not emit an unconfirmed pivot at the right edge', () => {
  const bars = candlesFromExtremes(
    [10, 10, 11, 10, 9, 10, 12, 10, 9],
    [8, 8, 9, 8, 7, 8, 9, 8, 6],
  );
  const swings = findConfirmedSwings(bars);
  assert.equal(swings.some((point) => point.index === 8), false);
});

test('labels lower highs against the previous confirmed swing high', () => {
  const bars = candlesFromExtremes(
    [10, 10, 12, 10, 9, 10, 11, 10, 9, 9, 10, 9, 9, 9],
    [8, 8, 9, 8, 7, 8, 9, 8, 6, 8, 9, 8, 8, 8],
  );
  const swings = findConfirmedSwings(bars);
  assert.deepEqual(swings.map(({ index, label }) => [index, label]), [
    [2, 'SH'],
    [4, 'SL'],
    [6, 'LH'],
    [8, 'LL'],
    [10, 'LH'],
  ]);
});

test('supports a different confirmation window', () => {
  const bars = candlesFromExtremes([10, 12, 10, 9, 10], [8, 9, 8, 7, 8]);
  assert.deepEqual(findConfirmedSwings(bars, { leftBars: 1, rightBars: 1 }).map((point) => point.index), [1, 3]);
});
