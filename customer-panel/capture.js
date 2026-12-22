// Walks the real dashboard in its "Customer admin" role and saves each screen as a DOM snapshot (screens.js).
// Usage: node capture.js        The client's file in source/ is only read, never edited.
// Everything that differs from the client's file is in this script: sample data (DATA) and customer wording (tidy).
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
const DATA=()=>{
 const L='Lakeshore Realty',G='Great Lakes Cloud',M='Microsoft 365 Business Premium',A='Acronis Cyber Protect',C='Microsoft 365 Copilot',W='Wasabi Hot Cloud Storage';
 const sub=(id,name,qty,price,renewal)=>({id,name,customer:L,qty,price,term:'12 months',frequency:'Monthly',renewal,status:'Active',auto:'On',org:G,scheduled:'',identifier:'lakeshorerealty.example.com'});
 const ord=(id,name,qty,price,issued,fulfillment)=>({id,name,customer:L,qty,amount:+(qty*price).toFixed(2),status:'Approved',fulfillment,owner:'You',org:G,issued,due:issued});
 const inv=(n,product,qty,price,issued,due,status,paidDate)=>({id:'INV-2026-'+n,name:L,customer:L,product,qty,amount:+(qty*price).toFixed(2),issued,due,status,paidDate,frequency:'Monthly',org:G,reference:'REF-'+(20260000+n)});
 return {
  subscriptions:[sub('SUB-82768',M,20,22,'11/28/2026'),sub('SUB-82741',A,20,12,'12/15/2026'),sub('SUB-82790',W,10,6.99,'08/03/2027'),sub('SUB-82803',C,5,30,'11/10/2027')],
  orders:[ord('ORD-2026-032',C,5,30,'11/10/2026','Provisioned'),ord('ORD-2026-019',W,10,6.99,'08/03/2026','Provisioned'),ord('ORD-2025-131',A,20,12,'12/15/2025','Provisioned'),ord('ORD-2025-118',M,20,22,'11/28/2025','Provisioned')],
  invoices:[inv(401,M,20,22,'11/11/2026','11/25/2026','Unpaid'),inv(400,C,5,30,'11/10/2026','11/24/2026','Paid','11/12/2026'),inv(399,A,20,12,'11/04/2026','11/18/2026','Paid','11/09/2026'),inv(398,W,10,6.99,'11/03/2026','11/17/2026','Paid','11/09/2026'),inv(364,M,20,22,'10/11/2026','10/25/2026','Paid','10/20/2026'),inv(363,A,20,12,'10/04/2026','10/18/2026','Paid','10/12/2026'),inv(362,W,10,6.99,'10/03/2026','10/17/2026','Paid','10/12/2026')],
 }};
// monthly spend that follows from the order dates above
const SPEND=[['Jun 2026',680],['Jul 2026',680],['Aug 2026',749.9],['Sep 2026',749.9],['Oct 2026',749.9],['Nov 2026',899.9]];

