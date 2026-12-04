# RackNap Easy · Customer 360 profile: 51 s 2.5D SaaS demo film (HyperFrames)

This is an editable HyperFrames project. It renders to **3840×2160 · 16:9 · 60 fps · exactly 51.0 s** with a synced
soundtrack. It uses the same stage (charcoal + orange), type, premium cursor, captions and end card as the
invoice-download film. Every screen, name and number comes from the `RacknapEasy-Dashboard.html` prototype
(`customerScreen()`, the Customer list and the delegated customer dashboard).

| Scene | Time | What happens |
|---|---|---|
| 01 | 0–2.9 s | A layered customer profile sheet (Lakeshore Realty) floats over the stage with the chips "CUS-131639 · Active", "Current balance $440.00" and "360° view". Headline "Every customer, **one view.**" |
| 02 | 2.2–8.6 s | The sheet becomes the RackNap window on **Accounts › Customer list**. The cursor types "Lakeshore" into the search, the other rows leave, and the Lakeshore Realty row lifts forward with an orange edge. Click. Caption "Find any **customer.**" |
| 03 | 8.6–15.4 s | **Customer View** opens. Current balance counts up to $440.00 and Unpaid invoices to 1. The camera moves over the Account manager and Customer details. Caption "The whole account, **at a glance.**" |
| 04 | 15.4–21.0 s | The profile separates into 2.5D layers: Customer details, Invoice details and Subscriptions lift, with orange highlights on Status Active, INV-2026-401 Overdue and the 11/28/2026 renewal. Caption "Profile, billing, **subscriptions.**" |
| 05 | 21.0–29.6 s | The section menu: **Subscriptions** → **Invoices** → **Orders** (ORD-2026-032, Failed) → **Ledger** (running balance $440.00). Caption "Every record, **one click away.**" |
| 06 | 29.6–36.2 s | Back to Overview. **Edit** on Customer details opens the dialog, the phone number is changed, **Save changes**, and a toast confirms it. The new number appears on the card. Caption "Keep details **up to date.**" |
| 07 | 36.2–42.6 s | **Open customer workspace**: the delegated-context banner slides in and the dashboard is scoped to Lakeshore Realty ($440.00 · 1 · 1 · 24.0%). Caption "Act on their **behalf.**" |
| 08 | 42.6–51.0 s | The profile floats as a layered sheet beside "Customer care made **effortless.**" (held ~3.6 s), then the centred RackNap Easy logo with "Every customer. **One view.**" (held ~4 s). |

## Mistakes from the earlier films, avoided here

| Problem in an earlier film | How this one avoids it |
|---|---|
| Blinks and z-fighting between 3D layers | Every group (`#cam`, `#app`, `#ui`, each screen, `#doc`) has its own `perspective` and `transform-style: flat`. No `preserve-3d`. |
| Double exposure when screens or values change | Every screen, rail, breadcrumb, section panel and phone value fades the old layer out fully before the new one fades in (`swap()` / `span()`). |
| Outro sheet arriving while the window is still fading | The window is fully gone at 42.92 s, and the sheet starts at 43.01 s. |
| One-frame dark dip at the sheet → window hand-off | The window appears between two identical white frames, then the cover fades. |
| Floating cards overhanging the window edge (invoice film, 7 s) | The lifted cards, dialog, toast and banner all sit inside `#ui-clip`, clipped to the window's rounded rect. |
| An empty frame while typing | The search placeholder leaves on the same frame the first letter lands. The phone field deletes four digits and types four, so it is never empty. |
| Cursor drifting with a panel that scales in | Dialog targets use anchors at their resting layout, re-measured every frame from layout offsets (a pure function of time). |
| Non-deterministic capture | `chrome-headless-shell` BeginFrame capture. All UI state (typing, counters, tabs, filters) is computed in `updateScene(t)`, with no `Math.random`/`Date`. |
| Captions covering what the cursor uses | Captions sit bottom-left and never overlap in time. Every clicked control was checked against them. |
| UI too small to read | Live HTML at 15 px base. The camera works at 1.3–1.5× during each action. |
| Email running into its label | Long values (email, address) take the full card width. |
| End card off-centre / closing line too short | Logo centred with the line beneath; closing headline ~3.6 s, end card ~4 s. |
| Repo file-size limit | Rendered at 16 Mbps so the 4K file stays under GitHub's 100 MB limit. |

QA: `npm run check` (0 errors) and `python3 tools/scan-flicker.py renders/racknap-customer360-demo-4k.mp4`.

## Editing

```bash
npm run build                 # after editing src/index.src.html
npm run audio                 # regenerate the score + SFX (tools/make-audio.cjs)
npx hyperframes preview       # scrub the timeline in HyperFrames Studio
npm run check
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
npx hyperframes render -q delivery --video-bitrate 16M -o renders/racknap-customer360-demo-4k.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"light"}' -o renders/racknap-customer360-demo-4k-light.mp4
npx hyperframes render -q delivery --video-bitrate 16M --variables '{"theme":"dark"}' -o renders/racknap-customer360-demo-4k-dark.mp4
python3 tools/scan-flicker.py renders/racknap-customer360-demo-4k.mp4
```

* **Timing:** beats are `tl.*(…, <seconds>)` lines under the `SCENE 0X` banners. Typing, count-up, section and save times are in `T`.
* **Camera:** `F(ux, uy, scale)` puts a window point at the screen centre; `cam(frame, at, dur)` tweens to it.
* **Cursor:** `MOVES` [start, end, from, to, arc], `CLICKS` and `HOVERS`. Targets are measured live.
* **Data:** `CUST` (customer list rows); the Customer View cards are plain HTML in `#scr-cust`.
* **Copy:** headlines and captions are plain HTML (`#hero1`, `#cap1`–`#cap6`, `#hero6`, `#endline`).
* **Themes:** `--variables '{"theme":"light"}'` or `'{"theme":"dark"}'` restyle the stage with identical motion.
