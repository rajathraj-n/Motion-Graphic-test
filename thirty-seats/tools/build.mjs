import { execSync } from 'node:child_process';
// Builds index.html + compositions/*.html for "Thirty Seats" from the shot plan below.
//   node tools/build.mjs
// Every time is in film seconds (30 fps). Cue times from the production script are marked CUE.
import fs from 'fs';
import { ProductShot, A, ctr, pad, r3, P, IDS, VO, DEF, ORANGE, CHAR, WARM, FONT_FACES, ARROW, IBEAM } from './lib.mjs';
import { legacyScene } from './legacy.mjs';
import { endScene } from './endcard.mjs';

const out = (f, s) => fs.writeFileSync(new URL('../' + f, import.meta.url), s);
const files = {};

// ───────────────────────────────────────── 00:12.30–00:22  BUSINESS OVERVIEW ──
function sOverview() {
  const s = new ProductShot('s2', 12.3, 9.7);
  s.plate('overview', 12.3);
  s.camSet(12.3, DEF); // CUE 12.30 downbeat: camera already steady, heading readable
  // "From Business overview…" — lift into the heading and KPI row
  s.camTo(14.6, 0.9, { cx: 760, cy: 250, z: 1.3 }, 'power2.inOut');
  s.hl(15.45, 16.3, A('overview', 'heading'), { p: 7 });
  // glide past Renewal outlook…
  s.camTo(16.35, 1.0, { cx: 1322, cy: 470, z: 1.5 }, 'power2.inOut');
  s.hl(17.2, 18.05, { x: 1090, y: 360, w: 467, h: 210 }, { p: 0, r: 14 });
  // …and Needs your attention (the page scrolls under the camera)
  s.camTo(18.05, 1.0, { cx: 925, cy: 860, z: 1.3, s: 250 }, 'power2.inOut');
  s.hl(18.85, 19.45, A('overview', 'attention'), { p: 8 });
  // settle front-on on Create quote
  const cq = A('overview', 'createQuote');
  const cqc = ctr(cq);
  s.camTo(19.4, 0.85, { cx: 1340, cy: 190, z: 1.6, s: 0 }, 'power3.inOut');
  // CUE 20.00 the arrow enters from below the dashboard crop
  s.curShow(20.0, 1505, 600, 0.12);
  s.curMove(20.0, 0.48, cqc.x + 6, cqc.y + 5, 'power3.out');
  s.plate('overview-hover', 20.5);
  s.click(21.6, { ring: true }); // CUE 21.60 Create quote
  // zoom through the button into the form
  s.camTo(21.62, 0.38, { cx: cqc.x, cy: cqc.y, z: 3.4, blur: 7 }, 'power3.in');
  return s;
}

// ───────────────────────────────────────────── 00:22–00:37  BUILD THE QUOTE ──
function sQuote() {
  const s = new ProductShot('s3', 22.0, 15.0);
  s.plate('quote-empty', 22.0);
  const acc = A('quote-empty', 'account');
  s.camSet(22.0, { cx: 640, cy: 330, z: 2.0, blur: 6 });
  s.camTo(22.0, 0.55, { cx: 606, cy: 350, z: 1.6 }, 'expo.out');
  // CUE 23.20 click Account, pick Lakeshore Realty from the open list
  s.curShow(22.5, 520, 470);
  s.curMove(22.72, 0.42, acc.x + acc.w - 70, acc.y + 24, 'power3.out');
  s.click(23.2);
  const opts = ['Select an option', 'Lakeshore Realty', 'Hudson Trading Co.', 'Pacific Crest IT', 'Cascade Cloud Services', 'Northstar Digital', 'Evergreen Systems', 'Atlas Consulting', 'Bluebird Studio'];
  const m = s.menu(23.2, 24.0, acc, opts, 1, 0);
  s.curMove(23.42, 0.38, acc.x + 92, m.itemY(1) + 3, 'power2.inOut');
  s.click(24.0);
  s.plate('quote-account', 24.0);
  s.hl(24.1, 25.05, acc, { p: 5 });
  // move to the catalog panel
  const add = A('quote-account', 'premiumAdd');
  s.camTo(24.95, 0.95, { cx: 1246, cy: 420, z: 1.6 }, 'power2.inOut');
  s.curMove(26.6, 0.45, add.x + add.w / 2 + 4, add.y + add.h / 2 + 4, 'power3.out');
  s.plate('quote-account-hover', 27.06);
  s.click(27.2, { ring: true }); // CUE 27.20 Add
  s.plate('quote-line1', 27.2);
  s.hl(27.35, 28.35, A('quote-line1', 'premiumRow'), { p: 2 });
  // reframe on the line items
  s.camTo(28.25, 0.95, { cx: 926, cy: 795, z: 1.38, s: 326 }, 'power2.inOut');
  const qty = A('quote-line1', 'qty');
  s.curMove(28.95, 0.45, qty.x + qty.w - 18, qty.y + 12, 'power3.out');
  s.ibeam(29.45, 30.75); // CUE 30.00 I-beam while editing Qty
  s.click(29.62);
  s.plate('quote-line3', 30.0);
  s.plate('quote-line30', 30.17);
  s.camTo(30.0, 0.75, { cx: 900, cy: 815, z: 1.55, s: 326 }, 'power2.inOut'); // CUE 30.00 reframe around Qty
  s.hl(30.3, 31.15, qty, { p: 5 });
  s.curMove(30.8, 0.4, 640, 880, 'power2.inOut'); // park off the row
  s.plate('quote-ready', 30.8);
  s.hl(31.45, 32.35, { x: 845, y: 797, w: 74, h: 28 }, { p: 3 }); // Billing cycle · Monthly
  s.hl(32.65, 33.95, A('quote-line30', 'total'), { p: 6 });
  // Save quote
  const save = A('quote-ready', 'save');
  s.camTo(33.95, 0.85, { cx: 1290, cy: 1000, z: 1.5, s: 326 }, 'power2.inOut');
  s.curMove(34.75, 0.48, save.x + save.w / 2 + 3, save.y + save.h / 2 + 4, 'power3.out');
  s.plate('quote-ready-hover', 35.25);
  s.click(35.5, { ring: true }); // CUE 35.50 Save quote
  s.curHide(35.5, 0.06);
  s.plate('quotes-draft', 35.5);
  const st = A('quotes-draft', 'status');
  s.camSet(35.5, { cx: 930, cy: 375, z: 1.62, s: 0 });
  s.camTo(35.5, 0.5, { cx: 930, cy: 372, z: 1.5 }, 'expo.out');
  s.curShow(35.72, st.x + st.w + 14, st.y + 16, 0.12);
  s.curMove(35.78, 0.42, st.x + st.w + 90, st.y + 92, 'power2.inOut'); // move off the row so Draft reads
  s.hl(35.95, 37.0, st, { p: 5, label: 'Draft', labelSide: 'top' });
  return s;
}

