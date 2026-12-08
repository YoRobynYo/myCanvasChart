# TODO-6 — Velanta AI Connection

## Purpose

Explore a real external connection for Velanta without destabilizing the tested chart and multiscreen work. Keep the first experiment read-only. A reference lookup is not the same thing as an AI model answering questions about TradeCanvas charts.

## Protected baseline

The implementation is on the dedicated `feature/velanta-ai-connection` branch, based on the tested multiscreen version at `d3bfff6`. Continue the AI-connection work on this branch; other branches remain independent.

The existing chart experience includes the Velanta sidebar in the chart workspace, context for every open chart, active-chart identification, enabled ICT overlay state, and a 1.5-second context refresh with queued questions. Preserve that behavior. The LuxAlgo reference request must not alter charts, overlays, or trading state.

## Provider feasibility findings

The official public LuxAlgo MCP endpoint at `https://mcp.luxalgo.com/mcp` was tested with the standard Model Context Protocol SDK. Its public `library_search` and `library_get_concept` tools returned search results for Fair Value Gap and a concept explanation.

The current Velanta prototype uses only public Library lookup tools; it is not itself Quant. LuxAlgo's current MCP catalog has expanded since the original prototype was built: the hosted standard MCP address documents `chart_peek` for reading a chart that is already open in Vela, and Quant tools for generating Pine scripts from text prompts. These are LuxAlgo-hosted MCP features and are distinct from the local Library-only bridge in this branch. No account tool or Quant action has been invoked from this prototype.

The public reference connection sends the typed question, plus a fixed generic lookup-purpose string, from the local development server to LuxAlgo. It does not send TradeCanvas chart metadata, ICT state, screenshots, candles, or OHLC data. No authentication credentials have been added. Official Quant documentation confirms screenshot upload/paste in Quant. The MCP catalog also documents `chart_peek`, which can return a picture and chart details for the user's open Vela chart, and `quant_generate_pine_script`, which generates code from a prompt. It does not document a tool that accepts an arbitrary screenshot from TradeCanvas and submits it to a Quant chat. The alert webhook feature sends alerts outward to a URL the user configures; it is not an inbound screenshot/chat endpoint. See [Quant screenshot instructions](https://docs.luxalgo.com/platform/quant/indicators), [MCP tool catalog](https://github.com/LuxAlgo/luxalgo-mcp-server/blob/main/docs/tools.md), and [webhook guide](https://docs.luxalgo.com/platform/ai-strategy-alerts/webhooks). Therefore the tested manual image attachment in Quant remains the supported route for this TradeCanvas screenshot unless LuxAlgo documents a direct integration.

## Current implementation

The panel now submits a reference lookup to `/api/luxalgo/reference` and checks `/api/luxalgo/status`. The user interface labels results as LuxAlgo Library material, states that it is not AI-generated chart analysis, and explains that the typed question leaves the local app while chart context does not. It renders returned text safely and only links to HTTPS pages on `www.luxalgo.com`.

The local Vite middleware uses `@modelcontextprotocol/sdk` and only calls the public `library_search` and `library_get_concept` tools. Request bodies and question length are bounded, requests time out, tool/endpoint failures return a clear unavailable response, and no provider fallback is used. The bridge is enabled only by `vite.config.luxalgo.ts` and the development `npm run dev` script. It is not part of the static production app. This does not automatically expose every tool now listed on LuxAlgo's hosted MCP service.

The existing multiscreen context is still displayed locally in Velanta. It is refreshed after the existing 1.5-second grace period, and a submitted question waits in the existing queue while that refresh is pending. This context is informational only and is not added to the LuxAlgo reference request.

Velanta has a **Capture active chart** control that uses TradeCanvas's native `screenshotBlob()` method to show the selected chart's canvas output in a local browser preview. The preview offers **Copy image to paste into Quant** and **Download image to attach to Quant**. Copy writes the captured PNG to the operating system clipboard only after a deliberate button click, replacing its current contents; download saves it locally. Neither action sends an image to LuxAlgo. The user must paste or attach the image in Quant and submit it there. No direct app-to-Quant connection is implemented, and no image is sent automatically.

Detailed local setup and verification commands are in [the LuxAlgo local development guide](../docs/velanta-luxalgo-local-dev.md).

## Validation completed — 2026-12-07

- The live status check found both public Library tools. “Explain a Fair Value Gap” returned a public concept explanation, matches, and source links. An empty question was rejected with HTTP 400.
- Browser checks covered one, two, and three charts. Velanta displayed each open chart, followed the active chart, showed the existing “Updating chart context…” grace period, and settled with refreshed context. The Fair Value Gap reference result displayed source text, links, and the reference-only disclaimer.
- `npm test` passed all 4 tests; `npm run typecheck` and `npm run build` both passed after the latest implementation changes.

## Local chart preview implementation — 2026-12-08

