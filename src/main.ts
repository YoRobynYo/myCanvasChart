import './style.css';
import {
  CoinbaseAdapter,
  overlayScale,
  timeframeToMs,
  type OverlayPlugin,
  type SymbolInfo,
  type TimeFrame,
} from '@tradecanvas/chart';
import { ChartWidget, type ToolbarButtonHandle, type ToolbarDropdownHandle } from '@tradecanvas/chart/widget';
import { createSupplyDemandOverlay } from './ict3/supply-demand-overlay.ts';
import { createReferenceOrderBlockOverlay } from './ict3/reference-order-blocks-overlay.ts';
import { mountIctSettingsPanel } from './ict3/toolbar-settings.ts';
import { excludeFormingLastBar } from './ict3/closed-bars.ts';
import {
  DEFAULT_LONDON_SESSION,
  isValidLondonSessionWindow,
  type LondonSessionWindow,
} from './ict3/session.ts';
import {
  DEFAULT_REFERENCE_ORDER_BLOCK_SETTINGS,
  type ReferenceOrderBlockSettings,
} from './ict3/reference-order-blocks.ts';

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
let ict3LayerEnabled = true;
let ict3Timeframe: TimeFrame = '15m';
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
const ict3SupplyDemandOverlay = createSupplyDemandOverlay({ lookbackDays: 7 }, londonSessionWindow);
const referenceOrderBlockOverlay = createReferenceOrderBlockOverlay(
  referenceOrderBlockSettings,
  londonSessionWindow,
);
const ict3Overlay: OverlayPlugin = {
  descriptor: {
    id: 'ict-3',
    name: 'ICT 3',
    layer: 'overlay',
  },
  enabled: false,
  render(ctx, context) {
    if (!this.enabled) return;
    // Keep the component renderers private to the single ICT 3 chart layer.
    referenceOrderBlockOverlay.enabled = true;
    referenceOrderBlockOverlay.render(ctx, context);
    ict3SupplyDemandOverlay.enabled = true;
    // Coinbase exposes its latest candle as forming. Keep close-based ICT 3
    // structure, retest, trigger, and confirmation checks on completed bars.
    const closedBars = excludeFormingLastBar(
      context.data,
      timeframeToMs(ict3Timeframe),
      Date.now(),
    );
    ict3SupplyDemandOverlay.render(ctx, { ...context, data: closedBars });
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
    ict3Timeframe = w.getTimeframe();
    chart.on('timeframeChange', (event) => {
      ict3Timeframe = event.payload.timeframe as TimeFrame;
      chart.requestRender();
    });
    chart.addIndicator('ema', { period: 50 });
    chart.addIndicator('rsi', { period: 14 });
    chart.plugins.register({ kind: 'overlay', plugin: ict3Overlay });
    // Keep the Base proof label on top if its price point overlaps an ICT 3 zone.
    chart.plugins.register({ kind: 'overlay', plugin: baseLayerOverlay });

    const applyIctVisibility = () => {
      ict3Overlay.enabled = ict3LayerEnabled;
      chart.requestRender();
    };

    // Keep the top-level list short so ICT 6 can be added beside these layers.
    // Keep only the two top-level layers here so ICT 6 can be added alongside them.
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
          label: 'ICT 3',
          checked: ict3LayerEnabled,
          onSelect: () => {
            ict3LayerEnabled = !ict3LayerEnabled;
            applyIctVisibility();
          },
        },
      ],
    }) ?? undefined;

    ictSettingsButton = w.addToolbarButton({
      id: 'ict3-settings',
      label: 'ICT 3 Settings',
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
