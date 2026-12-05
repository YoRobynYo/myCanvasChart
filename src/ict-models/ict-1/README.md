# ICT 1 — Neon Swings

A minimal, independent overlay folder for the chart project. It draws a bright neon zigzag between confirmed swing points and labels each point with `SH`/`SL` initially, then `HH`/`LH` for later highs and `HL`/`LL` for later lows. It does not add zones, FVGs, BOS/CHoCH, trade logic, or candle recoloring. The overlay defaults to disabled so the host app can switch it on independently.

## Files

- `swings.ts` contains deterministic confirmed-pivot detection and high/low classification.
- `overlay.ts` draws the glowing line and labels using the project's `@tradecanvas/chart` overlay API.
- `../../tests/ict1-swings.test.ts` covers confirmation and label behavior.

## Starting point and integration

The public `ict-base` branch currently contains a neutral test-marker indicator (`src/ictBase.ts`). The ICT 1 implementation keeps this feature independent, replaces the test-marker purpose with swing analysis, and uses the custom overlay pattern already present in the public chart project. No ICT 4 files are required or modified.

Copy this `ict1` folder into the rebuilt app's `src/ict-models/ict1/` location, then register the overlay alongside the other independently selectable layers:

```ts
import { createIct1Overlay } from './ict-models/ict-1/overlay.ts';

const ict1Overlay = createIct1Overlay();
chart.plugins.register({ kind: 'overlay', plugin: ict1Overlay });

// Toggle only this overlay from the app's layer control:
ict1Overlay.enabled = true; // or false
chart.requestRender();
```

The core defaults to a 2-candle left/right pivot window. A swing is displayed only after its right-side confirmation candles are present. Pass `{ leftBars, rightBars }` to `createIct1Overlay` or `findConfirmedSwings` to adjust that window. This is a simple technical pivot rule, not a market prediction.

## Test

From the extracted artifact root, run:

```sh
node --experimental-strip-types --test tests/ict1-swings.test.ts
```

The renderer needs the host app's existing `@tradecanvas/chart` dependency. The Mac integration test should verify its plugin registration and visibility toggle using the exact local `ict4` folder as the unchanged reference.
