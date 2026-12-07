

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
