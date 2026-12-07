# RackNap Easy · Dashboard metrics, layout B: 43 s 2.5D SaaS demo film (HyperFrames)

This is a second layout of `../racknap-dashboard-metrics-demo`. It keeps the same stage (charcoal + orange), fonts, premium
cursor, bottom-left captions, music, story, timing and numbers, but has a **redesigned dashboard** and a **mirrored
intro and outro**. It renders to **3840×2160 · 16:9 · 60 fps · exactly 43.0 s**.

| Version | File |
|---|---|
| Standard (charcoal + orange) | `renders/racknap-dashboard-metrics-demo-b-4k.mp4` |
| Light | `renders/racknap-dashboard-metrics-demo-b-4k-light.mp4` |
| Dark | `renders/racknap-dashboard-metrics-demo-b-4k-dark.mp4` |

## What changed from layout A

| Area | Layout A | Layout B |
|---|---|---|
| Navigation | Left sidebar + breadcrumbs | Top navigation tabs (Overview underlined in orange), no sidebar |
| KPI cards | Row of 4 across the top | Column of 4 tall cards on the right, with an icon tile, an orange accent edge and 46 px values |
| Revenue performance | Half-width panel | Full-width hero chart across the top-left, with taller bars |
| Renewal outlook | Horizontal bars | Donut chart (3 + 5 = 8) that sweeps in, plus a legend |
| Vendor connections | List | 3 × 2 grid of vendor cards (Amazon highlighted as a sync error) |
| Drill-down drawer | Slides in from the right | Slides in from the left |
| Intro / outro | Sheet on the right, headline on the left | Mirrored: sheet on the left, headline on the right; centred end card kept |
| Mini sheet | KPI 2×2 grid | Revenue chart, KPI list, donut and attention rows |

Camera framings were re-authored for the new positions. Every click, caption and sound effect is at the same time as in layout A.

## Scenes

| Scene | Time | What happens |
|---|---|---|
| 01 | 0–2.9 s | Layered sheet on the left. Headline "Your business, **in one view.**" on the right |
| 02 | 2.2–8.5 s | Sheet → window. KPI column counts up, the bars grow, the donut sweeps. "Your business **at a glance.**" |
| 03 | 8.5–14.3 s | Recurring revenue drill-down from the left: 8 → 3 → 3, then $440 + $550 + $360 = **$1,350.00**. "Every number, **explained.**" |
| 04 | 14.0–20.4 s | Full year 2026 → Apply. Values roll, and the chart re-flows to 12 months ($99,198.00). "Any period, **one click.**" |
| 05 | 20.4–26.5 s | Finance specialist view: $2,454.56 · $990.00 · 5 · 8. "Built for **every role.**" |
| 06 | 26.5–30.4 s | Needs your attention → Receivables. "Act on what **matters.**" |
| 07 | 30.4–34.6 s | Export CSV + toast. "Share it **instantly.**" |
| 08 | 34.6–43.0 s | Mirrored floating sheet + "Metrics made **effortless.**", then the centred logo end card |

All the "mistakes avoided" rules from layout A apply here unchanged: flat compositing groups, fade-out-before-fade-in swaps,
white-to-white window hand-off, everything clipped inside the window, seek-safe cursor anchors, captions that never cover a
clicked control, a full gap between the window leaving and the outro sheet, and 16 Mbps renders under 100 MB.

## Editing

```bash
npm run build                 # after editing src/index.src.html
npm run check
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
npx hyperframes render -q delivery --video-bitrate 16M -o renders/racknap-dashboard-metrics-demo-b-4k.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"light"}' -o renders/racknap-dashboard-metrics-demo-b-4k-light.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"dark"}' -o renders/racknap-dashboard-metrics-demo-b-4k-dark.mp4
python3 tools/scan-flicker.py renders/racknap-dashboard-metrics-demo-b-4k.mp4
```
