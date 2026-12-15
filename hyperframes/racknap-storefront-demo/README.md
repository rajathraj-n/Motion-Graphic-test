# RackNap Easy · Branded storefront: 75.6 s 2.5D SaaS demo film (HyperFrames)

An MSP (Great Lakes Cloud) connects **Microsoft, AWS, Azure and Acronis**, pulls every SKU into one catalog, sets its
markup, brands and publishes its own storefront, and a customer (Lakeshore Realty) buys from all four vendors in one
checkout, on one invoice.

This is an editable HyperFrames project. It renders to **3840×2160 · 16:9 · 60 fps · exactly 73.0 s** with a synced
soundtrack, in the same stage (charcoal + orange), type, premium cursor, bottom-left captions and end card as the
invoice-download and dashboard-metrics films.

| Version | File |
|---|---|
| Standard (charcoal + orange) | `renders/racknap-storefront-demo-4k.mp4` |
| Light | `renders/racknap-storefront-demo-4k-light.mp4` |
| Dark | `renders/racknap-storefront-demo-4k-dark.mp4` |

| Scene | Time | What happens |
|---|---|---|
| 01 | 0–5.5 s | A layered mini storefront floats on the stage. Four vendor chips (Microsoft, AWS, Azure, Acronis) fly in and plug into it along glowing lines; "shop.greatlakescloud.example.com · Live". Headline "Every vendor. **One storefront.**" |
| 02 | 4.8–16.4 s | The sheet becomes the RackNap window on **Vendors & integrations**. **Connect** on Microsoft opens a drawer (Partner Center tenant, MPN ID, GDAP consent) → **Authorize & connect**. AWS, Azure and Acronis connect in turn; 4 / 4 connected, activity log fills. Caption "Connect **every vendor.**" |
| 03 | 15.6–25.8 s | **Product catalog → Sync catalogs**: per-vendor progress bars fill to 142 / 38 / 61 / 24 = **265 SKUs**, then the table populates. Caption "One catalog. **Every SKU.**" |
| 04 | 25.3–34.4 s | **Pricing rules**: the Acronis markup slider is dragged from 25 % to 35 %; sell price, margin, storefront preview ($12.15) and the formula update live. **Save rules**. Caption "Your price, **your margin.**" |
| 05 | 34.0–44.6 s | **Storefront**: "Great Lakes Cloud" is typed, the logo and live preview update, brand colour switches to teal, the custom domain verifies (SSL active), **Publish storefront** → Live. Caption "Your brand, **your storefront.**" |
| 06 | 44.6–55.9 s | The customer's view of the live storefront. Four **Add to cart** clicks send flying chips into the cart; total rolls to **$2,030.75 / month** → **Checkout** → Order placed. Caption "One cart. **Every vendor.**" |
| 07 | 55.6–64.4 s | **ORD-2026-048** fans out to all four vendors (tenant ready, account created, subscription created, workloads protected) while one invoice totals $2,030.75; customer pays $2,030.75, vendor cost $1,725.00, **MSP margin $305.75**. Caption "Provisioned. **Billed once.**" |
| 08 | 64.5–73.0 s | The invoice floats as a layered sheet with "One invoice · 4 vendors" and "+$305.75 / mo" beside "Cloud selling, **made effortless.**" (~3.6 s), then the centred RackNap Easy logo with "One storefront. Every vendor." (~4 s). |

Numbers are consistent everywhere: sell price = vendor cost × (1 + markup), rounded to the cent —
Microsoft 365 Business Premium $22 × 1.20 = $26.40 × 25 users, AWS Business Support $100 × 1.15 = $115.00,
Azure plan $850 × 1.12 = $952.00, Acronis Cyber Protect Cloud $9 × 1.35 = $12.15 × 25 workloads.

## House format (default for every render)

These are the agreed delivery rules for this film. They are the project defaults, so `npm run render:final` produces them:

1. **No on-screen text**: no opening headline, no lower-third captions, no closing headline, no eyebrow labels. The film is a clean plate; titles and lower thirds are added later in an editor with templates or presets.
2. **Logo sting at both ends**: `assets/video/racknap-logo-sting.mp4` (4 s) opens the film and closes it, joined with a 0.7 s dip through white (`tools/bookend.sh`). It replaces the built-in logo end card; the film is cut at 69.0 s.
3. **Three versions, 4K60**: standard (charcoal + orange), light and dark, each under GitHub's 100 MB limit (16 Mbps master, final encode 9 Mbps).
4. **Preview before 4K**: a 1080p preview is sent for approval before the final 4K renders.

