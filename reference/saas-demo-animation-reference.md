# SaaS Demo Video – Animation Reference

**Source analysed:** Envato Elements "SaaS Product Promo" (After Effects template), preview video
**Preview specs:** 16:9, 30 fps, 56.7 s (includes ~3 s of "Tutorial Included / Easy To Edit" marketplace end cards, which we drop)
**Our target:** a ~30-50 s product demo in the same style, with our own brand, UI and copy

> The template's brand name ("DataScope"), UI screens, photos and copy are placeholders and must **not** be reused.
> Only the *motion language, pacing and style* are used here as a reference.

Frame sheets for each section are in `reference/frames/`. Every tile has its timestamp.

| Sheet | Covers |
|---|---|
| `sheet_0.png` / `sheet_20.png` / `sheet_40.png` | Whole video, 1 frame per second |
| `d_intro.png` | 0-4 s, one frame every 0.2 s (blur-in text) |
| `d_search.png` | 4-8 s, one frame every 0.2 s (3D search bar) |
| `d_kinetic.png` | 41-47 s, one frame every 0.3 s (kinetic type + tagline) |

---

## 1. Style guide

| Item | Value |
|---|---|
| Background | Near-black `#0B0B0B` / `#0C0C0C`, pure black `#000000` in transitions |
| Accent | Orange `#FF6418`, used for the logo, highlight words, buttons and glows |
| Glow / ambient | Burnt orange `#752E0F` → `#572710`, as large soft gradients in the corners |
| Grid | Thin orange lines (~10-15 % opacity), about 8×5 cells across the frame, plus a few tiny star dots |
| Text | White `#FFFFFF`, secondary text in grey (~55 % white) |
| Font | Geometric grotesk. Closest free match: **Plus Jakarta Sans** or **Manrope** (SemiBold for headlines, Regular for body). Kinetic section uses **Inter Tight / Manrope Medium**, all caps |
| UI mock | Dark tablet/iPad frame with a thin light-grey bezel; UI inside is dark with orange CTAs |
| Recurring motif | Thin orange "fibre" curves that converge to a central logo node (like a data-flow fan) |
| Look | Premium, dark, cinematic. Shallow depth of field, motion blur on every move, 3D camera tilts |

## 2. Motion language (reuse in every scene)

1. **Blur-in text.** Text starts with heavy Gaussian blur (~40-60 px), opacity 0 and a slight scale-up (~110 %), then resolves over **0.3-0.4 s** with a strong ease-out. It leaves with the reverse, or with a horizontal directional blur/stretch.
2. **Horizontal smear exit.** Words stretch sideways with directional blur (~0.2 s), and letter tracking widens as they fade (see "Real-time a n a l y t i c s" at 1.0 s).
3. **Two-tone emphasis.** A sentence lands in white, then 0.3-0.5 s later the key word(s) turn orange (`Track every **opportunity.**`, `Smarter Business **Start Here**`).
4. **3D camera fly.** UI elements enter at a steep 3D angle, very close to the lens, with depth-of-field blur. The camera then pulls back and straightens over ~1 s (ease in-out) to a flat front view.
5. **Push-in / pan inside the device.** After the device lands, the camera dollies into a region of the screen, pans across it, then pulls back out to the full device. Each move is about 1-1.5 s, with a short hold between.
6. **Cursor beats.** A small arrow cursor glides in, clicks (button scales to ~95 % then back) and triggers the next scene.
7. **Dip-to-black cuts.** Short fades through pure black (~0.2-0.4 s) separate the major sections.
8. **Light sweep.** A soft white glint passes across headline text (44.9 s) just before the colour change.

Easing: almost everything uses a strong **ease-out** (roughly cubic-bezier 0.16, 1, 0.3, 1, or AE Easy Ease with 80-90 % influence on the incoming side). Nothing is linear except slow background drifts.

## 3. Shot-by-shot breakdown

