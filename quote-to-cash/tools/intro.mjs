// 00:00–00:13 · the deal in five places: a real-colour spreadsheet, a vendor portal and an inbox,
// then everything collapses into one RackNap Easy window.
// Exports static markup + CSS; the timeline lives in build.mjs.

const COLS = [
  ['A', 92], ['B', 250], ['C', 92], ['D', 96], ['E', 108], ['F', 210], ['G', 110], ['H', 110], ['I', 110],
];
const ROWS = [
  ['', '', 'LAKESHORE REALTY — SEAT QUOTE', '', '', '', '', '', ''],
  ['', '', 'Prepared 11/17 · v7?', '', '', '', 'see v6 for pricing??', '', ''],
  ['', 'Item', 'Plan', 'Seats', 'Unit $', 'Total $', 'Notes', '', ''],
  ['', 'Existing', 'M365 Business Premium', '20', '22.00', '440.00', 'renews 11/28', '', ''],
  ['', 'Add-on', 'M365 Business Premium', '30', '22.00', '660.00', 'per email thread', '', ''],
  ['', 'Add-on (alt)', 'M365 Business Standard', '30', '12.50', '375.00', 'OLD? check v6', '', ''],
  ['', '', '', '', '', '', '', '', ''],
  ['', '', '', '', 'Subtotal', '#REF!', 'link broken', '', ''],
  ['', '', '', '', 'Discount', '??', 'ask vendor', '', ''],
];
const NROWS = 22;

function sheetGrid() {
  const x0 = 46; // row-number gutter
  let colX = x0;
  const colPos = COLS.map(([l, w]) => { const p = colX; colX += w; return [l, p, w]; });
  let h = `<div class="xg-colhdr">`;
  colPos.forEach(([l, p, w]) => (h += `<div class="xg-ch${l === 'C' ? ' on' : ''}" style="left:${p}px;width:${w}px">${l}</div>`));
  h += `</div><div class="xg-rows">`;
  for (let r = 0; r < NROWS; r++) {
    const y = r * 25;
    h += `<div class="xg-rn${r === 4 ? ' on' : ''}" style="top:${y}px">${r + 1}</div>`;
    const row = ROWS[r] || [];
    colPos.forEach(([l, p, w], ci) => {
      const v = row[ci + 1] || '';
      let cls = 'xg-c';
      if (r === 0 && ci === 1) cls += ' title';
      if (r === 1 && ci === 1) cls += ' note';
      if (r === 1 && ci === 5) cls += ' yel';
      if (r === 2 && ci >= 0 && ci <= 5) cls += ' hdr';
      if (r >= 3 && r <= 5 && ci >= 2 && ci <= 4) cls += ' num';
      if ((r === 7 || r === 8) && ci === 3) cls += ' num';
      if ((r === 7 || r === 8) && ci === 4) cls += ' num red';
      if (r === 5 && ci === 5) cls += ' red';
      if ((r === 7 || r === 8) && ci === 5) cls += ' red';
      h += `<div class="${cls}" style="left:${p}px;top:${y}px;width:${w}px">${v}</div>`;
    });
  }
  h += `</div>`;
  // the active cell C5 ("30")
  const [, dX, dW] = colPos[2];
  h += `<div class="xg-sel" id="xl-sel" style="left:${dX - 1}px;top:${24 + 4 * 25 - 1}px;width:${dW + 1}px"><i></i></div>`;
  return { html: h, cell: { x: dX, y: 24 + 4 * 25, w: dW, h: 25 } };
}

