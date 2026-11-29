import type { ReferenceOrderBlockSettings } from './reference-order-blocks.ts';
import {
  formatSessionTime,
  isValidLondonSessionWindow,
  parseSessionTime,
  type LondonSessionWindow,
} from './session.ts';

interface SelectOption<T extends string | number> {
  value: T;
  label: string;
}

export interface IctSettingsPanelBindings {
  referenceSettings: ReferenceOrderBlockSettings;
  sessionWindow: LondonSessionWindow;
  isSupplyDemandEnabled: () => boolean;
  setSupplyDemandEnabled: (enabled: boolean) => void;
  isReferenceOverlayEnabled: () => boolean;
  setReferenceOverlayEnabled: (enabled: boolean) => void;
  isBaseLayerEnabled: () => boolean;
  setBaseLayerEnabled: (enabled: boolean) => void;
  onSettingsChanged: () => void;
  onSessionChanged: (window: LondonSessionWindow) => void;
}

function addGroup(parent: HTMLElement, title: string): HTMLElement {
  const group = document.createElement('section');
  group.className = 'ict-settings-group';
  const heading = document.createElement('h3');
  heading.textContent = title;
  group.append(heading);
  parent.append(group);
  return group;
}

function addToggle(
  group: HTMLElement,
  labelText: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
): void {
  const label = document.createElement('label');
  label.className = 'ict-settings-toggle';
  const text = document.createElement('span');
  text.textContent = labelText;
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  label.append(text, input);
  group.append(label);
}

function addSelect<T extends string | number>(
  group: HTMLElement,
  labelText: string,
  options: readonly SelectOption<T>[],
  selected: T,
  onChange: (value: T) => void,
): void {
  const label = document.createElement('label');
  label.className = 'ict-settings-field';
  const text = document.createElement('span');
  text.textContent = labelText;
  const select = document.createElement('select');
  select.setAttribute('aria-label', labelText);
  for (const option of options) {
    const element = document.createElement('option');
    element.value = String(option.value);
    element.textContent = option.label;
    element.selected = option.value === selected;
    select.append(element);
  }
  select.addEventListener('change', () => {
    const choice = options.find((option) => String(option.value) === select.value);
    if (choice) onChange(choice.value);
  });
  label.append(text, select);
  group.append(label);
}

