// Split-screen timeline (animation engine from D2/D7). Times are seconds in the finished video.
// Music: 112 BPM, first downbeat at 10 s; b(k) is the start of bar k. Steps change on bars 8, 15 and 22; the close starts on bar 31.
const qs=new URLSearchParams(location.search);if(qs.has('notext'))document.body.classList.add('notext');
const $h=(id,h)=>document.getElementById(id).innerHTML=h;
$h('stepper',['Order','Approve','Invoice','Payment'].map((l,i)=>`<div class="st"><div class="bar"><i id="sb${i+1}"></i></div><div class="lab">${l}<b id="sl${i+1}">${l}</b></div></div>`).join(''));
const TICK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',CUR='<svg viewBox="0 0 30 30"><path d="M4 2l20 11-9 2-4 9z" fill="#211E1E" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
const NOTES={L:['Order placed','Order approved',`Invoice ${INV.id} is ready`],R:['New order from Lakeshore Realty','Order approved. Invoice created.','Payment received: $324.00']};
$h('devs',[['L','CUSTOMER','Lakeshore Realty','customer.racknapeasy.example.com'],['R','MSP','Great Lakes Cloud','msp.racknapeasy.example.com']].map(([k,a,n,u])=>`<div class="dev" id="dev${k}"><div class="side">${a}<span>${n}</span></div><div class="frame"><i class="d" style="left:16px"></i><i class="d" style="left:36px"></i><i class="d" style="left:56px"></i><div class="url">${u}</div><div class="screen" id="screen${k}"><div class="zoom" id="zoom${k}"><div class="host" id="host${k}"></div><div id="rings${k}"></div><div id="ripples${k}"></div><div class="cursor" id="cursor${k}">${CUR}</div></div>${NOTES[k].map((t,i)=>`<div class="note" id="note${k}${i+1}"><div><i>${TICK}</i>${t}</div></div>`).join('')}</div><div class="dim" id="dim${k}"></div></div><div class="flash" id="flash${k}"></div></div>`).join(''));
$h('chips',['<path d="M5 8h14l1 13H4z"/><path d="M8.5 8a3.5 3.5 0 0 1 7 0"/>','<path d="M5 12.5l4.5 4.5L19 7.5"/>','<path d="M6 3h9l4 4v14H6z"/><path d="M9.5 11h6M9.5 15h6"/>','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'].map((p,i)=>`<div class="chip" id="chip${i+1}"><svg viewBox="0 0 24 24">${p}</svg></div>`).join(''));

