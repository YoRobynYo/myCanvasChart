import { overlayScale, type OverlayPlugin } from '@tradecanvas/chart';
import {
  analyzeReferenceOrderBlocks,
  DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
  type ReferenceOrderBlock,
} from './reference-order-blocks.ts';
import type { Candle } from './candle.ts';
import { PATTERN_COLOR, PATTERN_LABEL, detectCandlePatternAt } from './patterns.ts';

interface BreakEvent {
  index: number;
  pivotIndex: number;
  price: number;
  direction: 'bullish' | 'bearish';
  label: 'BOS' | 'CHoCH';
}
interface Pivot { index: number; price: number; }
interface LabelRect { left: number; top: number; width: number; height: number; }
const SWING_STRENGTH = 2;
const MAX_BREAKS = 18;
const MAX_PATTERN_LABELS = 36;
const LABEL_FONT = '600 10px system-ui, -apple-system, "Segoe UI", sans-serif';
const LABEL_PADDING_X = 5;
const LABEL_LINE_HEIGHT = 11;
const LABEL_CLEARANCE = 4;
export const ICT4_ORDER_BLOCK_SETTINGS = {
  ...DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
  internalLength: 5,
  swingLength: 50,
  maxOrderBlocks: 8,
  lookbackDays: 7,
  showInternal: true,
  showSwing: false,
  fillOpacityPercent: 17,
  colorStyle: 'colored' as const,
};

export function detectStructureBreaks(candles: readonly Candle[], strength = SWING_STRENGTH): BreakEvent[] {
  if (candles.length < strength * 2 + 2) return [];
  let highPivot: Pivot | undefined;
  let lowPivot: Pivot | undefined;
  let crossedHigh = -1;
  let crossedLow = -1;
  let bias: 'bullish' | 'bearish' | undefined;
  const events: BreakEvent[] = [];
  for (let index = strength * 2; index < candles.length; index += 1) {
    const pivotIndex = index - strength;
    if (pivotIndex >= strength) {
      const candidate = candles[pivotIndex]!;
      let swingHigh = true;
      let swingLow = true;
      for (let offset = 1; offset <= strength; offset += 1) {
        const left = candles[pivotIndex - offset]!;
        const right = candles[pivotIndex + offset]!;
        if (candidate.high <= left.high || candidate.high < right.high) swingHigh = false;
        if (candidate.low >= left.low || candidate.low > right.low) swingLow = false;
      }
      if (swingHigh) highPivot = { index: pivotIndex, price: candidate.high };
      if (swingLow) lowPivot = { index: pivotIndex, price: candidate.low };
    }
    const previous = candles[index - 1]!;
    const current = candles[index]!;
    if (highPivot && highPivot.index !== crossedHigh && previous.close <= highPivot.price && current.close > highPivot.price) {
      const direction = 'bullish';
      events.push({ index, pivotIndex: highPivot.index, price: highPivot.price, direction,
        label: bias === 'bearish' ? 'CHoCH' : 'BOS' });
      bias = direction;
      crossedHigh = highPivot.index;
    } else if (lowPivot && lowPivot.index !== crossedLow && previous.close >= lowPivot.price && current.close < lowPivot.price) {
      const direction = 'bearish';
      events.push({ index, pivotIndex: lowPivot.index, price: lowPivot.price, direction,
        label: bias === 'bullish' ? 'CHoCH' : 'BOS' });
      bias = direction;
      crossedLow = lowPivot.index;
    }
  }
  return events;
}

function colorForBlock(block: ReferenceOrderBlock): string {
  return block.direction === 'bullish' ? '#3179f5' : '#f77c80';
}
function drawOrderBlock(
  ctx: CanvasRenderingContext2D,
  block: ReferenceOrderBlock,
  scale: ReturnType<typeof overlayScale>,
  visibleFrom: number,
  visibleTo: number,
): void {
  if (block.sourceIndex > visibleTo || block.breakIndex > visibleTo) return;
  const left = scale.indexToX(Math.max(block.sourceIndex, visibleFrom));
  const right = scale.indexToX(visibleTo) + scale.barWidth / 2;
  if (right <= left) return;
  const y1 = scale.priceToY(block.high);
  const y2 = scale.priceToY(block.low);
  const top = Math.min(y1, y2);
  const height = Math.max(2, Math.abs(y2 - y1));
  const color = colorForBlock(block);
  ctx.save();
  ctx.fillStyle = block.direction === 'bullish' ? 'rgba(49,121,245,0.10)' : 'rgba(247,124,128,0.10)';
  ctx.fillRect(left, top, right - left, height);
  ctx.font = LABEL_FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(block.direction === 'bullish' ? 'DEMAND' : 'SUPPLY', Math.max(left + 4, 4), top + 9);
  ctx.restore();
}

function drawPatternTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  color: string,
): LabelRect {
  const lines = text.split(' ');
  const width = Math.ceil(Math.max(...lines.map((line) => ctx.measureText(line).width)) + LABEL_PADDING_X * 2);
  const height = Math.max(17, lines.length * LABEL_LINE_HEIGHT + 6);
  const left = centerX - width / 2;
  const top = centerY - height / 2;
  ctx.fillStyle = 'rgba(11,15,22,0.9)';
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(left, top, width, height);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, index) => {
    const lineY = top + height / 2 + (index - (lines.length - 1) / 2) * LABEL_LINE_HEIGHT;
    ctx.fillText(line, left + width / 2, lineY);
  });
  return { left, top, width, height };
}

