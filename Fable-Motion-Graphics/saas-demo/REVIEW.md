# Review — Arcline 30 s product demo

## Creative calls
- Built storyline A, "One dip, traced" (see STORYLINES.md): one number (EMEA revenue −8.2%) travels from the hook to the forecast fix.
  Not built: B "The 9:02 standup" (one continuous take from a desk into the screen), C "Signal / noise" (kinetic type cut on the beat).
- Arcline is a fictional product; every number, company name and screen is illustrative. There was no real product UI to capture, so the dashboard is drawn.
- Glass panels and blue gradients are on HyperFrames' default "banned" list; they are in because the brief asked for them, rationed to the product world.
- Worlds: light chart (hook) → dark swarm of 11 disconnected tools (tension) → brand-blue flood (reveal) → glass dashboard (proof) → 3D exploded layers (payoff) → light end card.
- Transitions: zoom-through an amber data point, collapse + colour flood, mark carried into the sidebar slot, 3D tilt-in, punch-ins, tooltip morphing into the insight panel, layers flying through camera.
- Authored 1920×1080 and rendered 3840×2160 via deviceScaleFactor 2 (true 4K raster, not an upscale), 60 fps, render-time motion blur on (filter tier, 240° shutter).

## Sound
- Music: generated locally with MusicGen (small) from a text prompt, 120 BPM detected, trimmed so beats land on whole and half seconds; the payoff explosion lands on the 22.0 s beat. Loudness-normalised to about −17 LUFS.
  A HeyGen catalog track (`npx hyperframes auth login`) or your own licensed track would be a better bed; swap `assets/music/bed.wav`.
- SFX: the bundled Pixabay-licensed set; each placed so its measured peak lands one frame after the picture.
- The sound was measured (onsets, peaks, loudness), not heard.

## Measured vs looked at
- `hyperframes check`: 0 errors. Kept warnings: dashboard chrome labels flagged `line_unread`/`text_below_floor` because the camera keeps moving over them; they are context, not lines to read.
- Looked at: review sheets (every scene, every seam, phone width), the payoff range, one 4K frame crop.

## Weakest shot and next steps
- 9.6–10.3 s: the dashboard lands as an empty glass slab for ~0.4 s before its content builds. With more time, build the content inside it during the tilt.
- The chaos swarm's first 0.15 s is a near-empty dark frame.

## Rendering notes (this machine)
- Software-GL Chrome hangs on very short renders of scenes that use CSS perspective (the calibration-skipped path). Full-length renders are fine.
- Large `filter: blur()` colour fields cost ~8 s/frame at 4K; they are radial gradients now (~0.6 s/frame).
