// Walks the real dashboard through script.js and saves a picture of every state, plus cursor, zoom and highlight positions.
// Usage: node capture.js [scale=1.5] [outDir=work/plates]   The client's file in source/ is only read.
// Everything that differs from the client's file is in this script: DATA, STORE (shop front) and TIDY (wording, customer view).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const SCALE=+(process.argv[2]||1.5),OUT=path.resolve(process.argv[3]||path.join(__dirname,'work/plates')),W=1440,H=810;
const script=require('./script.js');fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});

const DATA=()=>{ // consistent sample data for the story
 const inv=n=>db.invoices.find(i=>i.id==='INV-2026-'+n),ord=n=>db.orders.find(o=>o.id==='ORD-2026-'+n),lst=n=>db.listings.find(l=>l.name===n);
 const I=(n,product,qty,price,issued,due,status,paidDate)=>Object.assign(inv(n),{product,qty,amount:qty*price,cost:+(qty*price*.8).toFixed(2),issued,due,status,paidDate,frequency:'Monthly'});
 I(401,'Microsoft 365 Business Premium',20,22,'11/11/2026','11/25/2026','Paid','11/14/2026');I(402,'Microsoft 365 Business Standard',25,12.5,'10/27/2026','11/10/2026','Overdue');
 I(403,'Acronis Cyber Protect',30,12,'11/11/2026','11/25/2026','Unpaid');I(404,'Microsoft 365 Business Premium',35,22,'11/12/2026','11/26/2026','Unpaid');
 I(405,'Microsoft 365 Business Standard',40,12.5,'11/02/2026','11/16/2026','Paid','11/09/2026');I(406,'Acronis Cyber Protect',45,12,'11/02/2026','11/16/2026','Paid','11/10/2026');
 Object.assign(inv(423),{qty:5,amount:32.4,cost:24,issued:'11/12/2026',product:'M365 Business Basic'});
 [401,402,403,404,405,406].forEach((n,i)=>inv(n).orderNo='ORD-2026-0'+(20+i));
 Object.assign(lst('M365 Business Basic'),{price:6,cost:4.8});Object.assign(ord('034'),{unitNet:6,amount:12.96,issued:'11/16/2026',due:'11/16/2026'});
 Object.assign(ord('032'),{customer:'Pacific Crest IT',org:'Racknap Easy',issued:'11/16/2026',due:'11/16/2026'});
 ord('031').issued=ord('031').due='11/13/2026';ord('030').issued=ord('030').due='11/16/2026';
 Object.assign(db.quotes.find(q=>q.id==='QT-2026-015'),{customer:'Cascade Cloud Services'});
 Object.assign(lst('Microsoft 365 Copilot'),{market:'No',price:28,cost:24});
 state.size=20;state.hidden={subscriptions:['identifier','customer']};db.customers.find(c=>c.name==='Lakeshore Realty').subscriptions=2;
 db.cmsLayout.header=['Acronis Cyber Cloud','Google Cloud','Microsoft 365'].map(n=>db.cms.find(p=>p.name===n).id); // Veeam joins the menu in the video
 // the app's sync only refreshes the status; for the video the first Veeam sync also brings in its (sample) plans
 window.SYNCED=v=>{if(v.name==='Veeam'&&!products.some(p=>p.vendor==='Veeam'))products.unshift(...[['Veeam Backup for Microsoft 365','VEEAM-M365','VBM-365',4],['Veeam Backup for Salesforce','VEEAM-SFDC','VBS-SFC',5],['Veeam Backup for Entra ID','VEEAM-ENTRA','VBE-ENT',1.5],['Veeam Data Cloud Vault','VEEAM-VAULT-1TB','VDC-VLT',14],['Veeam ONE','VEEAM-ONE','V1-MON',6],['Veeam Recovery Orchestrator','VEEAM-VRO','VRO-DR',20]].map((p,i)=>({id:'PLN-10'+i,name:p[0],vendor:'Veeam',category:'Backup',plan:p[1],sku:p[2],price:p[3],term:'12 months',frequency:'Monthly',status:'Available',org:'Racknap Easy'})))};
 const ms=db.cms.find(p=>p.name==='Microsoft 365');ms.body='Microsoft 365 plans for teams of every size.';
};
const STORE=()=>{ // customer-facing shop front in the D2 look, fed by the app's own listings, prices and menu
 const css=document.createElement('style');css.textContent=`.sf{position:fixed;inset:0;background:#faf8f7;z-index:99999;font-family:Inter,system-ui,sans-serif;color:#211e1e;overflow:hidden}
.sf-top{height:72px;background:#fff;border-bottom:1px solid #ece7e4;display:flex;align-items:center;padding:0 40px;gap:30px}.sf-top img{height:46px}.sf-nav{display:flex;gap:24px;font-size:14px;font-weight:500;margin-right:auto;padding:8px}.sf-user{font-size:13px;font-weight:600;display:flex;gap:10px;align-items:center}.sf-user i{width:32px;height:32px;border-radius:50%;background:#ffe9df;color:#c2491a;display:grid;place-items:center;font-style:normal;font-size:12px}.sf-cartn{font-size:14px;font-weight:500}.sf-cartn b{background:#f06023;color:#fff;border-radius:10px;padding:1px 7px;font-size:12px;margin-left:4px}
.sf-hero{margin:24px 40px 18px;padding:26px 34px;border-radius:16px;background:linear-gradient(100deg,#ffe6da,#ffc9ae)}.sf-hero small{color:#c2491a;font-weight:700;letter-spacing:.12em;font-size:11px}.sf-hero h1{font-size:28px;margin:6px 0 4px;letter-spacing:-.02em}.sf-hero p{margin:0;color:#6b5a53;font-size:14px}
.sf-cats{display:flex;gap:10px;margin:0 40px 18px}.sf-cats button{border:1px solid #e6dfdb;background:#fff;border-radius:20px;padding:8px 18px;font:500 13px Inter,system-ui;min-height:0;color:#211e1e}.sf-cats button.on{background:#211e1e;color:#fff}
.sf-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin:0 40px}.sf-card{background:#fff;border:1px solid #ece7e4;border-radius:14px;padding:18px;box-shadow:0 8px 24px rgba(33,30,30,.05)}.sf-card .t{width:38px;height:38px;border-radius:9px;color:#fff;display:grid;place-items:center;font-weight:700;font-size:13px;margin-bottom:10px}.sf-card h3{font-size:15px;margin:0 0 2px;white-space:nowrap}.sf-card small{color:#857a75;font-size:12px}.sf-card strong{display:block;font-size:24px;margin:10px 0 0;letter-spacing:-.02em}.sf-card button,.sf-cart .go{width:100%;margin-top:12px;background:#f06023;color:#fff;border:0;border-radius:8px;padding:10px;font:600 13px Inter,system-ui;justify-content:center}.sf-card button:hover,.sf-cart .go:hover{background:#d95117}
.sf-shade{position:absolute;inset:0;background:rgba(33,30,30,.28)}.sf-cart{position:absolute;right:0;top:0;bottom:0;width:420px;background:#fff;padding:32px;box-shadow:-20px 0 60px rgba(33,30,30,.18)}.sf-cart h2{font-size:22px;margin:0 0 24px}.sf-li{display:flex;gap:14px;align-items:center;margin-bottom:22px}.sf-li .t{width:44px;height:44px;border-radius:10px;color:#fff;display:grid;place-items:center;font-weight:700}.sf-li small{color:#857a75;display:block;margin-top:3px}.sf-cart label{display:block;font-size:13px;color:#6b5a53;margin-bottom:22px}.sf-cart input{display:block;width:110px;margin-top:7px;font-size:16px;padding:10px 12px;border:1px solid #ddd3ce;border-radius:8px}.sf-sum{border-top:1px solid #ece7e4;padding-top:16px}.sf-sum div{display:flex;justify-content:space-between;padding:7px 0;font-size:14px;color:#6b5a53}.sf-sum div:last-child{font-size:18px;font-weight:700;color:#211e1e}.sf-sum div:last-child b{color:#f06023}.sf-ok{text-align:center;padding-top:130px}.sf-ok i{display:grid;place-items:center;width:72px;height:72px;border-radius:50%;background:#e5f6ec;color:#1e8a4c;font-size:34px;margin:0 auto 20px;font-style:normal}.sf-ok p{color:#6b5a53;font-size:14px;line-height:1.6}
.wk-pay{display:flex;justify-content:space-between;align-items:center;border:1.5px solid #f06023;background:#fff6f2;border-radius:10px;padding:14px 16px;margin-top:16px;font-size:14px}.wk-pay small{display:block;color:#6b7280;margin-top:3px}`;document.head.append(css);
 const COL={Microsoft:'#2b6cb8',Google:'#2f8f4e',Acronis:'#14508c',Wasabi:'#3a9d5d',Veeam:'#00a651'},cat=l=>products.find(p=>p.name===l.name)?.category||'Productivity';
 let c='All',cart=null,done=false;const tile=l=>`<span class="t" style="background:${l.name.includes('Copilot')?'#7a4cc2':COL[l.vendor]||'#555'}">${esc(l.name.replace(/^(Microsoft 365|Veeam( Backup for)?) /,'').slice(0,2))}</span>`;
 const draw=()=>{let el=document.querySelector('.sf');if(!el){el=document.createElement('div');el.className='sf';document.body.append(el)}
  const items=db.listings.filter(l=>l.market==='Yes'&&l.status==='Active'&&(c==='All'||cat(l).includes(c)));
  const total=cart?cart.price*cart.qty:0;
  el.innerHTML=`<div class="sf-top"><img src="${brandLogo}"><div class="sf-nav">${db.cmsLayout.header.map(id=>`<span>${esc(db.cms.find(p=>p.id===id).name)}</span>`).join('')}</div><span class="sf-cartn">Cart${cart?' <b>1</b>':''}</span><span class="sf-user"><i>MB</i>Maya Brooks<br>Hudson Trading Co.</span></div>
  <div class="sf-hero"><small>MARKETPLACE</small><h1>Cloud software for your team</h1><p>Choose a plan, set your licenses, and manage everything from one account.</p></div>
  <div class="sf-cats">${['All','Productivity','Security','Storage','Backup'].map(k=>`<button data-sf="cat:${k}" class="${c===k?'on':''}">${k}</button>`).join('')}</div>
  <div class="sf-grid">${items.map(l=>`<div class="sf-card">${tile(l)}<h3>${esc(l.name)}</h3><small>${esc(l.vendor)}</small><strong>${money(l.price)}</strong><small>per license / month</small><button data-sf="add:${esc(l.name)}">Add to cart</button></div>`).join('')}</div>
  ${cart?`<div class="sf-shade"></div><div class="sf-cart">${done?`<div class="sf-ok"><i>✓</i><h2>Order placed</h2><p>${cart.qty} licenses of ${esc(cart.name)}<br>We'll confirm as soon as it's approved.</p></div>`:`<h2>Your cart</h2><div class="sf-li">${tile(cart)}<div><strong>${esc(cart.name)}</strong><small>${money(cart.price)} per license / month</small></div></div><label>Licenses<input id="sfQty" value="${cart.qty}"></label><div class="sf-sum"><div><span>Commitment</span><b>12 months</b></div><div><span>Billing</span><b>Monthly</b></div><div><span>Monthly total</span><b id="sfTot">${money(total)}</b></div></div><button class="go" data-sf="order">Place order</button>`}</div>`:''}`};
 window.SF={open(){draw()},close(){document.querySelector('.sf')?.remove()}};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-sf]')?.dataset.sf;if(!a)return;const [k,v]=a.split(':');
  if(k==='cat')c=v;if(k==='add')cart={...db.listings.find(l=>l.name===v),qty:1};
  if(k==='order'){done=true;const u=clientOf('Hudson Trading Co.');db.orders.unshift({id:nid('ORD'),name:cart.name,customer:u.name,amount:cart.price*cart.qty,qty:cart.qty,unitNet:cart.price,taxRate:0,status:'Pending',fulfillment:'Pending',owner:'You',org:u.org,issued:'11/17/2026',due:'11/17/2026'})}
  draw()});
 document.addEventListener('input',e=>{if(e.target.id==='sfQty'){cart.qty=+e.target.value||0;document.getElementById('sfTot').textContent=money(cart.qty*cart.price)}});
 // what the app's own "retry provisioning" does on success, for the order in the story
 window.PROVISION=()=>{const o=db.orders.find(o=>o.id===state.screen.id),q=o.items[0],unit=q.price*(1-q.discount/100);o.fulfillment='Provisioned';const sid=nid('SUB');
  db.subscriptions.unshift({id:sid,name:o.name,customer:o.customer,qty:o.qty,price:unit,term:'12 months',frequency:'Monthly',renewal:'11/17/2027',status:'Active',auto:'On',org:o.org,scheduled:'',order:o.id,identifier:'lakeshorerealty.example.com'});
  db.invoices.unshift({id:nid('INV'),customer:o.customer,name:o.customer,product:o.name,qty:o.qty,amount:o.amount,cost:q.cost*o.qty,status:'Unpaid',issued:'11/17/2026',due:'12/17/2026',org:o.org,order:o.id,orderNo:o.id,frequency:'Monthly'});o.subscription=sid;render()};
 window.CUSTOMER=()=>{db.dashboardRanges={};state.role='Customer admin';state.org='Lakeshore Realty';state.listStatus='';state.openModule=undefined;state.hidden={subscriptions:['identifier','customer'],orders:['customer','owner'],invoices:['customer']};navigate('overview')};
 window.ADMIN=()=>{state.role='Distributor admin';state.org='All organizations';state.hidden={subscriptions:['identifier','customer']};state.openModule=undefined;navigate('overview')};
};
const TIDY=()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 $$('.info').forEach(e=>{if(/idempotency/.test(e.textContent))e.textContent='The same request is sent again. No new order is created.';else if(/prototype|demo|No money|No purchase|eligib/i.test(e.textContent))e.remove()});
 $$('#modal .review *, #modal p, #modal small').forEach(e=>{if(!e.children.length&&/prototype assumption/.test(e.textContent))e.textContent='24%';if(!e.children.length&&/demo snapshot/.test(e.textContent))e.textContent='Choose a reporting period.'});
 $('[name=retryResult]')?.closest('.field')?.remove2?.();const rr=$('[name=retryResult]');if(rr)rr.closest('.field,label,div').style.display='none';
 $$('.rc-help,.footer-note').forEach(e=>e.style.display='none');
 $$('.badge').forEach(b=>{if(b.textContent.trim()==='Unpaid')b.classList.add('amber')});
 $$('#tableArea tbody tr').forEach(r=>{const id=r.querySelector('[data-select]')?.dataset.select,c=r.querySelector('.cell-sub'),i=db.invoices.find(i=>i.id===id);if(c&&i&&i.product)c.textContent=i.product});
 if(state.role!=='Customer admin')return;
 $$('.profile-initials').forEach(e=>e.textContent='AT');$$('.identity strong').forEach(e=>e.textContent='Andrew Taylor');$$('.banner,.scope-banner,.eyebrow,[data-header-drop=quick],[data-action="new:quote"],[data-action=x-subBill],[data-action=x-reference],[data-action=rangeExport],[data-action="notifications"],#plannedForm').forEach(e=>e.remove());
 $$('.sheet-data div').forEach(d=>{const t=d.children[0]?.textContent;if(['Customer EIN','Seller EIN'].includes(t))d.remove();if(t==='Commercial status')d.children[0].textContent='Approval';if(t==='Business unit')d.children[0].textContent='Provider'});
 const tree=$('.left-rail .module-tree');if(tree&&!tree.dataset.c){tree.dataset.c=1;const p=state.page;tree.innerHTML=[['Dashboard','grid','overview'],['Subscriptions','repeat','subscriptions'],['Orders','bag','orders'],['Invoices','card','invoices'],['Support','help','tickets']].map(([l,i,a])=>`<div class="module-item"><button type="button" class="module-row ${p===a?'is-current':''}" ${p===a?'aria-current="page"':''} data-action="nav:${a}">${icon(i)}<span class="module-label">${l}</span></button></div>`).join('');
  const crumb=$('.module-crumb');if(crumb){const n={overview:'Dashboard',subscriptions:'Subscriptions',orders:'Orders',invoices:'Invoices',tickets:'Support'}[p];crumb.innerHTML=`<span aria-current="page">${n}</span>`}
  const h=$('#main h1'),T={subscriptions:'My subscriptions',orders:'My orders',invoices:'My invoices',tickets:'Support'};if(h&&!state.screen&&T[p])h.textContent=T[p];
  if(p==='overview'){const subs=db.subscriptions.filter(s=>s.customer==='Lakeshore Realty'),due=db.invoices.filter(i=>i.customer==='Lakeshore Realty'&&i.status!=='Paid'),m=money,sum=subs.reduce((a,s)=>a+s.qty*s.price,0),owed=due.reduce((a,i)=>a+i.amount,0);
   h.textContent='Welcome back, Andrew';[['Monthly spend',m(sum)],['Active subscriptions',subs.length],['Renewals due','1'],['Amount due',m(owed)]].forEach(([l,v],i)=>{const s=$$('.stat')[i];s.querySelector('.stat-label').textContent=l;s.querySelector('.stat-value').textContent=v;s.querySelector('.stat-foot')?.remove()});
   const [rev,ren]=$$('.grid-main .panel'),SP=[['Jun 2026',440],['Jul 2026',440],['Aug 2026',440],['Sep 2026',440],['Oct 2026',440],['Nov 2026',sum]];
   rev.querySelector('h2').textContent='Spend by month';rev.querySelector('.panel-head p')?.remove();rev.querySelector('.panel-body').innerHTML=`<strong class="period-total">${m(SP.reduce((a,r)=>a+r[1],0))}</strong><div class="period-bars">`+SP.map(([l,n])=>`<div><span>${l}</span><i><b style="width:${n/sum*100}%"></b></i><strong>${m(n)}</strong></div>`).join('')+'</div>';
   ren.querySelector('h2').textContent='Upcoming renewals';ren.querySelector('.panel-body').innerHTML='<strong class="period-total">'+subs.length+' subscriptions</strong>'+subs.slice().sort((a,b)=>a.id===subs[0].id?1:-1).map(s=>`<div class="activity-item"><span>${esc(s.name)}</span><small class="time">${s.renewal}</small></div>`).join('');
   $('.bottom-grid')?.remove();$('.block-tabs')?.remove();const rows=[...due.map(i=>['Invoice due',i.product,i.id,i.due,'View invoice']),['Renewal','Microsoft 365 Business Premium','SUB-82768','11/28/2026','Review renewal']];
   const at=$('.table-wrap');at.querySelector('thead tr').innerHTML=['Issue','Product','Record','Date','Next action'].map(t=>`<th>${t}</th>`).join('');at.querySelector('tbody').innerHTML=rows.map(r=>'<tr>'+r.slice(0,4).map(c=>`<td>${c}</td>`).join('')+`<td><button type="button" class="small">${r[4]}</button></td></tr>`).join('')}}
 const mt=$('#modal [id=dialog-title]');if(mt){if(/^Subscription/.test(mt.textContent))mt.textContent='Subscription details';if(mt.textContent==='Review payment'){mt.textContent='Pay invoice';const b=$('#modal [data-action^=payConfirm]');b.textContent='Pay '+money(570);$$('#modal .review > div').forEach(d=>{if(/Effect/.test(d.textContent))d.remove()});$('#modal .dialog-body').insertAdjacentHTML('beforeend','<div class="wk-pay"><div><strong>Visa ending in 4242</strong><small>Default payment method</small></div><span>Change</span></div>')}
  $$('#modal .review > div').forEach(d=>{if(/^(Modeled cost|Gross margin)/.test(d.textContent.trim()))d.remove();const l=d.children[0];if(l?.textContent==='Monthly selling price')l.textContent='Monthly price'});}
 if($('#toast').textContent==='Invoice marked paid.')$('#toast').textContent='Payment received. Thank you.';
};
(async()=>{
 let src=fs.readFileSync(path.join(__dirname,'source/RacknapEasy-Dashboard.html'),'utf8');const rep=(a,b,n)=>{const k=src.split(a).length-1;if(k<1||(n&&k!==n))throw Error('patch: '+a.slice(0,50)+' x'+k);src=src.split(a).join(b)};
 rep('const save=()=>localStorage','const __n={ORD:35,INV:424,SUB:82769,QT:16,VEN:8,REQ:101,PLAN:9,PAGE:20,GRP:20,REF:1};function nid(p){const n=__n[p]++;return p+(["ORD","QT","INV"].includes(p)?"-2026-"+String(n).padStart(3,"0"):"-"+String(n).padStart(2,"0"))}\nwindow.__x=c=>eval(c);\nconst save=()=>localStorage',1);
 rep("const uniqueId=prefix=>","const uniqueId=prefix=>nid(prefix);const __u=prefix=>",1);
 rep("'ORD-'+Date.now().toString().slice(-7)","nid('ORD')");rep("'SUB-'+Date.now().toString().slice(-7)","nid('SUB')");rep("'INV-'+Date.now().toString().slice(-7)","nid('INV')");
 rep("type.slice(0,3).toUpperCase()+'-'+Date.now().toString().slice(-6)","type==='vendor'?nid('VEN'):type.slice(0,3).toUpperCase()+'-'+Date.now().toString().slice(-6)",1);
 rep("db.orders.unshift({id,created:demoDay,","db.orders.unshift({id,created:demoDay,issued:'11/17/2026',due:'11/17/2026',",1);rep("{orderNo:o.id,taxRate:n.taxRate}","{orderNo:o.id,taxRate:n.taxRate,cost:cents(n.net*.8),due:'12/17/2026'}",1);
 rep("due:'12/17/2026',org:o.org,order:o.id}","due:'12/17/2026',issued:'11/17/2026',product:o.name,qty:o.qty,cost:cents(o.amount*.8),orderNo:o.id,org:o.org,order:o.id}",1);
 rep("v.status='Connected';v.sync=","v.status='Connected';window.SYNCED?.(v);v.sync=",1);
 rep('11/17/2026 · This session','11/17/2026 · 10:00 AM ET');
 rep("const canFinance=()=>[","const canFinance=()=>['Customer admin',",1); // lets the customer pay an invoice
 const work=path.join(__dirname,'work');fs.mkdirSync(work,{recursive:true});fs.writeFileSync(path.join(work,'app.html'),src);
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SCALE,timezoneId:'America/New_York'});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
 p.setDefaultTimeout(4000);await p.clock.setFixedTime(new Date('2026-11-17T15:00:00Z'));await p.goto('file://'+path.join(work,'app.html'));await p.waitForTimeout(500);
 const x=c=>p.evaluate(c=>{const r=__x(c);return ['string','number'].includes(typeof r)?r:undefined},c);
 await x('('+DATA+')()');await x('('+STORE+')()');await x("navigate('overview')");
 await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important;scroll-behavior:auto!important}::-webkit-scrollbar{width:0;height:0}#main:focus,h1:focus{outline:none!important}'});
 let last=null,count=0;const seen={};
 const shot=async()=>{await x('('+TIDY+')()');const buf=await p.screenshot({type:'jpeg',quality:94});const h=crypto.createHash('md5').update(buf).digest('hex');if(!seen[h]){seen[h]='p'+String(++count).padStart(4,'0');fs.writeFileSync(path.join(OUT,seen[h]+'.jpg'),buf)}return last=seen[h]};
 const loc=async sel=>{const l=p.locator(sel);const n=await l.count();for(let i=0;i<n;i++)if(await l.nth(i).isVisible())return l.nth(i);throw Error('not visible: '+sel)};
 const box=async sel=>{const r=await (await loc(sel)).boundingBox();return [r.x,r.y,r.width,r.height].map(v=>Math.round(v*10)/10)};
 const vis=r=>{const a=Math.max(0,r[0]),t=Math.max(0,r[1]),c=Math.min(W,r[0]+r[2]),d=Math.min(H,r[1]+r[3]);return [a,t,Math.max(1,c-a),Math.max(1,d-t)]};
 const scrollTo=async(y1,ev)=>{const y0=await p.evaluate(()=>scrollY),mx=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);y1=Math.max(0,Math.min(mx,Math.round(y1)));if(Math.abs(y1-y0)<4)return;const n=Math.max(10,Math.min(24,Math.round(Math.abs(y1-y0)/28))),ids=[];for(let i=1;i<=n;i++){const u=i/n,e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;await p.evaluate(y=>scrollTo(0,y),y0+(y1-y0)*e);ids.push(await shot())}ev.push({k:'scroll',ids})};
 const reach=async(sel,ev)=>{ // bring a target into view first
  if(await p.evaluate(()=>document.querySelector('#modal')?.open||!!document.querySelector('.sf'))){await (await loc(sel)).scrollIntoViewIfNeeded();const q=last;if(await shot()!==q)ev.push({k:'plate',id:last,fade:.2});return}
  const r=await box(sel);const inRail=await (await loc(sel)).evaluate(e=>!!e.closest('.left-rail,.app-header'));if(inRail){await (await loc(sel)).scrollIntoViewIfNeeded();const q=last;if(await shot()!==q)ev.push({k:'plate',id:last,fade:.2});return}if(r[1]<90||r[1]+Math.min(r[3],400)>H-30)await scrollTo(await p.evaluate(()=>scrollY)+r[1]-(r[3]>400?100:H/2-r[3]/2),ev)};
 const go=async(sel,ev)=>{await reach(sel,ev);const r=await box(sel),X=Math.min(r[0]+r[2]*.5,r[0]+r[2]-6),Y=r[1]+r[3]*.55;await p.mouse.move(X,Y);await p.waitForTimeout(30);const q=last;await shot();ev.push({k:'move',x:X,y:Y,hover:last!==q?last:undefined})};
 const click=async(sel,ev,wait=120)=>{await p.evaluate(()=>{const a=document.activeElement;if(a?.name==='query')a.blur()}); // the app redraws its plan list on blur, which would swallow this click
  await go(sel,ev);{const m=ev.at(-1);const hit=await (await loc(sel)).evaluate((e,[x,y])=>{const t=document.elementFromPoint(x,y);return !!t&&(e.contains(t)||t.contains(e)&&t.tagName==='LABEL')},[m.x,m.y]);if(!hit)throw Error('covered: '+sel)}await p.mouse.down();await p.mouse.up();await p.waitForTimeout(wait);ev.push({k:'click',id:await shot()})};
 const run=async st=>{const ev=[];
  if(st.z===0)ev.push({k:'zoom',r:null});
  if(st.x){await x(st.x);await p.waitForTimeout(60);const q=last;await shot();if(q!==last)ev.push({k:st.cut?'cut':'plate',id:last,fade:.3,url:st.url})}
  if(st.hs){const l=await loc('.table-wrap'),ids=[];const mx=await l.evaluate(e=>e.scrollWidth-e.clientWidth);for(let i=1;i<=20;i++){const u=i/20;await l.evaluate((e,v)=>e.scrollLeft=v,mx*(u*u*(3-2*u)));ids.push(await shot())}ev.push({k:'scroll',ids})}
  if(st.s!==undefined){if(st.s===0)await scrollTo(0,ev);else{const r=await box(st.s);if(r[3]>H-150||r[1]+r[3]>H-20||r[1]<80)await scrollTo(await p.evaluate(()=>scrollY)+r[1]-Math.max(90,(H-r[3])/2+20),ev)}}
  if(st.m)await go(st.m,ev);
  if(st.c)await click(st.c,ev,st.wait);
  if(st.v){await go(st.v[0],ev);const l=await loc(st.v[0]);if(await l.evaluate(e=>e.tagName)==='SELECT')await l.selectOption(st.v[1]);else await l.fill(st.v[1]);await p.waitForTimeout(80);ev.push({k:'click',id:await shot()})}
  if(st.f){const f=path.join(work,'veeam-price-list.csv');fs.writeFileSync(f,'name,sku,price\nVeeam Backup for Microsoft 365,VBM-365,4\nVeeam Backup for Salesforce,VBS-SFC,5\nVeeam Backup for Entra ID,VBE-ENT,1.5\n');await go(st.f[0],ev);await (await loc(st.f[0])).setInputFiles(f);await p.waitForTimeout(80);ev.push({k:'click',id:await shot()})}
  if(st.t){const [sel,txt]=st.t;await click(sel,ev);const l=await loc(sel);if(await l.inputValue()){await l.fill('');await shot()}const ids=[];for(let i=1;i<=txt.length;i++){await p.keyboard.type(txt[i-1]);ids.push(await shot())}ev.push({k:'type',ids})}
  if(st.h){await reach(st.h,ev);ev.push({k:'hl',r:vis(await box(st.h))})}
  if(st.z){await p.waitForTimeout(30);ev.push({k:'zoom',r:vis(await box(st.z))})}
  return ev};
 const out={W,H,start:await shot(),chapters:[]};let bad=0;
 for(const c of script){const ch={name:c.ch,line:c.line,first:last,beats:[]};for(const bt of c.beats){const steps=[];for(const d of bt.do){const ev=[];for(const s of [].concat(d)){try{ev.push(...await run(s))}catch(e){bad++;console.log('FAIL',c.ch,'|',bt.cap[1],'|',JSON.stringify(s).slice(0,140),'|',e.message.split('\n')[0].slice(0,160));await p.screenshot({path:path.join(work,'fail.png')});if(process.env.FAST){await b.close();process.exit(1)}}}steps.push(ev)}
   // toast disappears before the next beat
   if(await p.evaluate(()=>getComputedStyle(document.querySelector('#toast')).display!=='none')){await p.evaluate(()=>{document.querySelector('#toast').style.display='none'});const q=last;await shot();if(q!==last)steps.push([{k:'plate',id:last,fade:.3,tail:1}])}
   ch.beats.push({say:bt.say,cap:bt.cap,steps})}out.chapters.push(ch)}
 fs.writeFileSync(path.join(work,'timeline.json'),JSON.stringify(out));console.log('plates',count,'failures',bad);await b.close();process.exit(bad?1:0)})();
