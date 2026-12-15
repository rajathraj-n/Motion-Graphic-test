# RackNap Easy · Customer self-service billing: 68 s SaaS demo film (HyperFrames)

An end customer (Lakeshore Realty) opens their MSP's billing portal, **checks subscriptions**, **downloads the invoice
as a PDF** and **pays it online**. Nobody emails anybody. The MSP (Great Lakes Cloud) sees the invoice go from Open to
Paid on its own. The pitch to MSPs: **fewer tickets, faster payment.**

This is an editable HyperFrames project. It renders to **3840×2160 · 16:9 · 60 fps · exactly 68.0 s** with a synced
soundtrack. It uses the same stage (charcoal and orange), type, logo, premium cursor and end card as the storefront
film, with a new layout:

- **3D camera shots**: the browser window swings into a new pose for each step (turned left, turned right, tilted back
  for the payment, square-on for reading), with ghost windows stacked behind it for depth. It always shows the whole
  page, with no crop zooms;
- **floating 3D cards**: for each step, real UI cards lift out of the page beside the window (monthly total, licenses in
  use, balance due, the downloaded PDF, payment received, the MSP's Open → Paid status and receivables);
- a slim **progress bar** across the top showing the four steps, a "tickets avoided" counter, the customer question
  just answered (struck through) and the payment status.

## House format (default for every render)

1. **No headlines, lower thirds or eyebrow labels.** The opening and closing headlines, the eyebrow kickers and the
   end-card line are hidden (`text` variable, default `hide`), so editors can add titles from templates. With the text
   gone, the intro tickets move down into the headline space and the closing receipt is centred.
2. **Logo sting at both ends**: `assets/video/racknap-logo-sting.mp4` (4 s, the same animation as the storefront
   film) opens and closes the film, joined with a 0.7 s dip through white (`tools/bookend.sh`). It replaces the
   built-in end card: the film is cut at 62.35 s, so each delivered file runs about 69 s.
3. **Music**: the supplied "A Corporate Loop" (`assets/audio/a-corporate-loop.wav`), extended to 68 s and levelled by
   `tools/make-music.sh` into `assets/audio/music.wav`.

To bring the text back: `--variables '{"text":"show"}'`.

| Version | File |
|---|---|
| Standard (charcoal + orange) | `renders/racknap-selfservice-demo-4k.mp4` |
| Light | `renders/racknap-selfservice-demo-4k-light.mp4` |
| Dark | `renders/racknap-selfservice-demo-4k-dark.mp4` |

| Scene | Time | What happens |
|---|---|---|
| 00 | 0–6 s | Six billing tickets pile into an MSP inbox ("Can you resend last month's invoice?", "How many licenses do we have?", "Where do I pay this invoice?" …). A portal chip morphs into the browser window. |
| 01 | 6–22 s | The customer's mailbox shows "Your November invoice is ready · $720.00", and they sign in to the portal. **Subscriptions**: 3 active, 60 licenses. Opening a row shows seats, price and renewal in a side panel. In the top bar, "How many licenses do we have?" is struck off. |
| 02 | 22–33 s | **Invoices** → INV-2026-401 opens as a paper invoice. **Download PDF**: the file drops to the downloads shelf. "Can you resend the invoice?" and "Can we get that as a PDF?" are struck off in the top bar. |
| 03 | 33–45 s | **Pay now**: a card or ACH sheet with autopay on. Paying $720.00 moves from processing to success, with a toast. "How do we pay you?" is struck off. Payment arrives **3 days early**. |
| 04 | 45–57 s | The MSP's RackNap Easy view: INV-2026-401 moves from Open to **Paid** in the invoice list, receivables roll down by $720.00 and the activity feed fills in (viewed, downloaded, paid, receipt emailed). |
| 05 | 57–62.6 s | The receipt RCPT-026401 floats with "Billing tickets avoided **4**", "Time to payment **3 days early**" and "In your ledger **Reconciled**". |
| 06 | logo | The RackNap logo sting (also opens the film). |

All numbers come from one table (`SUBS` in `src/index.src.html`):

- Microsoft 365 Business Premium: 20 × $22 = $440
- Acronis Cyber Protect Cloud: 20 × $12 = $240
- Defender for Office 365: 20 × $2 = $40

That is **$720.00**, used in the email, the invoice, the payment, the toast, the MSP row, the feed and the receipt.

## Mistakes from the earlier films, avoided here

| Problem in an earlier film | How this one avoids it |
|---|---|
| Blinks and z-fighting between 3D layers | `transform-style: flat` everywhere. No `preserve-3d`. |
| Double exposure when text or pages change | `stackAt()` fades the old layer out fully before the new one fades in: URL bar, pills, buttons, page swaps, top-bar states. |
| A dark dip for one frame at the sheet → window hand-off | The chip morphs (clip-path) into the window, which appears between two identical white frames. |
| UI hanging over the window edge | The pay sheet, toast and downloads shelf are clipped inside the window. Floating cards are separate layers placed beside the window, never across it. |
| Cursor resting in empty space while the window moves | Every resting point of the cursor is anchored to a live element on the page. |
| Pages cropped by zooming in | No lens zooms: the window is enlarged (1.08×) and always shows the full page. |
| A page blinking in, out and in again when it opens | Every entrance animation applies its start state from frame 0 and starts exactly at the page swap. |
| Hover glow beside the cursor | The glow is centred on the exact point the cursor aims at. |
| The cursor missing its targets | The cursor aims at live `getBoundingClientRect()` positions measured after layout, including through the window tilt. |
| Camera moves stacking up | Every 3D shot and drift is logged, and a build-time check (`console.error`) fails if two of them overlap. |
| Numbers that disagree between scenes | One data table drives every amount and count. |
| Low-contrast small text | `hyperframes check` passes contrast on every sampled frame. |
| Text or chips cut off at the frame edge | Outro chips are repositioned inside the safe area, and layout checks are clean. |
| Layout-property animation (left/top) | Only transforms, opacity and clip-path are animated. |
| Non-deterministic frames | No `Math.random()` and no `Date.now()`. Audio is synthesized deterministically by `tools/make-audio.cjs`. |

## Edit and render

`src/index.src.html` is the source. `index.html` is generated from it by `tools/build.cjs`, which adds the audio clips.
Run all commands from this folder:

```bash
node tools/make-audio.cjs
```

```bash
node tools/build.cjs
```

```bash
npx hyperframes check
```

All three 4K versions in the house format (renders a 16 Mbps master per theme into `renders/work/`, then adds
the logo sting at 9 Mbps):

```bash
tools/render-all.sh
```

```bash
python3 tools/scan-flicker.py renders/racknap-selfservice-demo-4k.mp4
```