// ─────────────────────────────────────────── 00:37–00:51  SEND AND CONVERT ──
function sConvert() {
  const s = new ProductShot('s4', 37.0, 14.0);
  const MOD = { cx: 800, cy: 560, z: 1.25 };
  s.plate('q-draft', 37.0);
  s.camSet(37.0, { ...MOD, z: 1.36, blur: 5, ry: -6 });
  s.camTo(37.0, 0.5, MOD, 'expo.out');
  const act = (p) => ctr(A(p, 'action'));
  let a = act('q-draft');
  s.curShow(37.12, a.x + 40, a.y - 70);
  s.curMove(37.2, 0.4, a.x + 4, a.y + 4, 'power3.out');
  s.click(37.8, { ring: true }); // CUE 37.80 Request approval
  s.plate('q-awaiting', 37.8);
  s.hl(37.95, 38.85, A('q-awaiting', 'status'), { p: 5 });
  a = act('q-awaiting');
  s.curMove(38.7, 0.3, a.x + 4, a.y + 4, 'power2.inOut');
  s.click(39.2, { ring: true }); // CUE 39.20 Approve internally
  s.plate('q-approved', 39.2);
  s.hl(39.35, 40.25, A('q-approved', 'status'), { p: 5 });
  a = act('q-approved');
  s.curMove(40.3, 0.32, a.x + 4, a.y + 4, 'power2.inOut');
  s.click(40.8, { ring: true }); // CUE 40.80 Preview & send
  s.plate('q-preview', 40.8);
  // let the customer-facing preview land
  s.camSet(40.8, { cx: 800, cy: 452, z: 1.42 });
  s.camTo(40.8, 0.55, { cx: 800, cy: 448, z: 1.34 }, 'expo.out');
  s.hl(41.05, 41.95, { x: 455, y: 276, w: 150, h: 15 }, { p: 5 }); // QUOTE QT-…
  a = act('q-preview');
  s.curMove(41.45, 0.45, a.x + 4, a.y + 4, 'power3.out');
  s.click(42.2, { ring: true }); // CUE 42.20 Send quote
  s.plate('q-sent', 42.2);
  s.camTo(42.2, 0.45, MOD, 'power2.out');
  s.hl(42.45, 43.35, A('q-sent', 'status'), { p: 5 });
  a = act('q-sent');
  s.curMove(42.75, 0.5, a.x + 30, a.y + 4, 'power2.inOut');
  s.click(44.0, { ring: true }); // CUE 44.00 Record customer acceptance
  s.plate('q-accept-confirm', 44.0);
  s.camTo(44.0, 0.4, { cx: 800, cy: 440, z: 1.42 }, 'power2.out');
  a = act('q-accept-confirm');
  s.curMove(44.2, 0.42, a.x + 4, a.y + 4, 'power3.out');
  s.click(44.86, { ring: true });
  s.plate('q-accepted', 44.9); // recorded Accepted state
  s.camTo(44.9, 0.45, MOD, 'power2.out');
  s.hl(45.05, 46.55, A('q-accepted', 'status'), { p: 6, label: 'Customer accepted', labelSide: 'right' });
  a = act('q-accepted');
  s.curMove(46.45, 0.45, a.x + 4, a.y + 4, 'power2.inOut');
  s.click(47.2, { ring: true }); // CUE 47.20 Convert to order
  s.plate('q-convert', 47.2);
  const CONV = { cx: 800, cy: 440, z: 1.42 };
  s.camTo(47.2, 0.45, CONV, 'power2.out');
  const qid = A('q-convert', 'quoteId');
  const gq = s.gline(47.5, qid, 's4-gq');
  a = act('q-convert');
  s.curMove(48.35, 0.42, a.x + 4, a.y + 4, 'power3.out');
  s.click(49.2, { ring: true }); // CUE 49.20 Create order
  // straight-on match cut: quote ID → order ID at the same screen point
  s.plate('order-detail', 49.2);
  s.curHide(49.2, 0.06);
  s.glineOut(49.2, gq, 0.01);
  const oid = A('order-detail', 'orderId');
  const qScreen = s.screenOf(ctr(qid), CONV);
  s.camSet(49.2, s.matchState(qScreen, ctr(oid), 1.42));
  const go = s.gline(null, oid, 's4-go');
  s.push(`tl.fromTo('#s4-go',{scaleX:${r3(qid.w / oid.w)},x:${r3(qid.x + qid.w / 2 - (oid.x + oid.w / 2) - (qid.w - oid.w) / 2)}},{scaleX:1,x:0,duration:0.35,ease:'power3.out'},${s.L(49.2)});`);
  s.camTo(49.55, 0.85, { cx: 720, cy: 320, z: 1.75 }, 'power2.inOut'); // hold the new order ID, contacts out of frame
  s.callout(50.0, 51.0, pad(oid, 6), 'Linked order', 'left');
  return s;
}

