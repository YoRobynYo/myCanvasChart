ok this nis partly from the terminal and partly from ai 

here is a lot of the terminal code 

robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % git pull --ff-only origin ict-toolbar-dropdown
remote: Enumerating objects: 9, done.
remote: Counting objects: 100% (9/9), done.
remote: Compressing objects: 100% (2/2), done.
remote: Total 5 (delta 3), reused 5 (delta 3), pack-reused 0 (from 0)
Unpacking objects: 100% (5/5), 637 bytes | 79.00 KiB/s, done.
From https://github.com/YoRobynYo/myCanvasChart
 * branch            ict-toolbar-dropdown -> FETCH_HEAD
   6e79808..1225c15  ict-toolbar-dropdown -> origin/ict-toolbar-dropdown
Updating 6e79808..1225c15
Fast-forward
 src/ict3/supply-demand-overlay.ts | 6 +++---
 1 file changed, 3 insertions(+), 3 deletions(-)
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % npm run dev

> tradecanvas-starter-crypto@0.0.0 dev
> vite


  VITE v8.3.8  ready in 119 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % git pull --ff-only origin ict-toolbar-dropdown
remote: Enumerating objects: 17, done.
remote: Counting objects: 100% (17/17), done.
remote: Compressing objects: 100% (2/2), done.
remote: Total 9 (delta 6), reused 9 (delta 6), pack-reused 0 (from 0)
Unpacking objects: 100% (9/9), 1.15 KiB | 84.00 KiB/s, done.
From https://github.com/YoRobynYo/myCanvasChart
 * branch            ict-toolbar-dropdown -> FETCH_HEAD
   1225c15..bdeaa5c  ict-toolbar-dropdown -> origin/ict-toolbar-dropdown
Updating 1225c15..bdeaa5c
Fast-forward
 src/ict3/label-layout.ts          |  7 +++++--
 src/ict3/supply-demand-overlay.ts | 20 +++++++++-----------
 tests/ict3/supply-demand.test.ts  |  8 ++++++++
 3 files changed, 22 insertions(+), 13 deletions(-)
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % npm run dev

> tradecanvas-starter-crypto@0.0.0 dev
> vite


  VITE v8.3.8  ready in 118 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % git pull --ff-only origin ict-toolbar-dropdown
remote: Enumerating objects: 28, done.
remote: Counting objects: 100% (28/28), done.
remote: Compressing objects: 100% (6/6), done.
remote: Total 19 (delta 12), reused 18 (delta 11), pack-reused 0 (from 0)
Unpacking objects: 100% (19/19), 3.73 KiB | 166.00 KiB/s, done.
From https://github.com/YoRobynYo/myCanvasChart
 * branch            ict-toolbar-dropdown -> FETCH_HEAD
   bdeaa5c..6240839  ict-toolbar-dropdown -> origin/ict-toolbar-dropdown
Updating bdeaa5c..6240839
Fast-forward
 src/ict3/closed-bars.ts           | 23 ++++++++++
 src/ict3/supply-demand-overlay.ts | 15 +++++--
 src/ict3/supply-demand.ts         | 33 ++++++++++++--
 src/main.ts                       | 18 +++++++-
 tests/ict3/supply-demand.test.ts  | 80 +++++++++++++++++++++++++++++++++
 5 files changed, 160 insertions(+), 9 deletions(-)
 create mode 100644 src/ict3/closed-bars.ts
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % npm run dev 

> tradecanvas-starter-crypto@0.0.0 dev
> vite


  VITE v8.3.8  ready in 119 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % cd /Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-ict-toolbar
{
echo "=== BRANCH / COMMITS ==="; git branch --show-current; git --no-pager log --oneline | head -12
echo "=== STATUS ==="; git status --short
echo "=== UNCOMMITTED CHANGES ==="; git --no-pager diff --stat
echo "=== FILES ==="; find src tests -type f -not -name "*.png" | sort; wc -l $(find src tests -name "*.ts" -type f) | tail -1
echo "=== VERSION ==="; grep -n "tradecanvas/chart" package.json
echo "=== TESTS ==="; npm test 2>&1 | grep -E "✔|✖|ℹ (tests|pass|fail)"
echo "=== TYPECHECK ==="; npm run typecheck 2>&1 | tail -15
echo "=== BUILD ==="; npm run build 2>&1 | tail -5
echo "=== MAIN.TS ==="; cat src/main.ts
} 2>&1 | tee /tmp/ict-report.txt
=== BRANCH / COMMITS ===
ict-toolbar-dropdown
6240839 Expire stale ICT 3 retests
7d80d68 Wait for ICT 3 confirmation candle close
bdeaa5c Raise retest and trigger labels above candles
1225c15 Match demand zone to reference script blue
6e79808 Remove supply and demand zone name tags
6ee2987 Unify ICT 3 overlays into one layer
a8a9f34 Switch market data adapter to Coinbase
c9d8137 Enable ICT 3 annotations by default
369825b Group overlay controls under ICT 3
c042b7f Restore ICT layer choices in toolbar dropdown
7f3722c Make ICT session and overlay controls configurable
cac8f0b Add reference-style order block overlay controls
=== STATUS ===
?? "src/ict3/Screenshot 2026-11-28 at 8.33.55\342\200\257AM.png"
=== UNCOMMITTED CHANGES ===
=== FILES ===
src/.DS_Store
src/ict3/.DS_Store
src/ict3/closed-bars.ts
src/ict3/label-layout.ts
src/ict3/reference-order-blocks-overlay.ts
src/ict3/reference-order-blocks.ts
src/ict3/session.ts
src/ict3/supply-demand-overlay.ts
src/ict3/supply-demand.ts
src/ict3/toolbar-settings.ts
src/main.ts
src/style.css
tests/ict3/reference-order-blocks.test.ts
tests/ict3/supply-demand.test.ts
    2060 total
=== VERSION ===
14:    "@tradecanvas/chart": "^2.11.1"
=== TESTS ===
✔ uses reference-style defaults for internal/swing lengths and order-block display (0.718833ms)
✔ creates a bullish internal OB from a confirmed close break without an ICT 3 displacement gate (0.673791ms)
✔ does not create an OB from a wick above the swing high without a closing break (0.111375ms)
✔ supports the reference-style swing structure independently of internal structure (0.079875ms)
✔ applies the configured high/low or close mitigation rule (0.120083ms)
✔ keeps returned order blocks within the configured three-day window (0.059834ms)
✔ creates a demand zone from the final opposing candle after a confirmed swing break (1.113542ms)
✔ does not create a zone on a wick through the swing high without a closing break (0.085208ms)
✔ mirrors the swing-break zone rule for supply (0.117958ms)
✔ labels the first confirmed swing break BOS and an opposite-direction break CHoCH (0.838083ms)
✔ labels a close-through as structure even when displacement is too weak to form a zone (0.081583ms)
✔ searches the full pivot-to-break leg and avoids selecting an extreme-range candle when a normal opposing candle exists (0.073042ms)
✔ requires a retest, then an in-zone close-out trigger, then the immediate next-candle confirmation (0.076209ms)
✔ does not confirm on a forming candle that temporarily crosses the trigger but closes back below it (0.099167ms)
✔ expires a retest after three completed candles without a trigger (0.074084ms)
✔ expires a pending demand retest on an opposite structure break before the zone far edge is breached (0.116584ms)
✔ expires a pending supply retest on a bullish structure break before the zone far edge is breached (0.095083ms)
✔ accepts a qualifying long lower wick as a demand trigger (0.068708ms)
✔ accepts an in-zone bullish engulfing trigger after the demand retest (0.061791ms)
✔ accepts a three-candle morning-star-style reversal in a retested demand zone (0.073833ms)
✔ accepts a qualifying long upper wick as a supply trigger (0.052542ms)
✔ mitigates a demand box when a later wick crosses its far edge, even if the candle closes back inside (0.061458ms)
✔ limits returned zones to ICT 3 own three-day lookback window (0.116042ms)
✔ uses the London 07:00–16:00 session and follows daylight-saving time (0.130042ms)
✔ supports a configurable London session with an inclusive start and exclusive end (0.144542ms)
✔ stacks overlapping chart tags vertically while leaving separated tags in place (0.106834ms)
✔ stacks candle marker labels upward when they must remain above the candle (0.04375ms)
ℹ tests 27
ℹ pass 27
ℹ fail 0
=== TYPECHECK ===

> tradecanvas-starter-crypto@0.0.0 typecheck
> tsc

=== BUILD ===
dist/assets/dist-BlMn2D3C.js                                 54.75 kB │ gzip:  20.17 kB
dist/assets/indicator.worker-R8CZwJjK-Bjyp0TAD.js           141.35 kB │ gzip:  36.25 kB
dist/assets/index-2722ityt.js                             1,523.69 kB │ gzip: 407.41 kB

