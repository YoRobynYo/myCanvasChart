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
import {
  ChartWidgetGrid,
  type ChartWidget,
  type ToolbarDropdownHandle,
} from '@tradecanvas/chart/widget';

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

const WIDE_SCREEN_PX = 1024;
const container = document.getElementById('chart');
if (!container) throw new Error('index.html needs an element with id="chart"');

type LayerState = { base: boolean; ict1: boolean; ict2: boolean; ict4: boolean };
type ChartSetup = { state: LayerState; timeframe: TimeFrame; ictDropdown?: ToolbarDropdownHandle };
const setups = new WeakMap<ChartWidget, ChartSetup>();

function addIctLayers(chart: ChartWidget['chart'], initialTimeframe: TimeFrame): ChartSetup {
  const setup: ChartSetup = {
    state: { base: false, ict1: false, ict2: false, ict4: false },
    timeframe: initialTimeframe,
  };
  const baseContent = createIctBaseOverlay();
  const ict4Content = createIct4Overlay();
  const ict1Content = createIct1Overlay();
  const ict2Content = createIct2Overlay({ getTimeframe: () => setup.timeframe });

  const createClosedBarsOverlay = (
    id: string,
    name: string,
    enabled: () => boolean,
    renderContent: OverlayPlugin,
    allowedTimeframes?: readonly TimeFrame[],
  ): OverlayPlugin => ({
    descriptor: { id, name, layer: 'overlay' },
    enabled: false,
    render(ctx, context) {
      if (!enabled()) return;
      if (allowedTimeframes && !allowedTimeframes.includes(setup.timeframe)) return;
      const closedBars = excludeFormingLastBar(context.data, timeframeToMs(setup.timeframe), Date.now());
      renderContent.enabled = true;
      renderContent.render(ctx, { ...context, data: closedBars });
    },
  });

  chart.plugins.register({ kind: 'overlay', plugin: createClosedBarsOverlay('ict-base-layer', 'ICT Base', () => setup.state.base, baseContent) });
  chart.plugins.register({ kind: 'overlay', plugin: createClosedBarsOverlay('ict1-layer', 'ICT 1 — Neon Swings', () => setup.state.ict1, ict1Content) });
  chart.plugins.register({ kind: 'overlay', plugin: createClosedBarsOverlay('ict2-layer', 'ICT 2 — Previous-Day Break & Retest', () => setup.state.ict2, ict2Content, ['1h', '15m', '5m']) });
  chart.plugins.register({ kind: 'overlay', plugin: createClosedBarsOverlay('ict4-layer', 'ICT 4 — Candle Names & Zones', () => setup.state.ict4, ict4Content) });
  return setup;
}

function configureChart(widget: ChartWidget, index: number): void {
  const chart = widget.getChart();
  const setup = addIctLayers(chart, widget.getTimeframe());
  setups.set(widget, setup);

  chart.on('timeframeChange', (event: { payload: { timeframe: string } }) => {
    setup.timeframe = event.payload.timeframe as TimeFrame;
    chart.requestRender();
  });
  chart.addIndicator('ema', { period: 50 });
  chart.addIndicator('rsi', { period: 14 });

  setup.ictDropdown = widget.addToolbarDropdown({
    id: `ict-layers-${index}`,
    label: 'ICT overlays',
    text: 'ICT',
    icon: 'layers',
    side: 'right',
    items: () => [
      { label: 'ICT Base', checked: setup.state.base, onSelect: () => { setup.state.base = !setup.state.base; chart.requestRender(); } },
      { label: 'ICT 1 — Neon Swings', checked: setup.state.ict1, onSelect: () => { setup.state.ict1 = !setup.state.ict1; chart.requestRender(); } },
      { label: 'ICT 2 — Previous-Day Break & Retest', checked: setup.state.ict2, onSelect: () => { setup.state.ict2 = !setup.state.ict2; chart.requestRender(); } },
      { label: 'ICT 4 — Candle Names & Zones', checked: setup.state.ict4, onSelect: () => { setup.state.ict4 = !setup.state.ict4; chart.requestRender(); } },
    ],
  }) ?? undefined;

  const layoutButton = document.getElementById('chart')?.querySelector('[data-role="layouts"]');
  if (index === 0 && setup.ictDropdown && layoutButton) {
    setup.ictDropdown.element.before(layoutButton);
  }
  if (index === 0 && window.innerWidth >= WIDE_SCREEN_PX) widget.openPanel('watchlist');
}

const grid = new ChartWidgetGrid(container, {
  layout: '1x3',
  layoutChoices: ['1x1', '1x2', '2x1', '1x3', '3x1', '2x2', '1+2', '1/2'],
  adapter: () => new CoinbaseAdapter(),
  widget: {
    theme: 'dark',
    symbols: PAIRS,
    watchlist: {
      lists: [
        { id: 'majors', name: 'Majors', symbols: ['BTC-USD', 'ETH-USD', 'BNB-USD', 'SOL-USD', 'XRP-USD'] },
        { id: 'alts', name: 'Alts', symbols: ['DOGE-USD', 'ADA-USD', 'LINK-USD', 'AVAX-USD'] },
      ],
    },
  },
  cells: [
    { symbol: 'BTC-USD', timeframe: '1h' },
    { symbol: 'BTC-USD', timeframe: '15m' },
    { symbol: 'BTC-USD', timeframe: '5m' },
  ],
  sync: { symbol: true, interval: false, crosshair: true, time: true, drawings: false, replay: false },
  onChartAdd: configureChart,
});

import.meta.hot?.dispose(() => {
  for (const widget of grid.getWidgets()) setups.get(widget)?.ictDropdown?.remove();
  grid.destroy();
});