function overlaps(a: LabelRect, b: LabelRect): boolean {
  return a.left < b.left + b.width + LABEL_CLEARANCE &&
    a.left + a.width + LABEL_CLEARANCE > b.left &&
    a.top < b.top + b.height + LABEL_CLEARANCE &&
    a.top + a.height + LABEL_CLEARANCE > b.top;
}

function drawStructure(
  ctx: CanvasRenderingContext2D,
  event: BreakEvent,
  scale: ReturnType<typeof overlayScale>,
  visibleFrom: number,
): LabelRect | undefined {
  const color = event.direction === 'bullish' ? '#34d399' : '#fb7185';
  const startX = scale.indexToX(Math.max(event.pivotIndex, visibleFrom));
  const endX = scale.indexToX(event.index);
  if (endX <= startX) return;
  const y = scale.priceToY(event.price);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 1;
  ctx.setLineDash(event.label === 'CHoCH' ? [4, 3] : []);
  ctx.beginPath();
  ctx.moveTo(startX, y);
  ctx.lineTo(endX, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = color;
  for (const x of [startX, endX]) {
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = LABEL_FONT;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Plain lettering keeps the structure label cleaner and gives it a clearer gap from the line.
  const labelX = (startX + endX) / 2;
  const labelY = y - 21;
  ctx.fillText(event.label, labelX, labelY);
  ctx.restore();
  const width = ctx.measureText(event.label).width;
  return { left: labelX - width / 2, top: labelY - 6, width, height: 12 };
}

function drawPatternLabels(
  ctx: CanvasRenderingContext2D,
  candles: readonly Candle[],
  scale: ReturnType<typeof overlayScale>,
  visibleFrom: number,
  visibleTo: number,
  occupied: LabelRect[],
): void {
  const detected: Array<{ index: number; name: string; color: string }> = [];
  for (let index = visibleFrom; index <= visibleTo; index += 1) {
    const pattern = detectCandlePatternAt(candles, index).pattern;
    const name = PATTERN_LABEL[pattern];
    const color = PATTERN_COLOR[pattern];
    if (name && color) detected.push({ index, name, color });
  }
  const selected = detected.slice(-MAX_PATTERN_LABELS);
  for (const item of selected) {
    const candle = candles[item.index]!;
    const x = scale.indexToX(item.index);
    const highY = scale.priceToY(candle.high);
    const lines = item.name.split(' ');
    const width = Math.ceil(Math.max(...lines.map((line) => ctx.measureText(line).width)) + LABEL_PADDING_X * 2);
    const height = Math.max(17, lines.length * LABEL_LINE_HEIGHT + 6);
    const xOffsets = [0, -1, 1, -1.7, 1.7];
    let placed: LabelRect | undefined;
    // Preserve the normal anchor first; move a tag only when it would collide.
    for (let lane = 0; lane < xOffsets.length && !placed; lane += 1) {
      const xOffset = xOffsets[lane % xOffsets.length]! * Math.max(12, width * 0.55);
      const left = Math.max(2, Math.min(x + xOffset - width / 2, ctx.canvas.width - width - 2));
      for (let step = 0; step < 6; step += 1) {
        const top = highY - 30 - height - step * (height + LABEL_CLEARANCE);
        if (top < 2) continue;
        const candidate = { left, top, width, height };
        if (!occupied.some((other) => overlaps(candidate, other))) {
          placed = candidate;
          break;
        }
      }
    }
    // In very dense clusters, skip an unreadable tag instead of painting over another label.
    if (!placed) continue;
    occupied.push(placed);
    const centerY = placed.top + placed.height / 2;
    ctx.save();
    ctx.strokeStyle = item.color;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, highY - 2);
    ctx.lineTo(Math.max(placed.left + 3, Math.min(x, placed.left + placed.width - 3)), placed.top + placed.height);
    ctx.stroke();
    ctx.globalAlpha = 1;
    drawPatternTag(ctx, item.name, placed.left + placed.width / 2, centerY, item.color);
    ctx.restore();
  }
}

export function createIct4Overlay(): OverlayPlugin {
  return {
    descriptor: { id: 'ict-4', name: 'ICT 4 — Candle Names & Zones', layer: 'overlay' },
    enabled: false,
    render(ctx, context) {
      if (!this.enabled || context.data.length === 0) return;
      const candles = context.data as readonly Candle[];
      const scale = overlayScale(context);
      if (scale.visible.to < scale.visible.from) return;
      const visibleFrom = Math.max(0, Math.floor(scale.visible.from));
      const visibleTo = Math.min(candles.length - 1, Math.ceil(scale.visible.to));
      ctx.save();
      for (const block of analyzeReferenceOrderBlocks(candles, ICT4_ORDER_BLOCK_SETTINGS).slice(-ICT4_ORDER_BLOCK_SETTINGS.maxOrderBlocks)) {
        drawOrderBlock(ctx, block, scale, visibleFrom, visibleTo);
      }
      const breaks = detectStructureBreaks(candles)
        .filter((event) => event.index >= visibleFrom && event.index <= visibleTo)
        .slice(-MAX_BREAKS);
      const occupiedLabels: LabelRect[] = [];
      for (const event of breaks) {
        const rect = drawStructure(ctx, event, scale, visibleFrom);
        if (rect) occupiedLabels.push(rect);
      }
      ctx.font = LABEL_FONT;
      drawPatternLabels(ctx, candles, scale, visibleFrom, visibleTo, occupiedLabels);
      ctx.restore();
    },
  };
}
