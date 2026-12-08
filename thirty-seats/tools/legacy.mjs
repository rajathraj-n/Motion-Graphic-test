// 00:00–00:12.30 · the legacy act: spreadsheet, vendor portals, inbox, then the freeze on the active cell.
import { ProductShot, ARROW, FONT_FACES, CHAR, ORANGE, r3 } from './lib.mjs';

// desk coordinates (1920 × 1080 at zoom 1)
const W1 = { x: 110, y: 90, w: 1080, h: 600 }; // spreadsheet
const W2 = { x: 720, y: 250, w: 1100, h: 640 }; // browser with vendor portals
const W3 = { x: 300, y: 470, w: 1020, h: 560 }; // inbox
const COLS = [['A', 200], ['B', 240], ['C', 90], ['D', 100], ['E', 110], ['F', 300]];
const GRID_TOP = 126, HDR = 22, ROWH = 24, ROWHDR = 40;
const colX = (c) => ROWHDR + COLS.slice(0, c).reduce((a, [, w]) => a + w, 0);
const cellDesk = (c, r) => ({ x: W1.x + colX(c), y: W1.y + GRID_TOP + HDR + (r - 1) * ROWH, w: COLS[c][1], h: ROWH });
export const CELL = cellDesk(2, 5); // C5 = 30

const rows = [
  ['LAKESHORE REALTY — SEAT QUOTE', '', '', '', '', ''],
  ['Prepared 11/17 · v7?', 'see v6 for pricing??', '', '', '', ''],
  ['Item', 'Plan', 'Seats', 'Unit $', 'Total $', 'Notes'],
  ['Existing', 'M365 Business Premium', '20', '22.00', '440.00', 'renews 11/28'],
  ['Add-on', 'M365 Business Premium', '30', '22.00', '660.00', 'per email thread'],
  ['Add-on (alt)', 'M365 Business Standard', '30', '12.50', '375.00', 'OLD? check v6'],
  ['', '', '', '', '', ''],
  ['', '', '', 'Subtotal', '#REF!', 'link broken'],
  ['Discount?', '', '', '', '??', 'ask vendor'],
  ['', '', '', '', '', ''],
  ['', '', '', '', '', ''],
  ['', '', '', '', '', ''],
  ['', '', '', '', '', ''],
  ['', '', '', '', '', ''],
  ['', '', '', '', '', ''],
  ['', '', '', '', '', ''],
  ['', '', '', '', '', ''],
];

function sheet() {
  const head = COLS.map(([c, w]) => `<div class="ch" style="width:${w}px">${c}</div>`).join('');
  const body = rows
    .map((r, i) => {
      const cells = r
        .map((v, c) => {
          const warn = /\?|#REF|OLD|broken/.test(v) ? ' warn' : '';
          const bold = i === 0 || i === 2 ? ' b' : '';
          const num = c >= 2 && c <= 4 && i > 2 ? ' num' : '';
          return `<div class="cell${warn}${bold}${num}" style="width:${COLS[c][1]}px">${v}</div>`;
        })
        .join('');
      return `<div class="row"><div class="rh">${i + 1}</div>${cells}</div>`;
    })
    .join('');
  const tabs = [['Quote_v5', 96], ['Quote_v6', 96], ['Quote_v7', 96, 'on'], ['Quote_v7_FINAL', 130, 'wrong'], ['Quote_v7_FINAL (2)', 150]]
    .map(([t, w, c]) => `<div class="stab ${c || ''}" style="width:${w}px">${t}</div>`)
    .join('');
  return `<div class="win w1" id="s1-w1" style="left:${W1.x}px;top:${W1.y}px;width:${W1.w}px;height:${W1.h}px">
    <div class="tbar"><span>Quote_v7.xlsx — Read-Only</span><i></i><i></i><i></i></div>
    <div class="ribbon"><b></b><b></b><b></b><b class="w"></b><b></b><b></b><b class="w"></b><b></b></div>
    <div class="warnbar">⚠ This file was changed by another user. Compare versions?</div>
    <div class="fbar"><span class="nm" id="s1-nm">C5</span><span class="fx">fx</span><span id="s1-fx">30</span></div>
    <div class="grid"><div class="row hdr"><div class="rh"></div>${head}</div>${body}</div>
    <div class="sel" id="s1-sel" style="left:${colX(2) - 1}px;top:${GRID_TOP + HDR + 4 * ROWH - 1}px;width:${COLS[2][1] + 2}px;height:${ROWH + 2}px"></div>
    <div class="stabs">${tabs}</div>
    <div class="tip" id="s1-tip">Quote_v7_FINAL · edited 11/09 · 25 seats?</div>
  </div>`;
}

