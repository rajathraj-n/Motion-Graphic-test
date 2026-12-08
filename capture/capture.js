// Master capture for "Thirty Seats".
// Drives the RackNap Easy prototype once, in a fresh profile, as Distributor admin
// with All organizations selected, and writes product plates + control anchors.
//
//   node capture/capture.js
//
// Output: thirty-seats/assets/plates/<name>.png (viewport 1600x900 CSS px, DSF 3)
//         capture/plates.json   (plate sizes + anchor boxes in plate-local CSS px)
//         capture/ids.json      (generated quote / order / subscription / invoice IDs)
//         capture/vendor-recon.csv (the illustrative vendor file uploaded for reconciliation)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'thirty-seats/assets/plates');
const PROFILE = path.join(require('os').tmpdir(), 'racknap-capture-profile');
const SRC = 'file://' + path.join(__dirname, 'reference/RacknapEasy-Dashboard.html');
const DSF = 3;

fs.rmSync(PROFILE, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const plates = {};
const ids = {};

(async () => {
  const ctx = await chromium.launchPersistentContext(PROFILE, {
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: DSF,
    timezoneId: 'America/New_York',
    locale: 'en-US',
  });
  const p = ctx.pages()[0] || (await ctx.newPage());
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  // Pin the demo clock to the story day so every date in frame agrees.
  await p.clock.install({ time: new Date('2026-11-17T10:05:00-05:00') });
  await p.goto(SRC);
  await p.clock.resume();
  // Toasts are transient and sit in the caption band; hide them for clean plates.
  await p.addStyleTag({ content: '#toast{display:none!important} *{caret-color:transparent}' });
  const settle = (ms = 350) => p.waitForTimeout(ms);
  await settle(600);

  const box = async (loc) => {
    const tight = await loc.first().evaluate((el) => {
      if (!/^(TD|TH)$/.test(el.tagName)) return null;
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const ns = [];
      while (tw.nextNode()) if (tw.currentNode.textContent.trim()) ns.push(tw.currentNode);
      if (!ns.length) return null;
      const r = document.createRange();
      r.setStart(ns[0], 0);
      r.setEnd(ns[ns.length - 1], ns[ns.length - 1].textContent.length);
      const b = r.getBoundingClientRect();
      return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height };
    }).catch(() => null);
    if (tight) return { x: +tight.x.toFixed(1), y: +tight.y.toFixed(1), w: +tight.w.toFixed(1), h: +tight.h.toFixed(1), cell: true };
    const b = await loc.first().boundingBox();
    if (!b) throw new Error('no box for ' + loc);
    const sc = await p.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    return { x: +(b.x + sc.x).toFixed(1), y: +(b.y + sc.y).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) };
  };
  // Box of the value text that sits beside/below a label (row = label's parent).
  const valueBox = (scope, label) => ({
    __value: true, scope, label,
  });
  const resolveValue = async ({ scope, label }) =>
    p.evaluate(({ scope, label }) => {
      const root = document.querySelector(scope) || document;
      const lab = [...root.querySelectorAll('span,dt,div,p,small,label,td,th')].find((e) => e.children.length === 0 && e.textContent.trim() === label && e.offsetParent);
      if (!lab) return null;
      let row = lab.parentElement;
      const r = document.createRange();
      // value = row contents after the label
      const tw = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (tw.nextNode()) if (!lab.contains(tw.currentNode) && tw.currentNode.textContent.trim()) nodes.push(tw.currentNode);
      if (!nodes.length) return null;
      r.setStart(nodes[0], 0);
      r.setEnd(nodes[nodes.length - 1], nodes[nodes.length - 1].textContent.length);
      const b = r.getBoundingClientRect();
      return { x: +(b.x + scrollX).toFixed(1), y: +(b.y + scrollY).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1) };
    }, { scope, label });
  const park = () => p.mouse.move(1598, 898);
  // Redact customer contact details wherever they appear in a plate.
  const redact = () =>
    p.evaluate(() => {
      const needles = ['Andrew Taylor', 'andrew.taylor', '210 Market Street', '(312) 555', 'taylor.bennett'];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const hit = new Set();
      while (walk.nextNode()) {
        const t = walk.currentNode;
        if (needles.some((n) => t.textContent.includes(n))) hit.add(t.parentElement);
      }
      hit.forEach((el) => (el.style.filter = 'blur(7px)'));
    });

  async function plate(name, anchors = {}, { full = false, hover = null } = {}) {
    await settle();
    await redact();
    if (hover) await hover.hover();
    else await park();
    await settle(250);
    const file = path.join(OUT, name + '.png');
    await p.screenshot({ path: file, fullPage: full });
    const size = await p.evaluate((full) => ({ w: 1600, h: full ? document.documentElement.scrollHeight : 900 }), full);
    const a = {};
    for (const [k, loc] of Object.entries(anchors)) a[k] = loc && loc.__value ? await resolveValue(loc) : await box(loc);
    plates[name] = { file: 'assets/plates/' + name + '.png', ...size, full, anchors: a };
    console.log('plate', name, size.h, Object.keys(a).join(','));
  }
  // Navigate through the app's own click handler (same path as a sidebar click).
  const nav = (name) =>
    p.evaluate((n) => {
      const b = document.createElement('button');
      b.dataset.action = 'nav:' + n;
      document.body.appendChild(b);
      b.click();
      b.remove();
    }, name);
  const btn = (name, scope = p) => scope.getByRole('button', { name, exact: true }).filter({ visible: true }).first();
  const dlg = () => p.locator('dialog[open]');
  const dlgBtn = (name) => dlg().getByRole('button', { name, exact: true });

  // ── 00:12 Business overview ────────────────────────────────────────────────
  await plate('overview', {
    heading: p.getByRole('heading', { name: 'Business overview' }),
    createQuote: btn('Create quote'),
    renewal: p.locator('main').getByText('Renewal outlook', { exact: true }),
    attention: p.locator('main').getByText('Needs your attention', { exact: true }),
  }, { full: true });
  await plate('overview-hover', { createQuote: btn('Create quote') }, { full: true, hover: btn('Create quote') });

  // ── 00:22 Build the quote ──────────────────────────────────────────────────
  await btn('Create quote').click();
  await settle();
  await p.fill('input[name=name]', 'Lakeshore Realty · 30 seats');
  await p.fill('input[name=from]', '2026-11-17');
  await p.fill('input[name=until]', '2026-11-30');
  const qAnchors = () => ({
    account: p.locator('select[name=customer]'),
    planPanel: p.getByText('Select plans / products', { exact: true }),
    items: p.getByText('Selected quote items', { exact: true }),
    save: btn('Save quote'),
  });
  await plate('quote-empty', qAnchors(), { full: true });
  await p.selectOption('select[name=customer]', 'Lakeshore Realty');
  const premiumRow = () => p.locator('.sheet-result').filter({ hasText: 'Microsoft 365 Business Premium' });
  await plate('quote-account', { ...qAnchors(), premiumAdd: premiumRow().locator('button'), premiumRow: premiumRow() }, { full: true });
  await plate('quote-account-hover', { premiumAdd: premiumRow().locator('button') }, { full: true, hover: premiumRow().locator('button') });
  await premiumRow().locator('button').click();
  const qty = p.locator('main table input[name=qty]');
  const totalLoc = p.locator('main').getByText(/^Quote total/);
  const lineAnchors = () => ({ ...qAnchors(), premiumRow: premiumRow(), qty, total: totalLoc, lineTotal: p.locator('main table tbody tr').first().locator('td').nth(9) });
  await plate('quote-line1', lineAnchors(), { full: true });
  await qty.click();
  await qty.fill('3');
  await qty.dispatchEvent('input');
  await plate('quote-line3', lineAnchors(), { full: true });
  await qty.fill('30');
  await qty.dispatchEvent('input');
  await qty.dispatchEvent('change');
  await plate('quote-line30', lineAnchors(), { full: true });
  await p.locator('main h1, main h2').first().click(); // blur the field
  await plate('quote-ready', lineAnchors(), { full: true });
  await plate('quote-ready-hover', { save: btn('Save quote') }, { full: true, hover: btn('Save quote') });
  await btn('Save quote').click();
  await settle();
  const qRow = p.locator('main tbody tr').first();
  ids.quote = (await qRow.locator('[data-action^="detail:quotes:"]').innerText()).trim();
  await plate('quotes-draft', { row: qRow, id: qRow.locator('[data-action^="detail:quotes:"]'), status: qRow.locator('.badge') });

  // ── 00:37 Send and convert ─────────────────────────────────────────────────
  const openQuote = async () => {
    if (!(await dlg().count())) {
      await p.locator(`[data-action="detail:quotes:${ids.quote}"]`).click();
      await settle();
    }
  };
  const statusVal = () => valueBox('dialog[open]', 'Status');
  const detail = async (name, action) => {
    await openQuote();
    await plate(name, { status: statusVal(), action: dlgBtn(action), dialog: dlg().locator('> *').first(), total: dlg().getByText('$660.00').first() });
  };
  await detail('q-draft', 'Request approval');
  await dlgBtn('Request approval').click();
  await detail('q-awaiting', 'Approve internally');
  await dlgBtn('Approve internally').click();
  await detail('q-approved', 'Preview & send');
  await dlgBtn('Preview & send').click();
  await plate('q-preview', { action: dlgBtn('Send quote'), quoteId: dlg().getByText('QUOTE ' + ids.quote), dialog: dlg().locator('> *').first() });
  await dlgBtn('Send quote').click();
  await detail('q-sent', 'Record customer acceptance');
  await dlgBtn('Record customer acceptance').click();
  await plate('q-accept-confirm', { action: dlgBtn('Accept quote'), dialog: dlg().locator('> *').first() });
  await dlgBtn('Accept quote').click();
  await detail('q-accepted', 'Convert to order');
  await dlgBtn('Convert to order').click();
  await plate('q-convert', { action: dlgBtn('Create order'), quoteId: valueBox('dialog[open]', 'Quote'), dialog: dlg().locator('> *').first() });
  await dlgBtn('Create order').click();
  await settle();
  ids.order = await p.evaluate(() => {
    const lab = [...document.querySelectorAll('main *')].find((e) => e.children.length === 0 && e.textContent.trim() === 'Order number');
    return lab.parentElement.innerText.replace('Order number', '').trim();
  });
  console.log('order detail shows', ids.order);
  const kv = (label) => valueBox('main', label);
  const orderNum = kv('Order number');
  await plate('order-detail', { orderId: orderNum, commercial: kv('Commercial status'), fulfillment: kv('Fulfillment'), card: p.locator('main').getByText('Order items', { exact: true }) }, { full: true });

  // recap strip: the same quote after conversion
  await nav('quotes');
  await settle();
  const qcRow = p.locator('main tbody tr').filter({ hasText: ids.quote });
  await plate('quotes-converted', { row: qcRow, id: qcRow.locator('[data-action^="detail:quotes:"]'), status: qcRow.locator('.badge') });

  // ── 00:51 Fulfillment and renewal ──────────────────────────────────────────
  await nav('orders');
  await settle();
  const oRow = () => p.locator('main tbody tr').filter({ hasText: ids.order });
  const oAnchors = () => ({ row: oRow(), id: oRow().getByText(ids.order), fulfillment: oRow().locator('td').nth(5).locator('.badge'), menu: oRow().locator('.row-menu-trigger') });
  await plate('orders-processing', oAnchors());
  await oRow().locator('.row-menu-trigger').click();
  await settle();
  await plate('orders-processing-menu', { ...oAnchors(), review: p.locator('[role=menu] button', { hasText: 'Review fulfillment' }) });
  await p.locator('[role=menu] button', { hasText: 'Review fulfillment' }).click();
  await settle();
  await plate('fulfil-review', { action: dlgBtn('Retry provisioning'), outcome: dlg().locator('select[name=retryResult]'), dialog: dlg().locator('> *').first() });
  await dlgBtn('Retry provisioning').click();
  await p.waitForFunction(() => !document.querySelector('dialog[open]') && document.querySelector('main').innerText.includes('Provisioned'), null, { timeout: 15000 });
  await settle();
  await nav('orders');
  await settle();
  await plate('orders-provisioned', oAnchors());
  await oRow().locator('.row-menu-trigger').click();
  await settle();
  const viewSubs = p.locator('[role=menu] button', { hasText: 'View subscriptions' });
  await plate('orders-provisioned-menu', { ...oAnchors(), viewSubs });
  await plate('orders-provisioned-menu-hover', { viewSubs }, { hover: viewSubs });
  await viewSubs.click();
  await settle(600);
  const sRow = () => p.locator('main tbody tr').filter({ hasText: '11/17/2027' });
  const cols = await p.evaluate(() => [...document.querySelectorAll('main thead th')].map((th) => th.innerText.trim()));
  const col = (name) => sRow().locator('td').nth(cols.indexOf(name));
  await plate('subs-active', {
    row: sRow(), product: sRow().getByText('Microsoft 365 Business Premium'), licenses: col('Licenses'), billing: col('Billing'), renews: col('Renews on'), status: col('Status'),
    hLicenses: p.locator('main thead th').nth(cols.indexOf('Licenses')), hRenews: p.locator('main thead th').nth(cols.indexOf('Renews on')),
  });

  // ── 01:04 Vendor reconciliation ────────────────────────────────────────────
  await nav('recon');
  await settle();
  await p.selectOption('#rcVendor', 'Microsoft');
  await settle();
  const vsubs = await p.evaluate(() => vendorSubs().map((s) => ({ id: s.id, customer: s.customer, plan: s.name, qty: s.qty, order: s.order })));
  const ours = vsubs.find((s) => s.order === ids.order);
  ids.subscription = ours.id;
  const csv = 'id,customer,plan,qty\n' + vsubs.map((s) => [s.id, s.customer, s.plan, s === ours ? 29 : s.qty].join(',')).join('\n') + '\n';
  const csvPath = path.join(__dirname, 'vendor-recon.csv');
  fs.writeFileSync(csvPath, csv);
  await p.getByText('Upload Distributor/Vendor Subscriptions').click();
  await settle();
  await p.setInputFiles('dialog[open] input[type=file]', csvPath);
  await p.locator('dialog[open] button[type=submit]').click();
  await settle();
  // Stage the "already uploaded" state, then come back to the default vendor for the on-camera pick.
  await p.selectOption('#rcVendor', 'Google');
  await settle();
  const rAnchors = () => ({ vendor: p.locator('#rcVendor'), run: btn('Run Reconciliation'), mismatchCard: p.locator('main').getByText('Field Mismatch', { exact: true }).first(), uploaded: p.getByText(/Direct: /).first() });
  await plate('recon-google', rAnchors(), { full: true });
  await p.selectOption('#rcVendor', 'Microsoft');
  await settle();
  await plate('recon-ms-ready', rAnchors(), { full: true });
  await plate('recon-ms-ready-hover', { run: btn('Run Reconciliation') }, { full: true, hover: btn('Run Reconciliation') });
  await btn('Run Reconciliation').click();
  await settle(600);
  const rRow = p.locator('main tbody tr').filter({ hasText: ids.subscription });
  const rcols = await p.evaluate(() => [...document.querySelectorAll('main thead th')].map((th) => th.innerText.trim()));
  await plate('recon-result', {
    ...rAnchors(), row: rRow, subId: rRow.locator('td').nth(rcols.indexOf('Subscription ID')),
    vendorQty: rRow.locator('td').nth(rcols.indexOf('Vendor licenses')), racknapQty: rRow.locator('td').nth(rcols.indexOf('RackNap licenses')),
    result: rRow.locator('td').nth(rcols.indexOf('Result')), hVendor: p.locator('main thead th').nth(rcols.indexOf('Vendor licenses')), hRacknap: p.locator('main thead th').nth(rcols.indexOf('RackNap licenses')),
  }, { full: true });

  // ── 01:19 Invoice and payment ──────────────────────────────────────────────
  await nav('invoices');
  await settle();
  const iRow = () => p.locator('main tbody tr').filter({ hasText: 'Lakeshore Realty' }).filter({ hasText: '$660.00' }).first();
  ids.invoice = (await iRow().locator('[data-action^="detail:invoices:"]').innerText()).trim();
  const icols = await p.evaluate(() => [...document.querySelectorAll('main thead th')].map((th) => th.innerText.trim()));
  const iAnchors = () => ({ row: iRow(), id: iRow().locator('[data-action^="detail:invoices:"]'), status: iRow().locator('td').nth(icols.indexOf('Status')).locator('.badge'), due: iRow().locator('td').nth(icols.indexOf('Due date')), menu: iRow().locator('.row-menu-trigger') });
  await plate('invoices-unpaid', iAnchors());
  await iRow().locator('[data-action^="detail:invoices:"]').click();
  await settle();
  const ikv = (label) => valueBox('main', label);
  await plate('invoice-detail', { number: ikv('Invoice number'), status: ikv('Status'), due: ikv('Due date'), badge: p.locator('main .badge').first() }, { full: true });
  await nav('invoices');
  await settle();
  await iRow().locator('.row-menu-trigger').click();
  await settle();
  const review = p.locator(`button[data-action="payment:${ids.invoice}"]`).filter({ visible: true });
  await plate('invoices-menu', { ...iAnchors(), review });
  await review.click();
  await settle();
  await plate('pay-review', { action: dlgBtn('Record payment'), dialog: dlg().locator('> *').first(), amount: dlg().getByText('$660.00') });
  await dlgBtn('Record payment').click();
  await settle();
  await plate('invoices-paid', iAnchors());

  // Customer workspace → Receipts
  await nav('customers');
  await settle();
  await p.locator('main [data-action="detail:customers:CUS-131639"]').first().click();
  await settle();
  await p.locator('main [data-action="x-section:Invoices"][aria-pressed]').click();
  await settle();
  const tab = (n) => p.locator(`main [data-action="x-section:${n}"][aria-pressed]`);
  await plate('cust-invoices', { receiptsTab: tab('Receipts'), invoicesTab: tab('Invoices'), paid: p.locator('main .badge').filter({ hasText: 'Paid' }).first() });
  await tab('Receipts').click();
  await settle();
  const rcRow = p.locator('main tbody tr').filter({ hasText: ids.invoice });
  await plate('cust-receipts', { receiptsTab: tab('Receipts'), row: rcRow, receipt: rcRow.locator('td').first(), amount: rcRow.locator('td').last() });

  fs.writeFileSync(path.join(__dirname, 'plates.json'), JSON.stringify(plates, null, 1));
  fs.writeFileSync(path.join(__dirname, 'ids.json'), JSON.stringify(ids, null, 1));
  console.log('IDS', ids);
  await ctx.close();
})().catch((e) => {
  console.error('CAPTURE FAILED', e);
  process.exit(1);
});
