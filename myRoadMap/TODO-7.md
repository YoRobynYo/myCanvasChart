# TODO-7 — Velanta and LuxAlgo: Work Completed and Remaining

**Updated:** 2026-12-08  
**Working branch:** `feature/velanta-ai-connection`  
**Latest implementation commit before this handover update:** `502bd25` — Add manual clipboard handoff for chart screenshots
**Previous handover commit:** `3a2d738` — Document Velanta AI progress and remaining work

This file is the one-page handover for the AI-connection work so far. The detailed implementation and feasibility notes remain in [TODO-6 — Velanta AI Connection](TODO-6%20%E2%80%94%20Velanta%20AI%20Connection.md) and the [local development guide](../docs/velanta-luxalgo-local-dev.md).

## What is completed

### 1. Protected chart and multiscreen work

- The AI work is on its own `feature/velanta-ai-connection` branch, based on the tested multiscreen version. It has not been merged into `feature/ict-multi-screen`.
- The user's Mac AI worktree and the tested multiscreen branch have not been changed by the latest cloud work. The separate Mac backup branch `backup/mac-full-snapshot-2026-12-07` was previously pushed as a safety snapshot.
- The existing Velanta multi-chart context is preserved: open-chart list, selected/active chart, symbol, timeframe, ICT layer state, and the 1.5-second context-refresh grace period. Questions submitted during a refresh stay queued. The chart context is shown in Velanta but is not added to the public Library request.

### 2. LuxAlgo connection feasibility and limits

- The official public LuxAlgo MCP endpoint was tested. Velanta's local development bridge uses only `library_search` and `library_get_concept`; a Fair Value Gap lookup returned public reference material. The result is Library source material, not Quant's general chart-analysis response.
- The local Vite bridge is development-only. It checks status, bounds the question length and request, times out, reports failures, and has no silent provider fallback. The typed question leaves the local app for LuxAlgo. The chart, overlays, screenshots, candles, and OHLC data are not sent by this Library lookup.
- Official LuxAlgo material reviewed includes Quant screenshot guidance, the MCP tool catalog/source, and the webhook documentation. `chart_peek` reads a chart already open in Vela; the documented Quant Pine-script tool takes a text prompt. The webhook sends alerts outward to a receiver configured by the user. The material reviewed does **not** document an external TradeCanvas-image-to-Quant chat endpoint. No webhook was configured and no undocumented API or account action was attempted.
- Therefore the confirmed image workflow remains manual: capture the chart, then choose to paste or attach it in Quant. Robyn manually attached a TradeCanvas image in Quant, which identified visible Engulfing, Shooting Star, and Hanging Man labels as well as CHoCH and demand annotations. Velanta did not transmit that image.

### 3. Chart screenshot workflow

- **Capture active chart** uses TradeCanvas's native `screenshotBlob()` to capture the active chart's canvas output, not the browser window or whole page. Velanta shows a local preview using a temporary `blob:` URL; clearing the preview revokes it.
- The preview retains **Download image to attach to Quant**. The download stays on the user's machine until the user separately selects it in Quant.
- The new **Copy image to paste into Quant** action writes the PNG to the operating system clipboard only after an explicit click. It replaces the existing clipboard contents. It does not paste into Quant, call a Quant endpoint, or upload the screenshot. The user decides whether to paste and submit it in Quant. If clipboard support or permission fails, the UI reports that and keeps Download available.
- A sandbox-browser smoke test captured the active BTC-USD chart and successfully copied its PNG. That browser reported a secure context and PNG clipboard support. This is evidence for the sandbox browser only; it does not establish behavior in Firefox or Brave on Robyn's Mac.
- Clipboard writing is secure-context-only and browser policies vary. `http://localhost` is a secure context in browsers; HTTPS is required for non-local hosted origins. Official references: [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API), [Clipboard.write](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write), [ClipboardItem](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem), and [secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts).

### 4. Validation and Mac status

- Fresh sandbox verification on 2026-12-08 at the current branch revision passed: `npm ci` (0 vulnerabilities), `npm test` (4/4), `npm run typecheck`, `npm run build`, and `git diff --check`. This is automated sandbox validation, not Mac validation.
- The user previously ran tests, typecheck, and build successfully in the separate Mac AI worktree before the clipboard-copy addition. The latest clipboard implementation has **not** been copied to or tested in that Mac worktree.
- The Mac worktree is not available in this sandbox, so no Mac files, browser settings, or clipboard were inspected or changed. The Mac Firefox/Brave and manual Quant-paste checks below remain outstanding.
- The current AI-branch changes are confined to `feature/velanta-ai-connection`; the protected `feature/ict-multi-screen` branch remains untouched.

## What remains to complete

1. **Verify clipboard copy on the Mac in Firefox.** In the separate AI worktree, run the app on `localhost`; open Velanta, capture the active chart, click Copy, switch to Quant, paste, and confirm the image appears. Submit it only if you want Quant to analyze it. Confirm that Download still works as a fallback.
2. **Repeat the same check in Brave.** Clipboard permissions and image-paste behavior can differ by browser/version. If Copy fails in either browser, keep using Download and record the exact browser message/version before changing code.
3. **Run the project checks in the updated Mac AI worktree** after the latest branch is brought over: `npm test`, `npm run typecheck`, and `npm run build`. Do not copy this change into `myCanvasChart-clean-test` or merge it into the multiscreen branch yet.
4. **Recheck active-chart capture and multiscreen context** on the updated AI branch: single, double, and triple layouts; change selected chart, symbol, timeframe, and enabled ICT layers; confirm the correct active chart is captured and the 1.5-second context refresh remains intact.
5. **Exercise the queued-question timing case.** Submit a Library question while the 1.5-second context refresh is showing. Confirm it waits and then returns a result, and confirm no chart context is sent with the query.
6. **Add the candle PDF later, not now.** After the screenshot handoff and reference lookup are stable, make the PDF available in the project, then plan and test retrieval, source attribution, and answers grounded in the book. Do not add it to this initial connection before those tests.
7. **Keep direct Quant integration on hold** unless LuxAlgo publishes an official documented tool or endpoint that accepts an external chart image into Quant. Do not use the alert webhook as an inbound image/chat service or claim Vela's `chart_peek` reads TradeCanvas.
8. **Keep this AI work on its separate branch.** Do not merge it into `feature/ict-multi-screen` or other branches; the separation is intentional. Any later use of this branch in a Mac working copy is independent of merging and should happen only after the Mac checks above.

## Current user-facing reality

Velanta currently provides public LuxAlgo Library lookups and local chart context. It does **not** send TradeCanvas screenshots or chart data into Quant and does not itself analyze chart images. Quant can analyze the screenshot after Robyn manually pastes or attaches it and submits it there. This is the working, tested path; the direct app-to-Quant route remains undocumented and unimplemented.
