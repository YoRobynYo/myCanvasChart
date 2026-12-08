import { timeframeToMs, type OHLCBar, type TimeFrame } from '@tradecanvas/chart';
import { excludeFormingLastBar } from '../chart/closed-bars.ts';
import { analyzeIct2 } from '../ict-models/ict-2/levels.ts';
import { findConfirmedSwings } from '../ict-models/ict-1/swings.ts';
import {
  detectCandlePatternAt,
  PATTERN_LABEL,
} from '../ict-models/ict-4/patterns.ts';
import { analyzeReferenceOrderBlocks } from '../ict-models/ict-4/reference-order-blocks.ts';
import {
  detectStructureBreaks,
  ICT4_ORDER_BLOCK_SETTINGS,
} from '../ict-models/ict-4/overlay-2.ts';

export type ChartLayerToggles = {
  base: boolean;
  ict1: boolean;
  ict2: boolean;
  ict4: boolean;
};

export type ChartBundleMetadata = {
  chartIndex: number;
  provider: string;
  symbol: string;
  timeframe: string;
  activeModels: ChartLayerToggles;
};

export type VisibleTimeRange = { from: number; to: number } | null;

export interface ChartLayerContext {
  schemaVersion: 1;
  purpose: string;
  interpretationGuide: string[];
  chart: ChartBundleMetadata;
  candleWindow: {
    completedOnly: true;
    count: number;
    firstTime: number | null;
    lastTime: number | null;
    visibleFrom: number | null;
    visibleTo: number | null;
  };
  layers: {
    base: { enabled: boolean; meaning: string; outputs: [] };
    ict1: {
      enabled: boolean;
      meaning: string;
      outputs: ReturnType<typeof findConfirmedSwings>;
    };
    ict2: {
      enabled: boolean;
      supported: boolean;
      meaning: string;
      levels: ReturnType<typeof analyzeIct2>['levels'];
      events: ReturnType<typeof analyzeIct2>['events'];
    };
    ict4: {
      enabled: boolean;
      meaning: string;
      structureBreaks: Array<{
        time: number;
        pivotTime: number;
        price: number;
        direction: 'bullish' | 'bearish';
        label: 'BOS' | 'CHoCH';
      }>;
      candlePatterns: Array<{
        time: number;
        open: number;
        high: number;
        low: number;
        close: number;
        pattern: string;
        anatomy: ReturnType<typeof detectCandlePatternAt>['anatomy'];
      }>;
      orderBlocks: Array<{
        kind: 'internal' | 'swing';
        direction: 'bullish' | 'bearish';
        sourceTime: number;
        pivotTime: number;
        breakTime: number;
        high: number;
        low: number;
      }>;
    };
  };
}

export interface ChartScreenshotLayerBundle {
  screenshot: Blob;
  chart: ChartBundleMetadata;
  capturedAt: string;
  context: ChartLayerContext;
}

const MAX_SWINGS = 60;
const MAX_ICT2_LEVELS = 30;
const MAX_ICT2_EVENTS = 40;
const MAX_STRUCTURE_BREAKS = 18;
const MAX_CANDLE_PATTERNS = 36;
const MAX_ORDER_BLOCKS = 8;

const LAYER_MEANINGS = {
  base: 'Visual ICT BASE marker only. This layer currently calculates no trading signal.',
  ict1: 'Confirmed local swing highs/lows. SH/SL label the first swing of each kind; HH/LH compare highs and HL/LL compare lows. A pivot uses two left and two right bars by default, so it is confirmed only after the right-side bars exist.',
  ict2: 'Previous complete UTC-day high/low levels and the detected level-broken, retest, breakout, or failed events. This layer is supported on 1h, 15m, and 5m charts.',
  ict4: 'Structure breaks (BOS/CHoCH), named candle patterns, and reference-style supply/demand order-block zones. These are algorithmic annotations, not guaranteed trade entries.',
} as const;

