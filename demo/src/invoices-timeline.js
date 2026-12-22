/* ---------------- screens: real dashboard markup in same-origin iframes ---------------- */
const $id=s=>document.getElementById(s),KEYS=Object.keys(SCREENS.html);
const OVR=`@font-face{font-family:"Montserrat";src:url(assets/fonts/Montserrat.ttf);font-weight:100 900}@font-face{font-family:"Archivo";src:url(assets/fonts/Archivo.ttf);font-weight:100 900}
:root{--bg:#f7f6f5!important;--ink:#211E1E!important;--muted:#6f6a68!important;--line:#e8e4e2!important;--orange:#F06023!important}
html,body{height:900px!important;overflow:hidden!important;font-family:"Archivo",sans-serif!important}
button,input,select,textarea{font-family:"Archivo",sans-serif!important}h1,h2,h3,.sheet-total>dl>div:last-child{font-family:"Montserrat",sans-serif!important}
#main:focus{outline:none!important}*{animation:none!important;transition:none!important;caret-color:transparent!important}
.sheet-total dt{white-space:nowrap}
.primary,.primary *{color:#fff!important}.info.warning{display:none!important}
.bk{position:fixed;inset:0;background:rgba(80,70,66,.42);z-index:90}
dialog#modal[open]{position:fixed!important;inset:0!important;margin:auto!important;height:fit-content!important;z-index:99}.person strong,.link{letter-spacing:0}`;
KEYS.forEach(k=>{const f=document.createElement('iframe');f.className='scr';f.id='s_'+k;const m=/Modal$/.test(k)?'<div class="bk"></div>':'';
 f.srcdoc='<!doctype html><html lang="en-US"><head><meta charset="utf-8"><style>'+SCREENS.css+'</style><style>'+OVR+'</style></head><body>'+m+SCREENS.html[k]+'</body></html>';$id('screens').appendChild(f)});
['Order','Proforma','Invoice','Download','Receipt'].forEach((l,i)=>$id('stepper').insertAdjacentHTML('beforeend',`<div class="st"><div class="bar"><i id="sb${i+1}"></i></div><div class="lab">${l}<b id="sl${i+1}">${l}</b></div></div>`));

/* ---------------- PDF documents ---------------- */
const row=(y,a,b,c='')=>`<div class="fx ${c}" style="top:${y}px"><span>${a}</span><b>${b}</b></div>`,ln=y=>`<div class="ln" style="top:${y}px"></div>`;
const paper=(id,title,no,meta,body,foot)=>`<div class="paper" id="${id}"><img src="assets/logo.png" alt=""><div class="dt">${title}</div><div class="no">${no}</div>
 <div class="bx" style="left:44px"><i>BILL TO</i><b>Hudson Trading Co.</b>Maya Brooks<br>220 Market Street, Suite 101<br>Albany, NY 12207</div><div class="bx" style="left:372px"><i>DETAILS</i>${meta}</div>${body}<div class="ft">${foot}</div></div>`;
const items=`<div class="hd" style="top:306px"></div>`+row(317,'Item','Amount')+row(368,'Creative Cloud All Apps for teams','$1,874.75')+`<div class="fx" style="top:392px;font-size:13px">25 licenses × $74.99 · Monthly</div>`+ln(426);
$id('papers').innerHTML=
 paper('pP','Proforma','PF-2026-035','Order ORD-2026-035<br>Issued 11/26/2026<br>Valid until 12/26/2026',items+row(452,'Subtotal','$1,874.75')+row(486,'Discount','$0.00')+row(520,'Sales tax','Applied on invoice')+ln(552)+row(578,'Total before tax','$1,874.75','tot'),'This is a proforma, not a tax invoice.<br>Racknap Easy US · 250 Market Street, Suite 400, Chicago, IL 60601')+
 paper('pI','Invoice','INV-2026-424','Order ORD-2026-035<br>Issued 11/26/2026<br>Due 12/26/2026',items+row(452,'Subtotal','$1,874.75')+row(486,'Discount','$0.00')+row(520,'New York State tax (4%)','$74.99')+row(554,'Albany County tax (4%)','$74.99')+ln(586)+row(612,'Total due','$2,024.73','tot'),'Payment is due by the invoice due date.<br>Racknap Easy US · 250 Market Street, Suite 400, Chicago, IL 60601')+
 paper('pR','Receipt','RC-INV-2026-424','Invoice INV-2026-424<br>Paid 11/26/2026<br>Order ORD-2026-035',items+row(452,'Subtotal','$1,874.75')+row(486,'Sales tax (8%)','$149.98')+ln(518)+row(544,'Amount paid','$2,024.73','tot')+row(596,'Balance due','$0.00')+'<div class="stamp">✓ Paid in full</div>','Thank you for your business.<br>Racknap Easy US · 250 Market Street, Suite 400, Chicago, IL 60601')+
 `<div class="chip" id="chip"><div class="pdf">PDF</div><b>INV-2026-424.pdf</b><small>Download complete</small><div class="ok"></div></div>`;