// ──────────────────────────────────────── 00:51–01:04  FULFILLMENT, RENEWAL ──
function sFulfil() {
  const s = new ProductShot('s5', 51.0, 13.0);
  s.plate('orders-processing', 51.0);
  // carry the orange line from the order detail's ID to the same order's row
  const prevZ = 1.75;
  const oidDetail = ctr(A('order-detail', 'orderId'));
  const prevScreen = { x: 960 + (oidDetail.x - 720) * prevZ, y: 540 + (oidDetail.y - 320) * prevZ };
  const rowId = A('orders-processing', 'id');
  s.camSet(51.0, s.matchState(prevScreen, ctr(rowId), prevZ));
  const g = s.gline(null, rowId, 's5-g');
  s.push(`tl.set('#s5-g',{scaleX:1},0);`);
  const ROW = { cx: 926, cy: 372, z: 1.42 };
  s.camTo(51.15, 0.95, ROW, 'power2.inOut');
  s.glineOut(52.3, g);
  const proc = A('orders-processing', 'fulfillment');
  // point once toward Processing
  s.curShow(52.3, 1060, 470);
  s.curMove(52.36, 0.45, proc.x + proc.w + 26, proc.y + proc.h + 16, 'power3.out');
  s.hl(53.35, 54.55, proc, { p: 5, label: 'Processing', labelSide: 'top' });
  s.curHide(54.35, 0.2);
  // "After fulfillment" insert: cut ahead, cursor-free
  s.frontRaw(`<div class="insert" id="s5-ins"><div class="ins-k">CUT AHEAD</div><div class="ins-t">After fulfillment</div><div class="ins-l" id="s5-insl"></div><div class="ins-s">Simulated vendor outcome · Successful</div></div>`);
  s.push(`tl.fromTo('#s5-ins',{autoAlpha:0,filter:'blur(8px)'},{autoAlpha:1,filter:'blur(0px)',duration:0.2,ease:'power2.out'},${s.L(54.6)});`);
  s.push(`tl.fromTo('#s5-insl',{scaleX:0},{scaleX:1,duration:0.4,ease:'power3.out'},${s.L(54.72)});`);
  s.push(`tl.to('#s5-ins',{autoAlpha:0,filter:'blur(8px)',duration:0.16,ease:'power2.in'},${s.L(55.62)});`);
  s.plate('orders-provisioned', 55.62);
  s.camSet(55.62, { ...ROW, z: 1.5 });
  s.camTo(55.62, 0.5, ROW, 'expo.out');
  s.hl(55.95, 57.0, A('orders-provisioned', 'fulfillment'), { p: 5, label: 'Provisioned', labelSide: 'top' });
  const menu = A('orders-provisioned', 'menu');
  s.curShow(55.95, menu.x - 40, menu.y + 120);
  s.curMove(56.05, 0.4, ctr(menu).x + 3, ctr(menu).y + 4, 'power3.out');
  s.click(56.55);
  s.plate('orders-provisioned-menu', 56.55);
  const vs = A('orders-provisioned-menu', 'viewSubs');
  s.curMove(56.62, 0.33, vs.x + 60, ctr(vs).y + 4, 'power2.inOut');
  s.plate('orders-provisioned-menu-hover', 56.98);
  s.click(57.2); // CUE 57.20 View subscriptions
  s.curHide(57.2, 0.05);
  // match the product name into the active subscription row
  const prodOrder = { x: rowId.x, y: rowId.y + 19, w: 160, h: 13 };
  const prodSub = A('subs-active', 'product');
  s.plate('subs-active', 57.2);
  s.camSet(57.2, s.matchState(s.screenOf(ctr(prodOrder), ROW), ctr(prodSub), 1.42));
  const gp = s.gline(57.25, prodSub, 's5-gp');
  const SUBS = { cx: 1030, cy: 368, z: 1.55 };
  s.camTo(57.6, 1.0, SUBS, 'power2.inOut');
  s.glineOut(58.7, gp);
  s.hl(58.95, 59.95, A('subs-active', 'licenses'), { p: 7, label: 'Licenses', labelSide: 'top' });
  s.hl(60.45, 61.5, A('subs-active', 'billing'), { p: 7, label: 'Billing', labelSide: 'top' });
  const ren = A('subs-active', 'renews');
  s.curShow(61.0, ren.x + 40, ren.y + 120);
  s.curMove(61.05, 0.45, ren.x + ren.w + 6, ren.y + ren.h + 10, 'power3.out'); // rests beside Renews, no click
  s.hl(61.95, 63.6, ren, { p: 7, label: 'Renews', labelSide: 'top' });
  return s;
}

