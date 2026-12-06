export type AiSetupChartContext = {
  chartIndex: number;
  provider: string;
  symbol: string;
  timeframe: string;
  activeModels: { base: boolean; ict1: boolean; ict2: boolean; ict4: boolean };
};

export type AiSetupPanelHandle = {
  element: HTMLElement;
  setOpen(open: boolean): void;
  refresh(): void;
  destroy(): void;
};

const modelNames: Record<keyof AiSetupChartContext['activeModels'], string> = {
  base: 'ICT Base',
  ict1: 'ICT-1',
  ict2: 'ICT-2',
  ict4: 'ICT-4',
};

export function mountAiSetupPanel(
  getContext: () => AiSetupChartContext,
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
      <label class="ai-setup-panel__label" for="ai-setup-question">Ask about this chart</label>
      <div class="ai-setup-panel__input-row"><textarea id="ai-setup-question" class="ai-setup-panel__input" rows="4" placeholder="What models are active?" autocomplete="off"></textarea><button type="submit">Ask</button></div>
    </form>
    <div class="ai-setup-panel__messages" aria-live="polite">
      <p class="ai-setup-message ai-setup-message--assistant">I’m ready to help with the selected chart. This first version is read-only and uses the chart context shown above.</p>
    </div>
    <p class="ai-setup-panel__note">Read-only preview · no chart changes or trade execution</p>`;

  const contextBox = panel.querySelector<HTMLElement>('.ai-setup-panel__context')!;
  const messages = panel.querySelector<HTMLElement>('.ai-setup-panel__messages')!;
  const form = panel.querySelector<HTMLFormElement>('.ai-setup-panel__form')!;
  const input = panel.querySelector<HTMLTextAreaElement>('.ai-setup-panel__input')!;
  const closeButton = panel.querySelector<HTMLButtonElement>('.ai-setup-panel__close')!;

  const refresh = () => {
    const context = getContext();
    const active = Object.entries(context.activeModels)
      .filter(([, enabled]) => enabled)
      .map(([key]) => modelNames[key as keyof AiSetupChartContext['activeModels']]);
    contextBox.innerHTML = `<span class="ai-setup-panel__context-label">Following selected chart ${context.chartIndex}</span><strong>${escapeHtml(context.provider)} · ${escapeHtml(context.symbol)} · ${escapeHtml(context.timeframe)}</strong><span>Active models: ${active.length ? active.map(escapeHtml).join(', ') : 'None'}</span>`;
  };

  const setOpen = (open: boolean) => {
    panel.hidden = !open;
    document.body.classList.toggle('ai-setup-open', open);
    if (open) refresh();
  };

  const answer = (question: string) => {
    const context = getContext();
    const active = Object.entries(context.activeModels)
      .filter(([, enabled]) => enabled)
      .map(([key]) => modelNames[key as keyof AiSetupChartContext['activeModels']]);
    const q = question.toLowerCase();
    if (q.includes('model') || q.includes('ict') || q.includes('enabled') || q.includes('active')) {
      return `Chart ${context.chartIndex} is ${context.provider} ${context.symbol} on ${context.timeframe}. Active models: ${active.length ? active.join(', ') : 'none'}.`;
    }
    return `I’m connected to chart ${context.chartIndex} (${context.provider} ${context.symbol}, ${context.timeframe}) and can see ${active.length ? active.join(', ') : 'no active ICT models'}. This preview is read-only; AI-provider answers will be connected in a later step.`;
  };

  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    const user = document.createElement('p');
    user.className = 'ai-setup-message ai-setup-message--user';
    user.textContent = question;
    const reply = document.createElement('p');
    reply.className = 'ai-setup-message ai-setup-message--assistant';
    reply.textContent = answer(question);
    messages.replaceChildren(user, reply);
    input.value = '';
    messages.scrollTop = 0;
  };
  const onClose = () => setOpen(false);
  form.addEventListener('submit', onSubmit);
  closeButton.addEventListener('click', onClose);
  document.body.append(panel);
  refresh();

  return {
    element: panel,
    setOpen,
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
