# RackNap Easy: 15-second product demo with a custom animated cursor

| File | What it is |
|---|---|
| `out/racknap-easy-demo.mp4` | Rendered video: 1920×1080, 60 fps, 15 s, with the click sound track |
| `racknap-easy-demo.html` | Self-contained interactive version (open it in a browser and press Play) |
| `dashboard.html` | Source RackNap Easy dashboard prototype (unchanged) |
| `src/template.html` | Motion engine: camera, cursor, hover, ripples, print dialog, timeline |
| `build.js` / `render.js` | Build the single-file demo, then render it frame by frame to MP4 |

```bash
node demo/build.js && node demo/render.js   # writes demo/out/racknap-easy-demo.mp4
```

## Storyboard
| Time | Beat |
|---|---|
| 0.0–1.9 s | Camera settles on the dashboard. The cursor glides to **Billing**, gets a magnetic pull and glow, and clicks |
| 1.9–3.1 s | Moves to **Invoices** and clicks. The list rises in |
| 3.1–6.3 s | Moves to **INV-2026-423**. The row lifts, the background dims and the camera pushes in. Click, then the invoice details are revealed from the dim |
| 6.5–9.7 s | The page scrolls, then a close-up of **Print / save PDF**: hover lift and glow, a precise click and a double-ring ripple |
| 9.6–13.2 s | The camera pulls back into the browser print dialog. The cursor checks **Save as PDF** and clicks **Save** |
| 13.0–15 s | The download confirmation (`INV-2026-423.pdf`) appears and the cursor comes to rest on it |

## How the motion is built
- **Cursor**: an SVG arrow in brand orange `#F06023`, with a gradient, an extruded edge and a bevel highlight for depth. It has a thin white outline and two soft drop shadows, so it stays readable on light, dimmed and dark backgrounds. The shadow tightens when the cursor is pressed.
- **Movement**: each move follows a cubic Bézier path with a slight arc. Timing blends ease-in-out with a damped spring (ζ≈0.86), which gives smooth acceleration, a soft landing and a settle of under 1%.
- **Magnetism**: in the last ~90 px the cursor is pulled toward the target's centre.
- **Motion blur**: two faint ghost copies trail behind the cursor along its velocity, and only at speed.
- **Hover**: a subtle orange radial glow, plus a 1–2 px lift with an orange-tinted shadow on the real DOM element.
- **Click**: the cursor scales 100 → 85 → 100 % over 200 ms. Two orange rings expand, staggered by 85 ms, and a short synthesized digital click plays. The same sound is baked into the MP4.
- **Sync**: every cursor point, ripple and glow is attached to the live position of a real UI element and projected through the camera each frame. Pan, zoom and scroll therefore never knock it off its target, and clicks fire the app's real handlers.
- **Determinism**: everything is a function of time on a fixed 60 fps step. Live playback and the rendered video match frame for frame.

Note: browsers don't let a page capture the native print dialog, so the "Save as PDF" step is a faithful system-style recreation driven by the same timeline.