// ──────────────────────────────────────── 01:04–01:19  VENDOR RECONCILIATION ──
function sRecon() {
  const s = new ProductShot('s6', 64.0, 15.0);
  s.plate('subs-active', 64.0);
  const lic = A('subs-active', 'licenses');
  s.camSet(64.0, { cx: 1030, cy: 368, z: 1.55 });
  s.curShow(64.0, A('subs-active', 'renews').x + 75, A('subs-active', 'renews').y + 27, 0.01);
  s.curHide(64.05, 0.2);
  s.camTo(64.0, 0.55, { cx: ctr(lic).x, cy: ctr(lic).y, z: 2.4 }, 'power2.inOut');
  // the 30 is carried into the reconciliation page as it settles into position
  const hR = A('recon-result', 'hRacknap');
  s.frontRaw(`<div class="chip" id="s6-chip">30</div>`);
  const chipFrom = { x: 960, y: 540 };
  const RECON0 = { cx: 1000, cy: 600, z: 1.3 };
  const chipTo = { x: 960 + (ctr(hR).x - RECON0.cx) * RECON0.z, y: 540 + (ctr(hR).y + 34 - RECON0.cy) * RECON0.z };
  s.push(`tl.fromTo('#s6-chip',{autoAlpha:0,x:${chipFrom.x},y:${chipFrom.y},scale:1.6},{autoAlpha:1,duration:0.12,ease:'none'},${s.L(64.5)});`);
  s.push(`tl.to('#s6-chip',{x:${r3(chipTo.x)},y:${r3(chipTo.y)},scale:1,duration:0.75,ease:'power3.inOut'},${s.L(64.62)});`);
  s.push(`tl.to('#s6-chip',{autoAlpha:0,duration:0.2,ease:'power1.in'},${s.L(65.4)});`);
  s.plate('recon-google', 64.62);
  s.camSet(64.62, { ...RECON0, z: 1.12, ry: -12, rx: 4, blur: 3 });
  s.camTo(64.62, 0.75, RECON0, 'power3.out');
  s.hl(65.3, 65.85, hR, { p: 6 });
  const TOP = { cx: 930, cy: 300, z: 1.34 };
  s.camTo(65.55, 0.6, TOP, 'power2.inOut');
  const ven = A('recon-google', 'vendor');
  s.curShow(65.45, ven.x + 150, ven.y + 140);
  s.curMove(65.55, 0.45, ven.x + 110, ven.y + 24, 'power3.out');
  s.click(66.1); // CUE ~66.0 Select Vendor
  const vendors = ['Microsoft', 'Google', 'Acronis', 'Amazon', 'Wasabi', 'Akamai', 'Oracle', 'Meta'];
  const m = s.menu(66.1, 66.9, ven, vendors, 0, 1);
  s.curMove(66.32, 0.36, ven.x + 70, m.itemY(0) + 3, 'power2.inOut');
  s.click(66.9);
  s.plate('recon-ms-ready', 66.9);
  s.hl(67.1, 68.65, A('recon-ms-ready', 'uploaded'), { p: 5, label: 'Sample vendor file · already uploaded', labelSide: 'bottom' });
  const run = A('recon-ms-ready', 'run');
  s.curMove(69.55, 0.48, ctr(run).x + 12, ctr(run).y + 6, 'power3.out');
  s.plate('recon-ms-ready-hover', 70.03);
  s.click(70.6, { ring: true }); // CUE 70.60 Run Reconciliation
  s.plate('recon-result', 70.6);
  const RES = { cx: 1075, cy: 735, z: 1.58, s: 100 };
  s.camTo(70.75, 0.85, RES, 'power2.inOut');
  s.curMove(70.85, 0.6, 760, 712, 'power2.inOut'); // rest outside both columns
  const v = A('recon-result', 'vendorQty');
  const rq = A('recon-result', 'racknapQty');
  const res = A('recon-result', 'result');
  // one highlight that travels from the vendor count to RackNap's count
  const hb = (b) => pad({ x: b.x - 18, y: b.y - 9, w: b.w + 36, h: b.h + 18 }, 0);
  const h1 = hb(v), h2 = hb(rq);
  s.raw(`<div class="hl" id="s6-trav" style="left:${r3(h1.x)}px;top:${r3(h1.y)}px;width:${r3(h1.w)}px;height:${r3(h1.h)}px"></div>`);
  s.push(`tl.fromTo('#s6-trav',{opacity:0,scale:1.15},{opacity:1,scale:1,duration:0.28,ease:'power3.out'},${s.L(71.38)});`);
  s.push(`tl.to('#s6-trav',{x:${r3(h2.x - h1.x)},duration:0.5,ease:'power3.inOut'},${s.L(73.5)});`);
  s.push(`tl.to('#s6-trav',{opacity:0,duration:0.2},${s.L(75.25)});`);
  s.callout(71.5, 75.25, h1, 'Vendor · 29', 'top');
  s.callout(74.0, 75.25, h2, 'RackNap · 30', 'top');
  s.hl(75.35, 77.4, res, { p: 9, label: 'Field mismatch', labelSide: 'top' });
  s.camTo(77.35, 1.1, { cx: 930, cy: 640, z: 1.3, s: 100 }, 'power2.inOut');
  s.curHide(77.3, 0.3);
  return s;
}

