# Thirty Seats: RackNap Easy launch spot

105 s · 30 fps (3,150 frames) · 16:9 · authored at 1920×1080, rendered to 3840×2160.
Editable HyperFrames project.

## Render

```bash
npx hyperframes render --resolution landscape-4k --quality delivery -o renders/thirty-seats-4k.mp4
```

Preview in the browser with `npx hyperframes preview`.

## Rebuild from source

The compositions are generated. Edit the generators, then run:

```bash
node tools/build.mjs
```

| File | What it holds |
| --- | --- |
| `tools/lib.mjs` | Studio look, cursor (25 px, tip-origin, I-beam, orange ring on primary actions only), `ProductShot` camera rig, highlights, callouts |
| `tools/legacy.mjs` | 00:00–00:12 legacy act (spreadsheet C5 = 30, portal tabs, buried invoice) |
| `tools/build.mjs` | Product scenes 00:12.30–01:36, the orange-line reveal, captions, audio lanes |
| `tools/endcard.mjs` | Recap planes and the #211E1E end card |
| `tools/make_music.py` | Cue A (84 BPM, D pedal) and Cue B (104 BPM, D major), with stems in `assets/music/` |

## Product captures

Every product frame is a real capture of the RackNap Easy prototype: `../capture/capture.js`, using Playwright at 3× scale.

- Role: Distributor admin, with All organizations selected.
- Clock: pinned to 17 Nov 2026.
- Contact details: blurred and framed out.
- Plates: re-cropped to fit, then copied into `assets/plates/`, `data/plates.json` and `data/ids.json`. Every anchor is data-driven, so a recapture flows through when you rebuild.

Record IDs in this cut:

| Record | ID |
| --- | --- |
| Quote | QT-b7dfab2aad7b |
| Order | ORD-7928662 |
| Subscription | SUB-7936856 (30 licenses) |
| Invoice | INV-7936856 |

The reconciliation upload (`../capture/vendor-recon.csv`, `id,customer,plan,qty`) is illustrative sample data. It reports 29 seats for the 30-license subscription.

## Audio

| Element | Source |
| --- | --- |
| VO | Kokoro TTS (`af_heart`), placed on the script timecodes; word timings from Whisper |
| Music | Synthesized procedurally as placeholder cues; swap in licensed tracks using the stems as a guide |
| SFX | Bundled Pixabay set (see `assets/sfx/CREDITS.md`) |

The mix was checked by meter, not by ear.
