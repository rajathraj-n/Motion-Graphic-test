# Motion-Graphic-test: working notes

## Delivery format (always)
Every video is delivered as two versions with identical timing, screens and camera: **with text** (chapter cards, captions, step bar) and **no text**.
Both start and end with `assets/racknap-logo-animation.mp4`. Preview at 720p first; 4K only after approval. File names: `<Title> (with text) <res>.mp4`, `<Title> (no text) <res>.mp4`.
**Readable time (client's rule):** text and enlarged details stay fully visible and still for 0.3 s per word, never under 2.5 s. Check with `readtime.py`.

## storefront/ : "W3 Building your marketplace storefront" (5:36, six chapters, voice-over; 720p and 4K delivered)
Brief: 5-7 minute walkthrough of the CMS: header and navigation, product page with the drag-and-drop editor, publishing, then the live storefront as a customer.
Template: the original AW1 (`walkthrough/` on branch `claude/eloquent-lovelace-oal0p2`), not Premium or 2.5D.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited (same file as AW1).
- `script.js`: narration, captions and app actions. **Edit wording here.**
- `screens.js`: the page builder and the customer storefront. **Not in the client's file, made for the video.** Builder look follows the client's M4 page builder film (branch `claude/tender-maxwell-bvif35`); shop front follows AW1.
- `capture.js`: runs the script in the real app and saves every state. Adds two steps to AW1's: `d` (drag) and `cs` (scroll a panel). `sheet.py`: contact sheet of the captured screens.
- `voice.py`, `timeline.py`, `audio.py`, `render.py`, `readtime.py`: as in AW1.
- `bash build.sh 720 720p <kokoro dir>` or `bash build.sh 2160 4K <kokoro dir>`. Model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`, saved as `kokoro.onnx` and `voices.bin`.
- 4K: capture at scale 3, then about 17 minutes of rendering with 4 workers; files are about 87 MB (GitHub limit 100 MB).
- Also made for the video: "Save & open builder" on the page form, the publish window, and the storefront order appearing in Orders.
