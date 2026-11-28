import type { Candle } from './supply-demand.ts';

export type ReferenceStructureKind = 'internal' | 'swing';
export type ReferenceDirection = 'bullish' | 'bearish';
export type ReferenceVolatilityFilter = 'atr' | 'mean-range';
export type ReferenceMitigationSource = 'high-low' | 'close';
export type ReferenceColorStyle = 'colored' | 'monochrome';

export interface ReferenceOrderBlockSettings {
  internalLength: number;
  swingLength: number;
  maxOrderBlocks: number;
  volatilityFilter: ReferenceVolatilityFilter;
  mitigationSource: ReferenceMitigationSource;
  fillOpacityPercent: number;
  colorStyle: ReferenceColorStyle;
  lookbackDays: number;
  showInternal: boolean;
  showSwing: boolean;
}

/** Defaults match the OB-related settings in the uploaded reference indicator. */
export const DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS: ReferenceOrderBlockSettings = {
  internalLength: 5,
  swingLength: 50,
  maxOrderBlocks: 5,
  volatilityFilter: 'atr',
  mitigationSource: 'high-low',
  fillOpacityPercent: 20,
  colorStyle: 'colored',
  lookbackDays: 3,
  showInternal: true,
  showSwing: false,
};

export interface ReferenceOrderBlock {
  kind: ReferenceStructureKind;
  direction: ReferenceDirection;
  sourceIndex: number;
  pivotIndex: number;
  breakIndex: number;
  high: number;
  low: number;
}

interface Pivot {
  index: number;
  price: number;
  crossed: boolean;
}

interface StructureState {
  leg: ReferenceDirection;
  high?: Pivot;
  low?: Pivot;
}

interface ScopeState {
  kind: ReferenceStructureKind;
  length: number;
  structure: StructureState;
  blocks: ReferenceOrderBlock[];
}

const ATR_PERIOD = 200;
const HIGH_VOLATILITY_MULTIPLE = 2;
const MAX_STORED_BLOCKS_PER_SCOPE = 100;

function trueRange(candle: Candle, previousClose?: number): number {
  if (previousClose === undefined) return candle.high - candle.low;
  return Math.max(
    candle.high - candle.low,
    Math.abs(candle.high - previousClose),
    Math.abs(candle.low - previousClose),
  );
}

function parsedExtremes(
  bars: readonly Candle[],
  filter: ReferenceVolatilityFilter,
): { highs: number[]; lows: number[] } {
  const ranges = bars.map((bar, index) => trueRange(bar, index > 0 ? bars[index - 1].close : undefined));
  const prefix: number[] = [];
  let cumulative = 0;
  for (const range of ranges) {
    cumulative += range;
    prefix.push(cumulative);
  }

  const highs: number[] = [];
  const lows: number[] = [];
  let atr: number | undefined;
  for (let index = 0; index < bars.length; index += 1) {
    let volatility: number | undefined;
    if (filter === 'atr') {
      if (index === ATR_PERIOD - 1) {
        atr = ranges.slice(0, ATR_PERIOD).reduce((sum, value) => sum + value, 0) / ATR_PERIOD;
      } else if (index >= ATR_PERIOD && atr !== undefined) {
        atr += (ranges[index] - atr) / ATR_PERIOD;
      }
      volatility = atr;
    } else if (index > 0) {
      // Mirrors cumulative mean true range divided by bar_index in the reference.
      volatility = prefix[index] / index;
    }

    const candle = bars[index];
    const isHighVolatility = volatility !== undefined &&
      candle.high - candle.low >= HIGH_VOLATILITY_MULTIPLE * volatility;
    highs.push(isHighVolatility ? candle.low : candle.high);
    lows.push(isHighVolatility ? candle.high : candle.low);
  }
  return { highs, lows };
}

function updateStructure(state: StructureState, bars: readonly Candle[], index: number, length: number): void {
  const candidateIndex = index - length;
  if (candidateIndex < 0) return;

  const candidate = bars[candidateIndex];
  let highestFollowing = Number.NEGATIVE_INFINITY;
  let lowestFollowing = Number.POSITIVE_INFINITY;
  for (let following = candidateIndex + 1; following <= index; following += 1) {
    highestFollowing = Math.max(highestFollowing, bars[following].high);
    lowestFollowing = Math.min(lowestFollowing, bars[following].low);
  }

  const newLegHigh = candidate.high > highestFollowing;
  const newLegLow = candidate.low < lowestFollowing;
  if (newLegHigh) {
    if (state.leg !== 'bearish') {
      state.leg = 'bearish';
      state.high = { index: candidateIndex, price: candidate.high, crossed: false };
    }
  } else if (newLegLow && state.leg !== 'bullish') {
    state.leg = 'bullish';
    state.low = { index: candidateIndex, price: candidate.low, crossed: false };
  }
}

