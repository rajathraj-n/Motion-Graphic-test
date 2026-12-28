# Motion-Graphic-test: working notes

## Delivery format (always)
Two versions with identical timing: **with text** and **no text** (no chapter cards, captions or step bar). Logo animation at start and end, dark `#211E1E` background with orange grid. 720p preview first; 4K only after approval.
**Readable time (client's rule, every video):** text fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged details at least 2.5 s. Measure before delivery.

## vendor-setup/ : "W2 - Vendor & catalog setup" (6:26, six steps, voice-over)
- Approved; 4K finals and 720p previews of both versions are in `vendor-setup/final/`.
- Built on the AW1 template (branch `claude/eloquent-lovelace-oal0p2`, `walkthrough/`). AW1 itself is unchanged.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited. `script.js`: narration, captions, app actions. **Edit wording here.**
- Build: `bash build.sh 720 720p <kokoro dir>` (or `2160 4K`), then `python3 check.py` (reading time) and `python3 script_doc.py` (final/SCRIPT.md). Kokoro model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`.
- Not in the client's app, made for the video (`capture.js`): the six Veeam plans that arrive on sync (SKUs and prices are samples), the customer shop front and its Backup category. The CSV import, groups, pricing, visibility switches and menu are the app's own.