function browser() {
  const titles = ['Vendor Portal — Sign in', 'Distributor Console', 'Licensing Center', 'Partner Hub — Login', 'Billing Portal'];
  const tabs = (on) => titles.map((t, i) => `<div class="btab ${i === on ? 'on' : ''}">${t}<i>×</i></div>`).join('');
  const card = (id, x, y, t, sub) => `<div class="lcard" id="${id}" style="left:${x}px;top:${y}px"><div class="lt">${t}</div><div class="ls">${sub}</div>
      <div class="lf">Email or user name</div><div class="lf">Password</div><div class="lb">Sign in</div><div class="lk">Forgot password? · Need access?</div></div>`;
  return `<div class="win w2" id="s1-w2" style="left:${W2.x}px;top:${W2.y}px;width:${W2.w}px;height:${W2.h}px">
    <div class="btabs" id="s1-bt0">${tabs(0)}</div><div class="btabs alt" id="s1-bt2">${tabs(2)}</div>
    <div class="addr"><span id="s1-url0">https://portal.vendor-a.example/signin</span><span id="s1-url2" class="alt">https://licensing.vendor-c.example/login?session=expired</span></div>
    <div class="bbody">
      <div class="banner">Your session has expired. Please sign in again.</div>
      ${card('s1-lc1', 70, 120, 'Vendor A Portal', 'Partner sign-in')}
      ${card('s1-lc2', 380, 150, 'Distributor Console', 'Reseller access')}
      ${card('s1-lc3', 690, 110, 'Licensing Center', 'Two-step verification required')}
    </div>
  </div>`;
}

function inbox() {
  const msgs = [
    ['Sales Ops', 'RE: RE: Fwd: 30 more seats?'],
    ['Vendor Portal', 'Your password expires in 3 days'],
    ['Distributor', 'Order status: pending (ref 55102)'],
    ['Sales Ops', 'Quote_v7 attached — use this one'],
    ['Billing', 'Statement available'],
    ['Lakeshore IT', 'Any update on the licenses?'],
    ['Vendor Portal', 'New sign-in detected'],
    ['Finance', 'Invoice attached — INV-1117', 'tgt'],
    ['Distributor', 'Price list update (Dec)'],
    ['Sales Ops', 'Fwd: Quote_v6 (old)'],
    ['Licensing Center', 'Action required: verify account'],
    ['Billing', 'Payment reminder'],
    ['Distributor', 'RE: seat count mismatch?'],
    ['Newsletter', 'Cloud pricing changes'],
  ];
  const list = msgs
    .map(([f, s, c]) => `<div class="msg ${c || ''}" ${c ? 'id="s1-tgt"' : ''}><div class="mf">${f}${c ? '<em>📎</em>' : ''}</div><div class="ms">${s}</div></div>`)
    .join('');
  return `<div class="win w3" id="s1-w3" style="left:${W3.x}px;top:${W3.y}px;width:${W3.w}px;height:${W3.h}px">
    <div class="tbar"><span>Inbox (214) — Mail</span><i></i><i></i><i></i></div>
    <div class="folders"><p class="on">Inbox <b>214</b></p><p>Sent</p><p>Drafts <b>3</b></p><p>Archive</p><p>Vendors</p><p>Quotes</p></div>
    <div class="mlist"><div class="mscroll" id="s1-ml">${list}</div></div>
    <div class="read"><div class="rs">Invoice attached — INV-1117</div><div class="rm">Finance · 11/17 · to: Sales Ops</div>
      <div class="bar" style="width:84%"></div><div class="bar" style="width:70%"></div><div class="bar" style="width:76%"></div>
      <div class="attach" id="s1-att"><div class="pdf">PDF</div><div><div class="an">Invoice_Lakeshore_1117.pdf</div><div class="as">148 KB</div></div></div>
      <div class="bar" style="width:58%"></div><div class="bar" style="width:66%"></div>
    </div>
  </div>
  <div class="win prev" id="s1-prev" style="left:1050px;top:520px;width:300px;height:360px">
    <div class="tbar"><span>Invoice_Lakeshore_1117.pdf</span><i></i></div>
    <div class="pbody"><div class="load">Loading preview…</div><div class="pbar"></div><div class="pbar s"></div><div class="pbar"></div><div class="pbar s"></div></div>
  </div>`;
}

