# RackNap Easy · Browsing the marketplace: 2.5D SaaS demo film (HyperFrames)

This is an editable HyperFrames project. It uses the same stage (charcoal + orange), type and premium cursor as the
page-builder film.

## Delivered files: house format

The delivered films follow the house format of the other RackNap films:

* **No headlines, lower thirds (captions) or eyebrow labels.** The composition variable `text` defaults to `"hide"`;
  pass `{"text":"show"}` to bring them back.
* **The RackNap logo sting at the start and at the end**, joined to the film with 0.7 s dips through white
  (`tools/bookend.sh`, sting in `assets/video/racknap-logo-sting.mp4`). The film is cut at 38.75 s, before its own end
  card, so the logo sting is the ending.
* **3840×2160 · 60 fps · about 45.4 s** (4 s sting + 38.75 s film + 4 s sting − two 0.7 s cross-fades).

`tools/render-all.sh` renders each text-free master to `renders/work/` and bookends it.

| Version | File |
|---|---|
| Standard (charcoal + orange) | `renders/racknap-marketplace-demo-4k.mp4` |
| Light | `renders/racknap-marketplace-demo-4k-light.mp4` |
| Dark | `renders/racknap-marketplace-demo-4k-dark.mp4` |

Scene times below are on the 43 s composition timeline (add about 3.3 s for the delivered files).

| Scene | Time | What happens |
|---|---|---|
| 01 | 0–2.9 s | A layered marketplace page floats over the stage with a search chip, "8 products · 6 vendors" and "Every vendor in 1 cart". Headline "Buy cloud **in minutes.**" |
| 02 | 2.2–7.2 s | The sheet becomes a browser window on **racknap.com**. The cursor clicks **Marketplace**; the catalog of 8 products rises in. Caption "Every vendor, **one catalog.**" |
| 03 | 7.2–10.5 s | **Productivity** is picked in the category list; the grid re-flows to 3 products. Caption "Filter in **one click.**" |
| 04 | 10.5–14.0 s | "Microsoft 365" is typed in the search bar; the results narrow to 2. Caption "Find it **as you type.**" |
| 05 | 14.0–17.5 s | **Microsoft 365 Business Premium** opens: overview, features, specs. Caption "Every detail, **one page.**" |
| 06 | 17.5–22.4 s | **12 months** is picked ($26.40 → $22.00 per user) and seats go 1 → 10 with nine clicks; the total counts to $220.00. Caption "Choose term and **seats.**" |
| 07 | 22.4–25.2 s | **Add to cart**: the badge pops and the cart drawer slides in. Caption "Added in **one click.**" |
| 08 | 25.2–34.6 s | **Proceed to checkout** → review → **Place order**. The order dialog ticks off *Order received*, *Payment approved* and *Licenses provisioned*. Captions "Review. Place. **Done.**" and "Licenses live, **automatically.**" |
| 09 | 34.6–43.0 s | The order page floats as a layered sheet beside "Cloud buying made **effortless.**" (held ~3.5 s), then the centred RackNap Easy logo with the line beneath (held ~4 s). |

Products, SKUs and prices come from the RackNap Easy dashboard catalog. The month-to-month price ($26.40, 20 % above the
12-month price), product descriptions and the sample customer (Northwind Traders) are illustrative.

## Mistakes from the earlier films, avoided here

| Problem in an earlier film | How this one avoids it |
|---|---|
| Blinks and z-fighting between 3D layers | Every group (`#cam`, `#app`, `#ui`, `#doc`) has its own `perspective` and `transform-style: flat`. No `preserve-3d`. |
| Double exposure / one-frame flashes on page changes | Each page's content fades out over the shared plain background, then the next page fades up (`swap()`). The product page and cart drawer fade out as one flat group (`#g-prod`). |
| One-frame dark dip at the page → window hand-off | The window appears between two identical white frames, then the cover fades. |
| UI overhanging the window edge | Everything that slides or lifts (cart drawer, scrims, order dialog) sits inside `#ui-clip`, clipped to the window's rounded rect. |
| Non-deterministic capture | `chrome-headless-shell` BeginFrame capture; all UI state is a pure function of time (`updateScene(t)`), no `Math.random`/`Date`. |
| Empty field while typing | `typed()` always shows at least one character once typing starts. |
| Captions covering what the cursor uses | Captions sit bottom-left; every camera framing was checked so no clicked control falls under them; they never overlap in time. |
| UI cropped awkwardly / too small to read | Live HTML at 15 px base; camera works at 1.2–1.4× during each action, framed to whole cards and panels. |
| End card off-centre / closing line too short | Logo centred with the line centred beneath; closing headline ~3.5 s, end card ~4 s. |
| Repo file-size limit | Masters at 16 Mbps, final files at 14 Mbps, so the 4K file stays under GitHub's 100 MB limit. |

QA: `npm run check` (0 lint errors) and `python3 tools/scan-flicker.py renders/racknap-marketplace-demo-4k.mp4`.

## Editing

```bash
npm run build                 # after editing src/index.src.html
npm run audio                 # regenerate the score + SFX (tools/make-audio.cjs)
npx hyperframes preview       # scrub the timeline in HyperFrames Studio
npm run check
export PRODUCER_HEADLESS_SHELL_PATH=/path/to/chrome-headless-shell
tools/render-all.sh standard light dark   # text-free masters + logo bookends → renders/
python3 tools/scan-flicker.py renders/racknap-marketplace-demo-4k.mp4
```

* **Timing:** beats are `tl.*(…, <seconds>)` lines under the `SCENE 0X` banners; filter, search, term and seat times are in `T`.
* **Cursor:** `MOVES` [start, end, from, to, arc], `CLICKS` and `HOVERS`; targets are measured live so the cursor stays locked to the UI through camera moves.
* **Copy:** headlines and captions are plain HTML (`#hero1`, `#cap1`–`#cap8`, `#hero6`, `#endline`); the search query is `QUERY`; the catalog is `P`.
* **Themes:** `--variables '{"theme":"light"}'` or `'{"theme":"dark"}'` restyle the stage with identical motion.
