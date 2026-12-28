# Motion-Graphic-test: working notes

## Delivery format (always)
Two versions with identical timing: **with text** and **no text** (no chapter cards, captions or step bar). Logo animation at start and end, dark `#211E1E` background with orange grid. 720p preview first; 4K only after approval.
**Readable time (client's rule, every video):** text fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged details at least 2.5 s. Measure before delivery.

## subscriptions/ : "W6 Subscription management" (4:54, six chapters, voice-over)
Brief: a 4-6 minute walkthrough of the subscriptions list and detail views from both the MSP and customer side, and what can be managed on each.
- Built on the AW1 template (branch `claude/eloquent-lovelace-oal0p2`, `walkthrough/`). AW1 itself is unchanged.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited. `script.js`: narration, captions, app actions. **Edit wording here.**
- Approved; 4K finals delivered in `final/` (same timing as the 720p preview).
- Build: `bash build.sh 720 720p <kokoro dir>` (or `2160 4K`), then `python3 readtime.py` and `python3 script_doc.py` (final/SCRIPT.md). Kokoro model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`.
- Made for the video, in `capture.js`: sample data (all customers belong to the MSP Great Lakes Cloud; Lakeshore Realty has three subscriptions), the customer menu and dashboard labels, the hidden "Generate invoice / renewal" button for the customer (the app shows it but refuses the action), tidied prototype wording, and the closing "Who can manage what" table.