✓ built in 243ms
=== MAIN.TS ===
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
const ict3SupplyDemandOverlay = createSupplyDemandOverlay({ lookbackDays: 3 }, londonSessionWindow);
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
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % rrrrrrorrrrrrobynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % npm run dev 

> tradecanvas-starter-crypto@0.0.0 dev
> vite


  VITE v8.3.8  ready in 153 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % cat src/ict3/supply-demand-overlay.ts
echo "=================== LOGIC ==================="
cat src/ict3/supply-demand.ts
import { overlayScale, type OverlayPlugin } from '@tradecanvas/chart';
import {
  analyzeSupplyDemandWithStructure,
  type Candle,
  type StructureBreak,
  type StructureDirection,
  type SupplyDemandOptions,
  type SupplyDemandZone,
  type ZonePhase,
} from './supply-demand.ts';
import { placeLabelTop, type LabelBox } from './label-layout.ts';
import {
  DEFAULT_LONDON_SESSION,
  isWithinLondonSession,
  type LondonSessionWindow,
} from './session.ts';

const FONT = '600 10px system-ui, -apple-system, "Segoe UI", sans-serif';
const RIGHT_EXTEND_BARS = 3;
// Keep the zones faded and borderless; Demand matches Script 1's internal
// bullish OB blue (#3179f5 at 20% opacity).
const SUPPLY = { fill: 'rgba(16, 185, 129, 0.12)', text: '#a7f3d0' };
const DEMAND = { fill: 'rgba(49, 121, 245, 0.2)', text: '#b5d0ff' };
const STRUCTURE_COLORS: Record<StructureDirection, { line: string; text: string }> = {
  bullish: { line: 'rgba(52, 211, 153, 0.62)', text: '#a7f3d0' },
  bearish: { line: 'rgba(248, 113, 113, 0.62)', text: '#fecaca' },
};
const MAX_VISIBLE_STRUCTURE_BREAKS = 5;
const STRUCTURE_LABEL_GAP = 6;
const ACTIVE_PHASES: Record<ZonePhase, string> = {
  'awaiting-retest': 'WAITING RETEST',
  'awaiting-trigger': 'WAITING TRIGGER',
  'awaiting-candidate': 'WAITING CONFIRMATION',
  'trade-candidate': 'TRADE CANDIDATE',
  invalidated: 'INVALIDATED',
  expired: 'EXPIRED',
};

function drawTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  placedLabels: LabelBox[],
  aboveOnly = false,
): void {
  const paddingX = 5;
  const width = Math.ceil(ctx.measureText(text).width + paddingX * 2);
  const height = 16;
  const left = Math.max(2, Math.min(x, ctx.canvas.width - width - 2));
  const top = placeLabelTop(left, y - 8, width, height, ctx.canvas.height, placedLabels, 3, aboveOnly);
  placedLabels.push({ left, top, width, height });
  ctx.fillStyle = 'rgba(8, 12, 18, 0.9)';
  ctx.fillRect(left, top, width, height);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + paddingX, top + height / 2);
}

function phaseAnchor(zone: SupplyDemandZone): number {
  return zone.candidateIndex ?? zone.triggerIndex ?? zone.retestIndex ?? zone.breakIndex;
}

function drawStructureBreak(
  ctx: CanvasRenderingContext2D,
  event: StructureBreak,
  scale: ReturnType<typeof overlayScale>,
  visibleFrom: number,
  placedLabels: LabelBox[],
): void {
  const colors = STRUCTURE_COLORS[event.direction];
  const startX = scale.indexToX(Math.max(event.pivotIndex, visibleFrom));
  const endX = scale.indexToX(event.index);
  if (endX <= startX) return;
  const y = scale.priceToY(event.price);
  ctx.save();
  ctx.strokeStyle = colors.line;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(startX, y);
  ctx.lineTo(endX, y);
  ctx.stroke();
  ctx.restore();
  const labelWidth = Math.ceil(ctx.measureText(event.label).width + 10);
  const labelX = (startX + endX - labelWidth) / 2;
  drawTag(ctx, event.label, labelX, y - 8 - STRUCTURE_LABEL_GAP, colors.text, placedLabels);
}

