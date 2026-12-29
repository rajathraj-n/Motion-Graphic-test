// Walks the real dashboard through script.js and saves a picture of every state, plus cursor, zoom and highlight positions.
// Usage: node capture.js [scale=1.5] [outDir=work/plates]   The client's file in source/ is only read.
// Everything that differs from the client's file is in this script: DATA (sample records) and TIDY (wording).
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const SCALE=+(process.argv[2]||1.5),OUT=path.resolve(process.argv[3]||path.join(__dirname,'work/plates')),W=1440,H=810;
const script=require('./script.js');fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});

const DATA=()=>{ // sample data that agrees with itself; the app's own records, plus three orders and three support requests
 const inv=n=>db.invoices.find(i=>i.id==='INV-2026-'+n),ord=n=>db.orders.find(o=>o.id==='ORD-2026-'+n);
 const I=(n,product,qty,price,issued,due,status,paidDate)=>Object.assign(inv(n),{product,qty,amount:qty*price,cost:+(qty*price*.76).toFixed(2),taxRate:0,issued,due,status,paidDate,frequency:'Monthly'});
 I(401,'Microsoft 365 Business Premium',20,22,'11/11/2026','11/25/2026','Paid','11/14/2026');I(402,'Microsoft 365 Business Standard',25,12.5,'10/27/2026','11/10/2026','Overdue');
 I(403,'Acronis Cyber Protect',30,12,'11/11/2026','11/25/2026','Unpaid');I(404,'Microsoft 365 Business Premium',35,22,'11/12/2026','11/26/2026','Unpaid');
 I(405,'Microsoft 365 Business Standard',40,12.5,'11/02/2026','11/16/2026','Paid','11/09/2026');I(406,'Acronis Cyber Protect',45,12,'11/02/2026','11/16/2026','Paid','11/10/2026');
 I(423,'M365 Business Basic',5,6,'11/12/2026','11/26/2026','Unpaid');[401,402,403,404,405,406].forEach((n,i)=>inv(n).orderNo='ORD-2026-0'+(20+i));
 const D=(n,d)=>Object.assign(ord(n),{created:d,issued:d,due:d});D('034','11/16/2026');D('032','11/16/2026');D('031','11/13/2026');D('030','11/16/2026');Object.assign(ord('032'),{customer:'Pacific Crest IT',org:'Racknap Easy'});
 const O=(n,name,customer,qty,price,d,org)=>({id:'ORD-2026-'+n,name,customer,qty,unitNet:price,amount:qty*price,taxRate:0,status:'Pending',fulfillment:'Pending',owner:'You',org,created:d,issued:d,due:d});
 db.orders.unshift(O('036','Acronis Cyber Protect','Northstar Digital',40,12,'11/17/2026','Racknap Easy'),O('035','Microsoft 365 Copilot','Cascade Cloud Services',10,30,'11/17/2026','Great Lakes Cloud'));
 // the invited customer is the one without subscriptions
 db.customers.forEach((c,i)=>{c.status=i===11?'Invited':'Active';c.subscriptions=db.subscriptions.filter(s=>s.customer===c.name).length});
 const T=(n,name,customer,status)=>({id:'REQ-'+n,name,customer,status,body:'',org:db.customers.find(c=>c.name===customer).org});
 db.tickets=[T(103,'Add two licenses before month end','Lakeshore Realty','Open'),T(102,'Copy of the October invoice','Hudson Trading Co.','In progress'),T(101,'Change the billing contact','Atlas Consulting','Resolved')];
 state.size=20;
};
const TIDY=()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
 $$('.info').forEach(e=>{if(/idempotency/.test(e.textContent))e.textContent='The same request is sent again. No new order is created.';else if(/prototype|demo|No money|No purchase|eligib/i.test(e.textContent))e.remove()});
 $$('#modal .review *, #modal p, #modal small').forEach(e=>{if(!e.children.length&&/prototype assumption/.test(e.textContent))e.textContent='24%';if(!e.children.length&&/demo snapshot/.test(e.textContent))e.textContent='Choose a reporting period.'});
 $('[name=retryResult]')?.closest('.field')?.remove2?.();const rr=$('[name=retryResult]');if(rr)rr.closest('.field,label,div').style.display='none';
 $$('.rc-help,.footer-note').forEach(e=>e.style.display='none');
 $$('.badge').forEach(b=>{if(b.textContent.trim()==='Unpaid')b.classList.add('amber')});
 $$('#tableArea tbody tr').forEach(r=>{const id=r.querySelector('[data-select]')?.dataset.select,c=r.querySelector('.cell-sub'),i=db.invoices.find(i=>i.id===id);if(c&&i&&i.product)c.textContent=i.product});
 $$('.period-total').forEach(e=>{if(e.textContent==='1 renewals')e.textContent='1 renewal'});
 const mt=$('#modal [id=dialog-title]');if(mt)mt.textContent=mt.textContent.replace('Renewal count','Renewals due').replace(/· revenue$/,'· Revenue performance');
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
 const work=path.join(__dirname,'work');fs.mkdirSync(work,{recursive:true});fs.writeFileSync(path.join(work,'app.html'),src);
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SCALE,timezoneId:'America/New_York'});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
 p.setDefaultTimeout(4000);await p.clock.setFixedTime(new Date('2026-11-17T15:00:00Z'));await p.goto('file://'+path.join(work,'app.html'));await p.waitForTimeout(500);
 const x=c=>p.evaluate(c=>{const r=__x(c);return ['string','number'].includes(typeof r)?r:undefined},c);
 await x('('+DATA+')()');await x("navigate('overview')");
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
