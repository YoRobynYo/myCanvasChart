# Velanta and LuxAlgo public Library (local development)

This branch contains a first, read-only reference lookup for Velanta. It calls the public LuxAlgo Library tools through the official MCP endpoint. It is not a general-purpose AI assistant, does not call Quant, and does not analyze TradeCanvas charts.

## Run locally

Use Node.js 22 or another version supported by this repository's Vite toolchain. From the project root:

```bash
npm install
npm run dev
```

Open the local URL Vite prints. The `dev` script uses `vite.config.luxalgo.ts`, which adds the MCP bridge as a development-only middleware. The normal Vite configuration remains separate. To run the app without the LuxAlgo bridge, use `npm run dev:static` instead.

## Verify the bridge

The status endpoint lists the public MCP tools and reports whether both Library tools are available:

```bash
curl -s http://localhost:5173/api/luxalgo/status
```

A reference lookup accepts a question up to 500 characters:

```bash
curl -s http://localhost:5173/api/luxalgo/reference \
  -H 'Content-Type: application/json' \
  -d '{"question":"Explain a Fair Value Gap"}'
```

The expected response is labelled `reference-lookup-only` and includes source matches and, when available, a public concept explanation. If LuxAlgo is unavailable, the bridge returns a clear error; it does not switch providers or invent an answer. If the exact question produces no search matches, it makes one retry with a simplified phrase and labels that phrase in a successful result.

## Preview a chart locally

Velanta's **Capture active chart** button uses TradeCanvas's native `screenshotBlob()` method to compose the active chart's canvas layers into an image preview inside the panel. The image is held as a browser-local object URL; capture does not call an API or upload it. Use **Clear preview** to release the temporary image, or close the tab to discard it. This captures the chart area, not the browser window or the whole page.

The preview includes **Download image to attach to Quant**. This saves the PNG to the user's normal downloads location. The user can then attach that file manually in LuxAlgo Quant. LuxAlgo's [Quant screenshot instructions](https://docs.luxalgo.com/platform/quant/indicators) describe uploading or pasting screenshots, while the [Quant introduction](https://docs.luxalgo.com/platform/quant/introduction) describes Quant working with charts in Vela. These sources do not document an external TradeCanvas-to-Quant API. Downloading is local; selecting the file in Quant is the point at which the image is sent to LuxAlgo. The app does not automate that transfer.

## Data and safety boundaries

- The browser calls the local Vite endpoint. The MCP SDK and LuxAlgo endpoint are contacted from the local development server, not directly from the browser.
- The typed question and a fixed, generic lookup-purpose string are sent to `https://mcp.luxalgo.com/mcp`. If the exact question returns no results, a simplified version of the question may also be sent once. No active chart metadata, ICT overlay state, screenshots, or candle/OHLC data are included.
- The chart capture and download are local actions and make no network request. The user may separately choose to upload the downloaded PNG to LuxAlgo Quant; that transfer is initiated in LuxAlgo's interface, not by this app. No automated Quant connection or vision-AI provider is connected.
- The chart context remains visible in Velanta and continues to refresh after the existing 1.5-second delay. Questions submitted during that refresh remain queued, but the context is not sent with the lookup.
- The bridge only calls `library_search` and `library_get_concept`. It does not invoke account, Quant, Vela chart-control, trading, or other MCP tools.
- The returned content is displayed as text, and links are restricted to HTTPS pages on `www.luxalgo.com`.
- No credentials or LuxAlgo account access are configured. The request text leaves the local machine for LuxAlgo; do not enter sensitive or account-specific information.

This middleware is registered only by the dedicated development Vite config. A production build or static preview does not provide `/api/luxalgo/*`; deploying the site requires a separately designed and reviewed server architecture. This prototype also does not establish LuxAlgo data-retention terms, user-specific quotas, or the availability of general-purpose Quant chat.
