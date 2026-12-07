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

export function mountAiSetupPanel(
  getContext: () => AiSetupContext,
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
    <form class="ai-setup-panel__form">
      <label class="ai-setup-panel__label" for="ai-setup-question">Ask about these charts</label>
      <div class="ai-setup-panel__input-row"><textarea id="ai-setup-question" class="ai-setup-panel__input" rows="4" placeholder="Ask about this chart or all charts…" autocomplete="off"></textarea><button type="submit">Ask</button></div>
    </form>
    <div class="ai-setup-panel__messages" aria-live="polite">
      <p class="ai-setup-message ai-setup-message--assistant">I can see the open charts and the currently selected chart. This first version is read-only and uses preset replies.</p>
    </div>
    <p class="ai-setup-panel__note">Read-only preview · no chart changes or trade execution</p>`;

  const contextBox = panel.querySelector<HTMLElement>('.ai-setup-panel__context')!;
  const messages = panel.querySelector<HTMLElement>('.ai-setup-panel__messages')!;
  const form = panel.querySelector<HTMLFormElement>('.ai-setup-panel__form')!;
  const input = panel.querySelector<HTMLTextAreaElement>('.ai-setup-panel__input')!;
  const closeButton = panel.querySelector<HTMLButtonElement>('.ai-setup-panel__close')!;
  let latestContext: AiSetupContext = getContext();
  let contextUpdating = false;
  const pendingQuestions: string[] = [];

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

  const answer = (question: string): string => {
    const q = question.trim().toLowerCase();
    const requestedChart = q.match(/\b(?:chart|screen)\s*#?\s*(\d+)\b/);
    const asksAboutAllCharts = /\b(?:all|every|each|compare|across)\b/.test(q)
      && /\b(?:chart|screen|multi|workspace)\w*/.test(q);

    if (asksAboutAllCharts) {
      const summaries = latestContext.charts.map((chart) => {
        const active = activeModelNames(chart);
        const role = chart.chartIndex === latestContext.activeChartIndex ? ' (active)' : '';
        return `Chart ${chart.chartIndex}${role}: ${chart.provider} ${chart.symbol}, ${chart.timeframe}; active models: ${active.length ? active.join(', ') : 'none'}`;
      });
      return summaries.length
        ? `I can see ${summaries.length} open chart${summaries.length === 1 ? '' : 's'}:\n${summaries.join('\n')}\nThis is a read-only preview; full AI analysis will be connected later.`
        : 'No charts are open yet. This is a read-only preview.';
    }

    const requestedIndex = requestedChart ? Number(requestedChart[1]) : latestContext.activeChartIndex;
    const chart = latestContext.charts.find((item) => item.chartIndex === requestedIndex);
    if (!chart) return `I can’t find chart ${requestedIndex} in the current layout. I can see ${latestContext.charts.length} open chart${latestContext.charts.length === 1 ? '' : 's'}.`;

    const active = activeModelNames(chart);
    if (/\b(model|ict|enabled|active)\b/.test(q)) {
      return `Chart ${chart.chartIndex} is ${chart.provider} ${chart.symbol} on ${chart.timeframe}. Active models: ${active.length ? active.join(', ') : 'none'}.`;
    }
    return `I’m connected to chart ${chart.chartIndex} (${chart.provider} ${chart.symbol}, ${chart.timeframe}) and can see ${active.length ? active.join(', ') : 'no active ICT models'}. This preview is read-only; full AI analysis will be connected later.`;
  };

  const appendReply = (question: string) => {
    const reply = document.createElement('p');
    reply.className = 'ai-setup-message ai-setup-message--assistant';
    reply.textContent = answer(question);
    messages.append(reply);
    messages.scrollTop = messages.scrollHeight;
  };

  const setUpdating = (updating: boolean) => {
    contextUpdating = updating;
    renderContext();
    if (!updating) {
      while (pendingQuestions.length > 0) appendReply(pendingQuestions.shift()!);
    }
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
    if (contextUpdating) {
      pendingQuestions.push(question);
      renderContext();
      messages.scrollTop = messages.scrollHeight;
      return;
    }
    appendReply(question);
  };

  const onClose = () => setOpen(false);
  form.addEventListener('submit', onSubmit);
  closeButton.addEventListener('click', onClose);
  document.body.append(panel);
  refresh();

  return {
    element: panel,
    setOpen,
    setUpdating,
    refresh,
    destroy() {
      form.removeEventListener('submit', onSubmit);
      closeButton.removeEventListener('click', onClose);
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
