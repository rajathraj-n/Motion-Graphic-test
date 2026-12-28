# Motion-Graphic-test: working notes

The full project notes (delivery format, AW1 and its variants) are in `CLAUDE.md` on branch `claude/eloquent-lovelace-oal0p2`. Rules that also apply here:
- Deliver every video **with text** and **no text**, identical timing. 720p preview first, 4K only after approval.
- Opens and closes with the logo animation. Dark `#211E1E`, orange `#F06023`, Montserrat and Archivo.
- Readable time: 0.3 s per word, never under 2.5 s. Check with `readtime.py`.

## w5-billing/ : "W5 Order to invoice to payment" (5:35, six chapters, voice-over)
Built from the original AW1 (`walkthrough/`); same design, voice and music. 720p approved; 4K delivered (with text, no text). For 4K: `node capture.js 3`, `timeline.py`, `audio.py`, `render.py 2160 both`, `SKIP_CAPTURE=1 bash build.sh 2160 4K`.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited. `script.js`: narration, captions, app actions; **edit wording here**. `capture.js`: runs the script in the app; sample data lives here.
- Rebuild: `node capture.js 1.5`, `python3 voice.py <kokoro dir>`, `timeline.py`, `readtime.py`, `audio.py`, `render.py 720 both`, then `SKIP_CAPTURE=1 bash build.sh 720 720p`. `html.py` packs `player.html` into the single-file player. `scriptdoc.py` writes the script documents (its `ACT` list describes the screens by hand).
- Voice model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`.
- Made for the video, not in the client's app: Pay now and the saved card for the customer role, the customer menu and dashboard labels, the print window (stands in for the browser's own), and the step that marks the order as provisioned.
- The app shows a fixed "Tax 0%" on every quote; that row is hidden in the proforma because the order carries 8%.