function drawZoneStepMarkers(
  ctx: CanvasRenderingContext2D,
  zone: SupplyDemandZone,
  scale: ReturnType<typeof overlayScale>,
  data: readonly Candle[],
  color: string,
  placedLabels: LabelBox[],
): void {
  const steps = [
    { index: zone.retestIndex, label: 'RETEST' },
    { index: zone.triggerIndex, label: 'TRIGGER' },
    { index: zone.candidateIndex, label: 'TRADE CANDIDATE' },
  ];
  for (let stepIndex = 0; stepIndex < steps.length; stepIndex += 1) {
    const step = steps[stepIndex];
    if (step.index === undefined || step.index < scale.visible.from || step.index > scale.visible.to) continue;
    const candle = data[step.index];
    if (!candle || !isWithinLondonSession(candle.time)) continue;
    const isRetest = step.label === 'RETEST';
    const isTrigger = step.label === 'TRIGGER';
    const faded = zone.phase === 'invalidated' || zone.phase === 'expired';
    const edgePrice = zone.side === 'supply' ? candle.high : candle.low;
    const edgeY = scale.priceToY(edgePrice);
    const x = scale.indexToX(step.index);
    const pointY = isTrigger ? scale.priceToY(candle.close) : edgeY;
    const emphasizedMarker = isRetest || isTrigger;
    ctx.save();
    if (faded) ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.arc(x, pointY, emphasizedMarker ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
    if (emphasizedMarker) {
      ctx.strokeStyle = 'rgba(8, 12, 18, 0.95)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    const labelWidth = Math.ceil(ctx.measureText(step.label).width + 10);
    const labelX = Math.max(2, x - labelWidth / 2);
    const labelY = scale.priceToY(candle.high) - 18;
    ctx.save();
    if (faded) ctx.globalAlpha = 0.35;
    drawTag(ctx, step.label, labelX, labelY, color, placedLabels, true);
    ctx.restore();
  }
}

function selectVisibleZones(zones: readonly SupplyDemandZone[]): SupplyDemandZone[] {
  const selected: SupplyDemandZone[] = [];
  for (const zone of [...zones].reverse()) {
    const range = zone.high - zone.low;
    const duplicates = selected.some((kept) => {
      if (kept.side !== zone.side) return false;
      const overlap = Math.max(0, Math.min(zone.high, kept.high) - Math.max(zone.low, kept.low));
      const smallerRange = Math.min(range, kept.high - kept.low);
      return smallerRange > 0 && overlap / smallerRange >= 0.7;
    });
    if (!duplicates) selected.push(zone);
    if (selected.length === 5) break;
  }
  return selected.sort((a, b) => a.startIndex - b.startIndex);
}

function drawZone(
  ctx: CanvasRenderingContext2D,
  zone: SupplyDemandZone,
  scale: ReturnType<typeof overlayScale>,
  data: readonly Candle[],
  showStatus: boolean,
  placedLabels: LabelBox[],
): void {
  const colors = zone.side === 'demand' ? DEMAND : SUPPLY;
  const visibleFrom = Math.max(0, Math.floor(scale.visible.from));
  const visibleTo = Math.min(data.length - 1, Math.ceil(scale.visible.to));
  if (zone.startIndex > visibleTo) return;

  const terminalIndex = zone.candidateIndex ?? zone.invalidatedIndex ?? zone.expiredIndex;
  const startX = scale.indexToX(Math.max(zone.startIndex, visibleFrom));
  const endIndex = Math.min(terminalIndex ?? visibleTo, visibleTo);
  const endX = scale.indexToX(endIndex) + scale.barWidth / 2 + scale.barWidth * RIGHT_EXTEND_BARS;
  if (endX <= startX) return;

  const upperY = scale.priceToY(zone.high);
  const lowerY = scale.priceToY(zone.low);
  const top = Math.min(upperY, lowerY);
  const height = Math.max(2, Math.abs(lowerY - upperY));
  ctx.fillStyle = colors.fill;
  ctx.fillRect(startX, top, endX - startX, height);

  drawZoneStepMarkers(ctx, zone, scale, data, colors.text, placedLabels);
  if (!showStatus || zone.phase === 'invalidated' || zone.phase === 'expired' ||
      zone.phase === 'trade-candidate') return;
  const anchorIndex = Math.min(phaseAnchor(zone), visibleTo);
  const anchorX = scale.indexToX(anchorIndex);
  const anchorY = top - 10;
  drawTag(ctx, ACTIVE_PHASES[zone.phase], anchorX + 5, anchorY, colors.text, placedLabels);
}

export function createSupplyDemandOverlay(
  layerOptions: Partial<SupplyDemandOptions> = {},
  sessionWindow: LondonSessionWindow = DEFAULT_LONDON_SESSION,
): OverlayPlugin {
  return {
    descriptor: {
      id: 'ict-3-supply-demand',
      name: 'ICT 3 Supply and Demand',
      layer: 'overlay',
    },
    enabled: false,
    render(ctx, context) {
      if (!this.enabled || context.data.length === 0) return;
      const scale = overlayScale(context);
      if (scale.visible.to < scale.visible.from) return;

      const candles = context.data as readonly Candle[];
      const analysis = analyzeSupplyDemandWithStructure(candles, layerOptions);
      const zones = selectVisibleZones(analysis.zones.filter((zone) => {
        const breakCandle = candles[zone.breakIndex];
        return breakCandle !== undefined && isWithinLondonSession(breakCandle.time, sessionWindow);
      }));
      const visibleFrom = Math.max(0, Math.floor(scale.visible.from));
      const visibleTo = Math.min(candles.length - 1, Math.ceil(scale.visible.to));
      const structureBreaks = analysis.structureBreaks
        .filter((event) => event.index >= visibleFrom && event.index <= visibleTo)
        .filter((event) => isWithinLondonSession(candles[event.index]?.time ?? Number.NaN, sessionWindow))
        .slice(-MAX_VISIBLE_STRUCTURE_BREAKS);
      const latestBySide = new Map<SupplyDemandZone['side'], SupplyDemandZone>();
      for (const zone of zones) {
        if (zone.phase !== 'invalidated' && zone.phase !== 'expired') latestBySide.set(zone.side, zone);
      }

      ctx.save();
      ctx.font = FONT;
      ctx.textBaseline = 'middle';
      const placedLabels: LabelBox[] = [];
      for (const event of structureBreaks) {
        drawStructureBreak(ctx, event, scale, visibleFrom, placedLabels);
      }
      for (const zone of zones) {
        drawZone(ctx, zone, scale, candles, latestBySide.get(zone.side) === zone, placedLabels);
      }
      ctx.restore();
    },
  };
}
=================== LOGIC ===================
export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type ZoneSide = 'demand' | 'supply';
export type StructureDirection = 'bullish' | 'bearish';
export type StructureBreakLabel = 'BOS' | 'CHoCH';
export type ZonePhase =
  | 'awaiting-retest'
  | 'awaiting-trigger'
  | 'awaiting-candidate'
  | 'trade-candidate'
  | 'invalidated'
  | 'expired';

export interface StructureBreak {
  index: number;
  pivotIndex: number;
  price: number;
  direction: StructureDirection;
  label: StructureBreakLabel;
}

export interface SupplyDemandZone {
  id: string;
  side: ZoneSide;
  /** Full high/low range of the final opposite-direction candle before displacement. */
  low: number;
  high: number;
  startIndex: number;
  breakIndex: number;
  retestIndex?: number;
  triggerIndex?: number;
  candidateIndex?: number;
  invalidatedIndex?: number;
  expiredIndex?: number;
  expiredReason?: 'trigger-timeout' | 'opposite-structure-break';
  phase: ZonePhase;
}

export interface SupplyDemandAnalysis {
  zones: SupplyDemandZone[];
  structureBreaks: StructureBreak[];
}

export interface SupplyDemandOptions {
  /** ICT 3's visibility window is independent from every other layer. */
  lookbackDays: number;
  /** Internal pivot strength: 2 means two completed candles on each side. */
  swingStrength: number;
  atrPeriod: number;
  displacementAtrMultiple: number;
  /** Volatility reference used to avoid letting a single extreme candle dominate a zone. */
  outlierAtrPeriod: number;
  outlierRangeAtrMultiple: number;
}

export const DEFAULT_SUPPLY_DEMAND_OPTIONS: Readonly<SupplyDemandOptions> = {
  lookbackDays: 3,
  swingStrength: 2,
  atrPeriod: 14,
  displacementAtrMultiple: 1,
  outlierAtrPeriod: 200,
  outlierRangeAtrMultiple: 2,
};

const MAX_BARS_TO_WAIT_FOR_TRIGGER = 3;

function trueRange(candle: Candle, previousClose?: number): number {
  if (previousClose === undefined) return candle.high - candle.low;
  return Math.max(
    candle.high - candle.low,
    Math.abs(candle.high - previousClose),
    Math.abs(candle.low - previousClose),
  );
}

function averageTrueRange(bars: readonly Candle[], index: number, period: number): number {
  const first = Math.max(0, index - period + 1);
  let total = 0;
  let count = 0;
  for (let i = first; i <= index; i += 1) {
    total += trueRange(bars[i], i > 0 ? bars[i - 1].close : undefined);
    count += 1;
  }
  return count > 0 ? total / count : 0;
}

function isExtremeRangeCandle(
  bars: readonly Candle[],
  index: number,
  atrPeriod: number,
  multiple: number,
): boolean {
  const atr = averageTrueRange(bars, index, atrPeriod);
  return atr > 0 && trueRange(bars[index], index > 0 ? bars[index - 1].close : undefined) >= atr * multiple;
}

function isSwingHigh(bars: readonly Candle[], index: number, strength: number): boolean {
  const pivot = bars[index];
  if (!pivot) return false;
  for (let offset = 1; offset <= strength; offset += 1) {
    if (bars[index - offset].high >= pivot.high || bars[index + offset].high > pivot.high) return false;
  }
  return true;
}

function isSwingLow(bars: readonly Candle[], index: number, strength: number): boolean {
  const pivot = bars[index];
  if (!pivot) return false;
  for (let offset = 1; offset <= strength; offset += 1) {
    if (bars[index - offset].low <= pivot.low || bars[index + offset].low < pivot.low) return false;
  }
  return true;
}

function overlapsZone(candle: Candle, zone: SupplyDemandZone): boolean {
  return candle.high >= zone.low && candle.low <= zone.high;
}

function isEngulfing(candle: Candle, previous: Candle, side: ZoneSide): boolean {
  if (side === 'demand') {
    return candle.close > candle.open && previous.close < previous.open &&
      candle.open <= previous.close && candle.close >= previous.open;
  }
  return candle.close < candle.open && previous.close > previous.open &&
    candle.open >= previous.close && candle.close <= previous.open;
}

function isThreeCandleReversal(bars: readonly Candle[], index: number, side: ZoneSide): boolean {
  if (index < 2) return false;
  const first = bars[index - 2];
  const middle = bars[index - 1];
  const last = bars[index];
  const firstBody = Math.abs(first.close - first.open);
  const firstRange = Math.max(first.high - first.low, Number.EPSILON);
  const middleBody = Math.abs(middle.close - middle.open);
  const middleIsSmall = middleBody <= firstBody * 0.5;
  if (!middleIsSmall || firstBody < firstRange * 0.45) return false;

  if (side === 'demand') {
    const midpointOfFirstBody = (first.open + first.close) / 2;
    return first.close < first.open && last.close > last.open && last.close > midpointOfFirstBody;
  }
  const midpointOfFirstBody = (first.open + first.close) / 2;
  return first.close > first.open && last.close < last.open && last.close < midpointOfFirstBody;
}

function isRejectionTrigger(
  candle: Candle,
  zone: SupplyDemandZone,
  bars: readonly Candle[],
  index: number,
): boolean {
  const body = Math.abs(candle.close - candle.open);
  const range = Math.max(candle.high - candle.low, Number.EPSILON);
  const bodyFloor = Math.max(body, range * 0.05);
  const upperWick = candle.high - Math.max(candle.open, candle.close);
  const lowerWick = Math.min(candle.open, candle.close) - candle.low;
  const midpoint = (candle.high + candle.low) / 2;
  const patternTrigger = index > 0 && isEngulfing(candle, bars[index - 1], zone.side) ||
    isThreeCandleReversal(bars, index, zone.side);

  if (zone.side === 'demand') {
    const closesBackOut = candle.close > zone.high;
    const rejectsWithLongLowerWick = lowerWick >= 2 * bodyFloor && candle.close > midpoint;
    return closesBackOut || rejectsWithLongLowerWick || patternTrigger;
  }

  const closesBackOut = candle.close < zone.low;
  const rejectsWithLongUpperWick = upperWick >= 2 * bodyFloor && candle.close < midpoint;
  return closesBackOut || rejectsWithLongUpperWick || patternTrigger;
}

function findOpposingCandle(
  bars: readonly Candle[],
  breakIndex: number,
  pivotIndex: number,
  side: ZoneSide,
  outlierAtrPeriod: number,
  outlierRangeAtrMultiple: number,
): number | undefined {
  let extremeFallback: number | undefined;
  for (let index = breakIndex - 1; index > pivotIndex; index -= 1) {
    const candle = bars[index];
    const isOpposing = side === 'demand'
      ? candle.close < candle.open
      : candle.close > candle.open;
    if (!isOpposing || candle.high <= candle.low) continue;
    if (isExtremeRangeCandle(bars, index, outlierAtrPeriod, outlierRangeAtrMultiple)) {
      extremeFallback ??= index;
      continue;
    }
    return index;
  }
  return extremeFallback;
}

/**
 * Analyze one ICT 3 Supply-and-Demand layer. This calculation is pure: it does
 * not read or mutate Base, ICT 6, saved drawings, or any other layer's state.
 * The output is educational chart context only, never an order or instruction.
 */
export function analyzeSupplyDemandWithStructure(
  bars: readonly Candle[],
  partialOptions: Partial<SupplyDemandOptions> = {},
): SupplyDemandAnalysis {
  const options = { ...DEFAULT_SUPPLY_DEMAND_OPTIONS, ...partialOptions };
  if (bars.length < options.swingStrength * 2 + 3) return { zones: [], structureBreaks: [] };

  const zones: SupplyDemandZone[] = [];
  const structureBreaks: StructureBreak[] = [];
  let lastSwingHigh: { index: number; price: number } | undefined;
  let lastSwingLow: { index: number; price: number } | undefined;
  let trendDirection: StructureDirection | undefined;
  const brokenHighs = new Set<number>();
  const brokenLows = new Set<number>();
  const zonedHighs = new Set<number>();
  const zonedLows = new Set<number>();

  for (let index = 0; index < bars.length; index += 1) {
    const confirmedIndex = index - options.swingStrength;
    if (confirmedIndex >= options.swingStrength &&
        confirmedIndex + options.swingStrength < bars.length) {
      if (isSwingHigh(bars, confirmedIndex, options.swingStrength)) {
        lastSwingHigh = { index: confirmedIndex, price: bars[confirmedIndex].high };
      }
      if (isSwingLow(bars, confirmedIndex, options.swingStrength)) {
        lastSwingLow = { index: confirmedIndex, price: bars[confirmedIndex].low };
      }
    }

    const candle = bars[index];
    const breaksSwingHigh = lastSwingHigh !== undefined &&
      candle.close > lastSwingHigh.price && !brokenHighs.has(lastSwingHigh.index);
    const breaksSwingLow = lastSwingLow !== undefined &&
      candle.close < lastSwingLow.price && !brokenLows.has(lastSwingLow.index);
    for (const zone of zones) {
      if (zone.phase === 'trade-candidate' || zone.phase === 'invalidated' ||
          zone.phase === 'expired' || index <= zone.breakIndex) continue;

      const invalidated = zone.side === 'demand'
        ? candle.low < zone.low
        : candle.high > zone.high;
      if (invalidated) {
        zone.phase = 'invalidated';
        zone.invalidatedIndex = index;
        continue;
      }

      const oppositeStructureBreak = zone.side === 'demand' ? breaksSwingLow : breaksSwingHigh;
      if (oppositeStructureBreak) {
        zone.phase = 'expired';
        zone.expiredIndex = index;
        zone.expiredReason = 'opposite-structure-break';
        continue;
      }

      if (zone.phase === 'awaiting-retest' && overlapsZone(candle, zone)) {
        zone.phase = 'awaiting-trigger';
        zone.retestIndex = index;
        continue;
      }

      if (zone.phase === 'awaiting-trigger' &&
          zone.retestIndex !== undefined && index > zone.retestIndex &&
          overlapsZone(candle, zone) && isRejectionTrigger(candle, zone, bars, index)) {
        zone.phase = 'awaiting-candidate';
        zone.triggerIndex = index;
        continue;
      }

      if (zone.phase === 'awaiting-candidate' && zone.triggerIndex !== undefined &&
          index === zone.triggerIndex + 1) {
        const trigger = bars[zone.triggerIndex];
        const confirmed = zone.side === 'demand'
          ? candle.close > trigger.high
          : candle.close < trigger.low;
        if (confirmed) {
          zone.phase = 'trade-candidate';
          zone.candidateIndex = index;
        } else {
          zone.phase = 'awaiting-trigger';
        }
      }

      if (zone.phase === 'awaiting-trigger' && zone.retestIndex !== undefined &&
          index - zone.retestIndex >= MAX_BARS_TO_WAIT_FOR_TRIGGER) {
        zone.phase = 'expired';
        zone.expiredIndex = index;
        zone.expiredReason = 'trigger-timeout';
      }
    }

    const atr = averageTrueRange(bars, index, options.atrPeriod);
    const body = Math.abs(candle.close - candle.open);
    const displacement = atr > 0 && body >= atr * options.displacementAtrMultiple;

    if (breaksSwingHigh && lastSwingHigh) {
      brokenHighs.add(lastSwingHigh.index);
      const direction: StructureDirection = 'bullish';
      structureBreaks.push({
        index,
        pivotIndex: lastSwingHigh.index,
        price: lastSwingHigh.price,
        direction,
        label: trendDirection === undefined || trendDirection === direction ? 'BOS' : 'CHoCH',
      });
      trendDirection = direction;
    }

    if (displacement && candle.close > candle.open && lastSwingHigh &&
        candle.close > lastSwingHigh.price && !zonedHighs.has(lastSwingHigh.index)) {
      zonedHighs.add(lastSwingHigh.index);
      const zoneIndex = findOpposingCandle(
        bars, index, lastSwingHigh.index, 'demand',
        options.outlierAtrPeriod, options.outlierRangeAtrMultiple,
      );
      if (zoneIndex !== undefined) {
        const source = bars[zoneIndex];
        zones.push({
          id: `demand-${source.time}-${candle.time}`,
          side: 'demand',
          low: source.low,
          high: source.high,
          startIndex: zoneIndex,
          breakIndex: index,
          phase: 'awaiting-retest',
        });
      }
    }

    if (breaksSwingLow && lastSwingLow) {
      brokenLows.add(lastSwingLow.index);
      const direction: StructureDirection = 'bearish';
      structureBreaks.push({
        index,
        pivotIndex: lastSwingLow.index,
        price: lastSwingLow.price,
        direction,
        label: trendDirection === undefined || trendDirection === direction ? 'BOS' : 'CHoCH',
      });
      trendDirection = direction;
    }

    if (displacement && candle.close < candle.open && lastSwingLow &&
        candle.close < lastSwingLow.price && !zonedLows.has(lastSwingLow.index)) {
      zonedLows.add(lastSwingLow.index);
      const zoneIndex = findOpposingCandle(
        bars, index, lastSwingLow.index, 'supply',
        options.outlierAtrPeriod, options.outlierRangeAtrMultiple,
      );
      if (zoneIndex !== undefined) {
        const source = bars[zoneIndex];
        zones.push({
          id: `supply-${source.time}-${candle.time}`,
          side: 'supply',
          low: source.low,
          high: source.high,
          startIndex: zoneIndex,
          breakIndex: index,
          phase: 'awaiting-retest',
        });
      }
    }
  }

  const latestTime = bars.at(-1)?.time ?? 0;
  const cutoff = latestTime - options.lookbackDays * 24 * 60 * 60 * 1000;
  return {
    zones: zones.filter((zone) => bars[zone.startIndex].time >= cutoff),
    structureBreaks: structureBreaks.filter((event) => bars[event.index].time >= cutoff),
  };
}

export function analyzeSupplyDemand(
  bars: readonly Candle[],
  partialOptions: Partial<SupplyDemandOptions> = {},
): SupplyDemandZone[] {
  return analyzeSupplyDemandWithStructure(bars, partialOptions).zones;
}
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % >....       
("  color: string,\n  placedLabels: LabelBox[],\n): void {\n  const steps = [",
 "  color: string,\n  placedLabels: LabelBox[],\n  sessionWindow: LondonSessionWindow,\n): void {\n  const steps = ["),
("if (!candle || !isWithinLondonSession(candle.time)) continue;",
 "if (!candle || !isWithinLondonSession(candle.time, sessionWindow)) continue;"),
("  showStatus: boolean,\n  placedLabels: LabelBox[],\n): void {",
 "  showStatus: boolean,\n  placedLabels: LabelBox[],\n  sessionWindow: LondonSessionWindow,\n): void {"),
("drawZoneStepMarkers(ctx, zone, scale, data, colors.text, placedLabels);",
 "drawZoneStepMarkers(ctx, zone, scale, data, colors.text, placedLabels, sessionWindow);"),
("drawZone(ctx, zone, scale, candles, latestBySide.get(zone.side) === zone, placedLabels);",
 "drawZone(ctx, zone, scale, candles, latestBySide.get(zone.side) === zone, placedLabels, sessionWindow);"),
]
for old, new in edits:
    if s.count(old) != 1:
        sys.exit("STOP, nothing written. Expected one match for:\n" + old)
    s = s.replace(old, new)
open(path, "w").write(s)
print("All 6 edits applied.")
EOF
git --no-pager diff --stat
npm test 2>&1 | grep -E "ℹ (tests|pass|fail)"
npm run typecheck
All 6 edits applied.
 src/ict3/supply-demand-overlay.ts | 10 ++++++----
 1 file changed, 6 insertions(+), 4 deletions(-)
ℹ tests 27
ℹ pass 27
ℹ fail 0

> tradecanvas-starter-crypto@0.0.0 typecheck
> tsc

robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % npm run dev

> tradecanvas-starter-crypto@0.0.0 dev
> vite


  VITE v8.3.8  ready in 152 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % >....       
        const dim = !eventCandle || !isWithinLondonSession(eventCandle.time, sessionWindow);
        drawStructureBreak(ctx, event, scale, visibleFrom, placedLabels, dim);
      }
      for (const zone of zones) {
        drawZone(
          ctx, zone, scale, candles,
          latestBySide.get(zone.side) === zone,
          placedLabels, sessionWindow, !zoneInSession(zone),
        );
      }
      ctx.restore();
    },
  };
}
EOF
python3 - <<'EOF'
p = "src/main.ts"
s = open(p).read()
if "lookbackDays: 3 }" in s:
    s = s.replace("lookbackDays: 3 }", "lookbackDays: 7 }")
    open(p, "w").write(s)
    print("main.ts: lookback set to 7 days")