- Added a Velanta button that captures only the active chart using the chart library's native screenshot API, previews it inside Velanta, and lets the user clear the temporary image.
- The capture callback only returns a Blob to the panel. It does not call `fetch`, use the LuxAlgo bridge, or connect a vision model.
- Browser smoke checks passed with one, two, and three chart layouts; in the two- and three-chart layouts, the selected second and third charts respectively appeared as the captured chart. The image used a `blob:` URL, no new network resource appeared during capture, and clearing the preview revoked the URL.
- Automated chart tests, TypeScript typecheck, and production build pass with this change. This browser smoke test was in the cloud preview; still verify the capture visually in the Mac worktree and in Firefox and Brave before considering any Mac integration.

## Clipboard-assisted manual handoff — 2026-12-08

- Added **Copy image to paste into Quant** beside the existing download link. It only attempts `navigator.clipboard.write()` after an explicit click, and only for the chart's PNG Blob. The original download remains available. Unsupported APIs, non-PNG blobs, permission failures, and browser/OS clipboard failures produce a readable status message with download as the fallback.
- The preview explains that copying replaces the system clipboard and that the user must paste and submit in Quant. The handler does not call `fetch`, the LuxAlgo bridge, or a Quant endpoint; copying is not an automatic upload.
- Browser smoke test in the sandbox succeeded: captured the active BTC-USD chart, displayed a chart-only preview, clicked Copy, and received the success status. The forwarded origin reported `isSecureContext === true` and `ClipboardItem.supports('image/png') === true`. This validates the current Chromium-like sandbox browser only, not the user's Firefox or Brave installations.
- MDN documents Clipboard/ClipboardItem as secure-context APIs, says PNG image representations can be written, and notes browser-specific permission/transient-activation requirements. Vite's local `http://localhost` origin is considered secure; the code calls `write()` directly from the click handler and handles rejection. References: [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API), [Clipboard.write](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write), [ClipboardItem](https://developer.mozilla.org/en-US/docs/Web/API/ClipboardItem), and [secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts).
- `npm test` (4/4), `npm run typecheck`, and `npm run build` passed after implementation.

## Refresh-aware lookup queue and integrated smoke test — 2026-12-08

- Extracted the refresh-aware serial lookup queue into `src/ai-setup-rebuild/refresh-aware-queue.ts` and added two automated regression tests. They verify that questions submitted during refresh wait, queued questions resume in order when refresh ends, and lookup requests run serially.
- A live sandbox-browser UI check changed the chart from 1h to 15m, submitted a generic Fair Value Gap question during the real “Updating chart context…” interval, observed zero lookup requests while it was queued, then confirmed the request began after refresh and contained only `{"question":"What is a Fair Value Gap?"}`. LuxAlgo returned public Library material and the refresh status cleared.
- The same UI session captured a local chart-only PNG preview and retained the download link. A real browser click copied the image successfully. Neither capture nor copy generated a LuxAlgo reference request. This validates the sandbox browser; Firefox/Brave and paste into Quant still need browser-specific verification.
- Current checks pass: `npm test` (6/6), `npm run typecheck`, `npm run build`, and `git diff --check`.

## Remaining work

1. Test the new Copy image action in the user's Firefox and Brave on the Mac, then paste into LuxAlgo Quant and verify the image appears. The download path remains the fallback. The cloud browser smoke test is not a substitute for those checks.
2. Keep the PDF book as a later reference source. Add it only after the initial reference lookup works and its source, retrieval, and citation behavior can be tested.
3. The user has confirmed that LuxAlgo Quant can read the downloaded TradeCanvas image and recognize candle-name and structure labels after manual attachment. Keep this as the verified image-analysis path. A future direct handoff requires LuxAlgo to document an endpoint or MCP tool that accepts an external image into Quant; do not substitute the alert webhook or claim `chart_peek` reads TradeCanvas (it reads Vela).

## Completion criteria for this reference prototype

- Velanta displays live LuxAlgo public Library results for supported terms.
- The interface clearly says the output is source material, not AI-generated chart analysis.
- The active-chart image can be captured and previewed locally. It can be explicitly copied to the system clipboard or downloaded for manual transfer; the app does not send it to Quant. Firefox/Brave and Mac clipboard behavior still need user-device validation.
- No chart context or candle data is sent to LuxAlgo, and no charts or trades can be changed.
- The active chart and all open-chart context continue to update correctly after the 1.5-second grace period. Queue unit tests and the live sandbox UI timing case pass.
- User-tested on Mac: Quant identified visible candle labels (including Engulfing, Shooting Star, and Hanging Man) and CHoCH/demand annotations in a manually attached TradeCanvas chart image. The image was attached by the user in LuxAlgo; Velanta did not transmit it.
- A provider outage is shown clearly with no silent fallback or fabricated result.
- Existing chart tests, typecheck, and production build pass; verified on 2026-12-07.
- Local-only development instructions explain network disclosure and the absence of a production API server.
