# Motion-Graphic-test: working notes

## Delivery format (always)
Every video is delivered as two versions with identical timing, screens and camera: **with text** (chapter cards, captions, step bar) and **no text** (the same without those overlays).
Both start and end with `assets/racknap-logo-animation.mp4` (0.6 s dissolves), carry the D2 background music, and use the dark `#211E1E` background with orange grid and glows.
Preview at 720p first; 4K only after approval. File names: `<Title> (with text) <res>.mp4`, `<Title> (no text) <res>.mp4`.
Brand: `#F06023`, `#211E1E`, Montserrat (headings), Archivo (body).

## walkthrough/ : "W1 Full product walkthrough" (about 10.5 min, six chapters, voice-over)
Brief: chaptered 10-15 minute walkthrough in the presenter's demo order: dashboard, vendors, products, marketplace, quote-to-cash, customer panel. Sent by sales after a first meeting.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited.
- `script.js`: narration, captions and app actions. **Edit wording here.**
- `capture.js`: runs the script in the real app and saves every state. Sample data, shop front and customer wording live here.
- `voice.py`: Kokoro TTS, voice `af_heart`. `timeline.py`: times the picture to the speech. `audio.py`: mix, subtitles, chapters. `render.py`: draws the frames.
- `bash build.sh 720 720p <kokoro dir>` or `bash build.sh 2160 4K <kokoro dir>`. Model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`.
- Not in the client's app, made for the video: the customer shop front, "Pay now" and the saved card for the customer role, the customer menu and dashboard labels, and the vendor's "provisioned" confirmation.

## walkthrough/premium/ : "Version A1", the premium look (40 s preview; full video only after approval)
- **The client calls this design "version A1".** Saved state: commit `80d4401`; videos: `walkthrough/final/W1 Premium walkthrough preview (with text|no text) 720p.mp4`. Do not overwrite A1: build later variations under a new version name and new file names.
- `studio.py` (Blender/Cycles, `pip install bpy`): loop of satin rings in the shape of the logo outline (`pebble.json`). Render once with `STEP=2 python3 studio.py work/loop 1280 24 72 0 72`, then `bg.py` makes 288 sharp and blurred frames.
- `capture.js`: app screens at 3x plus the position of every part that floats. `scene.html`: the whole animation, driven by `render(t)`; headlines are in `HEAD`. `shoot.js`: saves stills or frames.
- `voice40.py`, `audio40.py`: voice lines and mix. `build40.sh 720 720p`: renders both versions.
- The margin dial and dark total card are drawn for the video; their numbers follow the app's own margin formula.