// ──────────────────────────────────────── 01:19–01:36  INVOICE AND PAYMENT ──
function sInvoice() {
  const s = new ProductShot('s7', 79.0, 17.0);
  const LIST = { cx: 926, cy: 372, z: 1.42 };
  s.plate('invoices-unpaid', 79.0);
  s.camSet(79.0, { ...LIST, z: 1.3, ry: 8, blur: 2 });
  s.camTo(79.0, 0.7, LIST, 'power3.out');
  // callback to the inbox attachment: its outline lands on the invoice
  const row = A('invoices-unpaid', 'row');
  const rs = (b, st = LIST) => ({ x: 960 + (b.x - st.cx) * st.z, y: 540 + (b.y - st.cy) * st.z, w: b.w * st.z, h: b.h * st.z });
  const rowS = rs(row);
  s.frontRaw(`<div class="att" id="s7-att"><div class="att-ico">PDF</div><div><div class="att-n">Invoice_Lakeshore_1117.pdf</div><div class="att-s">148 KB · from inbox</div></div></div>
    <div class="outline" id="s7-ol" style="left:760px;top:500px;width:400px;height:68px"></div>`);
  s.push(`tl.fromTo('#s7-att',{autoAlpha:0,scale:0.96},{autoAlpha:1,scale:1,duration:0.25,ease:'power3.out'},${s.L(79.1)});`);
  s.push(`tl.to('#s7-att',{autoAlpha:0,duration:0.3,ease:'power1.in'},${s.L(79.75)});`);
  s.push(`tl.fromTo('#s7-ol',{autoAlpha:0},{autoAlpha:1,duration:0.15},${s.L(79.35)});`);
  s.push(`tl.to('#s7-ol',{x:${r3(rowS.x - 760)},y:${r3(rowS.y - 500)},width:${r3(rowS.w)},height:${r3(rowS.h)},borderRadius:10,duration:0.7,ease:'power3.inOut'},${s.L(79.6)});`);
  s.push(`tl.to('#s7-ol',{autoAlpha:0,duration:0.25},${s.L(80.75)});`);
  const iid = A('invoices-unpaid', 'id');
  s.curShow(80.35, iid.x + 120, iid.y + 110);
  s.curMove(80.45, 0.45, ctr(iid).x + 8, ctr(iid).y + 5, 'power3.out');
  s.click(81.15); // CUE ~01:21 open the matching invoice
  s.curHide(81.15, 0.06);
  s.plate('invoice-detail', 81.15);
  const DET = { cx: 926, cy: 342, z: 1.5 };
  s.camSet(81.15, { ...DET, z: 1.58 });
  s.camTo(81.15, 0.55, DET, 'expo.out');
  // the outline expands from the row to the actual invoice panel
  const panel = { x: 295, y: 167, w: 1262, h: 388 };
  const pS = rs(panel, DET);
  s.frontRaw(`<div class="outline" id="s7-ol2" style="left:${r3(rowS.x)}px;top:${r3(rowS.y)}px;width:${r3(rowS.w)}px;height:${r3(rowS.h)}px"></div>`);
  s.push(`tl.fromTo('#s7-ol2',{autoAlpha:1},{x:${r3(pS.x - rowS.x)},y:${r3(pS.y - rowS.y)},width:${r3(pS.w)},height:${r3(pS.h)},borderRadius:18,duration:0.5,ease:'power3.out'},${s.L(81.15)});`);
  s.push(`tl.to('#s7-ol2',{autoAlpha:0,duration:0.3},${s.L(81.85)});`);
  s.hl(82.4, 83.75, A('invoice-detail', 'badge'), { p: 5, label: 'Status', labelSide: 'left' });
  s.hl(84.75, 86.25, A('invoice-detail', 'due'), { p: 7, label: 'Due date', labelSide: 'top' });
  // back to the invoice row's actions
  s.plate('invoices-unpaid', 86.35);
  s.camSet(86.35, { ...LIST, z: 1.5 });
  s.camTo(86.35, 0.45, LIST, 'expo.out');
  const menu = A('invoices-unpaid', 'menu');
  s.curShow(86.4, menu.x - 50, menu.y + 110);
  s.curMove(86.45, 0.33, ctr(menu).x + 3, ctr(menu).y + 4, 'power3.out');
  s.click(86.88);
  s.plate('invoices-menu', 86.88);
  const rv = A('invoices-menu', 'review');
  s.curMove(86.93, 0.2, rv.x + 62, ctr(rv).y + 4, 'power2.out');
  s.click(87.2); // CUE 01:27.20 Review payment
  s.plate('pay-review', 87.2);
  const PAY = { cx: 800, cy: 450, z: 1.45 };
  s.camTo(87.2, 0.5, PAY, 'power2.out');
  s.hl(87.75, 88.95, A('pay-review', 'amount'), { p: 4 });
  const rp = ctr(A('pay-review', 'action'));
  s.curMove(89.1, 0.45, rp.x + 4, rp.y + 4, 'power3.out');
  s.click(89.8, { ring: true }); // CUE 01:29.80 Record payment
  s.plate('invoices-paid', 89.8);
  s.camSet(89.8, LIST);
  const paid = A('invoices-paid', 'status');
  // the pointer is already over the list; park the tip outside the Paid badge
  s.curMove(89.86, 0.4, paid.x - 46, paid.y + paid.h + 26, 'power2.out');
  s.hl(90.1, 91.8, paid, { p: 5, label: 'Paid', labelSide: 'top' }); // two-second native hold
  s.curHide(91.75, 0.15);
  // match cut to the customer workspace (same invoice reference, same place)
  s.plate('cust-invoices', 92.0);
  const WS = { cx: 820, cy: 372, z: 1.42 };
  s.camSet(92.0, { ...WS, z: 1.3, ry: -6 });
  s.camTo(92.0, 0.6, WS, 'power3.out');
  const ref = { x: 529, y: 337, w: 85, h: 16 };
  const gi = s.gline(92.45, ref, 's7-gi');
  const tab = A('cust-invoices', 'receiptsTab');
  s.curShow(92.7, tab.x + 280, tab.y + 140);
  s.curMove(93.2, 0.5, tab.x + 92, ctr(tab).y + 4, 'power3.out');
  s.click(94.0); // CUE 01:34 Receipts
  s.plate('cust-receipts', 94.0);
  const rc = A('cust-receipts', 'receipt');
  s.push(`tl.to('#s7-gi',{width:${r3(rc.w)},x:${r3(rc.x - ref.x)},y:${r3(rc.y + rc.h - ref.y - ref.h)},duration:0.35,ease:'power3.out'},${s.L(94.0)});`);
  s.curMove(94.15, 0.5, tab.x + 150, tab.y + 160, 'power2.inOut');
  s.curHide(94.75, 0.35); // retire the pointer before the recap
  s.hl(94.6, 95.9, A('cust-receipts', 'row'), { p: 3, r: 6 });
  return s;
}

