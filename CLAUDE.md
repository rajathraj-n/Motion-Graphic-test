# Motion-Graphic-test: working notes

## Delivery format (always)
Every demo video is delivered as **two versions with identical timing, screens and camera**:
1. **With text**: headlines, step captions, step bar, closing lines.
2. **No text**: the same video with every overlay text hidden, and without the dark shading on the left (it only exists to back the captions). Nothing else changes.

Both versions:
- start and end with the client's logo animation `assets/racknap-logo-animation.mp4` (with its sound), dissolved over 0.6 s; the end logo holds;
- carry the background music `assets/music.wav`, mixed under the logo sounds;
- keep the dark background (`#211E1E`, orange grid and glows) unless asked otherwise;
- are previewed at 720p first; 4K after approval.

Brand: primary `#F06023`, secondary `#211E1E`; Montserrat (headings), Archivo (body).
File names: `<Title> (with text) <res>.mp4` and `<Title> (no text) <res>.mp4`.

## Projects
- `quote-to-order/`: "Quote to Order", 98.2 s. Quote built, customer accepts, order lands in the MSP's queue.
  - `source/RacknapEasy-Dashboard.html`: client's dashboard, never edited.
  - `node snapshot.js`: walks the real dashboard and saves each screen to `layers.js`.
  - `quote-to-order.html`: the timeline; open it in a browser to scrub. Add `?text=0` for no text.
  - `bash render.sh 720|1080|2160`: renders both finished versions to `output/`.
  - The customer's accept page is assembled in `snapshot.js`; the dashboard has no such page.
- "D2 Catalog & pricing" lives on branch `claude/magical-knuth-szvjcx` in `demo/`.
