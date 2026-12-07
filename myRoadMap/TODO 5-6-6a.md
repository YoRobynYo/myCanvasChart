# TODO-5: Multi-Screen ICT Workspace

## Purpose

Build a multi-screen chart workspace where every selected chart window works consistently and has access to the complete ICT menu.

The initial workspace uses three independent charts:

```text
Chart 1: 1H
Chart 2: 15M
Chart 3: 5M
```

The timeframes are defaults only. Each chart can later be changed independently.

## Current project location

The active Mac project is:

```text
/Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-clean-test
```

The roadmap files are stored in:

```text
/Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-clean-test/myRoadMap
```

The active Git branch is:

```text
feature/ict-multi-screen
```

## Completed work

### Multi-screen chart grid

The single chart was extended into a multi-screen chart grid using the TradeCanvas grid system.

The initial layout contains three screens:

```text
1H | 15M | 5M
```

The layout menu can change the arrangement to other supported layouts, including one chart, two charts, three charts, and a 2 x 2 layout.

### Independent screens

The screens are independent by default.

Changing one screen must not change the other screens:

- Symbol changes are independent.
- Timeframe changes are independent.
- Horizontal scrolling is independent.
- Zooming is independent.
- Crosshairs are independent.
- Drawings are independent.
- Replay is independent.

Workspace synchronization is currently disabled so the behavior is easier to understand while the feature is being built.

### ICT menu on every screen

Every chart window receives its own ICT dropdown.

Each ICT dropdown provides access to all currently available models:

```text
ICT Base
ICT 1 — Neon Swings
ICT 2 — Previous-Day Break & Retest
ICT 4 — Candle Names & Zones
```

The ICT models are not restricted to a particular timeframe or screen.

For example, the user can choose:

```text
1H  → ICT-4
15M → ICT-1
5M  → ICT-2
```

or enable more than one ICT model on the same screen.

### Independent ICT state

Turning an ICT model on or off on one chart must not change the ICT state on the other charts.

Example:

```text
ICT-1 on the 1H chart: On
ICT-1 on the 15M chart: Off
ICT-1 on the 5M chart: On
```

### Clean chart startup

EMA 50 and RSI 14 are no longer added automatically when the charts open.

The charts start clean. Indicators can still be added manually through the chart Indicators menu.

### Provider currently in use

The current working branch uses the Coinbase adapter and Coinbase USD symbols such as:

```text
BTC-USD
ETH-USD
SOL-USD
```

The provider interface should remain separate from the multi-screen layout so Binance and future providers can be added later.

### Backup status

The latest working branch is backed up on GitHub:

```text
feature/ict-multi-screen
```

The project currently has a clean working tree after the latest commit and push.

Historical patches are stored inside:

```text
myCanvasChart-clean-test/patches
```

Do not reapply patches that have already been committed.

## Current ICT menu requirement

Every selected chart window must work the same way.

When the user selects a chart, that chart must provide its own ICT dropdown. The dropdown must remain available when switching between screens and layouts.

Each screen must be able to:

1. Open its ICT dropdown.
2. View all available ICT models.
3. Enable or disable ICT Base independently.
4. Enable or disable ICT-1 independently.
5. Enable or disable ICT-2 independently.
6. Enable or disable ICT-4 independently.
7. Enable multiple ICT models at the same time.
8. Change its symbol without changing other screens.
9. Change its timeframe without changing other screens.

## Remaining work

### 1. Verify every layout

Test the ICT dropdown in all supported layouts:

- One chart.
- Two charts side by side.
- Two charts stacked.
- Three charts.
- 2 x 2 charts.
- Layouts that hide or restore charts.

Confirm that every visible chart has its own ICT dropdown.

### 2. Verify screen switching

Select each chart in turn and confirm:

- The selected chart can open its ICT dropdown.
- The dropdown does not disappear when another chart is selected.
- Opening Watchlist, Objects, Settings, or other menus does not permanently remove the ICT dropdown.
- Closing another menu restores normal access to the ICT dropdown.

### 3. Add clear screen identification

Add a small, non-intrusive screen label showing:

```text
Provider · Symbol · Timeframe
```

Example:

```text
Coinbase · BTC-USD · 1H
```

This should be added only after ICT menu access is stable.

