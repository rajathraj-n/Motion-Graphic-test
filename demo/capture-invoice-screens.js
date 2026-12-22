// Captures the real dashboard screens used by racknap-invoices.html as static HTML -> invoices-screens.js
// Usage: node capture-invoice-screens.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os');
(async()=>{
 let h=fs.readFileSync(path.join(__dirname,'src/RacknapEasy-Dashboard.html'),'utf8');
 const hook="document.addEventListener('input',updatePageField);";if(!h.includes(hook))throw 'hook not found';
 h=h.replace(hook,"window.APP={get db(){return db},get state(){return state},render,navigate,detail,close,save};"+hook);
 const tmp=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'cap-')),'app.html');fs.writeFileSync(tmp,h);
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+tmp);await p.waitForTimeout(600);
 // ---- story data: the Hudson Trading Co. order placed at the end of "D2 Catalog & pricing"
 await p.evaluate(()=>{const db=APP.db,day='11/26/2026',due='12/26/2026',prod='Creative Cloud All Apps for teams';
  db.listings.unshift({...db.listings[0],id:'PLAN-CC',name:prod,vendor:'Adobe',sku:'65322650CA',price:74.99,cost:59.99});
  Object.assign(db.customers.find(c=>c.name==='Hudson Trading Co.'),{taxId:'XX-XXX4821',email:'maya.brooks@hudson.example.com'});
  db.orders.unshift({id:'ORD-2026-035',name:prod,customer:'Hudson Trading Co.',amount:1874.75,qty:25,unitNet:74.99,taxRate:0,status:'Pending',fulfillment:'Pending',owner:'Alex Morgan',org:'Racknap Easy',issued:day,due});
  window.PF={id:'2026-035',name:'Creative Cloud rollout',customer:'Hudson Trading Co.',status:'Sent',amount:1874.75,qty:25,product:prod,price:74.99,org:'Racknap Easy'};
  window.INV={id:'INV-2026-424',name:'Hudson Trading Co.',customer:'Hudson Trading Co.',amount:2024.73,qty:25,product:prod,sku:'65322650CA',taxRate:8,cost:1499.75,issued:day,due,status:'Unpaid',org:'Racknap Easy',orderNo:'ORD-2026-035',reference:'REF-2026-118'};
  window.txt=(root,label,f)=>{for(const dt of root.querySelectorAll('dt'))if(dt.textContent.trim()===label)f(dt,dt.nextElementSibling)};
  window.crumb=s=>{const c=document.querySelector('.module-crumb'),last=c.lastElementChild,sv=c.querySelector('svg').cloneNode(true),n=last.cloneNode();last.removeAttribute('aria-current');n.textContent=s;c.append(sv,n)};
 });
 const S={},snap=async k=>{await p.waitForTimeout(150);S[k]=await p.evaluate(()=>{const r=document.createElement('div');r.append(document.querySelector('#app').cloneNode(true),document.querySelector('#modal').cloneNode(true));
   r.querySelectorAll('.footer-note').forEach(e=>e.remove());r.querySelectorAll('img').forEach(i=>i.setAttribute('src','assets/logo.png'));
   r.querySelectorAll('[data-action],[title],[aria-label]').forEach(e=>{e.removeAttribute('title')});return r.innerHTML})};
 const ev=f=>p.evaluate(f);
 await ev(()=>APP.navigate('orders'));await snap('orders');
 const taxLater=()=>txt(document.querySelector('.sheet-total'),'Sales tax (0%)',(a,b)=>{a.textContent='Sales tax';b.textContent='Applied on invoice'});
 await p.evaluate(`window.taxLater=${taxLater}`);
 await ev(()=>{APP.detail('orders','ORD-2026-035');taxLater()});await snap('order');
 await p.click('[data-action="x-approve"]');await snap('orderModal');
 await p.click('[data-action="x-approveConfirm"]');await ev(()=>{const o=APP.db.orders[0];APP.db.invoices=APP.db.invoices.filter(i=>i.id!==o.invoiceId);taxLater()});await snap('orderApproved');
 await ev(()=>{APP.db.quotes.unshift(PF);APP.navigate('proformas')});await snap('proformas');
 // proforma document: same components as the real invoice page, placed under Billing > Proforma invoices
 await ev(()=>{APP.db.invoices.unshift({...INV,id:'PF-2026-035',amount:1874.75,taxRate:0,status:'Sent',invoiceType:'Proforma',reference:'ORD-2026-035'});APP.detail('invoices','PF-2026-035');
  const main=document.querySelector('#main').innerHTML;APP.db.invoices.shift();APP.navigate('proformas');const m=document.querySelector('#main');m.innerHTML=main;crumb('Proforma PF-2026-035');
  m.querySelector('h1').textContent='Proforma Invoice';const hs=m.querySelectorAll('.sheet-head h2');hs[0].textContent='Proforma invoice';hs[2].textContent='Proforma items';
  txt(m,'Invoice number',a=>a.textContent='Proforma number');txt(m,'Reference number',a=>a.textContent='Order number');txt(m,'Invoice type',a=>a.textContent='Document type');txt(m,'Invoice date',a=>a.textContent='Issue date');txt(m,'Due date',a=>a.textContent='Valid until');txt(m,'Paid date',a=>a.parentElement.remove());
  m.querySelector('#plannedForm')?.remove();taxLater();
  const pay=m.querySelector('[data-action^="payment"]');pay.id='bConvert';pay.innerHTML=pay.innerHTML.replace('Pay now','Generate invoice');
  m.querySelectorAll('.sheet-panel')[3].querySelector('p').textContent='This is a proforma, not a tax invoice. Sales tax is applied on the final invoice.'});await snap('proforma');
 await ev(()=>{APP.db.invoices.unshift(INV);APP.detail('invoices',INV.id);
  // sales tax shown as its two parts: New York State 4% + Albany County 4% = 8%
  txt(document.querySelector('.sheet-total'),'Sales tax (8%)',(a,b)=>{const row=a.parentElement,c=row.cloneNode(true);a.textContent='New York State tax (4%)';b.textContent='$74.99';row.id='tax1';c.children[0].textContent='Albany County tax (4%)';c.children[1].textContent='$74.99';c.id='tax2';row.after(c)})});await snap('invoice');
 await p.click('[data-action^="payment:"]');await snap('invoiceModal');
 await p.click('[data-action^="payConfirm"]');
 await ev(()=>{INV.paidDate='11/26/2026';const i=APP.db.invoices.find(i=>i.id===INV.id);i.paidDate='11/26/2026';APP.render();
  txt(document.querySelector('.sheet-total'),'Sales tax (8%)',(a,b)=>{const row=a.parentElement,c=row.cloneNode(true);a.textContent='New York State tax (4%)';b.textContent='$74.99';c.children[0].textContent='Albany County tax (4%)';c.children[1].textContent='$74.99';row.after(c)})});await snap('invoicePaid');
 await ev(()=>{APP.db.invoices.forEach(i=>{if(i.status==='Paid'&&!i.paidDate)i.paidDate='11/20/2026'});APP.navigate('receipts')});await snap('receipts');
 const css=await ev(()=>[...document.querySelectorAll('style')].map(s=>s.textContent).join('\n').replace(/url\(["']?data:[^)]*\)/g,'none'));
 fs.writeFileSync(path.join(__dirname,'invoices-screens.js'),'// generated by capture-invoice-screens.js\nwindow.SCREENS='+JSON.stringify({css,html:S}).replace(/<\/script/gi,'<\\/script')+';\n');
 console.log(Object.entries(S).map(([k,v])=>k+':'+v.length).join(' '),'css',css.length);await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