else:
    print("main.ts: lookback already changed, nothing to do")
EOF
git --no-pager diff --stat
npm test 2>&1 | grep -E "ℹ (tests|pass|fail)"
npm run typecheck
main.ts: lookback set to 7 days
 src/ict3/supply-demand-overlay.ts | 65 ++++++++++++++++++++++--------
 src/main.ts                       |  2 +-
 2 files changed, 49 insertions(+), 18 deletions(-)
ℹ tests 27
ℹ pass 27
ℹ fail 0

> tradecanvas-starter-crypto@0.0.0 typecheck
> tsc

robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % git add src/ict3/supply-demand-overlay.ts src/main.ts
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % git commit -m "feat(ict3): dim setups outside the 07:00-16:00 session instead of hiding them"
[ict-toolbar-dropdown 4958d25] feat(ict3): dim setups outside the 07:00-16:00 session instead of hiding them
 2 files changed, 49 insertions(+), 18 deletions(-)
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % git push
Enumerating objects: 11, done.
Counting objects: 100% (11/11), done.
Delta compression using up to 10 threads
Compressing objects: 100% (6/6), done.
Writing objects: 100% (6/6), 1.34 KiB | 1.34 MiB/s, done.
Total 6 (delta 4), reused 0 (delta 0), pack-reused 0 (from 0)
remote: Resolving deltas: 100% (4/4), completed with 4 local objects.
To https://github.com/YoRobynYo/myCanvasChart.git
   6240839..4958d25  ict-toolbar-dropdown -> ict-toolbar-dropdown
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % pwd
/Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-ict-toolbar
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % cd ..
robynmai@robynmais-MacBook-Pro myCanvasChart-backup % cd ..
robynmai@robynmais-MacBook-Pro Live-Builds % cd myCanvasChart-backup 
robynmai@robynmais-MacBook-Pro myCanvasChart-backup % ls
myCanvasChart-ict-toolbar	tradecanvas-main		tradecanvas-main.zip
robynmai@robynmais-MacBook-Pro myCanvasChart-backup % cd myCanvasChart-ict-toolbar
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % ls
dist			node_modules		script-1.txt		vite.config.ts
docs			package-lock.json	src
index.html		package.json		tests
LICENSE			README.md		tsconfig.json
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % cd /Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-ict-toolbar
git --no-pager log --oneline | head -3
git status -sb
4958d25 feat(ict3): dim setups outside the 07:00-16:00 session instead of hiding them
6240839 Expire stale ICT 3 retests
7d80d68 Wait for ICT 3 confirmation candle close
## ict-toolbar-dropdown...origin/ict-toolbar-dropdown
?? "src/ict3/Screenshot 2026-11-28 at 8.33.55\342\200\257AM.png"
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % npm run dev

