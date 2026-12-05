import './style.css';
import { createIctBaseOverlay } from './ict-base/overlay.ts';
import { createIct4Overlay } from './ict-models/ict-4/overlay-2.ts';
import { createIct1Overlay } from './ict-models/ict-1/overlay.ts';
import { createIct2Overlay } from './ict-models/ict-2/overlay.ts';
import { excludeFormingLastBar } from './chart/closed-bars.ts';
import {
  CoinbaseAdapter,
  timeframeToMs,
  type OverlayPlugin,
  type TimeFrame,
  type SymbolInfo,
} from '@tradecanvas/chart';
import { ChartWidget, type ToolbarDropdownHandle } from '@tradecanvas/chart/widget';
// Coinbase product IDs use BASE-USD format. Keep the picker and watchlists on
// supported Coinbase USD spot markets.
const PAIRS: SymbolInfo[] = [
  { symbol: 'BTC-USD', description: 'Bitcoin / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'ETH-USD', description: 'Ethereum / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'SOL-USD', description: 'Solana / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'BNB-USD', description: 'BNB / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'XRP-USD', description: 'XRP / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'DOGE-USD', description: 'Dogecoin / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'ADA-USD', description: 'Cardano / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'LINK-USD', description: 'Chainlink / US Dollar', type: 'crypto', exchange: 'Coinbase' },
  { symbol: 'AVAX-USD', description: 'Avalanche / US Dollar', type: 'crypto', exchange: 'Coinbase' },
];

// The watchlist panel takes room beside the chart: open it only on screens wide enough.
const WIDE_SCREEN_PX = 1024;
const container = document.getElementById('chart');
if (!container) throw new Error('index.html needs an element with id="chart"');

let baseLayerEnabled = false;
let ict1LayerEnabled = false;
let ict2LayerEnabled = false;
let ict4LayerEnabled = false;
let chartTimeframe: TimeFrame = '15m';
let ictLayersDropdown: ToolbarDropdownHandle | undefined;
const baseLayerOverlay = createIctBaseOverlay();
const ict4ContentOverlay = createIct4Overlay();
const ict1ContentOverlay = createIct1Overlay();
const ict2ContentOverlay = createIct2Overlay({ getTimeframe: () => chartTimeframe });
const ict4Overlay: OverlayPlugin = {
  descriptor: { id: 'ict4-layer', name: 'ICT 4 — Candle Names & Zones', layer: 'overlay' },
  enabled: false,
  render(ctx, context) {
    if (!this.enabled) return;
    const closedBars = excludeFormingLastBar(context.data, timeframeToMs(chartTimeframe), Date.now());
    ict4ContentOverlay.enabled = true;
    ict4ContentOverlay.render(ctx, { ...context, data: closedBars });
  },
};
const ict1Overlay: OverlayPlugin = {
  descriptor: { id: 'ict1-layer', name: 'ICT 1 — Neon Swings', layer: 'overlay' },
  enabled: false,
  render(ctx, context) {
    if (!this.enabled) return;
    const closedBars = excludeFormingLastBar(context.data, timeframeToMs(chartTimeframe), Date.now());
    ict1ContentOverlay.enabled = true;
    ict1ContentOverlay.render(ctx, { ...context, data: closedBars });
  },
};
const ict2Overlay: OverlayPlugin = {
  descriptor: { id: 'ict2-layer', name: 'ICT 2 — Previous-Day Break & Retest', layer: 'overlay' },
  enabled: false,
  render(ctx, context) {
    if (!this.enabled || !['1h', '15m', '5m'].includes(chartTimeframe)) return;
    const closedBars = excludeFormingLastBar(context.data, timeframeToMs(chartTimeframe), Date.now());
    ict2ContentOverlay.enabled = true;
    ict2ContentOverlay.render(ctx, { ...context, data: closedBars });
  },
};

const widget = new ChartWidget(container, {
  // Coinbase public candles via REST polling; no API key is needed.
  adapter: new CoinbaseAdapter(),
  symbol: 'BTC-USD',
  timeframe: '15m',
  theme: 'dark',
  symbols: PAIRS,
  // The rows show live prices from the adapter's quotes stream.
  watchlist: {
    lists: [
      { id: 'majors', name: 'Majors', symbols: ['BTC-USD', 'ETH-USD', 'BNB-USD', 'SOL-USD', 'XRP-USD'] },
      { id: 'alts', name: 'Alts', symbols: ['DOGE-USD', 'ADA-USD', 'LINK-USD', 'AVAX-USD'] },
    ],
  },
  // Runs once the chart is built. Indicators and the drawing sidebar are on by
  // default; these two are only a starting point (Indicators button to add more).
  onReady: (chart, w) => {
    chartTimeframe = w.getTimeframe();
    chart.on('timeframeChange', (event) => {
      chartTimeframe = event.payload.timeframe as TimeFrame;
      chart.requestRender();
    });
    chart.addIndicator('ema', { period: 50 });
    chart.addIndicator('rsi', { period: 14 });
    chart.plugins.register({ kind: 'overlay', plugin: baseLayerOverlay });
    chart.plugins.register({ kind: 'overlay', plugin: ict1Overlay });
    chart.plugins.register({ kind: 'overlay', plugin: ict2Overlay });
    chart.plugins.register({ kind: 'overlay', plugin: ict4Overlay });

    // Keep model layers grouped in this single, compact dropdown.
    ictLayersDropdown = w.addToolbarDropdown({
      id: 'ict-layers',
      label: 'ICT overlays',
      text: 'ICT',
      icon: 'layers',
      side: 'right',
      items: () => [
        {
          label: 'ICT Base',
          checked: baseLayerEnabled,
          onSelect: () => {
            baseLayerEnabled = !baseLayerEnabled;
            baseLayerOverlay.enabled = baseLayerEnabled;
            chart.requestRender();
          },
        },
        {
          label: 'ICT 1 — Neon Swings',
          checked: ict1LayerEnabled,
          onSelect: () => {
            ict1LayerEnabled = !ict1LayerEnabled;
            ict1Overlay.enabled = ict1LayerEnabled;
            chart.requestRender();
          },
        },
        {
          label: 'ICT 2 — Previous-Day Break & Retest',
          checked: ict2LayerEnabled,
          onSelect: () => {
            ict2LayerEnabled = !ict2LayerEnabled;
            ict2Overlay.enabled = ict2LayerEnabled;
            chart.requestRender();
          },
        },
        {
          label: 'ICT 4 — Candle Names & Zones',
          checked: ict4LayerEnabled,
          onSelect: () => {
            ict4LayerEnabled = !ict4LayerEnabled;
            ict4Overlay.enabled = ict4LayerEnabled;
            chart.requestRender();
          },
        },
      ],
    }) ?? undefined;

    // Place the ICT dropdown beside the built-in layout selector.
    const layoutButton = container.querySelector('[data-role="layouts"]');
    if (ictLayersDropdown) layoutButton?.before(ictLayersDropdown.element);

    if (window.innerWidth >= WIDE_SCREEN_PX) w.openPanel('watchlist');
  },
});

// Vite hot reload: drop the old widget (its WebSocket, listeners and DOM)
// before the edited module makes a new one.
import.meta.hot?.dispose(() => {
  ictLayersDropdown?.remove();
  widget.destroy();
});
