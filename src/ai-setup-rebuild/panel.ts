import { RefreshAwareQueue } from './refresh-aware-queue.ts';
import type { ChartScreenshotLayerBundle } from './chart-layer-bundle.ts';

export type AiSetupChartContext = {
  chartIndex: number;
  provider: string;
  symbol: string;
  timeframe: string;
  activeModels: { base: boolean; ict1: boolean; ict2: boolean; ict4: boolean };
};

export type AiSetupContext = {
  activeChartIndex: number;
  charts: AiSetupChartContext[];
};

export type AiSetupPanelHandle = {
  element: HTMLElement;
  setOpen(open: boolean): void;
  setUpdating(updating: boolean): void;
  refresh(): void;
  destroy(): void;
};

export type LocalChartCapture = ChartScreenshotLayerBundle;

type ReferenceMatch = {
  kind: 'concept' | 'indicator';
  name: string;
  family?: string;
  description?: string;
  url: string;
};

type LuxAlgoReference = {
  source: string;
  mode: 'reference-lookup-only';
  query?: string;
  queryUsed?: string;
  concept: { name: string; family?: string; summary: string; url?: string } | null;
  matches: ReferenceMatch[];
  chartContextSent: false;
  notice: string;
};

const modelNames: Record<keyof AiSetupChartContext['activeModels'], string> = {
  base: 'ICT Base',
  ict1: 'ICT-1',
  ict2: 'ICT-2',
  ict4: 'ICT-4',
};

function activeModelNames(context: AiSetupChartContext): string[] {
  return Object.entries(context.activeModels)
    .filter(([, enabled]) => enabled)
    .map(([key]) => modelNames[key as keyof AiSetupChartContext['activeModels']]);
}

function formatChart(context: AiSetupChartContext, activeChartIndex: number): string {
  const active = activeModelNames(context);
  const activeLabel = context.chartIndex === activeChartIndex ? ' · active' : '';
  return `<div class="ai-setup-panel__chart"><span>Chart ${context.chartIndex}${activeLabel}</span><strong>${escapeHtml(context.provider)} · ${escapeHtml(context.symbol)} · ${escapeHtml(context.timeframe)}</strong><span>Active models: ${active.length ? active.map(escapeHtml).join(', ') : 'None'}</span></div>`;
}

function trustedLuxAlgoUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'www.luxalgo.com' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function appendLink(parent: HTMLElement, label: string, href: string | undefined): void {
  const safeHref = trustedLuxAlgoUrl(href);
  if (!safeHref) return;
  const link = document.createElement('a');
  link.href = safeHref;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = label;
  parent.append(link);
}

