# Motion-Graphic-test: working notes

## Delivery format (always)
Every video is delivered as two versions with identical timing, screens and camera: **with text** (chapter cards, captions, step bar) and **no text** (the same without those overlays).
Both start and end with `assets/racknap-logo-animation.mp4` (0.6 s dissolves), carry the D2 background music, and use the dark `#211E1E` background with orange grid and glows.
Preview at 720p first; 4K only after approval. File names: `<Title> (with text) <res>.mp4`, `<Title> (no text) <res>.mp4`.
**Readable time (client's rule, every video):** all text and every screen must stay long enough to read. Fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged screen details at least 2.5 s. Measure it before delivery (`walkthrough/aw1-premium/read.js`); if it does not fit, show less, not faster.
Brand: `#F06023`, `#211E1E`, Montserrat (headings), Archivo (body).


## dashboard-reporting/ : "W10 Dashboard & reporting" (5:41, six chapters, voice-over)
- Brief: 4-6 minute walkthrough of customizing the dashboard metrics and using the reports.
- Built on the original AW1 template (branch `claude/eloquent-lovelace-oal0p2`, `walkthrough/`). AW1 itself is unchanged.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited. `script.js`: narration, captions, app actions. **Edit wording here.**
- Build: `bash build.sh 720 720p <kokoro dir>` (or `2160 4K`), then `python3 readtime.py`. Kokoro model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`, linked as `kokoro.onnx` and `voices.bin`.
- Made for the video (`DATA` in `capture.js`): invoice dates and costs, two extra pending orders, three support requests. The vendor file in the reconciliation has two extra Northstar licenses. The screens are the app's own.
- The app cannot add, remove or reorder the four top metric cards; only their dates change. Own metrics appear as blocks at the bottom.
- Status: 720p previews awaiting the client's approval; 4K only after that.