### 4. Preserve ICT state when changing layouts

If a chart is temporarily hidden because the layout is reduced, its ICT settings should be preserved when it becomes visible again.

Example:

```text
ICT-1 was enabled on the 1H chart.
The layout changes to one chart.
The layout returns to three charts.
ICT-1 should still be enabled on the 1H chart.
```

### 5. Add workspace persistence

Save and restore:

- Layout arrangement.
- Screen order.
- Provider.
- Symbol.
- Timeframe.
- ICT model states for each screen.
- Indicator states for each screen.

Use a versioned workspace state so the format can be updated later.

### 6. Add optional synchronization later

Do not enable synchronization by default.

If synchronization is added later, make each setting an explicit opt-in:

```text
Sync symbol
Sync timeframe
Sync crosshair
Sync time range
Sync drawings
```

Independent screens remain the default.

### 7. Add future providers

Keep the chart grid independent from provider code.

The current providers are intended to include:

```text
Coinbase
Binance
```

Additional providers can be added later through provider adapters without rewriting the screen layout or ICT menu system.

## Testing checklist

Before committing future multi-screen changes, run:

```bash
npm run typecheck
npm run build
```

The old ICT-4 test path may still refer to an earlier folder name. The current model folder uses:

```text
src/ict-models/ict-4
```

Do not change that test path as part of unrelated layout work.

After a successful change:

```bash
git status
git add src myRoadMap/TODO-5.md
git commit -m "Describe multi-screen ICT workspace"
git push origin feature/ict-multi-screen
```

The working tree should finish clean and the branch should report that it is up to date with the GitHub remote.

## Definition of complete

The multi-screen ICT workspace is complete when:

- Every visible screen has the same ICT dropdown.
- Every screen can access every available ICT model.
- ICT model state is independent per screen.
- Changing one screen does not change another screen.
- The ICT dropdown remains available after selecting other screens and menus.
- The chart layout can change without losing ICT state.
- The normal single-chart mode continues to work.
- The project builds successfully.
- The complete source and roadmap are committed and pushed to GitHub.


... that was todo 5 

... now we look at todo 6 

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


... now we have todo 6a ... 
this is updated ... 



---

## Velanta AI Chart Assistant — latest update

### Agreed interface

Velanta is a Vela/Quant-inspired assistant built into the existing `myCanvasChart` application. It is not another visual ICT overlay and it is not LuxAlgo’s hosted Quant service.

The agreed top control layout is:

```text
[M/S] [AI] [Replay] ...
```

`M/S` remains the existing multi-screen/layout control. The compact `AI` button opens the Velanta menu. The menu contains an `AI` item that opens or closes the assistant column.

Velanta remains connected to whichever existing ICT models are active on the selected chart:

- ICT Base
- ICT-1 — Neon Swings
- ICT-2 — Previous-Day Break & Retest
- ICT-4 — Candle Names & Zones

The ICT dropdown remains separate and continues to control the visual ICT models.

### Frontend progress

The first Velanta frontend has been added and successfully passed the TypeScript check and Vite production build. It includes:

- A Velanta assistant panel module.
- A compact AI toolbar control.
- An AI menu item for opening and closing the panel.
- Selected-chart context showing provider, symbol, timeframe, and active ICT models.
- Independent multi-screen tracking.
- A read-only local question/response preview.
- Chart resizing when the assistant column is open.

### Current visual issue

The Mac source now contains the intended values:

```ts
text: 'AI'
```

and:

```css
inset: 54px auto 0 0;
```

However, the running browser still appears to show the older arrangement. The next task is to inspect the live Vite/browser rendering rather than apply another broad patch.

The assistant column must begin below the chart toolbar and symbol row, aligned with the chart area where the BTC symbol is shown. It must not cover the M/S, AI, Replay, symbol, timeframe, or other chart controls.

### Next steps

1. Confirm the live Mac rendering of `[M/S] [AI] [Replay]`.
2. Confirm the assistant column opens below the toolbar.
3. Confirm the panel follows the selected chart in multi-screen mode.
4. Keep the first real AI connection read-only.
5. Add confirmation-based chart actions only after the read-only assistant works.

ICT-3 remains untouched and reserved for the future trending layer based on the user’s Torri Trades reference.

