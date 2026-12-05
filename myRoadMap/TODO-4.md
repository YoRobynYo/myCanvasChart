# open-charting — agreed requirements and next steps

**Last reconciled:** 2026-12-03  
**Purpose:** Current planning tracker. This version consolidates the older `TODO-1.md` and `TODO-2.md` drafts from the `project-archive` branch, the current root `TODO.md`, and later decisions confirmed in conversation. Keep older files as historical records; use this file as the current planning version.

Status labels:
- **Agreed** — a decision confirmed by the user.
- **Current / verify** — described by the user or existing notes, but check the code before changing it or claiming it is complete.
- **Draft** — a sensible first proposal, not a settled rule.
- **Parked** — not the next implementation task.

## Product direction and safety

- Keep the existing main candlestick chart experience. New analysis belongs in independent, optional layers.
- For now, this is for learning and simulated trading only. There is no real-money execution, order routing, or automatic order placement. The user may consider changing this in the future; that possibility does not authorize implementation of real-money features. Any such change requires a separate explicit decision and safety review.
- In new wording use **trade candidate**, not “buy” or “sell” instructions. Avoid “paper” in new labels and wording. Preserve existing text on locked layers unless explicitly asked to change it.
- Keep charts visual, clear, and readable. Use sparse, meaningful labels; avoid collisions and dense overlays.
- Use the project name **open-charting** only.
- Do not treat a task as complete until its tests pass and the user-requested chart appearance checks are done.

## Rules that apply to every layer

- Each layer has its own toggle, state, settings keys, labels, markers, colours, rules, and lookback. Turning one layer on must not turn on another or borrow its visible output or decision logic.
- A layer can use a shared calculation (for example, a swing-point calculation) without enabling another layer’s display. A true clone must have independent state; later edits to one clone must not silently change the other.
- Keep saved drawing data intact.
- Current visibility windows recorded in the project: ICT marks, connectors, zones, and automatic zigzag are visible over the latest **3 days**; manually drawn trendlines over **7 days**. These are visibility filters, not deletions. Keep these as defaults unless a layer has a separately agreed lookback. Do not force every layer to use the same lookback.
- For each layer, test it alone and in intended combinations. Check for hidden cross-activation, label collisions, and correct on/off behavior. Add focused regression tests. Do not mark complete before chart checks.
- For substantial changes, inspect first and report what exists. Do not ask one question at a time. Group any genuinely unresolved decisions into one short list, give recommended defaults, and wait for approval before changing code.

## Current project status — reconciled 2026-12-03

This section reflects the user's latest decisions and supersedes conflicting layer numbering, role assignments, and work-order statements in the older planning notes below. The older material remains as history and must not be treated as an active instruction where it conflicts with this update.

| Current layer | Current role | Status |
|---|---|---|
| ICT-1 | Neon market-structure swings: confirmed swing highs/lows, zigzag, and HH/LH/HL/LL labels. | Built in the Mac project; user reports it works and approved the thinner line. Preserve it while adding other layers. |
| ICT-2 | Liquidity / sweeps. | Keep existing behavior; only inspect the previously reported independence/cross-activation issue when this layer is next reviewed. Do not add the parked sweep-to-trade sequence now. |
| ICT-3 | Tori-style trendline learning overlay. | Next proposed build. Educational visuals first; exact objective line/touch/break rules to be reviewed with the user before implementation. |
| ICT-4 | Candle patterns plus supply/demand zones, to see when patterns occur at zones. | Built in the Mac project; user reports this is the current completed approach. Preserve its behavior while adding ICT-3. |
| ICT-5 | AI work. | On hold; no AI feature has been started or approved for the current phase. |

The ICT numbers in the earlier tracker do not map cleanly to the rebuilt Mac app. Use the current names and folder names (`ict-1`, `ict-3`, `ict-4`) above. Inspect the local source before mapping any older ICT-6/ICT-7 references to current modules.

### Decisions that are on hold

- The earlier **Zone → break → retest → trigger → trade candidate** workflow was tried and did not work as intended. It is on hold. Do not resume or fold it into ICT-3 without a new decision.
- ICT-5 AI is on hold. The proposed explanation notes beneath the chart are a possible non-AI educational feature; inspect the actual page layout before assuming space or implementation.
- The critical YouTube Short about random trendlines is a caution against hindsight-fitting, not proof that Tori's method is wrong. The in-depth Tori video is the reference for the proposed ICT-3 study, not a guarantee of performance.

## ICT 1 — Market Structure (built; preserve)

- The current Mac build has an independently toggleable neon swing overlay in `src/ict-models/ict-1/`.
- It shows confirmed swing highs and lows, connects them with a neon zigzag, and labels first high/low points SH/SL, then later points HH/LH and HL/LL.
- The current implementation uses a two-bar left/right confirmation window by default. The right-side bars must exist before a pivot is displayed.
- The user confirmed the chart works and approved reducing line thickness. Do not change ICT-1 behavior while building ICT-3 or ICT-4.
- ICT-3 may reuse ICT-1's swing calculation without enabling ICT-1's visible overlay or changing its state.

## ICT 2 — Liquidity / Sweeps (locked for now)

