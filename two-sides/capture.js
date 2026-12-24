// Runs ONE order through the real dashboard as two roles (Customer admin and MSP admin) sharing one database,
// and saves each screen as a DOM snapshot (screens.js). Usage: node capture.js   (SHOTS=dir also saves PNGs)
// The client's file in source/ is only read, never edited. Order approval and invoice creation are the dashboard's own code.
// Made for the video: the customer's Shop page and order window, the payment windows, customer menu and wording (tidy).
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
const W=880,H=720,L='Lakeshore Realty',G='Great Lakes Cloud';
const DATA=()=>{
 const L='Lakeshore Realty',C='Cascade Cloud Services',A='Atlas Consulting',N='Nimbus Labs',G='Great Lakes Cloud',M='Microsoft 365 Business Premium',Y='Acronis Cyber Protect',W='Wasabi Hot Cloud Storage';
 const o=(n,customer,name,qty,price,issued)=>({id:'ORD-2026-0'+n,name,customer,qty,unitNet:price,taxRate:8,amount:+(qty*price*1.08).toFixed(2),status:'Approved',fulfillment:'Provisioned',owner:'Alex Morgan',org:G,issued,due:issued});
 const i=(n,customer,product,qty,price,issued,due)=>({id:'INV-2026-'+n,name:customer,customer,product,qty,taxRate:8,amount:+(qty*price*1.08).toFixed(2),issued,due,status:'Paid',paidDate:due,frequency:'Monthly',org:G,reference:'REF-'+(20260000+n)});
 return {orders:[{...o(40,C,W,40,6.99,'11/16/2026'),fulfillment:'Processing'},o(39,A,Y,15,12,'11/13/2026'),o(37,N,M,12,22,'11/11/2026'),o(33,L,M,20,22,'11/02/2026'),o(28,L,Y,20,12,'10/15/2026')],
 invoices:[{...i(422,C,W,40,6.99,'11/16/2026','11/30/2026'),status:'Unpaid',paidDate:''},i(421,A,Y,15,12,'11/13/2026','11/16/2026'),i(419,N,M,12,22,'11/11/2026','11/13/2026'),i(411,L,M,20,22,'11/02/2026','11/06/2026'),i(398,L,Y,20,12,'10/15/2026','10/21/2026')]};
};
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'source/RacknapEasy-Dashboard.html'),'utf8'),k='const save=()=>localStorage';
 if(src.split(k).length!==2)throw Error('hook point not found');
 const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'cap-')),'app.html');fs.writeFileSync(tmp,src.replace(k,'window.__x=c=>eval(c);\n'+k));
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},timezoneId:'America/Chicago'});p.on('pageerror',e=>{throw e});
 await p.clock.setFixedTime(new Date('2026-11-17T16:00:00Z'));
 await p.goto('file://'+tmp);await p.waitForTimeout(400);
 const x=c=>p.evaluate(c=>{const r=__x(c);return typeof r==='string'?r:undefined},c),S={};
 await x(`Object.assign(db,${JSON.stringify(DATA())});state.railCollapsed=true`);
 const as=r=>x(r==='msp'?`state.role='MSP admin';state.org='${G}';state.hidden={orders:['owner']};state.screen=null`:`state.role='Customer admin';state.org='${L}';state.hidden={orders:['customer','owner'],invoices:['customer']};state.screen=null`);
 const grab=async(name,sel='#app')=>{S[name]=await p.evaluate(sel=>{document.activeElement?.blur();const s=document.querySelector(sel),c=s.cloneNode(true),d=[...c.querySelectorAll('input,select')];[...s.querySelectorAll('input,select')].forEach((e,i)=>{if(e.tagName==='SELECT')[...d[i].options].forEach((o,j)=>o.toggleAttribute('selected',j===e.selectedIndex));else if(e.type==='checkbox')d[i].toggleAttribute('checked',e.checked);else d[i].setAttribute('value',e.value)});return c.innerHTML},sel);
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})};
 const common=()=>p.evaluate(()=>{const $$=s=>[...document.querySelectorAll(s)];$$('.banner,.hdr-panel,.eyebrow,.footer-note,.open-left-menu,#plannedForm').forEach(e=>e.remove());
  $$('.badge').forEach(b=>{if(b.textContent.trim()==='Unpaid')b.classList.add('amber')});
  const db=__x('db');$$('#tableArea tbody tr').forEach(r=>{const id=r.querySelector('[data-select]')?.dataset.select,c=r.querySelector('.cell-sub'),i=db.invoices.find(i=>i.id===id);if(c&&i)c.textContent=i.product})});
 const cust=(nav,title)=>common().then(()=>p.evaluate(({nav,title})=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ic=n=>__x(`icon('${n}')`);
  $$('.profile-initials').forEach(e=>e.textContent='AT');
  $('.module-tree').innerHTML=[['Dashboard','grid'],['Shop','box'],['Orders','bag'],['Invoices','card'],['Support','help']].map(([l,i])=>`<div class="module-item"><button type="button" class="module-row ${l===nav?'is-current':''}" data-nav="${l}">${ic(i)}<span class="module-label">${l}</span></button></div>`).join('');
  $$('[data-action=x-subBill],[data-action=x-reference],[data-action^="detail:customers"]').forEach(e=>e.remove());
  $$('thead button').forEach(b=>{for(const n of b.childNodes)if(n.nodeType===3)n.data=n.data.replace('Commercial status','Approval')});
  $$('.sheet-data div').forEach(d=>{const t=d.children[0];if(t.textContent==='Commercial status')t.textContent='Approval';if(t.textContent==='Business unit')t.textContent='Provider';if(['Customer EIN','Seller EIN'].includes(t.textContent))d.remove()});
  const h=$('#main h1');if(h&&title)h.textContent=title;
 },{nav,title}));
 const msp=()=>common().then(()=>p.evaluate(()=>{for(const d of document.querySelectorAll('.sheet-data div'))if(['Customer EIN','Seller EIN'].includes(d.children[0].textContent))d.remove()}));

 // ---- 1 customer: shop + order window (built from the app's own panels, buttons and catalog)
 await as('cust');await x("navigate('orders')");await cust('Shop','Shop');
 await p.evaluate(()=>{const $=s=>document.querySelector(s),pr=__x('products'),want=['Microsoft 365 Copilot','Microsoft 365 Business Premium','Acronis Cyber Protect','Wasabi Hot Cloud Storage'],d=['AI help across Word, Excel, Outlook and Teams.','Office apps, email and device security.','Backup and cyber protection in one service.','Low-cost cloud storage, no egress fees.'],co=['#7a4cc2','#2b6cb8','#14508c','#2f8f4e'],ini=['Co','M3','Ac','Wa'];
  const h=$('#main .page-heading')||$('#main h1').parentElement.parentElement;h.querySelectorAll('button').forEach(b=>b.remove());while(h.nextElementSibling)h.nextElementSibling.remove();
  h.insertAdjacentHTML('afterend','<div class="shop">'+want.map((n,i)=>{const q=pr.find(q=>q.name===n);return `<section class="panel scard" id="card${i}"><div class="stop"><span class="stile" style="background:${co[i]}">${ini[i]}</span><div><h2>${n}</h2><small>${q.vendor}</small></div></div><p>${d[i]}</p><div class="sfoot"><span><strong>$${q.price.toFixed(2)}</strong><small>per license / month</small></span><button type="button" class="primary">Order</button></div></section>`}).join('')+'</div>')});
 await grab('lShop');
 await p.evaluate(()=>__x("modal")('Place order',`<div class="oitem"><span class="stile" style="background:#7a4cc2">Co</span><div><strong>Microsoft 365 Copilot</strong><small>$30.00 per license / month</small></div></div><div class="oqty"><span>Licenses</span><div class="qbox"><button type="button">−</button><b id="oq">1</b><button type="button" id="oplus">+</button></div></div><div class="review"><div><span>Billing cycle</span><strong>Monthly</strong></div><div><span>Subtotal</span><strong id="osub">$30.00</strong></div><div><span>Sales tax (8%)</span><strong id="otax">$2.40</strong></div><div class="ototal"><span>Total</span><strong id="otot">$32.40</strong></div></div>`,__x("btn('Cancel','close')+btn('Place order','place','primary','check')"),'Lakeshore Realty'));
 await grab('mOrder','#modal');await x('close()');

 // ---- 2 the order exists: pending on both sides
 await as('msp');await x("navigate('orders')");await msp();await grab('rOrders0');
 await x(`db.orders.unshift({id:'ORD-2026-041',name:'Microsoft 365 Copilot',customer:'${L}',amount:324,qty:10,unitNet:30,taxRate:8,status:'Pending',fulfillment:'Pending',owner:'You',org:'${G}',issued:'11/17/2026',due:'11/17/2026'})`);
 const lo=async n=>{await as('cust');await x("navigate('orders');detail('orders','ORD-2026-041')");await cust('Orders','Order details');await grab(n)};
 const ro=async n=>{await as('msp');await x("navigate('orders');detail('orders','ORD-2026-041')");await msp();await grab(n)};
 await lo('lOrder0');
 await as('msp');await x("navigate('orders')");await msp();await grab('rOrders1');
 await ro('rOrder0');
 await p.click('[data-action=x-approve]');await grab('mApprove','#modal');
 await p.click('[data-action=x-approveConfirm]');                       // the dashboard approves the order and creates the invoice
 await ro('rOrder1');await lo('lOrder1');
 const inv=await p.evaluate(()=>{const db=__x('db'),o=db.orders.find(o=>o.id==='ORD-2026-041'),i=db.invoices.find(i=>i.id===o.invoiceId);i.id=o.invoiceId='INV-2026-423';i.due='12/01/2026';i.reference='REF-20260424';return {id:i.id,amount:i.amount,issued:i.issued}});console.log('invoice created by the dashboard:',inv);
 await x("db.orders.find(o=>o.id==='ORD-2026-041').fulfillment='Provisioned'");await ro('rOrder2');await lo('lOrder2');

 // ---- 3 the invoice on both sides
 await as('msp');await x("navigate('invoices')");await msp();await grab('rInvs1');
 await as('cust');await x("navigate('invoices')");await cust('Invoices','My invoices');await grab('lInvs1');
 const ri=async n=>{await as('msp');await x(`navigate('invoices');detail('invoices','${inv.id}')`);await msp();await p.evaluate(()=>document.querySelector('[data-action^="payment:"]')?.remove());await grab(n)};
 // the customer role has no Pay now button in the client's file, so it is borrowed from the MSP role (as in the D7 video)
 const li=async n=>{await as('msp');await x(`navigate('invoices');detail('invoices','${inv.id}')`);await cust('Invoices','Invoice details');await p.evaluate(()=>{const l=[...document.querySelectorAll('.hdr-label')].find(e=>/Great Lakes/.test(e.textContent));if(l)l.textContent='Lakeshore Realty'});await grab(n)};
 await ri('rInv0');await li('lInv0');
 // ---- 4 payment
 const amt='$'+inv.amount.toFixed(2),pay=(t,sub,body,foot)=>x(`modal(${JSON.stringify(t)},${JSON.stringify(body)},${foot},${JSON.stringify(sub)})`);
 await pay('Pay invoice',inv.id+' · Due 12/01/2026',`<div class="paybox"><div class="payamt"><span>Amount due</span><strong>${amt}</strong></div><h3>Payment method</h3><div class="paym" id="pm1"><i><b id="pr1"></b></i><span class="paylogo">CARD</span><div><strong>Visa ending in 4242</strong><small>Expires 08/2029</small></div></div><div class="paym" id="pm2"><i><b id="pr2"></b></i><span class="paylogo">ACH</span><div><strong>Bank account ending in 6789</strong><small>Business checking</small></div></div></div>`,`btn('Cancel','close')+btn('<span id=payT1>Pay ${amt}</span><span id=payT2>Processing</span>','pay','primary')`);
 await grab('mPay','#modal');
 await pay('Payment complete',inv.id+' · '+L,`<div class="paydone"><div class="tick" id="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><strong>${amt} paid</strong><p>Your provider has been notified.</p></div>`+await x("review([['Payment date','11/17/2026'],['Method','Visa ending in 4242'],['Status','Paid']])"),"btn('Done','close','primary')");
 await grab('mDone','#modal');await x('close()');
 await x(`Object.assign(db.invoices.find(i=>i.id==='${inv.id}'),{status:'Paid',paidDate:'11/17/2026'})`);
 await ri('rInv1');await li('lInv1');
 const css=await p.evaluate(()=>{const out=[],walk=rs=>{for(const r of rs){if(r instanceof CSSMediaRule){if(matchMedia(r.conditionText).matches)walk(r.cssRules)}else if(r instanceof CSSStyleRule||r instanceof CSSFontFaceRule)out.push(r.cssText)}};for(const s of document.styleSheets)walk(s.cssRules);return out.join('\n')});
 fs.writeFileSync(path.join(__dirname,'screens.js'),'window.APP_CSS='+JSON.stringify(css.replace(/([\s(:,])(\d*\.?\d+)(d?vh|vw)(?=[\s,);])/g,(m,p,n,u)=>p+(n*(u==='vw'?W:H)/100)+'px'))+';\nwindow.INV='+JSON.stringify(inv)+';\nwindow.SCREENS='+JSON.stringify(S).replace(/<\//g,'<\\/')+';\n');
 console.log(Object.keys(S).join(' '));await b.close()})();