const CSS = `
${FONT_FACES}
#root{position:absolute;inset:0;overflow:hidden;background:#151413;font-family:'Open Sans','Roboto',sans-serif}
#root .desk{position:absolute;inset:-200px;background:
  radial-gradient(900px 620px at 22% 18%,rgba(214,160,72,.10),rgba(0,0,0,0) 70%),
  radial-gradient(1400px 900px at 50% 50%,#2a2826 0%,#1c1b1a 55%,#121110 100%)}
#root .stage{position:absolute;inset:0}
#root .rig{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0}
#root .tilt{position:absolute;inset:0;transform-origin:960px 540px}
#root .scroll,#root .cscroll{position:absolute;left:0;top:0;width:1920px;height:1080px}
#root .win{position:absolute;background:#d8d3c6;border:1px solid #0e0d0c;box-shadow:9px 9px 0 rgba(8,7,7,.85),0 0 0 3px #3c3935;overflow:hidden;color:#2b2925;font-size:13px}
#root .tbar{height:34px;background:linear-gradient(#4d4a46,#34312e);color:#d9d2c3;font:600 13px/34px 'Open Sans',sans-serif;padding-left:14px;display:flex;border-bottom:2px solid #1b1a18}
#root .tbar span{flex:1}
#root .tbar i{width:22px;height:18px;margin:8px 6px 0 0;background:#5c5853;border:1px solid #23211f;box-shadow:inset 1px 1px 0 #7a756e}
#root .ribbon{height:44px;background:linear-gradient(#bdb6a7,#a9a293);border-bottom:1px solid #6f6a60;display:flex;gap:10px;padding:8px 12px}
#root .ribbon b{width:28px;height:26px;background:#8f897d;border:1px solid #6b665d}
#root .ribbon b.w{width:64px}
#root .warnbar{height:22px;background:#4a3d22;color:#d9a648;font:600 12px/22px 'Open Sans';padding-left:12px}
#root .fbar{height:26px;background:#cdc7b9;border-bottom:1px solid #8d877b;display:flex;align-items:center;gap:12px;padding-left:8px;font:13px 'Roboto'}
#root .fbar .nm{width:58px;background:#e6e1d5;border:1px solid #8d877b;padding:1px 6px}
#root .fbar .fx{font-style:italic;color:#6d675c}
#root .grid{position:absolute;left:0;top:${GRID_TOP}px;right:0}
#root .row{display:flex;height:${ROWH}px}
#root .row.hdr{height:${HDR}px;background:#bfb8aa}
#root .rh{width:${ROWHDR}px;flex:none;background:#bfb8aa;border-right:1px solid #8d877b;border-bottom:1px solid #a29b8d;font:11px/24px 'Roboto';text-align:center;color:#4b473f}
#root .ch{flex:none;border-right:1px solid #8d877b;font:11px/22px 'Roboto';text-align:center;color:#4b473f}
#root .cell{flex:none;border-right:1px solid #b2ab9c;border-bottom:1px solid #b2ab9c;padding:0 6px;font:13px/23px 'Roboto';white-space:nowrap;overflow:hidden;background:#e4dfd3}
#root .cell.b{font-weight:700}
#root .cell.num{text-align:right}
#root .cell.warn{color:#a4671b;background:#e9dcc0}
#root .sel{position:absolute;border:3px solid #1f6f43;box-shadow:0 0 0 1px #e4dfd3}
#root .stabs{position:absolute;left:0;right:0;bottom:0;height:30px;background:#a9a293;border-top:1px solid #6f6a60;display:flex;gap:4px;padding-left:40px}
#root .stab{font:12px/26px 'Roboto';text-align:center;background:#c4bdaf;border:1px solid #7a7468;border-top:none;color:#3e3a33}
#root .stab.on{background:#e4dfd3;font-weight:700}
#root .stab.wrong{position:relative}
#root .tip{position:absolute;left:330px;bottom:40px;background:#2d2a26;color:#e0b25a;font:600 12px/1 'Open Sans';padding:8px 10px;border:1px solid #6e5a33;box-shadow:3px 3px 0 #0d0c0b;opacity:0}
#root .btabs{height:40px;background:#2b2927;display:flex;gap:2px;padding:6px 8px 0}
#root .btabs.alt{position:absolute;left:0;right:0;top:0;opacity:0}
#root .btab{width:210px;height:34px;background:#3d3a37;color:#b9b2a5;font:12px/34px 'Open Sans';padding-left:12px;display:flex;justify-content:space-between;padding-right:10px;border:1px solid #1c1b19;border-bottom:none}
#root .btab.on{background:#5a5651;color:#efe8db}
#root .btab i{font-style:normal;color:#8a8379}
#root .addr{height:40px;background:#5a5651;border-bottom:2px solid #1c1b19;position:relative}
#root .addr span{position:absolute;left:12px;right:12px;top:7px;height:26px;background:#cbc5b8;color:#4d483f;font:13px/26px 'Roboto';padding-left:10px}
#root .addr .alt{opacity:0}
#root .bbody{position:absolute;left:0;right:0;top:80px;bottom:0;background:#bdb7aa;overflow:hidden}
#root .banner{position:absolute;left:0;right:0;top:0;height:34px;background:#4a3d22;color:#e2ad4f;font:600 13px/34px 'Open Sans';padding-left:16px}
#root .lcard{position:absolute;width:300px;height:330px;background:#ddd8cc;border:1px solid #57524a;box-shadow:7px 7px 0 rgba(10,9,8,.6);padding:22px}
#root .lt{font:700 19px/1.2 'Open Sans';color:#2d2a25}
#root .ls{font:12px/1.4 'Open Sans';color:#7a7368;margin:4px 0 18px}
#root .lf{height:36px;border:1px solid #8a847a;background:#ece8de;margin-bottom:12px;font:12px/36px 'Roboto';color:#8d877c;padding-left:10px}
#root .lb{height:38px;background:#59626f;color:#e8e4da;font:600 13px/38px 'Open Sans';text-align:center;margin-top:6px}
#root .lk{font:11px/1 'Open Sans';color:#6d675c;margin-top:14px}
#root .folders{position:absolute;left:0;top:34px;bottom:0;width:150px;background:#2c2a28;padding-top:10px}
#root .folders p{font:13px/32px 'Open Sans';color:#b8b1a4;padding:0 14px;display:flex;justify-content:space-between}
#root .folders p.on{background:#46423d;color:#efe8db}
#root .folders b{color:#e0ac50}
#root .mlist{position:absolute;left:150px;top:34px;bottom:0;width:370px;background:#cfc9bc;overflow:hidden;border-right:2px solid #5d584f}
#root .msg{height:52px;border-bottom:1px solid #a39c8f;padding:7px 12px;background:#d9d3c6}
#root .msg .mf{font:700 12px/1.3 'Open Sans';color:#38342e;display:flex;justify-content:space-between}
#root .msg .ms{font:13px/1.5 'Open Sans';color:#4e4940;white-space:nowrap;overflow:hidden}
#root .msg.tgt{background:#e8d8b6;border-left:5px solid #c08a2e}
#root .msg em{font-style:normal}
#root .read{position:absolute;left:520px;top:34px;right:0;bottom:0;background:#e2ddd1;padding:22px 26px}
#root .rs{font:700 18px/1.3 'Open Sans';color:#2b2823}
#root .rm{font:12px/1.4 'Open Sans';color:#7a7368;margin:4px 0 20px}
#root .bar{height:10px;background:#c2bcaf;margin:10px 0}
#root .attach{width:300px;height:56px;margin:22px 0;display:flex;gap:12px;align-items:center;padding:0 12px;background:#d2ccbf;border:1px solid #7e786d;box-shadow:3px 3px 0 #59544b}
#root .pdf{width:32px;height:40px;background:#b9873a;color:#2b2217;font:700 11px/40px 'Open Sans';text-align:center}
#root .an{font:600 13px/1.3 'Open Sans'}
#root .as{font:11px/1.3 'Open Sans';color:#77705f}
#root .prev,#root .w2,#root .w3{opacity:0}
#root .pbody{position:absolute;left:0;right:0;top:34px;bottom:0;background:#cfc9bc;padding:22px}
#root .load{font:600 13px/1 'Open Sans';color:#a4671b;margin-bottom:22px}
#root .pbar{height:12px;background:#b5ae9f;margin:12px 0}
#root .pbar.s{width:60%}
#root .grain{position:absolute;inset:0;background:url('assets/textures/legacy-grain.png') center/100% 100%;mix-blend-mode:overlay;opacity:.9;pointer-events:none}
#root .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(1200px 760px at 50% 50%,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 100%)}
#root .q{position:absolute;left:134px;top:86px;font:700 58px/1.1 'Montserrat',sans-serif;color:#EFE8DB;letter-spacing:-.02em;text-shadow:0 4px 18px rgba(0,0,0,.6)}
#root .q span{display:inline-block;opacity:0}
#root .qline{position:absolute;left:134px;top:162px;width:560px;height:4px;background:#b9873a;transform-origin:0 50%;transform:scaleX(0)}
#root .cur{position:absolute;left:0;top:0;opacity:0}
#root .cscale,#root .cpress{position:absolute;left:0;top:0;transform-origin:0 0}
#root .arrow{position:absolute;left:-1px;top:-1px;overflow:visible}
#root .arrow.legacy path{fill:#EDE6D8;stroke:#0f0e0d;stroke-width:1;stroke-linejoin:miter}
#root .arrow.legacy{filter:drop-shadow(2.5px 2.5px 0 #0b0a0a)}
#root .ring{display:none}
`;