| # | Time | What happens | Motion details | Rebuild |
|---|---|---|---|---|
| 1 | 0.0-0.8 | **"Business Intelligence Platform"** (white, small) | Starts huge and blurred (fills the frame), then scales down and de-blurs to small centred text by 0.6 s. Holds, then fades/blurs out | Easy |
| 2 | 0.9-1.6 | **"Real-time analytics"** | Enters with tracking widened and directional blur, then snaps tight at 1.4 s. Exits by shrinking and drifting down-left | Easy |
| 3 | 1.7-3.4 | **"Track every opportunity."** | Blur-in at large size (1.8 s), then a horizontal light-smear (2.2 s) settles into the final weight. At 2.6 s "opportunity." turns orange. Exits with a left-to-right blur wipe (3.4 s) | Easy |
| BG | 0-7 | Background for the intro | Black, orange perspective grid, orange glows bottom-left and right edge. Glows slowly drift/pulse | Easy |
| 4 | 3.6-4.0 | Dip to black | — | Easy |
| 5 | 4.0-5.5 | **Search bar** fly-in ("Data that drives growth" + orange Search button) | Rounded bar with an orange neon stroke and outer glow, extreme close-up at ~25° tilt, moving diagonally. The camera pulls back while the bar rotates flat to centre | Medium (3D layer + camera) |
| 6 | 5.5-7.0 | Cursor clicks **Search** | Cursor slides in from the lower right (5.8 s), clicks at 6.0 s (button press). The bar shrinks slightly as the scene darkens | Easy |
| 7 | 7.0-7.7 | Dip to black | The bar collapses into a tiny dot, then black | Easy |
| 8 | 7.8-9.0 | **Tablet reveal**: hero page "Everything On Dashboard" | Tablet swings in at a 3D angle (Y-rotation ~20°) and straightens to the front | Medium |
| 9 | 9.0-12.5 | Push into the hero | The camera dollies into the headline (tilted), pans across the subtitle and CTA, then drops to the "fibre" diagram | Medium |
| 10 | 12.5-14.5 | Data-flow motif | Close-up on the integration icons with orange fibre lines converging to the central logo. Slow drift | Medium (line animation with Trim Paths) |
| 11 | 15.0 | Pull back to the full tablet; cursor scrolls | — | Easy |
| 12 | 16.0-20.5 | Feature section **"Understand Every Click" / "Your Archive of progress"** | Hard cut inside the device. Camera tilts and pans across the image card and the floating chat-bubble UI card (parallax: the bubble moves faster than the page) | Medium |
| 13 | 21.0-23.0 | Back to the full tablet; cursor scroll to the next section | — | Easy |
| 14 | 23.0-28.5 | **"Revolutionize Your Business with Our AI-Powered Features"**: 4 feature columns with orange line icons | Push-in, then a slow horizontal truck across the 4 columns, tilt, pull back | Medium |
| 15 | 29.0-37.0 | **"In the spotlight"** blog cards (4 photos) | Same pattern: tablet, push into the cards, a strongly tilted 3D pan across the photos (heavy depth of field), pull back | Medium |
| 16 | 37.5-39.0 | Tablet shrinks away into black | Scales to about 30 % and fades | Easy |
| 17 | 39.0-40.8 | **"Market Analytics"** then **"See What's Next…"** | Blur-in text over a black-to-orange corner glow. "See What's" in orange, "Next…" in white | Easy |
| 18 | 41.5-43.2 | Kinetic type: **YOUR BUSINESS / CLEARLY ◆ VIZUALIZE / FROM DATA TO DECISION** | Words fade in one by one, in grey, then turn white, on the grid background. A small orange abstract image sits in the centre gap. At 43 s everything scales up fast (camera rush) | Medium |
| 19 | 43.4-43.8 | Zoom through the centre image | The centre image scales to fill the frame (transition wipe) | Easy |
| 20 | 44.0-46.5 | **"Smarter Business Start Here"** | Words drop in staggered from the lower right (baseline wave), settle, then a white light sweep. "Start Here" turns orange at 45.5 s. Blur-out left to right at 46.3 s | Easy |
| 21 | 47.5-53.5 | **Logo end card** | Orange logo mark scales in with motion blur (48 s). The wordmark types/blurs in under it (49-50 s). Hold | Easy |
| — | 54-56.7 | "Tutorial Included / Easy To Edit / Get Yours Now" | Marketplace cards only. **Drop these** | — |

### Pacing summary
- **Hook (0-3.5 s):** three fast text beats of about 1 s each, high energy.
- **Product teaser (4-7.5 s):** one hero UI element (search bar) plus a click.
- **Product tour (8-38 s):** 4 sections, about 5-7 s each. Every section follows the pattern **device wide → push in → 3D pan → pull back → cursor action → next**.
- **Payoff (39-47 s):** tagline + kinetic typography.
- **Brand lock-up (48-53 s).**

## 4. Mapping to our demo video (fill in)

| Reference beat | Our content |
|---|---|
| Hook line 1 – category | e.g. "______ Platform" |
| Hook line 2 – key benefit | e.g. "______" |
| Hook line 3 – promise (orange keyword) | "______ **______**" |
| Hero UI element (search bar equivalent) | our signature input / widget: ______ |
| Tour section 1 – landing/hero screen | screenshot: ______ |
| Tour section 2 – feature detail | screenshot: ______ |
| Tour section 3 – feature grid | screenshot: ______ |
| Tour section 4 – content/cards | screenshot: ______ |
| Tagline (kinetic) | 3 lines: ______ / ______ / ______ |
| CTA line (orange keyword) | "______ **______**" |
| Logo + wordmark | our logo (SVG/AI) |

## 5. Assets needed from us

- Logo (SVG or AI) and brand colours (if not orange `#FF6418`)
- 4-5 high-resolution UI screenshots (at least 2560 px wide, so we can push in without blur)
- All copy lines for the table above
- Fonts (or approval to use Plus Jakarta Sans / Manrope)
- Format: 16:9 1080p (reference), plus 9:16 if needed for social
- Music: the reference uses an upbeat electronic track with hits on each text beat. License our own
