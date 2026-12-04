# RackNap Easy · Dashboard metrics: 43 s 2.5D SaaS demo film (HyperFrames)

This is an editable HyperFrames project. It renders to **3840×2160 · 16:9 · 60 fps · exactly 43.0 s** with a synced
soundtrack. It uses the same stage (charcoal + orange), type, premium cursor, bottom-left captions and end card as the
page-builder film.

| Version | File |
|---|---|
| Standard (charcoal + orange) | `renders/racknap-dashboard-metrics-demo-4k.mp4` |
| Light | `renders/racknap-dashboard-metrics-demo-4k-light.mp4` |
| Dark | `renders/racknap-dashboard-metrics-demo-4k-dark.mp4` |

| Scene | Time | What happens |
|---|---|---|
| 01 | 0–2.9 s | A layered dashboard sheet floats over the stage with "Live · November 2026", a Recurring revenue chip and "One dashboard · 4 roles". Headline "Your business, **in one view.**" |
| 02 | 2.2–8.5 s | The sheet becomes the RackNap window on **Business overview**. The KPI cards count up ($1,350.00 · 11 · 3 · 24.0%), the revenue columns and renewal bars grow. Caption "Your business **at a glance.**" |
| 03 | 8.5–14.3 s | **Recurring revenue at renewal** is clicked. A drill-down drawer shows how it is calculated: 8 subscriptions → 3 renewing in November → 3 active, then 20 × $22 + 25 × $22 + 30 × $12, totalling **$1,350.00**. Caption "Every number, **explained.**" |
| 04 | 14.0–20.4 s | The date range button opens **Set dates for all dashboard blocks**. **Full year 2026** → **Apply**. Recurring revenue rolls to $5,310.00, renewals to 8, and Revenue performance re-flows from 7 to 12 months ($99,198.00). Caption "Any period, **one click.**" |
| 05 | 20.4–26.5 s | The role menu switches to **Finance specialist**. The cards become Open receivables $2,454.56, Overdue $990.00, Unpaid invoices 5, Renewals to bill 8. Caption "Built for **every role.**" |
| 06 | 26.5–30.4 s | **Needs your attention → Receivables** filters the queue to the two overdue invoices. Caption "Act on what **matters.**" |
| 07 | 30.4–34.6 s | The export icon saves `dashboard-period-summary.csv`, and a toast confirms it. Caption "Share it **instantly.**" |
| 08 | 34.6–43.0 s | The finance dashboard floats as a layered sheet beside "Metrics made **effortless.**" (held ~3.6 s), then the centred RackNap Easy logo with the line beneath (held ~4 s). |

Every number comes from the RackNap Easy dashboard prototype's demo data and formulas (`dashboard()`, `recordsFor()`,
`dateWindow()`): the same values the prototype shows for those roles and ranges.

## Mistakes from the earlier films, avoided here

| Problem in an earlier film | How this one avoids it |
|---|---|
| Blinks and z-fighting between 3D layers | Every group (`#cam`, `#app`, `#ui`, `#doc`) has its own `perspective` and `transform-style: flat`. No `preserve-3d`. |
| Double exposure when content changes | Every label, value, date and table swap fades the old layer out fully before the new one fades in (`swap()`). |
| Outro page arriving while the window is still fading | The window is fully gone at 34.92 s, and the sheet starts at 35.01 s. |
| One-frame dark dip at the sheet → window hand-off | The window appears between two identical white frames, then the cover fades. |
| UI overhanging the window edge | The drawer, dialog, role menu and toast all sit inside `#ui-clip`, clipped to the window's rounded rect. |
| Cursor drifting with a panel that slides away | Targets inside the drawer, dialog and menu use anchors at their resting layout, re-measured every frame from layout offsets (pure function of time, seek-safe). |
| Non-deterministic capture | `chrome-headless-shell` BeginFrame capture. All UI state, including counters and chart re-flow, is a pure function of time (`updateScene(t)`), with no `Math.random`/`Date`. |
| Captions covering what the cursor uses | Captions sit bottom-left. Every framing was checked so no clicked control falls under them, and they never overlap in time. |
| UI too small to read | Live HTML at 15 px base. The camera works at 1.3–1.5× during each action, framed to whole cards and panels. |
| End card off-centre / closing line too short | Logo centred with the line centred beneath; closing headline ~3.6 s, end card ~4 s. |
| Fonts falling back at render time | Monospace text uses JetBrains Mono, which the renderer resolves deterministically. |
| Repo file-size limit | Rendered at 16 Mbps so each 4K file stays under GitHub's 100 MB limit. |

QA: `npm run check` (0 errors) and `python3 tools/scan-flicker.py renders/racknap-dashboard-metrics-demo-4k.mp4`.

## Editing

```bash
npm run build                 # after editing src/index.src.html
npm run audio                 # regenerate the score + SFX (tools/make-audio.cjs)
npx hyperframes preview       # scrub the timeline in HyperFrames Studio
npm run check
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
npx hyperframes render -q delivery --video-bitrate 16M -o renders/racknap-dashboard-metrics-demo-4k.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"light"}' -o renders/racknap-dashboard-metrics-demo-4k-light.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"dark"}' -o renders/racknap-dashboard-metrics-demo-4k-dark.mp4
python3 tools/scan-flicker.py renders/racknap-dashboard-metrics-demo-4k.mp4
```

* **Timing:** beats are `tl.*(…, <seconds>)` lines under the `SCENE 0X` banners. Count-up, range, role and tab times are in `T`.
* **Camera:** `F(ux, uy, scale)` puts a window point at the screen centre; `cam(frame, at, dur)` tweens to it.
* **Cursor:** `MOVES` [start, end, from, to, arc], `CLICKS` and `HOVERS`. Targets are measured live, so the cursor stays locked to the UI through camera moves.
* **Numbers:** `KV` (card values), `REV` (monthly revenue) and the row arrays `R_ORD`, `R_SUB`, `R_INV`.
* **Copy:** headlines and captions are plain HTML (`#hero1`, `#cap1`–`#cap6`, `#hero6`, `#endline`).
* **Themes:** `--variables '{"theme":"light"}'` or `'{"theme":"dark"}'` restyle the stage with identical motion.
