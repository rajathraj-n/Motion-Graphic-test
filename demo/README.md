# D6 Your branded storefront in minutes

98.2 s demo in the same design, layout, animation and timing as "D2 Catalog & pricing":
create a page, drag in blocks, customize, set navigation, publish.

- `src/body.html` screens, `src/tl.js` timeline, `src/build.py` captions and page blocks. `src/d2-base.html` is the D2 page that supplies the stage, styles and animation engine.
- `racknap-storefront.html` plays in a browser. The two `-nologo` pages are the render sources.

```bash
python3 src/build.py
for v in text notext; do
  node render.js racknap-storefront-$v-nologo.html 720 2
  bash compose-bookends.sh 720 $v
  bash add-music.sh racknap-storefront-$v-logo-720p.mp4 racknap-storefront-$v-logo-music-720p.mp4
done
bash finalize.sh 720 720p   # writes final/
```

Use 1080 or 2160 in place of 720 for full-quality exports.
