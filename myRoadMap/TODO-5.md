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