export function mountAiSetupPanel(
  getContext: () => AiSetupContext,
  captureActiveChart: () => Promise<LocalChartCapture | null>,
): AiSetupPanelHandle {
  const panel = document.createElement('aside');
  panel.className = 'ai-setup-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Velanta AI chart assistant');
  panel.innerHTML = `
    <header class="ai-setup-panel__header">
      <div><p class="ai-setup-panel__eyebrow">CHART ASSISTANT</p><h2>Velanta</h2></div>
      <button class="ai-setup-panel__close" type="button" aria-label="Close assistant">×</button>
    </header>
    <section class="ai-setup-panel__context" aria-live="polite"></section>
    <p class="ai-setup-panel__connection" role="status" aria-live="polite">Checking LuxAlgo Library…</p>
    <form class="ai-setup-panel__form">
      <label class="ai-setup-panel__label" for="ai-setup-question">Search the LuxAlgo Library</label>
      <div class="ai-setup-panel__input-row"><textarea id="ai-setup-question" class="ai-setup-panel__input" rows="4" placeholder="Ask about an ICT or chart-analysis concept…" autocomplete="off"></textarea><button type="submit">Search</button></div>
    </form>
    <section class="ai-setup-panel__capture" aria-label="Local chart screenshot preview">
      <button class="ai-setup-panel__capture-button" type="button">Capture active chart</button>
      <p class="ai-setup-panel__capture-status" role="status" aria-live="polite">Capture builds a local screenshot + enabled-layer data bundle. No AI endpoint receives it.</p>
    </section>
    <div class="ai-setup-panel__messages" aria-live="polite">
      <p class="ai-setup-message ai-setup-message--assistant">This first LuxAlgo connection looks up public Library references. It does not call Quant or analyze TradeCanvas candle data.</p>
    </div>
    <p class="ai-setup-panel__note">Reference lookup only · the typed question is sent to LuxAlgo; no chart context is sent · no chart changes or trades</p>`;

  const contextBox = panel.querySelector<HTMLElement>('.ai-setup-panel__context')!;
  const connectionStatus = panel.querySelector<HTMLElement>('.ai-setup-panel__connection')!;
  const messages = panel.querySelector<HTMLElement>('.ai-setup-panel__messages')!;
  const form = panel.querySelector<HTMLFormElement>('.ai-setup-panel__form')!;
  const input = panel.querySelector<HTMLTextAreaElement>('.ai-setup-panel__input')!;
  const closeButton = panel.querySelector<HTMLButtonElement>('.ai-setup-panel__close')!;
  const captureButton = panel.querySelector<HTMLButtonElement>('.ai-setup-panel__capture-button')!;
  const captureStatus = panel.querySelector<HTMLElement>('.ai-setup-panel__capture-status')!;
  let latestContext: AiSetupContext = getContext();
  let contextUpdating = false;
  let captureInProgress = false;
  let captureObjectUrl: string | undefined;
  let captureBlob: Blob | undefined;
  let captureCard: HTMLElement | undefined;
  const lookupQueue = new RefreshAwareQueue<{ question: string; reply: HTMLElement }>(
    ({ question, reply }) => performLookup(question, reply),
  );

  const renderContext = () => {
    const chartRows = latestContext.charts
      .map((chart) => formatChart(chart, latestContext.activeChartIndex))
      .join('');
    contextBox.innerHTML = `
      <span class="ai-setup-panel__context-label">Following ${latestContext.charts.length} chart${latestContext.charts.length === 1 ? '' : 's'} · selected chart ${latestContext.activeChartIndex}</span>
      <div class="ai-setup-panel__charts">${chartRows || '<span>No charts are open yet.</span>'}</div>
      <span class="ai-setup-panel__context-status" aria-live="polite"></span>`;
    const status = contextBox.querySelector<HTMLElement>('.ai-setup-panel__context-status');
    if (status) status.textContent = contextUpdating ? 'Updating chart context…' : '';
  };

  const refresh = () => {
    latestContext = getContext();
    renderContext();
  };

  const checkConnection = async () => {
    try {
      const response = await fetch('/api/luxalgo/status', { headers: { Accept: 'application/json' } });
      const status = await response.json() as { connected?: boolean };
      connectionStatus.textContent = status.connected
        ? 'LuxAlgo public Library connected · Quant not used in this prototype'
        : 'LuxAlgo public Library tools were not found';
      connectionStatus.dataset.connected = String(Boolean(status.connected));
    } catch {
      connectionStatus.textContent = 'LuxAlgo Library is unavailable in this run mode';
      connectionStatus.dataset.connected = 'false';
    }
  };

  const createReplyPlaceholder = (text: string): HTMLElement => {
    const reply = document.createElement('div');
    reply.className = 'ai-setup-message ai-setup-message--assistant ai-setup-reference';
    reply.setAttribute('aria-live', 'polite');
    reply.textContent = text;
    messages.append(reply);
    messages.scrollTop = messages.scrollHeight;
    return reply;
  };

  const renderReference = (reply: HTMLElement, data: LuxAlgoReference) => {
    reply.replaceChildren();
    const heading = document.createElement('strong');
    heading.className = 'ai-setup-reference__title';
    heading.textContent = data.concept?.name
      ? `LuxAlgo Library · ${data.concept.name}`
      : 'LuxAlgo Library search results';
    reply.append(heading);

    if (data.concept?.family) {
      const family = document.createElement('span');
      family.className = 'ai-setup-reference__family';
      family.textContent = data.concept.family;
      reply.append(family);
    }

    const summaryText = data.concept?.summary
      || data.matches.find((match) => match.description)?.description
      || 'No matching public concept or indicator was returned.';
    const summary = document.createElement('p');
    summary.className = 'ai-setup-reference__summary';
    summary.textContent = summaryText;
    reply.append(summary);

    if (data.query && data.queryUsed && data.query.toLowerCase() !== data.queryUsed.toLowerCase()) {
      const terms = document.createElement('small');
      terms.className = 'ai-setup-reference__search-terms';
      terms.textContent = `Library search terms: ${data.queryUsed}`;
      reply.append(terms);
    }

    if (data.concept?.url) appendLink(reply, 'Open the LuxAlgo concept page', data.concept.url);

    if (data.matches.length > 0) {
      const list = document.createElement('ul');
      list.className = 'ai-setup-reference__matches';
      for (const match of data.matches) {
        const item = document.createElement('li');
        const matchLink = document.createElement('a');
        const safeHref = trustedLuxAlgoUrl(match.url);
        if (safeHref) {
          matchLink.href = safeHref;
          matchLink.target = '_blank';
          matchLink.rel = 'noopener noreferrer';
        }
        matchLink.textContent = `${match.name} (${match.kind})`;
        item.append(matchLink);
        if (match.description) {
          const description = document.createElement('span');
          description.textContent = ` — ${match.description}`;
          item.append(description);
        }
        list.append(item);
      }
      reply.append(list);
    }

    const notice = document.createElement('small');
    notice.className = 'ai-setup-reference__notice';
    notice.textContent = data.notice;
    reply.append(notice);
    messages.scrollTop = messages.scrollHeight;
  };

  const performLookup = async (question: string, reply: HTMLElement) => {
    reply.textContent = 'Searching the public LuxAlgo Library…';
    try {
      // Intentionally send only the typed query. The chart context shown above stays local.
      const response = await fetch('/api/luxalgo/reference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ question }),
      });
      const payload = await response.json() as LuxAlgoReference & { error?: string };
      if (!response.ok) throw new Error(payload.error || 'LuxAlgo Library lookup failed.');
      renderReference(reply, payload);
    } catch (error) {
      reply.textContent = error instanceof Error
        ? error.message
        : 'LuxAlgo Library is temporarily unavailable. Your charts were not changed.';
    }
  };

  const clearCapturePreview = () => {
    if (captureObjectUrl) URL.revokeObjectURL(captureObjectUrl);
    captureObjectUrl = undefined;
    captureBlob = undefined;
    captureCard?.remove();
    captureCard = undefined;
    captureStatus.textContent = 'Capture builds a local screenshot + enabled-layer data bundle. No AI endpoint receives it.';
  };

  const onCapture = async () => {
    if (captureInProgress) return;
    captureInProgress = true;
    captureButton.disabled = true;
    captureStatus.textContent = 'Capturing the active chart locally…';
    try {
      const captured = await captureActiveChart();
      if (!captured?.screenshot.size) throw new Error('The chart did not provide an image.');

      clearCapturePreview();
      captureBlob = captured.screenshot;
      captureObjectUrl = URL.createObjectURL(captured.screenshot);
      const card = document.createElement('article');
      card.className = 'ai-setup-message ai-setup-message--assistant ai-setup-capture-preview';
      const heading = document.createElement('strong');
      heading.textContent = `Local chart preview · Chart ${captured.chart.chartIndex} · ${captured.chart.provider} · ${captured.chart.symbol} · ${captured.chart.timeframe}`;
      const image = document.createElement('img');
      image.src = captureObjectUrl;
      image.alt = `Local preview of chart ${captured.chart.chartIndex}, ${captured.chart.symbol}, ${captured.chart.timeframe}`;
      const note = document.createElement('small');
      note.textContent = 'The screenshot and layer results are bundled locally and shown below. Copy/download transfers only the image—not the layer data. Nothing is sent to an AI endpoint; Quant will receive only the image if you attach and submit it there.';
      const layerDetails = document.createElement('details');
      layerDetails.className = 'ai-setup-capture-preview__layer-data';
      const layerSummary = document.createElement('summary');
      const enabledCount = Object.values(captured.chart.activeModels).filter(Boolean).length;
      layerSummary.textContent = `Inspect bundled layer data (${enabledCount} enabled)`;
      const layerJson = document.createElement('pre');
      layerJson.textContent = JSON.stringify(captured.context, null, 2);
      layerDetails.append(layerSummary, layerJson);
      const downloadLink = document.createElement('a');
      downloadLink.className = 'ai-setup-capture-preview__download';
      downloadLink.href = captureObjectUrl;
      downloadLink.download = `tradecanvas-chart-${captured.chart.chartIndex}-${captured.chart.symbol}-${captured.chart.timeframe}.png`
        .replace(/[^a-z0-9.-]/gi, '-');
      downloadLink.textContent = 'Download image to attach to Quant';
      const copyButton = document.createElement('button');
      copyButton.type = 'button';
      copyButton.className = 'ai-setup-capture-preview__copy';
      copyButton.textContent = 'Copy image to paste into Quant';
      copyButton.addEventListener('click', async () => {
        if (!captureBlob) return;
        if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
          captureStatus.textContent = 'Image copy is not available in this browser. Download the image instead.';
          return;
        }
        if (captureBlob.type !== 'image/png') {
          captureStatus.textContent = 'This browser image is not PNG, so it cannot be copied. Download it instead.';
          return;
        }
        copyButton.disabled = true;
        captureStatus.textContent = 'Copying the chart image to this clipboard…';
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': captureBlob })]);
          captureStatus.textContent = 'Copied the screenshot image only. The structured layer data remains local in this preview.';
        } catch {
          captureStatus.textContent = 'The browser could not copy the image. Download it instead, then attach it to Quant.';
        } finally {
          copyButton.disabled = false;
        }
      });
      const clearButton = document.createElement('button');
      clearButton.type = 'button';
      clearButton.className = 'ai-setup-capture-preview__clear';
      clearButton.textContent = 'Clear preview';
      clearButton.addEventListener('click', clearCapturePreview, { once: true });
      card.append(heading, image, note, layerDetails, copyButton, downloadLink, clearButton);
      captureCard = card;
      messages.append(card);
      messages.scrollTop = messages.scrollHeight;
      captureStatus.textContent = 'Screenshot and enabled-layer results bundled locally. Nothing was uploaded.';
    } catch (error) {
      captureStatus.textContent = error instanceof Error
        ? `Could not capture the chart preview: ${error.message}`
        : 'Could not capture the chart preview. Nothing was sent.';
    } finally {
      captureInProgress = false;
      captureButton.disabled = false;
    }
  };

  const setUpdating = (updating: boolean) => {
    contextUpdating = updating;
    lookupQueue.setPaused(updating);
    renderContext();
  };

  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    document.body.classList.toggle('ai-setup-open', open);
    if (open) refresh();
  };

  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    const user = document.createElement('p');
    user.className = 'ai-setup-message ai-setup-message--user';
    user.textContent = question;
    messages.append(user);
    input.value = '';

    const reply = createReplyPlaceholder(contextUpdating
      ? 'Waiting for the chart context refresh to finish…'
      : 'Searching the public LuxAlgo Library…');
    lookupQueue.submit({ question, reply });
  };

  const onClose = () => setOpen(false);
  form.addEventListener('submit', onSubmit);
  closeButton.addEventListener('click', onClose);
  captureButton.addEventListener('click', onCapture);
  document.body.append(panel);
  refresh();
  void checkConnection();

  return {
    element: panel,
    setOpen,
    setUpdating,
    refresh,
    destroy() {
      form.removeEventListener('submit', onSubmit);
      closeButton.removeEventListener('click', onClose);
      captureButton.removeEventListener('click', onCapture);
      if (captureObjectUrl) URL.revokeObjectURL(captureObjectUrl);
      panel.remove();
      document.body.classList.remove('ai-setup-open');
    },
  };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!);
}
