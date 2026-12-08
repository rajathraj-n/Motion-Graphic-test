// Builds index.html for "Quote to Cash" (120 s), the RackNap Easy quote-to-cash walkthrough.
//   node tools/build.mjs
// One composition, one paused GSAP timeline. Authored at 1920×1080, rendered with --resolution landscape-4k.
// Rules that keep it free of jumps and flicker:
//   · the camera never cuts: every window pose change is a tween; no crop zooms, the whole page is always in view
//   · page changes crossfade (the new page fades in on top, then the old one is hidden underneath)
//   · scrolling only happens while no page change is running
//   · only transforms, opacity and clip-path are animated
import fs from 'fs';
import { execSync } from 'child_process';
import { introMarkup, INTRO_CSS } from './intro.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const P = JSON.parse(fs.readFileSync(ROOT + 'data/plates.json'));
const IDS = JSON.parse(fs.readFileSync(ROOT + 'data/ids.json'));
const VO = JSON.parse(fs.readFileSync(ROOT + 'data/vo.json'));
const DUR = 120;
const r3 = (v) => Math.round(v * 1000) / 1000;
const A = (plate, key) => {
  const b = P[plate]?.anchors?.[key];
  if (!b) throw new Error(`missing anchor ${plate}.${key}`);
  return b;
};
const ctr = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const W = (id, i) => VO.find((v) => v.id === id).words[i];

// ── window geometry ───────────────────────────────────────────────────────────
const WX = 216, WY = 124, WW = 1488, CH = 44, S = 0.93, WH = CH + Math.round(900 * S);

// ── timeline accumulator ──────────────────────────────────────────────────────
const js = [];
const push = (s) => js.push(s);
const sfx = [];
const addSfx = (t, file, vol) => sfx.push({ t: r3(t), file, vol });
let ovHtml = '';
let hid = 0;

// ── pages (plates) ────────────────────────────────────────────────────────────
const URL_LABEL = (n) =>
  n.startsWith('overview') ? 'Dashboard'
  : n.startsWith('quote-') ? 'Quote Management  ›  New quote'
  : n.startsWith('quotes-') || n.startsWith('q-') ? 'Quote Management  ›  Quotes'
  : n === 'order-detail' ? 'Billing  ›  Orders  ›  Order details'
  : n.startsWith('orders-') || n === 'fulfil-review' ? 'Billing  ›  Orders'
  : n === 'subs-active' ? 'Subscriptions'
  : n.startsWith('recon-') ? 'Subscriptions  ›  Reconciliation'
  : n === 'invoice-detail' ? 'Billing  ›  Invoices  ›  Invoice details'
  : n.startsWith('invoices-') || n === 'pay-review' ? 'Billing  ›  Invoices'
  : n.startsWith('cust-') ? 'Accounts  ›  Customer view'
  : '';
const urls = [...new Set(Object.keys(P).map(URL_LABEL))];
const urlId = (n) => `url${urls.indexOf(URL_LABEL(n))}`;
const pid = (n) => `p-${n}`;
let cur = null, scroll = 0, z = 1, curUrl = null;

function page(t, name, d = 0.16) {
  t = r3(t);
  if (name === cur) return;
  push(`tl.set('#${pid(name)}',{zIndex:${++z},y:${-scroll}},${t});`);
  push(`tl.to('#${pid(name)}',{opacity:1,duration:${d},ease:'none'},${t});`);
  if (cur) push(`tl.set('#${pid(cur)}',{opacity:0},${r3(t + d + 0.02)});`);
  const u = urlId(name);
  if (u !== curUrl) {
    if (curUrl) push(`tl.to('#${curUrl}',{opacity:0,duration:0.18,ease:'none'},${t});`);
    push(`tl.to('#${u}',{opacity:1,duration:0.18,ease:'none'},${t});`);
    curUrl = u;
  }
  cur = name;
}
function scrollTo(t, d, s, ease = 'power2.inOut') {
  push(`tl.to(['#${pid(cur)}','#ov'],{y:${-s},duration:${d},ease:'${ease}'},${r3(t)});`);
  scroll = s;
}
function scrollSet(t, s) { // only while the cursor is hidden and the page is changing
  push(`tl.set('#ov',{y:${-s}},${r3(t)});`);
  scroll = s;
}

// ── cursor (lives in page coordinates, inside the window, so it stays registered through every pose) ──
let curVis = false;
function curShow(t, x, y, d = 0.18) {
  push(`tl.set('#cur',{x:${r3(x)},y:${r3(y)}},${r3(t)});`);
  push(`tl.to('#cur',{opacity:1,duration:${d},ease:'power1.out'},${r3(t)});`);
  curVis = true;
}
function curMove(t, d, x, y, ease = 'power3.out') {
  push(`tl.to('#cur',{x:${r3(x)},y:${r3(y)},duration:${d},ease:'${ease}'},${r3(t)});`);
}
function curHide(t, d = 0.2) {
  push(`tl.to('#cur',{opacity:0,duration:${d},ease:'power1.in'},${r3(t)});`);
  curVis = false;
}
function click(t, { ring = false, sound = true } = {}) {
  t = r3(t);
  push(`tl.to('#cpress',{scale:0.82,duration:0.06,ease:'power2.out'},${t});`);
  push(`tl.to('#cpress',{scale:1,duration:0.12,ease:'power2.out'},${r3(t + 0.07)});`);
  if (ring) {
    push(`tl.set('#ring',{scale:0.3,opacity:0.95},${t});`);
    push(`tl.to('#ring',{scale:1.35,opacity:0,duration:0.21,ease:'power2.out'},${t});`);
  }
  if (sound) addSfx(t, 'ui-click.wav', ring ? 0.55 : 0.4);
}
function ibeam(t0, t1) {
  push(`tl.set('#carrow',{opacity:0},${r3(t0)});tl.set('#cibeam',{opacity:1},${r3(t0)});`);
  push(`tl.set('#carrow',{opacity:1},${r3(t1)});tl.set('#cibeam',{opacity:0},${r3(t1)});`);
}
const go = (b, dx = 4, dy = 5) => ({ x: ctr(b).x + dx, y: ctr(b).y + dy }); // tip just inside the control

// ── highlights, labels and menus (page coordinates) ──────────────────────────
function hl(t0, t1, b, { p = 6, r = 9, label = null, side = 'top' } = {}) {
  const id = `hl${hid++}`;
  const x = b.x - p, y = b.y - p, w = b.w + 2 * p, h = b.h + 2 * p;
  ovHtml += `<div class="hl" id="${id}" style="left:${r3(x)}px;top:${r3(y)}px;width:${r3(w)}px;height:${r3(h)}px;border-radius:${r}px"></div>`;
  push(`tl.fromTo('#${id}',{opacity:0,scale:1.06},{opacity:1,scale:1,duration:0.24,ease:'power3.out'},${r3(t0)});`);
  push(`tl.to('#${id}',{opacity:0,duration:0.25,ease:'power1.in'},${r3(t1)});`);
  if (label) {
    const pos = side === 'top' ? `left:${r3(x)}px;top:${r3(y - 36)}px`
      : side === 'bottom' ? `left:${r3(x)}px;top:${r3(y + h + 8)}px`
      : side === 'left' ? `left:${r3(x - 12)}px;top:${r3(y + h / 2 - 15)}px;transform:translateX(-100%)`
      : `left:${r3(x + w + 12)}px;top:${r3(y + h / 2 - 15)}px`;
    ovHtml += `<div class="lab" id="${id}l" style="${pos}">${label}</div>`;
    push(`tl.fromTo('#${id}l',{opacity:0},{opacity:1,duration:0.2,ease:'power2.out'},${r3(t0 + 0.08)});`);
    push(`tl.to('#${id}l',{opacity:0,duration:0.2,ease:'power1.in'},${r3(t1)});`);
  }
  return id;
}
function menu(t0, t1, anchor, items, onIndex, selIndex = -1) {
  const id = `mn${hid++}`;
  const rows = items.map((s, i) => `<div class="${i === onIndex ? 'on' : ''}${i === selIndex ? ' sel' : ''}">${s}</div>`).join('');
  ovHtml += `<div class="menu" id="${id}" style="left:${r3(anchor.x)}px;top:${r3(anchor.y + anchor.h + 3)}px;width:${r3(anchor.w)}px">${rows}</div>`;
  push(`tl.fromTo('#${id}',{opacity:0,scaleY:0.94},{opacity:1,scaleY:1,duration:0.12,ease:'power2.out'},${r3(t0)});`);
  push(`tl.to('#${id}',{opacity:0,duration:0.1,ease:'none'},${r3(t1)});`);
  return (i) => anchor.y + anchor.h + 3 + 5 + i * 26 + 13;
}

