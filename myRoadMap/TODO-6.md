# TODO-6 — Velanta AI Connection (Read-only MVP)

## Purpose

Connect the existing Velanta sidebar to one real AI service so Robyn can ask questions inside the chart app. Keep the assistant read-only at first. The chart grid, ICT calculations, and market-data display must keep working if the AI service is unavailable, rate-limited, or out of usage.

This is a design plan. No AI provider or model has been selected or connected yet.

## Current state

The tested `feature/ict-multi-screen` branch is at commit `d3bfff6`.

The app already has:

- A Velanta sidebar that stays in the chart workspace beside the charts.
- Context for every visible chart, including provider, symbol, timeframe, enabled ICT models, and which chart is active.
- A 1.5-second grace period for chart-context refreshes, with a visible update status and question queuing during the wait.
- Tested single-, two-, and three-chart layouts.

The assistant still returns preset preview replies. It does not yet call an AI provider, receive full candle data, or receive machine-readable ICT calculations.

## Core reliability rules

1. ICT calculations and chart rendering remain deterministic application code; the AI explains or compares the supplied evidence rather than deciding whether the calculations are correct.
2. Version 1 is read-only. It cannot change a chart, place or modify an order, or execute trades.
3. If the provider times out, rejects a request, or reports a quota/usage limit, show a clear unavailable message. Never silently switch to a weaker model or invent a fallback analysis.
4. AI availability must not affect charts, overlays, layout changes, or chart data.
5. Do not promise unlimited free access. Before choosing a provider, record its usage limits, data handling, sign-in requirements, and any cost.

## Proposed request path

```text
Velanta panel in browser
  -> POST /api/assistant with question + a fresh, bounded chart-context snapshot
  -> small Node.js server running with the local app on Robyn's Mac
  -> one explicitly selected provider adapter (AI API or supported MCP service)
  -> read-only text response + status
  -> Velanta panel
```

The browser must not contain provider API keys, OAuth refresh tokens, or server credentials. Store credentials in the server environment or an appropriate local secret store. If a remote AI/MCP service is selected, disclose that request text and the chart context included in the request leave the Mac and are sent to that service. Local chart-data requests to Coinbase are a separate existing network connection.

The first connection should use one provider adapter only. The adapter boundary should keep UI code independent of provider-specific request formats, without implementing silent multi-provider fallback.

## Context sent to the AI

At submit time, create an immutable snapshot after the existing 1.5-second refresh window. Start with the metadata already available:

- All currently open charts and their stable chart numbers.
- Active chart number.
- Provider, symbol, and timeframe per chart.
- Enabled ICT overlays per chart: ICT Base, ICT-1, ICT-2, and ICT-4.

Only add recent OHLC candles after inspecting the chart library's data API and defining a bounded bar count. Do not send screenshots by default. Later, ICT indicators can expose structured evidence—signal type, direction, level, timestamp, and confirmation status—so answers can refer to actual calculations. The user's candle book is a later, separate reference step, after the AI connection is stable.

Do not include API secrets, account credentials, private portfolio data, or unrelated local files in the initial context.

## Provider investigation gate

The preferred first candidate to investigate is the official LuxAlgo MCP/Quant integration because it may expose some Quant capabilities. Do not assume it is a general-purpose Quant chat API. Before implementation, verify:

- Which official tools are actually available to this project, and whether they can work with TradeCanvas charts rather than only Vela charts.
- Whether a general read-only explanation/chat flow is supported, or only specific tools such as Pine Script generation.
- LuxAlgo sign-in/OAuth requirements and whether Robyn's plan permits the intended usage.
- Usage limits, how quota exhaustion is reported, and the provider's data handling.

If it cannot answer the required TradeCanvas questions, stop and present the limitation before choosing another route. Robyn has previously tested local models and free-tier AI services and found their outputs too unreliable or usage-limited for this work; do not make those the primary implementation without a new, explicit decision and a test against her examples.

## Implementation and test phases

### Phase 0 — Provider feasibility

Document the chosen route, supported requests, sign-in, usage limits, and data flow. No secrets or provider dependency are added to the browser bundle. No account connection is performed without Robyn's approval.

### Phase 1 — Local server boundary

Add a small local Node endpoint for assistant requests. Validate request size and required fields, keep secrets server-side, set reasonable timeouts, and normalize success, unavailable, authentication, and quota errors. Do not log full prompts or chart data by default.

### Phase 2 — Read-only model request

Connect the provider adapter to the endpoint. Send the user's question and the bounded chart snapshot. Preserve the conversation UI and show an explicit loading state. The provider response is text only; do not accept tool calls that mutate the chart or trade.

### Phase 3 — Evaluation with Robyn

Build a small set of approved questions and expected evidence from Robyn's own examples. Test:

- One, two, and three visible charts; active-chart switching; symbol and timeframe changes; and ICT state per chart.
- Compare-all-chart questions and questions about one named chart.
- User-understood concepts: supply/demand, HH/HL/LL, prior-day high/low retests, candle behavior, BOS, and CHoCH.
- Questions about swing highs/lows, FVG/iFVG, and liquidity, with uncertainty clearly stated when the context does not contain enough evidence.
- Provider timeout and quota exhaustion. Confirm the error is clear and no chart state changes.

Do not approve more capability based on a few fluent answers. Compare against the expected facts and chart evidence.

### Phase 4 — Add the book as a reference

Only after the real AI connection is stable, extract and organize the PDF content Robyn chooses to provide. Retrieve only the relevant passages for a question, preserve source/page references where possible, and test against her definitions of candles, patterns, morning/evening stars, supply/demand zones, and the ten important candles.

### Phase 5 — Future actions (not part of this MVP)

Any future chart action must be represented as a clear proposal and require Robyn's explicit confirmation before execution. Trading/order execution remains out of scope unless separately designed and approved.

## Completion criteria

The read-only connection is ready for further work when:

- A real provider response appears in the existing Velanta sidebar for supported questions.
- All chart context is current after the 1.5-second grace period and includes the correct active chart.
- Existing chart layouts and ICT overlays still work when the provider is unavailable.
- Timeouts and quota errors are explicit; there is no silent fallback or fabricated answer.
- Test questions are evaluated against chart/ICT evidence Robyn has approved.
- The provider, limits, data flow, and privacy implications are documented.
