// Walks the real dashboard through quote -> acceptance -> order and saves each screen as a DOM snapshot (layers.js).
// Usage: node snapshot.js
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path');
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'source/RacknapEasy-Dashboard.html'),'utf8'),k='const save=()=>localStorage';
 if(src.split(k).length!==2)throw Error('hook point not found');
 const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'snap-')),'app.html');fs.writeFileSync(tmp,src.replace(k,'window.__x=c=>eval(c);\n'+k)); // hook to reach app state, source file untouched
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>{throw e});
 await p.goto('file://'+tmp);await p.waitForTimeout(500);
 const x=c=>p.evaluate(c=>{const r=__x(c);return typeof r==='string'?r:undefined},c),L={};
 const grab=(name,sel)=>p.evaluate(sel=>{document.activeElement?.blur();
  const src=document.querySelector(sel),c=src.cloneNode(true),a=[...src.querySelectorAll('input,textarea,select')],d=[...c.querySelectorAll('input,textarea,select')];
  a.forEach((e,i)=>{const o=d[i];if(e.tagName==='SELECT')[...o.options].forEach((q,j)=>j===e.selectedIndex?q.setAttribute('selected',''):q.removeAttribute('selected'));else if(e.tagName==='TEXTAREA')o.textContent=e.value;else if(e.type==='checkbox')o.toggleAttribute('checked',e.checked);else o.setAttribute('value',e.value)});
  return c.outerHTML},sel).then(h=>{L[name]=h;console.log(name,h.length)});
 const page=n=>grab(n,'#app'),modal=n=>grab(n,'#modal');
 const act=a=>p.evaluate(a=>{const e=[...document.querySelectorAll('[data-action]')].filter(e=>e.dataset.action.startsWith(a));const v=e.find(e=>e.offsetParent)||e[0];if(!v)throw Error('no action '+a);v.click()},a);
 const addPlan=name=>p.evaluate(n=>{const r=[...document.querySelectorAll('.sheet-result')].find(r=>r.querySelector('strong').textContent===n);r.querySelector('button').click()},name);
 await x("state.role='MSP admin';state.org='Great Lakes Cloud';render()");await page('dash');
 await act('new:quote');await page('f0');
 await p.selectOption('[name=customer]','Lakeshore Realty');await page('f1');
 await p.fill('[name=name]','New office rollout');await p.fill('[name=from]','2026-11-17');await p.fill('[name=until]','2026-12-17');
 await addPlan('Microsoft 365 Business Premium');await page('f2');await addPlan('Acronis Cyber Protect');await page('f3');
 for(const i of [0,1])await p.fill(`[name=qty][data-line="${i}"]`,'25');await p.fill('[name=discount][data-line="0"]','5');
 console.log('total',await p.textContent('#quoteTotal'),'margins',await p.$$eval('[data-margin]',e=>e.map(e=>e.textContent)),'lines',await p.$$eval('[data-amount]',e=>e.map(e=>e.textContent)));
 await p.click('#quotePageForm [type=submit]');await x("db.quotes[0].id='QT-2026-016';render()");await page('qDraft');
 const Q='QT-2026-016';await x(`detail('quotes','${Q}')`);await modal('mDraft');
 await act(`quoteState:${Q}:Awaiting`);await modal('mAwait');await act(`quoteState:${Q}:Approved`);await modal('mAppr');
 await act(`quoteState:${Q}:Sent`);await modal('mPrev');await act(`quoteApply:${Q}:Sent`);await act('close');await page('qSent');
 // Customer page: assembled from the app's own components and the fields of its "Customer-facing quote preview" (no cost or margin)
 L.cust=await p.evaluate(()=>__x(`(()=>{const q=db.quotes[0];return '<div class="cpage"><div class="cphead"><div><div class="eyebrow">QUOTE '+q.id+'</div><h1>'+esc(q.name)+'</h1><p>From Great Lakes Cloud · Valid until 12/17/2026</p></div><span class="cpst"><span class="badge amber" id="cpWait">Awaiting your decision</span><span class="badge green" id="cpOk">Accepted</span></span></div>'+card('What’s included',matrix(['Plan','Licenses','Rate','Discount','Monthly total'],q.items.map(l=>[esc(l.product),l.qty,money(l.price),l.discount+'%','<strong>'+money(l.price*l.qty*(1-l.discount/100))+'</strong>'])))+card('Summary',facts([['Prepared for','Lakeshore Realty'],['Commitment / billing','12 months / monthly'],['Tax','$0.00'],['Monthly total',money(q.amount)]]))+'<div class="cpact"><button class="ghostb">Decline</button><button class="primary" id="cpAccept"><span id="cpT1">Accept quote</span><span id="cpT2">'+icon('check')+'Quote accepted</span></button></div></div>'})()`));
 await x(`db.quotes[0].status='Accepted';render()`);await page('qAcc');
 await x(`detail('quotes','${Q}')`);await modal('mAcc');await act('convert:'+Q);await modal('mConv');await act('convertConfirm:'+Q);
 await x("db.orders[0].id='ORD-2026-033';db.quotes[0].orderId='ORD-2026-033';Object.assign(db.orders[0],{issued:'11/17/2026',due:'12/17/2026'});db.orders.find(o=>o.id==='ORD-2026-032').fulfillment='Provisioned';close();state.screen=null;navigate('orders');detail('orders','ORD-2026-033')");await page('order');
 await x("state.screen=null;navigate('orders')");await page('orders');
 const css=await p.evaluate(()=>[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n'));
 fs.writeFileSync(path.join(__dirname,'layers.js'),'window.APP_CSS='+JSON.stringify(css)+';\nwindow.LAYERS='+JSON.stringify(L)+';\n');
 for(const n of ['orders'])await p.screenshot({path:process.argv[2]||path.join(os.tmpdir(),'orders.png')});
 await b.close();console.log('css',css.length)})();