// ── window poses (one tween at a time; a log guards against overlaps) ─────────
const POSES = {
  FULL: { x: 0, y: 0, rotationY: 0, rotationX: 0, scale: 1 },
  LEFT: { x: -238, y: 16, rotationY: 9, rotationX: 0, scale: 0.78 },
};
const poseLog = [];
function pose(t, d, name, ease = 'power2.inOut') {
  for (const [a, b] of poseLog) if (t < b - 1e-6 && t + d > a + 1e-6) throw new Error(`pose overlap at ${t}`);
  poseLog.push([t, t + d]);
  push(`tl.to('#win',${JSON.stringify({ ...POSES[name], duration: d, ease })},${r3(t)});`);
  push(`tl.to('#ghosts',${JSON.stringify({ ...POSES[name], duration: d * 1.08, ease })},${r3(t)});`);
  addSfx(t, 'whoosh.wav', 0.16);
}

// ── floating cards (real values from the captured records) ───────────────────
let cardsHtml = '';
function card(t0, t1, id, inner, cls = 'o') {
  cardsHtml += `<div class="fc ${cls}" id="${id}">${inner}</div>`;
  pose(t0, 0.85, 'LEFT');
  push(`tl.fromTo('#${id}',{opacity:0,x:70,rotationY:-16},{opacity:1,x:0,rotationY:-6,duration:0.7,ease:'expo.out'},${r3(t0 + 0.35)});`);
  push(`tl.to('#${id}',{y:-10,duration:${r3(t1 - t0 - 1.5)},ease:'sine.inOut'},${r3(t0 + 1.05)});`);
  push(`tl.to('#${id}',{opacity:0,x:50,duration:0.35,ease:'power2.in'},${r3(t1 - 0.45)});`);
  pose(r3(t1 - 0.4), 0.85, 'FULL');
}

// ── step headings + progress rail ────────────────────────────────────────────
const STEPS = [
  ['Quote', 'The quote', 'Build it for the customer, priced as you go'],
  ['Approve', 'Approve & send', 'Internal approval, then the customer says yes'],
  ['Order', 'The order', 'The accepted quote becomes a linked order'],
  ['Provision', 'Provisioning', 'Fulfillment tracked until the service is live'],
  ['Subscription', 'The subscription', 'What the customer has, how it bills, when it renews'],
  ['Reconcile', 'Reconciliation', 'Vendor data checked before the next bill'],
  ['Invoice', 'The invoice', 'Amount and due date, in one place'],
  ['Payment', 'Payment', 'Recorded once, visible to the customer'],
];
let headHtml = '';
function heading(n, t, tOut) {
  tOut = r3(tOut + 0.3);
  // n = 1..8; the window dims and settles back while the title holds; the next page is swapped in underneath
  const [, title, sub] = STEPS[n - 1];
  const id = `h${n}`;
  headHtml += `<div class="head" id="${id}"><div class="eyebrow c">Step ${String(n).padStart(2, '0')} <i>/</i> 08</div>
    <div class="h1"><span class="mask"><span class="blk" id="${id}b"></span><span class="txt" id="${id}t">${title}</span></span></div>
    <div class="hsub" id="${id}s">${sub}</div></div>`;
  push(`tl.to('#wdim',{opacity:0.7,duration:0.4,ease:'power2.inOut'},${r3(t - 0.15)});`);
  push(`tl.to('#wz',{scale:0.955,duration:0.5,ease:'power2.inOut'},${r3(t - 0.15)});`);
  push(`tl.fromTo('#${id}',{opacity:0,y:18},{opacity:1,y:0,duration:0.4,ease:'power3.out'},${r3(t)});`);
  push(`tl.fromTo('#${id}b',{scaleX:0},{scaleX:1,duration:0.4,ease:'expo.out'},${r3(t + 0.12)});`);
  push(`tl.fromTo('#${id}t',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:0.5,ease:'power3.out'},${r3(t + 0.26)});`);
  push(`tl.fromTo('#${id}s',{opacity:0,y:10},{opacity:1,y:0,duration:0.35,ease:'power2.out'},${r3(t + 0.35)});`);
  push(`tl.to('#${id}',{opacity:0,y:-16,duration:0.35,ease:'power2.in'},${r3(tOut)});`);
  push(`tl.to('#wdim',{opacity:0,duration:0.45,ease:'power2.inOut'},${r3(tOut + 0.1)});`);
  push(`tl.to('#wz',{scale:1,duration:0.55,ease:'power2.inOut'},${r3(tOut + 0.1)});`);
  addSfx(t, 'whoosh.wav', 0.22);
  // rail: this step lights up, the previous one is marked done, the track fills
  push(`tl.to('#rs${n} .f',{opacity:1,duration:0.3,ease:'power2.out'},${r3(t + 0.1)});`);
  push(`tl.to('#rs${n}',{'--o':1,duration:0.3,ease:'none'},${r3(t + 0.1)});`);
  if (n > 1) {
    push(`tl.to('#rs${n - 1} .f',{opacity:0,duration:0.3,ease:'none'},${r3(t + 0.1)});`);
    push(`tl.to('#rs${n - 1} .dn',{opacity:1,duration:0.3,ease:'none'},${r3(t + 0.1)});`);
  }
  push(`tl.to('#track i',{scaleX:${r3((n - 0.5) / 8)},duration:0.7,ease:'power2.inOut'},${r3(t + 0.05)});`);
}

