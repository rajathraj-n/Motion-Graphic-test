# Quote to Cash: RackNap Easy walkthrough (v6)

This version runs 154.9 s at 30 fps in 16:9. It is authored at 1920×1080 and rendered at 3840×2160, in three themes:

| Theme | Build | Look |
| --- | --- | --- |
| Dark | `THEME=dark node tools/build.mjs` (default) | A cold, near-black chaos room, then the charcoal and orange stage |
| Light | `THEME=light node tools/build.mjs` | A pale, faded chaos room, then a warm white stage |
| Hybrid | `THEME=hybrid node tools/build.mjs` | The dark chaos room, then the white stage from the logo on |

The audio is the same in all three. `tools/mix_audio.py` rebuilds it from `index.html`, so a new mix can be put onto rendered video without rendering again.

## What changed from v5 (in v6)

| Feedback | v6 |
| --- | --- |
| No headlines, lower thirds or eyebrow labels | Removed: the eight "Step 0n / 08" eyebrows with their step titles and sublines, the 0:11 "Where does the deal stand?" pop-up, the recap headline, every tag on the orange highlight boxes, and the label line on each floating card and recap card. The voice still names each step, and the progress rail at the top lights up with it. |
| The logo animation from the Thirty Seats film, at the start and at the end | **Open (0:00–0:03):** charcoal screen, the orange line draws from the centre, the logo resolves out of a blur with the sonic logo, then the charcoal frame opens onto the chaos room. **Close:** the recap blurs away, the charcoal frame closes in, the orange line draws, the logo resolves out of a blur, and "Quote to cash. Made easy." appears word by word, held to the last frame. The close is charcoal in all three themes, as in Thirty Seats. Everything else moves 3 s later. |
| One continuous soundtrack (from v5) | The chaos build is time-stretched and pitched to the platform track's key and tempo (E, 116.73 BPM) and runs on the same beat grid. A two-bar equal-power crossfade ends on the logo downbeat. The platform's filter then opens over four bars into its drop, which lands with the product window. The platform track's own half-second break before the drop is filled, and a soft swell leads into it. Across the join the music moves less than 4 dB from one 0.4 s slice to the next. |

## What changed from v4 (in v5)

| Feedback | v5 |
| --- | --- |
| "Where does the deal stand?" should pop up at 11 s, centred, in the brand colour | At 0:11 the screen darkens and the question pops up in the centre with a spring, over an orange glow, with "deal stand?" on the brand-orange block. The voice asks it at the same moment. It holds while the tools collapse behind it, then clears for the logo (0:12.7). |
| Premium music instead of generated music | Both cues are now Envato Elements tracks licensed by you (see `assets/music/envato/CREDITS.md`). **Chaos:** the 12 s build of "Blockbuster Suspense with Ticking Clock" (Orchestralis, 120 BPM), cut so its hit lands on the logo, and lightly aged for the old way. **Platform:** "Upbeat Corporate Technology" (118 BPM, 2:35), placed so that its main section starts as the product window appears and its own ending plays out under the end card. The v4 scoring stays: thuds as the tools land, silence before the logo, a riser and impact, the bloom on the window, and 11 dB ducking under the voice (median voice-over-music gap 12 dB). |

## What changed from v3 (in v4)

| Feedback | v4 |
| --- | --- |
| A darker, old-style chaos part | The opening now plays in a cold, near-black room with a blue-grey haze, heavy grain and a deep vignette. The spreadsheet, portal and mail windows are washed out (lower saturation, a slight sepia, darker). At the logo the cold room lifts away and the warm orange stage appears, so the change from the old way to the platform is visible as well as audible. |
| New music for the chaos part | The chaos part is now scored to the picture: a dark MusicGen cue (dissonant old piano, low cello), made old with crackle and tape wobble. Under it, a low drone swells, a clock speeds up from 70 to 140 BPM, and a low thud lands as each tool arrives. Everything drops to silence 0.3 s before the logo. |
| The transition to one platform | A riser peaks into that silence, and a deep impact lands on the logo. The platform bed starts muffled under the logo and opens up fully as the product window appears. |
| The best music | The platform bed is new: a 118 BPM modern product-launch track (clean electronic drums, claps, bright plucks, warm pads). It is made from four MusicGen sections joined on the beat with one-bar crossfades. |

## Benchmarks

**Measured** on this mix:

| Measure | Benchmark | v4 |
| --- | --- | --- |
| Integrated loudness | −16 LUFS for web and app playback (Apple and Spotify normalise to about −16; YouTube to −14) | −16 LUFS on the master |
| True peak | ≤ −1 dBTP | about −1.2 dBTP |
| Voice above music | about 10–15 dB for voice-led product films | median 12 dB; 7–12 dB in the chaos part, where the build is meant to press |
| Tempo of the platform bed | 100–125 BPM for SaaS launch and explainer beds | 117.6 BPM (measured), steady across all four sections |

**Conventions** shared by SaaS launch films from companies such as Stripe, Slack, Notion, Salesforce and HubSpot (a description of their usual structure, not measurements of their videos):

| Convention | v4 |
| --- | --- |
| A sparse, dark or muted problem section that builds tension | Dissonant piano, drone and an accelerating clock; cold, washed-out picture |
| Sound hits synced to on-screen events | A thud on each tool landing, an impact on the logo |
| A silence or drop just before the reveal | 0.3 s of silence, then the impact |
| An upbeat, clean product bed after the reveal, kept under the voice | A 118 BPM bed, ducked 11 dB under every line |
| The music resolves with the brand end card | The bed rings out under "Quote to cash. Made easy." and the sonic logo plays |

## What changed from v2 (in v3)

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
python3 tools/gen_music_v4.py
```

`gen_music_v4.py` writes two chaos candidates (`assets/music/v4/A1.wav`, `A2.wav`) and four platform sections (`B1`–`B4`). `make_music.py` uses `A2` by default; pass `A1` to try the other.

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
| `tools/gen_music_v4.py` | MusicGen (`facebook/musicgen-small`, run locally on the CPU) for the v4 cues. The v3 generators (`gen_music.py`, `gen_music_b.py`) are kept for reference. |
| `tools/make_music.py` | The scored chaos part (drone, clock, thuds, silence before the logo), the riser and impact, beat-aligned joins, the bloom on the window, ducking and the fade |
| `vo-lines.json`, `assets/voice3/` | The voiceover script, one clip per sentence |
| `data/plates.json`, `data/ids.json` | Product captures and record IDs |

## Notes

- **Voiceover:** Kokoro TTS (`af_heart`, speed 0.95). Replace it with a recorded read before release.
- **Music:** generated locally with MusicGen small. Meta released the model weights under CC-BY-NC 4.0, a non-commercial licence. Before a commercial release, have legal confirm the music can be used, or replace it with a licensed track; the mix script will take any two files as `cueA_raw.wav` and `cueB_raw.wav`.
- **SFX:** the Pixabay set, including the riser, the bass impact and the whoosh (`assets/sfx/CREDITS.md`).
- **Reconciliation data:** the vendor discrepancy (29 against 30) is illustrative sample data.
- **Mix:** checked by meter, not by ear.
