import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeIct2 } from '../../dist/ict-models/ict-2/levels.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const START = Date.UTC(2026, 0, 1, 0, 0, 0);
const INTERVALS = [
  ['1h', 60 * 60 * 1000],
  ['15m', 15 * 60 * 1000],
  ['5m', 5 * 60 * 1000],
];

function candle(time, open, high, low, close) {
  return { time, open, high, low, close, volume: 1 };
}

function seriesFor(intervalMs, scenario = 'bullish') {
  const count = DAY_MS / intervalMs;
  const priorDay = Array.from({ length: count }, (_, i) => {
    let high = 101;
    let low = 99;
    let close = 100;
    if (i === 3) high = 110;
    if (i === 5) low = 90;
    return candle(START + i * intervalMs, 100, high, low, close);
  });

  const dayStart = START + DAY_MS;
  let activeBars;
  if (scenario === 'bullish') {
    activeBars = [
      candle(dayStart, 100, 108, 99, 108),
      candle(dayStart + intervalMs, 108, 112, 107, 111), // close above PDH
      candle(dayStart + 2 * intervalMs, 111, 112, 110, 111), // retest PDH
      candle(dayStart + 3 * intervalMs, 111, 113, 111, 112.5), // close above retest high
    ];
  } else if (scenario === 'bearish') {
    activeBars = [
      candle(dayStart, 100, 101, 95, 95),
      candle(dayStart + intervalMs, 95, 92, 88, 89), // close below PDL
      candle(dayStart + 2 * intervalMs, 89, 90, 88.5, 89), // retest PDL
      candle(dayStart + 3 * intervalMs, 89, 89, 87, 87.5), // close below retest low
    ];
  } else if (scenario === 'failed') {
    activeBars = [
      candle(dayStart, 100, 108, 99, 108),
      candle(dayStart + intervalMs, 108, 112, 107, 111),
      candle(dayStart + 2 * intervalMs, 111, 112, 110, 111),
      candle(dayStart + 3 * intervalMs, 111, 111, 109, 109.5), // close back through PDH
    ];
  } else if (scenario === 'wick-only') {
    activeBars = [
      candle(dayStart, 100, 108, 99, 108),
      candle(dayStart + intervalMs, 108, 112, 107, 109), // wick above PDH, close below
      candle(dayStart + 2 * intervalMs, 109, 109, 106, 108),
    ];
  }

  return [...priorDay, ...activeBars];
}

for (const [label, intervalMs] of INTERVALS) {
  test(`${label}: bullish PDH break → line retest → breakout`, () => {
    const result = analyzeIct2(seriesFor(intervalMs), { barIntervalMs: intervalMs });
    const pdh = result.levels.find((level) => level.activeDate === '2026-01-02' && level.kind === 'PDH');
    assert.equal(pdh?.price, 110);
    assert.deepEqual(
      result.events.filter((event) => event.kind === 'PDH').map((event) => event.event),
      ['level-broken', 'retest', 'breakout'],
    );
  });

  test(`${label}: bearish PDL break → line retest → breakout`, () => {
    const result = analyzeIct2(seriesFor(intervalMs, 'bearish'), { barIntervalMs: intervalMs });
    const pdl = result.levels.find((level) => level.activeDate === '2026-01-02' && level.kind === 'PDL');
    assert.equal(pdl?.price, 90);
    assert.deepEqual(
      result.events.filter((event) => event.kind === 'PDL').map((event) => event.event),
      ['level-broken', 'retest', 'breakout'],
    );
  });

  test(`${label}: a close back through the same level marks the setup failed`, () => {
    const result = analyzeIct2(seriesFor(intervalMs, 'failed'), { barIntervalMs: intervalMs });
    assert.deepEqual(
      result.events.filter((event) => event.kind === 'PDH').map((event) => event.event),
      ['level-broken', 'retest', 'failed'],
    );
  });

  test(`${label}: a wick beyond PDH without a close beyond it is not a break`, () => {
    const result = analyzeIct2(seriesFor(intervalMs, 'wick-only'), { barIntervalMs: intervalMs });
    assert.equal(result.events.filter((event) => event.kind === 'PDH').length, 0);
  });
}