// ═════════════════════════════════════════════════════════════════════════════
// 00:00–00:13.6  INTRO (screen space)
// ═════════════════════════════════════════════════════════════════════════════
const intro = introMarkup();
{
  const xl = { x: 300, y: 150 }, br = { x: 560, y: 250 }, ml = { x: 180, y: 300 };
  const cell = { x: xl.x + intro.cell.x + intro.cell.w / 2, y: xl.y + 200 + intro.cell.y + 13 };
  push(`tl.fromTo('#intro',{scale:1},{scale:1.035,duration:11,ease:'none'},0);`);
  push(`tl.fromTo('#xl',{opacity:1,scale:0.965,rotationY:-4},{opacity:1,scale:1,rotationY:0,duration:1.2,ease:'expo.out'},0);`);
  // cursor: click the cell (00:01), hover the wrong version tab (00:02.6)
  push(`tl.set('#icur',{x:1180,y:780},0.45);tl.to('#icur',{opacity:1,duration:0.2},0.45);`);
  push(`tl.to('#icur',{x:${cell.x + 6},y:${cell.y + 3},duration:0.45,ease:'power3.out'},0.5);`);
  push(`tl.to('#icur-p',{scale:0.82,duration:0.06},1.0);tl.to('#icur-p',{scale:1,duration:0.12},1.07);`);
  push(`tl.fromTo('#xl-sel',{opacity:0},{opacity:1,duration:0.06,ease:'none'},1.0);`);
  addSfx(1.0, 'key-press.mp3', 0.5);
  const tab3 = { x: xl.x + 60 + 300 + 75, y: xl.y + 760 - 26 - 15 };
  push(`tl.to('#icur',{x:${tab3.x},y:${tab3.y + 2},duration:0.5,ease:'power2.inOut'},2.1);`);
  push(`tl.to('#icur',{x:${tab3.x - 8},y:${tab3.y + 4},duration:0.3,ease:'power1.inOut'},2.65);`); // hesitation
  push(`tl.fromTo('#xl-tip',{opacity:0,y:6},{opacity:1,y:0,duration:0.2,ease:'power2.out'},2.65);`);
  push(`tl.to('#xl-tip',{opacity:0,duration:0.2},3.45);`);
  push(`tl.to('#icur',{opacity:0,duration:0.2},3.45);`);
  // the vendor portal slides in on a nearer plane
  push(`tl.to('#xl',{x:-330,y:-70,scale:0.8,rotationY:14,duration:1.1,ease:'power2.inOut'},3.4);`);
  push(`tl.to('#xl-dim',{opacity:0.35,duration:1.1,ease:'none'},3.4);`);
  push(`tl.fromTo('#br',{opacity:0,x:380,rotationY:-18},{opacity:1,x:0,rotationY:-6,duration:1.1,ease:'expo.out'},3.55);`);
  addSfx(3.5, 'whoosh.wav', 0.3);
  const t2 = { x: br.x + 8 + 2 * 212 + 105, y: br.y + 25 };
  push(`tl.set('#icur',{x:1560,y:760},4.3);tl.to('#icur',{opacity:1,duration:0.2},4.3);`);
  push(`tl.to('#icur',{x:${t2.x},y:${t2.y + 4},duration:0.5,ease:'power3.out'},4.4);`);
  push(`tl.to('#icur-p',{scale:0.82,duration:0.06},5.0);tl.to('#icur-p',{scale:1,duration:0.12},5.07);`);
  addSfx(5.0, 'ui-click.wav', 0.45);
  push(`tl.to('#br-t0',{backgroundColor:'rgba(255,255,255,0)',duration:0.1,ease:'none'},5.0);`);
  push(`tl.to('#br-t2',{backgroundColor:'rgba(255,255,255,1)',duration:0.1,ease:'none'},5.0);`);
  push(`tl.fromTo('#br-login',{opacity:0,y:14},{opacity:1,y:0,duration:0.35,ease:'power3.out'},5.15);`);
  push(`tl.to('#icur',{opacity:0,duration:0.2},6.5);`);
  // the inbox comes in on the other side
  push(`tl.to('#br',{x:300,y:-40,scale:0.8,rotationY:-14,duration:1.1,ease:'power2.inOut'},6.6);`);
  push(`tl.to('#br-dim',{opacity:0.35,duration:1.1,ease:'none'},6.6);`);
  push(`tl.to('#xl',{scale:0.74,duration:1.1,ease:'power2.inOut'},6.6);`);
  push(`tl.to('#xl-dim',{opacity:0.55,duration:1.1,ease:'none'},6.6);`);
  push(`tl.fromTo('#ml',{opacity:0,x:-380,y:60,rotationY:18},{opacity:1,x:0,y:0,rotationY:5,duration:1.1,ease:'expo.out'},6.75);`);
  addSfx(6.7, 'whoosh.wav', 0.3);
  const att = { x: ml.x + 580 + 30 + 150, y: ml.y + 48 + 148 };
  push(`tl.set('#icur',{x:1100,y:900},7.6);tl.to('#icur',{opacity:1,duration:0.2},7.6);`);
  push(`tl.to('#icur',{x:${att.x},y:${att.y + 4},duration:0.55,ease:'power3.out'},7.75);`);
  push(`tl.to('#icur-p',{scale:0.82,duration:0.06},8.7);tl.to('#icur-p',{scale:1,duration:0.12},8.77);`);
  addSfx(8.7, 'ui-click.wav', 0.45);
  push(`tl.fromTo('#ml-prev',{opacity:0,scale:0.92},{opacity:1,scale:1,duration:0.3,ease:'power3.out'},8.8);`);
  push(`tl.to('#icur',{opacity:0,duration:0.25},9.35);`);
  // the questions pile up; the headline asks the question
  push(`tl.to('#ml',{scale:0.92,duration:1.6,ease:'power1.inOut'},9.2);`);
  push(`tl.to('#ml-dim',{opacity:0.2,duration:1.2,ease:'none'},9.2);`);
  [9.3, 9.5, 9.7, 9.9].forEach((t, i) => {
    push(`tl.fromTo('#qb${i}',{opacity:0,y:24,scale:0.94},{opacity:1,y:0,scale:1,duration:0.4,ease:'back.out(1.6)'},${t});`);
    addSfx(t, 'notification.mp3', 0.16);
  });
  push(`tl.fromTo('#ihead',{opacity:0,y:16},{opacity:1,y:0,duration:0.35,ease:'power3.out'},9.5);`);
  push(`tl.fromTo('#ih-blk',{scaleX:0},{scaleX:1,duration:0.4,ease:'expo.out'},10.0);`);
  push(`tl.fromTo('#ih-txt',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:0.45,ease:'power3.out'},10.1);`);
  // everything collapses into one platform
  const parts = ['#qb0', '#qb1', '#qb2', '#qb3', '#ihead', '#ml', '#br', '#xl'];
  parts.forEach((p, i) => push(`tl.to('${p}',{scale:0.3,opacity:0,duration:0.7,ease:'power3.in'},${r3(11.25 + i * 0.05)});`));
  push(`tl.to('#intro',{scale:0.9,duration:0.9,ease:'power2.in'},11.2);`);
  addSfx(11.3, 'roll.wav', 0.35);
}
// the platform chip opens into the RackNap Easy window
push(`tl.fromTo('#chip',{opacity:0,scale:0.86},{opacity:1,scale:1,duration:0.6,ease:'expo.out'},11.85);`);
push(`tl.fromTo('#chip-in',{opacity:0,y:8},{opacity:1,y:0,duration:0.4,ease:'power2.out'},12.0);`);
addSfx(11.9, 'connect.wav', 0.4);
push(`tl.to('#chip-in',{opacity:0,duration:0.22,ease:'power1.in'},12.95);`);
push(`tl.fromTo('#chip-sh',{clipPath:'inset(380.5px 424px 380.5px 424px round 60px)'},{clipPath:'inset(0px 0px 0px 0px round 14px)',duration:0.75,ease:'power3.inOut'},12.95);`);
push(`tl.set(['#win','#ghosts'],{opacity:1},13.7);`);
push(`tl.to('#chip',{opacity:0,duration:0.45,ease:'power1.inOut'},13.72);`);
push(`tl.fromTo('#ghosts',{scale:0.97},{scale:1,duration:1.2,ease:'power2.out'},13.7);`);
push(`tl.fromTo('#rail',{opacity:0,y:-22},{opacity:1,y:0,duration:0.6,ease:'power3.out'},14.0);`);
for (let i = 1; i <= 8; i++) push(`tl.fromTo('#rs${i}',{opacity:0,y:-6},{opacity:1,y:0,duration:0.3,ease:'power2.out'},${r3(14.15 + i * 0.06)});`);

