import type { Candle } from './candle.ts';

export type CandlePattern =
  | 'hammer'
  | 'inverted-hammer'
  | 'shooting-star'
  | 'hanging-man'
  | 'bullish-engulfing'
  | 'bearish-engulfing'
  | 'morning-star'
  | 'evening-star'
  | 'bullish-marubozu'
  | 'bearish-marubozu'
  | 'none';

export interface CandleAnatomy {
  body: number;
  range: number;
  upperWick: number;
  lowerWick: number;
  bodyRatio: number;
  closePosition: number;
  bullish: boolean;
  bearish: boolean;
}

export interface CandlePatternResult {
  pattern: CandlePattern;
  anatomy: CandleAnatomy;
}

const EPSILON = 1e-12;
const MARUBOZU_MAX_WICK_RATIO = 0.1;
const STAR_MAX_MIDDLE_BODY_RATIO = 0.35;
const STAR_MIN_OUTER_BODY_RATIO = 0.5;
const STAR_MAX_MIDDLE_VS_FIRST_BODY = 0.5;
const ENGULFING_MIN_BODY_RATIO = 0.5;
const SIGNIFICANCE_LOOKBACK = 14;
const MIN_RANGE_VS_AVERAGE = 0.8;

export function getCandleAnatomy(candle: Candle): CandleAnatomy {
  const body = Math.abs(candle.close - candle.open);
  const range = Math.max(candle.high - candle.low, EPSILON);
  const upperWick = Math.max(0, candle.high - Math.max(candle.open, candle.close));
  const lowerWick = Math.max(0, Math.min(candle.open, candle.close) - candle.low);
  return {
    body,
    range,
    upperWick,
    lowerWick,
    bodyRatio: body / range,
    closePosition: (candle.close - candle.low) / range,
    bullish: candle.close > candle.open,
    bearish: candle.close < candle.open,
  };
}

function detectSingleCandle(candle: Candle): CandlePatternResult {
  const anatomy = getCandleAnatomy(candle);
  const marubozu = anatomy.bodyRatio >= 0.8 &&
    anatomy.upperWick / anatomy.range <= MARUBOZU_MAX_WICK_RATIO &&
    anatomy.lowerWick / anatomy.range <= MARUBOZU_MAX_WICK_RATIO;
  if (marubozu && anatomy.bullish) return { pattern: 'bullish-marubozu', anatomy };
  if (marubozu && anatomy.bearish) return { pattern: 'bearish-marubozu', anatomy };

  const lowerWickShape = anatomy.lowerWick >= Math.max(anatomy.body * 2, EPSILON) &&
    anatomy.upperWick <= Math.max(anatomy.body, EPSILON) && anatomy.closePosition >= 0.65;
  if (lowerWickShape) {
    return { pattern: anatomy.bearish ? 'hanging-man' : 'hammer', anatomy };
  }
  const upperWickShape = anatomy.upperWick >= Math.max(anatomy.body * 2, EPSILON) &&
    anatomy.lowerWick <= Math.max(anatomy.body, EPSILON);
  if (upperWickShape && anatomy.closePosition <= 0.35) return { pattern: 'shooting-star', anatomy };
  if (upperWickShape && anatomy.closePosition >= 0.35) return { pattern: 'inverted-hammer', anatomy };
  return { pattern: 'none', anatomy };
}

function detectEngulfing(previous: Candle, current: Candle): CandlePatternResult {
  const anatomy = getCandleAnatomy(current);
  const previousAnatomy = getCandleAnatomy(previous);
  const decisive = anatomy.bodyRatio >= ENGULFING_MIN_BODY_RATIO;
  if (decisive && previousAnatomy.bearish && anatomy.bullish &&
      current.open <= previous.close && current.close >= previous.open) {
    return { pattern: 'bullish-engulfing', anatomy };
  }
  if (decisive && previousAnatomy.bullish && anatomy.bearish &&
      current.open >= previous.close && current.close <= previous.open) {
    return { pattern: 'bearish-engulfing', anatomy };
  }
  return { pattern: 'none', anatomy };
}

function detectStar(first: Candle, middle: Candle, third: Candle): CandlePatternResult {
  const firstA = getCandleAnatomy(first);
  const middleA = getCandleAnatomy(middle);
  const thirdA = getCandleAnatomy(third);
  const middleSmall = middleA.bodyRatio <= STAR_MAX_MIDDLE_BODY_RATIO &&
    middleA.body <= firstA.body * STAR_MAX_MIDDLE_VS_FIRST_BODY;
  const outerSolid = firstA.bodyRatio >= STAR_MIN_OUTER_BODY_RATIO &&
    thirdA.bodyRatio >= STAR_MIN_OUTER_BODY_RATIO;
  const midpoint = (first.open + first.close) / 2;
  if (outerSolid && firstA.bearish && middleSmall && thirdA.bullish && third.close > midpoint) {
    return { pattern: 'morning-star', anatomy: thirdA };
  }
  if (outerSolid && firstA.bullish && middleSmall && thirdA.bearish && third.close < midpoint) {
    return { pattern: 'evening-star', anatomy: thirdA };
  }
  return { pattern: 'none', anatomy: thirdA };
}

function significant(candles: readonly Candle[], index: number): boolean {
  const start = Math.max(0, index - SIGNIFICANCE_LOOKBACK);
  const count = index - start;
  if (count < 3) return true;
  let total = 0;
  for (let i = start; i < index; i += 1) total += candles[i]!.high - candles[i]!.low;
  const current = candles[index]!;
  return current.high - current.low >= total / count * MIN_RANGE_VS_AVERAGE;
}

/** Classify a completed candle using the same named pattern set as ICT 6. */
export function detectCandlePatternAt(candles: readonly Candle[], index: number): CandlePatternResult {
  const current = candles[index];
  if (!current) return { pattern: 'none', anatomy: getCandleAnatomy({
    time: 0, open: 0, high: 0, low: 0, close: 0,
  }) };
  if (!significant(candles, index)) return { pattern: 'none', anatomy: getCandleAnatomy(current) };
  if (index >= 2) {
    const star = detectStar(candles[index - 2]!, candles[index - 1]!, current);
    if (star.pattern !== 'none') return star;
  }
  if (index > 0) {
    const engulfing = detectEngulfing(candles[index - 1]!, current);
    if (engulfing.pattern !== 'none') return engulfing;
  }
  return detectSingleCandle(current);
}

export const PATTERN_LABEL: Partial<Record<CandlePattern, string>> = {
  hammer: 'Hammer',
  'inverted-hammer': 'Inverted Hammer',
  'shooting-star': 'Shooting Star',
  'hanging-man': 'Hanging Man',
  'bullish-engulfing': 'Engulfing',
  'bearish-engulfing': 'Engulfing',
  'morning-star': 'Morning Star',
  'evening-star': 'Evening Star',
  'bullish-marubozu': 'Marubozu',
  'bearish-marubozu': 'Marubozu',
};

export const PATTERN_COLOR: Partial<Record<CandlePattern, string>> = {
  hammer: '#22d3ee',
  'inverted-hammer': '#67e8f9',
  'shooting-star': '#f59e0b',
  'hanging-man': '#fbbf24',
  'bullish-engulfing': '#39ff14',
  'bearish-engulfing': '#ff3b5c',
  'morning-star': '#4ade80',
  'evening-star': '#fb7185',
  'bullish-marubozu': '#16a34a',
  'bearish-marubozu': '#dc2626',
};