- Keep its current behavior; future enhancements below are parked, not cancelled.
- **Bug check:** ICT 2 alone has previously appeared to turn on ICT 4 colour dots, triangles, tags, and the bottom colour menu. Verify whether this still occurs. If so, record and fix it as an independence bug without changing ICT 1 or unrelated ICT 4 behavior.
- Parked future rules from the older TODO: qualify a sweep only when no earlier candle closed through the level and it is the highest high / lowest low of the previous 30 candles; draw BOS/CHoCH only when a qualifying sweep set it up; show sweep → BOS/CHoCH → retest → hold → trade; use a one-month lookback; verify alone on 5m, 15m, and 1h with screenshots.
- Do not implement this future list as part of ICT 3 or ICT 7.

## ICT-3 — Tori-style Trendline Learning Overlay (proposed next build)

### Purpose and boundaries

- ICT-3 is a separate, optional visual study inspired by Tori's in-depth trendline lesson. Its purpose is to help the user see how trendlines are formed and what price is doing around them; it is not a validated trading system.
- Preserve ICT-1 and ICT-4 as they currently work. Keep independent toggles, state, and rendering. ICT-3 may read confirmed swing points from ICT-1's calculation without displaying or enabling ICT-1.
- The previously attempted supply/demand setup sequence ending in a trade candidate is on hold. Do not implement that sequence in ICT-3. Supply/demand zones and candle patterns are currently part of ICT-4 and are used visually to see patterns at zones.
- No AI in this phase; ICT-5 AI remains on hold. No BUY/SELL instructions, orders, or automated trade decisions.

### Reference lesson and learning notes

