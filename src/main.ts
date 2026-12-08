import './style.css';
import { mountAiSetupPanel, type AiSetupContext, type AiSetupPanelHandle } from './ai-setup-rebuild/panel.ts';
import { buildChartScreenshotLayerBundle } from './ai-setup-rebuild/chart-layer-bundle.ts';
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
const chartContainer = container;

type LayerState = { base: boolean; ict1: boolean; ict2: boolean; ict4: boolean };
type ChartSetup = { state: LayerState; timeframe: TimeFrame; ictDropdown?: ToolbarDropdownHandle };
const setups = new WeakMap<ChartWidget, ChartSetup>();
let globalIctDropdown: ToolbarDropdownHandle | undefined;
let grid: ChartWidgetGrid;
let menuModeObserver: MutationObserver | undefined;
let assistantPanel: AiSetupPanelHandle | undefined;
let assistantRefreshTimer: number | undefined;

function scheduleAssistantRefresh(): void {
  if (assistantRefreshTimer !== undefined) window.clearTimeout(assistantRefreshTimer);
  assistantPanel?.setUpdating(true);
  assistantRefreshTimer = window.setTimeout(() => {
    assistantRefreshTimer = undefined;
    assistantPanel?.refresh();
    assistantPanel?.setUpdating(false);
  }, 1500);
}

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
    // The wrapper stays registered so its per-screen state can decide whether
    // to render. The menu toggles the state checked inside render().
    enabled: true,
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

function ictMenuItems(widget: ChartWidget): readonly {
  label: string;
  checked: boolean;
  onSelect: () => void;
}[] {
  const setup = setups.get(widget);
  if (!setup) return [];
  const chart = widget.getChart();
  return [
    { label: 'ICT Base', checked: setup.state.base, onSelect: () => { setup.state.base = !setup.state.base; chart.requestRender(); } },
    { label: 'ICT 1 — Neon Swings', checked: setup.state.ict1, onSelect: () => { setup.state.ict1 = !setup.state.ict1; chart.requestRender(); } },
    { label: 'ICT 2 — Previous-Day Break & Retest', checked: setup.state.ict2, onSelect: () => { setup.state.ict2 = !setup.state.ict2; chart.requestRender(); } },
    { label: 'ICT 4 — Candle Names & Zones', checked: setup.state.ict4, onSelect: () => { setup.state.ict4 = !setup.state.ict4; chart.requestRender(); } },
  ];
}

function configureChart(widget: ChartWidget, index: number): void {
  const chart = widget.getChart();
  const setup = addIctLayers(chart, widget.getTimeframe());
  setups.set(widget, setup);

  chart.on('timeframeChange', (event: { payload: { timeframe: string } }) => {
    setup.timeframe = event.payload.timeframe as TimeFrame;
    chart.requestRender();
    scheduleAssistantRefresh();
  });
  chart.on('symbolChange', () => scheduleAssistantRefresh());
  // Start with a clean chart. Indicators can be added from the chart's Indicators menu.

  setup.ictDropdown = widget.addToolbarDropdown({
    id: `ict-layers-${index}`,
    label: 'ICT overlays',
    text: 'ICT',
    icon: 'layers',
    side: 'right',
    items: () => ictMenuItems(widget),
  }) ?? undefined;

  if (index === 0) {
    globalIctDropdown = widget.addToolbarDropdown({
      id: 'ict-layers-global',
      label: 'ICT overlays for active chart',
      text: 'ICT',
      icon: 'layers',
      side: 'right',
      items: () => ictMenuItems(grid.getActiveWidget()),
    }) ?? undefined;
    const layoutButton = chartContainer.querySelector('[data-role="layouts"]');
    if (globalIctDropdown && layoutButton) layoutButton.before(globalIctDropdown.element);
  }

  if (index === 0 && window.innerWidth >= WIDE_SCREEN_PX) widget.openPanel('watchlist');
}

function updateIctMenuMode(): void {
  const multiScreen = grid.getWidgets().length > 1;
  if (globalIctDropdown) globalIctDropdown.element.hidden = multiScreen;
  for (const widget of grid.getWidgets()) {
    const dropdown = setups.get(widget)?.ictDropdown;
    if (dropdown) dropdown.element.hidden = !multiScreen;
  }
}

grid = new ChartWidgetGrid(container, {
  layout: '1x1',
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
  // Keep every chart independent while the multi-screen workflow is being built.
  // Linking can be added later as an explicit opt-in feature.
  sync: { symbol: false, interval: false, crosshair: false, time: false, drawings: false, replay: false },
  onActiveChange: () => scheduleAssistantRefresh(),
  onChartAdd: (widget, index) => {
    configureChart(widget, index);
    scheduleAssistantRefresh();
  },
});

