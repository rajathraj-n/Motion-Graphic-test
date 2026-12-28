# Motion-Graphic-test: working notes

## Delivery format (always)
Every video is delivered as two versions with identical timing, screens and camera: **with text** (chapter cards, captions, step bar) and **no text** (the same without those overlays).
Both start and end with `assets/racknap-logo-animation.mp4` (0.6 s dissolves), carry the D2 background music, and use the dark `#211E1E` background with orange grid and glows.
Preview at 720p first; 4K only after approval. File names: `<Title> (with text) <res>.mp4`, `<Title> (no text) <res>.mp4`.
**Readable time (client's rule, every video):** all text and every screen must stay long enough to read. Fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged screen details at least 2.5 s. Measure it before delivery (`walkthrough/aw1-premium/read.js`); if it does not fit, show less, not faster.
Brand: `#F06023`, `#211E1E`, Montserrat (headings), Archivo (body).

## walkthrough/ : "W1 Full product walkthrough" (about 10.5 min, six chapters, voice-over)
- **The client calls this video "AW1".** The 10:27 full version in the original, simpler design. Saved state: commit `4e1458c`; files: `walkthrough/final/W1 Full product walkthrough (with text|no text) 720p.mp4`, `subtitles.srt`, `chapters.txt`. Do not overwrite: a premium rebuild gets a new name and new file names.

- **AW1 in 4K (delivered):** 10:39, because title cards, highlights and zooms were lengthened to meet the readable-time rule. `W1 Full product walkthrough (with text|no text) 4K.mp4`, about 157 MB each: over GitHub's 100 MB file limit, so they are NOT in the repository, only sent to the client. `final/subtitles 4K.srt` and `final/chapters 4K.txt` belong to them. The 720p files keep the old 10:27 timing.
- To rebuild the 4K: copy `source script.js capture.js timeline.py render.py voice.py audio.py readtime.py build.sh assets` and `work/voice*` to `work/aw1-4k/` (keeps the 1.5x plates that other designs use), then there `FAST=1 node capture.js 3; python3 timeline.py; python3 readtime.py; python3 audio.py; python3 render.py 2160 both; SKIP_CAPTURE=1 bash build.sh 2160 4K` (about 40 min).
- `readtime.py`: measures the readable time of every card, caption, highlight and zoom.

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

## walkthrough/premium-a2/ : "Version A2", sunlit gallery (40 s preview, awaiting the client's choice between A1 and A2)
- **The client calls this design "video A2".** Saved state: commit `af418f9`; videos: `walkthrough/final/W1 Walkthrough preview A2 (with text|no text) 720p.mp4`.
- Deliberately light: warm stone, daylight, brand orange as accent. Departs from the dark background rule at the top because the client asked for a different design from A1. Do not overwrite A2 either.
- Same timing, voice, music and product screens as A1 (`premium/work/ui`, `premium/work/mix.wav`), so build A1's captures and mix first.
- `layout.json`: where every screen stands. `path.py`: camera path. `gallery.py`: the 3D set (Blender/Cycles; about 7 s per view, 226 views). `between.py`: exact in-between frames from depth. `scene.html`: screens and text placed in the room, driven by `render(t)`. `build.sh 720 720p`: both versions.
- Commands before `build.sh`: `python3 path.py`; `python3 gallery.py work/key 1280 12 2 0 2` and `... 1 2` side by side; `DEPTH=1 python3 gallery.py work/z 1280 1 2 0 1`; `DEPTH=1 python3 gallery.py work/zz 1920 1 2 all`; `python3 between.py`.
- "Your margin" and "Monthly total" on the dark blocks are drawn for the video; they follow the quote's own numbers.

## walkthrough/iso-a3/ : "Version A3", 2.5D isometric map (40 s preview, awaiting the client's choice between A1, A2 and A3)
- Videos: `walkthrough/final/W1 Walkthrough preview A3 (with text|no text) 720p.mp4`. Do not overwrite; the next design is A4.
- Same timing, voice, music and product screens as A1 (`premium/work/ui`, `premium/work/mix.wav`), so build A1's captures and mix first.
- `world.py`: the isometric world (Blender/Cycles, fixed angle). `render_world.sh`: draws it once as one large map. `scene.html`: camera pans over the map; screens lie, stand or turn to face the viewer, driven by `render(t)`. `build.sh 720 720p`: both versions (about 2 min).
- For 4K, render the map at twice the pixels per unit first.
- The price block, "Your margin" and "Monthly total" are drawn for the video; the numbers follow the quote, the block's height is not to scale.

## walkthrough/premium-a1plus/ : "Version A1 Plus", the improved A1 (40 s preview, awaiting the client's choice)
- Videos: `walkthrough/final/W1 Premium walkthrough preview A1 Plus (with text|no text) 720p.mp4`. A1 itself is unchanged. Do not overwrite either.
- Same timing, voice, music and product screens as A1 (`premium/work/ui`, `premium/work/mix.wav`), so build A1's captures and mix first.
- `hall.py` (Blender/Cycles): copper rings, fluted walls, polished floor; about 60 s per key view with two running side by side. `between.py`: exact in-between views, lens blur, glow and light level per frame. `scene.html`: screens and text, driven by `render(t)`. `build.sh 720 720p`: both versions (about 5 min).
- Commands before `build.sh`: `python3 hall.py $PWD/work/key 1280 14 36 0 2 2` and `... 1 2 2` side by side; `DEPTH=1 python3 hall.py $PWD/work/z 1280 1 144 <0-3> 4 1`; `python3 between.py`.
- The background is rendered at 1280 wide: enough for 720p, render larger for 4K (`W,H` in `between.py`).
- "Your margin" and "Monthly total" are drawn for the video; they follow the quote's own numbers.

## walkthrough/aw1-premium/ : "AW1 Premium", the premium rebuild of AW1 (45 s review, awaiting approval; then the full video)
- Videos: `walkthrough/final/AW1 Premium walkthrough review (with text|no text) 720p.mp4`. AW1 itself is unchanged. Do not overwrite either.
- The review shows chapters 1, 4 and 5 only, to keep a readable pace. `stage.py` already holds emblems for all six chapters.
- `stage.py` (Blender/Cycles): dark stage, orange grid, one emblem per chapter, `python3 stage.py $PWD/work/st3 1280 12 2 <set:frame> ...` for sets 0 1 4 5, frames 0-90 step 3, split over two processes (about 20 min). `bg.py`: in-between frames, camera travel, lens blur, glow. `voice45.py`, `audio45.py`: voice and mix. `scene.html`: screens and text, driven by `render(t)`. `build.sh 720 720p`: both versions. Checks: `read.js` (reading time), `chk.py 1|0` (frame jumps).
- Uses AW1's `work/plates` and A1's `premium/work/ui`, so build those captures first.
- "Your margin" and "Monthly total" are drawn for the video; they follow the quote's own numbers. The shop front is made for the video too.

## AW1 2.5D, 60 s 4K version (delivered)
- Videos: `walkthrough/final/AW1 2.5D walkthrough (with text|no text) 4K.mp4`. Do not overwrite.
- The folder below now holds the 60 s timing (`warp.json`), for 4K. The delivered 45 s review is commit `76bdaf0`. Order: `kit.py` with `OUT=$PWD/work/k4 RSTEP=.2` (platforms `K=2 S=20`, icons `K=1.5 S=32`, `ring:0..199` `K=1.8 S=10`), `prep.py 4K`, `SC=3` and `SC=6 node capture4k.js`, `audio60.py`, `build.sh 2160 4K 2`.

## walkthrough/aw1-iso/ : "AW1 2.5D", the 2.5D SaaS design of AW1 (45 s review, awaiting the client's choice between AW1 Premium and AW1 2.5D)
- Videos: `walkthrough/final/AW1 2.5D walkthrough review (with text|no text) 720p.mp4`. Do not overwrite; AW1 and AW1 Premium are unchanged.
- Look: isometric glossy platforms with glowing edges, 3D icons, real screens split into floating layers, then turned to face the viewer for reading. Chapters 1, 4 and 5 only. Same voice lines as AW1 Premium.
- `kit.py` (Blender/Cycles): platforms, floor, icons, logo ring. Commands before `build.sh`: `S=40 python3 kit.py stage0 stage1 floor bars donut cloud shop bag parcel page coins check server shield tag`; `S=14 K=.9 python3 kit.py ring:0 ... ring:159` (split over two processes); `python3 prep.py`; `python3 audio45.py`. `scene.html`: the whole animation, driven by `render(t)`. `blend.py`: motion blur for camera moves. `build.sh 720 720p`: both versions. Checks: `read.js`, `chk.py 1|0`.
- Uses AW1's `work/plates`, A1's `premium/work/ui` and AW1 Premium's voice (`voice45.py`). For 4K, render `kit.py` with `K=2`.
- "Your margin", "Monthly total" and the shop front are made for the video; the numbers follow the quote.
