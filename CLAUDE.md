# Motion-Graphic-test: working notes

## Delivery format (always)
- Two versions with identical timing, screens and camera: **with text** (cards, captions, step bar) and **no text**. RackNap logo animation at both ends, D2 music, dark `#211E1E` background with orange grid.
- 720p preview first; 4K only after approval. File names: `<Title> (with text|no text) <res>.mp4`.
- Readable time (client's rule): text and highlighted details stay at least 0.3 s per word, never under 2.5 s. Check with `readtime.py`.

## w8-tax/ : "W8 Tax configuration" (3:52, four chapters: Taxes, Tax groups, Orders, Invoices)
- Built from the AW1 template (original full walkthrough, `walkthrough/` on branch `claude/eloquent-lovelace-oal0p2`, with its longer readable times).
- `script.js`: narration, captions, app actions. **Edit wording here.** `tax.js`: the Taxes and Tax groups pages and sample data. `source/`: client's dashboard, never edited.
- **The Taxes and Tax groups pages are not in the client's app.** They were designed for the video; the client approved that. Order, invoice and report pages are the app's own. Tax rates are examples.
- Build: `bash build.sh 720 720p <kokoro dir>` or `bash build.sh 2160 4K <kokoro dir>`. Voice model: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0` (rename to `kokoro.onnx`, `voices.bin`).