function timeline(){
/* ---------------- helpers ---------------- */
const SY=40,END=83.7,CX=1335;
let CAM={S:.8,ux:720,uy:470,cx:960,cy:545,rx:0,ry:0};
function cam(t,d,to,e){const f={...CAM},n={...CAM,...to},p={};for(const k in n)p[k]=[f[k],n[k]];tw('#device',t,d,p,e||'inout');CAM=n}
let C={x:1180,y:620};function mv(t,d,p,e){tw('#cursor',t,d,{x:[C.x,p.x],y:[C.y,p.y]},e||'inout');C={x:p.x,y:p.y}}
function click(t,btn){tw('#cursor',t,.07,{s:[1,.8]});tw('#cursor',t+.07,.2,{s:[.8,1]});const r=document.createElement('div');r.className='ripple';r.style.left=(C.x-30)+'px';r.style.top=(C.y-30)+'px';$id('ripples').appendChild(r);
  set(r,0,{opacity:0,s:.2});tw(r,t,.55,{opacity:[.9,0],s:[.2,1.6]});if(btn){tw(btn,t,.07,{s:[1,.95]});tw(btn,t+.07,.22,{s:[.95,1]})}}
const fadeOut=(s,t,d=.3)=>tw(s,t,d,{opacity:[1,0]},'soft'),fadeIn=(s,t,d=.3)=>tw(s,t,d,{opacity:[0,1]},'soft');
function capIn(n,t){const c='#c'+n;tw(c,t,.8,{opacity:[0,1],blur:[18,0],x:[-40,0]});tw(c+' .num',t,.6,{opacity:[0,1],y:[14,0]});tw(c+' p',t+.25,.7,{opacity:[0,1],y:[18,0]});
  if(n>=1){tw('#sb'+n,t,.6,{w:[0,100]});tw('#sl'+n,t,.4,{opacity:[0,1]});if(n>1)tw('#sl'+(n-1),t,.4,{opacity:[1,0]})}}
const capOut=(n,t)=>tw('#c'+n,t,.35,{opacity:[1,0],blur:[0,14],x:[0,-30]},'in');
// element lookup inside a screen; sel may be 'css' or 'css@index' or 'css~text'
function F(k,sel){const d=$id('s_'+k).contentDocument;let r;if(sel.includes('~')){const [s,x]=sel.split('~');r=[...d.querySelectorAll(s)].find(e=>e.textContent.trim().startsWith(x))}else{const [s,i]=sel.split('@');r=d.querySelectorAll(s)[+(i||0)]}if(!r)throw new Error('missing '+k+' '+sel);return r}
function box(k,sel,sc=0){const r=F(k,sel).getBoundingClientRect();return {l:r.left,t:r.top-sc,w:r.width,h:r.height,x:r.left+r.width/2,y:r.top+r.height/2-sc}}
const aim=(k,sel,sc=0,dx=0)=>{const b=box(k,sel,sc);return {x:b.x+dx,y:b.y+4}};
const look=(k,sel,sc=0,S=1.1,o={})=>{const b=box(k,sel,sc);return {S,ux:b.x+(o.dx||0),uy:b.y+SY+(o.dy||0),cx:CX,cy:545,rx:0,ry:0,...o.c}};
const scroll=(k,t,d,a,b)=>tw(F(k,'.content'),t,d,{y:[-a,-b]},'inout');
let prev=null;function show(k,t,d=.3){fadeIn('#s_'+k,t,d);if(prev)set('#s_'+prev,t+d+.02,{opacity:0});prev=k}
function hl(k,sel,sc,t,d,pad=7){const b=box(k,sel,sc),e=document.createElement('div');e.className='hl';Object.assign(e.style,{left:b.l-pad+'px',top:b.t-pad+'px',width:b.w+2*pad+'px',height:b.h+2*pad+'px'});$id('hls').appendChild(e);set(e,0,{opacity:0});tw(e,t,.4,{opacity:[0,1],s:[1.05,1]});fadeOut(e,t+d,.3)}
const toast=(n,t,d)=>{tw('#t'+n,t,.35,{opacity:[0,1],y:[20,0]});fadeOut('#t'+n,t+d,.3)};
const modalIn=(k,t)=>{show(k,t,.12);fadeIn(F(k,'.bk'),t,.25);tw(F(k,'dialog'),t,.4,{opacity:[0,1],s:[.94,1],y:[18,0]})};
const wide={S:.76,ux:720,uy:470,cx:1312,cy:550,rx:2,ry:-6};
const dd=(k,l)=>[...F(k,'.app-header').ownerDocument.querySelectorAll('dt')].find(e=>e.textContent.trim()===l);

/* ---------------- initial state ---------------- */
['#shade','#stepper','#cursor','#t1','#t2','#t3','#t4','#fin','#pP','#pI','#pR','#chip','#c0','#c1','#c2','#c3','#c4','#c5','#device'].forEach(s=>set(s,0,{opacity:0}));
for(let i=1;i<=5;i++){set('#sl'+i,0,{opacity:0});set('#sb'+i,0,{w:0})}
KEYS.forEach(k=>set('#s_'+k,0,{opacity:0}));set('#s_orders',.01,{opacity:1});prev='orders';
tw('#glowA',0,90,{x:[0,260],y:[0,-140]},'lin');tw('#glowB',0,90,{x:[0,-280],y:[0,160]},'lin');tw('#grid',0,90,{s:[1,1.15]},'lin');

/* 3.4 INTRO: the orders list, a new order lands */
CAM={S:1.7,ux:1000,uy:330,cx:1500,cy:470,rx:16,ry:-34};cam(0,0,{});
tw('#device',3.0,.6,{opacity:[0,1]},'soft');
cam(3.0,2.2,wide,'out');fadeIn('#shade',4.0,.7);capIn(0,4.3);
const rows=[...F('orders','#main tbody').children],rh=rows[0].getBoundingClientRect().height;
tw(rows[0],6.5,.5,{opacity:[0,1],x:[-40,0]});rows.slice(1).forEach(r=>tw(r,6.35,.5,{y:[-rh,0]},'inout'));
cam(5.4,1.6,look('orders','#main tbody tr',0,1.0,{dy:70}));
toast(1,6.6,2.6);hl('orders','#main tbody tr',0,7.1,2.0,0);
fadeIn('#cursor',8.0,.3);mv(8.3,1.2,aim('orders','#main tbody .link'));click(9.9);
capOut(0,10.2);

/* 10.7 STEP 1: order details */
show('order',10.1);capIn(1,10.7);fadeIn('#stepper',10.6,.5);
cam(10.1,1.5,look('order','.sheet-panel~Order details',0,1.1,{dx:215,dy:20}));mv(10.9,1.6,{x:1040,y:520});
hl('order','.sheet-panel~Order details',0,12.0,1.5,2);hl('order','.sheet-panel~Customer details',0,13.7,1.4,2);
const o1=360;scroll('order',15.2,1.2,0,o1);cam(15.2,1.3,look('order','.sheet-panel~Order items',o1,1.16));
hl('order','#main tbody tr',o1,16.6,1.5,0);
const oMax=F('order','.content').getBoundingClientRect().bottom-900;
scroll('order',18.2,.9,o1,oMax);cam(18.2,1.0,look('order','.sheet-actions',oMax,1.05,{dy:-250}));
mv(18.3,1.0,aim('order','[data-action="x-approve"]',oMax));click(19.5,F('order','[data-action="x-approve"]'));
set(F('orderModal','.content'),0,{y:-oMax});modalIn('orderModal',19.6);cam(19.6,.9,{S:1.25,ux:720,uy:490});
mv(20.1,.7,aim('orderModal','[data-action="x-approveConfirm"]'));click(21.0,F('orderModal','[data-action="x-approveConfirm"]'));
show('orderApproved',21.1);cam(21.2,1.0,look('orderApproved','.sheet-panel~Order details',0,1.0,{dx:225,dy:190}));toast(2,21.4,2.4);
hl('orderApproved','dl.sheet-data > div@3',0,21.9,1.2,4);

/* 23.6 STEP 2: proforma */
capOut(1,23.1);capIn(2,23.6);
cam(23.1,1.1,wide);mv(23.3,1.1,aim('orderApproved','.module-tree button~Proforma'));click(24.7);
show('proformas',24.8);cam(25.0,1.2,look('proformas','#main tbody tr',0,1.0,{dy:70}));
mv(25.6,.9,aim('proformas','#main tbody .link'));click(26.9);
show('proforma',27.0);cam(27.0,1.3,look('proforma','.sheet-panel',0,.96));mv(27.4,1.3,{x:1000,y:600});
hl('proforma','dl.sheet-data > div~Proforma number',0,28.5,1.7,4);
const p1=box('proforma','.sheet-panel~Proforma items').t-190;scroll('proforma',30.6,1.4,0,p1);cam(30.6,1.5,look('proforma','.sheet-total',p1,1.25,{dx:-130,dy:-70}));
hl('proforma','.sheet-total dl > div@2',p1,32.5,2.0,4);
scroll('proforma',35.0,1.1,p1,0);cam(35.0,1.2,look('proforma','#bConvert',0,1.1,{dx:-330,dy:260}));
mv(35.3,1.2,aim('proforma','#bConvert'));click(37.0,F('proforma','#bConvert'));

/* 38.6 STEP 3: final invoice, taxes applied */
capOut(2,37.9);show('invoice',37.2,.4);toast(3,37.6,2.6);capIn(3,38.6);
cam(37.3,1.5,look('invoice','.sheet-panel',0,.96));mv(37.8,1.4,{x:1010,y:640});
hl('invoice','dl.sheet-data > div~Invoice number',0,39.4,1.8,4);
const i1=box('invoice','.sheet-panel~Bill to').t-230;scroll('invoice',41.9,1.2,0,i1);cam(41.9,1.3,look('invoice','.sheet-panel~Bill to',i1,.97));
const i2=box('invoice','.sheet-panel~Invoice items').t-170;scroll('invoice',44.8,1.2,i1,i2);cam(44.8,1.3,look('invoice','.sheet-panel~Invoice items',i2,.98));
hl('invoice','#main tbody tr',i2,46.3,1.6,0);
{const T1=F('invoice','#tax1'),T2=F('invoice','#tax2'),TT=T2.nextElementSibling,h=T1.getBoundingClientRect().height,m=(el,t,a,b)=>{el.dataset.f='money';tw(el,t,.9,{num:[a,b]},'soft')};
 cam(48.0,1.3,look('invoice','.sheet-total',i2,1.42,{dx:-70}));fadeOut('#cursor',47.8,.3);
 tw(TT,49.3,.4,{y:[-2*h,-h]},'inout');tw(T1,49.5,.45,{opacity:[0,1],x:[-24,0]});m(T1.children[1],49.6,0,74.99);m(TT.children[1],49.7,1874.75,1949.74);
 tw(TT,50.9,.4,{y:[-h,0]},'inout');tw(T2,51.1,.45,{opacity:[0,1],x:[-24,0]});m(T2.children[1],51.2,0,74.99);m(TT.children[1],51.3,1949.74,2024.73);
 hl('invoice','.sheet-total dl > div:last-child',i2,52.6,2.0,6)}

/* 55.7 STEP 4: download */
capOut(3,55.2);capIn(4,55.7);
const iMax=F('invoice','.content').getBoundingClientRect().bottom-900;
scroll('invoice',55.0,1.0,i2,iMax);cam(55.0,1.1,look('invoice','[data-action="x-print"]',iMax,1.12,{dx:-330,dy:-250}));
C={x:1000,y:560};fadeIn('#cursor',55.5,.3);mv(55.8,1.0,aim('invoice','[data-action="x-print"]',iMax));click(57.2,F('invoice','[data-action="x-print"]'));
fadeOut('#cursor',57.7,.25);cam(57.4,1.3,{S:.74,ux:720,uy:470,cx:CX+40,cy:550,rx:4,ry:-14});tw('#device',57.4,.9,{blur:[0,7],opacity:[1,.5]},'soft');
const PX=CX-320;
tw('#pI',57.4,1.1,{opacity:[0,1],x:[PX+250,PX],y:[420,92],s:[.25,1],ry:[-35,-9],rx:[14,3],rz:[5,0]},'out');tw('#pI',58.5,5.0,{ry:[-9,7],y:[92,84]},'soft');
tw('#chip',59.2,.6,{opacity:[0,1],x:[PX+150,PX-70],y:[860,860],s:[.9,1]},'back');
tw('#chip',63.3,.4,{opacity:[1,0],y:[860,900]},'in');tw('#pI',63.5,.6,{opacity:[1,0],x:[PX,PX+420],y:[84,140],s:[1,.8],ry:[7,30]},'in');

/* 64.3 STEP 5: payment and receipt */
capOut(4,63.8);capIn(5,64.3);
scroll('invoice',62.0,.5,iMax,0);tw('#device',63.6,.8,{blur:[7,0],opacity:[.5,1]},'soft');cam(63.6,1.3,look('invoice','[data-action^="payment"]',0,1.08,{dx:-330,dy:270}));
C={x:1050,y:480};fadeIn('#cursor',64.5,.3);mv(64.8,.9,aim('invoice','[data-action^="payment"]'));click(66.0,F('invoice','[data-action^="payment"]'));
modalIn('invoiceModal',66.1);cam(66.1,.9,{S:1.25,ux:720,uy:490});
mv(66.7,.8,aim('invoiceModal','[data-action^="payConfirm"]'));click(67.8,F('invoiceModal','[data-action^="payConfirm"]'));
show('invoicePaid',67.9);cam(68.0,1.0,look('invoicePaid','.sheet-panel',0,.96));toast(4,68.2,2.0);hl('invoicePaid','.sheet-head .badge',0,68.7,1.3,6);
cam(70.0,1.0,wide);mv(69.9,1.1,aim('invoicePaid','.module-tree button~Receipts'));click(71.3);
show('receipts',71.4);cam(71.5,1.0,look('receipts','#main tbody tr',0,1.0,{dy:90}));hl('receipts','#main tbody tr',0,72.2,1.2,0);
mv(71.8,.9,aim('receipts','#main tbody .link'));click(73.2);fadeOut('#cursor',73.5,.25);
cam(73.3,1.2,{S:.74,ux:720,uy:470,cx:CX+40,cy:550,rx:4,ry:-14});tw('#device',73.3,.9,{blur:[0,7],opacity:[1,.5]},'soft');
tw('#pR',73.3,1.0,{opacity:[0,1],x:[PX-120,PX],y:[300,92],s:[.3,1],ry:[-30,-8],rx:[12,3]},'out');tw('#pR',74.3,2.8,{ry:[-8,4],y:[92,86]},'soft');
tw(document.querySelector('#pR .stamp'),74.5,.45,{opacity:[0,1],s:[1.5,1]},'back');

/* 77.2 RESULT: the whole paper trail */
capOut(5,76.8);fadeOut('#stepper',76.8,.3);fadeOut('#shade',76.9,.5);tw('#device',76.9,.6,{opacity:[.5,0]},'soft');
const PY=175,ps=.88,cx3=[960-590,960,960+590].map(c=>c-320);
tw('#pR',77.1,1.1,{x:[PX,cx3[2]],y:[86,PY],s:[1,ps],ry:[4,-8],rx:[3,0]},'inout');
tw('#pI',77.3,1.0,{opacity:[0,1],x:[cx3[1],cx3[1]],y:[PY+160,PY],s:[ps*.9,ps],ry:[0,0],rx:[8,0],rz:[0,0]});
tw('#pP',77.5,1.0,{opacity:[0,1],x:[cx3[0]-160,cx3[0]],y:[PY+60,PY],s:[ps*.9,ps],ry:[24,8]});
tw('#fin',78.0,.8,{opacity:[0,1],blur:[24,0],y:[20,0]});
['#pP','#pI','#pR'].forEach((s,i)=>tw(s,78.6,5.8,{s:[ps,ps+.03],y:[PY,PY-8]},'lin'));
fadeOut('#cursor',END,.1);
}
