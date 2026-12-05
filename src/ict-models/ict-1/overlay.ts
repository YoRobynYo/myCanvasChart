import { overlayScale, type OverlayPlugin } from '@tradecanvas/chart';
import { findConfirmedSwings, type IctCandle, type SwingPoint, type SwingSettings } from './swings.ts';

export const ICT1_NEON = '#39ff14';

function drawSwingPath(
  ctx: CanvasRenderingContext2D,
  points: readonly SwingPoint[],
  scale: ReturnType<typeof overlayScale>,
  from: number,
  to: number,
): void {
  const visible = points.filter((point) => point.index >= from - 1 && point.index <= to + 1);
  if (visible.length < 2) return;

  ctx.save();
  ctx.beginPath();
  visible.forEach((point, index) => {
    const x = scale.indexToX(point.index);
    const y = scale.priceToY(point.price);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = ICT1_NEON;
  ctx.shadowColor = ICT1_NEON;
  ctx.shadowBlur = 6;
  ctx.lineWidth = 1;
  ctx.stroke();

  // A crisp core keeps the neon line readable at normal chart zoom.
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawSwingLabels(
  ctx: CanvasRenderingContext2D,
  points: readonly SwingPoint[],
  scale: ReturnType<typeof overlayScale>,
  from: number,
  to: number,
): void {
  ctx.save();
  ctx.font = '700 12px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ICT1_NEON;
  ctx.shadowColor = ICT1_NEON;
  ctx.shadowBlur = 8;

  for (const point of points) {
    if (point.index < from || point.index > to) continue;
    const x = scale.indexToX(point.index);
    const y = scale.priceToY(point.price) + (point.kind === 'high' ? -15 : 15);
    ctx.fillText(point.label, x, y);
  }
  ctx.restore();
}

/** Creates ICT 1 as a separate, independently switchable chart overlay. */
export function createIct1Overlay(
  swingSettings: Partial<SwingSettings> = {},
): OverlayPlugin {
  return {
    descriptor: {
      id: 'ict-1-neon-swings',
      name: 'ICT 1 — Neon Swings',
      layer: 'overlay',
    },
    enabled: false,
    render(ctx, context) {
      if (!this.enabled || context.data.length === 0) return;
      const scale = overlayScale(context);
      if (scale.visible.to < scale.visible.from) return;

      const candles = context.data as readonly IctCandle[];
      const visibleFrom = Math.max(0, Math.floor(scale.visible.from));
      const visibleTo = Math.min(candles.length - 1, Math.ceil(scale.visible.to));
      const swings = findConfirmedSwings(candles, swingSettings);

      drawSwingPath(ctx, swings, scale, visibleFrom, visibleTo);
      drawSwingLabels(ctx, swings, scale, visibleFrom, visibleTo);
    },
  };
}
