import './style.css';
import {
  BinanceAdapter,
  overlayScale,
  type OverlayPlugin,
  type SymbolInfo,
} from '@tradecanvas/chart';
import { ChartWidget } from '@tradecanvas/chart/widget';
import { createSupplyDemandOverlay } from './ict3/supply-demand-overlay.ts';
import { createReferenceOrderBlockOverlay } from './ict3/reference-order-blocks-overlay.ts';
import {
  DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
  type ReferenceOrderBlockSettings,
} from './ict3/reference-order-blocks.ts';

// The pairs the symbol search opens with. With names, kinds and exchanges the
// search shows them in rows with tabs; plain tickers ('BTCUSDT') work too.
// Typing in the search also asks Binance for any other pair it lists.
const PAIRS: SymbolInfo[] = [
  { symbol: 'BTCUSDT', description: 'Bitcoin / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'ETHUSDT', description: 'Ethereum / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'SOLUSDT', description: 'Solana / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'BNBUSDT', description: 'BNB / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'XRPUSDT', description: 'XRP / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'DOGEUSDT', description: 'Dogecoin / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'ADAUSDT', description: 'Cardano / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'LINKUSDT', description: 'Chainlink / Tether', type: 'crypto', exchange: 'Binance' },
  { symbol: 'AVAXUSDT', description: 'Avalanche / Tether', type: 'crypto', exchange: 'Binance' },
];

function nextSettingValue<T extends string | number>(current: T, choices: readonly T[]): T {
  const currentIndex = choices.indexOf(current);
  return choices[(currentIndex + 1) % choices.length] ?? current;
}

// The watchlist panel takes room beside the chart: open it only on screens wide enough.
const WIDE_SCREEN_PX = 1024;
const container = document.getElementById('chart');
if (!container) throw new Error('index.html needs an element with id="chart"');

// A visible, price-anchored proof that an ICT layer can render text on the chart.
// The label follows the latest visible candle as the user pans or zooms.
let baseLayerEnabled = false;
let ict3LayerEnabled = false;
let dropdownObserver: MutationObserver | undefined;
const baseLayerOverlay: OverlayPlugin = {
  descriptor: {
    id: 'ict-base-layer-test',
    name: 'ICT Base Layer Test',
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
const ict3SupplyDemandOverlay = createSupplyDemandOverlay({ lookbackDays: 3 });
const referenceOrderBlockSettings: ReferenceOrderBlockSettings = {
  ...DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
};
const referenceOrderBlockOverlay = createReferenceOrderBlockOverlay(referenceOrderBlockSettings);
// Show the reference-style internal OBs by default; the toolbar can switch them off.
referenceOrderBlockOverlay.enabled = true;

const widget = new ChartWidget(container, {
  // Binance's public market data: history over REST, live bars over a WebSocket.
  // No API key is needed. Swap in your own adapter or DataFeed here.
  adapter: new BinanceAdapter(),
  symbol: 'BTCUSDT',
  timeframe: '15m',
  theme: 'dark',
  symbols: PAIRS,
  // The rows show live prices from the adapter's quotes stream.
  watchlist: {
    lists: [
      { id: 'majors', name: 'Majors', symbols: ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'] },
      { id: 'alts', name: 'Alts', symbols: ['DOGEUSDT', 'ADAUSDT', 'LINKUSDT', 'AVAXUSDT'] },
    ],
  },
  // Runs once the chart is built. Indicators and the drawing sidebar are on by
  // default; these two are only a starting point (Indicators button to add more).
  onReady: (chart, w) => {
    chart.addIndicator('ema', { period: 50 });
    chart.addIndicator('rsi', { period: 14 });
    chart.plugins.register({ kind: 'overlay', plugin: ict3SupplyDemandOverlay });
    chart.plugins.register({ kind: 'overlay', plugin: referenceOrderBlockOverlay });
    // Keep the Base proof label on top if its price point overlaps an ICT 3 zone.
    chart.plugins.register({ kind: 'overlay', plugin: baseLayerOverlay });

    const ictDropdown = w.addToolbarDropdown({
      id: 'ict-layers',
      label: 'ICT Layers',
      text: 'ICT Layers',
      icon: 'layers',
      side: 'right',
      items: () => [
        {
          label: 'Base Layer — Test',
          checked: baseLayerEnabled,
          onSelect: () => {
            baseLayerEnabled = !baseLayerEnabled;
            baseLayerOverlay.enabled = baseLayerEnabled;
            chart.requestRender();
          },
        },
        {
          label: 'ICT 3 — Supply and Demand',
          checked: ict3LayerEnabled,
          onSelect: () => {
            ict3LayerEnabled = !ict3LayerEnabled;
            ict3SupplyDemandOverlay.enabled = ict3LayerEnabled;
            chart.requestRender();
          },
        },
        {
          label: 'Reference-style Order Blocks',
          checked: referenceOrderBlockOverlay.enabled,
          onSelect: () => {
            referenceOrderBlockOverlay.enabled = !referenceOrderBlockOverlay.enabled;
            chart.requestRender();
          },
        },
        {
          label: 'Internal OBs (5-bar default)',
          checked: referenceOrderBlockSettings.showInternal,
          onSelect: () => {
            referenceOrderBlockSettings.showInternal = !referenceOrderBlockSettings.showInternal;
            chart.requestRender();
          },
        },
        {
          label: 'Swing OBs (50-bar default)',
          checked: referenceOrderBlockSettings.showSwing,
          onSelect: () => {
            referenceOrderBlockSettings.showSwing = !referenceOrderBlockSettings.showSwing;
            chart.requestRender();
          },
        },
      ],
    });

    const obSettingsDropdown = w.addToolbarDropdown({
      id: 'ict-ob-settings',
      label: 'ICT Order Block Settings',
      text: 'OB Settings',
      side: 'right',
      items: () => [
        {
          label: `Internal structure length: ${referenceOrderBlockSettings.internalLength} (cycle)`,
          onSelect: () => {
            referenceOrderBlockSettings.internalLength = nextSettingValue(
              referenceOrderBlockSettings.internalLength, [3, 5, 8, 13],
            );
            chart.requestRender();
          },
        },
        {
          label: `Swing structure length: ${referenceOrderBlockSettings.swingLength} (cycle)`,
          onSelect: () => {
            referenceOrderBlockSettings.swingLength = nextSettingValue(
              referenceOrderBlockSettings.swingLength, [20, 50, 100],
            );
            chart.requestRender();
          },
        },
        {
          label: `Order blocks per type: ${referenceOrderBlockSettings.maxOrderBlocks} (cycle)`,
          onSelect: () => {
            referenceOrderBlockSettings.maxOrderBlocks = nextSettingValue(
              referenceOrderBlockSettings.maxOrderBlocks, [3, 5, 10],
            );
            chart.requestRender();
          },
        },
        {
          label: `Volatility filter: ${referenceOrderBlockSettings.volatilityFilter === 'atr' ? 'ATR (200)' : 'Mean range'} (cycle)`,
          onSelect: () => {
            referenceOrderBlockSettings.volatilityFilter = nextSettingValue(
              referenceOrderBlockSettings.volatilityFilter, ['atr', 'mean-range'],
            );
            chart.requestRender();
          },
        },
        {
          label: `Mitigation source: ${referenceOrderBlockSettings.mitigationSource === 'high-low' ? 'High/Low' : 'Close'} (cycle)`,
          onSelect: () => {
            referenceOrderBlockSettings.mitigationSource = nextSettingValue(
              referenceOrderBlockSettings.mitigationSource, ['high-low', 'close'],
            );
            chart.requestRender();
          },
        },
        {
          label: `Fill opacity: ${referenceOrderBlockSettings.fillOpacityPercent}% (cycle)`,
          onSelect: () => {
            referenceOrderBlockSettings.fillOpacityPercent = nextSettingValue(
              referenceOrderBlockSettings.fillOpacityPercent, [10, 20, 30],
            );
            chart.requestRender();
          },
        },
        {
          label: `Color style: ${referenceOrderBlockSettings.colorStyle} (cycle)`,
          onSelect: () => {
            referenceOrderBlockSettings.colorStyle = nextSettingValue(
              referenceOrderBlockSettings.colorStyle, ['colored', 'monochrome'],
            );
            chart.requestRender();
          },
        },
      ],
    });

    if (ictDropdown || obSettingsDropdown) {
      // The widget's public API creates a native toolbar dropdown. Place that
      // native control immediately before the built-in Unnamed/layout control.
      const layoutButton = container.querySelector('[data-role="layouts"]');
      if (ictDropdown) layoutButton?.before(ictDropdown.element);
      if (obSettingsDropdown) layoutButton?.before(obSettingsDropdown.element);

      // Scope the active-green menu-row styling to the custom ICT menus.
      dropdownObserver = new MutationObserver(() => {
        container.classList.toggle(
          'ict-layers-menu-open',
          ictDropdown?.element.getAttribute('aria-expanded') === 'true' ||
          obSettingsDropdown?.element.getAttribute('aria-expanded') === 'true',
        );
      });
      for (const dropdown of [ictDropdown, obSettingsDropdown]) {
        if (!dropdown) continue;
        dropdownObserver.observe(dropdown.element, {
          attributes: true,
          attributeFilter: ['aria-expanded'],
        });
      }
    }

    if (window.innerWidth >= WIDE_SCREEN_PX) w.openPanel('watchlist');
  },
});

// Vite hot reload: drop the old widget (its WebSocket, listeners and DOM)
// before the edited module makes a new one.
import.meta.hot?.dispose(() => {
  dropdownObserver?.disconnect();
  container.classList.remove('ict-layers-menu-open');
  widget.destroy();
});
