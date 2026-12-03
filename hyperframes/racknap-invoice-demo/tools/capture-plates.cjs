// Captures the real RackNap Easy UI as high-density layer plates for the 2.5D film.
// Every plate comes from the uploaded dashboard prototype (no redrawn UI), split into
// header / navigation / main / row / card / button layers so they can float in Z.
//   assets/ui/*.png   plates (DSF 2–4 so they stay sharp at 4K and in close-ups)
//   ui/plates.json    plate geometry in 1920×1080 app space + cursor hotspots
// usage: node tools/capture-plates.cjs ../../demo/dashboard.html
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '../../../demo/dashboard.html'));
const OUT = path.join(__dirname, '..', 'assets', 'ui');
fs.mkdirSync(OUT, { recursive: true });

const NO_FOCUS = '*:focus,*:focus-visible{outline:none!important} *{caret-color:transparent!important;transition:none!important;animation:none!important}';
const CLEAR_BG = 'html,body,#app,.shell,.content,main,.sheet-stack,.sheet-panel,.table-card,table,tbody,tr,td,.card,[class*=panel],[class*=table]{background:transparent!important;box-shadow:none!important} .sheet-panel,.table-card{border-color:transparent!important}';

async function open(dsf) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: dsf });
  await p.goto('file://' + SRC); await p.waitForTimeout(350);
  await p.addStyleTag({ content: NO_FOCUS });
  return { b, p };
}
async function go(p, state, from = 0) {
  if (state >= 1 && from < 1) { await p.click('[data-module-toggle=Billing]'); await p.waitForTimeout(120); }
  if (state >= 2 && from < 2) { await p.click('.module-leaf[data-action="nav:invoices"]'); await p.waitForTimeout(200); }
  if (state >= 3) { await p.click('[data-action="detail:invoices:INV-2026-423"]'); await p.waitForTimeout(250); await p.evaluate(() => scrollTo(0, 0)); }
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.addStyleTag({ content: NO_FOCUS });
}
const R = {};
async function shot(p, name, clip, opts = {}) {
  let style;
  if (opts.css) style = await p.addStyleTag({ content: opts.css });
  await p.waitForTimeout(30);
  await p.screenshot({ path: path.join(OUT, name + '.png'), clip, fullPage: clip.y + clip.height > 1080, omitBackground: !!opts.transparent });
  if (style) await style.evaluate(e => e.remove());
  R[name] = clip;
}
const rect = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height }; }, sel);

(async () => {
  // ---------- DSF 2: screen layers ----------
  for (const [state, tag] of [[0, 'dashboard'], [1, 'billing'], [2, 'invoices'], [3, 'detail']]) {
    const { b, p } = await open(2);
    await go(p, state);
    if (state !== 1) await shot(p, 'header-' + tag, { x: 0, y: 0, width: 1920, height: 66 });
    await shot(p, 'rail-' + tag, { x: 0, y: 66, width: 252, height: 1014 });
    if (state === 0) await shot(p, 'main-dashboard', { x: 252, y: 66, width: 1668, height: 1014 });
    if (state === 2) await shot(p, 'main-invoices', { x: 252, y: 66, width: 1668, height: 1014 });
    if (state === 3) {
      const h = await p.evaluate(() => document.documentElement.scrollHeight);
      await shot(p, 'main-detail', { x: 252, y: 66, width: 1668, height: h - 66 });
      R.docHeight = h;
    }
    if (state === 0) R.billing = await rect(p, '[data-module-toggle="Billing"]');
    if (state === 1) R.invoicesNav = await rect(p, '.module-leaf[data-action="nav:invoices"]');
    await b.close();
  }
  // ---------- DSF 3: floating shared elements ----------
  {
    const { b, p } = await open(3);
    await go(p, 2);
    const row = await rect(p, 'tr:has([data-action="detail:invoices:INV-2026-423"])');
    R.rowLink = await rect(p, '[data-action="detail:invoices:INV-2026-423"]');
    await shot(p, 'row', row, { transparent: true, css: CLEAR_BG });
    await shot(p, 'row-selected', row, { transparent: true, css: CLEAR_BG + '[data-action="detail:invoices:INV-2026-423"]{color:#fff!important}' });
    await shot(p, 'nav-invoices', { x: 46, y: 394, width: 199, height: 41 }, { transparent: true, css: '.left-rail,.module-tree,.module-leaf,body,html,#app,.shell{background:transparent!important}' });
    await go(p, 3, 2);
    const panels = await p.evaluate(() => [...document.querySelectorAll('.sheet-stack > .sheet-panel')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height }; }));
    R.panels = panels;
    const company = '.sheet-panel:nth-child(2) dl > div:first-child dd', item = '.sheet-panel:nth-child(3) tbody td:nth-child(2)';
    await shot(p, 'card-bill', panels[1]);
    await shot(p, 'card-bill-hl', panels[1], { css: `${company}{color:#F06023!important}` });
    await shot(p, 'card-items', panels[2], { css: '.sheet-total{visibility:hidden!important}' });
    await shot(p, 'card-items-hl', panels[2], { css: `.sheet-total{visibility:hidden!important} ${item}{color:#F06023!important}` });
    const total = await rect(p, '.sheet-total');
    const tbox = { x: total.x - 14, y: total.y - 14, width: total.width + 28, height: total.height + 28 };
    await shot(p, 'card-total', tbox, { transparent: true, css: CLEAR_BG });
    await shot(p, 'card-total-hl', tbox, { transparent: true, css: CLEAR_BG + '.sheet-total .sheet-data>div:last-child dt,.sheet-total .sheet-data>div:last-child dd{color:#F06023!important}' });
    R.totalValue = await rect(p, '.sheet-total .sheet-data > div:last-child dd');
    R.back = await rect(p, '.sheet-actions button:not(.primary)');
    await b.close();
  }
  // ---------- DSF 4: Print / save PDF (camera close-up) ----------
  {
    const { b, p } = await open(4);
    await go(p, 3);
    R.print = await rect(p, '[data-action="x-print"]');
    const pr = R.print;
    await shot(p, 'btn-print', { x: pr.x - 2, y: pr.y - 2, width: pr.width + 4, height: pr.height + 4 }, { transparent: true, css: 'html,body,#app,.shell,.content,main,.sheet-actions{background:transparent!important}' });
    await b.close();
  }
  fs.writeFileSync(path.join(__dirname, '..', 'ui', 'plates.json'), JSON.stringify(R, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v, 1));
  console.log(Object.keys(R).join(', '));
})();
