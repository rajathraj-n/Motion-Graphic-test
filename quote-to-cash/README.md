# Quote to Cash: RackNap Easy walkthrough (v3)

This version runs 151 s at 30 fps in 16:9. It is authored at 1920×1080 and rendered at 3840×2160.

It keeps the look of the self-service billing film: a charcoal and orange stage, a 3D browser window, floating cards, step headings and a progress rail.

## What changed from v2

| Feedback | v3 |
| --- | --- |
| Show only the logo at about 12 s, as in the earlier film | At 12.4 s the chaos collapses and the RackNap Easy logo appears alone on the dark stage, with a glow and a light sweep. The voice says "Meet RackNap Easy. The whole deal, on one platform." The window then rises in. |
| Remove the voiceover subtitles | There are no captions. On-screen text is limited to the step headings, highlight labels and value cards. |
| Different music for the chaos (worried, tense, old) | Cue A, generated with MusicGen, is a nervous minor piano over low strings. It is band-limited, with tape wobble, vinyl crackle and a clock ticking at 80 BPM. |
| Show the music transition from chaos to one platform | Cue A drains away under a riser. A low impact lands on the logo, and Cue B, a bright modern corporate bed also generated with MusicGen, opens up over 1.6 s. |
| Different music overall | Both cues are new. The Corporate Loop is no longer used. |
| A viewable, readable walkthrough; it can run past 2 minutes | The film now runs 151 s. Each voice sentence is tied to the action it describes, and the film holds on a result until the sentence finishes (`holds` in `data/timeline.json`). The window is larger (98 % page scale) and the highlight labels are larger. |
| End on the quote-to-cash line | The film ends on the logo above "Quote to cash. Made easy.", with the orange line held to the last frame. |

## Timeline

| Time | Section |
| --- | --- |
| 0–12.4 s | Spreadsheet, vendor portal, inbox. "Where does the deal stand?" |
| 12.4–16 s | The logo alone, then the platform window rises in |
| 16–28.9 s | Business overview: what's renewing, what needs attention, Create quote |
| 28.9 s | Step 1, the quote: Lakeshore Realty, Microsoft 365 Business Premium, Qty 30, $660.00, saved as Draft |
| 50.9 s | Step 2, approve and send: approval, preview, send, customer acceptance |
| 66.8 s | Step 3, the order: Convert to order, linked order ORD-7928662 |
| 76.4 s | Step 4, provisioning: Processing, Review fulfillment, Provisioned |
| 89.3 s | Step 5, the subscription: 30 licenses, monthly billing, renewal date |
| 100.1 s | Step 6, reconciliation: Microsoft, vendor 29 against RackNap 30, Field mismatch |
| 118.2 s | Step 7, the invoice: INV-7936856, status, due date |
| 127.9 s | Step 8, payment: Record payment, Paid, receipt in the customer workspace |
| 140.5 s | Recap: "One deal. Every step. One platform." |
| 144.9–151.3 s | End card: "RackNap Easy. Quote to cash. Made easy." |

## Build and render

```bash
python3 tools/gen_music.py 30
```

```bash
python3 tools/gen_music_b.py
```

`gen_music.py` makes Cue A and the first Cue B section; keep its first 46 s as `cueB_0.wav`. `gen_music_b.py` makes three more Cue B sections, which `make_music.py` joins with crossfades.

```bash
node tools/build.mjs
```

```bash
python3 tools/make_music.py
```

```bash
npx hyperframes lint
```

```bash
npx hyperframes render --resolution landscape-4k --quality delivery -o renders/quote-to-cash-4k.mp4
```

`build.mjs` writes `data/timeline.json`, which holds the duration, the logo time and where each voice line sits. `make_music.py` reads that file, so run it after every build that changes the timing.

| Path | Contents |
| --- | --- |
| `tools/build.mjs` | Every shot, cursor move, heading, card and sound cue. The choreography is on the v2 clock, and `SCHED`, `M()` and the holds map it onto the v3 clock. |
| `tools/intro.mjs` | The spreadsheet, portal and mail windows |
| `tools/gen_music.py`, `tools/gen_music_b.py` | MusicGen (`facebook/musicgen-small`, run locally on the CPU) for Cue A and the Cue B sections |
| `tools/make_music.py` | Ageing of Cue A, the riser and impact transition, bloom, ducking and the final fade |
| `vo-lines.json`, `assets/voice3/` | The voiceover script, one clip per sentence |
| `data/plates.json`, `data/ids.json` | Product captures and record IDs |

## Notes

- **Voiceover:** Kokoro TTS (`af_heart`, speed 0.95). Replace it with a recorded read before release.
- **Music:** generated locally with MusicGen small. Meta released the model weights under CC-BY-NC 4.0, a non-commercial licence. Before a commercial release, have legal confirm the music can be used, or replace it with a licensed track; the mix script will take any two files as `cueA_raw.wav` and `cueB_raw.wav`.
- **SFX:** the Pixabay set, including the riser, the bass impact and the whoosh (`assets/sfx/CREDITS.md`).
- **Reconciliation data:** the vendor discrepancy (29 against 30) is illustrative sample data.
- **Mix:** checked by meter, not by ear.
