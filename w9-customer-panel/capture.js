// Walks the real dashboard through script.js and saves a picture of every state, plus cursor, zoom and highlight positions.
// Usage: node capture.js [scale=1.5] [outDir=work/plates]   The client's file in source/ is only read.
// Everything that differs from the client's file is in this script: DATA (sample records), STORE (saved card, provider's confirmation) and TIDY (customer menu and wording).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const SCALE=+(process.argv[2]||1.5),OUT=path.resolve(process.argv[3]||path.join(__dirname,'work/plates')),W=1440,H=810;
const script=require('./script.js');fs.mkdirSync(OUT,{recursive:true});

const DATA=()=>{ // Lakeshore Realty's records: every price, total and date agrees with the others
 const c={customer:'Lakeshore Realty',org:'Great Lakes Cloud'},BP='Microsoft 365 Business Premium',BS='Microsoft 365 Business Standard',AC='Acronis Cyber Protect',CO='Microsoft 365 Copilot';
 for(const k of ['subscriptions','orders','invoices','quotes'])db[k]=db[k].filter(r=>r.customer!==c.customer);
 const S=(id,name,price,renewal)=>({...c,id,name,qty:20,price,term:'12 months',frequency:'Monthly',renewal,status:'Active',auto:'On',scheduled:'',identifier:'lakeshorerealty.example.com'});
 db.subscriptions.unshift(S('SUB-82768',BP,22,'11/28/2026'),S('SUB-82741',AC,12,'03/15/2027'));
 const O=(id,name,qty,price,d,f)=>({...c,id,name,qty,amount:qty*price,unitNet:price,taxRate:0,frequency:'Monthly',status:'Approved',fulfillment:f,owner:'Taylor Bennett',issued:d,due:d,created:d});
 db.orders.unshift(O('ORD-2026-035',BS,5,12.5,'11/16/2026','Processing'),O('ORD-2026-008',AC,20,12,'03/15/2026','Provisioned'),O('ORD-2025-041',BP,20,22,'11/28/2025','Provisioned'));
 const I=(n,product,price,issued,due,paidDate,orderNo)=>({...c,id:'INV-2026-'+n,name:c.customer,product,qty:20,amount:20*price,cost:20*price*.8,taxRate:0,frequency:'Monthly',issued,due,status:paidDate?'Paid':'Unpaid',paidDate,orderNo,reference:'REF-2026-'+n});
 db.invoices.unshift(I(401,BP,22,'11/11/2026','11/25/2026','','ORD-2025-041'),I(396,AC,12,'11/02/2026','11/16/2026','11/09/2026','ORD-2026-008'),I(372,BP,22,'10/11/2026','10/25/2026','10/19/2026','ORD-2025-041'),I(367,AC,12,'10/02/2026','10/16/2026','10/08/2026','ORD-2026-008'));
 const Q=(id,name,product,qty,price,discount,status,until)=>({...c,id,name,product,qty,price,amount:qty*price*(1-discount/100),status,until,terms:'Billed monthly',items:[{product,qty,price,discount,frequency:'Monthly'}]});
 db.quotes.unshift(Q('QT-2026-016','Copilot for the leasing team',CO,10,30,5,'Sent','11/30/2026'),Q('QT-2026-003','Backup for every workstation',AC,20,12,0,'Accepted','03/31/2026'));
 state.size=20;
};
const STORE=()=>{
 const css=document.createElement('style');css.textContent=`.wk-pay{display:flex;justify-content:space-between;align-items:center;border:1.5px solid #f06023;background:#fff6f2;border-radius:10px;padding:14px 16px;margin-top:16px;font-size:14px}.wk-pay small{display:block;color:#6b7280;margin-top:3px}`;document.head.append(css);
 window.CUSTOMER=()=>{db.dashboardRanges={};state.role='Customer admin';state.org='Lakeshore Realty';state.listStatus='';state.openModule=undefined;state.hidden={subscriptions:['identifier','customer'],orders:['customer','owner'],invoices:['customer'],quotes:['customer'],receipts:['customer']};navigate('overview')};
 window.CONFIRMED=()=>{const q=db.quotes.find(q=>q.id==='QT-2026-016');db.orders.unshift({customer:q.customer,org:q.org,id:'ORD-2026-036',name:q.product,qty:q.qty,amount:q.amount,unitNet:28.5,taxRate:0,frequency:'Monthly',status:'Approved',fulfillment:'Processing',owner:'Taylor Bennett',issued:'11/17/2026',due:'11/17/2026',quote:q.id})}; // the provider converts the accepted quote
};
const TIDY=()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 $$('.info').forEach(e=>e.remove());
 $$('#modal .review *, #modal p, #modal small').forEach(e=>{if(!e.children.length&&/prototype assumption/.test(e.textContent))e.textContent='24%'});
 $$('.rc-help,.footer-note').forEach(e=>e.style.display='none');
 $$('.badge').forEach(b=>{const t=b.textContent.trim();if(t==='Unpaid')b.classList.add('amber');if(t==='Sent'){b.textContent='Awaiting your answer';b.classList.add('amber')}});
 $$('#tableArea tbody tr').forEach(r=>{const id=r.querySelector('[data-select]')?.dataset.select,c=r.querySelector('.cell-sub'),i=db.invoices.find(i=>i.id===id);if(c&&i&&i.product)c.textContent=i.product});
 $$('.profile-initials').forEach(e=>e.textContent='AT');$$('.identity strong').forEach(e=>e.textContent='Andrew Taylor');
 $$('.banner,.scope-banner,.eyebrow,[data-header-drop=quick],[data-action="new:quote"],[data-action=x-subBill],[data-action=x-reference],[data-action=rangeExport],[data-action="notifications"],#plannedForm,[data-action^="detail:customers"],#modal [data-action^="convert"],[data-action="nav:quoteForm"]').forEach(e=>e.remove());
 $$('.sheet-data div').forEach(d=>{const t=d.children[0]?.textContent;if(['Customer EIN','Seller EIN','Generate invoice'].includes(t))d.remove();if(t==='Commercial status')d.children[0].textContent='Approval';if(t==='Business unit')d.children[0].textContent='Provider'});
 const WORD={'Subscription / customer':'Subscription','Commercial status':'Approval','Quote / subject':'Quotation'};$$('#tableArea thead th *').forEach(e=>e.childNodes.forEach(n=>{if(n.nodeType===3&&WORD[n.textContent.trim()])n.textContent=WORD[n.textContent.trim()]}));
 if(state.page==='subscriptions')$$('#tableArea tbody .cell-sub').forEach(e=>{if(e.textContent==='Lakeshore Realty')e.remove()});
 const tree=$('.left-rail .module-tree');if(tree&&!tree.dataset.c){tree.dataset.c=1;const p=state.page;tree.innerHTML=[['Dashboard','grid','overview'],['Subscriptions','repeat','subscriptions'],['Orders','bag','orders'],['Invoices','file','invoices'],['Payments','card','receipts'],['Quotations','clipboard','quotes'],['Support','help','tickets']].map(([l,i,a])=>`<div class="module-item"><button type="button" class="module-row ${p===a?'is-current':''}" ${p===a?'aria-current="page"':''} data-action="nav:${a}">${icon(i)}<span class="module-label">${l}</span></button></div>`).join('');
  const crumb=$('.module-crumb');if(crumb){const n={overview:'Dashboard',subscriptions:'Subscriptions',orders:'Orders',invoices:'Invoices',receipts:'Payments',quotes:'Quotations',tickets:'Support'}[p];crumb.innerHTML=`<span aria-current="page">${n}</span>`}
  const h=$('#main h1'),T={subscriptions:'My subscriptions',orders:'My orders',invoices:'My invoices',receipts:'My payments',quotes:'My quotations',tickets:'Support'};if(h&&!state.screen&&T[p])h.textContent=T[p];
  if(p==='overview'){const mine=k=>db[k].filter(r=>r.customer==='Lakeshore Realty'),subs=mine('subscriptions'),due=mine('invoices').filter(i=>i.status!=='Paid'),m=money,sum=subs.reduce((a,s)=>a+s.qty*s.price,0),owed=due.reduce((a,i)=>a+i.amount,0);
   h.textContent='Welcome back, Andrew';[['Monthly spend',m(sum)],['Active subscriptions',subs.length],['Renewals due','1'],['Amount due',m(owed)]].forEach(([l,v],i)=>{const s=$$('.stat')[i];s.querySelector('.stat-label').textContent=l;s.querySelector('.stat-value').textContent=v;s.querySelector('.stat-foot')?.remove()});
   const [rev,ren]=$$('.grid-main .panel'),SP=['Jun','Jul','Aug','Sep','Oct','Nov'].map(x=>[x+' 2026',sum]);
   rev.querySelector('h2').textContent='Spend by month';rev.querySelector('.panel-head p')?.remove();rev.querySelector('.panel-body').innerHTML=`<strong class="period-total">${m(SP.reduce((a,r)=>a+r[1],0))}</strong><div class="period-bars">`+SP.map(([l,n])=>`<div><span>${l}</span><i><b style="width:${n/sum*100}%"></b></i><strong>${m(n)}</strong></div>`).join('')+'</div>';
   ren.querySelector('h2').textContent='Upcoming renewals';ren.querySelector('.panel-body').innerHTML='<strong class="period-total">'+subs.length+' subscriptions</strong>'+subs.map(s=>`<div class="activity-item"><span>${esc(s.name)}</span><small class="time">${s.renewal}</small></div>`).join('');
   $('.bottom-grid')?.remove();$('.block-tabs')?.remove();const rows=[...due.map(i=>['Invoice due',i.product,i.id,i.due,'View invoice']),...subs.filter(s=>s.renewal.startsWith('11/')&&!s.scheduled).map(s=>['Renewal',s.name,s.id,s.renewal,'Review renewal']),...mine('quotes').filter(q=>q.status==='Sent').map(q=>['Quotation',q.product,q.id,q.until,'View quotation'])];
   const at=$('.table-wrap');at.querySelector('thead tr').innerHTML=['Item','Product','Record','Date','Next action'].map(t=>`<th>${t}</th>`).join('');at.querySelector('tbody').innerHTML=rows.map(r=>'<tr>'+r.slice(0,4).map(c=>`<td>${c}</td>`).join('')+`<td><button type="button" class="small">${r[4]}</button></td></tr>`).join('')||'<tr><td colspan="5" style="text-align:center;padding:34px"><strong>You\'re all caught up.</strong><br>Nothing needs your attention.</td></tr>'}}
 const mt=$('#modal [id=dialog-title]');if(mt&&$('#modal').open){const t=mt.textContent,say=(sel,x)=>{const b=$('#modal '+sel);if(b)b.textContent=x};
  if(/^Subscription/.test(t))mt.textContent='Subscription details';
  if(/^Quote/.test(t))mt.textContent='Quotation details';say('[data-action$=":Accepted"][data-action^=quoteState]','Accept or decline');
  if(t==='Record customer acceptance'){mt.textContent='Your answer';$('#modal .subtitle').textContent='Do you accept quotation QT-2026-016 for '+money(285)+' per month?';say('[data-action$=":Rejected"]','Decline');say('[data-action$=":Accepted"][data-action^=quoteApply]','Accept quotation')}
  if(t==='Review payment'){mt.textContent='Pay invoice';const a=$('#modal [data-action^=payConfirm]'),i=db.invoices.find(i=>i.id===a.dataset.action.split(':')[1]);a.textContent='Pay '+money(i.amount);$$('#modal .review > div').forEach(d=>{if(/Effect/.test(d.textContent))d.remove()});$('#modal .dialog-body').insertAdjacentHTML('beforeend','<div class="wk-pay"><div><strong>Visa ending in 4242</strong><small>Default payment method</small></div><span>Change</span></div>')}
  $$('#modal .review > div').forEach(d=>{if(/^(Modeled cost|Gross margin|Version|Tax|One-time)/.test(d.textContent.trim()))d.remove();const l=d.children[0];if(l?.textContent==='Monthly selling price')l.textContent='Monthly price'});
  $$('#modal .review *').forEach(e=>e.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.trim()==='Sent')n.textContent='Awaiting your answer'}));$$('#modal details').forEach(e=>e.style.display='none')}
 $$('.status-tabs [role=tab]').forEach(e=>e.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.trim()==='Sent')n.textContent='Awaiting your answer '}));
 if($('#toast').textContent==='Invoice marked paid.')$('#toast').textContent='Payment received. Thank you.';
};
(async()=>{
 let src=fs.readFileSync(path.join(__dirname,'source/RacknapEasy-Dashboard.html'),'utf8');const rep=(a,b,n)=>{const k=src.split(a).length-1;if(k<1||(n&&k!==n))throw Error('patch: '+a.slice(0,50)+' x'+k);src=src.split(a).join(b)};
 rep('const save=()=>localStorage','const __n={ORD:37,INV:424,SUB:82769,QT:16,VEN:8,REQ:101,PLAN:9,PAGE:20,GRP:20,REF:1};function nid(p){const n=__n[p]++;return p+(["ORD","QT","INV"].includes(p)?"-2026-"+String(n).padStart(3,"0"):"-"+String(n).padStart(2,"0"))}\nwindow.__x=c=>eval(c);\nconst save=()=>localStorage',1);
 rep("const uniqueId=prefix=>","const uniqueId=prefix=>nid(prefix);const __u=prefix=>",1);
 rep("'ORD-'+Date.now().toString().slice(-7)","nid('ORD')");rep("'SUB-'+Date.now().toString().slice(-7)","nid('SUB')");rep("'INV-'+Date.now().toString().slice(-7)","nid('INV')");
 rep("type.slice(0,3).toUpperCase()+'-'+Date.now().toString().slice(-6)","type==='vendor'?nid('VEN'):type.slice(0,3).toUpperCase()+'-'+Date.now().toString().slice(-6)",1);
 rep("db.orders.unshift({id,created:demoDay,","db.orders.unshift({id,created:demoDay,issued:'11/17/2026',due:'11/17/2026',",1);rep("{orderNo:o.id,taxRate:n.taxRate}","{orderNo:o.id,taxRate:n.taxRate,cost:cents(n.net*.8),due:'12/17/2026'}",1);
 rep("due:'12/17/2026',org:o.org,order:o.id}","due:'12/17/2026',issued:'11/17/2026',product:o.name,qty:o.qty,cost:cents(o.amount*.8),orderNo:o.id,org:o.org,order:o.id}",1);
 rep('11/17/2026 · This session','11/17/2026 · 10:00 AM ET');
 rep("const canFinance=()=>[","const canFinance=()=>['Customer admin',",1); // lets the customer pay an invoice
 const work=path.join(__dirname,'work');fs.mkdirSync(work,{recursive:true});fs.writeFileSync(path.join(work,'app.html'),src);
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SCALE,timezoneId:'America/New_York'});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
 p.setDefaultTimeout(4000);await p.clock.setFixedTime(new Date('2026-11-17T15:00:00Z'));await p.goto('file://'+path.join(work,'app.html'));await p.waitForTimeout(500);
 const x=c=>p.evaluate(c=>{const r=__x(c);return ['string','number'].includes(typeof r)?r:undefined},c);
 await x('('+DATA+')()');await x('('+STORE+')()');await x("CUSTOMER()");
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