export function buildChartScreenshotLayerBundle(input: {
  screenshot: Blob;
  chart: ChartBundleMetadata;
  layerToggles: ChartLayerToggles;
  bars: readonly OHLCBar[];
  visibleTimeRange: VisibleTimeRange;
  nowMs?: number;
}): ChartScreenshotLayerBundle {
  const nowMs = input.nowMs ?? Date.now();
  const chartSnapshot: ChartBundleMetadata = {
    ...input.chart,
    activeModels: { ...input.chart.activeModels },
  };
  const timeframe = input.chart.timeframe as TimeFrame;
  const completedBars = excludeFormingLastBar(
    [...input.bars],
    timeframeToMs(timeframe),
    nowMs,
  );
  const visible = (time: number) => input.visibleTimeRange === null
    || (time >= input.visibleTimeRange.from && time <= input.visibleTimeRange.to);
  const recent = <T,>(items: T[], limit: number): T[] => items.slice(-limit);

  const swings = input.layerToggles.ict1
    ? recent(findConfirmedSwings(completedBars).filter((point) => visible(point.time)), MAX_SWINGS)
    : [];

  const ict2Supported = ['1h', '15m', '5m'].includes(timeframe);
  const ict2 = input.layerToggles.ict2 && ict2Supported
    ? analyzeIct2(completedBars, { barIntervalMs: timeframeToMs(timeframe) })
    : { levels: [], events: [] };
  const ict2Levels = recent(ict2.levels.filter((level) => {
    const start = completedBars[level.startIndex]?.time;
    const end = completedBars[level.endIndex]?.time;
    return start !== undefined && end !== undefined
      && (input.visibleTimeRange === null || (start <= input.visibleTimeRange.to && end >= input.visibleTimeRange.from));
  }), MAX_ICT2_LEVELS);
  const ict2Events = recent(ict2.events.filter((event) => visible(event.barTime)), MAX_ICT2_EVENTS);

  let structureBreaks: ChartLayerContext['layers']['ict4']['structureBreaks'] = [];
  let candlePatterns: ChartLayerContext['layers']['ict4']['candlePatterns'] = [];
  let orderBlocks: ChartLayerContext['layers']['ict4']['orderBlocks'] = [];
  if (input.layerToggles.ict4) {
    structureBreaks = recent(detectStructureBreaks(completedBars)
      .filter((event) => {
        const time = completedBars[event.index]?.time;
        return time !== undefined && visible(time);
      })
      .map((event) => {
        const candle = completedBars[event.index]!;
        const pivot = completedBars[event.pivotIndex]!;
        return {
          time: candle.time,
          pivotTime: pivot.time,
          price: event.price,
          direction: event.direction,
          label: event.label,
        };
      }), MAX_STRUCTURE_BREAKS);

    const visibleIndices = completedBars
      .map((bar, index) => ({ bar, index }))
      .filter(({ bar }) => visible(bar.time))
      .map(({ index }) => index);
    candlePatterns = recent(visibleIndices
      .map((index) => {
        const candle = completedBars[index]!;
        const detected = detectCandlePatternAt(completedBars, index);
        if (!PATTERN_LABEL[detected.pattern]) return null;
        return {
          time: candle.time,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
          pattern: detected.pattern,
          anatomy: detected.anatomy,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null), MAX_CANDLE_PATTERNS);

    orderBlocks = recent(analyzeReferenceOrderBlocks(completedBars, ICT4_ORDER_BLOCK_SETTINGS)
      .filter((block) => {
        const sourceTime = completedBars[block.sourceIndex]?.time;
        const breakTime = completedBars[block.breakIndex]?.time;
        return sourceTime !== undefined && breakTime !== undefined
          && (input.visibleTimeRange === null || (sourceTime <= input.visibleTimeRange.to && breakTime >= input.visibleTimeRange.from));
      })
      .map((block) => ({
        kind: block.kind,
        direction: block.direction,
        sourceTime: completedBars[block.sourceIndex]!.time,
        pivotTime: completedBars[block.pivotIndex]!.time,
        breakTime: completedBars[block.breakIndex]!.time,
        high: block.high,
        low: block.low,
      })), MAX_ORDER_BLOCKS);

  }

  return {
    screenshot: input.screenshot,
    chart: chartSnapshot,
    capturedAt: new Date(nowMs).toISOString(),
    context: {
      schemaVersion: 1,
      purpose: 'Local chart screenshot plus structured outputs from the enabled TradeCanvas layers. This bundle is not sent to any provider by capture, copy, or download.',
      interpretationGuide: [
        'Use the computed layer outputs below as the source of truth for the named annotations; do not infer hidden layer values from pixels.',
        'Treat each output as an indicator result, not a guaranteed trade instruction. Explain uncertainty and conflicting signals.',
        'Only enabled layers are calculated. ICT Base is a visual marker and has no calculated signal.',
        'Outputs are aligned to the visible time range and capped to keep the bundle manageable: ICT-1 60 swings; ICT-2 30 levels and 40 events; ICT-4 18 structure breaks, 36 candle patterns, and 8 order blocks. A missing item may be outside the visible range or beyond a cap.',
      ],
      chart: chartSnapshot,
      candleWindow: {
        completedOnly: true,
        count: completedBars.length,
        firstTime: completedBars[0]?.time ?? null,
        lastTime: completedBars.at(-1)?.time ?? null,
        visibleFrom: input.visibleTimeRange?.from ?? null,
        visibleTo: input.visibleTimeRange?.to ?? null,
      },
      layers: {
        base: {
          enabled: input.layerToggles.base,
          meaning: LAYER_MEANINGS.base,
          outputs: [],
        },
        ict1: {
          enabled: input.layerToggles.ict1,
          meaning: LAYER_MEANINGS.ict1,
          outputs: swings,
        },
        ict2: {
          enabled: input.layerToggles.ict2,
          supported: ict2Supported,
          meaning: LAYER_MEANINGS.ict2,
          levels: ict2Levels,
          events: ict2Events,
        },
        ict4: {
          enabled: input.layerToggles.ict4,
          meaning: LAYER_MEANINGS.ict4,
          structureBreaks,
          candlePatterns,
          orderBlocks,
        },
      },
    },
  };
}
