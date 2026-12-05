export interface TimestampedBar {
  time: number;
}

/**
 * Return the available bars up to the last completed candle. Chart OHLC bars do
 * not carry a confirmed flag, so use the timeframe boundary; if it cannot be
 * determined (for example, a tick timeframe), treat the latest bar as forming.
 */
export function excludeFormingLastBar<T extends TimestampedBar>(
  bars: T[],
  timeframeMs: number,
  nowMs: number,
): T[] {
  const latest = bars.at(-1);
  if (!latest) return bars;

  if (!Number.isFinite(timeframeMs) || timeframeMs <= 0 || nowMs < latest.time + timeframeMs) {
    return bars.slice(0, -1);
  }

  return bars;
}