function selectOrderBlockSource(
  parsedHighs: readonly number[],
  parsedLows: readonly number[],
  pivotIndex: number,
  breakIndex: number,
  direction: ReferenceDirection,
): number | undefined {
  let selectedIndex: number | undefined;
  let selectedExtreme = direction === 'bullish'
    ? Number.POSITIVE_INFINITY
    : Number.NEGATIVE_INFINITY;

  // The reference scans from the pivot up to, but not including, the break candle.
  for (let index = pivotIndex; index < breakIndex; index += 1) {
    const value = direction === 'bullish' ? parsedLows[index] : parsedHighs[index];
    const isMoreExtreme = direction === 'bullish'
      ? value < selectedExtreme
      : value > selectedExtreme;
    if (isMoreExtreme) {
      selectedExtreme = value;
      selectedIndex = index;
    }
  }
  return selectedIndex;
}

function isMitigated(
  block: ReferenceOrderBlock,
  candle: Candle,
  source: ReferenceMitigationSource,
): boolean {
  if (block.direction === 'bearish') {
    return (source === 'close' ? candle.close : candle.high) > block.high;
  }
  return (source === 'close' ? candle.close : candle.low) < block.low;
}

function createScope(kind: ReferenceStructureKind, length: number): ScopeState {
  return {
    kind,
    length: Math.max(1, Math.floor(length)),
    structure: { leg: 'bearish' },
    blocks: [],
  };
}

/**
 * Independently calculates the optional reference-style order-block layer.
 * It does not replace ICT 3 displacement, retest, trigger, or candidate logic.
 */
export function analyzeReferenceOrderBlocks(
  bars: readonly Candle[],
  partialSettings: Partial<ReferenceOrderBlockSettings> = {},
): ReferenceOrderBlock[] {
  const settings = { ...DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS, ...partialSettings };
  const scopes: ScopeState[] = [];
  if (settings.showInternal) scopes.push(createScope('internal', settings.internalLength));
  if (settings.showSwing) scopes.push(createScope('swing', settings.swingLength));
  if (scopes.length === 0 || bars.length < 2) return [];

  const { highs: parsedHighs, lows: parsedLows } = parsedExtremes(bars, settings.volatilityFilter);
  for (let index = 0; index < bars.length; index += 1) {
    const candle = bars[index];
    const previousClose = index > 0 ? bars[index - 1].close : undefined;

    for (const scope of scopes) {
      scope.blocks = scope.blocks.filter((block) =>
        index <= block.breakIndex || !isMitigated(block, candle, settings.mitigationSource));
      const previousHighLevel = scope.structure.high?.price;
      const previousLowLevel = scope.structure.low?.price;
      updateStructure(scope.structure, bars, index, scope.length);

      const highPivot = scope.structure.high;
      if (highPivot && !highPivot.crossed && previousClose !== undefined &&
          previousHighLevel !== undefined && previousClose <= previousHighLevel &&
          candle.close > highPivot.price) {
        highPivot.crossed = true;
        const sourceIndex = selectOrderBlockSource(
          parsedHighs, parsedLows, highPivot.index, index, 'bullish',
        );
        if (sourceIndex !== undefined) {
          scope.blocks.push({
            kind: scope.kind,
            direction: 'bullish',
            sourceIndex,
            pivotIndex: highPivot.index,
            breakIndex: index,
            high: parsedHighs[sourceIndex],
            low: parsedLows[sourceIndex],
          });
        }
      }

      const lowPivot = scope.structure.low;
      if (lowPivot && !lowPivot.crossed && previousClose !== undefined &&
          previousLowLevel !== undefined && previousClose >= previousLowLevel &&
          candle.close < lowPivot.price) {
        lowPivot.crossed = true;
        const sourceIndex = selectOrderBlockSource(
          parsedHighs, parsedLows, lowPivot.index, index, 'bearish',
        );
        if (sourceIndex !== undefined) {
          scope.blocks.push({
            kind: scope.kind,
            direction: 'bearish',
            sourceIndex,
            pivotIndex: lowPivot.index,
            breakIndex: index,
            high: parsedHighs[sourceIndex],
            low: parsedLows[sourceIndex],
          });
        }
      }

      if (scope.blocks.length > MAX_STORED_BLOCKS_PER_SCOPE) scope.blocks.shift();
    }
  }

  const latestTime = bars.at(-1)?.time ?? 0;
  const cutoff = latestTime - settings.lookbackDays * 24 * 60 * 60 * 1000;
  return scopes
    .flatMap((scope) => scope.blocks)
    .filter((block) => bars[block.sourceIndex]?.time >= cutoff && bars[block.breakIndex]?.time >= cutoff)
    .sort((left, right) => left.breakIndex - right.breakIndex || left.sourceIndex - right.sourceIndex);
}
