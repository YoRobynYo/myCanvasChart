import {
  barIndexToX,
  priceToY,
  timeframeToMs,
  type OverlayPlugin,
  type OverlayRenderContext,
  type TimeFrame,
} from '@tradecanvas/chart';
import { analyzeIct2, type Ict2Event, type Ict2LevelSegment } from './levels.js';

const ICT2_TIMEFRAMES = new Set(['1h', '15m', '5m']);
const LEVEL_COLORS = {
  PDH: '#42d8f5',
  PDL: '#b58cff',
} as const;
const EVENT_COLORS = {
  bullish: '#21c985',
  bearish: '#ff6b70',
  failed: '#f6ad45',
} as const;

export interface Ict2OverlayOptions {
  /** Supply the widget's current chart timeframe; supported: 1h, 15m, 5m. */
  getTimeframe?: () => string;
  /** Retest tolerance as a percentage of level price; 0 means exact line contact. */
  retestTolerancePct?: number;
}

function eventText(event: Ict2Event): string {
  switch (event.event) {
    case 'level-broken': return `${event.kind} BROKEN`;
    case 'retest': return `${event.kind} RETEST`;
    case 'breakout': return `${event.kind} BREAKOUT`;
    case 'failed': return `${event.kind} FAILED`;
  }
}

function eventColor(event: Ict2Event): string {
  if (event.event === 'failed') return EVENT_COLORS.failed;
  return EVENT_COLORS[event.direction];
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  bounds: { left: number; right: number; top: number; bottom: number },
): void {
  const padX = 5;
  const height = 17;
  const width = ctx.measureText(text).width + padX * 2;
  const left = Math.max(bounds.left, Math.min(x, bounds.right - width));
  const top = Math.max(bounds.top, Math.min(y - height / 2, bounds.bottom - height));

  ctx.fillStyle = 'rgba(10, 15, 25, 0.94)';
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(left + 0.5, top + 0.5, width - 1, height - 1);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + padX, top + height / 2);
}

function drawLevel(
  ctx: CanvasRenderingContext2D,
  context: OverlayRenderContext,
  level: Ict2LevelSegment,
): void {
  const { viewport, data } = context;
  const chartLeft = viewport.chartRect.x;
  const chartRight = chartLeft + viewport.chartRect.width;
  const chartTop = viewport.chartRect.y;
  const chartBottom = chartTop + viewport.chartRect.height;
  if (level.price < viewport.priceRange.min || level.price > viewport.priceRange.max) return;

  const visibleFrom = Math.max(0, Math.floor(viewport.visibleRange.from));
  const visibleTo = Math.min(data.length - 1, Math.ceil(viewport.visibleRange.to));
  if (level.endIndex < visibleFrom || level.startIndex > visibleTo) return;

  const lineStartIndex = Math.max(level.startIndex, visibleFrom);
  const lineEndIndex = Math.min(level.endIndex, visibleTo);
  const x1 = Math.max(
    chartLeft,
    barIndexToX(lineStartIndex, viewport) - (lineStartIndex === level.startIndex ? viewport.barWidth / 2 : 0),
  );
  const isLatestDay = level.endIndex === data.length - 1 && visibleTo >= level.endIndex;
  const x2 = Math.min(
    chartRight,
    isLatestDay ? chartRight : barIndexToX(lineEndIndex, viewport) + (lineEndIndex === level.endIndex ? viewport.barWidth / 2 : 0),
  );
  const y = priceToY(level.price, viewport);
  if (x2 <= x1 || y < chartTop || y > chartBottom) return;

  const color = LEVEL_COLORS[level.kind];
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.setLineDash([]);

  const name = level.kind === 'PDH' ? 'Previous Day High' : 'Previous Day Low';
  drawBadge(ctx, `${level.kind} — ${name}`, x1 + 4, y + (level.kind === 'PDH' ? -11 : 11), color, {
    left: chartLeft + 2,
    right: chartRight - 2,
    top: chartTop + 2,
    bottom: chartBottom - 2,
  });
  ctx.restore();
}

function drawEvent(
  ctx: CanvasRenderingContext2D,
  context: OverlayRenderContext,
  event: Ict2Event,
): void {
  const { viewport, data } = context;
  const bar = data[event.barIndex];
  if (!bar) return;
  const x = barIndexToX(event.barIndex, viewport);
  const levelY = priceToY(event.levelPrice, viewport);
  const candleY = priceToY(event.markerPrice, viewport);
  const directionOffset = event.direction === 'bullish' ? -14 : 14;
  const y = event.event === 'retest' ? levelY + directionOffset : candleY + directionOffset;
  const color = eventColor(event);

  ctx.save();
  ctx.font = '11px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
  drawBadge(ctx, eventText(event), x + 5, y, color, {
    left: viewport.chartRect.x + 2,
    right: viewport.chartRect.x + viewport.chartRect.width - 2,
    top: viewport.chartRect.y + 2,
    bottom: viewport.chartRect.y + viewport.chartRect.height - 2,
  });
  ctx.restore();
}

/** Create the ICT-2 educational overlay; disabled until enabled in the ICT menu. */
export function createIct2Overlay(options: Ict2OverlayOptions = {}): OverlayPlugin {
  return {
    descriptor: {
      id: 'ict2-lines-break-retest',
      name: 'ICT 2 — Previous-Day Break & Retest',
      layer: 'overlay',
    },
    enabled: false,
    render(ctx, context) {
      if (!this.enabled || context.data.length < 2) return;

      const timeframe = options.getTimeframe?.() ?? '1h';
      if (!ICT2_TIMEFRAMES.has(timeframe)) return;
      const intervalMs = timeframeToMs(timeframe as TimeFrame);
      const analysis = analyzeIct2(context.data, {
        barIntervalMs: intervalMs,
        retestTolerancePct: options.retestTolerancePct ?? 0,
      });

      ctx.save();
      ctx.font = '11px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
      for (const level of analysis.levels) drawLevel(ctx, context, level);

      const firstVisible = Math.max(0, Math.floor(context.viewport.visibleRange.from));
      const lastVisible = Math.min(context.data.length - 1, Math.ceil(context.viewport.visibleRange.to));
      for (const event of analysis.events) {
        if (event.barIndex >= firstVisible && event.barIndex <= lastVisible) drawEvent(ctx, context, event);
      }
      ctx.restore();
    },
  };
}