export function mountIctSettingsPanel(
  anchor: HTMLButtonElement,
  bindings: IctSettingsPanelBindings,
): { toggle: () => void; dispose: () => void } {
  const panel = document.createElement('div');
  panel.className = 'ict-settings-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'ICT settings');
  panel.hidden = true;

  const title = document.createElement('h2');
  title.textContent = 'ICT Settings';
  panel.append(title);

  const visibility = addGroup(panel, 'Layers');
  addToggle(visibility, 'ICT 3 — Supply & Demand', bindings.isSupplyDemandEnabled(), (enabled) => {
    bindings.setSupplyDemandEnabled(enabled);
    bindings.onSettingsChanged();
  });
  addToggle(visibility, 'Reference-style Order Blocks', bindings.isReferenceOverlayEnabled(), (enabled) => {
    bindings.setReferenceOverlayEnabled(enabled);
    bindings.onSettingsChanged();
  });
  addToggle(visibility, 'Base Layer — Test', bindings.isBaseLayerEnabled(), (enabled) => {
    bindings.setBaseLayerEnabled(enabled);
    bindings.onSettingsChanged();
  });

  const blockTypes = addGroup(panel, 'Reference OB types');
  addToggle(blockTypes, 'Internal OBs', bindings.referenceSettings.showInternal, (enabled) => {
    bindings.referenceSettings.showInternal = enabled;
    bindings.onSettingsChanged();
  });
  addToggle(blockTypes, 'Swing OBs', bindings.referenceSettings.showSwing, (enabled) => {
    bindings.referenceSettings.showSwing = enabled;
    bindings.onSettingsChanged();
  });

  const blockSettings = addGroup(panel, 'Reference OB settings');
  addSelect(blockSettings, 'Internal structure length', [3, 5, 8, 13].map((value) => ({
    value,
    label: `${value} bars`,
  })), bindings.referenceSettings.internalLength, (value) => {
    bindings.referenceSettings.internalLength = value;
    bindings.onSettingsChanged();
  });
  addSelect(blockSettings, 'Swing structure length', [20, 50, 100].map((value) => ({
    value,
    label: `${value} bars`,
  })), bindings.referenceSettings.swingLength, (value) => {
    bindings.referenceSettings.swingLength = value;
    bindings.onSettingsChanged();
  });
  addSelect(blockSettings, 'OBs per type', [3, 5, 10].map((value) => ({
    value,
    label: String(value),
  })), bindings.referenceSettings.maxOrderBlocks, (value) => {
    bindings.referenceSettings.maxOrderBlocks = value;
    bindings.onSettingsChanged();
  });
  addSelect(blockSettings, 'Volatility filter', [
    { value: 'atr' as const, label: 'ATR (200)' },
    { value: 'mean-range' as const, label: 'Mean range' },
  ], bindings.referenceSettings.volatilityFilter, (value) => {
    bindings.referenceSettings.volatilityFilter = value;
    bindings.onSettingsChanged();
  });
  addSelect(blockSettings, 'Mitigation source', [
    { value: 'high-low' as const, label: 'High / Low' },
    { value: 'close' as const, label: 'Close' },
  ], bindings.referenceSettings.mitigationSource, (value) => {
    bindings.referenceSettings.mitigationSource = value;
    bindings.onSettingsChanged();
  });
  addSelect(blockSettings, 'Fill opacity', [10, 20, 30].map((value) => ({
    value,
    label: `${value}%`,
  })), bindings.referenceSettings.fillOpacityPercent, (value) => {
    bindings.referenceSettings.fillOpacityPercent = value;
    bindings.onSettingsChanged();
  });
  addSelect(blockSettings, 'Color style', [
    { value: 'colored' as const, label: 'Colored' },
    { value: 'monochrome' as const, label: 'Monochrome' },
  ], bindings.referenceSettings.colorStyle, (value) => {
    bindings.referenceSettings.colorStyle = value;
    bindings.onSettingsChanged();
  });

  const session = addGroup(panel, 'London session filter');
  const help = document.createElement('p');
  help.className = 'ict-settings-help';
  help.textContent = 'Applies to ICT annotations. Times follow London daylight-saving changes.';
  session.append(help);

  const startInput = document.createElement('input');
  startInput.type = 'time';
  startInput.step = '60';
  startInput.value = formatSessionTime(bindings.sessionWindow.startMinute);
  startInput.setAttribute('aria-label', 'London session start time');
  const endInput = document.createElement('input');
  endInput.type = 'time';
  endInput.step = '60';
  endInput.value = formatSessionTime(bindings.sessionWindow.endMinute);
  endInput.setAttribute('aria-label', 'London session end time');

  const startLabel = document.createElement('label');
  startLabel.className = 'ict-settings-field';
  const startText = document.createElement('span');
  startText.textContent = 'Start';
  startLabel.append(startText, startInput);
  session.append(startLabel);

  const endLabel = document.createElement('label');
  endLabel.className = 'ict-settings-field';
  const endText = document.createElement('span');
  endText.textContent = 'End';
  endLabel.append(endText, endInput);
  session.append(endLabel);

  const error = document.createElement('p');
  error.className = 'ict-settings-error';
  error.setAttribute('role', 'status');
  session.append(error);

  const updateSession = () => {
    const startMinute = parseSessionTime(startInput.value);
    const endMinute = parseSessionTime(endInput.value);
    if (startMinute === undefined || endMinute === undefined) {
      error.textContent = 'Enter valid start and end times.';
      return;
    }
    const nextWindow = { startMinute, endMinute };
    if (!isValidLondonSessionWindow(nextWindow)) {
      error.textContent = 'The start time must be earlier than the end time.';
      return;
    }
    Object.assign(bindings.sessionWindow, nextWindow);
    error.textContent = '';
    bindings.onSessionChanged(bindings.sessionWindow);
    bindings.onSettingsChanged();
  };
  startInput.addEventListener('change', updateSession);
  endInput.addEventListener('change', updateSession);

  document.body.append(panel);
  let open = false;

  const close = () => {
    open = false;
    panel.hidden = true;
    anchor.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onOutsidePointerDown, true);
    document.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('resize', positionPanel);
    window.removeEventListener('scroll', positionPanel, true);
  };

  const positionPanel = () => {
    const visibleAnchor = anchor.getClientRects().length > 0
      ? anchor
      : anchor.closest('.tcw-toolbar')?.querySelector<HTMLElement>('.tcw-toolbar-more') ?? anchor;
    const anchorRect = visibleAnchor.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const left = Math.max(12, Math.min(anchorRect.right - panelRect.width, window.innerWidth - panelRect.width - 12));
    let top = anchorRect.bottom + 8;
    if (top + panelRect.height > window.innerHeight - 8) {
      top = Math.max(8, anchorRect.top - panelRect.height - 8);
    }
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  };

  function onOutsidePointerDown(event: PointerEvent): void {
    const target = event.target;
    if (target instanceof Node && (panel.contains(target) || anchor.contains(target))) return;
    close();
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      close();
      anchor.focus();
    }
  }

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    open = true;
    panel.hidden = false;
    panel.style.visibility = 'hidden';
    positionPanel();
    panel.style.visibility = '';
    anchor.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', onOutsidePointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', positionPanel);
    window.addEventListener('scroll', positionPanel, true);
  };

  anchor.setAttribute('aria-haspopup', 'dialog');
  anchor.setAttribute('aria-expanded', 'false');
  return {
    toggle,
    dispose: () => {
      close();
      panel.remove();
      anchor.removeAttribute('aria-haspopup');
      anchor.removeAttribute('aria-expanded');
    },
  };
}