// Place the existing multi-screen picker immediately after the persistent
// Replay-sync control, not after a chart-specific Bar Replay button.
const multiScreenButton = chartContainer.querySelector<HTMLButtonElement>('.tcw-grid-layout-btn');
const gridBar = chartContainer.querySelector<HTMLElement>('.tcw-grid-bar');
const replaySyncButton = [...chartContainer.querySelectorAll<HTMLButtonElement>('.tcw-grid-bar .tcw-grid-sync')]
  .find((button) => button.textContent?.trim() === 'Replay');
if (multiScreenButton && replaySyncButton) replaySyncButton.after(multiScreenButton);

assistantPanel = mountAiSetupPanel(() => {
  const activeWidget = grid.getActiveWidget();
  const widgets = grid.getWidgets();
  return {
    activeChartIndex: Math.max(1, widgets.indexOf(activeWidget) + 1),
    charts: widgets.map((widget, index): AiSetupContext['charts'][number] => {
      const setup = setups.get(widget);
      return {
        chartIndex: index + 1,
        provider: 'Coinbase',
        symbol: widget.getSymbol(),
        timeframe: widget.getTimeframe(),
        activeModels: setup?.state ?? { base: false, ict1: false, ict2: false, ict4: false },
      };
    }),
  } satisfies AiSetupContext;
}, async () => {
  const widget = grid.getActiveWidget();
  const chart = widget.getChart();
  const blob = await chart.screenshotBlob();
  if (!blob) return null;
  const widgets = grid.getWidgets();
  const setup = setups.get(widget);
  const layerToggles = setup?.state ?? { base: false, ict1: false, ict2: false, ict4: false };
  return buildChartScreenshotLayerBundle({
    screenshot: blob,
    chart: {
      chartIndex: Math.max(1, widgets.indexOf(widget) + 1),
      provider: 'Coinbase',
      symbol: widget.getSymbol(),
      timeframe: widget.getTimeframe(),
      activeModels: layerToggles,
    },
    layerToggles,
    bars: chart.getData(),
    visibleTimeRange: chart.getVisibleTimeRange() ?? null,
  });
});

if (gridBar && !gridBar.querySelector('.ai-setup-toggle')) {
  const aiButton = document.createElement('button');
  aiButton.type = 'button';
  aiButton.className = 'ai-setup-toggle';
  aiButton.textContent = 'Velanta';
  aiButton.setAttribute('aria-label', 'Open Velanta AI assistant');
  aiButton.setAttribute('aria-expanded', 'false');
  aiButton.addEventListener('click', () => {
    const opening = assistantPanel ? assistantPanel.element.hasAttribute('hidden') : true;
    assistantPanel?.setOpen(opening);
    aiButton.setAttribute('aria-expanded', String(opening));
  });
  if (multiScreenButton?.parentElement) multiScreenButton.after(aiButton);
  else if (replaySyncButton?.parentElement === gridBar) replaySyncButton.after(aiButton);
  else gridBar.append(aiButton);
}

let assistantWorkspaceObserver: MutationObserver | undefined;
function placeAssistantPanelInWorkspace(): boolean {
  const gridRoot = chartContainer.querySelector<HTMLElement>('.tcw-root.tcw-grid');
  const liveGridBar = gridRoot?.querySelector<HTMLElement>(':scope > .tcw-grid-bar');
  const cells = gridRoot?.querySelector<HTMLElement>(':scope > .tcw-grid-cells');
  const panel = assistantPanel?.element;
  if (!gridRoot || !liveGridBar || !cells || !panel) return false;

  let workspace = gridRoot.querySelector<HTMLElement>(':scope > .ai-setup-workspace');
  if (!workspace) {
    workspace = document.createElement('div');
    workspace.className = 'ai-setup-workspace';
    liveGridBar.after(workspace);
  }
  if (panel.parentElement !== workspace) workspace.prepend(panel);
  if (cells.parentElement !== workspace) workspace.append(cells);
  return true;
}

if (!placeAssistantPanelInWorkspace()) {
  assistantWorkspaceObserver = new MutationObserver(() => {
    if (placeAssistantPanelInWorkspace()) assistantWorkspaceObserver?.disconnect();
  });
  assistantWorkspaceObserver.observe(document.body, { childList: true, subtree: true });
}

const gridCells = chartContainer.querySelector('.tcw-grid-cells');
if (gridCells) {
  menuModeObserver = new MutationObserver(updateIctMenuMode);
  menuModeObserver.observe(gridCells, { childList: true });
}
updateIctMenuMode();

import.meta.hot?.dispose(() => {
  if (assistantRefreshTimer !== undefined) window.clearTimeout(assistantRefreshTimer);
  assistantWorkspaceObserver?.disconnect();
  assistantPanel?.destroy();
  menuModeObserver?.disconnect();
  globalIctDropdown?.remove();
  for (const widget of grid.getWidgets()) setups.get(widget)?.ictDropdown?.remove();
  grid.destroy();
});
