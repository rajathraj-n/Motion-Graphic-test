# RackNap Easy · Dashboard metrics, layout C (bento style): 43 s 2.5D SaaS demo film (HyperFrames)

This is a third design style for the dashboard-metrics film. It keeps the same stage (charcoal + orange), fonts, cursor,
captions, music, story, timing and numbers as layouts A and B, with a **different UI design language**.
It renders to **3840×2160 · 16:9 · 60 fps · exactly 43.0 s**.

| Version | File |
|---|---|
| Standard (charcoal + orange) | `renders/racknap-dashboard-metrics-demo-c-4k.mp4` |
| Light | `renders/racknap-dashboard-metrics-demo-c-4k-light.mp4` |
| Dark | `renders/racknap-dashboard-metrics-demo-c-4k-dark.mp4` |

## Design style

| Area | Layout A | Layout B | Layout C (bento) |
|---|---|---|---|
| Navigation | White sidebar | Top nav tabs | Slim dark charcoal icon rail with an orange active marker |
| Header | White bar + breadcrumbs | White bar + nav | No bar: a large Montserrat heading with controls inline on a warm grey canvas |
| Cards | Bordered, 14 px radius | Bordered, accent edge | Borderless, 20 px radius, soft shadows |
| Main KPI | Row of 4 cards | Column of 4 cards | Big orange-gradient **hero card** + 3 white tiles |
| Revenue | Bars | Tall bars | Smooth **area/line chart** with dots (re-flows 7 → 12 months without jumps) |
| Renewals | Horizontal bars | Donut | Two vertical **pill bars** (3 and 5) |
| Attention | Table with underline tabs | Table | **Segmented pill tabs** + card rows (customer and record stacked) |
| Vendors | List | 3×2 grid | Tall column of status cards |
| Drill-down | Drawer from the right | Drawer from the left | **Centred modal** that scales in |
| Date range | Centred dialog | Centred dialog | **Popover** anchored under the date button |

The intro/outro sheet is redrawn in the bento style (dark rail, orange hero tile, area chart).

All the "mistakes avoided" rules from layout A still apply: flat compositing groups, fade-out-before-fade-in swaps,
a white-to-white window hand-off, everything clipped inside the window, seek-safe cursor anchors, captions that never cover a
clicked control, a full gap between the window leaving and the outro sheet, and 16 Mbps renders under 100 MB.

## Editing

```bash
npm run build                 # after editing src/index.src.html
npm run check
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
npx hyperframes render -q delivery --video-bitrate 16M -o renders/racknap-dashboard-metrics-demo-c-4k.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"light"}' -o renders/racknap-dashboard-metrics-demo-c-4k-light.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"dark"}' -o renders/racknap-dashboard-metrics-demo-c-4k-dark.mp4
python3 tools/scan-flicker.py renders/racknap-dashboard-metrics-demo-c-4k.mp4
```

## Logo-only version (current)

The film opens and closes on the RackNap Easy logo, with the same reveal as the page-builder film: blur-in, orange glow, light sweep across the logo, slow push.

- 0.0–2.2 s: the logo reveal, then the dashboard sheet rises from depth into the window.
- 37.6–43.0 s: the exported dashboard sheet falls away, and the logo resolves and holds to the end.
- There are no headlines, caption lower thirds or eyebrow labels anywhere in the film.