- Tori's [in-depth lesson](https://www.youtube.com/watch?v=zai2jojP1hY) demonstrates lines anchored to sequential swing points, uses wicks, and aims to include multiple touchpoints without price piercing the line. She demonstrates top-down review across monthly, weekly, daily, 4-hour, and 1-hour charts. Her described setup checks a trendline break, pullback/retest, and a candle close; she also warns that false breaks remain possible.
- The lesson does not fully specify an objective minimum touch count or all tolerance rules. Do not invent or silently hard-code ambiguous criteria. Before implementation, present one concise proposed rule set for the user's review, including how swing anchors are selected, how much wick tolerance is allowed, what counts as a piercing/break, and whether v1 is single-timeframe or top-down.
- The [critical Short](https://www.youtube.com/shorts/GkY8ho8F3mE) draws random lines to illustrate how historical contacts can be fitted after the fact. Keep anchor-selection rules deterministic and avoid moving old anchors to make a line look better. A visually neat line or several touches is not evidence of future performance.

### Version-one scope to review before coding

- Draw candidate rising support from confirmed rising swing lows and candidate falling resistance from confirmed falling swing highs. Use wick extremes, as demonstrated in the lesson.
- Display the selected anchors and line as chart annotations. Initially present touch, break, pullback/retest, and close as observed chart states only, if the reviewed rules make them objectively detectable. Do not call them trade signals or candidates.
- Add a small notes/explanation area beneath the chart only if the existing page layout can accommodate it. First inspect the Mac app layout. Notes should explain which swings anchor a line and what has/has not happened around it, in plain language; clearly separate observation from interpretation. Do not assume the panel exists or add an AI dependency.
- Keep the first version on the selected chart timeframe unless the user approves top-down or multi-timeframe context separately. Do not add a multi-chart layout as an implicit dependency for ICT-3.

### Completion checks

- Test ICT-3 alone, ICT-1 alone, ICT-4 alone, and ICT-1 + ICT-3 + ICT-4 together; verify toggles do not cross-activate.
- Test line creation from confirmed swings, line visibility while panning/zooming, wicks and tolerated contacts, rejected/pierced lines, and any break/retest/close annotations included in the approved rules.
- Test note panel placement and chart usability if the panel is implemented.
- Run focused tests, typecheck, production build, and user visual review. Do not claim the method is profitable or validated by chart appearance.

## ICT-4 — Candle Patterns + Supply and Demand Zones (built; preserve)

- The rebuilt Mac project places candle-pattern recognition and supply/demand zones together in the current ICT-4 layer so the user can see when patterns occur at zones.
- The user reports this build is complete and working. Preserve its source, menu behavior, settings, colours, labels, and toggle while adding ICT-3.
- Do not add the failed zone → break → retest → trigger → trade-candidate workflow back into this layer; that workflow is on hold.
- If ICT-3 uses swings or other shared calculations, it must not turn on ICT-4 visuals or change ICT-4 rules.

## ICT-5 — AI (on hold)

- The user has not started AI work and has placed it on hold. Do not implement an AI feature or add an AI dependency as part of ICT-3.
- An optional deterministic notes panel beneath the chart may be considered separately to help explain chart observations. First inspect the current layout and confirm a usable place exists; do not assume the panel is already present.

## ICT 6 — Candle Characters & Names (legacy planning section; verify local mapping before use)

- Preserve ICT 6’s current patterns, candle names, colours, keys, BOS/CHoCH, attached Retest/Hold/Trade behavior, signals, and layout while implementing ICT 3 or ICT 7.
- Its own open chart checks remain; “protect it from other-layer work” does not mean declaring ICT 6 complete.
- Existing implementation notes: BOS/CHoCH, attached Retest/Hold/Trade labels, sprite-only zoom suppression, and cross-tag collision avoidance have been implemented. Bullish Trade is green (`Trade ▲`) and bearish Trade is red (`Trade ▼`); Retest and Hold retain their existing colours. Regression tests cover label spacing, zoom visibility, and tag placement. Typecheck, lint, tests, and production build passed at the time recorded below. Actual chart appearance checks remain open.
- Continue checking candle-name visibility (including Hammer and Hanging Man), BOS/CHoCH lines, step-label placement, and zoom behavior. Pattern names are primarily shape-based; do not change their context rules without a separate decision.
- ICT 7 may show candle names/structure for context, but must not use ICT 6’s Hold or Trade decisions. ICT 3 must be a separate copy with those steps removed from its copy.

## Scanner — separate workstream; do not merge by assumption

- The user reports the scanner was set up in a different terminal. Its source location and exact relationship to ICT 6 are not established by these TODO files.
- GitHub currently has a branch named `scanner`, but an inspection of its tree did not show an obvious path containing “scanner” or “scan”. This does not prove the scanner is absent; it may be named differently or kept outside this repository.
- Do not change, merge, delete, or wire the scanner into ICT 6/ICT 1 as part of ICT 3 or ICT 7 work.
- When the scanner is next reviewed, first locate its actual folder/repository/branch and report what it does. Then assess possible overlap with ICT 6 and agree ownership. No scanner decision may alter locked ICT 1.

## Chart engine evaluation — TradeCanvas (optional, separate prototype)

- The user is considering TradeCanvas because it provides a chart interface, built-in indicators, custom overlay/indicator extensions, and a two-pane grid. Its documentation describes an MIT licence; check the current licence and APIs before using it.
- This is an evaluation only, not an approved replacement or migration. Keep the existing open-charting project and its GitHub/Mac copies untouched.
- If explored, create a separate prototype/project. First verify the chart, the same market-data feed, and the user’s preferred zoom/scroll feel. Then build a two-pane layout and adapt one uncomplicated ICT visual layer as a proof of concept.
- Existing ICT rules and decisions can be reused, but chart-engine code may need adaptation because the current project uses Lightweight Charts. Do not assume layers can be copied directly or that the port will be small.
- Compare both projects using the same symbol, timeframe, feed, chart size, visible-bar range, and overlays. Do not attribute differences to rendering speed unless those conditions are comparable.
- TradeCanvas’s built-in indicators do not provide market data. MES/MNQ availability still depends on a suitable data source. Do not change or replace the current project unless the user explicitly chooses that after seeing the prototype.

## ICT 7 — Cross-market / multi-timeframe learning study (legacy proposal; parked)

### Purpose and dependencies

- ICT 7 is a separate, optional study inspired by the multi-market, multi-timeframe method described in Hannah Chan’s videos. This is a learning experiment, not a proven or guaranteed strategy.
- **Legacy dependency note:** this older proposal assigned supply/demand zones to ICT 3. In the rebuilt app, candle patterns plus supply/demand zones are in ICT-4. Reassess ICT 7 dependencies and rules if that work is resumed; do not treat the old numbering as current.
- The current app does not yet provide the two-chart split screen needed to compare markets. Add a basic two-pane layout before implementing ICT 7’s cross-market confirmation logic.
- First intended market pair: **MES** (Micro E-mini S&P 500) and **MNQ** (Micro E-mini Nasdaq-100); each should be changeable. The currently documented Coinbase adapter supports six crypto pairs, not these futures, so a compatible data source is needed. Do not silently substitute crypto or promise MES/MNQ data until a source is confirmed.
- A clone may be used as a UI reference for pane layout, but do not replace the chart engine or copy code without checking its licence.

### Two-chart layout requirements

- First version: two charts, not four.
- Each pane has its own market, timeframe, visible layers/indicators, and chart view; drawings are pane-specific where supported.
- Cross-pane syncing is optional, never forced.
- Preserve current single-chart behavior.
- Confirm available data/timeframes before promising a specific market or interval. The documented Coinbase source has 1m, 5m, 15m, 1h, 6h, and 1d candles; other intervals are locally aggregated. A 3m interval would require aggregation from 1m data and verification. Futures require a separate data source.

### ICT 7 draft study sequence

1. **Higher-timeframe context:** primarily inspect 1h swing points, ICT 3 supply/demand areas, and fair value gaps. 4h/daily may be optional context in version one.
2. **Wait for a point of interest:** if price has not reached the area, show WAITING; do not invent a setup.
3. **1m setup evidence:** look for a candle-body close through the relevant swing level as possible market-structure-shift evidence, with a same-direction fair value gap as supporting evidence.
4. **Other-market check:** show whether corresponding evidence is present, missing, or conflicting on the other pane. Do not require equal price levels or identical candle shapes across markets.
5. **3m/5m review:** allow supporting or conflicting candle/structure evidence. Check/aggregate the timeframes; do not make a particular pattern mandatory until the rule is agreed.
6. **Explain the result:** always show which conditions were found and which are missing or opposed.

### ICT 7 patterns, visuals, and boundaries

- **Agreed:** ICT 7 has its own patterns, state, rules, labels, outputs, and toggle. It must not inherit ICT 6’s Hold or Trade logic, and ICT 7 work must not alter ICT 1–6.
- It may use ICT 6’s general visual style or display candle names/structure as context. If using ICT 6 code structure as a starting point, make an independent copy, then remove ICT 6-specific Hold/Trade decisions and create ICT 7’s own pattern set. Never share mutable state or silently change ICT 6.
- No BUY/SELL labels or trading instructions. No order submission, routing, or automation.
- Suggested states, with evidence shown: **WAITING**, **SETUP FORMING**, **CONFIRMED**, **CONFLICTING**. “Confirmed” means only that the agreed conditions were observed; it does not mean a trade is safe or likely to win.
- Record examples that meet the conditions and examples that fail them.

## AI coach / screen layout (separate from ICT 7)

- AI analysis remains independently switchable and must not replace or modify the main chart.
- Existing planning idea: show candidate swing points and a discussion panel beneath the chart, with text and speech controls. Keep the chart and conversation usable together, with a vertically scrollable chart/panel column, readable text, adjustable space, and expand/restore control.
- AI-generated swing ideas must be described as uncertain, not confirmed predictions. Confirmed pivots can be explained from candle data.
- External-provider chat requires the user’s own API key; never ask the user to paste a secret into chat. A keyless, rules-based Chart Coach was proposed but has not been approved.
- Do not expand this AI work while implementing ICT 3 unless explicitly requested.

## Market data and local workflow (existing notes)

- Keep the local workflow simple; the development server uses port 5173. Provider setup is optional.
- The Coinbase live adapter is opt-in (`VITE_ADAPTER=coinbase npm run dev`) and uses public read-only market data without an API key. Do not replace the default demo feed unless asked.
- Project notes record six Coinbase crypto pairs: BTC-USD, ETH-USD, SOL-USD, BNB-USD, XRP-USD, and ADA-USD. Verify current adapters before depending on a particular pair or timeframe.
- Coinbase data is not an order execution route. Simulated trading only.

## Backup and local file workflow (current project)

- The user reported that `git status --short` in the active Mac project returned “fatal: not a git repository.” Do not run `git init` or assume Git branches are available.
- Before editing local source, preserve a separate copy of the affected files or use the user’s existing backup folder. Do not delete the original or backup copy until the replacement builds and the user confirms the chart works.
- Do not write to GitHub or substitute a public branch for the active Mac project unless the user explicitly asks.

## Current work order — reconciled 2026-12-03

1. Preserve the working ICT-1 neon swing overlay and ICT-4 candle-pattern/supply-demand layer. Do not rename or refactor them as part of ICT-3.
2. Before ICT-3 implementation, inspect the Mac project's current chart/layout, `ict-1`, and `ict-4` modules. Report what can be reused and where notes could fit. This first check is report-only.
3. Present one concise set of proposed ICT-3 trendline rules for review: wick-based swing anchors, line selection/tolerance, touch handling, what counts as a pierce or break, and v1 timeframe scope. Do not code ambiguous rules before review.
4. Once the user approves the proposed visual rules, build ICT-3 as a separate `src/ict-models/ict-3/` module with its own toggle. Reuse swing calculations without enabling ICT-1 display. Add the below-chart notes only if the current layout allows it and the user wants them.
5. Keep ICT-3 educational and observational: no AI, no trade candidate flow, no BUY/SELL prompts, and no order actions. Verify ICT-1 and ICT-4 still work independently and together with ICT-3.
6. Run focused tests, full available tests, typecheck, production build, and chart visual checks. Report actual results only.
7. Later/parked: ICT-2 cross-activation check; ICT-5 AI; the earlier zone-to-trade-candidate workflow; multi-pane/ICT-7 planning; scanner review; any broader trendline backtesting. Do not fold these into ICT-3 without a separate decision.

The older work-order and role descriptions retained elsewhere in this file are historical planning notes. This reconciled work order and the current project status above take precedence where the old wording conflicts.

## Recorded implementation history (from earlier TODO versions; verify before relying on it)

- `b01cb6a`: ICT shows only latest confirmed high/low labels in view while retaining a neon zigzag; AI structure also has an alternating neon zigzag; AI panel scrolling and expand/restore adjustments. Historical notes report typecheck, lint, 211 frontend tests, 12 backend tests, and build passed.
- `d682d4e`: opt-in Coinbase REST/WebSocket market data; six crypto pairs; 30m/4h/weekly aggregation. Historical notes report read-only conformance checks, tests, lint, typecheck, and build passed.
- `24e3912`: ICT marks/connectors/zones/automatic zigzag limited to three days before latest candle; manual trendlines use seven days; saved drawings unchanged. Historical notes report checks passed.
- ICT 6 notes: BOS/CHoCH and attached Retest/Hold/Trade; bullish Trade green and bearish Trade red; regression coverage for label spacing, zoom visibility, and tag placement. Actual chart checks remain open.
- These are historical claims copied from previous TODOs, not tests rerun while creating this document.
## Newly raised future chart ideas (December 2026)

- **Slightly faded supply/demand zones:** explore making zone fills a little more transparent so candles and price action remain easy to see. Keep this as a small visual-only adjustment; do not change zone detection or other chart behavior.
- **Vertical price zoom and recovery controls:** investigate a simple way to zoom the price scale in and out (separate from horizontal/time zoom), plus a quick fit/reset option. This is intended to help bring candles back into view after unusually large engulfing candles or extended sharp moves. Preserve the current chart and timeframe, and test carefully so normal 5m/15m viewing is not disrupted.
- **Multiple chart panels:** consider a layout control for 1, 2, 4, 6, or 8 charts, including a way to focus/full-screen one panel. Each panel should be able to keep its own symbol, timeframe, visible layers, and chart view/settings. Cross-panel syncing should be optional, not forced. Preserve the current single-chart experience; build and test a basic two-panel version first before expanding to more layouts.



## Add-On: Multi-Screen ICT Workspace and Future Data Providers

### Purpose

Add a multi-screen chart workspace that allows several independent charts to be displayed at the same time. The first version should support the trader’s main top-down workflow:

- 1-hour chart for higher-timeframe bias and market structure
- 15-minute chart for setup development and liquidity
- 5-minute chart for entry and confirmation

The normal single-chart screen must continue to support all timeframes already provided by the charting library. The multi-screen feature should be an additional workspace and must not restrict the main chart.

### Initial ICT Top-Down Layout

Create a default layout called `ICT Top-Down`.

The initial layout should contain three chart screens:

```text
Screen 1: 1H  → ICT-1
Screen 2: 15M → ICT-2
Screen 3: 5M  → ICT-4


Each screen must be independent. The user must be able to change the ICT build, symbol, provider, timeframe, or indicators on one screen without automatically changing the other screens unless synchronization has been enabled.
The initial ICT assignments are defaults only. The user must be able to replace them with any available ICT model.
Layout Selector
Add a layout icon next to the ICT-build dropdown in the chart toolbar.
When the user clicks the icon, open a dark layout picker similar in purpose to the TradingView layout menu.
The first version should support these layout choices:


1 chart
2 charts side by side
2 charts stacked vertically
3 charts in a row
3 charts stacked vertically
3 charts with one large chart and two smaller charts
4 charts in a 2 × 2 grid


The layout picker should show a simple visual icon for each arrangement. The selected layout should be clearly highlighted.
The layout control should be placed in the toolbar rather than underneath the chart because it controls the overall workspace, not a chart indicator or sub-panel.
Independent Chart Screen Configuration
Each chart screen must store its own configuration.
Use a structure similar to:

type ChartScreen = {
  id: string;
  providerId: string;
  symbol: string;
  displaySymbol?: string;
  timeframe: string;
  ictBuild?: string;
  indicators?: string[];
  chartType?: string;
  drawings?: unknown[];
};


The providerId must not be hard-coded to Binance. It should support the current providers and future providers.
Example configurations:


Binance  · BTCUSDT · 1H  · ICT-1
Binance  · BTCUSDT · 15M · ICT-2
Binance  · BTCUSDT · 5M  · ICT-4

Another possible workspace could be:
Binance  · BTCUSDT · 1H  · ICT-1
Coinbase · BTC-USD · 15M · ICT-2
Binance  · ETHUSDT · 5M  · ICT-4

Provider and Symbol Design
The application currently supports Binance and Coinbase. More providers may be added later.
Keep provider logic separate from the layout and screen logic.
Use a common provider interface similar to:


interface MarketDataProvider {
  id: string;
  name: string;

  getBars(
    symbol: string,
    timeframe: string,
    from?: number,
    to?: number
  ): Promise<Bar[]>;

  subscribeBars(
    symbol: string,
    timeframe: string,
    onBar: (bar: Bar) => void
  ): () => void;

  searchSymbols?(query: string): Promise<ProviderSymbol[]>;
}


Each provider adapter should be responsible for translating the application symbol into the format required by that provider.
For example:

Application symbol: BTC
Binance symbol:     BTCUSDT
Coinbase symbol:    BTC-USD

Do not assume that all providers use the same symbol format.
The chart layout should only request market data through the common provider interface. It should not contain Binance-specific or Coinbase-specific API logic.
Provider Selection Per Screen
Each screen should be able to select its own provider.
The screen symbol selector should display the provider and symbol clearly:

Binance · BTCUSDT
Coinbase · BTC-USD

When a new provider is added in the future, it should become available to the screen selector without requiring a rewrite of the layout system.
If a selected provider does not support a symbol or timeframe, show a clear message in that screen only. Do not allow one failed screen to stop the other charts from working.
Timeframe Rules
The primary ICT workflow uses only these default timeframes:

1H
15M
5M


The ICT Top-Down preset should open using those three timeframes.
The normal single-chart screen must remain flexible and continue to support the timeframes provided by the chart library.
The application does not need to promote unused timeframes such as 1M, 3M, 30M, 2H, 1W, or 1 month as primary quick buttons. They may remain available through the normal timeframe menu if the chart library supports them.
The three top-down timeframes should be visually easy to select.
Synchronization Controls
Add synchronization options to the layout menu.
The available synchronization settings should be:


type WorkspaceSync = {
  symbol: boolean;
  provider: boolean;
  timeframe: boolean;
  crosshair: boolean;
  timeRange: boolean;
  drawings: boolean;
};

The initial ICT Top-Down defaults should be:
Sync symbol:     On
Sync provider:   Off
Sync timeframe:  Off
Sync crosshair:  On
Sync time range: On
Sync drawings:   Off


The timeframe must be independent by default because the purpose of the layout is to compare 1H, 15M, and 5M charts.
The provider should also be independent by default. This allows the user to compare Binance and Coinbase later.
The user must be able to enable or disable each synchronization option individually.
Symbol Synchronization
When symbol synchronization is enabled:


Changing BTCUSDT to ETHUSDT on one chart
updates the other charts where the provider supports the matching symbol.

Provider synchronization must remain separate from symbol synchronization.
For example, the user may want:

Binance BTCUSDT
Coinbase BTC-USD

to represent the same underlying market while keeping each screen connected to its own provider.
If a matching symbol cannot be found on another provider, leave that screen unchanged and show a small warning rather than breaking the workspace.
Timeframe Synchronization
Timeframe synchronization must be off by default in the ICT Top-Down layout.
When enabled, changing the timeframe on one screen should update the other screens where supported.
When disabled, the default layout should remain:

1H
15M
5M

can you write out the above in a instructional way so I can copy it in 
Lite
Copy and paste the following section into myRoadMap/TODO-4.md:
Markdown

## Add-On: Multi-Screen ICT Workspace and Future Data Providers

### Purpose

Add a multi-screen chart workspace that allows several independent charts to be displayed at the same time. The first version should support the trader’s main top-down workflow:

- 1-hour chart for higher-timeframe bias and market structure
- 15-minute chart for setup development and liquidity
- 5-minute chart for entry and confirmation

The normal single-chart screen must continue to support all timeframes already provided by the charting library. The multi-screen feature should be an additional workspace and must not restrict the main chart.

### Initial ICT Top-Down Layout

Create a default layout called `ICT Top-Down`.

The initial layout should contain three chart screens:

```text
Screen 1: 1H  → ICT-1
Screen 2: 15M → ICT-2
Screen 3: 5M  → ICT-4

Each screen must be independent. The user must be able to change the ICT build, symbol, provider, timeframe, or indicators on one screen without automatically changing the other screens unless synchronization has been enabled.
The initial ICT assignments are defaults only. The user must be able to replace them with any available ICT model.
Layout Selector
Add a layout icon next to the ICT-build dropdown in the chart toolbar.
When the user clicks the icon, open a dark layout picker similar in purpose to the TradingView layout menu.
The first version should support these layout choices:
text

1 chart
2 charts side by side
2 charts stacked vertically
3 charts in a row
3 charts stacked vertically
3 charts with one large chart and two smaller charts
4 charts in a 2 × 2 grid

The layout picker should show a simple visual icon for each arrangement. The selected layout should be clearly highlighted.
The layout control should be placed in the toolbar rather than underneath the chart because it controls the overall workspace, not a chart indicator or sub-panel.
Independent Chart Screen Configuration
Each chart screen must store its own configuration.
Use a structure similar to:
ts

type ChartScreen = {
  id: string;
  providerId: string;
  symbol: string;
  displaySymbol?: string;
  timeframe: string;
  ictBuild?: string;
  indicators?: string[];
  chartType?: string;
  drawings?: unknown[];
};

The providerId must not be hard-coded to Binance. It should support the current providers and future providers.
Example configurations:
text

Binance  · BTCUSDT · 1H  · ICT-1
Binance  · BTCUSDT · 15M · ICT-2
Binance  · BTCUSDT · 5M  · ICT-4

Another possible workspace could be:
text

Binance  · BTCUSDT · 1H  · ICT-1
Coinbase · BTC-USD · 15M · ICT-2
Binance  · ETHUSDT · 5M  · ICT-4

Provider and Symbol Design
The application currently supports Binance and Coinbase. More providers may be added later.
Keep provider logic separate from the layout and screen logic.
Use a common provider interface similar to:
ts

interface MarketDataProvider {
  id: string;
  name: string;

  getBars(
    symbol: string,
    timeframe: string,
    from?: number,
    to?: number
  ): Promise<Bar[]>;

  subscribeBars(
    symbol: string,
    timeframe: string,
    onBar: (bar: Bar) => void
  ): () => void;

  searchSymbols?(query: string): Promise<ProviderSymbol[]>;
}

Each provider adapter should be responsible for translating the application symbol into the format required by that provider.
For example:
text

Application symbol: BTC
Binance symbol:     BTCUSDT
Coinbase symbol:    BTC-USD

Do not assume that all providers use the same symbol format.
The chart layout should only request market data through the common provider interface. It should not contain Binance-specific or Coinbase-specific API logic.
Provider Selection Per Screen
Each screen should be able to select its own provider.
The screen symbol selector should display the provider and symbol clearly:
text

Binance · BTCUSDT
Coinbase · BTC-USD

When a new provider is added in the future, it should become available to the screen selector without requiring a rewrite of the layout system.
If a selected provider does not support a symbol or timeframe, show a clear message in that screen only. Do not allow one failed screen to stop the other charts from working.
Timeframe Rules
The primary ICT workflow uses only these default timeframes:
text

1H
15M
5M

The ICT Top-Down preset should open using those three timeframes.
The normal single-chart screen must remain flexible and continue to support the timeframes provided by the chart library.
The application does not need to promote unused timeframes such as 1M, 3M, 30M, 2H, 1W, or 1 month as primary quick buttons. They may remain available through the normal timeframe menu if the chart library supports them.
The three top-down timeframes should be visually easy to select.
Synchronization Controls
Add synchronization options to the layout menu.
The available synchronization settings should be:
ts

type WorkspaceSync = {
  symbol: boolean;
  provider: boolean;
  timeframe: boolean;
  crosshair: boolean;
  timeRange: boolean;
  drawings: boolean;
};

The initial ICT Top-Down defaults should be:
text

Sync symbol:     On
Sync provider:   Off
Sync timeframe:  Off
Sync crosshair:  On
Sync time range: On
Sync drawings:   Off

The timeframe must be independent by default because the purpose of the layout is to compare 1H, 15M, and 5M charts.
The provider should also be independent by default. This allows the user to compare Binance and Coinbase later.
The user must be able to enable or disable each synchronization option individually.
Symbol Synchronization
When symbol synchronization is enabled:
text

Changing BTCUSDT to ETHUSDT on one chart
updates the other charts where the provider supports the matching symbol.

Provider synchronization must remain separate from symbol synchronization.
For example, the user may want:
text

Binance BTCUSDT
Coinbase BTC-USD

to represent the same underlying market while keeping each screen connected to its own provider.
If a matching symbol cannot be found on another provider, leave that screen unchanged and show a small warning rather than breaking the workspace.
Timeframe Synchronization
Timeframe synchronization must be off by default in the ICT Top-Down layout.
When enabled, changing the timeframe on one screen should update the other screens where supported.
When disabled, the default layout should remain:
text

1H
15M
5M

Crosshair and Time-Range Synchronization
Crosshair synchronization should allow the crosshair time to appear across all screens.
Time-range synchronization should allow zooming and horizontal scrolling on one chart to move the other charts to the same time region.
These features are especially useful for comparing the same market across 1H, 15M, and 5M.
If two providers return slightly different timestamps or candle boundaries, the system should match charts by time as closely as possible without blocking rendering.
Drawings and ICT Layers
Each screen must be able to have its own ICT build and indicators.
Examples:

1H  → ICT-1 structure and liquidity
15M → ICT-2 setup and displacement
5M  → ICT-4 entry and confirmation

can you write out the above in a instructional way so I can copy it in 
Lite
Copy and paste the following section into myRoadMap/TODO-4.md:
Markdown

## Add-On: Multi-Screen ICT Workspace and Future Data Providers

### Purpose

Add a multi-screen chart workspace that allows several independent charts to be displayed at the same time. The first version should support the trader’s main top-down workflow:

- 1-hour chart for higher-timeframe bias and market structure
- 15-minute chart for setup development and liquidity
- 5-minute chart for entry and confirmation

The normal single-chart screen must continue to support all timeframes already provided by the charting library. The multi-screen feature should be an additional workspace and must not restrict the main chart.

### Initial ICT Top-Down Layout

Create a default layout called `ICT Top-Down`.

The initial layout should contain three chart screens:

```text
Screen 1: 1H  → ICT-1
Screen 2: 15M → ICT-2
Screen 3: 5M  → ICT-4

Each screen must be independent. The user must be able to change the ICT build, symbol, provider, timeframe, or indicators on one screen without automatically changing the other screens unless synchronization has been enabled.
The initial ICT assignments are defaults only. The user must be able to replace them with any available ICT model.
Layout Selector
Add a layout icon next to the ICT-build dropdown in the chart toolbar.
When the user clicks the icon, open a dark layout picker similar in purpose to the TradingView layout menu.
The first version should support these layout choices:
text

1 chart
2 charts side by side
2 charts stacked vertically
3 charts in a row
3 charts stacked vertically
3 charts with one large chart and two smaller charts
4 charts in a 2 × 2 grid

The layout picker should show a simple visual icon for each arrangement. The selected layout should be clearly highlighted.
The layout control should be placed in the toolbar rather than underneath the chart because it controls the overall workspace, not a chart indicator or sub-panel.
Independent Chart Screen Configuration
Each chart screen must store its own configuration.
Use a structure similar to:
ts

type ChartScreen = {
  id: string;
  providerId: string;
  symbol: string;
  displaySymbol?: string;
  timeframe: string;
  ictBuild?: string;
  indicators?: string[];
  chartType?: string;
  drawings?: unknown[];
};

The providerId must not be hard-coded to Binance. It should support the current providers and future providers.
Example configurations:
text

Binance  · BTCUSDT · 1H  · ICT-1
Binance  · BTCUSDT · 15M · ICT-2
Binance  · BTCUSDT · 5M  · ICT-4

Another possible workspace could be:
text

Binance  · BTCUSDT · 1H  · ICT-1
Coinbase · BTC-USD · 15M · ICT-2
Binance  · ETHUSDT · 5M  · ICT-4

Provider and Symbol Design
The application currently supports Binance and Coinbase. More providers may be added later.
Keep provider logic separate from the layout and screen logic.
Use a common provider interface similar to:
ts

interface MarketDataProvider {
  id: string;
  name: string;

  getBars(
    symbol: string,
    timeframe: string,
    from?: number,
    to?: number
  ): Promise<Bar[]>;

  subscribeBars(
    symbol: string,
    timeframe: string,
    onBar: (bar: Bar) => void
  ): () => void;

  searchSymbols?(query: string): Promise<ProviderSymbol[]>;
}

Each provider adapter should be responsible for translating the application symbol into the format required by that provider.
For example:
text

Application symbol: BTC
Binance symbol:     BTCUSDT
Coinbase symbol:    BTC-USD

Do not assume that all providers use the same symbol format.
The chart layout should only request market data through the common provider interface. It should not contain Binance-specific or Coinbase-specific API logic.
Provider Selection Per Screen
Each screen should be able to select its own provider.
The screen symbol selector should display the provider and symbol clearly:
text

Binance · BTCUSDT
Coinbase · BTC-USD

When a new provider is added in the future, it should become available to the screen selector without requiring a rewrite of the layout system.
If a selected provider does not support a symbol or timeframe, show a clear message in that screen only. Do not allow one failed screen to stop the other charts from working.
Timeframe Rules
The primary ICT workflow uses only these default timeframes:
text

1H
15M
5M

The ICT Top-Down preset should open using those three timeframes.
The normal single-chart screen must remain flexible and continue to support the timeframes provided by the chart library.
The application does not need to promote unused timeframes such as 1M, 3M, 30M, 2H, 1W, or 1 month as primary quick buttons. They may remain available through the normal timeframe menu if the chart library supports them.
The three top-down timeframes should be visually easy to select.
Synchronization Controls
Add synchronization options to the layout menu.
The available synchronization settings should be:
ts

type WorkspaceSync = {
  symbol: boolean;
  provider: boolean;
  timeframe: boolean;
  crosshair: boolean;
  timeRange: boolean;
  drawings: boolean;
};

The initial ICT Top-Down defaults should be:
text

Sync symbol:     On
Sync provider:   Off
Sync timeframe:  Off
Sync crosshair:  On
Sync time range: On
Sync drawings:   Off

The timeframe must be independent by default because the purpose of the layout is to compare 1H, 15M, and 5M charts.
The provider should also be independent by default. This allows the user to compare Binance and Coinbase later.
The user must be able to enable or disable each synchronization option individually.
Symbol Synchronization
When symbol synchronization is enabled:
text

Changing BTCUSDT to ETHUSDT on one chart
updates the other charts where the provider supports the matching symbol.

Provider synchronization must remain separate from symbol synchronization.
For example, the user may want:
text

Binance BTCUSDT
Coinbase BTC-USD

to represent the same underlying market while keeping each screen connected to its own provider.
If a matching symbol cannot be found on another provider, leave that screen unchanged and show a small warning rather than breaking the workspace.
Timeframe Synchronization
Timeframe synchronization must be off by default in the ICT Top-Down layout.
When enabled, changing the timeframe on one screen should update the other screens where supported.
When disabled, the default layout should remain:
text

1H
15M
5M

Crosshair and Time-Range Synchronization
Crosshair synchronization should allow the crosshair time to appear across all screens.
Time-range synchronization should allow zooming and horizontal scrolling on one chart to move the other charts to the same time region.
These features are especially useful for comparing the same market across 1H, 15M, and 5M.
If two providers return slightly different timestamps or candle boundaries, the system should match charts by time as closely as possible without blocking rendering.
Drawings and ICT Layers
Each screen must be able to have its own ICT build and indicators.
Examples:
text

1H  → ICT-1 structure and liquidity
15M → ICT-2 setup and displacement
5M  → ICT-4 entry and confirmation

Drawings should be independent by default.
Add an optional Sync drawings setting. Drawing synchronization should only occur when the screens use the same symbol or a confirmed equivalent symbol.
ICT layers should remain separate from the layout system. The layout system should know which ICT build is assigned to each screen, but it should not contain the calculation logic for the ICT models.
Existing ICT models should continue to live in:

src/ict-models/ict-1
src/ict-models/ict-2
src/ict-models/ict-4

New ICT models should be added using the same model registration pattern.
Saved Workspace State
Save the current workspace locally so it can be restored when the application is reopened.
The saved state should include:

Selected layout
Screen order
Provider for each screen
Symbol for each screen
Timeframe for each screen
ICT build for each screen
Indicators for each screen
Synchronization settings
Active screen

type WorkspaceState = {
  version: 1;
  name: string;
  layout: string;
  activeScreen: number;
  screens: ChartScreen[];
  sync: WorkspaceSync;
};


Use a version number so the saved workspace can be migrated later if the data structure changes.
Suggested local storage key:

myCanvasChart.workspace

Responsive Behavior
On large screens, display all selected chart screens according to the chosen layout.
On smaller screens, reduce the number of visible charts or provide tabs for switching between screens. Do not force three very small charts onto a phone-sized display.
The selected ICT build, symbol, provider, and timeframe must remain visible when switching between screens.
Development Order
Implement the feature in the following order:

    Create the ChartScreen and WorkspaceState types.
    Separate provider selection from chart layout logic.
    Add the three-screen ICT Top-Down preset.
    Configure the default 1H, 15M, and 5M timeframes.
    Add independent ICT build selection for each screen.
    Add the layout picker icon and visual layout menu.
    Add symbol, crosshair, and time-range synchronization.
    Add optional provider, timeframe, and drawing synchronization.
    Add local workspace persistence.
    Add responsive behavior for smaller screens.
    Test with Binance and Coinbase.
    Leave the provider interface ready for future exchanges.

Acceptance Criteria
The feature is complete when:

    The normal single-chart mode still works as before.
    The user can open the ICT Top-Down preset.
    The preset displays 1H, 15M, and 5M charts.
    Each screen can use a different ICT build.
    Each screen can use its own provider and symbol.
    Binance and Coinbase can both be selected where supported.
    The timeframes remain independent by default.
    Symbol synchronization can be turned on or off.
    Crosshair and time-range synchronization work across the charts.
    A future provider can be added through a new adapter without rewriting the layout system.
    The workspace restores its layout and screen settings after the application is reopened.
    A provider error in one screen does not stop the other screens from working.


    This section can be added as an **“Add-On”** near the end of `TODO-4.md`, or it can be placed under the existing section that covers chart layouts, ICT models, or future provider support.

    







