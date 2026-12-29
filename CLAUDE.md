# Motion-Graphic-test: working notes

## Delivery format (always)
Two versions with identical timing: **with text** and **no text** (no chapter cards, captions or step bar). Logo animation at start and end, dark `#211E1E` background with orange grid. 720p preview first; 4K only after approval.
**Readable time (client's rule, every video):** text fully visible and still for at least 0.3 s per word, never under 2.5 s; enlarged details at least 2.5 s. Check with `readtime.py` before delivery. It does not measure screens without a highlight, so give every new screen one.

## w9-customer-panel/ : "W9 Customer panel tour" (4:24, six chapters, voice-over)
- Brief: a 4-6 minute tour of everything the end customer sees: dashboard, subscriptions, orders, invoices, payments and quotations. MSPs share it with their own customers, so the narration speaks to the customer and says "your provider".
- Built on the AW1 template (branch `claude/eloquent-lovelace-oal0p2`, `walkthrough/`). AW1 itself is unchanged.
- Story: the dashboard lists three things to do (renewal, invoice, quotation); the tour completes all three and ends on an empty list.
- `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited (same file as AW1). `script.js`: narration, captions, app actions. **Edit wording here.**
- Build: `bash build.sh 720 720p <kokoro dir>` (or `2160 4K`), then `python3 readtime.py`. Kokoro model files: github.com/thewh1teagle/kokoro-onnx, release `model-files-v1.0`, linked as `kokoro.onnx` and `voices.bin`.
- Made for the video (`DATA`, `STORE`, `TIDY` in `capture.js`): Lakeshore Realty's records, the customer menu with Payments and Quotations, dashboard labels and the to-do list, Pay now and the saved card for the customer role, Accept / Decline wording. Payments is the app's own Receipts page.
- Status: 720p preview, awaiting the client's approval. Open question: the invoice shows the app's seller "Racknap Easy US", while the provider on the order is Great Lakes Cloud.