> tradecanvas-starter-crypto@0.0.0 dev
> vite


  VITE v8.3.8  ready in 158 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % npm run dev 

> tradecanvas-starter-crypto@0.0.0 dev
> vite


  VITE v8.3.8  ready in 158 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
^C
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % ls
dist			README.md
docs			script-1.txt
index.html		src
LICENSE			tests
node_modules		tsconfig.json
package-lock.json	vite.config.ts
package.json
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % cd ..
robynmai@robynmais-MacBook-Pro myCanvasChart-backup % pwd
/Users/robynmai/Live-Builds/myCanvasChart-backup
robynmai@robynmais-MacBook-Pro myCanvasChart-backup % ls
myCanvasChart-ict-toolbar
tradecanvas-main
tradecanvas-main.zip
robynmai@robynmais-MacBook-Pro myCanvasChart-backup % cd ..
robynmai@robynmais-MacBook-Pro Live-Builds % cd /Users/robynmai/Live-Builds/myCanvasChart-backup
robynmai@robynmais-MacBook-Pro myCanvasChart-backup % cd /Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-ict-toolbar
pwd
git remote -v
git branch
git status --short
git log --oneline -5
/Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-ict-toolbar
origin	https://github.com/YoRobynYo/myCanvasChart.git (fetch)
origin	https://github.com/YoRobynYo/myCanvasChart.git (push)
* ict-toolbar-dropdown
?? "src/ict3/Screenshot 2026-11-28 at 8.33.55\342\200\257AM.png"
4958d25 (HEAD -> ict-toolbar-dropdown, origin/ict-toolbar-dropdown) feat(ict3): dim setups outside the 07:00-16:00 session instead of hiding them
6240839 Expire stale ICT 3 retests
7d80d68 Wait for ICT 3 confirmation candle close
bdeaa5c Raise retest and trigger labels above candles
1225c15 Match demand zone to reference script blue
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % ls src/ict3 tests
wc -l src/ict3/*.ts
grep -n -iE "trigger|retest|confirm|expire|MAX_BARS" src/ict3/supply-demand.ts | head -80
git show 6240839 | head -120
src/ict3:
closed-bars.ts
label-layout.ts
reference-order-blocks-overlay.ts
reference-order-blocks.ts
Screenshot 2026-11-28 at 8.33.55 AM.png
session.ts
supply-demand-overlay.ts
supply-demand.ts
toolbar-settings.ts

tests:
ict3
      23 src/ict3/closed-bars.ts
      44 src/ict3/label-layout.ts
     108 src/ict3/reference-order-blocks-overlay.ts
     265 src/ict3/reference-order-blocks.ts
      63 src/ict3/session.ts
     268 src/ict3/supply-demand-overlay.ts
     385 src/ict3/supply-demand.ts
     249 src/ict3/toolbar-settings.ts
    1405 total
13:  | 'awaiting-retest'
14:  | 'awaiting-trigger'
18:  | 'expired';
36:  retestIndex?: number;
37:  triggerIndex?: number;
40:  expiredIndex?: number;
41:  expiredReason?: 'trigger-timeout' | 'opposite-structure-break';
71:const MAX_BARS_TO_WAIT_FOR_TRIGGER = 3;
153:function isRejectionTrigger(
165:  const patternTrigger = index > 0 && isEngulfing(candle, bars[index - 1], zone.side) ||
171:    return closesBackOut || rejectsWithLongLowerWick || patternTrigger;
176:  return closesBackOut || rejectsWithLongUpperWick || patternTrigger;
226:    const confirmedIndex = index - options.swingStrength;
227:    if (confirmedIndex >= options.swingStrength &&
228:        confirmedIndex + options.swingStrength < bars.length) {
229:      if (isSwingHigh(bars, confirmedIndex, options.swingStrength)) {
230:        lastSwingHigh = { index: confirmedIndex, price: bars[confirmedIndex].high };
232:      if (isSwingLow(bars, confirmedIndex, options.swingStrength)) {
233:        lastSwingLow = { index: confirmedIndex, price: bars[confirmedIndex].low };
244:          zone.phase === 'expired' || index <= zone.breakIndex) continue;
257:        zone.phase = 'expired';
258:        zone.expiredIndex = index;
259:        zone.expiredReason = 'opposite-structure-break';
263:      if (zone.phase === 'awaiting-retest' && overlapsZone(candle, zone)) {
264:        zone.phase = 'awaiting-trigger';
265:        zone.retestIndex = index;
269:      if (zone.phase === 'awaiting-trigger' &&
270:          zone.retestIndex !== undefined && index > zone.retestIndex &&
271:          overlapsZone(candle, zone) && isRejectionTrigger(candle, zone, bars, index)) {
273:        zone.triggerIndex = index;
277:      if (zone.phase === 'awaiting-candidate' && zone.triggerIndex !== undefined &&
278:          index === zone.triggerIndex + 1) {
279:        const trigger = bars[zone.triggerIndex];
280:        const confirmed = zone.side === 'demand'
281:          ? candle.close > trigger.high
282:          : candle.close < trigger.low;
283:        if (confirmed) {
287:          zone.phase = 'awaiting-trigger';
291:      if (zone.phase === 'awaiting-trigger' && zone.retestIndex !== undefined &&
292:          index - zone.retestIndex >= MAX_BARS_TO_WAIT_FOR_TRIGGER) {
293:        zone.phase = 'expired';
294:        zone.expiredIndex = index;
295:        zone.expiredReason = 'trigger-timeout';
332:          phase: 'awaiting-retest',
366:          phase: 'awaiting-retest',
commit 6240839fc26f230f17145c8bd0f9f1810976b307
Author: YoRobynYo <214732850+YoRobynYo@users.noreply.github.com>
Date:   Sun Nov 29 08:35:25 2026 +0000

    Expire stale ICT 3 retests

diff --git a/src/ict3/supply-demand-overlay.ts b/src/ict3/supply-demand-overlay.ts
index d3e054c..3f8ae24 100644
--- a/src/ict3/supply-demand-overlay.ts
+++ b/src/ict3/supply-demand-overlay.ts
@@ -33,6 +33,7 @@ const ACTIVE_PHASES: Record<ZonePhase, string> = {
   'awaiting-candidate': 'WAITING CONFIRMATION',
   'trade-candidate': 'TRADE CANDIDATE',
   invalidated: 'INVALIDATED',
+  expired: 'EXPIRED',
 };
 
 function drawTag(
@@ -108,12 +109,14 @@ function drawZoneStepMarkers(
     if (!candle || !isWithinLondonSession(candle.time)) continue;
     const isRetest = step.label === 'RETEST';
     const isTrigger = step.label === 'TRIGGER';
+    const faded = zone.phase === 'invalidated' || zone.phase === 'expired';
     const edgePrice = zone.side === 'supply' ? candle.high : candle.low;
     const edgeY = scale.priceToY(edgePrice);
     const x = scale.indexToX(step.index);
     const pointY = isTrigger ? scale.priceToY(candle.close) : edgeY;
     const emphasizedMarker = isRetest || isTrigger;
     ctx.save();
+    if (faded) ctx.globalAlpha = 0.35;
     ctx.beginPath();
     ctx.fillStyle = color;
     ctx.arc(x, pointY, emphasizedMarker ? 4 : 3, 0, Math.PI * 2);
@@ -127,7 +130,10 @@ function drawZoneStepMarkers(
     const labelWidth = Math.ceil(ctx.measureText(step.label).width + 10);
     const labelX = Math.max(2, x - labelWidth / 2);
     const labelY = scale.priceToY(candle.high) - 18;
+    ctx.save();
+    if (faded) ctx.globalAlpha = 0.35;
     drawTag(ctx, step.label, labelX, labelY, color, placedLabels, true);
+    ctx.restore();
   }
 }
 
@@ -160,7 +166,7 @@ function drawZone(
   const visibleTo = Math.min(data.length - 1, Math.ceil(scale.visible.to));
   if (zone.startIndex > visibleTo) return;
 
-  const terminalIndex = zone.candidateIndex ?? zone.invalidatedIndex;
+  const terminalIndex = zone.candidateIndex ?? zone.invalidatedIndex ?? zone.expiredIndex;
   const startX = scale.indexToX(Math.max(zone.startIndex, visibleFrom));
   const endIndex = Math.min(terminalIndex ?? visibleTo, visibleTo);
   const endX = scale.indexToX(endIndex) + scale.barWidth / 2 + scale.barWidth * RIGHT_EXTEND_BARS;
@@ -174,7 +180,8 @@ function drawZone(
   ctx.fillRect(startX, top, endX - startX, height);
 
   drawZoneStepMarkers(ctx, zone, scale, data, colors.text, placedLabels);
-  if (!showStatus || zone.phase === 'invalidated' || zone.phase === 'trade-candidate') return;
+  if (!showStatus || zone.phase === 'invalidated' || zone.phase === 'expired' ||
+      zone.phase === 'trade-candidate') return;
   const anchorIndex = Math.min(phaseAnchor(zone), visibleTo);
   const anchorX = scale.indexToX(anchorIndex);
   const anchorY = top - 10;
@@ -211,7 +218,7 @@ export function createSupplyDemandOverlay(
         .slice(-MAX_VISIBLE_STRUCTURE_BREAKS);
       const latestBySide = new Map<SupplyDemandZone['side'], SupplyDemandZone>();
       for (const zone of zones) {
-        if (zone.phase !== 'invalidated') latestBySide.set(zone.side, zone);
+        if (zone.phase !== 'invalidated' && zone.phase !== 'expired') latestBySide.set(zone.side, zone);
       }
 
       ctx.save();
diff --git a/src/ict3/supply-demand.ts b/src/ict3/supply-demand.ts
index 2092a82..ae32109 100644
--- a/src/ict3/supply-demand.ts
+++ b/src/ict3/supply-demand.ts
@@ -14,7 +14,8 @@ export type ZonePhase =
   | 'awaiting-trigger'
   | 'awaiting-candidate'
   | 'trade-candidate'
-  | 'invalidated';
+  | 'invalidated'
+  | 'expired';
 
 export interface StructureBreak {
   index: number;
@@ -36,6 +37,8 @@ export interface SupplyDemandZone {
   triggerIndex?: number;
   candidateIndex?: number;
   invalidatedIndex?: number;
+  expiredIndex?: number;
+  expiredReason?: 'trigger-timeout' | 'opposite-structure-break';
   phase: ZonePhase;
 }
 
@@ -65,6 +68,8 @@ export const DEFAULT_SUPPLY_DEMAND_OPTIONS: Readonly<SupplyDemandOptions> = {
   outlierRangeAtrMultiple: 2,
 };
 
+const MAX_BARS_TO_WAIT_FOR_TRIGGER = 3;
+
 function trueRange(candle: Candle, previousClose?: number): number {
   if (previousClose === undefined) return candle.high - candle.low;
   return Math.max(
@@ -230,8 +235,13 @@ export function analyzeSupplyDemandWithStructure(
     }
 
     const candle = bars[index];
+    const breaksSwingHigh = lastSwingHigh !== undefined &&
+      candle.close > lastSwingHigh.price && !brokenHighs.has(lastSwingHigh.index);
+    const breaksSwingLow = lastSwingLow !== undefined &&
+      candle.close < lastSwingLow.price && !brokenLows.has(lastSwingLow.index);
     for (const zone of zones) {
-      if (zone.phase === 'trade-candidate' || zone.phase === 'invalidated' || index <= zone.breakIndex) continue;
+      if (zone.phase === 'trade-candidate' || zone.phase === 'invalidated' ||
+          zone.phase === 'expired' || index <= zone.breakIndex) continue;
 
       const invalidated = zone.side === 'demand'
         ? candle.low < zone.low
@@ -242,6 +252,14 @@ export function analyzeSupplyDemandWithStructure(
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % sed -n 236,300p src/ict3/supply-demand.ts
sed -n 140,180p src/ict3/supply-demand.ts
ls tests/ict3

    const candle = bars[index];
    const breaksSwingHigh = lastSwingHigh !== undefined &&
      candle.close > lastSwingHigh.price && !brokenHighs.has(lastSwingHigh.index);
    const breaksSwingLow = lastSwingLow !== undefined &&
      candle.close < lastSwingLow.price && !brokenLows.has(lastSwingLow.index);
    for (const zone of zones) {
      if (zone.phase === 'trade-candidate' || zone.phase === 'invalidated' ||
          zone.phase === 'expired' || index <= zone.breakIndex) continue;

      const invalidated = zone.side === 'demand'
        ? candle.low < zone.low
        : candle.high > zone.high;
      if (invalidated) {
        zone.phase = 'invalidated';
        zone.invalidatedIndex = index;
        continue;
      }

      const oppositeStructureBreak = zone.side === 'demand' ? breaksSwingLow : breaksSwingHigh;
      if (oppositeStructureBreak) {
        zone.phase = 'expired';
        zone.expiredIndex = index;
        zone.expiredReason = 'opposite-structure-break';
        continue;
      }

      if (zone.phase === 'awaiting-retest' && overlapsZone(candle, zone)) {
        zone.phase = 'awaiting-trigger';
        zone.retestIndex = index;
        continue;
      }

      if (zone.phase === 'awaiting-trigger' &&
          zone.retestIndex !== undefined && index > zone.retestIndex &&
          overlapsZone(candle, zone) && isRejectionTrigger(candle, zone, bars, index)) {
        zone.phase = 'awaiting-candidate';
        zone.triggerIndex = index;
        continue;
      }

      if (zone.phase === 'awaiting-candidate' && zone.triggerIndex !== undefined &&
          index === zone.triggerIndex + 1) {
        const trigger = bars[zone.triggerIndex];
        const confirmed = zone.side === 'demand'
          ? candle.close > trigger.high
          : candle.close < trigger.low;
        if (confirmed) {
          zone.phase = 'trade-candidate';
          zone.candidateIndex = index;
        } else {
          zone.phase = 'awaiting-trigger';
        }
      }

      if (zone.phase === 'awaiting-trigger' && zone.retestIndex !== undefined &&
          index - zone.retestIndex >= MAX_BARS_TO_WAIT_FOR_TRIGGER) {
        zone.phase = 'expired';
        zone.expiredIndex = index;
        zone.expiredReason = 'trigger-timeout';
      }
    }

    const atr = averageTrueRange(bars, index, options.atrPeriod);
    const body = Math.abs(candle.close - candle.open);
  const firstRange = Math.max(first.high - first.low, Number.EPSILON);
  const middleBody = Math.abs(middle.close - middle.open);
  const middleIsSmall = middleBody <= firstBody * 0.5;
  if (!middleIsSmall || firstBody < firstRange * 0.45) return false;

  if (side === 'demand') {
    const midpointOfFirstBody = (first.open + first.close) / 2;
    return first.close < first.open && last.close > last.open && last.close > midpointOfFirstBody;
  }
  const midpointOfFirstBody = (first.open + first.close) / 2;
  return first.close > first.open && last.close < last.open && last.close < midpointOfFirstBody;
}

function isRejectionTrigger(
  candle: Candle,
  zone: SupplyDemandZone,
  bars: readonly Candle[],
  index: number,
): boolean {
  const body = Math.abs(candle.close - candle.open);
  const range = Math.max(candle.high - candle.low, Number.EPSILON);
  const bodyFloor = Math.max(body, range * 0.05);
  const upperWick = candle.high - Math.max(candle.open, candle.close);
  const lowerWick = Math.min(candle.open, candle.close) - candle.low;
  const midpoint = (candle.high + candle.low) / 2;
  const patternTrigger = index > 0 && isEngulfing(candle, bars[index - 1], zone.side) ||
    isThreeCandleReversal(bars, index, zone.side);

  if (zone.side === 'demand') {
    const closesBackOut = candle.close > zone.high;
    const rejectsWithLongLowerWick = lowerWick >= 2 * bodyFloor && candle.close > midpoint;
    return closesBackOut || rejectsWithLongLowerWick || patternTrigger;
  }

  const closesBackOut = candle.close < zone.low;
  const rejectsWithLongUpperWick = upperWick >= 2 * bodyFloor && candle.close < midpoint;
  return closesBackOut || rejectsWithLongUpperWick || patternTrigger;
}

function findOpposingCandle(
  bars: readonly Candle[],
reference-order-blocks.test.ts	supply-demand.test.ts
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % cat src/ict3/closed-bars.ts
git show 7d80d68 --stat
grep -rn "closed-bars\|closedBars" src | head
export interface TimestampedBar {
  time: number;
}

/**
 * Return the available bars up to the last completed candle. Chart OHLC bars do
 * not carry a confirmed flag, so use the timeframe boundary; if it cannot be
 * determined (for example, a tick timeframe), treat the latest bar as forming.
 */
