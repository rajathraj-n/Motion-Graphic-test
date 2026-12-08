# Quote to Cash: RackNap Easy walkthrough (v2)

This version is 120 s, 30 fps, 16:9. It is authored at 1920×1080 and rendered at 3840×2160.

It revises "Thirty Seats" in the style of the self-service billing film: a charcoal and orange stage, a 3D browser window, floating cards and a step progress rail.

## What changed from v1

| Feedback | v2 |
| --- | --- |
| Show a heading at each process step and say it in the voiceover | Eight numbered step headings (Quote, Approve & send, Order, Provisioning, Subscription, Reconciliation, Invoice, Payment). The voiceover says each one ("Step seven. The invoice."). A progress rail across the top lights up the current step and ticks off the finished ones. |
| The screen jumps and flickers | There are no camera cuts and no crop zooms. Every window move is a tween. Page changes crossfade: the new page fades in on top, then the old one is hidden underneath. Scrolling never overlaps a page change. Only transforms, opacity and clip-path animate. |
| The opening looks old | The opening is now in modern, real colours: a green spreadsheet (ribbon, formula bar, sheet tabs, the active cell C5 = 30), a vendor portal in a current browser, and a blue mail client. The windows stack on depth planes, the open questions pile up, and everything collapses into one RackNap Easy window. |
| Show the full screen | The whole page is always visible inside the browser window. Key values are lifted out on floating cards beside it. |
| End on the quote-to-cash line | The film ends with the logo above "Quote to cash. Made easy.", with the orange line drawn under the tagline and held to the last frame. |
| Change the music | The bed is the Corporate Loop from the self-service film, extended to 120 s. It is muffled under the chaotic opening, opens up at the platform reveal, and ducks under the voice. |

## Timeline

| Time | Section |
| --- | --- |
| 0–13.7 s | Spreadsheet, vendor portal, inbox. "Where does the deal stand?" The "One platform" chip opens into the window. |
| 13.7–24 s | Business overview: renewal outlook, needs your attention, Create quote |
| 24–40 s | Step 1, Quote: Lakeshore Realty, Microsoft 365 Business Premium, Qty 30, total $660.00, Save (Draft) |
| 40–52 s | Step 2, Approve & send: request approval, approve, preview and send, record acceptance (Accepted) |
| 52–60 s | Step 3, Order: Convert to order, then Create order. The linked order is ORD-7928662. |
| 60–69 s | Step 4, Provisioning: Processing, Review fulfillment, Provisioned |
| 69–77 s | Step 5, Subscription: 30 licenses, Monthly, renews 11/17/2027 |
| 77–92 s | Step 6, Reconciliation: Microsoft vendor file, Run, Vendor 29 against RackNap 30, Field mismatch |
| 92–100 s | Step 7, Invoice: INV-7936856, $660.00, Unpaid, due 12/17/2026 |
| 100–108.5 s | Step 8, Payment: Review payment, Record payment, Paid, then the receipt in the customer view |
| 108.5–120 s | Recap of the four records on one orange line, then the end card |

## Build and render

```bash
python3 tools/make_music.py
```

```bash
node tools/build.mjs
```

```bash
npx hyperframes lint
```

```bash
npx hyperframes render --resolution landscape-4k --quality delivery -o renders/quote-to-cash-4k.mp4
```

| Path | Contents |
| --- | --- |
| `tools/build.mjs` | Every shot, cursor move, heading, card, caption and sound cue, in time order |
| `tools/intro.mjs` | The spreadsheet, portal and mail windows |
| `data/plates.json`, `data/ids.json` | Product captures from `../capture/capture.js` and the record IDs |
| `data/vo.json`, `data/words-*.json` | Voiceover placement and word timings, which drive captions and cues |
| `vo-lines.json` | The voiceover script |

## Notes

- **Voiceover:** Kokoro TTS (`af_heart`). Replace it with a recorded read before release. The timings come from `data/vo.json`.
- **Reconciliation data:** the vendor discrepancy (29 against 30) is illustrative sample data.
- **Opening windows:** the spreadsheet, portal and mail windows are generic and carry no third-party logos.