// ───────────────────────────────────────────────────── composition files ──
const extra = `
#root .insert{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  background:radial-gradient(900px 600px at 50% 46%,#FDFBF7,#F1EBE1);opacity:0;visibility:hidden}
#root .ins-k{font:600 18px/1 'Archivo',sans-serif;letter-spacing:.28em;color:#8c8478;margin-bottom:22px}
#root .ins-t{font:700 92px/1.05 'Montserrat',sans-serif;letter-spacing:-.025em;color:${CHAR}}
#root .ins-l{width:420px;height:5px;border-radius:3px;background:${ORANGE};margin:26px 0 22px;transform-origin:0 50%}
#root .ins-s{font:500 24px/1 'Archivo',sans-serif;color:#5d564e}
#root .chip{position:absolute;left:0;top:0;transform:translate(-50%,-50%);font:600 64px/1 'Archivo',sans-serif;color:${CHAR};
  background:#fff;padding:14px 26px 16px;border-radius:14px;border-bottom:5px solid ${ORANGE};box-shadow:0 18px 40px rgba(20,18,18,.22);opacity:0;visibility:hidden;margin-left:-60px;margin-top:-50px}
#root .att{position:absolute;left:760px;top:500px;width:400px;height:68px;display:flex;align-items:center;gap:14px;padding:0 16px;border-radius:6px;
  background:#34312d;border:1px solid #4b4640;box-shadow:4px 4px 0 #121111;color:#e6dfd2;font:500 17px/1.2 'Archivo',sans-serif;opacity:0;visibility:hidden}
#root .att-ico{width:38px;height:46px;border-radius:4px;background:#b9873a;color:#241d14;font:600 12px/46px 'Archivo';text-align:center}
#root .att-s{font-size:13px;color:#a79f91;margin-top:4px}
#root .outline{position:absolute;border:3px solid ${ORANGE};border-radius:6px;opacity:0;visibility:hidden;box-shadow:0 0 24px rgba(240,96,35,.35)}
`;

const shots = [sOverview(), sQuote(), sConvert(), sFulfil(), sRecon(), sInvoice()];
for (const s of shots) files[`compositions/${s.id}.html`] = s.html({ extraCss: extra });

// The 00:12 reveal: the S2 opening frame behind a level orange line that opens from the active cell.
function sReveal(cellScreen) {
  const s = new ProductShot('rv', 12.0, 0.3);
  s.plate('overview', 12.0);
  s.camSet(12.0, DEF);
  let html = s.html();
  // wrap everything in a clip window and add the line
  html = html
    .replace(/(<div id="root"[^>]*>)/, `$1\n    <div class="rvclip" id="rv-clip">`)
    .replace(/(\n\s*<\/div>\n\s*<script>)/, `\n    </div>\n    <div class="rvline" id="rv-line"></div>$1`)
    .replace('</style>', `#root{background:transparent!important}
#root .rvclip{position:absolute;inset:0;clip-path:inset(${r3(cellScreen.y)}px 0px ${r3(1080 - cellScreen.y - cellScreen.h)}px 0px)}
#root .rvline{position:absolute;left:0;top:0;width:1920px;height:4px;margin-top:-2px;background:${ORANGE};box-shadow:0 0 18px rgba(240,96,35,.8),0 0 3px #fff3;transform-origin:0 50%}
</style>`);
  const L = (t) => r3(t - 12.0);
  const y0 = cellScreen.y + cellScreen.h; // lower edge of the active cell
  const js = `
      // 12.00 trace the cell's lower edge; 12.06 extend it into a level line; 12.12 the line wipes open the dashboard viewport
      tl.set('#rv-clip',{clipPath:'inset(${r3(cellScreen.y)}px 1920px ${r3(1080 - y0)}px 0px)'},0);
      tl.fromTo('#rv-line',{x:${r3(cellScreen.x)},y:${r3(y0)},scaleX:0},{scaleX:${r3(cellScreen.w / 1920)},duration:0.066,ease:'none'},${L(12.0)});
      tl.to('#rv-line',{x:0,scaleX:1,duration:0.067,ease:'power2.in'},${L(12.066)});
      tl.fromTo('#rv-clip',{clipPath:'inset(${r3(cellScreen.y)}px 0px ${r3(1080 - y0)}px 0px)'},{clipPath:'inset(0px 0px 0px 0px)',duration:0.17,ease:'power2.inOut'},${L(12.12)});
      tl.to('#rv-line',{y:1084,duration:0.17,ease:'power2.inOut'},${L(12.12)});
      tl.set('#rv-line',{opacity:0},${L(12.295)});`;
  html = html.replace('tl.set({}, {}, 0.3);', js + '\n      tl.set({}, {}, 0.3);');
  return html;
}

