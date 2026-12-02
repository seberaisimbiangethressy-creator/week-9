# STATES.md — Product grid states

Run the app (`npm run dev`) and capture each state. Open the **gallery** at
`/?gallery` to force every state without touching the network, or reproduce
them live with the recipes below.

> Done when: every row below has a screenshot committed to `docs/states/`.

| # | State | How to reproduce live | Gallery tab | Screenshot |
|---|-------|-----------------------|-------------|------------|
| 1 | Idle | First paint, before the request starts (reserved grid height, no shift) | `idle` | `![idle](docs/states/01-idle.png)` |
| 2 | Loading (skeleton) | `/?latency=2500` | `loading` | `![loading](docs/states/02-loading.png)` |
| 3 | Success | Normal load | `success` | `![success](docs/states/03-success.png)` |
| 4 | Refreshing | `/?latency=2500`, then change category: old grid stays, faded, "Updating…" shows after 300 ms | `refreshing` | `![refreshing](docs/states/04-refreshing.png)` |
| 5 | Error – offline | DevTools → Network → Offline, change category | `error-offline` | `![offline](docs/states/05-error-offline.png)` |
| 6 | Error – server | `/?api=https://httpstat.us/500` | `error-server` | `![server](docs/states/06-error-server.png)` |
| 7 | Error – wrong URL | `/?api=https://dummyjson.com/nope` | — | `![404](docs/states/07-error-404.png)` |
| 8 | Partial failure (stale + banner) | Load OK, go Offline, change category after first success | `error-stale (partial failure)` | `![stale](docs/states/08-stale.png)` |
| 9 | Empty – no results | Search `xyzzy` | `empty (no results)` | `![no-results](docs/states/09-empty-search.png)` |
| 10 | Empty – first use (cart) | Cart section on load | `empty (cart)` | `![cart](docs/states/10-empty-cart.png)` |
| 11 | Empty – done | Gallery only | `empty (done)` | `![done](docs/states/11-empty-done.png)` |

## Extra checks

- **No layout shift:** screenshot `loading` and `success` at the same
  viewport and overlay them (opacity 50 %). Cards must line up exactly.
- **No spinner flash:** `/?latency=0` — "Updating…" must never appear.
  `/?latency=2500` — it appears after ~300 ms and stays at least 400 ms.
- **Error boundary:** tick "Crash this widget (demo)". Only the Reviews box
  is replaced by the fallback; the grid and cart keep working. Untick/reload
  to recover.
- **Accessibility:** with NVDA/VoiceOver (or Chrome DevTools → Accessibility
  tree) change category and confirm the `status` live region announces
  "Updating products…" then "N products loaded.", and that errors are
  announced via `role="alert"`.

## Reflection

1. **Which state did you forget to design at first?**
   The "refreshing" state, and the partial failure that goes with it. I had only thought about loading, success and error, so I never decided what should happen when data already exists and a new request starts or fails. Adding it meant the old grid could stay visible, and a failed refresh could show a small banner instead of replacing the whole page with an error.

2. **Why does `refreshing` keep the old data instead of showing the skeleton?**
   Showing a skeleton would erase content the user can already see and make the page flash empty, then jump back when new data arrives. Keeping the old grid, faded and not clickable, tells the user an update is in progress without losing their place. It also gives us stale data to fall back on if the refresh fails.

3. **What would happen to a screen reader user if the skeletons were not `aria-hidden`?**
   The skeletons are just empty grey boxes, so a screen reader might announce a stream of meaningless or empty elements while the page loads. That would be noisy and confusing, and it wouldn't say what is actually happening. Hiding them and using one `aria-live` status message such as "Loading products…" gives a clear, single announcement.