export function legacyScene() {
  const s = new ProductShot('s1', 0, 12.3);
  // camera on the desk (desk px = plate px, no page scroll)
  const cellC = { x: CELL.x + CELL.w / 2, y: CELL.y + CELL.h / 2 };
  s.camSet(0, { cx: cellC.x + 20, cy: cellC.y + 8, z: 2.85 });
  s.camTo(0, 0.55, { cx: cellC.x, cy: cellC.y, z: 2.6 }, 'expo.out');
  s.camTo(0.55, 0.45, { cx: cellC.x + 30, cy: cellC.y + 10, z: 2.55 }, 'power2.inOut');
  // cursor: short, angular corrections
  s.curShow(0.25, cellC.x + 60, cellC.y + 70);
  s.curMove(0.45, 0.28, cellC.x + 14, cellC.y + 22, 'power2.out');
  s.curMove(0.76, 0.12, cellC.x - 6, cellC.y + 4, 'power1.out');
  s.click(1.0); // CUE 00:01 click the spreadsheet cell (keyboard tap)
  s.push(`tl.fromTo('#s1-sel',{borderWidth:3},{borderWidth:4,duration:0.06},${1.0});`);
  // the competing versions
  const tabWrong = { x: W1.x + 40 + 96 + 4 + 96 + 4 + 96 + 4 + 65, y: W1.y + W1.h - 15 };
  s.camTo(1.4, 0.38, { cx: W1.x + 330, cy: W1.y + 520, z: 2.15 }, 'power3.inOut');
  s.curMove(1.78, 0.24, tabWrong.x + 40, tabWrong.y - 30, 'power2.out');
  s.curMove(2.06, 0.18, tabWrong.x + 8, tabWrong.y - 6, 'power2.out');
  s.curMove(2.3, 0.14, tabWrong.x - 2, tabWrong.y + 2, 'power1.out');
  // CUE 02.60 a single hesitant pause over the wrong quote version
  s.push(`tl.fromTo('#s1-tip',{opacity:0},{opacity:1,duration:0.1},2.6);tl.to('#s1-tip',{opacity:0,duration:0.12},3.45);`);
  s.curMove(2.98, 0.1, tabWrong.x + 3, tabWrong.y, 'power1.inOut');
  s.curMove(3.4, 0.3, tabWrong.x + 120, tabWrong.y - 180, 'power2.inOut');
  s.camTo(3.42, 0.36, { cx: W1.x + 520, cy: W1.y + 300, z: 1.9 }, 'power3.inOut');
  // 00:04 the portals pile on
  s.push(`tl.fromTo('#s1-w2',{opacity:0,scale:0.965,x:40},{opacity:1,scale:1,x:0,duration:0.22,ease:'power3.out'},3.98);`);
  s.camTo(4.0, 0.36, { cx: W2.x + 450, cy: W2.y + 150, z: 1.75 }, 'power3.inOut');
  const tab2 = { x: W2.x + 8 + 2 * 212 + 100, y: W2.y + 6 + 17 };
  s.curMove(4.38, 0.3, tab2.x + 30, tab2.y + 22, 'power2.out');
  s.curMove(4.7, 0.14, tab2.x + 2, tab2.y + 3, 'power1.out');
  s.click(5.0); // CUE 00:05 click a generic vendor tab
  s.push(`tl.set('#s1-bt2',{opacity:1},5.0);tl.set('#s1-url2',{opacity:1},5.0);tl.set('#s1-url0',{opacity:0},5.0);`);
  // drift past the login tabs on different depth planes
  s.camTo(5.25, 2.6, { cx: W2.x + 640, cy: W2.y + 360, z: 1.5 }, 'power1.inOut');
  s.push(`tl.fromTo('#s1-lc1',{x:0},{x:-30,duration:3,ease:'none'},5.0);tl.fromTo('#s1-lc2',{x:0},{x:-80,duration:3,ease:'none'},5.0);tl.fromTo('#s1-lc3',{x:0},{x:-140,duration:3,ease:'none'},5.0);`);
  s.curMove(6.5, 0.35, W2.x + 560, W2.y + 340, 'power2.inOut');
  s.curMove(6.9, 0.12, W2.x + 548, W2.y + 352, 'power1.out');
  // 00:08 the inbox
  s.push(`tl.fromTo('#s1-w3',{opacity:0,scale:0.965,y:30},{opacity:1,scale:1,y:0,duration:0.22,ease:'power3.out'},7.98);`);
  s.camTo(8.0, 0.32, { cx: W3.x + 420, cy: W3.y + 260, z: 1.7 }, 'power3.inOut');
  s.push(`tl.fromTo('#s1-ml',{y:0},{y:-250,duration:0.55,ease:'power2.inOut'},8.05);`); // chase the attachment down the inbox
  s.camTo(8.32, 0.3, { cx: W3.x + 520, cy: W3.y + 300, z: 1.62 }, 'power2.out');
  const att = { x: W3.x + 520 + 26 + 150, y: W3.y + 34 + 22 + 25 + 44 + 3 * 20 + 22 + 28 };
  s.curMove(8.12, 0.26, att.x - 120, att.y - 60, 'power2.out');
  s.curMove(8.4, 0.2, att.x + 4, att.y + 6, 'power2.out');
  s.click(8.7); // CUE 00:08.70 open the invoice attachment
  s.push(`tl.fromTo('#s1-prev',{opacity:0,scale:0.9},{opacity:1,scale:1,duration:0.16,ease:'power3.out'},8.76);`);
  s.camTo(8.85, 0.32, { cx: 1080, cy: 690, z: 1.45 }, 'power3.inOut');
  s.camTo(9.6, 0.25, { cx: 1100, cy: 700, z: 1.5 }, 'power2.out');
  // 00:11 pull back: three windows obscuring one another; the arrow returns to the cell
  s.camTo(10.95, 0.4, { cx: 965, cy: 560, z: 0.86 }, 'power3.out');
  s.curMove(10.95, 0.5, cellC.x - 4, cellC.y + 6, 'power2.inOut');
  // CUE 11.50 freeze the arrow; centre the active cell and freeze the frame
  const FREEZE = { cx: cellC.x, cy: cellC.y, z: 1.25 };
  s.camTo(11.5, 0.36, FREEZE, 'power3.inOut');
  // the question
  const words = ['Where', 'does', 'the', 'deal', 'stand?'];
  const wt = [9.92, 10.13, 10.32, 10.46, 10.65];
  const q = `<div class="q">${words.map((w, i) => `<span id="s1-q${i}">${w}</span>`).join(' ')}</div><div class="qline" id="s1-ql"></div>`;
  words.forEach((w, i) => s.push(`tl.fromTo('#s1-q${i}',{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:0.14,ease:'power2.out'},${wt[i]});`));
  s.push(`tl.fromTo('#s1-ql',{scaleX:0},{scaleX:1,duration:0.4,ease:'power3.out'},10.8);`);

  const cellScreen = { x: 960 - (CELL.w / 2) * FREEZE.z, y: 540 - (CELL.h / 2) * FREEZE.z, w: CELL.w * FREEZE.z, h: CELL.h * FREEZE.z };

  const html = `<template>
  <style>${CSS}</style>
  <div id="root" data-composition-id="s1" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap>
    <div class="desk"></div>
    <div class="stage">
      <div class="rig" id="s1-rig"><div class="tilt" id="s1-tilt"><div class="scroll" id="s1-scroll">
        ${sheet()}
        ${browser()}
        ${inbox()}
      </div>
      <div class="cscroll" id="s1-cscroll">
        <div class="cur" id="s1-cur"><div class="cscale" id="s1-cs"><div class="ring" id="s1-ring"></div><div class="cpress" id="s1-press"><div id="s1-arrow">${ARROW('legacy')}</div><div id="s1-ibeam"></div></div></div></div>
      </div></div></div>
    </div>
    <div class="vig"></div>
    <div class="grain"></div>
    ${q}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      ${s.js.join('\n      ')}
      tl.set({}, {}, 12.3);
      window.__timelines["s1"] = tl;
    })();
  </script>
</template>
`;
  return { html, cellScreen };
}
