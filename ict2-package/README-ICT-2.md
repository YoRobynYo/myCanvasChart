# ICT-2 — Mac install and test

This is a separate learning overlay for **myCanvasChart**. It adds labeled Previous Day High (PDH) and Previous Day Low (PDL) lines and a break → same-line retest → follow-through sequence for Coinbase crypto candles on **1h, 15m, and 5m** charts. It does not change the Coinbase adapter, exchange, or trading behavior.

## Install on Robyn’s Mac

1. Download and unzip `ICT-2-Mac-Package.zip` (for example, into `~/Downloads/ICT-2-Mac-Package`).
2. Open Terminal and run these commands. If you unzipped the package somewhere else, change only the first path to the folder containing `scripts` and `src`:

   ```sh
   cd "$HOME/Downloads/ICT-2-Mac-Package"
   python3 scripts/install-ict2.py "/Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-clean-test"
   ```

3. If the installer reports that `src/main.ts` is not the expected Coinbase version or that an anchor is missing, **stop there**. It makes no edits when its checks fail. The GitHub `searchCRYPTOpairs-1.md` snapshot was the installer reference; the live Mac project may have changed since that snapshot.
4. When installation succeeds, the installer reports that it created a timestamped `src/main.ts.pre-ict2-*.bak` backup. In Terminal, build the Mac project:

   ```sh
   cd "/Users/robynmai/Live-Builds/myCanvasChart-backup/myCanvasChart-clean-test"
   npm run build
   ```

5. Start the app using the project’s usual command, select the **ICT 2 — Previous-Day Break & Retest** overlay from the ICT menu, then check it on 1h, 15m, and 5m Coinbase charts. If the build reports an error, copy the complete error text before making further changes.

The installer copies `src/ict-models/ict-2/` and `tests/ict2/`, adds the overlay import/registration and menu toggle to `src/main.ts`, and leaves the existing project README and package files alone. It refuses an existing ICT-2 folder rather than overwriting it. To undo a successful install, first turn off/stop the app; remove `src/ict-models/ict-2/` and `tests/ict2/`, then restore the timestamped `main.ts.pre-ict2-*.bak` backup to `src/main.ts` (make another copy of the current `main.ts` before restoring if you have since made other edits).

## What the lines and signals mean

- PDH/PDL use the previous **complete UTC calendar day**. They remain the daily reference lines on all three selected chart intervals. Insufficient prior-day history means no level is drawn.
- A break requires a candle **close** across the level; a wick alone does not qualify.
- Price must later return to and touch that same line. A subsequent close beyond the retest candle/cluster in the original direction marks the breakout. A close back through the level before follow-through marks the sequence failed.
- Coinbase crypto trades continuously; this version does not draw stock-market premarket levels. These labels are educational chart annotations, not trade instructions or orders.

## Included files and validation

- `src/ict-models/ict-2/levels.ts` — prior-day level and event-sequence calculations.
- `src/ict-models/ict-2/overlay.ts` — chart renderer for lines and event labels.
- `tests/ict2/ict2.test.js` — 12 logic scenarios covering bullish, bearish, failed, and wick-only cases on 1h, 15m, and 5m. They passed in the isolated build harness. The Mac integration check is `npm run build` followed by trying the overlay in the app.
- `scripts/install-ict2.py` — guarded installer with a timestamped `main.ts` backup.

## Reference links

- Coinbase product catalog: <https://api.exchange.coinbase.com/products>. Check `quote_currency` and `status` for products with `quote_currency` set to `USD` and `status` set to `online` before adding pairs.
- Coinbase-backed project snapshot used to prepare the installer: <https://github.com/YoRobynYo/myCanvasChart/blob/main/searchCRYPTOpairs-1.md>.