export function introMarkup() {
  const g = sheetGrid();
  const tabs = ['Quote_v5', 'Quote_v6', 'Quote_v7', 'Quote_v7_FINAL', 'Quote_v7_FINAL (2)'];
  const ribbon = ['File', 'Home', 'Insert', 'Draw', 'Page Layout', 'Formulas', 'Data', 'Review', 'View', 'Help'];
  const xl = `
  <div class="iw" id="xl">
    <div class="xl-title">
      <div class="xl-app"><svg viewBox="0 0 20 20"><rect x="2" y="2" width="16" height="16" rx="3" fill="#fff"/><path d="M6 6h8M6 10h8M6 14h8M10 6v8" stroke="#1d6b40" stroke-width="1.6"/></svg></div>
      <div class="xl-as">AutoSave <i><b></b></i></div>
      <div class="xl-qa"><span></span><span></span><span></span></div>
      <div class="xl-name">Quote_v7_FINAL (2).xlsx <small>· Saved to this PC</small></div>
      <div class="xl-search"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>Search</div>
      <div class="xl-av">AM</div>
      <div class="xl-wc"><span>&#8212;</span><span>&#9633;</span><span>&#10005;</span></div>
    </div>
    <div class="xl-tabs">${ribbon.map((r) => `<span${r === 'Home' ? ' class="on"' : ''}>${r}</span>`).join('')}<em>Comments</em><em class="share">Share</em></div>
    <div class="xl-ribbon">
      <div class="rg"><div class="big"><i class="ic paste"></i>Paste</div><div class="lbl">Clipboard</div></div>
      <div class="rg w2"><div class="font"><span class="fb">Aptos Narrow</span><span class="fs">11</span></div><div class="fmt"><b>B</b><i>I</i><u>U</u><span class="fill"></span><span class="fcol">A</span></div><div class="lbl">Font</div></div>
      <div class="rg w2"><div class="al"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="lbl">Alignment</div></div>
      <div class="rg w2"><div class="font"><span class="fb">General</span></div><div class="fmt"><span>$</span><span>%</span><span>,</span><span>.0</span></div><div class="lbl">Number</div></div>
      <div class="rg w3"><div class="sty"><div><i class="ic cf"></i>Conditional Formatting</div><div><i class="ic tb"></i>Format as Table</div><div><i class="ic cs"></i>Cell Styles</div></div><div class="lbl">Styles</div></div>
      <div class="rg"><div class="sty"><div><i class="ic ins"></i>Insert</div><div><i class="ic del"></i>Delete</div><div><i class="ic fm"></i>Format</div></div><div class="lbl">Cells</div></div>
      <div class="rg"><div class="sty"><div>&#931; AutoSum</div><div>Sort &amp; Filter</div><div>Find &amp; Select</div></div><div class="lbl">Editing</div></div>
    </div>
    <div class="xl-fx"><div class="nb">C5</div><div class="fxi">&#10005;</div><div class="fxi">&#10003;</div><div class="fxi it">fx</div><div class="fv">30</div></div>
    <div class="xl-grid">${g.html}</div>
    <div class="xl-sheets"><span class="nav">&#9664; &#9654;</span>${tabs.map((t, i) => `<span class="st${i === 4 ? ' on' : ''}" id="xl-tab${i}">${t}</span>`).join('')}<span class="plus">+</span></div>
    <div class="xl-status"><span>Ready</span><span class="acc">Accessibility: Investigate</span><span class="r">Sum: 30</span><span class="z">&#8212; &#9679; + &nbsp;100%</span></div>
    <div class="xl-tip" id="xl-tip">Which one is final?</div>
    <div class="dim" id="xl-dim"></div>
  </div>`;

  const btabs = ['Partner Center · Orders', 'Distributor Portal', 'Licensing Hub · Sign in', 'Billing Console', 'Support · Ticket 4471'];
  const br = `
  <div class="iw" id="br">
    <div class="br-tabs">${btabs.map((t, i) => `<div class="bt${i === 0 ? ' on' : ''}" id="br-t${i}"><i style="background:${['#2563eb', '#0f766e', '#7c3aed', '#b45309', '#be123c'][i]}"></i>${t}<em>&#10005;</em></div>`).join('')}<div class="bt-plus">+</div></div>
    <div class="br-bar"><span class="nv">&#8592;</span><span class="nv">&#8594;</span><span class="nv">&#8635;</span><div class="omni"><svg viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg><span id="br-url">partners.vendor-a.example/orders/A-55712</span></div><span class="ext"></span><span class="ext"></span><span class="xl-av sm">AM</span></div>
    <div class="br-page">
      <div class="vp-hdr"><b>Vendor A</b><span>Partner Center</span><em>Orders</em><em>Customers</em><em>Billing</em><em>Licenses</em></div>
      <div class="vp-banner">&#9888;&nbsp; Your session has expired. Sign in again to see the latest order changes.</div>
      <div class="vp-body">
        <div class="vp-h">Order A-55712 <span class="pill amber">Pending vendor review</span></div>
        <div class="vp-grid">
          <div><span>Customer</span><b>Lakeshore Realty</b></div>
          <div><span>Product</span><b>Microsoft 365 Business Premium</b></div>
          <div><span>Seats on order</span><b class="warn">29 ?</b></div>
          <div><span>Seats requested</span><b>30</b></div>
          <div><span>Last sync</span><b>3 days ago</b></div>
          <div><span>Reference</span><b>Quote_v6?</b></div>
        </div>
        <div class="vp-skel"><i></i><i></i><i></i></div>
      </div>
      <div class="vp-login" id="br-login">
        <div class="lg-h">Licensing Hub</div><div class="lg-s">Two-step verification required</div>
        <div class="lg-i">Email or user name</div><div class="lg-i">Password</div><div class="lg-b">Sign in</div>
      </div>
    </div>
    <div class="dim" id="br-dim"></div>
  </div>`;

  const mails = [
    ['Lakeshore IT', 'Any update on the 30 licenses?', '9:41'],
    ['Vendor A Partner Center', 'Action required: verify order A-55712', '9:12'],
    ['Finance', 'Invoice attached — INV-1117', 'Tue', 'sel'],
    ['Distributor', 'RE: seat count mismatch?', 'Tue'],
    ['Sales Ops', 'FW: Quote_v6 (old)', 'Mon'],
    ['Licensing Hub', 'Your session will expire soon', 'Mon'],
    ['Billing', 'Payment reminder', 'Mon'],
    ['Lakeshore Realty', 'RE: RE: FW: seats', 'Fri'],
  ];
  const ml = `
  <div class="iw" id="ml">
    <div class="ml-top"><div class="ml-grid"><i></i><i></i><i></i><i></i></div><b>Mail</b><div class="ml-search"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>Search</div><span class="xl-av sm">AM</span></div>
    <div class="ml-folders"><div class="nm">New mail</div><div class="on">Inbox <b>214</b></div><div>Sent</div><div>Drafts <b>3</b></div><div>Archive</div><div>Vendors</div><div>Quotes</div><div>Invoices</div></div>
    <div class="ml-list"><div class="ml-lh">Focused <span>Other</span></div>${mails.map(([f, s, t, sel]) => `<div class="mi${sel ? ' sel' : ''}"><b>${f}</b><span>${s}</span><em>${t}</em>${sel ? '<i class="clip">&#128206;</i>' : ''}</div>`).join('')}</div>
    <div class="ml-read">
      <div class="mr-s">Invoice attached — INV-1117</div>
      <div class="mr-f"><span class="av">F</span><div><b>Finance</b><small>To: Sales Ops; Lakeshore IT · Tue 4:12 PM</small></div></div>
      <div class="mr-att" id="ml-att"><span class="pdf">PDF</span><div><b>Invoice_Lakeshore_1117.pdf</b><small>148 KB</small></div></div>
      <div class="mr-b">Hi team — invoice attached for the extra seats. Is this 29 or 30? See the thread below.</div>
      <div class="mr-q"><i></i><i></i><i class="s"></i><i></i><i class="s"></i></div>
      <div class="mr-prev" id="ml-prev"><div class="pv-h">Invoice_Lakeshore_1117.pdf</div><div class="pv-l">Loading preview…</div><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="dim" id="ml-dim"></div>
  </div>`;

  const qs = [
    ['Which quote version is final?', 'Sales Ops · 2m', '#2563eb', 'SO', 120, 170],
    ['Vendor shows 29 seats. We quoted 30?', 'Operations · 4m', '#0f766e', 'OP', 1410, 210],
    ['Has Lakeshore paid INV-1117?', 'Finance · 6m', '#b45309', 'FI', 1400, 690],
    ['Can you resend the invoice?', 'Lakeshore IT · 9m', '#7c3aed', 'LI', 110, 700],
  ];
  const bubbles = qs
    .map(([q, s, c, a, x, y], i) => `<div class="qb" id="qb${i}" style="left:${x}px;top:${y}px"><span class="av" style="background:${c}">${a}</span><div><b>${q}</b><small>${s}</small></div><i class="ur"></i></div>`)
    .join('');

  return {
    html: `<div id="intro">${xl}${br}${ml}${bubbles}
      <div class="ihead" id="ihead"><div class="h1"><span class="w">Where does the</span> <span class="mask"><span class="blk" id="ih-blk"></span><span class="txt" id="ih-txt">deal stand?</span></span></div></div>
      <div class="cur icur" id="icur"><div class="cpress" id="icur-p"><svg width="17" height="25" viewBox="0 0 17 25"><path d="M1 1 L1 19.6 L5.7 15.5 L8.8 22.7 L12 21.3 L8.95 14.35 L15 14.35 Z"/></svg></div></div>
    </div>`,
    cell: g.cell,
  };
}

export const INTRO_CSS = `
#intro{position:absolute;inset:0;perspective:2200px;perspective-origin:960px 480px}
.iw{position:absolute;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 40px 90px rgba(0,0,0,.5),0 10px 24px rgba(0,0,0,.28);font-family:Inter,'Segoe UI',sans-serif;color:#1f1f1f;opacity:0;transform-origin:50% 50%}
.iw .dim{position:absolute;inset:0;background:#0d0b0b;opacity:0;pointer-events:none}
/* spreadsheet */
#xl{left:300px;top:150px;width:1320px;height:760px;background:#fff}
.xl-title{height:42px;background:#1d6b40;display:flex;align-items:center;gap:14px;padding:0 0 0 12px;color:#fff;font-size:13px}
.xl-app svg{width:22px;height:22px;display:block}
.xl-as{display:flex;align-items:center;gap:8px;opacity:.92}
.xl-as i{width:30px;height:16px;border-radius:8px;border:1.5px solid rgba(255,255,255,.8);position:relative;display:block}
.xl-as i b{position:absolute;left:2px;top:2px;width:9px;height:9px;border-radius:50%;background:#fff}
.xl-qa{display:flex;gap:10px}.xl-qa span{width:16px;height:16px;border-radius:3px;border:1.5px solid rgba(255,255,255,.75)}
.xl-name{margin-left:24px;font-weight:600;font-size:13.5px;white-space:nowrap}.xl-name small{font-weight:400;opacity:.8}
.xl-search{margin-left:auto;width:300px;height:28px;border-radius:6px;background:rgba(255,255,255,.88);color:#555;display:flex;align-items:center;gap:8px;padding:0 10px;font-size:13px}
.xl-search svg,.ml-search svg{width:14px;height:14px;fill:none;stroke:#555;stroke-width:1.6}
.xl-av{width:28px;height:28px;border-radius:50%;background:#f5c9b3;color:#7a2e0e;display:grid;place-items:center;font-size:11px;font-weight:700;flex-shrink:0}
.xl-av.sm{width:26px;height:26px;font-size:10.5px}
.xl-wc{display:flex;height:42px}.xl-wc span{width:46px;display:grid;place-items:center;font-size:13px}
.xl-tabs{height:36px;background:#fff;display:flex;align-items:center;gap:2px;padding:0 10px;font-size:13.5px;border-bottom:1px solid #e1e1e1}
.xl-tabs span{padding:0 11px;height:36px;display:flex;align-items:center;color:#444}
.xl-tabs span.on{color:#1d6b40;font-weight:600;box-shadow:inset 0 -3px 0 #1d6b40}
.xl-tabs em{font-style:normal;margin-left:auto;height:26px;padding:0 12px;border:1px solid #c8c8c8;border-radius:5px;display:flex;align-items:center;font-size:12.5px;color:#333}
.xl-tabs em.share{margin-left:8px;background:#1d6b40;border-color:#1d6b40;color:#fff}
.xl-ribbon{height:92px;background:#f8f8f8;border-bottom:1px solid #dcdcdc;display:flex;padding:8px 8px 0;gap:0}
.rg{position:relative;padding:0 14px;border-right:1px solid #dcdcdc;height:76px;display:flex;flex-direction:column;justify-content:flex-start;gap:6px;font-size:12px;color:#333}
.rg .lbl{position:absolute;bottom:2px;left:0;right:0;text-align:center;font-size:11px;color:#666}
.rg .big{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px}
.ic{display:inline-block;width:16px;height:16px;border-radius:3px;vertical-align:-3px;margin-right:6px}
.ic.paste{width:30px;height:30px;margin:0;background:linear-gradient(#e7c27d,#d4a64e);border-radius:4px;box-shadow:inset 0 -10px 0 #fff8}
.ic.cf{background:linear-gradient(90deg,#e35d6a 33%,#f2c14e 33% 66%,#3fa46a 66%)}.ic.tb{background:repeating-linear-gradient(#3b7dd8 0 4px,#dbe8fb 4px 8px)}.ic.cs{background:#f6d7a7;border:1px solid #d9a44a}
.ic.ins{background:#dff1e6;border:1px solid #3fa46a}.ic.del{background:#fde2e2;border:1px solid #d65454}.ic.fm{background:#e8e8e8;border:1px solid #999}
.font{display:flex;gap:6px}.font span{height:24px;border:1px solid #c8c8c8;border-radius:3px;background:#fff;display:flex;align-items:center;padding:0 8px;font-size:12px}
.font .fb{width:118px}.font .fs{width:40px}
.fmt{display:flex;gap:10px;align-items:center;font-size:14px;padding-left:2px}
.fmt .fill{width:18px;height:14px;background:#ffe14d;border:1px solid #c9a800}.fmt .fcol{color:#c00000;font-weight:700;border-bottom:3px solid #c00000;line-height:14px}
.al{display:grid;grid-template-columns:repeat(3,20px);gap:6px 8px;margin-top:2px}.al i{height:14px;background:repeating-linear-gradient(#666 0 2px,transparent 2px 5px)}
.sty div{font-size:12px;height:20px;display:flex;align-items:center;white-space:nowrap}
.xl-fx{height:30px;display:flex;align-items:center;border-bottom:1px solid #dcdcdc;font-size:13px;background:#fff}
.xl-fx .nb{width:96px;height:30px;border-right:1px solid #dcdcdc;display:flex;align-items:center;padding-left:10px}
.xl-fx .fxi{width:30px;text-align:center;color:#666}.xl-fx .it{font-style:italic;font-family:Georgia,serif;border-right:1px solid #dcdcdc}
.xl-fx .fv{padding-left:12px}
.xl-grid{position:absolute;left:0;top:200px;right:0;bottom:56px;overflow:hidden;background:#fff}
.xg-colhdr{position:absolute;left:0;top:0;right:0;height:24px;background:#f3f3f3;border-bottom:1px solid #d4d4d4}
.xg-ch{position:absolute;top:0;height:24px;border-right:1px solid #d4d4d4;font-size:12px;color:#555;display:grid;place-items:center}
.xg-ch.on{background:#d3ecdc;color:#1d6b40;font-weight:700;box-shadow:inset 0 -2px 0 #1d6b40}
.xg-rows{position:absolute;left:0;top:24px;right:0;bottom:0}
.xg-rn{position:absolute;left:0;width:46px;height:25px;background:#f3f3f3;border-right:1px solid #d4d4d4;border-bottom:1px solid #e3e3e3;font-size:12px;color:#555;display:grid;place-items:center}
.xg-rn.on{background:#d3ecdc;color:#1d6b40;font-weight:700;box-shadow:inset -2px 0 0 #1d6b40}
.xg-c{position:absolute;height:25px;border-right:1px solid #e3e3e3;border-bottom:1px solid #e3e3e3;font-size:13.5px;line-height:25px;padding:0 6px;white-space:nowrap;overflow:visible;color:#1f1f1f}
.xg-c.title{font-weight:700;font-size:14px;color:#1d4d2f}
.xg-c.note{font-style:italic;color:#777}
.xg-c.yel{background:#fff2a8;color:#7a5b00}
.xg-c.hdr{background:#e2efda;font-weight:700;color:#1d4d2f;border-bottom:1px solid #9cc5a8}
.xg-c.num{text-align:right}
.xg-c.red{color:#c00000;font-weight:600}
.xg-sel{position:absolute;height:26px;border:2.5px solid #1d6b40;box-sizing:border-box;pointer-events:none}
.xg-sel i{position:absolute;right:-5px;bottom:-5px;width:7px;height:7px;background:#1d6b40;border:1.5px solid #fff}
.xl-sheets{position:absolute;left:0;right:0;bottom:26px;height:30px;background:#f3f3f3;border-top:1px solid #d4d4d4;display:flex;align-items:stretch;font-size:12.5px;color:#444}
.xl-sheets .nav{padding:0 12px;display:flex;align-items:center;color:#888;font-size:10px;gap:6px}
.xl-sheets .st{padding:0 16px;display:flex;align-items:center;border-right:1px solid #d4d4d4;white-space:nowrap}
.xl-sheets .st.on{background:#fff;color:#1d6b40;font-weight:700;box-shadow:inset 0 -3px 0 #1d6b40}
.xl-sheets .plus{padding:0 14px;display:flex;align-items:center;font-size:16px;color:#666}
.xl-status{position:absolute;left:0;right:0;bottom:0;height:26px;background:#f3f3f3;border-top:1px solid #e0e0e0;display:flex;align-items:center;gap:22px;padding:0 12px;font-size:12px;color:#555}
.xl-status .r{margin-left:auto}.xl-status .acc{color:#666}
.xl-tip{position:absolute;left:770px;top:640px;height:32px;border-radius:6px;background:#2b2b2b;color:#fff;font-size:13px;display:flex;align-items:center;padding:0 12px;opacity:0;box-shadow:0 8px 20px rgba(0,0,0,.3);white-space:nowrap}
/* vendor portal (modern browser) */
#br{left:560px;top:250px;width:1180px;height:700px;background:#fff}
.br-tabs{height:42px;background:#dfe3e9;display:flex;align-items:flex-end;padding:0 8px;gap:2px}
.bt{height:34px;width:210px;border-radius:9px 9px 0 0;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:12.5px;color:#3c4043;white-space:nowrap;overflow:hidden}
.bt i{width:14px;height:14px;border-radius:4px;flex-shrink:0}
.bt em{font-style:normal;margin-left:auto;font-size:10px;color:#666}
.bt.on{background:#fff}
.bt-plus{height:34px;padding:0 12px;display:flex;align-items:center;font-size:18px;color:#555}
.br-bar{height:42px;display:flex;align-items:center;gap:12px;padding:0 12px;border-bottom:1px solid #e3e6ea}
.br-bar .nv{color:#5f6368;font-size:16px;width:20px;text-align:center}
.omni{flex:1;height:30px;border-radius:15px;background:#f1f3f4;display:flex;align-items:center;gap:8px;padding:0 14px;font-size:13.5px;color:#3c4043;white-space:nowrap}
.omni svg{width:14px;height:14px;fill:none;stroke:#5f6368;stroke-width:1.5}
.br-bar .ext{width:18px;height:18px;border-radius:4px;background:#e8eaed}
.br-page{position:absolute;left:0;top:84px;right:0;bottom:0;background:#f5f7fa}
.vp-hdr{height:54px;background:#1f3a5f;color:#fff;display:flex;align-items:center;gap:22px;padding:0 26px;font-size:14px}
.vp-hdr b{font-size:17px}.vp-hdr span{opacity:.8;margin-right:30px}.vp-hdr em{font-style:normal;opacity:.85}
.vp-banner{height:40px;background:#fff4d6;color:#7a5200;border-bottom:1px solid #f0d58a;display:flex;align-items:center;padding:0 26px;font-size:13.5px;font-weight:600}
.vp-body{padding:26px}
.vp-h{font-size:24px;font-weight:700;display:flex;align-items:center;gap:14px;color:#14263d}
.pill{display:inline-flex;align-items:center;height:26px;border-radius:13px;padding:0 12px;font-size:12.5px;font-weight:650}
.pill.amber{background:#fff1d6;color:#8a5200}
.vp-grid{margin-top:22px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;width:760px}
.vp-grid div{background:#fff;border:1px solid #e1e6ec;border-radius:10px;padding:14px 16px}
.vp-grid span{display:block;font-size:12px;color:#667085;font-weight:600}
.vp-grid b{display:block;font-size:16px;margin-top:6px;color:#14263d}
.vp-grid b.warn{color:#b4232c}
.vp-skel{margin-top:22px;width:760px}.vp-skel i{display:block;height:12px;border-radius:6px;background:#e6eaf0;margin-bottom:12px}
.vp-skel i:nth-child(2){width:80%}.vp-skel i:nth-child(3){width:60%}
.vp-login{position:absolute;right:40px;top:120px;width:320px;padding:24px;background:#fff;border-radius:14px;box-shadow:0 24px 60px rgba(20,37,59,.25);border:1px solid #e1e6ec;opacity:0}
.lg-h{font-size:19px;font-weight:700;color:#14263d}.lg-s{font-size:13px;color:#667085;margin:4px 0 16px}
.lg-i{height:38px;border:1px solid #cfd6df;border-radius:8px;margin-bottom:10px;font-size:13px;color:#8a94a3;display:flex;align-items:center;padding:0 12px}
.lg-b{height:40px;border-radius:8px;background:#7c3aed;color:#fff;font-weight:650;font-size:14px;display:grid;place-items:center;margin-top:6px}
/* mail */
#ml{left:180px;top:300px;width:1180px;height:690px;background:#fff}
.ml-top{height:48px;background:#0f6cbd;color:#fff;display:flex;align-items:center;gap:16px;padding:0 16px;font-size:15px}
.ml-grid{display:grid;grid-template-columns:repeat(2,6px);gap:3px}.ml-grid i{width:6px;height:6px;background:#fff;border-radius:1px}
.ml-search{width:440px;height:32px;border-radius:6px;background:#fff;color:#555;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:13.5px;margin-left:120px}
.ml-top .xl-av{margin-left:auto}
.ml-folders{position:absolute;left:0;top:48px;width:190px;bottom:0;background:#f5f5f5;padding:14px 10px;font-size:13.5px;color:#333}
.ml-folders div{height:32px;display:flex;align-items:center;padding:0 12px;border-radius:5px}
.ml-folders .nm{background:#0f6cbd;color:#fff;font-weight:600;margin-bottom:10px;justify-content:center}
.ml-folders .on{background:#dce9f7;font-weight:600}
.ml-folders b{margin-left:auto;color:#0f6cbd;font-weight:700}
.ml-list{position:absolute;left:190px;top:48px;width:390px;bottom:0;border-right:1px solid #e3e3e3;overflow:hidden}
.ml-lh{height:40px;display:flex;align-items:center;gap:18px;padding:0 16px;font-size:13.5px;font-weight:700;border-bottom:1px solid #eee}
.ml-lh span{font-weight:400;color:#666}
.mi{position:relative;height:70px;padding:12px 16px 0 20px;border-bottom:1px solid #f0f0f0;font-size:13px}
.mi b{display:block;font-size:13.5px}
.mi span{display:block;color:#555;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:280px}
.mi em{position:absolute;right:14px;top:13px;font-style:normal;color:#777;font-size:12px}
.mi .clip{position:absolute;right:16px;top:38px;font-style:normal;font-size:13px}
.mi.sel{background:#e6f0fb;box-shadow:inset 3px 0 0 #0f6cbd}
.ml-read{position:absolute;left:580px;top:48px;right:0;bottom:0;padding:24px 30px}
.mr-s{font-size:20px;font-weight:700;color:#1a1a1a}
.mr-f{display:flex;align-items:center;gap:12px;margin-top:16px;font-size:13.5px}
.mr-f .av{width:36px;height:36px;border-radius:50%;background:#b45309;color:#fff;display:grid;place-items:center;font-weight:700}
.mr-f small{display:block;color:#666;font-size:12.5px;margin-top:2px}
.mr-att{margin-top:18px;width:300px;height:56px;border:1px solid #d6d6d6;border-radius:8px;display:flex;align-items:center;gap:12px;padding:0 12px;font-size:13px}
.mr-att .pdf{width:32px;height:38px;border-radius:4px;background:#fde6e3;color:#b4232c;font-size:10px;font-weight:800;display:grid;place-items:center}
.mr-att small{display:block;color:#777}
.mr-b{margin-top:18px;font-size:14px;color:#333;line-height:1.5;width:500px}
.mr-q{margin-top:18px;border-left:3px solid #d6d6d6;padding-left:14px}.mr-q i{display:block;height:10px;border-radius:5px;background:#ececec;margin-bottom:11px;width:470px}.mr-q i.s{width:300px}
.mr-prev{position:absolute;left:60px;top:150px;width:460px;height:420px;border-radius:10px;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.28);border:1px solid #ddd;padding:16px;opacity:0;transform-origin:30% 0}
.pv-h{font-size:13.5px;font-weight:700}.pv-l{font-size:12.5px;color:#0f6cbd;margin:8px 0 18px}
.mr-prev i{display:block;height:14px;border-radius:7px;background:#eef0f3;margin-bottom:16px}.mr-prev i:nth-of-type(2){width:70%}.mr-prev i:nth-of-type(4){width:50%}
/* question bubbles */
.qb{position:absolute;width:400px;height:86px;border-radius:16px;background:rgba(255,255,255,.97);box-shadow:0 26px 60px rgba(0,0,0,.4),0 4px 12px rgba(0,0,0,.2);display:flex;align-items:center;gap:14px;padding:0 18px;font-family:Inter,sans-serif;color:#202b3b;opacity:0}
.qb .av{width:42px;height:42px;border-radius:50%;color:#fff;display:grid;place-items:center;font-size:13px;font-weight:750;flex-shrink:0}
.qb b{display:block;font-size:15.5px;font-weight:650;white-space:nowrap}
.qb small{display:block;font-size:12.5px;color:#4f5a6a;margin-top:4px}
.qb .ur{width:11px;height:11px;border-radius:50%;background:#e5484d;box-shadow:0 0 0 4px rgba(229,72,77,.16);flex-shrink:0;margin-left:auto}
.ihead{position:absolute;left:0;top:930px;width:1920px;text-align:center;opacity:0}
.ihead .h1{font-size:64px}
`;
