import './style.css';
import {
  BinanceAdapter,
  overlayScale,
  type OverlayPlugin,
  type SymbolInfo,
} from '@tradecanvas/chart';
import { ChartWidget, type ToolbarButtonHandle, type ToolbarDropdownHandle } from '@tradecanvas/chart/widget';
import { createSupplyDemandOverlay } from './ict3/supply-demand-overlay.ts';
import { createReferenceOrderBlockOverlay } from './ict3/reference-order-blocks-overlay.ts';
import { mountIctSettingsPanel } from './ict3/toolbar-settings.ts';
import {
  DEFAULT_LONDON_SESSION,
  isValidLondonSessionWindow,
  type LondonSessionWindow,
} from './ict3/session.ts';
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

const LONDON_SESSION_STORAGE_KEY = 'myCanvasChart.ict.london-session.v1';

function loadLondonSessionWindow(): LondonSessionWindow {
  try {
    const raw = window.localStorage.getItem(LONDON_SESSION_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_LONDON_SESSION };
    const parsed = JSON.parse(raw) as Partial<LondonSessionWindow>;
    const candidate = {
      startMinute: parsed.startMinute ?? Number.NaN,
      endMinute: parsed.endMinute ?? Number.NaN,
    };
    return isValidLondonSessionWindow(candidate) ? candidate : { ...DEFAULT_LONDON_SESSION };
  } catch {
    return { ...DEFAULT_LONDON_SESSION };
  }
}

function persistLondonSessionWindow(sessionWindow: LondonSessionWindow): void {
  try {
    window.localStorage.setItem(LONDON_SESSION_STORAGE_KEY, JSON.stringify(sessionWindow));
  } catch {
    // Storage may be disabled by browser privacy settings; the in-memory choice still applies.
  }
}

// The watchlist panel takes room beside the chart: open it only on screens wide enough.
const WIDE_SCREEN_PX = 1024;
const container = document.getElementById('chart');
if (!container) throw new Error('index.html needs an element with id="chart"');

// A visible, price-anchored proof that an ICT layer can render text on the chart.
// The label follows the latest visible candle as the user pans or zooms.
let baseLayerEnabled = false;
let ictMasterEnabled = true;
let ict3LayerEnabled = false;
let referenceOrderBlockLayerEnabled = true;
let ictLayersDropdown: ToolbarDropdownHandle | undefined;
let ictSettingsButton: ToolbarButtonHandle | undefined;
let disposeIctSettingsPanel: (() => void) | undefined;
let toggleIctSettingsPanel: (() => void) | undefined;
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
const londonSessionWindow = loadLondonSessionWindow();
const referenceOrderBlockSettings: ReferenceOrderBlockSettings = {
  ...DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
};
const ict3SupplyDemandOverlay = createSupplyDemandOverlay({ lookbackDays: 3 }, londonSessionWindow);
const referenceOrderBlockOverlay = createReferenceOrderBlockOverlay(
  referenceOrderBlockSettings,
  londonSessionWindow,
);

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

    const applyIctVisibility = () => {
      ict3SupplyDemandOverlay.enabled = ictMasterEnabled && ict3LayerEnabled;
      referenceOrderBlockOverlay.enabled = ictMasterEnabled && referenceOrderBlockLayerEnabled;
      chart.requestRender();
    };

    // Keep the individual layer choices in the ICT dropdown; its master switch
    // controls the selected ICT 3 and reference OB layers together.
    ictLayersDropdown = w.addToolbarDropdown({
      id: 'ict-layers',
      label: 'ICT overlays',
      text: 'ICT',
      icon: 'layers',
      side: 'right',
      items: () => [
        {
          label: 'ICT 3 + Reference OB master',
          checked: ictMasterEnabled,
          onSelect: () => {
            ictMasterEnabled = !ictMasterEnabled;
            applyIctVisibility();
          },
        },
        {
          label: 'ICT Base Layer — Test',
          checked: baseLayerEnabled,
          onSelect: () => {
            baseLayerEnabled = !baseLayerEnabled;
            baseLayerOverlay.enabled = baseLayerEnabled;
            chart.requestRender();
          },
        },
        {
          label: 'ICT 3 — Supply & Demand',
          checked: ict3LayerEnabled,
          onSelect: () => {
            ict3LayerEnabled = !ict3LayerEnabled;
            applyIctVisibility();
          },
        },
        {
          label: 'Reference-style Order Blocks',
          checked: referenceOrderBlockLayerEnabled,
          onSelect: () => {
            referenceOrderBlockLayerEnabled = !referenceOrderBlockLayerEnabled;
            applyIctVisibility();
          },
        },
        {
          label: 'Internal OBs',
          checked: referenceOrderBlockSettings.showInternal,
          onSelect: () => {
            referenceOrderBlockSettings.showInternal = !referenceOrderBlockSettings.showInternal;
            applyIctVisibility();
          },
        },
        {
          label: 'Swing OBs',
          checked: referenceOrderBlockSettings.showSwing,
          onSelect: () => {
            referenceOrderBlockSettings.showSwing = !referenceOrderBlockSettings.showSwing;
            applyIctVisibility();
          },
        },
      ],
    }) ?? undefined;

    ictSettingsButton = w.addToolbarButton({
      id: 'ict-settings',
      label: 'ICT Settings',
      icon: 'settings',
      side: 'right',
      onClick: () => toggleIctSettingsPanel?.(),
    }) ?? undefined;

    if (ictSettingsButton) {
      const panel = mountIctSettingsPanel(ictSettingsButton.element, {
        referenceSettings: referenceOrderBlockSettings,
        sessionWindow: londonSessionWindow,
        onSettingsChanged: applyIctVisibility,
        onSessionChanged: persistLondonSessionWindow,
      });
      toggleIctSettingsPanel = panel.toggle;
      disposeIctSettingsPanel = panel.dispose;
    }

    applyIctVisibility();

    // Keep the top bar tidy by placing the ICT dropdown and settings control
    // together just before the built-in layout selector.
    const layoutButton = container.querySelector('[data-role="layouts"]');
    if (ictLayersDropdown) layoutButton?.before(ictLayersDropdown.element);
    if (ictSettingsButton) layoutButton?.before(ictSettingsButton.element);

    if (window.innerWidth >= WIDE_SCREEN_PX) w.openPanel('watchlist');
  },
});

// Vite hot reload: drop the old widget (its WebSocket, listeners and DOM)
// before the edited module makes a new one.
import.meta.hot?.dispose(() => {
  disposeIctSettingsPanel?.();
  ictLayersDropdown?.remove();
  ictSettingsButton?.remove();
  toggleIctSettingsPanel = undefined;
  disposeIctSettingsPanel = undefined;
  widget.destroy();
});
