// Walks the real dashboard through script.js and saves a picture of every state, plus cursor, zoom and highlight positions.
// Usage: node capture.js [scale=1.5] [outDir=work/plates]   The client's file in source/ is only read.
// Everything that differs from the client's file is in this script: DATA (sample data), PORTAL (customer's quote page) and TIDY (wording, customer view).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const SCALE=+(process.argv[2]||1.5),OUT=path.resolve(process.argv[3]||path.join(__dirname,'work/plates')),W=1440,H=810;
const script=require('./script.js');fs.mkdirSync(OUT,{recursive:true});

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
 const QS=[['013','Backup for the new office',2,'Sent',25,'Acronis Cyber Protect',12],['012','Cloud storage add-on',4,'Draft',10,'Wasabi Hot Cloud Storage',6.99],['011','Seat increase for sales',5,'Converted',15,'Microsoft 365 Business Standard',12.5]]; // one example of every stage
 QS.forEach(([n,name,c,status,qty,product,price])=>db.quotes.push({id:'QT-2026-'+n,name,customer:db.customers[c].name,status,qty,product,price,amount:+(qty*price).toFixed(2),org:db.customers[c].org,...(status==='Converted'?{orderId:'ORD-2026-031'}:{})}));
 Object.assign(lst('Microsoft 365 Copilot'),{market:'Yes',price:30,cost:24});
 state.size=20;state.hidden={subscriptions:['identifier','customer']};db.customers.find(c=>c.name==='Lakeshore Realty').subscriptions=1;
 const ms=db.cms.find(p=>p.name==='Microsoft 365');ms.body='Microsoft 365 plans for teams of every size.';
};
const PORTAL=()=>{ // the customer's quote page: not in the client's app yet, made for the video from the app's own components
 const css=document.createElement('style');css.textContent=`.cq-ok{display:flex;gap:14px;align-items:center;background:#e9f7ef;border:1px solid #bfe5cd;color:#17643a;border-radius:12px;padding:16px 20px;margin-bottom:16px;font-size:15px}.cq-ok i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#1e8a4c;color:#fff;font-style:normal;font-size:18px;flex:none}.cq-ok small{display:block;margin-top:2px;color:#3f7a59;font-size:13px}
 .cq-head{column-gap:56px!important}.cq-terms p{margin:0;font-size:14px;line-height:1.6}.cq-agree{display:flex;gap:10px;align-items:center;margin-top:16px;font-size:14px}.cq-agree input{width:18px;height:18px;min-height:0;margin:0;accent-color:#f06023}#cqName{display:block;width:100%;margin-top:6px}`;document.head.append(css);
 const us=d=>d.slice(5,7)+'/'+d.slice(8)+'/'+d.slice(0,4);window.CQ_US=us;
 window.customerQuote=q=>{const sub=q.items.reduce((a,l)=>a+l.qty*l.price,0),open=q.status==='Sent';
  return heading(esc(q.name),'',btn('Back to quotes','nav:quotes','','back'),'')+(q.status==='Accepted'?'<div class="cq-ok"><i>✓</i><div><strong>Quote accepted</strong><small>Accepted by '+esc(q.signed)+' on 11/17/2026. Your order is being prepared.</small></div></div>':'')+
  '<div class="sheet-stack">'+card('Quote '+q.id,'<div class="sheet-grid cq-head">'+facts([['Prepared for',q.customer],['Contact','Andrew Taylor'],['Prepared by','Alex Morgan']])+facts([['Valid from',us(q.from)],['Valid until',us(q.until)],['Commitment','12 months, billed monthly']])+'</div>',badge(open?'Awaiting your review':q.status))+
  '<div class="cq-items">'+card('Products',matrix(['Product','Licenses','Price per license','Discount','Monthly cost'],q.items.map(l=>['<strong>'+esc(l.product)+'</strong>',l.qty,money(l.price),l.discount?l.discount+'%':'—','<strong>'+money(l.price*l.qty*(1-l.discount/100))+'</strong>']))+'<div class="sheet-total">'+facts([['Subtotal',money(sub)],['Discount','−'+money(sub-q.amount)],['One-time charges',money(0)],['Monthly total',money(q.amount)]])+'</div>')+'</div>'+
  '<div class="cq-terms">'+card('Terms & conditions','<p>'+esc(q.terms)+'</p>')+'</div>'+(open?'<div class="sheet-actions"><button type="button" data-cq="decline">Decline</button><button type="button" class="primary" data-cq="accept">Accept quote</button></div>':'')+'</div>'};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-cq]')?.dataset.cq;if(!a)return;const q=db.quotes.find(q=>q.id===state.screen.id);
  if(a==='accept')modal('Accept this quote',review([['Quote',q.id],['Monthly total',money(q.amount)]])+'<label class="field" style="display:block;margin-top:16px;font-size:14px">Your full name<input id="cqName"></label><label class="cq-agree"><input type="checkbox">I agree to the terms on this quote</label>',btn('Back','close')+'<button type="button" class="primary" data-cq="confirm">Accept quote</button>','Lakeshore Realty');
  if(a==='confirm'){q.signed=document.getElementById('cqName').value;q.status='Accepted';log('Quote '+q.id+': Accepted');close();render();scrollTo(0,0)}});
 window.CUSTOMER=()=>{db.dashboardRanges={};state.role='Customer admin';state.org='Lakeshore Realty';state.listStatus='';state.openModule=undefined;state.hidden={quotes:['customer']};navigate('overview')};
 window.ADMIN=()=>{state.screen=null;state.role='Distributor admin';state.org='All organizations';state.hidden={};state.openModule=undefined;navigate('overview')};
};
const TIDY=()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 $$('.info').forEach(e=>{if(/idempotency/.test(e.textContent))e.textContent='The same request is sent again. No new order is created.';else if(/prototype|demo|No money|No purchase|eligib/i.test(e.textContent))e.remove()});
 $$('#modal .review *, #modal p, #modal small').forEach(e=>{if(!e.children.length&&/prototype assumption/.test(e.textContent))e.textContent='24%';if(!e.children.length&&/demo snapshot/.test(e.textContent))e.textContent='Choose a reporting period.'});
 $('[name=retryResult]')?.closest('.field')?.remove2?.();const rr=$('[name=retryResult]');if(rr)rr.closest('.field,label,div').style.display='none';
 $$('.rc-help,.footer-note').forEach(e=>e.style.display='none');
 $$('.badge').forEach(b=>{if(b.textContent.trim()==='Unpaid')b.classList.add('amber')});
 $$('#tableArea tbody tr').forEach(r=>{const id=r.querySelector('[data-select]')?.dataset.select,c=r.querySelector('.cell-sub'),i=db.invoices.find(i=>i.id===id);if(c&&i&&i.product)c.textContent=i.product});
 {const t=$('#modal #dialog-title');if(t&&/^Quotes List/.test(t.textContent))t.textContent='Quote details'}
 if(state.page==='quotes'&&!state.screen){const cu=state.role==='Customer admin',hs=$$('#tableArea thead th'),pi=hs.findIndex(h=>/^(Product|Valid until)/.test(h.textContent.trim()));
  if(cu&&pi>=0)hs[pi].textContent='Valid until';
  $$('#tableArea tbody tr').forEach(r=>{const c=r.children[pi],q=db.quotes.find(q=>q.id===r.querySelector('[data-select]')?.dataset.select);if(!c||!q)return;if(cu){c.textContent=CQ_US(q.until);const b=r.querySelector('.badge');if(b?.textContent==='Sent')b.textContent='Awaiting your review'}else if(q.items?.length>1)c.textContent=q.items[0].product+' +'+(q.items.length-1)+' more'})}
 if(state.role!=='Customer admin')return;
 $$('.profile-initials').forEach(e=>e.textContent='AT');$$('.identity strong').forEach(e=>e.textContent='Andrew Taylor');$$('.banner,.scope-banner,.eyebrow,[data-header-drop=quick],[data-action="new:quote"],[data-action=x-subBill],[data-action=x-reference],[data-action=rangeExport],[data-action="notifications"],#plannedForm').forEach(e=>e.remove());
 $$('.sheet-data div').forEach(d=>{const t=d.children[0]?.textContent;if(['Customer EIN','Seller EIN'].includes(t))d.remove();if(t==='Commercial status')d.children[0].textContent='Approval';if(t==='Business unit')d.children[0].textContent='Provider'});
 const tree=$('.left-rail .module-tree');if(tree&&!tree.dataset.c){tree.dataset.c=1;const p=state.page;tree.innerHTML=[['Dashboard','grid','overview'],['Subscriptions','repeat','subscriptions'],['Quotes','file','quotes'],['Orders','bag','orders'],['Invoices','card','invoices'],['Support','help','tickets']].map(([l,i,a])=>`<div class="module-item"><button type="button" class="module-row ${p===a?'is-current':''}" ${p===a?'aria-current="page"':''} data-action="nav:${a}">${icon(i)}<span class="module-label">${l}</span></button></div>`).join('');
  const crumb=$('.module-crumb');if(crumb){const n={overview:'Dashboard',subscriptions:'Subscriptions',quotes:'Quotes',orders:'Orders',invoices:'Invoices',tickets:'Support'}[p];crumb.innerHTML=`<span aria-current="page">${n}</span>`}
  const h=$('#main h1'),T={subscriptions:'My subscriptions',orders:'My orders',quotes:'My quotes',invoices:'My invoices',tickets:'Support'};if(h&&!state.screen&&T[p])h.textContent=T[p];
  if(p==='overview'){const subs=db.subscriptions.filter(s=>s.customer==='Lakeshore Realty'),due=db.invoices.filter(i=>i.customer==='Lakeshore Realty'&&i.status!=='Paid'),m=money,sum=subs.reduce((a,s)=>a+s.qty*s.price,0),owed=due.reduce((a,i)=>a+i.amount,0);
   h.textContent='Welcome back, Andrew';[['Monthly spend',m(sum)],['Active subscriptions',subs.length],['Renewals due','1'],['Quotes to review',db.quotes.filter(q=>q.customer==='Lakeshore Realty'&&q.status==='Sent').length]].forEach(([l,v],i)=>{const s=$$('.stat')[i];s.querySelector('.stat-label').textContent=l;s.querySelector('.stat-value').textContent=v;s.querySelector('.stat-foot')?.remove()});
   const [rev,ren]=$$('.grid-main .panel'),SP=[['Jun 2026',440],['Jul 2026',440],['Aug 2026',440],['Sep 2026',440],['Oct 2026',440],['Nov 2026',sum]];
   rev.querySelector('h2').textContent='Spend by month';rev.querySelector('.panel-head p')?.remove();rev.querySelector('.panel-body').innerHTML=`<strong class="period-total">${m(SP.reduce((a,r)=>a+r[1],0))}</strong><div class="period-bars">`+SP.map(([l,n])=>`<div><span>${l}</span><i><b style="width:${n/sum*100}%"></b></i><strong>${m(n)}</strong></div>`).join('')+'</div>';
   ren.querySelector('h2').textContent='Upcoming renewals';ren.querySelector('.panel-body').innerHTML='<strong class="period-total">'+subs.length+(subs.length===1?' subscription</strong>':' subscriptions</strong>')+subs.slice().sort((a,b)=>a.id===subs[0].id?1:-1).map(s=>`<div class="activity-item"><span>${esc(s.name)}</span><small class="time">${s.renewal}</small></div>`).join('');
   $('.bottom-grid')?.remove();$('.block-tabs')?.remove();const rows=[...db.quotes.filter(q=>q.customer==='Lakeshore Realty'&&q.status==='Sent').map(q=>['Quote to review',q.name,q.id,CQ_US(q.until),'Review quote']),...due.map(i=>['Invoice due',i.product,i.id,i.due,'View invoice']),['Renewal','Microsoft 365 Business Premium','SUB-82768','11/28/2026','Review renewal']];
   const at=$('.table-wrap');at.querySelector('thead tr').innerHTML=['To do','Subject','Record','Date','Next action'].map(t=>`<th>${t}</th>`).join('');at.querySelector('tbody').innerHTML=rows.map(r=>'<tr>'+r.slice(0,4).map(c=>`<td>${c}</td>`).join('')+`<td><button type="button" class="small">${r[4]}</button></td></tr>`).join('')}}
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
 rep('11/17/2026 · This session','11/17/2026 · 10:00 AM ET');
 rep("const canFinance=()=>[","const canFinance=()=>['Customer admin',",1); // lets the customer pay an invoice
 rep("case 'quote':return quoteScreen();","case 'cquote':return customerQuote(db.quotes.find(r=>r.id===s.id));case 'quote':return quoteScreen();",1);
 rep("if(!r)return false;\n","if(!r)return false;\n if(p==='quotes'&&state.role==='Customer admin'){scene('cquote','quotes',{id});return true}\n",1); // the customer opens a quote as a page, not the internal view
 const work=path.join(__dirname,'work');fs.mkdirSync(work,{recursive:true});fs.writeFileSync(path.join(work,'app.html'),src);
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SCALE,timezoneId:'America/New_York'});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
 p.setDefaultTimeout(4000);await p.clock.setFixedTime(new Date('2026-11-17T15:00:00Z'));await p.goto('file://'+path.join(work,'app.html'));await p.waitForTimeout(500);
 const x=c=>p.evaluate(c=>{const r=__x(c);return ['string','number'].includes(typeof r)?r:undefined},c);
 await x('('+DATA+')()');await x('('+PORTAL+')()');await x("navigate('overview')");
 await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important;scroll-behavior:auto!important}::-webkit-scrollbar{width:0;height:0}#main:focus,h1:focus{outline:none!important}'});
 let last=null,count=0;const seen={};
 const shot=async()=>{await x('('+TIDY+')()');const buf=await p.screenshot({type:'jpeg',quality:94});const h=crypto.createHash('md5').update(buf).digest('hex');if(!seen[h]){seen[h]='p'+String(++count).padStart(4,'0');fs.writeFileSync(path.join(OUT,seen[h]+'.jpg'),buf)}return last=seen[h]};
 const loc=async sel=>{const l=p.locator(sel);const n=await l.count();for(let i=0;i<n;i++)if(await l.nth(i).isVisible())return l.nth(i);throw Error('not visible: '+sel)};
 const box=async sel=>{const r=await (await loc(sel)).boundingBox();return [r.x,r.y,r.width,r.height].map(v=>Math.round(v*10)/10)};
 const vis=r=>{const a=Math.max(0,r[0]),t=Math.max(0,r[1]),c=Math.min(W,r[0]+r[2]),d=Math.min(H,r[1]+r[3]);return [a,t,Math.max(1,c-a),Math.max(1,d-t)]};
 const scrollTo=async(y1,ev)=>{const y0=await p.evaluate(()=>scrollY),mx=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);y1=Math.max(0,Math.min(mx,Math.round(y1)));if(Math.abs(y1-y0)<4)return;const n=Math.max(10,Math.min(24,Math.round(Math.abs(y1-y0)/28))),ids=[];for(let i=1;i<=n;i++){const u=i/n,e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;await p.evaluate(y=>scrollTo(0,y),y0+(y1-y0)*e);ids.push(await shot())}ev.push({k:'scroll',ids})};
 const reach=async(sel,ev)=>{ // bring a target into view first
  if(await p.evaluate(()=>document.querySelector('#modal')?.open||false)){await (await loc(sel)).scrollIntoViewIfNeeded();const q=last;if(await shot()!==q)ev.push({k:'plate',id:last,fade:.2});return}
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
  if(st.f){fs.writeFileSync(path.join(work,'microsoft-subscriptions.csv'),await x("(()=>'id,customer,plan,qty\\n'+vendorSubs().map(s=>[s.id,s.customer,s.name,s.customer==='Northstar Digital'?s.qty+2:s.qty].join(',')).join('\\n'))()"));await go(st.f[0],ev);await (await loc(st.f[0])).setInputFiles(path.join(work,'microsoft-subscriptions.csv'));await p.waitForTimeout(80);ev.push({k:'click',id:await shot()})}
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