const legacy = legacyScene();
files['compositions/s1.html'] = legacy.html;
files['compositions/rv.html'] = sReveal(legacy.cellScreen);
files['compositions/s8.html'] = endScene();

// ─────────────────────────────────────────────────────────── captions ──
function captions() {
  // canonical on-screen spelling, word-aligned to the transcript of each VO clip
  const canon = {
    vo01: 'A customer asks for 30 more cloud seats. The quote’s in a spreadsheet. The order details are spread across vendor portals. The invoice is buried in email. Where does the deal stand?',
    vo02: 'Here’s that same deal in RackNap Easy. From Business overview, the team can see what’s renewing and what needs attention. Let’s build the quote.',
    vo03: 'For Lakeshore Realty, we’ll add Microsoft 365 Business Premium. Set the quantity to 30 and check the billing cycle. The quote total updates as you go.',
    vo04: 'Sales reviews and sends the quote once it’s approved. When Lakeshore says yes, record their acceptance and turn that same quote into a linked order.',
    vo05: 'Now operations can see where fulfillment stands. Once the service is provisioned, the active subscription shows what Lakeshore has, how often it’s billed, and when it renews.',
    vo06: 'Here’s the check that matters before the next bill. The vendor shows 29 licenses. RackNap shows 30. Reconciliation brings that difference into view so the team can investigate.',
    vo07: 'Finance opens Lakeshore’s invoice and checks the amount and due date. When the payment comes in, they record it here. The invoice shows paid, and the receipt is right there in the customer’s workspace.',
  };
  const groups = [];
  for (const v of VO) {
    if (!canon[v.id]) continue;
    let tw = v.words.slice();
    // the TTS spelled the brand "Rack Nap": merge two transcript tokens into one word
    const i = tw.findIndex((w, k) => /^rac$/i.test(w.text) && tw[k + 1] && /^nap$/i.test(tw[k + 1].text));
    if (i >= 0) tw.splice(i, 2, { text: 'RackNap', start: tw[i].start, end: tw[i + 1].end });
    const cw = canon[v.id].split(/\s+/);
    if (cw.length !== tw.length) throw new Error(`caption alignment ${v.id}: ${cw.length} vs ${tw.length}`);
    let cur = [];
    const flush = () => {
      if (cur.length) groups.push({ v: v.id, words: cur });
      cur = [];
    };
    cw.forEach((w, k) => {
      cur.push({ text: w, start: tw[k].start, end: tw[k].end });
      const gap = tw[k + 1] ? tw[k + 1].start - tw[k].end : 1;
      if (/[.?!]$/.test(w) || (/[,]$/.test(w) && cur.length >= 3) || cur.length >= 6 || gap > 0.25) flush();
    });
    flush();
  }
  // the opening question becomes a campaign title instead of a caption
  const g = groups.filter((x) => !(x.v === 'vo01' && /stand\?$/.test(x.words[x.words.length - 1].text)));
  let html = '';
  let js = '';
  g.forEach((grp, i) => {
    const t0 = Math.max(0.1, grp.words[0].start - 0.08);
    const next = g[i + 1];
    let t1 = grp.words[grp.words.length - 1].end + 0.25;
    if (next && next.words[0].start - 0.08 < t1) t1 = next.words[0].start - 0.1;
    const dark = t0 < 12.0;
    const id = `cap${i}`;
    html += `<div class="cap ${dark ? 'dark' : ''}" id="${id}"><span>${grp.words.map((w) => w.text).join(' ')}</span></div>\n    `;
    js += `tl.fromTo('#${id}',{opacity:0},{opacity:1,duration:0.12,ease:'power2.out'},${r3(t0)});tl.to('#${id}',{opacity:0,duration:0.1,ease:'power2.in'},${r3(t1 - 0.1)});tl.set('#${id}',{opacity:0,visibility:'hidden'},${r3(t1)});\n      `;
  });
  return `<template>
  <style>
${FONT_FACES}
    #root{position:absolute;inset:0;pointer-events:none}
    #root .cap{position:absolute;left:0;right:0;bottom:92px;text-align:center;opacity:0}
    #root .cap span{display:inline-block;max-width:1500px;font:500 36px/1.3 'Archivo',sans-serif;color:${CHAR};
      background:rgba(255,253,249,.93);padding:9px 22px 11px;border-radius:12px;box-shadow:0 6px 22px rgba(20,18,18,.16)}
    #root .cap.dark span{color:#EFE8DB;background:rgba(18,17,17,.80);box-shadow:none}
  </style>
  <div id="root" data-composition-id="captions" data-width="1920" data-height="1080" data-layout-allow-caption-zone>
    ${html}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      ${js}
      tl.set({}, {}, 105);
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
`;
}
files['compositions/captions.html'] = captions();

