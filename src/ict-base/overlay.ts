import { overlayScale, type OverlayPlugin } from '@tradecanvas/chart';

export function createIctBaseOverlay(): OverlayPlugin {
  return {
    descriptor: {
      id: 'ict-base-layer',
      name: 'ICT Base',
      layer: 'overlay',
    },
    enabled: false,
    render(ctx, context) {
      if (!this.enabled || context.data.length === 0) return;

      const scale = overlayScale(context);
      if (scale.visible.to < scale.visible.from) return;

      const index = Math.min(Math.floor(scale.visible.to), context.data.length - 1);
      const bar = context.data[index];
      if (!bar) return;

      const label = 'ICT BASE';
      const x = scale.indexToX(index);
      const highY = scale.priceToY(bar.high);
      const boxHeight = 20;

      ctx.save();
      ctx.font = '600 11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      const boxWidth = Math.ceil(ctx.measureText(label).width + 14);
      const left = x - boxWidth - 8;
      const top = Math.max(2, highY - boxHeight - 6);

      ctx.fillStyle = 'rgba(8, 18, 14, 0.94)';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1;
      ctx.fillRect(left, top, boxWidth, boxHeight);
      ctx.strokeRect(left, top, boxWidth, boxHeight);
      ctx.fillStyle = '#10b981';
      ctx.fillText(label, left + 7, top + boxHeight / 2);
      ctx.restore();
    },
  };
}
