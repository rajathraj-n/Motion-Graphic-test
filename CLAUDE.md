# Motion-Graphic-test: working notes

## Delivery format (always)
Every video is delivered as two versions with identical timing, screens and camera: **with text** (chapter cards, captions, step bar) and **no text** (the same without those overlays).
Both start and end with `assets/racknap-logo-animation.mp4` (0.6 s dissolves), carry the D2 background music, and use the dark `#211E1E` background with orange grid and glows.
Preview at 720p first; 4K only after approval. File names: `<Title> (with text) <res>.mp4`, `<Title> (no text) <res>.mp4`.
**Readable time (client's rule, every video):** all text and every screen must stay long enough to read. Fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged screen details at least 2.5 s. Measure it before delivery (`quote-deep-dive/readtime.py`); if it does not fit, show less, not faster.
Brand: `#F06023`, `#211E1E`, Montserrat (headings), Archivo (body).

## quote-deep-dive/ : "W4 Quote management deep dive" (5:11, five chapters, voice-over)
Status: approved by the client; 720p and 4K delivered in `quote-deep-dive/final/`.
Template: AW1 original (branch `claude/eloquent-lovelace-oal0p2`, `walkthrough/`, commit `4e1458c`). Same design, voice and music.
Brief: 4-6 minute walkthrough of creating a quote, adding products and pricing, sending it, the customer reviewing it in their portal, and converting it to an order.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited.
- `script.js`: narration, captions and app actions. **Edit wording here.** `script_doc.py` writes `final/SCRIPT.md` from it.
- `capture.js`: runs the script in the real app and saves every state. Sample data and the customer's quote page live here.
- `voice.py` (Kokoro, `af_heart`), `timeline.py`, `audio.py`, `render.py`: as in AW1. Checks: `readtime.py` (reading time), `stills.py` (one still per caption).
- `bash build.sh 720 720p <kokoro dir>` or `bash build.sh 2160 4K <kokoro dir>`. Model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`.
- Not in the client's app, made for the video: the customer's Quotes menu, list, quote page and online accept, and the customer dashboard labels.