(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'source/RacknapEasy-Dashboard.html'),'utf8'),k='const save=()=>localStorage';
 if(src.split(k).length!==2)throw Error('hook point not found');
 const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'cap-')),'app.html');fs.writeFileSync(tmp,src.replace(k,'window.__x=c=>eval(c);\n'+k));
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>{throw e});
 await p.goto('file://'+tmp);await p.waitForTimeout(500);
 const x=c=>p.evaluate(c=>{const r=__x(c);return typeof r==='string'?r:undefined},c),S={};
 await x(`Object.assign(db,${JSON.stringify(DATA())});state.role='Customer admin';state.org='Lakeshore Realty';state.hidden={subscriptions:['identifier','customer','scheduled'],orders:['customer','owner'],invoices:['customer']}`);
 // customer-facing wording and navigation, applied to every page
 const tidy=(nav,title)=>p.evaluate(({nav,title})=>{
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];document.activeElement?.blur();
  $('.banner')?.remove();$$('.hdr-panel,.eyebrow,.footer-note,.open-left-menu').forEach(e=>e.remove());
  $$('.profile-initials').forEach(e=>e.textContent='AT');$('.identity strong').textContent='Andrew Taylor';
  $('[data-header-drop=org] .hdr-label').textContent='Lakeshore Realty';
  const ic=n=>__x(`icon('${n}')`);
  $('.module-tree').innerHTML=[['Dashboard','grid'],['Subscriptions','repeat'],['Orders','bag'],['Invoices','card'],['Support','help']].map(([l,i])=>`<div class="module-item"><button type="button" class="module-row ${l===nav?'is-current':''}" ${l===nav?'aria-current="page"':''} data-nav="${l}">${ic(i)}<span class="module-label">${l}</span></button></div>`).join('');
  $$('[data-action=x-subBill],[data-action=x-reference],[data-action^="detail:customers"],[data-action="new:quote"],#plannedForm').forEach(e=>e.remove());
  const crumb=$('.module-crumb');crumb.innerHTML=(title&&title!==nav?`<span>${nav}</span>${ic('arrow')}`:'')+`<span aria-current="page">${title||nav}</span>`;
  // second line of each list row: product or subscription number instead of the customer's own name
  const db=__x('db');$$('#tableArea tbody tr').forEach(r=>{const id=r.querySelector('[data-select]').dataset.select,c=r.querySelector('.cell-sub'),i=db.invoices.find(i=>i.id===id);if(c&&i)c.textContent=i.product;else if(c&&id.startsWith('SUB'))c.textContent=id});
  $$('thead button').forEach(b=>{for(const n of b.childNodes)if(n.nodeType===3)n.data=n.data.replace('Subscription / customer','Subscription').replace('Commercial status','Approval')});
  $$('.badge').forEach(b=>{if(b.textContent==='Unpaid')b.classList.add('amber')});
  const h=$('#main h1');if(h&&title)h.textContent=title;else if(h&&nav!=='Dashboard')h.textContent='My '+nav.toLowerCase();
 },{nav,title});
 const grab=async(name,sel='#app')=>{S[name]=await p.evaluate(sel=>{const s=document.querySelector(sel),c=s.cloneNode(true),d=[...c.querySelectorAll('input,select')];[...s.querySelectorAll('input,select')].forEach((e,i)=>{if(e.tagName==='SELECT')[...d[i].options].forEach((o,j)=>o.toggleAttribute('selected',j===e.selectedIndex));else if(e.type==='checkbox')d[i].toggleAttribute('checked',e.checked);else d[i].setAttribute('value',e.value)});return c.innerHTML},sel);
  const f=process.env.SHOTS;if(f)await p.screenshot({path:path.join(f,name+'.png'),fullPage:sel==='#app'})};

 // dashboard, before and after the payment
 const dash=async(name,due)=>{await x("state.screen=null;navigate('overview')");await tidy('Dashboard');
  await p.evaluate(({due,SPEND})=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],m=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
   $('#main h1').textContent='Welcome back, Andrew';
   [['Monthly spend','899.90'],['Active subscriptions','4'],['Renewals due','1'],['Amount due',due]].forEach(([l,v],i)=>{const s=$$('.stat')[i];s.querySelector('.stat-label').textContent=l;const e=s.querySelector('.stat-value');e.textContent=(i===0||i===3?'$':'')+v;e.id='kpi'+i;s.querySelector('.stat-foot')?.remove();if(i===3)s.id='kpiDue'});
   const [rev,ren]=$$('.grid-main .panel'),mx=899.9;rev.querySelector('h2').textContent='Spend by month';rev.querySelector('.panel-head p')?.remove();
   rev.querySelector('.panel-body').innerHTML=`<strong class="period-total">${m(SPEND.reduce((a,r)=>a+r[1],0))}</strong><div class="period-bars">`+SPEND.map(([l,n],i)=>`<div><span>${l}</span><i><b class="grow" style="width:${n/mx*100}%"></b></i><strong>${m(n)}</strong></div>`).join('')+'</div>';
   ren.querySelector('h2').textContent='Upcoming renewals';ren.querySelector('.panel-body').innerHTML='<strong class="period-total">2 renewals</strong>'+[['Microsoft 365 Business Premium','11/28/2026'],['Acronis Cyber Protect','12/15/2026']].map(([n,d])=>`<div class="activity-item"><span>${n}</span><small class="time">${d}</small></div>`).join('')+'<button type="button" class="text-link" style="margin-top:14px">View subscriptions →</button>';
   $('.bottom-grid')?.remove();
   const rows=[['Renewal','Microsoft 365 Business Premium','SUB-82768','11/28/2026','Review renewal'],['Renewal','Acronis Cyber Protect','SUB-82741','12/15/2026','Review renewal']];if(due!=='0.00')rows.unshift(['Invoice due','Microsoft 365 Business Premium','INV-2026-401','11/25/2026','View invoice']);
   const at=$('.table-wrap').closest('.panel');at.querySelector('.tabbar')?.remove();at.querySelector('thead tr').innerHTML=['Issue','Product','Record','Date','Next action'].map(t=>`<th>${t}</th>`).join('');at.querySelector('tbody').innerHTML=rows.map(r=>'<tr>'+r.slice(0,4).map(c=>`<td>${c}</td>`).join('')+`<td><button type="button" class="small">${r[4]}</button></td></tr>`).join('');
  },{due,SPEND});await grab(name)};
 await dash('dash','440.00');
 await x("navigate('subscriptions')");await tidy('Subscriptions');await grab('subs');
 await x("detail('subscriptions','SUB-82768')");await p.evaluate(()=>{const $=s=>document.querySelector('#modal '+s);document.activeElement?.blur();$('h2').textContent='Microsoft 365 Business Premium';$('.dialog-head p').textContent='SUB-82768 · Active';$('.info').remove();$('details').remove();$('[data-action^=renew]').textContent='Manage renewal';
  const r=$('.review');[...r.children].forEach(e=>{const s=e.querySelector('span');if(['Customer','Product'].includes(s.textContent))e.remove();if(s.textContent==='Monthly selling price')s.textContent='Monthly price'});r.lastElementChild.remove()});
 await grab('mSub','#modal');await x('close()');
 await x("navigate('orders')");await tidy('Orders');await grab('orders');
 await x("detail('orders','ORD-2026-032')");await tidy('Orders','Order details');
 await p.evaluate(()=>{for(const d of document.querySelectorAll('.sheet-data div')){if(d.children[0].textContent==='Commercial status')d.children[0].textContent='Approval';if(d.children[0].textContent==='Business unit')d.children[0].textContent='Provider'}const c=[...document.querySelectorAll('#main td')].find(t=>t.textContent==='—');if(c)c.textContent='11/10/2026'});
 await grab('order');
 await x("state.screen=null;navigate('invoices')");await tidy('Invoices');await grab('invoices');
 // the customer role has no "Pay now" button in the client's file, so the button is borrowed from the MSP role
 const invoice=async n=>{await x("state.screen=null;state.role='MSP admin';navigate('invoices');detail('invoices','INV-2026-401')");await tidy('Invoices','Invoice details');
  await p.evaluate(()=>{document.querySelector('.identity small').textContent='Customer admin';for(const d of document.querySelectorAll('.sheet-data div'))if(['Customer EIN','Seller EIN'].includes(d.children[0].textContent))d.remove()});await grab(n)};
 await invoice('invoice');
 // payment window: made for the video from the app's own modal, review grid and buttons
 const pay=(title,sub,body,foot)=>x(`modal(${JSON.stringify(title)},${JSON.stringify(body)},${foot},${JSON.stringify(sub)});document.activeElement.blur()`);
 await pay('Pay invoice','INV-2026-401 · Due 11/25/2026','<div class="paybox"><div class="payamt"><span>Amount due</span><strong>$440.00</strong></div><h3>Payment method</h3><div class="paym" id="pm1"><i><b id="pr1"></b></i><span class="paylogo">CARD</span><div><strong>Visa ending in 4242</strong><small>Expires 08/2029</small></div></div><div class="paym" id="pm2"><i><b id="pr2"></b></i><span class="paylogo">ACH</span><div><strong>Bank account ending in 6789</strong><small>Business checking</small></div></div></div>',"btn('Cancel','close')+btn('<span id=payT1>Pay $440.00</span><span id=payT2>Processing</span>','pay','primary')");
 await grab('mPay','#modal');
 await pay('Payment complete','INV-2026-401 · Lakeshore Realty','<div class="paydone"><div class="tick" id="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><strong>$440.00 paid</strong><p>A receipt was sent to andrew.taylor@lakeshorerealty.example.com</p></div>'+await x("review([['Invoice','INV-2026-401'],['Payment date','11/17/2026'],['Method','Visa ending in 4242'],['Status','Paid']])"),"btn('Download receipt','r','','download')+btn('Done','close','primary')");
 await grab('mDone','#modal');await x('close()');
 await x("Object.assign(db.invoices.find(i=>i.id==='INV-2026-401'),{status:'Paid',paidDate:'11/17/2026'})");await invoice('paid');
 await x("state.role='Customer admin'");await dash('dash2','0.00');
 // CSS as it applies at 1440 px, so the video does not depend on the render size
 const css=await p.evaluate(()=>{const out=[],walk=rs=>{for(const r of rs){if(r instanceof CSSMediaRule){if(matchMedia(r.conditionText).matches)walk(r.cssRules)}else if(r instanceof CSSStyleRule||r instanceof CSSFontFaceRule)out.push(r.cssText)}};for(const s of document.styleSheets)walk(s.cssRules);return out.join('\n')});
 fs.writeFileSync(path.join(__dirname,'screens.js'),'window.APP_CSS='+JSON.stringify(css.replace(/([\s(:,])(\d*\.?\d+)(d?vh|vw)(?=[\s,);])/g,(m,p,n,u)=>p+(n*(u==='vw'?14.4:9))+'px'))+';\nwindow.SCREENS='+JSON.stringify(S).replace(/<\//g,'<\\/')+';\n');
 console.log(Object.keys(S).join(' '),'css',css.length);await b.close()})();