// ═════════════════════════════════════════════════════════════════════════════
// 00:13.7–00:24  BUSINESS OVERVIEW
// ═════════════════════════════════════════════════════════════════════════════
page(13.7, 'overview', 0.01);
hl(17.9, 19.0, { x: 1090, y: 360, w: 467, h: 210 }, { p: 0, r: 14, label: 'Renewal outlook' });
scrollTo(19.0, 0.9, 250);
hl(19.75, 20.9, A('overview', 'attention'), { p: 10, label: 'Needs your attention' });
scrollTo(20.95, 0.8, 0);
{
  const cq = A('overview', 'createQuote');
  curShow(21.3, 1240, 520);
  curMove(21.4, 0.5, go(cq).x, go(cq).y, 'power3.out');
  page(21.95, 'overview-hover', 0.12);
  click(22.45, { ring: true });
  curHide(22.5, 0.12);
  page(22.55, 'quote-empty', 0.25);
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 1 · QUOTE
// ═════════════════════════════════════════════════════════════════════════════
heading(1, W('v04', 0).s - 0.1, 25.95);
{
  const acc = A('quote-empty', 'account');
  curShow(26.25, 700, 470);
  curMove(26.3, 0.45, acc.x + acc.w - 60, acc.y + 24);
  click(26.85);
  const opts = ['Select an option', 'Lakeshore Realty', 'Hudson Trading Co.', 'Pacific Crest IT', 'Cascade Cloud Services', 'Northstar Digital', 'Evergreen Systems', 'Atlas Consulting', 'Bluebird Studio'];
  const iy = menu(26.85, 27.65, acc, opts, 1, 0);
  curMove(27.0, 0.4, acc.x + 90, iy(1) + 3, 'power2.inOut');
  click(27.6);
  page(27.62, 'quote-account', 0.12);
  hl(27.7, 28.6, acc, { p: 5 });
  const add = A('quote-account', 'premiumAdd');
  curMove(28.15, 0.55, go(add).x, go(add).y);
  page(28.75, 'quote-account-hover', 0.1);
  click(29.35, { ring: true }); // Add Microsoft 365 Business Premium
  page(29.37, 'quote-line1', 0.14);
  hl(29.5, 30.55, A('quote-line1', 'premiumRow'), { p: 3, label: 'Microsoft 365 Business Premium', side: 'top' });
  curMove(29.6, 0.6, 1150, 650, 'power2.inOut');
  scrollTo(30.5, 0.9, 326); // bring the line items and Save into view
  const qty = A('quote-line1', 'qty');
  curMove(30.75, 0.5, qty.x + qty.w - 18, qty.y + 12);
  click(31.3, { sound: false });
  ibeam(31.3, 32.95);
  page(31.75, 'quote-line3', 0.08);
  addSfx(31.75, 'key-press.mp3', 0.45);
  page(32.1, 'quote-line30', 0.08);
  addSfx(32.1, 'key-press.mp3', 0.45);
  hl(32.25, 33.15, qty, { p: 6, label: 'Qty 30', side: 'top' });
  curMove(32.95, 0.45, 650, 880, 'power2.inOut'); // park off the row
  page(33.2, 'quote-ready', 0.12);
  hl(33.35, 34.9, A('quote-line30', 'total'), { p: 7, label: 'Quote total updates', side: 'top' });
  const save = A('quote-ready', 'save');
  curMove(34.75, 0.5, go(save).x, go(save).y);
  page(35.3, 'quote-ready-hover', 0.1);
  click(35.85, { ring: true }); // Save quote
  curHide(35.9, 0.1);
  scrollSet(36.0, 0);
  page(36.0, 'quotes-draft', 0.25);
  const st = A('quotes-draft', 'status');
  hl(36.4, 38.6, st, { p: 6, label: 'Draft', side: 'top' });
  hl(36.5, 38.6, A('quotes-draft', 'id'), { p: 5 });
  card(37.0, 40.25, 'c1', `<div class="k">Quote · Lakeshore Realty</div><div class="id">${IDS.quote}</div>
    <div class="v">$660.00<small>/ month</small></div><div class="s">30 × Microsoft 365 Business Premium · $22.00</div>
    <div class="ft"><span class="pill p-off">Draft</span><span class="mut">12 months · Monthly billing</span></div>`);
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 2 · APPROVE & SEND
// ═════════════════════════════════════════════════════════════════════════════
heading(2, W('v05', 0).s - 0.1, 42.25);
page(40.95, 'q-draft', 0.3);
{
  const act = (p) => A(p, 'action');
  let a = act('q-draft');
  curShow(42.5, a.x + 70, a.y - 90);
  curMove(42.55, 0.38, go(a).x, go(a).y);
  click(43.0, { ring: true }); // Request approval
  page(43.02, 'q-awaiting', 0.12);
  hl(43.1, 43.65, A('q-awaiting', 'status'), { p: 5 });
  a = act('q-awaiting');
  curMove(43.45, 0.3, go(a).x, go(a).y, 'power2.inOut');
  click(43.9, { ring: true }); // Approve internally
  page(43.92, 'q-approved', 0.12);
  hl(44.0, 44.5, A('q-approved', 'status'), { p: 5 });
  a = act('q-approved');
  curMove(44.05, 0.3, go(a).x, go(a).y, 'power2.inOut');
  click(44.5, { ring: true }); // Preview & send
  page(44.52, 'q-preview', 0.16);
  a = act('q-preview');
  curMove(44.65, 0.38, go(a).x, go(a).y);
  click(45.3, { ring: true }); // Send quote
  page(45.32, 'q-sent', 0.16);
  hl(45.45, 45.95, A('q-sent', 'status'), { p: 5 });
  a = act('q-sent');
  curMove(45.75, 0.42, a.x + 40, ctr(a).y + 5);
  click(46.45, { ring: true }); // Record customer acceptance
  page(46.47, 'q-accept-confirm', 0.14);
  a = act('q-accept-confirm');
  curMove(46.6, 0.38, go(a).x, go(a).y);
  click(47.3, { ring: true });
  page(47.32, 'q-accepted', 0.14);
  addSfx(47.4, 'chime.wav', 0.38);
  a = act('q-accepted');
  curMove(47.45, 0.45, a.x - 70, a.y + 70, 'power2.inOut'); // off the badge
  hl(47.5, 49.4, A('q-accepted', 'status'), { p: 6, label: 'Customer accepted', side: 'right' });
  curHide(48.6, 0.25);
  const steps = ['Draft', 'Awaiting approval', 'Approved', 'Sent', 'Accepted'];
  card(48.9, 52.25, 'c2', `<div class="k">Quote status · ${IDS.quote}</div>
    <div class="tl">${steps.map((s, i) => `<div class="tli" id="c2s${i}"><i class="ck"></i><b>${s}</b></div>`).join('')}</div>
    <div class="ft"><span class="pill p-ok">Accepted</span><span class="mut">Ready to convert</span></div>`);
  steps.forEach((_, i) => push(`tl.fromTo('#c2s${i} .ck',{scale:0.4,opacity:0.25},{scale:1,opacity:1,duration:0.25,ease:'back.out(2)'},${r3(49.45 + i * 0.16)});`));
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 3 · ORDER
// ═════════════════════════════════════════════════════════════════════════════
heading(3, W('v06', 0).s - 0.1, 53.95);
{
  let a = A('q-accepted', 'action');
  curShow(54.2, a.x + 60, a.y - 80);
  curMove(54.25, 0.4, go(a).x, go(a).y);
  click(54.8, { ring: true }); // Convert to order
  page(54.82, 'q-convert', 0.16);
  hl(55.0, 55.7, A('q-convert', 'quoteId'), { p: 5 });
  a = A('q-convert', 'action');
  curMove(54.95, 0.42, go(a).x, go(a).y);
  click(55.7, { ring: true }); // Create order
  curHide(55.75, 0.1);
  page(55.75, 'order-detail', 0.3);
  hl(56.2, 58.1, A('order-detail', 'orderId'), { p: 6, label: 'Linked order', side: 'left' });
  hl(56.9, 58.1, A('order-detail', 'commercial'), { p: 5 });
  card(57.4, 60.25, 'c3', `<div class="k">Order · created from the quote</div><div class="id">${IDS.order}</div>
    <div class="lnk"><span>${IDS.quote}</span><em></em><span>${IDS.order}</span></div>
    <div class="ft"><span class="pill p-ok">Approved</span><span class="pill p-blue">Processing</span></div>`);
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 4 · PROVISIONING
// ═════════════════════════════════════════════════════════════════════════════
heading(4, W('v07', 0).s - 0.1, 62.15);
page(60.95, 'orders-processing', 0.3);
{
  const proc = A('orders-processing', 'fulfillment');
  hl(62.55, 63.6, proc, { p: 6, label: 'Processing', side: 'top' });
  const mn = A('orders-processing', 'menu');
  curShow(62.7, mn.x - 60, mn.y + 110);
  curMove(62.75, 0.42, go(mn, 2, 3).x, go(mn, 2, 3).y);
  click(63.35);
  page(63.37, 'orders-processing-menu', 0.1);
  const rv = A('orders-processing-menu', 'review');
  curMove(63.45, 0.3, rv.x + 60, ctr(rv).y + 4, 'power2.inOut');
  click(63.9); // Review fulfillment
  page(63.92, 'fulfil-review', 0.16);
  hl(64.05, 64.75, A('fulfil-review', 'outcome'), { p: 4 });
  const ac = A('fulfil-review', 'action');
  curMove(64.1, 0.4, go(ac).x, go(ac).y);
  click(64.8, { ring: true }); // Retry provisioning (successful outcome)
  page(64.82, 'orders-provisioned', 0.2);
  addSfx(65.0, 'chime.wav', 0.34);
  curMove(64.9, 0.45, mn.x - 50, mn.y + 90, 'power2.inOut');
  hl(65.05, 66.9, A('orders-provisioned', 'fulfillment'), { p: 6, label: 'Provisioned', side: 'top' });
  curHide(66.0, 0.25);
  card(66.3, 69.25, 'c4', `<div class="k">Fulfillment · ${IDS.order}</div>
    <div class="flow"><span class="pill p-blue">Processing</span><em></em><span class="pill p-ok big">Provisioned</span></div>
    <div class="s">Microsoft 365 Business Premium · 30 seats</div>`, 'g');
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 5 · SUBSCRIPTION
// ═════════════════════════════════════════════════════════════════════════════
heading(5, W('v08', 0).s - 0.1, 71.15);
page(69.95, 'subs-active', 0.3);
{
  hl(71.6, 72.55, A('subs-active', 'licenses'), { p: 8, label: 'Licenses', side: 'top' });
  hl(72.45, 73.45, A('subs-active', 'billing'), { p: 7, label: 'Billing', side: 'top' });
  const ren = A('subs-active', 'renews');
  hl(73.7, 75.3, ren, { p: 7, label: 'Renews', side: 'top' });
  curShow(72.8, ren.x + 60, ren.y + 150);
  curMove(72.85, 0.5, ren.x + ren.w + 8, ren.y + ren.h + 14); // rests beside Renews, no click
  curHide(75.0, 0.25);
  card(74.6, 77.25, 'c5', `<div class="k">Subscription · ${IDS.subscription}</div>
    <div class="v">30<small>licenses</small></div><div class="s">Microsoft 365 Business Premium</div>
    <div class="ft"><span class="pill p-ok">Active</span><span class="mut">Monthly · renews 11/17/2027</span></div>`);
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 6 · RECONCILIATION
// ═════════════════════════════════════════════════════════════════════════════
heading(6, W('v09', 0).s - 0.1, 79.15);
page(77.95, 'recon-google', 0.3);
{
  const ven = A('recon-google', 'vendor');
  curShow(79.55, ven.x + 160, ven.y + 150);
  curMove(79.6, 0.45, ven.x + 110, ven.y + 24);
  click(80.2);
  const vendors = ['Microsoft', 'Google', 'Acronis', 'Amazon', 'Wasabi', 'Akamai', 'Oracle', 'Meta'];
  const iy = menu(80.2, 80.95, ven, vendors, 0, 1);
  curMove(80.35, 0.35, ven.x + 70, iy(0) + 3, 'power2.inOut');
  click(80.9);
  page(80.92, 'recon-ms-ready', 0.12);
  hl(81.05, 81.95, A('recon-ms-ready', 'uploaded'), { p: 5, label: 'Vendor file uploaded', side: 'bottom' });
  const run = A('recon-ms-ready', 'run');
  curMove(81.1, 0.48, go(run, 10, 6).x, go(run, 10, 6).y);
  page(81.62, 'recon-ms-ready-hover', 0.1);
  click(82.0, { ring: true }); // Run Reconciliation
  page(82.02, 'recon-result', 0.2);
  curMove(82.1, 0.6, 770, 700, 'power2.inOut'); // rest outside both columns
  const v = A('recon-result', 'vendorQty'), rq = A('recon-result', 'racknapQty');
  const pad = (b) => ({ x: b.x - 22, y: b.y - 10, w: b.w + 44, h: b.h + 20 });
  const h1 = pad(v), h2 = pad(rq);
  ovHtml += `<div class="hl" id="trav" style="left:${h1.x}px;top:${h1.y}px;width:${h1.w}px;height:${h1.h}px"></div>
    <div class="lab" id="travl1" style="left:${h1.x}px;top:${h1.y - 36}px">Vendor · 29</div>
    <div class="lab" id="travl2" style="left:${h2.x}px;top:${h2.y - 36}px">RackNap · 30</div>`;
  push(`tl.fromTo('#trav',{opacity:0,scale:1.15},{opacity:1,scale:1,duration:0.28,ease:'power3.out'},82.55);`);
  push(`tl.fromTo('#travl1',{opacity:0},{opacity:1,duration:0.2},82.62);`);
  addSfx(82.6, 'pop.mp3', 0.3);
  push(`tl.to('#trav',{x:${h2.x - h1.x},duration:0.5,ease:'power3.inOut'},84.25);`);
  push(`tl.fromTo('#travl2',{opacity:0},{opacity:1,duration:0.2},84.6);`);
  addSfx(84.3, 'pop.mp3', 0.3);
  push(`tl.to(['#trav','#travl1','#travl2'],{opacity:0,duration:0.25},85.45);`);
  hl(85.55, 87.3, A('recon-result', 'result'), { p: 9, label: 'Field mismatch', side: 'top' });
  curHide(86.4, 0.3);
  card(87.15, 92.25, 'c6', `<div class="k">Vendor reconciliation · ${IDS.subscription}</div>
    <div class="cmp"><div><span>Vendor</span><b>29</b></div><em>≠</em><div class="rn"><span>RackNap</span><b>30</b></div></div>
    <div class="ft"><span class="pill p-amber">Field mismatch</span><span class="mut">Flagged before the next bill</span></div>`);
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 7 · INVOICE
// ═════════════════════════════════════════════════════════════════════════════
heading(7, W('v10', 0).s - 0.1, 94.15);
page(92.95, 'invoices-unpaid', 0.3);
{
  const id = A('invoices-unpaid', 'id');
  curShow(94.35, id.x + 140, id.y + 120);
  curMove(94.4, 0.5, go(id).x, go(id).y);
  hl(94.75, 95.3, A('invoices-unpaid', 'row'), { p: 2, r: 8 });
  click(95.3);
  curHide(95.32, 0.1);
  page(95.35, 'invoice-detail', 0.3);
  hl(95.9, 97.2, A('invoice-detail', 'number'), { p: 6, label: 'Invoice number', side: 'left' });
  hl(96.6, 97.9, A('invoice-detail', 'status'), { p: 6, label: 'Unpaid', side: 'left' });
  hl(97.4, 98.9, A('invoice-detail', 'due'), { p: 7, label: 'Due date', side: 'top' });
  card(98.2, 100.25, 'c7', `<div class="k">Invoice · Lakeshore Realty</div><div class="id">${IDS.invoice}</div>
    <div class="v">$660.00</div><div class="ft"><span class="pill p-amber">Unpaid</span><span class="mut">Due 12/17/2026</span></div>`);
}

// ═════════════════════════════════════════════════════════════════════════════
// STEP 8 · PAYMENT
// ═════════════════════════════════════════════════════════════════════════════
heading(8, W('v11', 0).s - 0.1, 101.75);
page(100.95, 'invoices-unpaid', 0.3);
{
  const mn = A('invoices-unpaid', 'menu');
  curShow(101.85, mn.x - 60, mn.y + 110);
  curMove(101.9, 0.4, go(mn, 2, 3).x, go(mn, 2, 3).y);
  click(102.4);
  page(102.42, 'invoices-menu', 0.1);
  const rv = A('invoices-menu', 'review');
  curMove(102.5, 0.3, rv.x + 60, ctr(rv).y + 4, 'power2.inOut');
  click(102.9); // Review payment
  page(102.92, 'pay-review', 0.16);
  hl(103.0, 103.6, A('pay-review', 'amount'), { p: 4 });
  const ac = A('pay-review', 'action');
  curMove(103.05, 0.35, go(ac).x, go(ac).y);
  click(103.55, { ring: true }); // Record payment
  page(103.57, 'invoices-paid', 0.16);
  addSfx(103.7, 'chime.wav', 0.4);
  const paid = A('invoices-paid', 'status');
  curMove(103.65, 0.4, paid.x - 50, paid.y + paid.h + 30, 'power2.out');
  hl(103.8, 105.0, paid, { p: 6, label: 'Paid', side: 'top' });
  curHide(104.75, 0.2);
  page(105.05, 'cust-invoices', 0.3);
  hl(105.4, 106.0, A('cust-invoices', 'paid'), { p: 5 });
  const tab = A('cust-invoices', 'receiptsTab');
  curShow(105.35, tab.x + 260, tab.y + 140);
  curMove(105.4, 0.45, tab.x + 92, ctr(tab).y + 4);
  click(106.0);
  page(106.02, 'cust-receipts', 0.16);
  curMove(106.1, 0.5, tab.x + 160, tab.y + 170, 'power2.inOut');
  hl(106.2, 108.3, A('cust-receipts', 'row'), { p: 3, r: 7, label: 'Receipt', side: 'top' });
  curHide(107.4, 0.3);
}
// all eight steps done
push(`tl.to('#rs8 .f',{opacity:0,duration:0.3},108.0);tl.to('#rs8 .dn',{opacity:1,duration:0.3},108.0);`);
push(`tl.to('#track i',{scaleX:1,duration:0.6,ease:'power2.inOut'},108.0);`);

// ═════════════════════════════════════════════════════════════════════════════
// 01:48.5–02:00  RECAP, THEN THE QUOTE-TO-CASH LINE
// ═════════════════════════════════════════════════════════════════════════════
push(`tl.to('#win',{opacity:0,scale:0.9,y:30,duration:0.6,ease:'power2.in'},108.6);`);
push(`tl.to('#ghosts',{opacity:0,duration:0.5,ease:'power1.in'},108.6);`);
const RECAP = [
  ['Quote', IDS.quote, 'Lakeshore Realty · 30 seats', 'Converted', 'p-ok'],
  ['Order', IDS.order, 'Microsoft 365 Business Premium', 'Provisioned', 'p-ok'],
  ['Subscription', IDS.subscription, '30 licenses · renews 11/17/2027', 'Active', 'p-ok'],
  ['Invoice', IDS.invoice, '$660.00 · receipt issued', 'Paid', 'p-ok'],
];
let recapHtml = '';
RECAP.forEach(([k, id, s, st, cls], i) => {
  recapHtml += `<div class="rc" id="rc${i}" style="left:${150 + i * 420}px"><div class="k">${k}</div><b>${id}</b><small>${s}</small><span class="pill ${cls}" id="rcp${i}">${st}</span><i class="node" id="rcn${i}"></i></div>`;
  push(`tl.fromTo('#rc${i}',{opacity:0,y:40,rotationX:14},{opacity:1,y:0,rotationX:0,duration:0.7,ease:'expo.out'},${r3(109.2 + i * 0.14)});`);
  push(`tl.fromTo('#rcp${i}',{opacity:0,scale:0.8},{opacity:1,scale:1,duration:0.25,ease:'back.out(2)'},${r3(110.5 + i * 0.42)});`);
  push(`tl.fromTo('#rcn${i}',{scale:0},{scale:1,duration:0.25,ease:'back.out(2)'},${r3(110.45 + i * 0.42)});`);
});
push(`tl.fromTo('#rline',{scaleX:0},{scaleX:1,duration:1.6,ease:'power1.inOut'},110.35);`);
const RW = ['One', 'deal.', 'Every', 'step.', 'One', 'platform.'];
RW.forEach((_, i) => push(`tl.fromTo('#rw${i}',{opacity:0,y:12},{opacity:1,y:0,duration:0.22,ease:'power2.out'},${r3(W('v12', i).s - 0.04)});`));
push(`tl.to(['#recap','#rhead','#rail'],{opacity:0,scale:0.97,duration:0.5,ease:'power2.in'},113.35);`);
// end card: logo, then "Quote to cash. Made easy." with the orange line under it, held to the last frame
push(`tl.fromTo('#endglow',{opacity:0},{opacity:1,duration:1.2,ease:'power1.out'},113.9);`);
push(`tl.fromTo('#endcard',{opacity:0,scale:0.96},{opacity:1,scale:1,duration:0.8,ease:'expo.out'},114.1);`);
push(`tl.fromTo('#sweep',{x:0},{x:1000,duration:1.1,ease:'power2.inOut'},114.7);`);
const EW = ['Quote', 'to', 'cash.', 'Made', 'easy.'];
EW.forEach((_, i) => push(`tl.fromTo('#ew${i}',{opacity:0,y:14},{opacity:1,y:0,duration:0.25,ease:'power2.out'},${r3(W('v13', i + 2).s - 0.05)});`));
push(`tl.fromTo('#eline',{scaleX:0},{scaleX:1,duration:0.7,ease:'power3.inOut'},116.95);`);
addSfx(117.15, 'sonic-logo.wav', 0.6);

// ═════════════════════════════════════════════════════════════════════════════
// CAPTIONS (the read, grouped into short phrases; step titles are on screen, so they're skipped)
// ═════════════════════════════════════════════════════════════════════════════
const SKIP = { v01: [27, 99], v04: [0, 4], v05: [0, 5], v06: [0, 4], v07: [0, 3], v08: [0, 4], v09: [0, 3], v10: [0, 4], v11: [0, 3] };
const NOCAP = new Set(['v12', 'v13']);
let capHtml = '';
let ci = 0;
const caps = [];
for (const v of VO) {
  if (NOCAP.has(v.id)) continue;
  let words = v.words.map((w) => ({ ...w }));
  // spell the product name the brand way
  for (let i = 0; i < words.length; i++) {
    if (/^rac$/i.test(words[i].t) && words[i + 1] && /^nap/i.test(words[i + 1].t)) {
      words[i].t = 'RackNap' + words[i + 1].t.replace(/^nap/i, '');
      words[i].e = words[i + 1].e;
      words.splice(i + 1, 1);
    }
    words[i].t = words[i].t.replace(/^racknap/i, 'RackNap');
    if (i > 0 && words[i - 1].t === 'RackNap' && /^easy/i.test(words[i].t)) words[i].t = 'E' + words[i].t.slice(1);
  }
  const sk = SKIP[v.id];
  words = words.filter((_, i) => !sk || i < sk[0] || i >= sk[1]);
  // phrases: break after punctuation, or at 7 words
  let ph = [];
  const flush = () => {
    if (!ph.length) return;
    const t0 = ph[0].s, t1 = ph[ph.length - 1].e;
    const id = `cap${ci++}`;
    capHtml += `<div class="cap" id="${id}">${ph.map((w) => w.t).join(' ')}</div>`;
    caps.push({ id, t0, t1 });
    ph = [];
  };
  words.forEach((w) => {
    ph.push(w);
    if (/[.,?!]$/.test(w.t) && ph.length >= 3) flush();
    else if (ph.length >= 7) flush();
  });
  flush();
}
// each caption leaves before the next one arrives: never two on screen
caps.forEach((c, i) => {
  const next = caps[i + 1];
  const show = r3(c.t0 - 0.06);
  let hide = r3(c.t1 + 0.18);
  if (next) hide = Math.min(hide, r3(next.t0 - 0.06 - 0.12));
  push(`tl.fromTo('#${c.id}',{opacity:0},{opacity:1,duration:0.12,ease:'none'},${show});`);
  push(`tl.to('#${c.id}',{opacity:0,duration:0.12,ease:'none'},${hide});`);
});

// ═════════════════════════════════════════════════════════════════════════════
// AUDIO
// ═════════════════════════════════════════════════════════════════════════════
const dur = (f) => Number(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${ROOT}${f}"`).toString());
let audio = `<audio id="music" class="clip" src="assets/music/music.wav" data-start="0" data-duration="${DUR}" data-track-index="10" data-volume="1"></audio>\n`;
for (const v of VO) audio += `<audio id="vo-${v.id}" class="clip" src="assets/voice/${v.id}.wav" data-start="${v.start}" data-duration="${r3(dur(`assets/voice/${v.id}.wav`))}" data-track-index="11" data-volume="1"></audio>\n`;
const lanes = {};
sfx.sort((a, b) => a.t - b.t).forEach((s, i) => {
  const d = r3(dur(`assets/sfx/${s.file}`));
  let lane = 20;
  while ((lanes[lane] || -1) > s.t - 0.01) lane++;
  lanes[lane] = s.t + d;
  audio += `<audio id="sfx${i}" class="clip" src="assets/sfx/${s.file}" data-start="${s.t}" data-duration="${d}" data-track-index="${lane}" data-volume="${s.vol}"></audio>\n`;
});

// ═════════════════════════════════════════════════════════════════════════════
// MARKUP
// ═════════════════════════════════════════════════════════════════════════════
const ARROW = `<svg width="17" height="25" viewBox="0 0 17 25"><path d="M1 1 L1 19.6 L5.7 15.5 L8.8 22.7 L12 21.3 L8.95 14.35 L15 14.35 Z"/></svg>`;
const IBEAM = `<svg width="11" height="24" viewBox="0 0 11 24"><path d="M2 1.5 C4 1.5 5.5 2 5.5 4 L5.5 20 C5.5 22 4 22.5 2 22.5 M9 1.5 C7 1.5 5.5 2 5.5 4 M9 22.5 C7 22.5 5.5 22 5.5 20 M3.5 12 L7.5 12"/></svg>`;
const plates = Object.entries(P)
  .map(([n, p]) => `<img class="pl" id="${pid(n)}" src="${p.file}" alt="" style="height:${p.h}px">`)
  .join('\n          ');
const urlHtml = urls.map((u, i) => `<span class="ly" id="url${i}"><svg viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg><em>RackNap Easy</em><i>/</i><b>${u}</b></span>`).join('');
const railHtml = STEPS.map(([lbl], i) => `<div class="rs" id="rs${i + 1}" style="left:${18 + i * 182}px"><div class="n"><i class="f"></i><i class="dn"><svg viewBox="0 0 16 16"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg></i><em>${i + 1}</em></div><b>${lbl}</b></div>`).join('');

const CSS = `
@font-face{font-family:"Montserrat";src:url("assets/fonts/Montserrat-Variable.ttf") format("truetype");font-weight:100 900;font-display:block}
@font-face{font-family:"Inter";src:url("assets/fonts/Inter-Regular.otf");font-weight:400;font-display:block}
@font-face{font-family:"Inter";src:url("assets/fonts/Inter-Medium.otf");font-weight:500;font-display:block}
@font-face{font-family:"Inter";src:url("assets/fonts/Inter-SemiBold.otf");font-weight:550 650;font-display:block}
@font-face{font-family:"Inter";src:url("assets/fonts/Inter-Bold.otf");font-weight:700 800;font-display:block}
@font-face{font-family:"Archivo";src:url("assets/fonts/Archivo-500.ttf") format("truetype");font-weight:500;font-display:block}
@font-face{font-family:"Archivo";src:url("assets/fonts/Archivo-600.ttf") format("truetype");font-weight:600;font-display:block}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1920px;height:1080px;overflow:hidden;background:#211E1E}
#root{position:relative;width:1920px;height:1080px;overflow:hidden;background:#141111;font-family:"Montserrat",sans-serif}
/* stage: charcoal + orange, as in the self-service film */
#bg{position:absolute;inset:0;overflow:hidden;background:#141111}
#bg .base{position:absolute;inset:0;background:radial-gradient(90% 70% at 72% 28%,#3a2a24 0%,rgba(58,42,36,0) 60%),radial-gradient(80% 80% at 18% 92%,#2a1c17 0%,rgba(42,28,23,0) 62%),linear-gradient(155deg,#262020 0%,#1b1717 46%,#0f0d0d 100%)}
.amb{position:absolute;border-radius:50%}
#amb1{width:1000px;height:780px;left:960px;top:80px;background:radial-gradient(closest-side,rgba(240,96,35,.24),rgba(240,96,35,.07) 55%,rgba(240,96,35,0))}
#amb2{width:820px;height:680px;left:-220px;top:520px;background:radial-gradient(closest-side,rgba(214,74,20,.18),rgba(214,74,20,0))}
.beam{position:absolute;width:520px;height:2600px;top:-760px;left:1180px;transform:rotate(24deg);background:linear-gradient(90deg,rgba(255,180,140,0) 0%,rgba(255,180,140,.04) 45%,rgba(255,200,170,.07) 50%,rgba(255,180,140,.04) 55%,rgba(255,180,140,0) 100%)}
#grid{position:absolute;left:-240px;top:-160px;width:2400px;height:1400px;opacity:.16;background-image:radial-gradient(rgba(255,255,255,.55) 1px,transparent 1.3px);background-size:42px 42px;-webkit-mask-image:radial-gradient(closest-side,#000 30%,transparent 100%);mask-image:radial-gradient(closest-side,#000 30%,transparent 100%)}
#grain{position:absolute;inset:0;background:url("assets/brand/grain.png") 0 0/256px 256px repeat;opacity:.045;mix-blend-mode:overlay}
#vignette{position:absolute;inset:0;background:radial-gradient(140% 110% at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)}
${INTRO_CSS}
.icur{position:absolute;left:0;top:0;opacity:0;z-index:50}
.cur svg path{fill:#fff;stroke:#211E1E;stroke-width:1.4;stroke-linejoin:round}
.cur svg{display:block;overflow:visible;filter:drop-shadow(0 2px 3px rgba(10,8,8,.35))}
.cpress{transform-origin:1px 1px}
/* typography */
.eyebrow{font:600 18px/1 "Montserrat",sans-serif;letter-spacing:.26em;color:#F06023;text-transform:uppercase;display:flex;align-items:center;gap:14px}
.eyebrow.c{justify-content:center}
.eyebrow::before,.eyebrow.c::after{content:"";width:34px;height:2px;background:#F06023;display:block}
.eyebrow i{font-style:normal;opacity:.6}
.h1{font:700 80px/1.08 "Montserrat",sans-serif;color:#fff;letter-spacing:-.025em}
.mask{position:relative;display:inline-block;padding:4px 26px 12px}
.mask .blk{position:absolute;inset:0;border-radius:14px;background:linear-gradient(120deg,#ff7a3d,#F06023 60%,#e2551a);transform-origin:0 50%;box-shadow:0 18px 50px rgba(240,96,35,.35);transform:scaleX(0)}
.mask .txt{position:relative;display:inline-block;color:#fff;clip-path:inset(0 100% 0 0)}
/* platform chip → window */
#chip{position:absolute;left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px;opacity:0;filter:drop-shadow(0 30px 40px rgba(0,0,0,.4));z-index:6}
#chip-sh{position:absolute;inset:0;background:#fff;clip-path:inset(380.5px 424px 380.5px 424px round 60px)}
#chip-in{position:absolute;left:${WW / 2 - 300}px;top:${WH / 2 - 44}px;width:600px;height:88px;display:flex;align-items:center;gap:22px;padding:0 34px;opacity:0}
#chip-in img{height:54px;width:auto;display:block}
#chip-in span{width:1px;height:40px;background:#e3e7ec}
#chip-in b{font:700 21px/1.2 "Montserrat",sans-serif;color:#211E1E;letter-spacing:-.01em}
#chip-in b small{display:block;font:600 14px/1.3 Inter,sans-serif;color:#9b370d;letter-spacing:.02em}
/* window */
#stage{position:absolute;inset:0;perspective:2400px;perspective-origin:960px 520px}
#ghosts{position:absolute;left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px;opacity:0;transform-origin:50% 50%}
#ghosts i{position:absolute;inset:0;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11)}
#ghosts i:nth-child(1){transform:translate(46px,-30px) scale(.965)}
#ghosts i:nth-child(2){transform:translate(88px,-56px) scale(.93);opacity:.6}
#win{position:absolute;left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px;opacity:0;transform-origin:50% 50%}
#wz{position:absolute;inset:0;transform-origin:50% 50%}
#wshadow{position:absolute;left:-60px;top:-24px;width:${WW + 120}px;height:${WH + 90}px;background:radial-gradient(50% 50% at 50% 54%,rgba(0,0,0,.55) 0%,rgba(0,0,0,.35) 62%,rgba(0,0,0,0) 100%)}
#wglow{position:absolute;left:-60px;top:-50px;width:${WW + 120}px;height:${WH + 60}px;border-radius:70px;background:radial-gradient(60% 60% at 72% 28%,rgba(240,96,35,.2),rgba(240,96,35,0) 70%)}
#wframe{position:absolute;inset:0;border-radius:14px;overflow:hidden;background:#f6f7f9;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
#chrome{position:absolute;left:0;top:0;width:${WW}px;height:${CH}px;background:#eef1f5;border-bottom:1px solid #dfe4ea;display:flex;align-items:center;gap:14px;padding:0 16px;font-family:Inter,sans-serif}
#chrome .d{display:flex;gap:7px}#chrome .d i{width:11px;height:11px;border-radius:50%;background:#d1d7df;display:block}
#chrome .nav{display:flex;gap:12px;color:#5f6b7c;font-size:14px}
.url{position:relative;flex:1;height:30px;border-radius:8px;background:#fff;border:1px solid #e1e6ec}
.url .ly{position:absolute;left:12px;top:0;height:28px;display:flex;align-items:center;gap:8px;font-size:13.5px;color:#4a5566;white-space:nowrap;opacity:0}
.url .ly svg{width:13px;height:13px;fill:none;stroke:#137a55;stroke-width:1.6}
.url .ly em{font-style:normal;font-weight:650;color:#9b370d}
.url .ly i{font-style:normal;color:#b5bcc7}
.url .ly b{color:#202b3b;font-weight:550;white-space:pre}
#content{position:absolute;left:0;top:${CH}px;width:${WW}px;height:${WH - CH}px;overflow:hidden;background:#fff}
#pagez{position:absolute;left:0;top:0;width:1600px;height:900px;transform:scale(${S});transform-origin:0 0}
.pl{position:absolute;left:0;top:0;width:1600px;opacity:0}
#ov{position:absolute;left:0;top:0;width:1600px;height:1300px;z-index:900}
#wdim{position:absolute;inset:0;border-radius:14px;background:#120f0f;opacity:0;z-index:950;pointer-events:none}
.hl{position:absolute;border:2.5px solid #F06023;box-shadow:0 0 0 4px rgba(240,96,35,.16),0 0 18px rgba(240,96,35,.35);opacity:0}
.lab{position:absolute;white-space:nowrap;font:600 14px/1 "Archivo",sans-serif;letter-spacing:.02em;color:#F7F2EA;background:#211E1E;padding:8px 11px 8px 22px;border-radius:7px;opacity:0;box-shadow:0 6px 14px rgba(20,18,18,.28)}
.lab::before{content:"";position:absolute;left:9px;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:#F06023}
.menu{position:absolute;background:#fff;border:1px solid #cfd4dc;border-radius:8px;box-shadow:0 14px 30px rgba(20,37,59,.18);font:400 14px/1 Inter,sans-serif;color:#202b3b;padding:5px 0;opacity:0;transform-origin:50% 0}
.menu div{padding:0 12px;height:26px;display:flex;align-items:center}
.menu .on{background:#fff0ea;color:#9b370d;font-weight:600}
#cur{position:absolute;left:0;top:0;opacity:0;z-index:960}
#cur svg{transform:scale(1.075);transform-origin:1px 1px}
#cibeam{position:absolute;left:-5px;top:-12px;opacity:0}
#cibeam svg path{fill:none;stroke:#211E1E;stroke-width:1.6}
#ring{position:absolute;left:-20px;top:-20px;width:40px;height:40px;border-radius:50%;border:2px solid #F06023;opacity:0}
/* headings over the dimmed window */
.head{position:absolute;left:0;top:380px;width:1920px;text-align:center;opacity:0;z-index:40}
.head .h1{margin-top:26px;font-size:92px}
.hsub{font:500 26px/1.4 Inter,sans-serif;color:rgba(255,255,255,.82);margin-top:26px}
/* progress rail */
#rail{position:absolute;left:${WX}px;top:26px;width:${WW}px;height:72px;border-radius:18px;background:linear-gradient(160deg,rgba(52,45,44,.92),rgba(28,24,24,.94));border:1px solid rgba(255,255,255,.08);box-shadow:0 18px 44px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.06);opacity:0;z-index:30}
#track{position:absolute;left:18px;right:18px;bottom:7px;height:3px;border-radius:2px;background:rgba(255,255,255,.12)}
#track i{position:absolute;inset:0;border-radius:2px;background:linear-gradient(90deg,#ff8a52,#F06023);transform-origin:0 50%;transform:scaleX(0)}
.rs{position:absolute;top:0;width:182px;height:64px;display:flex;align-items:center;gap:11px;--o:0}
.rs .n{position:relative;width:30px;height:30px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;font:700 13px/1 "Montserrat",sans-serif;color:rgba(255,255,255,.75);border:2px solid rgba(255,255,255,.16);background:#2a2423}
.rs .n .f{position:absolute;inset:-2px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8a52,#F06023 60%,#c9480f);box-shadow:0 8px 20px rgba(240,96,35,.45);opacity:0}
.rs .n .dn{position:absolute;inset:-2px;border-radius:50%;background:#2a2423;border:2px solid #F06023;opacity:0;display:grid;place-items:center}
.rs .n .dn svg{width:15px;height:15px;fill:none;stroke:#ff8a52;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.rs .n em{position:relative;font-style:normal;color:#fff}
.rs b{font:650 15px/1.1 "Montserrat",sans-serif;color:rgba(255,255,255,calc(.5 + .5 * var(--o)));white-space:nowrap}
/* floating cards */
#cards{position:absolute;inset:0;perspective:2000px;perspective-origin:1500px 540px;z-index:35}
.fc{position:absolute;left:1336px;top:300px;width:520px;border-radius:22px;background:#fff;box-shadow:0 34px 80px rgba(0,0,0,.45),0 8px 20px rgba(0,0,0,.22);font-family:Inter,sans-serif;color:#202b3b;padding:30px 32px 28px;opacity:0;overflow:hidden}
.fc::before{content:"";position:absolute;left:0;top:0;right:0;height:6px;background:#F06023}
.fc.g::before{background:#137a55}
.fc .k{font-size:14px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#6b7585}
.fc .id{font:700 30px/1.15 Inter,sans-serif;margin-top:12px;letter-spacing:-.01em}
.fc .v{font-size:60px;font-weight:780;letter-spacing:-.03em;margin-top:14px;line-height:1;font-variant-numeric:tabular-nums}
.fc .v small{font-size:20px;color:#5f6b7c;font-weight:600;letter-spacing:0;margin-left:10px}
.fc .s{font-size:18px;color:#4f5a6a;margin-top:12px}
.fc .ft{display:flex;align-items:center;gap:14px;margin-top:22px;padding-top:20px;border-top:1px solid #edf0f3}
.fc .mut{font-size:16px;color:#5f6b7c;font-weight:550}
.pill{display:inline-flex;align-items:center;height:32px;border-radius:16px;padding:0 14px;font-size:15px;font-weight:650;white-space:nowrap}
.p-ok{background:#e4f4ec;color:#137a55}.p-off{background:#f1f2f5;color:#4f5866}.p-amber{background:#fff1d6;color:#8a5200}.p-blue{background:#e5effd;color:#1d4ed8}
.pill.big{height:40px;font-size:19px;padding:0 18px}
.fc .tl{margin-top:16px}
.fc .tli{display:flex;align-items:center;gap:14px;height:40px;font-size:19px}
.fc .tli b{font-weight:600}
.fc .ck{width:24px;height:24px;border-radius:50%;background:#137a55;position:relative;flex-shrink:0}
.fc .ck::after{content:"";position:absolute;left:8px;top:4px;width:6px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}
.fc .lnk{display:flex;align-items:center;gap:12px;margin-top:18px;font:600 16px/1 Inter,sans-serif;color:#4f5a6a}
.fc .lnk em,.fc .flow em{flex:1;height:3px;border-radius:2px;background:linear-gradient(90deg,#F06023,#ff9a6a);position:relative}
.fc .lnk em::after,.fc .flow em::after{content:"";position:absolute;right:-2px;top:-5px;border-left:9px solid #ff9a6a;border-top:6.5px solid transparent;border-bottom:6.5px solid transparent}
.fc .flow{display:flex;align-items:center;gap:14px;margin-top:22px}
.fc .cmp{display:flex;align-items:center;gap:18px;margin-top:18px}
.fc .cmp div{flex:1;border:1px solid #e3e7ec;border-radius:14px;padding:14px 18px}
.fc .cmp div.rn{border-color:#F06023;background:#fff6f1}
.fc .cmp span{display:block;font-size:14px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b7585}
.fc .cmp b{display:block;font-size:56px;font-weight:780;line-height:1;margin-top:8px}
.fc .cmp em{font-style:normal;font-size:40px;color:#b4232c;font-weight:700}
/* captions */
.cap{position:absolute;left:160px;right:160px;top:1022px;text-align:center;font:500 25px/1.3 Inter,sans-serif;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6);opacity:0;z-index:45}
/* recap */
#recap{position:absolute;inset:0;perspective:2000px;transform-origin:960px 600px}
#rline{position:absolute;left:150px;top:640px;width:1620px;height:6px;border-radius:3px;background:linear-gradient(90deg,#ff8a52,#F06023);box-shadow:0 0 20px rgba(240,96,35,.55);transform-origin:0 50%;transform:scaleX(0)}
.rc{position:absolute;top:470px;width:380px;height:240px;border-radius:20px;background:#fff;box-shadow:0 30px 70px rgba(0,0,0,.45);padding:26px 28px;font-family:Inter,sans-serif;color:#202b3b;opacity:0}
.rc .k{font-size:13.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#F06023}
.rc b{display:block;font:700 26px/1.2 Inter,sans-serif;margin-top:12px;letter-spacing:-.01em}
.rc small{display:block;font-size:16px;color:#5f6b7c;margin-top:8px}
.rc .pill{position:absolute;left:28px;bottom:26px}
.rc .node{position:absolute;right:-16px;top:157px;width:22px;height:22px;border-radius:50%;background:#F06023;border:4px solid #fff;box-shadow:0 0 0 3px rgba(240,96,35,.35)}
#rhead{position:absolute;left:0;top:300px;width:1920px;text-align:center}
#rhead .h1{font-size:68px}
#rhead .w{display:inline-block;opacity:0}
/* end card */
#endglow{position:absolute;left:560px;top:247px;width:800px;height:460px;border-radius:50%;background:radial-gradient(closest-side,rgba(240,96,35,.28),rgba(240,96,35,0));opacity:0}
#endcard{position:absolute;left:660px;top:300px;width:600px;height:229px;opacity:0;transform-origin:50% 50%}
#endcard img{position:absolute;inset:0;width:100%;height:100%}
#endcard .gleam{position:absolute;inset:0;overflow:hidden;-webkit-mask:url("assets/brand/racknap-easy-logo-white.png") 0 0/100% 100% no-repeat;mask:url("assets/brand/racknap-easy-logo-white.png") 0 0/100% 100% no-repeat}
#sweep{position:absolute;top:-80px;left:-260px;width:160px;height:400px;transform:rotate(18deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,236,220,.95) 50%,rgba(255,255,255,0))}
#endline{position:absolute;left:0;top:612px;width:1920px;text-align:center;font:700 62px/1 "Montserrat",sans-serif;color:#fff;letter-spacing:-.02em}
#endline .w{display:inline-block;opacity:0}
#eline{position:absolute;left:660px;top:702px;width:600px;height:7px;border-radius:4px;background:linear-gradient(90deg,#ff8a52,#F06023);box-shadow:0 0 22px rgba(240,96,35,.55);transform-origin:50% 50%;transform:scaleX(0)}
`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1920, height=1080">
<title>RackNap Easy · Quote to Cash</title>
<script src="assets/vendor/gsap.min.js"></script>
<style>${CSS}</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1920" data-height="1080" data-fps="30">
  <div id="bg"><div class="base"></div><div class="amb" id="amb1"></div><div class="amb" id="amb2"></div><div class="beam"></div><div id="grid"></div><div id="grain"></div><div id="vignette"></div></div>
  ${intro.html}
  <div id="stage">
    <div id="ghosts"><i></i><i></i></div>
    <div id="win">
      <div id="wz">
        <div id="wshadow"></div><div id="wglow"></div>
        <div id="wframe">
          <div id="chrome"><div class="d"><i></i><i></i><i></i></div><div class="nav"><span>&#8592;</span><span>&#8594;</span><span>&#8635;</span></div><div class="url">${urlHtml}</div></div>
          <div id="content"><div id="pagez">
          ${plates}
            <div id="ov">${ovHtml}
              <div id="cur"><div class="cpress" id="cpress"><div id="carrow" class="cur">${ARROW}</div><div id="cibeam">${IBEAM}</div></div><div id="ring"></div></div>
            </div>
          </div></div>
          <div id="wdim"></div>
        </div>
      </div>
    </div>
  </div>
  <div id="chip"><div id="chip-sh"></div><div id="chip-in"><img src="assets/brand/racknap-easy-logo.png" alt="RackNap Easy"><span></span><b>One platform<small>QUOTE TO CASH</small></b></div></div>
  <div id="cards">${cardsHtml}</div>
  ${headHtml}
  <div id="rail"><div id="track"><i></i></div>${railHtml}</div>
  <div id="recap"><div id="rline"></div>${recapHtml}</div>
  <div id="rhead"><div class="h1">${RW.map((w, i) => `<span class="w" id="rw${i}">${w}</span>`).join(' ')}</div></div>
  <div id="endglow"></div>
  <div id="endcard"><img src="assets/brand/racknap-easy-logo-white.png" alt="RackNap Easy"><div class="gleam"><div id="sweep"></div></div></div>
  <div id="endline">${EW.map((w, i) => `<span class="w" id="ew${i}">${w}</span>`).join(' ')}</div>
  <div id="eline"></div>
  ${capHtml}
  ${audio}
</div>
<script>
(function () {
  const tl = gsap.timeline({ paused: true });
  ${js.join('\n  ')}
  tl.set({}, {}, ${DUR});
  window.__timelines = window.__timelines || {};
  window.__timelines["main"] = tl;
})();
</script>
</body>
</html>
`;
fs.writeFileSync(ROOT + 'index.html', html);
console.log(`index.html: ${js.length} timeline calls, ${sfx.length} sfx, ${ci} captions`);