/* screens live in shadow roots so the dashboard's CSS stays separate from the video's */
const LEFT=n=>n[0]==='l'||['mOrder','mPay','mDone'].includes(n),R={},rootOf=n=>R[LEFT(n)?'L':'R'];
for(const k of ['L','R']){const root=R[k]=document.getElementById('host'+k).attachShadow({mode:'open'});
root.innerHTML='<style>'+APP_CSS.replace(/:root/g,':host').replace(/(^|[\s,}])(html|body)(?=[\s,{.:#>])/g,'$1.appbody')+`
.appbody{position:absolute;inset:0;width:880px;height:720px;min-height:0!important;overflow:hidden;background:#f7f8fa}
.scr{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:#f7f8fa}
.scr .shell{height:720px;min-height:0}.scr .app-header,.scr .left-rail{position:relative;top:0;z-index:5}.scr .left-rail{z-index:4;height:654px}
.scr *{transition:none!important;animation:none!important;outline:none!important}
.scr #tableArea th,.scr #tableArea td{padding-left:5px!important;padding-right:5px!important}
.back{position:absolute;inset:0;background:rgba(32,43,59,.42)}
.mw{position:absolute;inset:0;display:grid;place-items:center}
.mw dialog{position:relative!important;inset:auto!important;margin:0!important;display:block;transform:none;max-height:860px!important}
.mw .dialog-body{max-height:none!important}
.paybox h3{margin:22px 0 10px;font-size:14px}.payamt{display:flex;justify-content:space-between;align-items:center;padding:18px 20px;border-radius:10px;background:#fff7f4;border:1px solid #f5bda6}.payamt span{color:#6b7585}.payamt strong{font-size:28px}
.paym{position:relative;display:flex;align-items:center;gap:14px;padding:15px 18px;border:1px solid #dfe3e9;border-radius:10px;margin-top:10px}.paym small{display:block;color:#6b7585;margin-top:3px}
.paym>i{width:20px;height:20px;border:2px solid #b9c0ca;border-radius:50%;display:grid;place-items:center}.paym>i b{width:10px;height:10px;border-radius:50%;background:#ee6024}
.paylogo{width:50px;height:32px;border-radius:6px;background:#211E1E;color:#fff;font-weight:700;font-size:11px;display:grid;place-items:center}
#pmSel{position:absolute;inset:-1px;border:2px solid #ee6024;border-radius:10px}
.dialog-foot [data-action=pay]{position:relative;min-width:150px;justify-content:center}#payT2{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:9px}
#spin{width:15px;height:15px;border-radius:50%;border:2px solid rgba(0,0,0,.25);border-top-color:#211E1E}
.paydone{text-align:center;padding:6px 0 20px}.paydone strong{font-size:26px}.paydone p{color:#6b7585;margin:8px 0 0}
.tick{width:72px;height:72px;margin:0 auto 16px;border-radius:50%;background:#177557;display:grid;place-items:center}.tick svg{width:40px;height:40px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}.tick path{stroke-dasharray:24}

.mw dialog{width:620px!important;max-width:620px!important}
.newrow td{background:#fff3ec!important}
.shop{display:grid;grid-template-columns:1fr 1fr;gap:18px}.scard{padding:22px;margin:0!important}.stop,.oitem{display:flex;gap:14px;align-items:center}.stop h2{font-size:17px;margin:0;line-height:1.25}.scard small,.oitem small{display:block;color:#6b7585;margin-top:4px;font-size:13px}
.stile{flex:none;width:48px;height:48px;border-radius:11px;color:#fff;font-weight:700;font-size:17px;display:grid;place-items:center}
.scard p{color:#4d5868;font-size:14.5px;line-height:1.45;margin:16px 0 18px;min-height:42px}.sfoot{display:flex;justify-content:space-between;align-items:center}.sfoot strong{font-size:25px}
.oitem{padding:16px 18px;border:1px solid #e5e8ed;border-radius:10px}.oitem strong{font-size:17px}.oqty{display:flex;justify-content:space-between;align-items:center;margin:18px 2px 8px;font-size:16px;font-weight:600}
.qbox{display:flex;align-items:center;gap:6px}.qbox b{min-width:52px;text-align:center;font-size:20px}.qbox button{width:40px;min-width:40px;padding:0;justify-content:center;font-size:20px}
#mOrder .review{display:block}#mOrder .review>div{display:flex;justify-content:space-between;padding:11px 2px;font-size:15px}#mOrder .ototal{font-size:20px!important}#mOrder .ototal strong{color:#c2491a;font-size:24px}
</style><div class="appbody">`+Object.entries(SCREENS).filter(([n])=>LEFT(n)===(k==='L')).sort((a,b)=>(a[0][0]==='m')-(b[0][0]==='m')).map(([n,h])=>n[0]==='m'?`<div class="scr" id="${n}" style="background:none"><div class="back"></div><div class="mw"><dialog id="modal" open>${h}</dialog></div></div>`:`<div class="scr" id="${n}">${h}</div>`).join('')+'</div>'}
R.L.querySelector('#pm1').insertAdjacentHTML('beforeend','<div id="pmSel"></div>');R.L.querySelector('#payT2').insertAdjacentHTML('afterbegin','<span id="spin"></span>');

/* ---------- engine ---------- */
const TW=[],DEF={opacity:1,x:0,y:0,s:1,sx:1,rx:0,ry:0,rz:0,blur:0,w:0,ls:0,num:0,dash:0,cx:960,cy:540,ux:720,uy:470,S:1};
const EZ={lin:p=>p,out:p=>1-Math.pow(1-p,4),in:p=>p*p*p,inout:p=>p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2,back:p=>{const c1=1.6,c3=c1+1;return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)},soft:p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2};
// 'lShop| .scard' addresses an element inside a captured screen; anything else is a normal selector
const Q=s=>{if(typeof s!=='string')return [s];const [n,q]=s.split('|');const r=q===undefined?[...document.querySelectorAll(s)]:q.trim()?[...rootOf(n).querySelectorAll('#'+n+' '+q)]:[rootOf(n).querySelector('#'+n)];if(!r.length||!r[0])throw Error('missing '+s);return r};
function tw(sel,s,d,props,e){Q(sel).forEach(el=>{for(const k in props){const v=props[k];TW.push(Array.isArray(v)?{el,k,from:v[0],to:v[1],s,d,e:e||'out'}:{el,k,to:v,s,d,e:e||'out'})}})}
const set=(sel,s,p)=>tw(sel,s,0,p,'lin');let G;
function build(){G=new Map();TW.forEach((w,i)=>{w.i=i;let a=G.get(w.el);if(!a)G.set(w.el,a={});(a[w.k]||(a[w.k]=[])).push(w)});for(const [,a] of G)for(const k in a)a[k].sort((p,q)=>p.s-q.s||p.i-q.i)}
function val(g,t){if(t<g[0].s)return g[0].from??DEF[g[0].k];let c=DEF[g[0].k];for(const w of g){if(w.s>t)break;const f=w.from??c,p=w.d<=0?1:Math.min(1,(t-w.s)/w.d);c=f+(w.to-f)*EZ[w.e](p)}return c}
function render(t){for(const [el,a] of G){const v={};for(const k in a)v[k]=val(a[k],t);const st=el.style;
 if('cx' in v)st.transform=`translate(${v.cx}px,${v.cy}px) rotateX(${v.rx}deg) rotateY(${v.ry}deg) scale(${v.S}) translate(${-v.ux}px,${-v.uy}px)`;
 else if(['x','y','s','sx','rz'].some(k=>k in v))st.transform=`translate(${v.x||0}px,${v.y||0}px) rotate(${v.rz||0}deg) scale(${v.s??1}) scaleX(${v.sx??1})`;
 if('opacity' in v){st.opacity=v.opacity;st.visibility=v.opacity<=.002?'hidden':'visible'}
 if('blur' in v)st.filter=v.blur>.05?`blur(${v.blur.toFixed(2)}px)`:'none';
 if('w' in v)st.width=v.w+'%';if('ls' in v)st.letterSpacing=v.ls+'em';if('dash' in v)st.strokeDashoffset=v.dash;
 if('num' in v)el.textContent=el.dataset.m?'$'+v.num.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):Math.round(v.num)}}
const fadeIn=(s,t,d=.3)=>tw(s,t,d,{opacity:[0,1]},'soft'),fadeOut=(s,t,d=.3)=>tw(s,t,d,{opacity:[1,0]},'soft');
const blurIn=(s,t,d=.8,b=34)=>tw(s,t,d,{opacity:[0,1],blur:[b,0],s:[1.14,1],ls:[.06,-.02]}),smearOut=(s,t)=>tw(s,t,.35,{opacity:[1,0],blur:[0,22],sx:[1,1.3],x:[0,80]},'in');


/* ---------- helpers ---------- */
const BAR=240/112,b=k=>10+k*BAR,END=b(34),DURATION=90;
// layouts: 'L' and 'R' bring one side forward and shade the other, 'B' shows both equally
const LAY={B:{L:{S:.97,cx:478,ry:0},R:{S:.97,cx:1442,ry:0},x:960},L:{L:{S:1.06,cx:502,ry:0},R:{S:.86,cx:1500,ry:-9},x:1046},R:{L:{S:.86,cx:420,ry:9},R:{S:1.06,cx:1418,ry:0},x:874}};
const CAM={};function cam(k,t,d,to,e){const n={...CAM[k],...to},p={};for(const q in n)p[q]=[CAM[k][q],n[q]];tw('#dev'+k,t,d,p,e||'inout');CAM[k]=n}
let LX=960,DIM={L:0,R:0};
function lay(m,t,d=1.2,e){for(const k of ['L','R']){cam(k,t,d,LAY[m][k],e);const v=m==='B'||m===k?0:.45;tw('#dim'+k,t,d,{opacity:[DIM[k],v]},'soft');DIM[k]=v}tw('#split',t,d,{x:[LX,LAY[m].x]},e||'inout');LX=LAY[m].x}
// zoom inside one screen around a point, never showing past the screen's edge
const Z={};function zoom(k,t,d,S,x=440,y=360){const c=(v,h)=>Math.min(Math.max(v,h/S),2*h-h/S),n={S,ux:c(x,440),uy:c(y,360),cx:440,cy:360,rx:0,ry:0},p={};for(const q in n)p[q]=[(Z[k]||n)[q],n[q]];tw('#zoom'+k,t,d,p,'inout');Z[k]=n}
let SCROLL={};const side=n=>LEFT(n)?'L':'R';
function box(s){const n=typeof s==='string'?s.split('|')[0]:s.n,e=(typeof s==='string'?Q(s)[0]:s.el).getBoundingClientRect(),o=document.getElementById('screen'+side(n)).getBoundingClientRect(),y=SCROLL[n]||0;return {n,x:e.left-o.left,y:e.top-o.top-y,w:e.width,h:e.height}}
const mid=(s,fx=.5,fy=.5)=>{const r=box(s);return [r.x+r.w*fx,r.y+r.h*fy]};
const fact=(n,l)=>({n,el:Q(n+'|.sheet-data>div').find(d=>d.children[0].textContent.startsWith(l))||(()=>{throw Error(n+' '+l)})()});
const C={L:[620,520],R:[620,520]};
function mv(k,t,d,p,e){tw('#cursor'+k,t,d,{x:[C[k][0],p[0]],y:[C[k][1],p[1]]},e||'inout');C[k]=p}
function click(k,t,btn){tw('#cursor'+k,t,.07,{s:[1,.8]});tw('#cursor'+k,t+.07,.2,{s:[.8,1]});const r=document.createElement('div');r.className='ripple';r.style.left=C[k][0]-30+'px';r.style.top=C[k][1]-30+'px';document.getElementById('ripples'+k).append(r);
 set(r,0,{opacity:0,s:.2});tw(r,t,.55,{opacity:[.9,0],s:[.2,1.6]});if(btn){tw(btn,t,.07,{s:[1,.95]});tw(btn,t+.07,.22,{s:[.95,1]})}}
function ring(s,t,d,pad=6){const r=box(s),e=document.createElement('div');e.className='ring';e.style.cssText=`left:${r.x-pad}px;top:${r.y-pad}px;width:${r.w+pad*2}px;height:${r.h+pad*2}px`;document.getElementById('rings'+side(r.n)).append(e);set(e,0,{opacity:0});tw(e,t,.35,{opacity:[0,1],s:[1.05,1]});fadeOut(e,t+d,.25)}
function go(from,to,t){fadeIn(to+'|',t,.25);set(from+'|',t+.3,{opacity:0});tw(to+'|#main',t,.5,{y:[14,0]})}
function swap(from,to,t){fadeIn(to+'|',t,.3);set(from+'|',t+.35,{opacity:0})}
function scroll(n,t,d,y){tw(n+'|.content',t,d,{y:[-(SCROLL[n]||0),-y]},'inout');SCROLL[n]=y}
const openM=(n,t)=>{fadeIn(n+'|',t,.25);tw(n+'|dialog',t,.45,{y:[26,0],s:[.96,1]})},closeM=(n,t)=>fadeOut(n+'|',t,.25);
const note=(k,i,t,d=2.6)=>{const s='#note'+k+i;tw(s,t,.4,{opacity:[0,1],y:[24,0]});tw(s,t+d,.3,{opacity:[1,0],y:[0,14]},'in')};
// the order's token flies over the split; the receiving side lights up when it lands
function send(i,from,t,d=1.1){const a=from==='L'?760:1160,z=1920-a,s='#chip'+i;tw(s,t,.3,{opacity:[0,1],s:[.3,1]},'back');tw(s,t,d,{x:[a,z]},'inout');tw(s,t,d/2,{y:[590,520]},'soft');tw(s,t+d/2,d/2,{y:[520,590]},'soft');tw(s,t+d-.05,.35,{opacity:[1,0],s:[1,1.7]});
 const k=from==='L'?'R':'L';tw('#flash'+k,t+d-.05,.2,{opacity:[0,1]});tw('#flash'+k,t+d+.25,.9,{opacity:[1,0]},'soft');tw('#split',t+d*.35,.2,{sx:[1,4]});tw('#split',t+d*.55,.6,{sx:[4,1]});return t+d}
function capIn(n,t){tw('#c'+n,t,.8,{opacity:[0,1],blur:[18,0],y:[-22,0]});tw('#sb'+n,t,.6,{w:[0,100]});fadeIn('#sl'+n,t);if(n>1){fadeOut('#sl'+(n-1),t);tw('#c'+(n-1),t-.3,.3,{opacity:[1,0],blur:[0,14],y:[0,-14]},'in')}}

/* ---------- timeline ---------- */
function timeline(){
 ['#h1','#h2','#o1','#o2','#w1','#w2','#w3','#stepper','#cursorL','#cursorR','#split','#dimL','#dimR','#flashL','#flashR','#chip1','#chip2','#chip3','#chip4',...['L','R'].flatMap(k=>[1,2,3].map(i=>'#note'+k+i))].forEach(s=>set(s,0,{opacity:0}));
 for(let i=1;i<=4;i++){set('#c'+i,0,{opacity:0});set('#sl'+i,0,{opacity:0});set('#sb'+i,0,{w:0})}
 for(const n in SCREENS)set(n+'|',0,{opacity:['lShop','rOrders0'].includes(n)?1:0});
 tw('#glowA',0,DURATION,{x:[0,260],y:[0,-140]},'lin');tw('#glowB',0,DURATION,{x:[0,-280],y:[0,160]},'lin');tw('#grid',0,DURATION,{s:[1,1.15]},'lin');
 for(const k of ['L','R']){zoom(k,0,0,1);set('#cursor'+k,0,{x:C[k][0],y:C[k][1]})}

 // OPENING 3.4 - 10: the two screens sit together, out of focus, behind the text
 const CY=592,START={S:1.02,ux:440,uy:380,cy:CY,rx:8};CAM.L={...START,cx:900,ry:-14};CAM.R={...START,cx:1020,ry:14};
 for(const k of ['L','R']){cam(k,0,0,{});tw('#dev'+k,3.4,1.6,{opacity:[0,.17]},'soft');set('#dev'+k,0,{blur:12})}
 cam('L',3.4,6.2,{cx:820,ry:-6},'lin');cam('R',3.4,6.2,{cx:1100,ry:6},'lin');
 blurIn('#h1',4.1);smearOut('#h1',6.5);blurIn('#h2',6.9);smearOut('#h2',9.45);

 // 1 ORDER: they split apart into customer and MSP
 let B=b(0),t;for(const k of ['L','R']){tw('#dev'+k,B-.35,.6,{opacity:[.17,1]},'soft');tw('#dev'+k,B-.35,1,{blur:[12,0]});CAM[k]={...CAM[k]}}
 cam('L',B-.35,1.6,{...LAY.B.L,rx:0},'out');cam('R',B-.35,1.6,{...LAY.B.R,rx:0},'out');tw('#split',B,.9,{opacity:[0,1]},'soft');set('#split',0,{x:960});
 capIn(1,B+.3);fadeIn('#stepper',B+.3,.5);
 Q('lShop|.scard').forEach((e,i)=>tw(e,B+.1+i*.1,.6,{opacity:[0,1],y:[26,0]}));Q('rOrders0|#tableArea tbody tr').forEach((e,i)=>tw(e,B+.1+i*.1,.6,{opacity:[0,1],y:[18,0]}));
 lay('L',B+2);fadeIn('#cursorL',B+2.2);mv('L',B+2.5,1.3,mid('lShop|#card0 .primary'));click('L',B+4,'lShop|#card0 .primary');
 openM('mOrder',B+4.1);zoom('L',B+4.1,1.1,1.2,440,370);
 ['osub','otax','otot'].forEach((s,i)=>{const e=Q('mOrder|#'+s)[0];e.dataset.m=1;set(e,0,{num:[30,2.4,32.4][i]})});set('mOrder|#oq',0,{num:1});
 mv('L',B+4.9,1,mid('mOrder|#oplus'));for(let q=2;q<=10;q++){const u=B+6.1+(q-2)*.16;if(q%2===0)click('L',u);set('mOrder|#oq',u+.05,{num:q});set('mOrder|#osub',u+.05,{num:30*q});set('mOrder|#otax',u+.05,{num:2.4*q});set('mOrder|#otot',u+.05,{num:32.4*q})}
 ring('mOrder|.ototal',B+8,1.5,4);mv('L',B+9,1.1,mid('mOrder|.dialog-foot .primary'));click('L',B+10.6,'mOrder|.dialog-foot .primary');
 closeM('mOrder',B+10.7);go('lShop','lOrder0',B+10.75);zoom('L',B+10.8,1,1);note('L',1,B+11.1);lay('B',B+11.6,1.1);fadeOut('#cursorL',B+11.4);
 t=send(1,'L',b(6),1.15);set('rOrders1|',t,{opacity:1});set('rOrders0|',t,{opacity:0});
 {const rs=Q('rOrders1|#tableArea tbody tr'),h=rs[0].getBoundingClientRect().height;rs.slice(1).forEach(r=>tw(r,t,.55,{y:[-h,0]},'out'));tw(rs[0],t+.15,.5,{opacity:[0,1],x:[-40,0]});rs[0].classList.add('newrow')}
 note('R',1,t+.2,2.5);ring('rOrders1|#tableArea tbody tr:nth-child(1)',t+.8,1.7,-2);ring(fact('lOrder0','Order number'),t+.8,1.7,3);

 // 2 APPROVE
 B=b(8);capIn(2,B);lay('R',B+.1);fadeIn('#cursorR',B+.2);mv('R',B+.5,1.2,mid('rOrders1|#tableArea tbody tr:nth-child(1) .link',.6));click('R',B+1.9);
 go('rOrders1','rOrder0',B+2);ring(fact('rOrder0','Company'),B+2.7,1.3,3);ring(fact('rOrder0','Order amount'),B+2.7,1.3,3);
 const down=box('rOrder0|[data-action=x-approve]').y-600;scroll('rOrder0',B+4.3,1.5,down);mv('R',B+4.9,1.4,mid('rOrder0|[data-action=x-approve]'));click('R',B+6.5,'rOrder0|[data-action=x-approve]');
 openM('mApprove',B+6.6);zoom('R',B+6.6,1,1.2,440,360);{const l=Q('mApprove|.sheet-data>div');ring({n:'mApprove',el:l[l.length-1]},B+7.6,1.2,4)}
 mv('R',B+7.9,1,mid('mApprove|.dialog-foot .primary'));click('R',B+9.3,'mApprove|.dialog-foot .primary');closeM('mApprove',B+9.4);swap('rOrder0','rOrder1',B+9.4);
 zoom('R',B+9.5,1,1);note('R',2,B+9.7,2.3);fadeOut('#cursorR',B+9.7);lay('B',B+9.9,1.1);
 t=send(2,'R',b(13),1.1);swap('lOrder0','lOrder1',t);note('L',2,t+.15,1.9);ring(fact('lOrder1','Approval'),t+.35,.85,3);ring(fact('rOrder1','Commercial status'),t+.35,.85,3);
 t=b(14)+.3;swap('lOrder1','lOrder2',t);swap('rOrder1','rOrder2',t);ring(fact('lOrder2','Fulfillment'),t+.15,1.2,3);ring(fact('rOrder2','Fulfillment'),t+.15,1.2,3);

 // 3 INVOICE: both sides open the same invoice at the same moment
 B=b(15);capIn(3,B);C.R=[300,420];C.L=[300,420];fadeIn('#cursorR',B+.1);mv('R',B+.2,1,mid('rOrder2|.module-row.is-current'));click('R',B+1.4);go('rOrder2','rInvs1',B+1.5);Q('rInvs1|#tableArea tbody tr')[0].classList.add('newrow');
 t=send(3,'R',b(16),1.1);note('L',3,t+.1,2.2);fadeIn('#cursorL',t);mv('L',t+.3,1,mid('lOrder2|[data-nav=Invoices]'));click('L',t+1.6);go('lOrder2','lInvs1',t+1.7);Q('lInvs1|#tableArea tbody tr')[0].classList.add('newrow');
 for(const k of ['L','R']){const l=k==='L'?'l':'r',s=b(18);mv(k,s-.1,1.1,mid(l+'Invs1|#tableArea tbody tr:nth-child(1) .link',.6));click(k,s+1.2);go(l+'Invs1',l+'Inv0',s+1.3);
  ring(fact(l+'Inv0','Invoice number'),s+2.1,1.3,3);const y=box(l+'Inv0|.sheet-total').y-330;scroll(l+'Inv0',s+3.7,1.4,y);mv(k,s+3.7,1.2,[240,600],'soft');ring(fact(l+'Inv0','Total'),s+5.2,1.5,4);scroll(l+'Inv0',b(22)-1.3,1.2,0)}
 fadeOut('#cursorR',b(21));

 // 4 PAYMENT
 B=b(22);capIn(4,B);lay('L',B+.1);mv('L',B+.4,1.1,mid('lInv0|[data-action^="payment:"]'));click('L',B+1.8,'lInv0|[data-action^="payment:"]');
 openM('mPay',B+1.9);zoom('L',B+1.9,1.1,1.2,440,360);['#pr1','#pmSel','#pr2','#payT2'].forEach(s=>set('mPay|'+s,0,{opacity:0}));
 mv('L',B+2.7,.9,mid('mPay|#pm1',.3));click('L',B+3.9);fadeIn('mPay|#pmSel',B+3.93,.15);tw('mPay|#pr1',B+3.93,.3,{opacity:[0,1],s:[.3,1]},'back');
 mv('L',B+4.6,.9,mid('mPay|[data-action=pay]'));click('L',B+5.8,'mPay|[data-action=pay]');fadeOut('mPay|#payT1',B+5.85,.12);fadeIn('mPay|#payT2',B+5.9,.12);tw('mPay|#spin',B+5.85,1.5,{rz:[0,900]},'lin');
 openM('mDone',B+7.2);set('mDone|.back',0,{opacity:0});set('mDone|.back',B+7.5,{opacity:1});set('mPay|',B+7.5,{opacity:0});set('lInv1|',B+7.6,{opacity:1});set('lInv0|',B+7.65,{opacity:0});
 tw('mDone|#tick',B+7.3,.5,{s:[.4,1]},'back');tw('mDone|#tick path',B+7.5,.45,{dash:[24,0]});
 mv('L',B+8,.9,mid('mDone|.dialog-foot .primary'));click('L',B+9.4,'mDone|.dialog-foot .primary');closeM('mDone',B+9.5);zoom('L',B+9.5,1,1);fadeOut('#cursorL',B+9.8);lay('B',B+9.7,1.1);
 t=send(4,'L',b(27),1.15);swap('rInv0','rInv1',t);note('R',3,t+.2,3);
 for(const k of ['L','R']){const n=(k==='L'?'l':'r')+'Inv1';ring(n+'|.sheet-head .badge',t+.6,2,6);ring(fact(n,'Paid date'),t+3.1,2.6,4)}

 // CLOSE: the two sides come back together
 B=b(31);tw('#c4',B-.1,.35,{opacity:[1,0],blur:[0,14],y:[0,-14]},'in');fadeOut('#stepper',B-.1);fadeOut('#split',B-.1,.4);
 for(const k of ['L','R'])tw('#dev'+k,B,.9,{opacity:[1,.17],blur:[0,12]},'soft');
 cam('L',B,1.4,{S:1,cx:820,ry:-6,rx:6});cam('R',B,1.4,{S:1,cx:1100,ry:6,rx:6});cam('L',B+1.4,5.6,{cx:930,ry:0},'lin');cam('R',B+1.4,5.6,{cx:990,ry:0},'lin');
 set('#o1',B,{opacity:1});['#w1','#w2','#w3'].forEach((s,i)=>tw(s,B+.35+i*BAR/4,.55,{opacity:[0,1],blur:[22,0],y:[30,0]}));tw('#o1',B+2.7,.35,{opacity:[1,0],blur:[0,20],s:[1,1.08]},'in');
 blurIn('#o2',B+3.1);smearOut('#o2',END-.33);
 build();
}

/* ---------- player ---------- */
const stage=document.getElementById('stage'),$id=i=>document.getElementById(i);
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(${(innerWidth-1920*k)/2}px,${(innerHeight-1080*k)/2}px) scale(${k})`}
let playing=!qs.has('t'),tNow=+qs.get('t')||0,last=performance.now();
const show=t=>{tNow=t;render(t);$id('sc').value=t/DURATION*1000;$id('tm').textContent=t.toFixed(1)+'s'};
window.ready=Promise.all(Object.values(R).flatMap(r=>[...r.querySelectorAll('img')]).map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>{timeline();fit();addEventListener('resize',fit);show(tNow);
 if(qs.has('render')){$id('ui').style.display='none';return}
 $id('pp').onclick=()=>{playing=!playing;$id('pp').textContent=playing?'Pause':'Play'};$id('sc').oninput=()=>{playing=false;$id('pp').textContent='Play';show($id('sc').value/1000*DURATION)};
 requestAnimationFrame(function loop(n){if(playing)show((tNow+(n-last)/1000)%DURATION);last=n;requestAnimationFrame(loop)})});
