import { overlayScale, type OverlayPlugin } from '@tradecanvas/chart';
import type { Candle } from './supply-demand.ts';
import {
  DEFAULT_LONDON_SESSION,
  isWithinLondonSession,
  type LondonSessionWindow,
} from './session.ts';
import {
  analyzeReferenceOrderBlocks,
  type ReferenceColorStyle,
  type ReferenceDirection,
  type ReferenceOrderBlock,
  type ReferenceOrderBlockSettings,
  type ReferenceStructureKind,
} from './reference-order-blocks.ts';

const COLORED: Record<ReferenceStructureKind, Record<ReferenceDirection, string>> = {
  internal: { bullish: '#3179f5', bearish: '#f77c80' },
  swing: { bullish: '#1848cc', bearish: '#b22833' },
};
const MONOCHROME: Record<ReferenceDirection, string> = {
  bullish: '#b2b5be',
  bearish: '#5d606b',
};

function colorFor(
  kind: ReferenceStructureKind,
  direction: ReferenceDirection,
  style: ReferenceColorStyle,
): string {
  return style === 'monochrome' ? MONOCHROME[direction] : COLORED[kind][direction];
}

function withOpacity(hex: string, opacityPercent: number): string {
  const value = hex.slice(1);
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  const opacity = Math.max(0, Math.min(100, opacityPercent)) / 100;
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

function drawBlock(
  ctx: CanvasRenderingContext2D,
  block: ReferenceOrderBlock,
  scale: ReturnType<typeof overlayScale>,
  visibleFrom: number,
  visibleTo: number,
  settings: ReferenceOrderBlockSettings,
): void {
  if (block.sourceIndex > visibleTo || block.breakIndex > visibleTo) return;
  const startX = scale.indexToX(Math.max(block.sourceIndex, visibleFrom));
  const endX = scale.indexToX(visibleTo) + scale.barWidth / 2;
  if (endX <= startX) return;

  const firstY = scale.priceToY(block.high);
  const secondY = scale.priceToY(block.low);
  const top = Math.min(firstY, secondY);
  const height = Math.max(2, Math.abs(secondY - firstY));
  ctx.fillStyle = withOpacity(
    colorFor(block.kind, block.direction, settings.colorStyle),
    settings.fillOpacityPercent,
  );
  // Reference OBs use a soft filled region without a visible box border.
  ctx.fillRect(startX, top, endX - startX, height);
}

export function createReferenceOrderBlockOverlay(
  settings: ReferenceOrderBlockSettings,
  sessionWindow: LondonSessionWindow = DEFAULT_LONDON_SESSION,
): OverlayPlugin {
  return {
    descriptor: {
      id: 'ict-reference-order-blocks',
      name: 'ICT Reference Order Blocks',
      layer: 'overlay',
    },
    enabled: false,
    render(ctx, context) {
      if (!this.enabled || context.data.length === 0 ||
          (!settings.showInternal && !settings.showSwing)) return;
      const scale = overlayScale(context);
      if (scale.visible.to < scale.visible.from) return;

      const candles = context.data as readonly Candle[];
      const visibleFrom = Math.max(0, Math.floor(scale.visible.from));
      const visibleTo = Math.min(candles.length - 1, Math.ceil(scale.visible.to));
      const latestTime = candles.at(-1)?.time ?? 0;
      const cutoff = latestTime - settings.lookbackDays * 24 * 60 * 60 * 1000;
      const maxBlocks = Math.max(1, Math.floor(settings.maxOrderBlocks));
      const blocks = analyzeReferenceOrderBlocks(candles, settings).filter((block) => {
        const breakCandle = candles[block.breakIndex];
        if (!breakCandle || !isWithinLondonSession(breakCandle.time, sessionWindow)) return false;
        return block.kind === 'internal' ? settings.showInternal : settings.showSwing;
      });

      ctx.save();
      for (const kind of ['swing', 'internal'] as const) {
        const selected = blocks.filter((block) => block.kind === kind).slice(-maxBlocks);
        for (const block of selected) {
          if (candles[block.sourceIndex]?.time < cutoff) continue;
          drawBlock(ctx, block, scale, visibleFrom, visibleTo, settings);
        }
      }
      ctx.restore();
    },
  };
}