// ─────────────────────────────────────────────────────────── root + mix ──
const scenes = [
  ['s1', 0, 12.3, 1],
  ['rv', 12.0, 0.3, 2],
  ['s2', 12.3, 9.7, 1],
  ['s3', 22.0, 15.0, 1],
  ['s4', 37.0, 14.0, 1],
  ['s5', 51.0, 13.0, 1],
  ['s6', 64.0, 15.0, 1],
  ['s7', 79.0, 17.0, 1],
  ['s8', 96.0, 9.0, 1],
];
const SFX = 'assets/sfx/';
const sfx = [
  // [id, file, start, volume]   cause on screen
  ['fx-key', 'key-press.mp3', 1.0, 0.55], // CUE 00:01 keyboard tap on the cell
  ['fx-tab', 'click.mp3', 5.0, 0.5], // CUE 00:05 portal tab
  ['fx-mail', 'notification.mp3', 8.0, 0.38], // CUE 00:08 email chime
  ['fx-c1', 'click-soft.mp3', 21.6, 0.7], // Create quote (handoff into the quote)
  ['fx-c2', 'click-soft.mp3', 35.5, 0.7], // Save quote
  ['fx-c3', 'click-soft.mp3', 42.2, 0.7], // Send quote
  ['fx-ok1', 'pop.mp3', 44.92, 0.32], // Accepted: tactile confirmation
  ['fx-c4', 'click-soft.mp3', 47.2, 0.7], // Convert to order
  ['fx-c5', 'click-soft.mp3', 49.2, 0.7], // Create order
  ['fx-c6', 'click-soft.mp3', 57.2, 0.7], // View subscriptions (ops handoff)
  ['fx-c7', 'click-soft.mp3', 70.6, 0.7], // Run Reconciliation
  ['fx-acc', '../music/accent_two_note.wav', 73.53, 0.3], // two-note accent as the highlight moves 29 → 30
  ['fx-c8', 'click-soft.mp3', 81.15, 0.6], // open the invoice (finance handoff)
  ['fx-c9', 'click-soft.mp3', 89.8, 0.7], // Record payment
  ['fx-ok2', 'pop.mp3', 89.86, 0.32], // Paid: one soft confirmation
  ['fx-c10', 'click-soft.mp3', 94.0, 0.6], // Receipts
];
const sfxLen = { 'key-press.mp3': 0.43, 'click.mp3': 0.37, 'click-soft.mp3': 0.37, 'notification.mp3': 2.46, 'pop.mp3': 0.72, '../music/accent_two_note.wav': 1.4 };

const voTags = VO.map((v) => `<audio id="${v.id}" class="clip" src="${v.file}" data-start="${v.start}" data-duration="${r3(Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${v.file}`).toString()))}" data-track-index="20" data-volume="1"></audio>`).join('\n      ');
const sfxTags = sfx
  .map(([id, f, t, vol], i) => {
    const lane = i > 0 && t - sfx[i - 1][2] < sfxLen[sfx[i - 1][1]] ? 24 : 23;
    return `<audio id="${id}" class="clip" src="${f.startsWith('..') ? 'assets/music/' + f.split('/').pop() : SFX + f}" data-start="${t}" data-duration="${sfxLen[f]}" data-track-index="${lane}" data-volume="${vol}"></audio>`;
  })
  .join('\n      ');

const index = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>RackNap Easy — Thirty Seats</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: ${CHAR}; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: ${CHAR}; }
      #root > .scene { position: absolute; inset: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="105" data-fps="30" data-width="1920" data-height="1080">
      ${scenes
        .map(([id, st, du, tr]) => `<div id="${id}" class="scene" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${st}" data-duration="${du}" data-track-index="${tr}" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:${id === 'rv' ? 5 : id === 's8' ? 3 : 2}"></div>`)
        .join('\n      ')}
      <div id="captions" class="scene" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="105" data-track-index="3" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:8"></div>

      <!-- VO (centered, lane 20) -->
      ${voTags}
      <!-- Cue A: 00:00–00:12, hard cut at 12.000 (lane 21) -->
      <audio id="cueA" class="clip" src="assets/music/cueA_mix.wav" data-start="0" data-duration="12" data-track-index="21" data-volume="0.62"></audio>
      <!-- 00:12.20 three-frame sweep under the orange wipe, after six frames of silence (lane 23) -->
      <audio id="sweep" class="clip" src="assets/music/sweep.wav" data-start="12.2" data-duration="0.12" data-track-index="23" data-volume="0.5"></audio>
      <!-- Cue B: first clean downbeat on frame 369 (12.30), silence at 105 (lane 22) -->
      <audio id="cueB" class="clip" src="assets/music/cueB_mix.wav" data-start="12.3" data-duration="92.7" data-track-index="22" data-volume="0.5"></audio>
      <!-- Effects (lanes 23–24) -->
      ${sfxTags}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      const tl = gsap.timeline({ paused: true });
      tl.set({}, {}, 105);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
files['index.html'] = index;

for (const [f, s] of Object.entries(files)) out(f, s);
console.log('wrote', Object.keys(files).join(', '));
