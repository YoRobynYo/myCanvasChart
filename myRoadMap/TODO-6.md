# ICT-5 — Step 1: Read-only assistant connection

## Purpose

ICT-5 is the AI Chart Assistant. It is connected to the selected chart and to whichever existing ICT models are enabled on that chart, but it is not itself a visual overlay. The existing ICT Base, ICT-1, ICT-2, and ICT-4 calculations remain the source of truth.

## Non-invasive rule

This first step must not change any existing ICT overlay, chart menu, multi-screen layout, provider, symbol, timeframe, or drawing behavior. It adds only the data boundary that a future assistant panel can use.

## Connection model

```text
Selected ChartWidget
  ├── symbol
  ├── timeframe
  ├── independent ICT state
  │     ├── ICT Base on/off
  │     ├── ICT-1 on/off
  │     ├── ICT-2 on/off
  │     └── ICT-4 on/off
  └── ICT-5 read-only context
```

ICT-5 always follows the active chart. If the user selects another screen, the assistant context changes to that screen only. No other screen is changed or read unless a later comparison feature is explicitly added.

## Proposed context type

The first code boundary should expose a plain serializable snapshot:

```ts
export type Ict5ChartContext = {
  chartIndex: number;
  provider: string;
  symbol: string;
  timeframe: string;
  activeModels: {
    base: boolean;
    ict1: boolean;
    ict2: boolean;
    ict4: boolean;
  };
};
```

The snapshot intentionally contains no secret, account, order, or trade-execution information. It is suitable for displaying in the assistant panel and later sending to an approved AI service.

## First assistant behavior

The first visible ICT-5 panel should be read-only and should answer from the snapshot:

- Which chart is selected?
- What provider, symbol, and timeframe are active?
- Which ICT models are enabled?
- Explain that the assistant is using the enabled models on this chart.

The panel must not apply chart changes in this first step.

## Later action boundary

When actions are added, they should use a separate proposal type rather than directly mutating chart state:

```ts
export type Ict5Action =
  | { type: 'set-symbol'; symbol: string }
  | { type: 'set-timeframe'; timeframe: string }
  | { type: 'toggle-model'; model: 'base' | 'ict1' | 'ict2' | 'ict4'; enabled: boolean }
  | { type: 'set-layout'; layout: string };
```

The assistant will produce a proposal first. A user confirmation will be required before an executor applies it to the selected chart.

## Mac-first implementation order

1. Add the serializable ICT-5 context type and snapshot builder.
2. Add a small read-only assistant panel connected to the selected chart.
3. Run `npm run typecheck` and `npm run build` on the Mac.
4. Test screen switching and confirm that the panel follows the selected chart.
5. Only then connect an AI provider or add confirmation-based chart actions.

## Current status

This is the design boundary only. No changes have been made to the user’s Mac project or GitHub branch. ICT-3 remains untouched and ICT-5 remains reserved for this assistant.
