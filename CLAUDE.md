# Motion-Graphic-test: working notes

## Delivery format (always)
Two versions with identical timing: **with text** and **no text** (no chapter cards, captions or step bar). Logo animation at start and end, dark `#211E1E` background with orange grid. 720p preview first; 4K only after approval.
**Readable time (client's rule, every video):** text fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged details at least 2.5 s. Check with `readtime.py` before delivery.

## customer-accounts/ : "W7 Customer account management" (3:41, six chapters, voice-over)
- Brief: 3-5 minute walkthrough of adding a customer, then reading their profile: products, invoices, orders and the customer ledger.
- Built on the AW1 template (branch `claude/eloquent-lovelace-oal0p2`, `walkthrough/`). AW1 itself is unchanged.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited. `script.js`: narration, captions, app actions. **Edit wording here.**
- Build: `bash build.sh 720 720p <kokoro dir>` (or `2160 4K`), then `python3 readtime.py`. Kokoro model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`, linked as `kokoro.onnx` and `voices.bin`.
- Made for the video (`DATA` in `capture.js`): Harborline Dental's history two months after sign-up (2 subscriptions, 3 orders, 4 invoices). The screens themselves are the app's own.
- Status: 720p approved by the client; 4K delivered in both versions (`customer-accounts/final/`).
