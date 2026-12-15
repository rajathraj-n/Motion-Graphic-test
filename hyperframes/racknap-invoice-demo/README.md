# RackNap Easy · Invoice Download: 2.5D product film (HyperFrames)

This is an editable HyperFrames project. It renders a 15 s film at **3840×2160 · 16:9 · 60 fps** with a synced
soundtrack, then adds the logo sting at the start and end (about 20.6 s delivered). All UI, data and navigation come from the uploaded `RacknapEasy-Dashboard.html` (`../../demo/dashboard.html`).

| Scene | Time | What happens |
|---|---|---|
| 01 | 0–2 s | A layered invoice document over a charcoal gradient with orange ambient light. Headline "Invoice downloads. **Simplified.**" with an orange mask highlight. |
| 02 | 2–4.5 s | The document morphs into the real dashboard. The navigation rail lifts in Z. The cursor clicks Billing, then Invoices, which gets an orange stroke draw, magnification and glow. Caption "Access your **invoices.**" |
| 03 | 4.5–7 s | Invoice List. The other rows blur and dim while INV-2026-423 moves forward in Z. An orange bar appears behind the invoice number, then a click with a double ripple. Caption "Find the **right invoice.**" |
| 04 | 7–9.5 s | Shared-element transition from the row to Invoice Details. Bill to, Invoice items and Total float as 2.5D layers, clipped inside the window so nothing overhangs its edges, with orange highlights. The Total is magnified. Caption "Every detail. One place." |
| 05 | 9.5–12.5 s | Camera push-in on the real **Print / save PDF** button, which lifts with an orange edge light. Magnetic hover and a click, then the browser Print dialog with Destination "Save as PDF" and the Save click. Caption "Save as **PDF.**" |
| 06 | 12.5–15 s | The saved invoice becomes a floating layered PDF with a stroke-drawn checkmark and a controlled camera rotation. "Billing made **effortless.**" Ends on the RackNap Easy logo with a glossy light sweep. |

## House format (default)

The delivered films follow the house format used across the RackNap Easy films:

* **No headlines, captions, lower thirds or eyebrow labels.** The `text` composition variable defaults to `hide`.
  `--variables '{"text":"show"}'` (or `?text=show` in preview) brings back the original headlines, captions and end card.
* **The RackNap logo sting at the start and the end.** `tools/bookend.sh` puts `assets/video/racknap-logo-sting.mp4` (4 s)
  before and after the rendered film, with a 0.7 s dip through white at each join. The film is cut at 13.95 s on the
  floating saved PDF, so each delivered film runs about 20.6 s.

```bash
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
npm run render:final            # standard, light and dark: renders/work/master-*.mp4 + bookends
tools/render-all.sh light       # one theme
```

## Background themes

The same animation renders on three backgrounds, chosen with the `theme` composition variable:

| Theme | Look | File |
|---|---|---|
| `standard` (default) | Charcoal gradient with orange ambient light | `renders/racknap-invoice-demo-4k.mp4` |
| `light` | Warm porcelain with soft orange glow, charcoal headlines and the dark-text logo | `renders/racknap-invoice-demo-4k-light.mp4` |
| `dark` | Near-black with dimmer glow and a deeper vignette | `renders/racknap-invoice-demo-4k-dark.mp4` |

```bash
npx hyperframes render -q delivery --variables '{"theme":"light"}' -o renders/racknap-invoice-demo-4k-light.mp4
npx hyperframes render -q delivery --variables '{"theme":"dark"}'  -o renders/racknap-invoice-demo-4k-dark.mp4
```

The theme overrides are the `html[data-theme="light"]` and `html[data-theme="dark"]` CSS blocks in `src/index.src.html`.
In preview, add `?theme=light` or `?theme=dark` to the URL.

## Files

| Path | Role |
|---|---|
| `src/index.src.html` | **The editable source.** Contains the layout, CSS, GSAP timeline (scene by scene, commented), cursor engine and audio clips. |
| `index.html` | Generated from the source by `npm run build`. Do not edit by hand. |
| `assets/ui/*.png`, `ui/plates.json` | Real product UI plates, split into header, rail, main, row, cards and button, captured at 2–4× density. |
| `ui/doc-paper.html` | The invoice paper used in Scenes 01 and 06 and in the print preview. All figures match INV-2026-423. |
| `assets/audio/*.wav` | Original 120 BPM soundtrack and SFX (clicks, whooshes, PDF chime, sonic logo). |
| `assets/fonts/` | Montserrat (variable, OFL) and Inter (the product UI face). |
| `tools/` | `build.cjs`, `capture-plates.cjs` and `make-audio.cjs`. |

## Editing

```bash
npm run build                 # after editing src/index.src.html
npx hyperframes preview       # scrub the timeline in HyperFrames Studio
npm run check                 # lint, layout, motion and contrast checks
npx hyperframes snapshot --at 3.5,8.9,10.6
npx hyperframes render -q delivery -o renders/racknap-invoice-demo-4k.mp4
python3 tools/scan-flicker.py renders/racknap-invoice-demo-4k.mp4   # frame-by-frame blink / pop QA
```

**Render with deterministic capture.** Point HyperFrames at a `chrome-headless-shell` binary, so every
frame is captured with HeadlessExperimental.beginFrame only after it is fully composited. Without it,
HyperFrames falls back to screenshot capture, which is slower and less exact.

```bash
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
```

**Layering rule (no z-fighting).** `#cam`, `#app`, `#doc` and `#floaters` each have their own `perspective`
and are composited with `transform-style: flat`, in DOM order. Do not switch them back to `preserve-3d`.
Overlapping or near-coplanar layers in a shared 3D context flicker and slice each other from frame to frame.

* **Timing and motion:** every beat is a `tl.*(…, <seconds>)` line under the `SCENE 0X` banners in `src/index.src.html`.
* **Cursor path:**
  * `MOVES` lists each move as [start, end, from, to, arc].
  * `CLICKS` and `HOVERS` set the click and hover times.
  * Targets are `#hot-*` hotspots measured live, so the cursor stays locked to the UI through every camera move.
* **Copy:** headline and caption text are plain HTML (`#hero1`, `#cap2`–`#cap5`, `#hero6`).
* **Colours and type:** set by the `:root` tokens `--brand` (#F06023), `--charcoal` (#211E1E), `--white` and `--font-display` (Montserrat).
* **Product UI changed?** Re-capture the plates with `npm run capture`, then `npm run build`.
* **Audio:** edit `tools/make-audio.cjs`, then run `npm run audio`. Clip start times are on the `<audio class="clip">` tags.