export function excludeFormingLastBar<T extends TimestampedBar>(
  bars: T[],
  timeframeMs: number,
  nowMs: number,
): T[] {
  const latest = bars.at(-1);
  if (!latest) return bars;

  if (!Number.isFinite(timeframeMs) || timeframeMs <= 0 || nowMs < latest.time + timeframeMs) {
    return bars.slice(0, -1);
  }

  return bars;
}
commit 7d80d68ab987dab8d99fa04f07c751b3e5d6f87c
Author: YoRobynYo <214732850+YoRobynYo@users.noreply.github.com>
Date:   Sun Nov 29 08:25:27 2026 +0000

    Wait for ICT 3 confirmation candle close

 src/ict3/closed-bars.ts           | 23 +++++++++++++++++++++++
 src/ict3/supply-demand-overlay.ts |  2 +-
 src/main.ts                       | 18 +++++++++++++++++-
 tests/ict3/supply-demand.test.ts  | 24 ++++++++++++++++++++++++
 4 files changed, 65 insertions(+), 2 deletions(-)
src/main.ts:14:import { excludeFormingLastBar } from './ict3/closed-bars.ts';
src/main.ts:143:    const closedBars = excludeFormingLastBar(
src/main.ts:148:    ict3SupplyDemandOverlay.render(ctx, { ...context, data: closedBars });
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % 

and this is the ai chat ..

The difference from your rule
You said the retest disappears when there's no trigger candle, and that a zone price never returns to isn't affected. The code ends the entire zone at step 4. After a failed retest, price couldn't try again.

The patch below changes only step 4. When 3 candles pass with no trigger, the retest and trigger markers are cleared and the zone goes back to WAITING RETEST. It stays until price goes through it, and a later return counts as a fresh retest. It only touches one block in supply-demand.ts and stops without writing if that block doesn't match exactly.

cd /Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-ict-toolbar
python3 - <<'EOF'
import sys
path = "src/ict3/supply-demand.ts"
s = open(path).read()
old = """        zone.phase = 'expired';
        zone.expiredIndex = index;
        zone.expiredReason = 'trigger-timeout';
      }"""
new = """        // No trigger candle followed the retest: cancel the retest, but keep the
        // zone until price goes through it, so it can be retested again.
        zone.phase = 'awaiting-retest';
        delete zone.retestIndex;
        delete zone.triggerIndex;
      }"""
if s.count(old) != 1:
    sys.exit("STOP, nothing written. Expected exactly one match.")
open(path, "w").write(s.replace(old, new))
print("Applied.")
EOF
git --no-pager diff --stat
npm test 2>&1 | grep -E "ℹ (tests|pass|fail)|✖"
npm run typecheck
grep -n "trigger-timeout\|expired" tests/ict3/supply-demand.test.ts

Your tree has no other unsaved code changes, so the undo is just git restore src/ict3/supply-demand.ts.

What to expect
One existing test may fail, the one that expects a zone to expire after 3 candles without a trigger. If so, paste the failing line and the output of the last grep. I'll change that test to the new rule and add one for the new behaviour. I haven't seen the test file, so I'm not writing that test blind.

If the tests and typecheck pass, look at the chart. A zone that had a failed retest should lose its RETEST marker and show WAITING RETEST again. Commit it by itself with git add src/ict3/supply-demand.ts and your own message.

One decision for you
Commit 6240839 also added a second way a zone can end without being touched, in the code at lines 252 to 259. A demand zone is expired when a candle closes below the latest swing low, and a supply zone when a candle closes above the latest swing high. It applies in any phase, including WAITING RETEST. That could end a zone that price simply moved away from, which doesn't fit your rule that only going through a zone ends it. It might be intentional ICT logic, though. Should I leave it, or take it out?

ok wait stop there a minute

Stopped. Nothing has changed: I haven't touched your files, and the patch only runs if you paste it into Terminal yourself. If you haven't run it, there's nothing to undo.

Take whatever time you need. Tell me what you'd like to do when you're ready.

ok so in point 2 ...you say after the candle has come in it sets the trigger ... ict rules say after the candle has entered the zone (either supply or demand) say here we talk about demand ... the candle comes in to the zone ... then we wait for the re-test ...after the re-test we have the trigger candle ... then we have confirmation (example engulfing) then we trade (paper !!) no need to add in paper ... the whole thing is based around paper and back testing

That's an important correction. The code uses a different sequence from yours.

Your sequence (ICT)

A candle enters the demand zone.
Price leaves, then comes back: that's the retest.
The trigger candle appears at the retest.
A confirmation candle follows (for example an engulfing candle).
Then the trade.

What the code does
It has one step fewer. The first candle that touches the zone is marked as the RETEST (line 263), and the very next candle is checked as the trigger. In your terms, the code treats your step 1, the entry, as the retest, and skips the real retest. Price never has to leave and return. That also fits what you've been seeing on the chart.

So please don't run the patch I gave you. It assumed the code's first touch was the retest, so it would have fixed the wrong step. If you already ran it, git restore src/ict3/supply-demand.ts undoes it.

What the phases should be

Waiting for price to enter the zone. This never times out, and only price going through the zone ends it.
Entered. A candle has touched the zone.
Waiting for the retest.
Retested. Price has come back to the zone.
Trigger candle.
Confirmation candle, then the trade.

The existing trigger test (a close back out of the zone, a long rejection wick, an engulfing candle, or a three-candle reversal) and the confirmation rule can stay for now. If no trigger comes within a few candles of the retest, the retest cancels and the zone goes back to waiting for a retest, since only a break through the zone should end it.

One thing I need from you before I write any code: what counts as the retest? My reading is that after the first entry, price has to leave the zone, meaning a candle that doesn't touch it at all, and then a later candle touches it again. Is that right, or does price only need to move away and come back without a full candle clear of the box?

what is the ict rules around entering a zone and trading the breakout

There isn't one official ICT rulebook. The sources I found, mostly TradingView write-ups and indicator descriptions, agree on the broad shape and differ on details. Here is what they share, and where your sequence fits.

Entering a zone

A zone comes from an impulse. Indicators usually mark the last opposing candle before a strong move that breaks structure as the supply or demand zone. 
tradingview
You don't chase the first move. One guide says to enter on the pullback into the box rather than on the first impulse. 
tradingview
Price returning to the zone isn't the entry. One write-up says that after price enters the zone, you wait for a structure shift in your direction or a clean rejection. A mitigation-style script requires price to re-enter the zone and a rejection pattern to confirm on a closed candle. 
mql5
tradingview
Stops and targets: the stop goes on the far side of the box, with first targets at recent swing points and at least 1:1.5 to 1:2 reward to risk. 
tradingview

Trading the breakout of a zone
In ICT, a zone breaking isn't a breakout signal. It means the zone has failed. Failed zones come in two kinds, depending on whether liquidity was taken first:

A breaker block is a failed order block that breaks after taking out a high or low. 
tradingview
A mitigation block breaks without taking out a high or low. 
tradingview

A breaker forms when price closes entirely through the zone, so an old supply zone becomes demand and the other way round. Then you don't trade the breakout candle itself. You wait for price to return to the broken zone to get your entry. The usual entry is at or near the breaker zone, with the stop beyond it and the target at the previous swing. 
Breaker Blocks Signals [AlgoAlpha]🟠 OVERVIEW
 +2

Where your sequence fits
Your five steps are: enter the zone, retest, trigger, confirmation, then the trade. The sources I found describe the retest and the trigger as one thing: price comes back and a rejection candle appears. One even says an order block holds on the first test. I found nothing that describes your extra step, where the first touch is only the entry and the real retest is a second visit. That doesn't make your version wrong. It's a more selective rule, and it may be how you were taught. But it means it needs to be defined exactly in your build, because no indicator I found does it that way. 
tradingview

Two cautions. None of these sources shows that these entries make money, and some are selling indicators, so the backtest is the real test. These are also trading-education ideas, not advice, and you're keeping everything on paper.

To write the retest rule in code, I need one answer: after a candle first touches the zone, must a later candle be completely clear of the zone before the next touch counts as the retest, or does price only need to move away and come back?

no I am not following mitigation or breaker blocks I am just simplifing the whole thing ... too complicated means the candles wont work ... if you take the way I am doing this ...Your five steps are: enter the zone, retest, trigger, confirmation, then the trade. .... that is it no mitigation no breaker blocks ... this is complication we do not need ... we are keeping this in simple steps ... I have traded this way and it works

Understood. Five steps, no mitigation, no breaker blocks. I brought those up to answer your question about ICT rules, not to add them, and they won't go into your build.

Here are the five steps in plain terms. Where you haven't told me a detail, I've picked the simplest option, marked "my pick", so please correct anything that doesn't match how you trade. The example uses demand, and supply is the mirror image.

Step	What the code looks for
1. Enter the zone	A candle touches the demand zone for the first time. Nothing else happens yet.
2. Retest	Price leaves the zone, then a later candle touches it again. My pick: at least one candle must stay completely outside the zone in between.
3. Trigger	A candle at the retest that shows rejection: a long lower wick, or a close back above the zone. My pick: the trigger tests you already have.
4. Confirmation	The next candle confirms the move, for example an engulfing candle closing above the trigger's high.
5. Trade	The setup is complete. In your build that means a paper trade, which is why the backtest matters.

Two simple rules around them:

A zone ends only when price goes through it, which your code already does. A zone price never returns to stays as it is, with no timeout.
If there's no trigger after a retest, the retest is cancelled and the zone goes back to waiting for a retest. It only goes through the zone that ends it.

I'd also remove the extra rule from commit 6240839 that expires a zone when price breaks the opposite swing. It isn't one of your five steps, and it can end a zone that price simply walked away from.

One thing I'm not sure of is step 4. The code treats an engulfing candle as one kind of trigger, and your example calls engulfing the confirmation. So should the trigger be the rejection candle (long wick, or a close back out of the zone) with the engulfing candle as the confirmation, or can an engulfing candle be the trigger too?

Once you've answered that and checked my picks for steps 2 and 3, I'll write one patch with tests. Please don't run the earlier patch I gave you, since it was built on the wrong sequence.

what does the code pattern say about the confirmation candle ? hopefully it will mention the chart timer for the closing candle

From the code you pasted, the confirmation rule is simple, and I need to correct how I described it.

What the code does

The confirmation is the candle immediately after the trigger candle (index === zone.triggerIndex + 1).
For demand, it must close above the trigger candle's high. For supply, it must close below the trigger candle's low.
If it does, the zone becomes a trade candidate. If it doesn't, the zone goes back to waiting for a trigger. It gets exactly one candle to confirm.
It doesn't need to be an engulfing candle. Engulfing is one of the ways a candle can count as the trigger, not the confirmation.

So when I said earlier that your example puts engulfing at the confirmation step, that isn't how the code works today. Tell me if you want it to.

The timer
The logic file has no mention of the countdown. It doesn't read a clock. It works through a list of candles, and the timer on your chart is only a display. What matters is whether the code only counts a confirmation candle once it has finished. The commit "Wait for ICT 3 confirmation candle close" (7d80d68) suggests it does, and there is a small file called closed-bars.ts (23 lines) that probably handles it. I haven't read either of them, so I can't say how it works.

To check, run these in myCanvasChart-ict-toolbar. They only read:

cat src/ict3/closed-bars.ts
git show 7d80d68 --stat
grep -rn "closed-bars\|closedBars" src | head

The first shows the closed-candle logic in full, and the second lists what that commit changed. The third shows where the logic is used. Paste the output and I'll tell you exactly how an unfinished candle is treated, and whether the confirmation can ever fire on a candle that's still forming.

robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar % cat src/ict3/closed-bars.ts
git show 7d80d68 --stat
grep -rn "closed-bars\|closedBars" src | head
export interface TimestampedBar {
  time: number;
}

/**
 * Return the available bars up to the last completed candle. Chart OHLC bars do
 * not carry a confirmed flag, so use the timeframe boundary; if it cannot be
 * determined (for example, a tick timeframe), treat the latest bar as forming.
 */
export function excludeFormingLastBar<T extends TimestampedBar>(
  bars: T[],
  timeframeMs: number,
  nowMs: number,
): T[] {
  const latest = bars.at(-1);
  if (!latest) return bars;

  if (!Number.isFinite(timeframeMs) || timeframeMs <= 0 || nowMs < latest.time + timeframeMs) {
    return bars.slice(0, -1);
  }

  return bars;
}
commit 7d80d68ab987dab8d99fa04f07c751b3e5d6f87c
Author: YoRobynYo <214732850+YoRobynYo@users.noreply.github.com>
Date:   Sun Nov 29 08:25:27 2026 +0000

    Wait for ICT 3 confirmation candle close

 src/ict3/closed-bars.ts           | 23 +++++++++++++++++++++++
 src/ict3/supply-demand-overlay.ts |  2 +-
 src/main.ts                       | 18 +++++++++++++++++-
 tests/ict3/supply-demand.test.ts  | 24 ++++++++++++++++++++++++
 4 files changed, 65 insertions(+), 2 deletions(-)
src/main.ts:14:import { excludeFormingLastBar } from './ict3/closed-bars.ts';
src/main.ts:143:    const closedBars = excludeFormingLastBar(
src/main.ts:148:    ict3SupplyDemandOverlay.render(ctx, { ...context, data: closedBars });
robynmai@robynmais-MacBook-Pro myCanvasChart-ict-toolbar %

Yes, it handles this properly. Here is what the pasted code does.

The closed-candle rule
excludeFormingLastBar drops the newest candle unless it has finished. It works out the finish time as the candle's start time plus the timeframe length (15 minutes on 15m). If the current time is earlier than that, the candle is still forming and is removed. If the timeframe can't be worked out, it also treats the newest candle as forming. That's the safe way round.

Where it's applied
In src/main.ts (lines 143 to 148), the candles are filtered through that function, and only the result, closedBars, goes to the ICT 3 overlay. So the zone, retest, trigger and confirmation logic never sees a candle that's still forming. A confirmation candle can only count once it has closed.

About the timer
It doesn't read the countdown on your chart. It uses the computer's clock and the candle's start time, so it switches over at the same moment the timer reaches zero. That's why it should match what you see, but I can't verify it from here.

Three consequences

The newest candle on screen never shows a retest, trigger or confirmation marker until it closes. A zone event appears one candle after it happens. That's by design, and it prevents signals that appear and vanish.
It depends on your Mac's clock being right. A clock that's off by a minute or more could treat a candle as closed too early or too late.
If the data feed is a moment late with a candle's final numbers, the closed check could run just before the last update arrives. That's a small risk, and the commit's tests may already cover it.

The new patch for the five steps will also work only on closed candles, so it follows the same rule. The scanner uses the same idea with its own dropUnfinished function.

To see how the timeframe length is calculated, which I can't tell from this paste, run sed -n 135,155p src/main.ts and paste it.

The decision still waiting for you is step 4. Should the trigger be the rejection candle (a long wick, or a close back out of the zone), with the engulfing candle as the confirmation, as you described? Right now the code uses engulfing as one type of trigger, and the confirmation is simply a close beyond the trigger's high or low.