To bring the text back: `--variables '{"text":"show","eyebrow":"show"}'`.

## Mistakes from the earlier films, avoided here

| Problem in an earlier film | How this one avoids it |
|---|---|
| Blinks and z-fighting between 3D layers | Every group (`#cam`, `#app`, `#ui`, `#doc`) has its own `perspective` and `transform-style: flat`. No `preserve-3d`. |
| Double exposure when content changes | Every label, status pill, button state and page swap fades the old layer out fully before the new one fades in (`stackAt()`). |
| Outro sheet arriving while the window is still fading | The window is fully gone before the invoice sheet starts. |
| One-frame dark dip at the sheet → window hand-off | The window appears between two identical white frames, then the cover fades. |
| UI overhanging the window edge | The drawer, scrim, toasts and flying cart chips sit inside `#ui-clip`, clipped to the window's rounded rect. |
| Cursor drifting with a panel that slides away | Targets in the drawer and cart are anchored to their resting layout and re-measured every frame (pure function of time, seek-safe). |
| Camera moves overlapping and fighting each other | Every `cam()` move ends before the next one starts (checked by script); long pans use gentler easing. |
| Non-deterministic capture | `chrome-headless-shell` BeginFrame capture. All UI state (counters, progress bars, slider, typing, cart, flying chips) is a pure function of time (`updateScene(t)`), with no `Math.random`/`Date`. |
| Empty frame while typing | The storefront name field shows a caret and placeholder up to the first keystroke; the preview updates per character. |
| Captions covering what the cursor uses | Captions sit bottom-left, never over a clicked control, and never overlap in time. |
| Numbers that disagree between scenes | One data table (`V`) drives the catalog, pricing, storefront, cart, invoice and margin. |
| UI too small to read | Live HTML at 15 px base; the camera works at 1.3–1.6× during each action. |
| End card off-centre / closing line too short | Logo centred with the line beneath; closing headline ~3.6 s, end card ~4 s. |
| Fonts falling back at render time | Monospace text uses JetBrains Mono. |
| Repo file-size limit | 73 s is longer than the earlier films, so it renders at 10 Mbps to keep each 4K file under GitHub’s 100 MB limit. |

QA: `npm run check` (0 errors), key-frame snapshots, and `python3 tools/scan-flicker.py renders/racknap-storefront-demo-4k.mp4`.

## Editing

```bash
npm run render:final          # house format: all three 4K versions, text off, logo sting at both ends
npm run build                 # after editing src/index.src.html
npm run audio                 # regenerate the score + SFX (tools/make-audio.cjs)
npx hyperframes preview       # scrub the timeline in HyperFrames Studio
npm run check
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
npx hyperframes render -q delivery --video-bitrate 10M -o renders/racknap-storefront-demo-4k.mp4
npx hyperframes render -q delivery --video-bitrate 10M --variables '{"theme":"light"}' -o renders/racknap-storefront-demo-4k-light.mp4
npx hyperframes render -q delivery --video-bitrate 10M --variables '{"theme":"dark"}' -o renders/racknap-storefront-demo-4k-dark.mp4
python3 tools/scan-flicker.py renders/racknap-storefront-demo-4k.mp4
```

* **Timing:** beats are `tl.*(…, <seconds>)` lines under the `SCENE 0X` banners; UI state times are in `T`, page swaps in `SWP`.
* **Camera:** `F(ux, uy, scale)` puts a window point at the screen centre; `cam(frame, at, dur)` tweens to it.
* **Cursor:** `MOVES` [start, end, from, to, arc], `CLICKS` and `HOVERS`; targets are measured live.
* **Data:** `V` (vendors: cost, markup, quantity, SKU counts), `CAT` (catalog rows), `NAME` (storefront name).
* **Copy:** headlines and captions are plain HTML (`#hero1`, `#cap1`–`#cap6`, `#hero6`, `#endline`).
* **Themes:** `--variables '{"theme":"light"}'` or `'{"theme":"dark"}'` restyle the stage with identical motion.
