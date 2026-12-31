# Motion-Graphic-test: working notes

## Delivery format (always)
Two versions with identical timing: **with text** and **no text** (no chapter cards, captions or step bar). Logo animation at start and end, dark `#211E1E` background with orange grid. 720p preview first; 4K only after approval.
**Readable time (client's rule, every video):** text fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged details at least 2.5 s. Check with `readtime.py` before delivery.

## integrations/ : "W11 Integrations & vendor connections" (4:08, six chapters, voice-over)
- Brief: 3-5 minute walkthrough of how the platform connects to vendors and other systems. The client confirmed it is customer-facing (sales follow-up, business level, no back-end detail).
- Built on the AW1 template (branch `claude/eloquent-lovelace-oal0p2`, `walkthrough/`; code taken from its W7 port). AW1 itself is unchanged.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited. `script.js`: narration, captions, app actions. **Edit wording here.**
- Build: `bash build.sh 720 720p <kokoro dir>` (or `2160 4K`), then `python3 readtime.py` and `python3 script_doc.py`; `python3 script_docx.py` makes the scene-by-scene Word script (update `SCREEN` in it when app actions change). Kokoro model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`, linked as `kokoro.onnx` and `voices.bin`.
- "Other systems" is limited to CSV import and export, because the app has no API, CRM or accounting connector screens. Do not claim direct connectors without the client's confirmation.
- Made for the video: Adobe as the new vendor, the TD SYNNEX file (Atlas Consulting +5 licenses, one extra subscription), the CRM customer file, and corrected sample invoice and order dates (`DATA` in `capture.js`).
- Status: 720p preview awaiting approval; 4K not rendered.
