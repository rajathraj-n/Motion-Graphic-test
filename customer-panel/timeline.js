// Animation engine (same as D2) + timeline. Times are seconds in the finished video.
// Music: 112 BPM, first downbeat at 10 s; b(k) is the start of bar k. Sections change on bars 5, 10, 15 and 20.
const qs=new URLSearchParams(location.search);if(qs.has('notext'))document.body.classList.add('notext');
document.getElementById('stepper').innerHTML=['Dashboard','Subscriptions','Orders','Invoices','Payment'].map((l,i)=>`<div class="st"><div class="bar"><i id="sb${i+1}"></i></div><div class="lab">${l}<b id="sl${i+1}">${l}</b></div></div>`).join('');

/* screens live in a shadow root so the dashboard's CSS stays separate from the video's */
const root=document.getElementById('host').attachShadow({mode:'open'});
root.innerHTML='<style>'+APP_CSS.replace(/:root/g,':host').replace(/(^|[\s,}])(html|body)(?=[\s,{.:#>])/g,'$1.appbody')+`
.appbody{position:absolute;inset:0;width:1440px;height:900px;min-height:0!important;overflow:hidden;background:#f7f8fa}
.scr{position:absolute;inset:0;overflow:hidden;background:#f7f8fa}
.scr .shell{height:900px;min-height:0}.scr .app-header,.scr .left-rail{position:relative;top:0;z-index:5}.scr .left-rail{z-index:4;height:834px}
.scr *{transition:none!important;animation:none!important;outline:none!important}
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
</style><div class="appbody">`+Object.entries(SCREENS).sort((a,b)=>(a[0][0]==='m')-(b[0][0]==='m')).map(([n,h])=>n[0]==='m'?`<div class="scr" id="${n}" style="background:none"><div class="back"></div><div class="mw"><dialog id="modal" open>${h}</dialog></div></div>`:`<div class="scr" id="${n}">${h}</div>`).join('')+'</div>';
root.querySelector('#pm1').insertAdjacentHTML('beforeend','<div id="pmSel"></div>');root.querySelector('#payT2').insertAdjacentHTML('afterbegin','<span id="spin"></span>');

/* ---------- engine ---------- */
const TW=[],DEF={opacity:1,x:0,y:0,s:1,sx:1,rx:0,ry:0,rz:0,blur:0,w:0,ls:0,num:0,dash:0,cx:960,cy:540,ux:720,uy:470,S:1};
const EZ={lin:p=>p,out:p=>1-Math.pow(1-p,4),in:p=>p*p*p,inout:p=>p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2,back:p=>{const c1=1.6,c3=c1+1;return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)},soft:p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2};
// 'subs| tbody tr' addresses an element inside a captured screen; anything else is a normal selector
const Q=s=>{if(typeof s!=='string')return [s];const [n,q]=s.split('|');const r=q===undefined?[...document.querySelectorAll(s)]:q.trim()?[...root.querySelectorAll('#'+n+' '+q)]:[root.querySelector('#'+n)];if(!r.length||!r[0])throw Error('missing '+s);return r};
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
const BAR=240/112,b=k=>10+k*BAR,END=72.142857,DURATION=80;
const WIDE={S:.8,ux:720,uy:470,cx:1282,cy:545,rx:2,ry:-7};
let CAM;function cam(t,d,to,e){const n={...CAM,...to},p={};for(const k in n)p[k]=[CAM[k],n[k]];tw('#device',t,d,p,e||'inout');CAM=n}
let SCROLL={};
// centre of an element in screen coordinates, allowing for how far that screen is scrolled
function box(s){const e=Q(s)[0].getBoundingClientRect(),o=document.getElementById('screen').getBoundingClientRect(),y=SCROLL[s.split('|')[0]]||0;return {x:e.left-o.left,y:e.top-o.top-y,w:e.width,h:e.height}}
const mid=(s,fx=.5,fy=.5)=>{const r=box(s);return [r.x+r.w*fx,r.y+r.h*fy]};
// push the camera so that a screen point sits in the clear area to the right of the text
const look=(t,d,S,x,y,o={},e)=>cam(t,d,{S,ux:x,uy:y+40,cx:1300,cy:545,rx:1,ry:-4,...o},e);
const wide=(t,d)=>cam(t,d,WIDE);
let C=[1100,640];function mv(t,d,p,e){tw('#cursor',t,d,{x:[C[0],p[0]],y:[C[1],p[1]]},e||'inout');C=p}
function click(t,btn){tw('#cursor',t,.07,{s:[1,.8]});tw('#cursor',t+.07,.2,{s:[.8,1]});const r=document.createElement('div');r.className='ripple';r.style.left=C[0]-30+'px';r.style.top=C[1]-30+'px';document.getElementById('ripples').append(r);
 set(r,0,{opacity:0,s:.2});tw(r,t,.55,{opacity:[.9,0],s:[.2,1.6]});if(btn){tw(btn,t,.07,{s:[1,.95]});tw(btn,t+.07,.22,{s:[.95,1]})}}
function ring(s,t,d,pad=8){const r=box(s),e=document.createElement('div');e.className='ring';e.style.cssText=`left:${r.x-pad}px;top:${r.y-pad}px;width:${r.w+pad*2}px;height:${r.h+pad*2}px`;document.getElementById('rings').append(e);set(e,0,{opacity:0});tw(e,t,.35,{opacity:[0,1],s:[1.08,1]});fadeOut(e,t+d,.25)}
function go(from,to,t){fadeIn(to+'|',t,.25);set(from+'|',t+.3,{opacity:0});tw(to+'|#main',t,.5,{y:[14,0]})}
function scroll(n,t,d,y){tw(n+'|.content',t,d,{y:[-(SCROLL[n]||0),-y]},'inout');SCROLL[n]=y}
const rows=(n,t)=>Q(n+'|tbody tr').forEach((r,i)=>tw(r,t+i*.09,.5,{opacity:[0,1],y:[16,0]}));
const openM=(n,t)=>{fadeIn(n+'|',t,.25);tw(n+'|dialog',t,.45,{y:[26,0],s:[.96,1]})},closeM=(n,t)=>{fadeOut(n+'|',t,.25)};
const nav=(n,l)=>mid(`${n}|[data-nav=${l}]`,.42);
function capIn(n,t){tw('#c'+n,t,.8,{opacity:[0,1],blur:[18,0],x:[-40,0]});tw(`#c${n} p`,t+.25,.7,{opacity:[0,1],y:[18,0]});tw('#sb'+n,t,.6,{w:[0,100]});fadeIn('#sl'+n,t);if(n>1){fadeOut('#sl'+(n-1),t);tw('#c'+(n-1),t-.3,.3,{opacity:[1,0],blur:[0,14],x:[0,-30]},'in')}}

/* ---------- timeline ---------- */
function timeline(){
 ['#h1','#h2','#o1','#o2','#w1','#w2','#w3','#shade','#stepper','#cursor'].forEach(s=>set(s,0,{opacity:0}));for(let i=1;i<=5;i++){set('#c'+i,0,{opacity:0});set('#sl'+i,0,{opacity:0});set('#sb'+i,0,{w:0})}
 for(const n in SCREENS)set(n+'|',0,{opacity:n==='dash'?1:0});
 tw('#glowA',0,DURATION,{x:[0,260],y:[0,-140]},'lin');tw('#glowB',0,DURATION,{x:[0,-280],y:[0,160]},'lin');tw('#grid',0,DURATION,{s:[1,1.15]},'lin');

 // OPENING 3.4 - 10: dashboard drifts out of focus behind the text
 CAM={S:1.5,ux:760,uy:360,cx:1080,cy:560,rx:16,ry:-30};cam(0,0,{});
 tw('#device',3.4,1.6,{opacity:[0,.2]},'soft');set('#device',0,{blur:12});cam(3.4,6.4,{S:1.32,ux:720,uy:430,cx:1010,ry:-20,rx:12},'lin');
 blurIn('#h1',4.1);smearOut('#h1',6.5);blurIn('#h2',6.9);smearOut('#h2',9.45);
 // 1 DASHBOARD
 let B=b(0);tw('#device',B-.35,.6,{opacity:[.2,1]},'soft');tw('#device',B-.35,1.1,{blur:[12,0]});cam(B-.35,1.6,WIDE,'out');fadeIn('#shade',B-.2,.7);capIn(1,B+.4);fadeIn('#stepper',B+.4,.5);
 [899.9,4,1,440].forEach((n,i)=>{const e=Q('dash|#kpi'+i)[0];if(i===0||i===3)e.dataset.m=1;tw(e,B+.3+i*.12,1.3,{num:[0,n]},'soft')});
 Q('dash|.grow').forEach((e,i)=>{const w=parseFloat(e.style.width);tw(e,B+2.2+i*.1,1.1,{w:[0,w]})});
 look(B+1.7,1.4,1,852,300);ring('dash|#kpiDue',B+3.2,1.4,0);
 look(B+4.6,1.4,1,852,470);
 scroll('dash',B+6.3,1.2,130);look(B+6.3,1.4,1,852,600);
 C=[900,560];set('#cursor',0,{x:C[0],y:C[1]});fadeIn('#cursor',B+7.4);wide(B+8.4,1.3);mv(B+8.4,1.6,nav('dash','Subscriptions'));click(b(5),null);

 // 2 SUBSCRIPTIONS
 B=b(5);go('dash','subs',B+.08);rows('subs',B+.15);capIn(2,B+.35);
 look(B+.9,1.3,1,852,330);mv(B+1.6,1.4,mid('subs|tbody tr:nth-child(1) .link',.6));click(B+3.3);
 openM('mSub',B+3.4);look(B+3.5,1.2,1.3,720,450,{ry:-3});mv(B+4.2,1.2,mid('mSub|.review div:nth-child(4)',.35,.75),'soft');ring('mSub|.review div:nth-child(4)',B+5.2,1.5,9);
 mv(B+7,.7,mid('mSub|.dialog-foot button:first-child'));click(B+7.9,'mSub|.dialog-foot button:first-child');closeM('mSub',B+8);
 wide(B+8.2,1.3);mv(B+8.9,1.4,nav('subs','Orders'));click(b(10));

 // 3 ORDERS
 B=b(10);go('subs','orders',B+.08);rows('orders',B+.15);capIn(3,B+.35);
 look(B+.9,1.3,1,852,300);mv(B+1.4,1.3,mid('orders|tbody tr:nth-child(1) .link',.6));click(B+3);
 go('orders','order',B+3.1);look(B+3.2,1.3,1,852,330);mv(B+3.4,1.2,[1180,560],'soft');
 ring('order|.sheet-grid .sheet-data>div:nth-child(5)',B+4.6,1.2,4);
 scroll('order',B+6,1.1,190);look(B+6,1.3,1,852,480);
 wide(B+8.5,1.3);mv(B+8.7,1.5,nav('order','Invoices'));click(b(15));

 // 4 INVOICES
 B=b(15);go('order','invoices',B+.08);rows('invoices',B+.15);capIn(4,B+.35);
 look(B+.9,1.3,1,852,380);ring('invoices|tbody tr:nth-child(1)',B+2,1.1,-3);mv(B+1.5,1.4,mid('invoices|tbody tr:nth-child(1) .link',.6));click(B+3.2);
 go('invoices','invoice',B+3.3);look(B+3.4,1.2,1,852,330);mv(B+3.8,1.2,[1000,620],'soft');
 scroll('invoice',B+5.1,1.3,650);look(B+5.1,1.5,1,852,440);ring('invoice|.sheet-total .sheet-data>div:last-child',B+6.7,1.2,5);
 scroll('invoice',B+8.3,1.1,0);look(B+8.3,1.3,1,852,320);mv(B+8.9,1.3,mid('invoice|[data-action^="payment:"]'));click(b(20),'invoice|[data-action^="payment:"]');

 // 5 PAYMENT
 B=b(20);openM('mPay',B+.1);capIn(5,B+.35);look(B+.2,1.3,1.32,720,450,{ry:-3});
 set('mPay|#pr1',0,{opacity:0});set('mPay|#pmSel',0,{opacity:0});set('mPay|#pr2',0,{opacity:0});set('mPay|#payT2',0,{opacity:0});
 mv(B+.9,.9,mid('mPay|#pm1',.3));click(B+2);fadeIn('mPay|#pmSel',B+2.03,.15);tw('mPay|#pr1',B+2.03,.3,{opacity:[0,1],s:[.3,1]},'back');
 mv(B+2.6,.8,mid('mPay|[data-action=pay]'));click(B+3.6,'mPay|[data-action=pay]');fadeOut('mPay|#payT1',B+3.65,.12);fadeIn('mPay|#payT2',B+3.7,.12);tw('mPay|#spin',B+3.65,1.5,{rz:[0,900]},'lin');
 openM('mDone',B+5);set('mDone|.back',0,{opacity:0});set('mDone|.back',B+5.3,{opacity:1});set('mPay|',B+5.3,{opacity:0});set('paid|',B+5.5,{opacity:1});set('invoice|',B+5.55,{opacity:0});
 tw('mDone|#tick',B+5.1,.5,{s:[.4,1]},'back');tw('mDone|#tick path',B+5.3,.45,{dash:[24,0]});
 mv(B+5.8,.9,mid('mDone|.dialog-foot button:last-child'));click(B+7.2,'mDone|.dialog-foot button:last-child');closeM('mDone',B+7.3);
 look(B+7.3,1,1,852,300);ring('paid|.sheet-head .badge',B+7.9,.8,6);
 wide(B+8.7,1.1);mv(B+8.6,1.1,nav('paid','Dashboard'));click(b(24.5));
 go('paid','dash2',b(24.5)+.08);{const e=Q('dash2|#kpi3')[0];e.dataset.m=1;look(b(24.5)+.3,1.2,1,852,300);tw(e,b(24.5)+.9,.9,{num:[440,0]},'soft');ring('dash2|#kpiDue',b(24.5)+1.7,1.2,0)}fadeOut('#cursor',b(24.5)+.8);

 // CLOSE 65.7 - 72.1
 B=b(26);tw('#c5',B-.1,.35,{opacity:[1,0],blur:[0,14],x:[0,-30]},'in');fadeOut('#stepper',B-.1);fadeOut('#shade',B,.6);
 tw('#device',B,.9,{opacity:[1,.2],blur:[0,12]},'soft');cam(B,1.4,{S:1.2,ux:720,uy:430,cx:1000,cy:560,rx:10,ry:-18});cam(B+1.4,5.6,{S:1.08,ry:-10,rx:6,cx:960},'lin');
 set('#o1',B,{opacity:1});['#w1','#w2','#w3'].forEach((s,i)=>tw(s,B+.35+i*BAR/4,.55,{opacity:[0,1],blur:[22,0],y:[30,0]}));tw('#o1',B+2.7,.35,{opacity:[1,0],blur:[0,20],s:[1,1.08]},'in');
 blurIn('#o2',B+3.1);smearOut('#o2',END-.33);
 build();
}

/* ---------- player ---------- */
const stage=document.getElementById('stage'),$id=i=>document.getElementById(i);
function fit(){const k=Math.min(innerWidth/1920,innerHeight/1080);stage.style.transform=`translate(${(innerWidth-1920*k)/2}px,${(innerHeight-1080*k)/2}px) scale(${k})`}
let playing=!qs.has('t'),tNow=+qs.get('t')||0,last=performance.now();
const show=t=>{tNow=t;render(t);$id('sc').value=t/DURATION*1000;$id('tm').textContent=t.toFixed(1)+'s'};
window.ready=Promise.all([...root.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready).then(()=>{timeline();fit();addEventListener('resize',fit);show(tNow);
 if(qs.has('render')){$id('ui').style.display='none';return}
 $id('pp').onclick=()=>{playing=!playing;$id('pp').textContent=playing?'Pause':'Play'};$id('sc').oninput=()=>{playing=false;$id('pp').textContent='Play';show($id('sc').value/1000*DURATION)};
 requestAnimationFrame(function loop(n){if(playing)show((tNow+(n-last)/1000)%DURATION);last=n;requestAnimationFrame(loop)})});
