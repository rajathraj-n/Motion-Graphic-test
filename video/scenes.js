const DUR=102, P='#F06023';
/* ---------- timeline (seconds) ---------- */
const T={logo:[0,5],hook:[5,11.2],bar:[11.2,16],ed:[16,71.6],live:[71.6,85.2],state:[85.2,91.2],close:[91.2,95.4],end:[95.4,102]};

/* ---------- background ---------- */
const bg=el('<div class="full"><div id="grid" class="abs"></div><div id="gl" class="abs"></div><div id="gr" class="abs"></div><div id="dust" class="full"></div></div>');
const dust=[];for(let i=0;i<34;i++){const r=n=>{const x=Math.sin(i*97.3+n*41.7)*43758.5;return x-Math.floor(x)};
 dust.push([el(`<i class="abs" style="width:2px;height:2px;border-radius:50%;background:#fff;opacity:${.12+.4*r(3)}"></i>`,$('#dust')),r(1)*1300,r(2)*740,4+10*r(4)]);}
function drawBg(t){
  const g=Math.max(win(t,4.9,8.8,.6,1),win(t,11.3,15.7,.6,.6),win(t,85.2,89.6,.5,.5));
  st($('#grid'),{opacity:g*.8,transform:`translate(${-(t*9)%192}px,${(t*3)%192-60}px)`});
  const gl=Math.max(win(t,.4,5,1.2,.6)*.45,win(t,5,11.1,.4,.5),win(t,11.3,15.8,.5,.5),win(t,16.3,85,.8,.6)*.85,win(t,91.2,95.2,.6,.6)*.7,win(t,95.4,102,1.2,.7)*.5);
  st($('#gl'),{opacity:gl*(.75+.25*Math.sin(t*.7)),transform:`translate(${50*Math.sin(t*.45)}px,${90*Math.cos(t*.33)}px)`});
  st($('#gr'),{opacity:gl*(.75+.25*Math.cos(t*.6)),transform:`translate(${50*Math.cos(t*.4)}px,${90*Math.sin(t*.37)}px)`});
  for(const [n,x,y,v] of dust)n.style.transform=`translate(${(x+t*v)%1300}px,${(y+740-t*v*.6%740)%740}px)`;
}

/* ---------- logo: vector redraw of the official mark, in its own 276x90 space ---------- */
const RING='14.1,303.0 20.9,273.7 37.5,247.2 60.7,225.3 85.3,207.4 108.1,192.2 129.3,179.0 149.4,167.4 167.6,156.0 185.5,145.5 203.2,135.3 220.9,125.3 238.9,115.1 257.8,104.6 278.0,93.6 300.0,82.0 324.7,68.3 353.1,53.1 386.7,36.2 422.6,27.7 456.7,31.6 486.3,46.5 510.6,69.1 530.0,95.9 542.3,126.9 549.0,159.2 554.0,189.9 559.3,218.7 564.5,246.8 569.6,274.7 574.8,303.0 580.4,332.5 585.2,363.6 581.7,394.5 570.5,423.5 552.9,449.0 530.3,470.3 504.6,487.2 478.8,501.6 454.1,515.1 429.9,528.0 405.9,540.8 381.3,553.4 355.7,565.0 328.4,572.7 300.0,577.2 271.1,578.1 242.3,574.4 214.8,565.1 190.1,549.8 168.5,530.8 149.0,510.9 130.7,491.0 113.4,471.0 96.7,450.7 80.2,429.9 63.6,408.2 46.7,385.3 29.2,360.6 16.8,332.8'
 .split(' ').map(p=>p.split(',').map(Number)).map(([x,y])=>[x*.1493+2.7,y*.1493-.24]);
const ringPath=(()=>{const n=RING.length,g=i=>RING[(i+n)%n];let d=`M${g(0)}`;for(let i=0;i<n;i++){const a=g(i-1),b=g(i),c=g(i+1),e=g(i+2);
 d+=`C${b[0]+(c[0]-a[0])/6},${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6},${c[1]-(e[1]-b[1])/6} ${c[0]},${c[1]}`;}return d+'Z';})();
const LET=[['\u0131',26,7.6],['t',38,20],['t',61,20],['r',95,14.4],['a',111,22.6],['c',138,23.4],['k',164,26.4],['n',192,23.6],['a',220,22.6],['p',248,26]];
function logo(id,parent){
  return el(`<svg id="${id}" class="abs" viewBox="0 0 276 90" width="276" height="90" style="overflow:visible"><defs><linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><path d="${ringPath}"/></clipPath></defs>
  <path class="ring" d="${ringPath}" fill="none" stroke="${P}" stroke-width="4" pathLength="1"/>
  <path class="gl" d="${ringPath}" fill="none" stroke="#fff" stroke-width="4" pathLength="1" stroke-dasharray=".12 .88"/>
  ${LET.map(([c,x,w])=>`<g class="l"><text data-x="${x}" data-w="${w}" y="63" font-family="Montserrat" font-weight="${c=='\u0131'||c=='t'?800:700}" font-size="45" fill="#fff">${c}</text></g>`).join('')}
  <circle class="dot" cx="29.6" cy="32.6" r="4.6" fill="${P}"/>
  <text class="tag" x="95" y="79" font-family="Montserrat" font-weight="500" font-size="12.4" textLength="148" fill="${P}">CREATING ABUNDANCE</text></svg>`,parent);
}
function fitLogo(){const c=document.createElement('canvas').getContext('2d');
 $$('text[data-x]').forEach(n=>{c.font=`${n.getAttribute('font-weight')} 45px Montserrat`;const m=c.measureText(n.textContent),l=m.actualBoundingBoxLeft,w=l+m.actualBoundingBoxRight;n.setAttribute('x',l);n.setAttribute('transform',`translate(${n.dataset.x},0) scale(${n.dataset.w/w},1)`);});}
function drawLogo(L,u){ // u = seconds since the logo started
  const r=pr(u,.1,1.25,'io');
  st($('.ring',L),{strokeDasharray:r>.999?'none':`${r} 1`,opacity:u>.1?1:0});
  const g=pr(u,2.7,3.9,'sm');st($('.gl',L),{strokeDashoffset:-g*1.2+.1,opacity:Math.sin(Math.PI*g)});
  const d=pr(u,.75,1.35,'out'),bo=u>1.35?Math.abs(Math.sin((u-1.35)*9))*7*Math.exp(-(u-1.35)*5):0;
  st($('.dot',L),{opacity:u>.75?1:0,transform:`translateY(${mix(-70,0,d*d)-bo}px)`});
  $$('.l',L).forEach((n,i)=>{const a=i<3?.95+i*.09:1.45+(i-3)*.075,k=pr(u,a,a+.6);
    st(n,{opacity:k,transform:i<3?`translateY(${(1-k)*26}px)`:`translateX(${(1-k)*-16}px)`,filter:k<.98?`blur(${(1-k)*5}px)`:''});});
  const k=pr(u,2.1,2.9);st($('.tag',L),{opacity:k,transform:`translateY(${(1-k)*7}px)`});
}
const lg1=logo('lg1'), lg2=logo('lg2');

/* ---------- opening headlines ---------- */
const h1=el(`<div class="ctr hl" style="top:314px;font-size:76px">${'Design your page.'}</div>`);
const h2=el(`<div class="ctr hl" style="top:314px;font-size:76px">Set your navigation.</div>`);
const burst=(s1,s2,top,fs)=>el(`<div class="full"><div class="ctr hl" style="top:${top}px;font-size:${fs}px"><b class="a" style="font-weight:600">${split(s1,'w')}</b><b class="o" style="font-weight:700">${split(s2,'w')}</b></div><div class="ray abs" style="top:${top+fs*.62-140}px;width:280px;height:280px;margin-left:-140px;background:conic-gradient(from 8deg,transparent 0 16%,#fff8 19%,transparent 22% 27%,#fffc 29%,transparent 32% 66%,#fff9 69%,transparent 72% 78%,#ffc 80%,transparent 84%);-webkit-mask:radial-gradient(closest-side,#000,transparent)"></div><div class="sm abs" style="top:${top+fs*.62-16}px;height:32px;width:760px;margin-left:-380px;background:radial-gradient(closest-side,#fff,transparent)"></div></div>`);
const h3=burst('Publish your ','marketplace.',314,76), cl1=burst('Build your marketplace with ','RackNap',322,56);
const b1=hblur('fb1'),b2=hblur('fb2'),b3=hblur('fb3'),bs=hblur('fbs');
function drawBurst(n,u,a,out){ // words rise, light sweeps, key word turns orange, fades right to left
  const w=$$('.hl span',n),N=w.length;
  w.forEach((s,i)=>{const k=pr(u,i*.1,i*.1+.5),o=1-pr(u,out+(N-1-i)*.07,out+.35+(N-1-i)*.07,'in');
    st(s,{opacity:k*o,transform:`translateY(${(1-k)*46}px)`,filter:(1-k)+(1-o)>.02?`blur(${(1-k)*9+(1-o)*8}px)`:''});});
  const s=pr(u,a,a+.75,'sm'),v=Math.sin(Math.PI*s);
  st($('.ray',n),{left:mix(200,1080,s)+'px',opacity:v*.8,transform:`rotate(${s*50}deg)`});st($('.sm',n),{left:mix(200,1080,s)+'px',opacity:v*.75});
  $('.o',n).style.color=mixc('#ffffff',P,pr(u,a+.35,a+.85,'sm'));
}

/* ---------- glowing search bar ---------- */
const barW=el('<div class="full" style="perspective:1300px"><div id="bar" class="abs"><div class="q"></div><div class="b">Create</div></div></div>');
const curS=el(cursorSVG('curS'));
function cursorSVG(id){return `<svg id="${id}" class="abs" width="44" height="48" viewBox="0 0 44 48" style="left:0;top:0;transform-origin:4px 3px;overflow:visible;filter:drop-shadow(0 6px 8px #000a)"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfc6c2"/></linearGradient></defs><path d="M4 3 L38 22 L22 26 L14 41 Z" fill="url(#${id}g)" stroke="${P}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;}
const press=(t,cs)=>{let s=1;for(const c of cs){const d=(t-c);if(d>-.12&&d<.2)s=Math.min(s,1-.2*Math.sin(Math.PI*cl((d+.12)/.32)));}return s;};
const typed=(s,t,a,b)=>s.slice(0,Math.round(s.length*cl((t-a)/(b-a))));
const caret=(t,on)=>on?`<span style="display:inline-block;width:.09em;height:1.05em;background:${P};vertical-align:-.18em;margin-left:.05em;opacity:${Math.sin(t*7)>-.2?1:0}"></span>`:'';

/* ---------- storefront page (used in the editor and in the live view) ---------- */
const gly={m:'<rect x="6" y="6" width="16" height="16" rx="3"/><rect x="26" y="6" width="16" height="16" rx="3" opacity=".6"/><rect x="6" y="26" width="16" height="16" rx="3" opacity=".6"/><rect x="26" y="26" width="16" height="16" rx="3"/>',
 c:'<path d="M14 38a9 9 0 0 1-1-18 13 13 0 0 1 24-1 9.6 9.6 0 0 1-1 19z"/>',g:'<path d="M6 13l18 13 18-13v24a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z"/><path d="M6 9h36L24 22z" opacity=".6"/>'};
const prod=(x,g,n,d,p)=>`<div class="pc" style="left:${x}px"><svg style="position:absolute;left:20px;top:20px;fill:var(--a)" width="46" height="46" viewBox="0 0 48 48">${gly[g]}</svg><b style="position:absolute;left:80px;top:20px;font-size:18px;line-height:46px;font-weight:700;white-space:nowrap">${n}</b><span style="position:absolute;left:20px;right:16px;top:82px;font-size:15px;line-height:22px;color:#6b6361;font-weight:500">${d}</span><b style="position:absolute;left:20px;bottom:22px;font-size:20px">${p}<small style="font-size:14px;font-weight:600">/mo</small></b><div class="bt" style="right:18px;bottom:16px;width:78px;height:38px;line-height:38px;font-size:15px">Buy</div></div>`;
const plan=(x,n,p,h)=>`<div class="pc" style="left:${x}px;text-align:center;${h?'border:2px solid var(--a)':''}"><b style="display:block;margin-top:22px;font-size:21px;font-weight:600;color:#6b6361">${n}</b><b style="display:block;margin-top:14px;font-size:32px;font-weight:700">${p}<small style="font-size:16px;font-weight:600">/mo</small></b><div class="bt" style="left:62px;right:62px;bottom:26px;height:42px;line-height:42px;font-size:16px">Buy now</div></div>`;
const MI=['Home','Products','Support','Pricing'],MW=[84,112,100,96];
const HH=300,PH=336,RH=336,FH=70;
function page(id,parent){return el(`<div class="pg" id="${id}"><div class="nv"><div class="lg"><u></u>Your Brand</div>${MI.map((m,i)=>`<div class="mi" style="width:${MW[i]}px">${m}</div>`).join('')}<div class="cta">See Products</div></div>
<div class="bk hero" style="background:#fff"><div style="height:${HH}px"><div class="h" style="position:absolute;left:44px;top:44px;width:520px;font-size:47px;line-height:54px;font-weight:700;letter-spacing:-.03em"></div><div style="position:absolute;left:46px;top:166px;font-size:18px;font-weight:500;color:#6b6361">Order, manage and renew in one place.</div><div class="bt" style="left:46px;top:216px;width:176px;height:48px;line-height:48px;font-size:17px">See Products</div>
<svg style="position:absolute;right:26px;top:14px" width="370" height="272" viewBox="0 0 370 272"><ellipse cx="190" cy="140" rx="170" ry="122" fill="var(--a)" opacity=".1"/><path d="M118 176a42 42 0 0 1-4-84 62 62 0 0 1 116-8 46 46 0 0 1 6 92z" fill="var(--a)"/><rect x="60" y="134" width="118" height="80" rx="12" fill="#fff" stroke="#e8dfdb" stroke-width="2"/><rect x="74" y="150" width="28" height="28" rx="7" fill="var(--a)" opacity=".85"/><rect x="112" y="152" width="50" height="8" rx="4" fill="#211E1E"/><rect x="112" y="168" width="38" height="7" rx="3.5" fill="#cfc6c2"/><rect x="74" y="190" width="88" height="10" rx="5" fill="#eee6e2"/><rect x="206" y="118" width="128" height="104" rx="12" fill="#211E1E"/><path d="M222 198l22-24 20 12 26-34 26 18" fill="none" stroke="var(--a)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="222" y="134" width="52" height="8" rx="4" fill="#fff"/></svg></div></div>
<div class="bk prods" style="background:#f4f2f1"><div style="height:${PH}px"><b style="position:absolute;left:44px;top:32px;font-size:28px;letter-spacing:-.02em">Featured products</b>${prod(42,'m','Microsoft 365','Email, files and meetings for your team.','$89')}${prod(353,'c','Azure Backup','Secure, scalable cloud backup.','$80')}${prod(664,'g','Google Workspace','Mail, docs and storage together.','$70')}</div></div>
<div class="bk plans" style="background:#fff"><div style="height:${RH}px"><b style="position:absolute;left:0;right:0;text-align:center;top:32px;font-size:28px;letter-spacing:-.02em">Plans and pricing</b>${plan(42,'Basic','$119')}${plan(353,'Standard','$635',1)}${plan(664,'Premium','$1,508')}</div></div>
<div class="bk foot" style="background:#211E1E;height:${FH}px;color:#cfc6c2;font-size:15px;font-weight:500;line-height:${FH}px;padding-left:44px">Your Brand Marketplace</div></div>`,parent);}
function layMenu(pg,vis,sw,ctaK){ // vis: reveal 0..1 per item, sw: 0..1 swaps Support and Pricing
  const right=970-168*ctaK,g=10,n=$$('.mi',pg);
  const order=k=>{const o=k?[0,1,3,2]:[0,1,2,3];let x=right,pos={};for(const i of [...o].reverse()){x-=(MW[i]+g)*vis[i];pos[i]=x;}return pos;};
  const a=order(0),b=order(1);
  n.forEach((m,i)=>st(m,{left:mix(a[i],b[i],sw)+'px',opacity:vis[i],transform:`translateY(${(1-vis[i])*-14+(i==3?-15:i==2?15:0)*Math.sin(Math.PI*sw)}px)`,background:i==0?'var(--a)':'none',color:i==0?'#fff':'#211E1E'}));
  st($('.cta',pg),{opacity:ctaK,transform:`scale(${mix(.7,1,ctaK)})`});
}

/* ---------- editor ---------- */
const world=el('<div class="full" style="perspective:1700px;perspective-origin:50% 48%"></div>');
const ed=el('<div id="ed" class="dev"><div class="bez"></div><svg class="abs trace" style="left:-34px;top:-34px;overflow:visible" width="1348" height="788"><rect x="1" y="1" width="1346" height="786" rx="46" fill="none" stroke="#fff" stroke-width="4" pathLength="1"/></svg><div id="scr"></div></div>',world);
const scr=$('#scr');
const ic=(d,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I={bl:'<rect x="2.5" y="2.5" width="6" height="6" rx="1.4"/><rect x="11.5" y="2.5" width="6" height="6" rx="1.4"/><rect x="2.5" y="11.5" width="6" height="6" rx="1.4"/><rect x="11.5" y="11.5" width="6" height="6" rx="1.4"/>',nv:'<path d="M3 5h14M3 10h14M3 15h9"/>',th:'<circle cx="10" cy="10" r="7.4"/><path d="M10 2.6v14.8"/>'};
el(`<div class="top"><svg style="left:14px;top:9px" width="35" height="34" viewBox="0 0 95 92"><path d="${ringPath}" fill="none" stroke="${P}" stroke-width="7"/><circle cx="29.6" cy="30" r="6" fill="${P}"/><path d="M29.6 41v21M48 34v22q0 7 9 6M42 42h14M71 34v22q0 7 9 6M65 42h14" stroke="#fff" stroke-width="7" fill="none"/></svg>
<b style="left:68px;top:0;line-height:52px;font-size:15px;font-weight:700">Marketplace editor</b><span class="arch" style="left:580px;top:11px;width:160px;height:30px;border-radius:8px;background:#171414;border:1px solid var(--ln);font-size:13px;line-height:28px;text-align:center;font-weight:500">Page: Home</span>
<span class="sv arch" style="right:226px;top:0;line-height:52px;font-size:12.5px;color:var(--mut)">Draft saved</span><span style="right:122px;top:9px;width:88px;height:34px;border-radius:8px;border:1px solid #5a5250;font-size:13px;font-weight:600;line-height:32px;text-align:center">Preview</span><span class="pb" style="right:16px;top:9px;width:96px;height:34px;border-radius:8px;background:${P};font-size:13.5px;font-weight:700;line-height:34px;text-align:center">Publish</span></div>`,scr);
el(`<div class="rail"><div class="abs hi" style="left:8px;width:40px;height:40px;border-radius:10px;background:${P}"></div>${['bl','nv','th'].map((k,i)=>`<div class="ri" style="top:${14+i*54}px">${ic(I[k])}</div>`).join('')}</div>`,scr);
const thumbs=[['Hero','<rect x="0" y="0" width="73" height="36" rx="5" fill="#4a4341"/><rect x="7" y="8" width="30" height="6" rx="3" fill="#fff"/><rect x="7" y="19" width="18" height="8" rx="3" fill="#F06023"/><circle cx="56" cy="18" r="10" fill="#F06023" opacity=".7"/>'],
['Product grid','<rect x="0" y="2" width="21" height="32" rx="4" fill="#6b605d"/><rect x="26" y="2" width="21" height="32" rx="4" fill="#F06023"/><rect x="52" y="2" width="21" height="32" rx="4" fill="#6b605d"/>'],
['Pricing plans','<rect x="0" y="6" width="21" height="28" rx="4" fill="#6b605d"/><rect x="26" y="0" width="21" height="36" rx="4" fill="#F06023"/><rect x="52" y="6" width="21" height="28" rx="4" fill="#6b605d"/>'],
['Banner','<rect x="0" y="10" width="73" height="17" rx="5" fill="#6b605d"/>'],['Logos','<circle cx="12" cy="18" r="9" fill="#6b605d"/><circle cx="37" cy="18" r="9" fill="#6b605d"/><circle cx="62" cy="18" r="9" fill="#6b605d"/>'],['FAQ','<rect y="3" width="73" height="8" rx="4" fill="#6b605d"/><rect y="15" width="73" height="8" rx="4" fill="#6b605d"/><rect y="27" width="73" height="8" rx="4" fill="#6b605d"/>']];
const tile=(i,x,y)=>`<div class="tile" style="left:${x}px;top:${y}px"><svg width="73" height="40" style="overflow:visible">${thumbs[i][1]}</svg><b>${thumbs[i][0]}</b></div>`;
const pBl=el(`<div class="pan"><h4 class="abs" style="left:14px;top:17px">Blocks</h4>${thumbs.map((_,i)=>tile(i,14+(i%2)*111,54+(i>>1)*96)).join('')}</div>`,scr);
const grip='<svg width="12" height="14" fill="#a79f9c"><circle cx="3" cy="2" r="1.5"/><circle cx="9" cy="2" r="1.5"/><circle cx="3" cy="7" r="1.5"/><circle cx="9" cy="7" r="1.5"/><circle cx="3" cy="12" r="1.5"/><circle cx="9" cy="12" r="1.5"/></svg>';
const pNv=el(`<div class="pan"><h4 class="abs" style="left:14px;top:17px">Navigation</h4>${MI.map(m=>`<div class="row">${grip}${m}</div>`).join('')}<div class="add">+ Add page</div><div class="abs" style="left:14px;top:330px;width:212px;height:1px;background:var(--ln)"></div><b class="abs" style="left:14px;top:348px;font-size:13.5px;font-weight:600;line-height:24px">Header button</b><div class="tog" style="right:14px;top:348px"><u></u></div></div>`,scr);
const cv=el('<div class="cv"></div>',scr), pg=page('pgE',cv);pg.style.left='24px';
const dzs=el('<div class="dz arch" style="left:24px;width:680px;color:#a79f9c;border-color:#5a5250">Drag a block here</div>',cv);
const sel=el(`<div class="abs" style="border:2.5px solid ${P};border-radius:5px;left:46px;top:97px;width:374px;height:86px"></div>`,cv);
const rp=el(`<div class="rp"><h4>Page style</h4><div class="fld" style="top:54px"><i>Heading</i><div class="inp hd" style="min-height:54px"></div></div><div class="fld" style="top:150px"><i>Button label</i><div class="inp">See Products</div></div><div class="fld" style="top:236px"><i>Brand colour</i></div>${['#64748b','#2f7d6b','#7a5bb5',P].map((c,i)=>`<div class="sw" style="left:${22+i*52}px;top:266px;background:${c}"></div>`).join('')}<div class="abs so" style="width:44px;height:44px;border-radius:50%;border:2.5px solid #fff;top:261px"></div><div class="fld" style="top:326px"><i>Font</i><div class="inp">Montserrat</div></div></div>`,scr);
const pop=el(`<div class="pop"><b class="abs" style="left:20px;top:18px;font-size:17px">Publish page</b><div class="abs inp" style="left:20px;top:54px;width:282px;font-size:14px">shop.yourbrand.example</div>${['3 blocks added','4 menu links set','Header button on'].map((s,i)=>`<div class="ck" style="top:${110+i*32}px"><svg class="abs" style="left:0;top:1px" width="20" height="20"><circle cx="10" cy="10" r="9" fill="${P}"/><path d="M5.8 10.3l3 3 5.4-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${s}</div>`).join('')}<div class="abs go" style="left:20px;top:222px;width:282px;height:44px;border-radius:10px;background:#5a4037;overflow:hidden"><div class="abs f" style="left:0;top:0;bottom:0;background:${P}"></div><b class="full" style="text-align:center;line-height:44px;font-size:15px"></b></div><span class="abs arch" style="left:20px;top:282px;font-size:12.5px;color:var(--mut)">You can edit and publish again anytime.</span></div>`,scr);
const ghost=[0,1,2].map(i=>el(`<div class="abs" style="left:0;top:0;width:101px;height:84px;z-index:20">${tile(i,0,0)}</div>`,scr));
const curE=el(cursorSVG('curE'),scr);curE.style.zIndex=30;

// camera: time, focus x, focus y, zoom, tiltX, tiltY, tiltZ
const CAM=[[16,640,360,.0,28,-38,8],[17.3,640,360,.8,0,0,0],[19.6,640,360,.8,0,0,0],[21,470,265,1.42,3,9,0],[24.4,480,275,1.4,4,6,0],[25.6,500,330,1.24,5,7,0],[28.2,500,340,1.22,5,3,0],[29.4,510,400,1.16,6,6,0],[31.6,560,380,1.1,3,2,0],[33,560,240,1.55,4,-5,0],[37.8,590,225,1.62,3,3,0],[39.2,860,290,1.3,3,-9,0],[42.6,840,285,1.26,3,-5,0],[43.8,640,360,.8,0,0,0],[44.6,640,360,.8,0,0,0],[46,530,232,1.24,3,7,0],[51.4,540,236,1.27,4,3,0],[55.2,530,236,1.27,3,6,0],[56.2,540,262,1.22,4,5,0],[59.4,560,240,1.2,3,-3,0],[60.6,640,360,.8,0,0,0],[61.2,640,360,.8,0,0,0],[62.6,905,220,1.46,3,-8,0],[67.4,930,214,1.5,2,-4,0],[69.4,925,214,1.46,2,-6,0],[70.6,640,360,.8,0,0,0],[71,640,360,.8,0,0,0],[71.7,640,360,0,-20,30,-8]];
const D=[{i:0,p:[21.9,120,148],d:[23.3,650,210]},{i:1,p:[25.5,231,148],d:[26.9,650,420]},{i:2,p:[28.9,120,244],d:[30.5,650,455]}];
const CUR=[[20.6,700,640],[21.6,120,148],[21.95,120,148],[23.2,650,210],[23.6,650,210],[25.2,231,148],[25.55,231,148],[26.8,650,420],[27.3,650,420],[28.6,120,244],[28.95,120,244],[30.4,650,455],[31,650,455],[33.4,560,180],[34.1,470,170],[35,640,250],[38.4,760,300],[39.7,1219,335],[41,1219,335],[42.2,1130,470],[44.4,300,420],[45.3,30,142],[45.8,30,142],[46.8,176,176],[47.4,176,176],[48.3,176,222],[48.9,176,222],[49.8,176,268],[50.4,176,268],[51.6,190,264],[52.3,190,264],[53.6,190,218],[54,190,218],[56,262,412],[57,262,412],[58.4,420,330],[61.4,900,420],[62.6,1222,28],[63.2,1222,28],[65,1110,308],[66,1110,308],[67.2,1180,470]];
const CLK=[34.1,40.1,45.5,47.1,48.6,50.1,56.6,62.9,65.6];
const S=.68, bEd=hblur('fbe');
function drawEd(t){
  const k=K(t,CAM),dr=Math.min(1,Math.max(0,k[2]-.8)*3);
  const rx=k[3]+dr*.9*Math.sin(t*.8),ry=k[4]+dr*1.3*Math.sin(t*.55),z=Math.max(k[2],.0015);
  st(ed,{transform:`translate3d(640px,${mix(346,318,dr)}px,0) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${k[5]}deg) scale(${z}) translate(${-k[0]}px,${-k[1]}px)`});
  const tr=pr(t,16.7,19,'sm');st($('.trace rect',ed),{strokeDasharray:'.2 .8',strokeDashoffset:.35-tr*1.15,opacity:Math.sin(Math.PI*tr)});
  const a=D.map(d=>pr(t,d.d[0],d.d[0]+.7));
  // page scrolls down for the pricing block and back again
  const sc=K(t,[[29.2,0],[30.3,-170],[31.8,-170],[32.9,0]])[0];
  pg.style.transform=`translate(0,${24+sc}px) scale(${S})`;
  const hs=[HH,PH,RH];['hero','prods','plans'].forEach((c,i)=>{const n=$('.'+c,pg);n.style.height=hs[i]*a[i]+'px';st(n.firstElementChild,{opacity:cl(a[i]*1.6-.4),transform:`translateY(${(1-a[i])*40}px)`});});
  $('.foot',pg).style.height=FH*a[2]+'px';
  const y0=24+sc+S*(72+HH*a[0]+PH*a[1]+RH*a[2]), hov=Math.max(...D.map(d=>win(t,d.p[0]+.25,d.d[0]+.2,.3,.15)));
  if(show(dzs,t<30.9))st(dzs,{top:y0+14+'px',height:mix(130,100,a[1])+'px',borderColor:mixc('#5a5250',P,hov),color:mixc('#a79f9c','#ff9a6b',hov),background:`rgba(240,96,35,${hov*.16})`});
  // headline editing
  const ty=t>35.2,A='Your headline here',B='Cloud software for every team';
  const head=t<34.5?A:(!ty?A.slice(0,Math.round(A.length*(1-cl((t-34.5)/.5)))):typed(B,t,35.2,37.3));
  $('.h',pg).innerHTML=head+caret(t,t>34.2&&t<38);
  $('.hd',rp).innerHTML=a[0]>.5?head:'<span style="color:#7d7471">Select a block</span>';
  st(sel,{opacity:win(t,34.05,38.3,.2,.3),transform:`scale(${mix(1.05,1,pr(t,34.05,34.4))})`});
  // accent colour
  const c=pr(t,40.15,40.8,'sm');pg.style.setProperty('--a',mixc('#64748b',P,c));
  $('.so',rp).style.left=mix(17,173,pr(t,40.1,40.5,'io'))+'px';
  // left panel
  const pn=pr(t,45.5,46,'io');st($('.hi',scr),{top:mix(14,68,pn)+'px'});
  pBl.style.transform=`translateX(${-240*pn}px)`;pNv.style.transform=`translateX(${240*(1-pn)}px)`;show(pNv,pn>0);show(pBl,pn<1);
  bEd(pNv,Math.sin(Math.PI*pn)*14);pNv.style.clipPath=`inset(0 ${240*(1-pn)}px 0 0)`;
  $$('.tile',pBl).forEach((n,i)=>{const d=D[i];const h=d?win(t,d.p[0]-.3,d.d[0],.2,.2):0;st(n,{borderColor:mixc('#443d3b',P,h),background:mixc('#2c2827','#3b2d28',h)});});
  ghost.forEach((n,i)=>{const d=D[i];if(!show(n,t>d.p[0]&&t<d.d[0]+.25))return;const c=K(t,CUR),u=pr(t,d.p[0],d.p[0]+.3),o=pr(t,d.d[0],d.d[0]+.25);
    st(n,{transform:`translate(${c[0]-50}px,${c[1]-42}px) scale(${mix(1,1.3,u)+o*.9}) rotate(${-5*u*(1-o)}deg)`,opacity:(1-o)*.96,filter:`drop-shadow(0 ${16*u}px ${18*u}px #000b)`});});
  // menu
  const vis=[1,pr(t,47.15,47.6),pr(t,48.65,49.1),pr(t,50.15,50.6)],sw=pr(t,52.5,53.5,'io');
  const cta=pr(t,56.65,57.1);layMenu(pg,t<17?[1,0,0,0]:vis,sw,cta);
  const slot=i=>54+46*i,lift=win(t,52.1,53.9,.25,.25);
  $$('.row',pNv).forEach((n,i)=>{let y=slot(i);if(i==2)y=mix(slot(2),slot(3),sw);if(i==3)y=mix(slot(3),slot(2),sw);const L=i==3?lift:0;
   st(n,{top:y+'px',opacity:vis[i],transform:`translateX(${(1-vis[i])*-30}px) scale(${1+.06*L}) rotate(${-1.5*L}deg)`,borderColor:mixc('#443d3b',P,L),zIndex:i==3?3:1,boxShadow:L?`0 ${12*L}px 22px #0009`:'none'});});
  $('.add',pNv).style.top=54+46*(1+vis[1]+vis[2]+vis[3])+'px';
  st($('.tog',pNv),{background:mixc('#4a4341',P,cta)});$('.tog u',pNv).style.left=mix(3,21,cta)+'px';
  // publish
  const pk=t<69.6?pr(t,62.95,63.35):1-pr(t,69.6,69.9);if(show(pop,pk>0&&t>62.9))st(pop,{opacity:pk,transform:`scale(${mix(.8,1,pk)})`});
  $$('.ck',pop).forEach((n,i)=>{const q=pr(t,63.4+i*.28,63.8+i*.28);st(n,{opacity:q,transform:`translateX(${(1-q)*14}px)`});});
  const f=pr(t,65.7,67.2,'sm'),dn=t>67.25;st($('.go .f',pop),{width:t<65.65?'100%':f*100+'%'});
  $('.go b',pop).textContent=t<65.65?'Publish now':dn?'\u2713  Your page is live':'Publishing\u2026';
  $('.sv',scr).textContent=dn?'Published':'Draft saved';$('.sv',scr).style.color=dn?'#ff9a6b':'';
  const cu=K(t,CUR),ps=press(t,[...CLK,...D.map(d=>d.p[0]),52.1]);
  const g=1.05/Math.max(.8,Math.min(z,1.5));
  st(curE,{opacity:win(t,20.6,68.2,.3,.4)*(1-win(t,42.4,44.6,.3,.3))*(1-win(t,58.6,61.4,.3,.3)),transform:`translate(${cu[0]-4}px,${cu[1]-3}px) scale(${ps*g})`});
}

/* ---------- live storefront ---------- */
const live=el('<div class="full" style="perspective:1700px"><div class="dev" id="lv" style="width:1000px;height:620px"><div class="bez" style="background:#211E1E"></div><div class="abs" style="left:0;right:0;top:0;height:44px;color:#cfc6c2"><i class="abs" style="left:12px;top:16px;width:12px;height:12px;border-radius:50%;background:#F06023"></i><i class="abs" style="left:32px;top:16px;width:12px;height:12px;border-radius:50%;background:#5a5250"></i><i class="abs" style="left:52px;top:16px;width:12px;height:12px;border-radius:50%;background:#5a5250"></i><span class="abs arch" style="left:270px;width:460px;top:7px;height:30px;border-radius:15px;background:#141111;text-align:center;font-size:15px;line-height:30px">shop.yourbrand.example</span></div><div class="abs" id="lvv" style="left:0;top:44px;width:1000px;height:576px;overflow:hidden;border-radius:0 0 14px 14px;background:#fff"></div></div></div>');
const pgL=page('pgL',$('#lvv'));$('.h',pgL).textContent='Cloud software for every team';
[['hero',HH],['prods',PH],['plans',RH]].forEach(([c,h])=>$('.'+c,pgL).style.height=h+'px');
const curL=el(cursorSVG('curL'),$('#lv'));
const LC=[[71.7,500,310,.001,-20,-34,8],[72.9,500,310,.94,0,0,0],[73.8,500,310,.94,0,0,0],[75.2,500,250,1.26,4,-8,0],[77,500,265,1.24,4,-3,0],[78.4,500,330,1.24,6,7,0],[80.6,500,340,1.22,5,3,0],[82,500,310,1.1,4,-5,0],[83.6,500,310,.94,0,0,0],[84.5,500,310,.94,0,0,0],[85.2,500,310,.001,18,30,-8]];
function drawLive(t){
  const k=K(t,LC),dr=cl((k[2]-.94)*4);
  st($('#lv'),{transform:`translate3d(640px,${mix(338,322,dr)}px,0) rotateX(${k[3]+dr*Math.sin(t*.8)}deg) rotateY(${k[4]+dr*1.4*Math.sin(t*.6)}deg) rotateZ(${k[5]}deg) scale(${k[2]}) translate(${-k[0]}px,${-k[1]}px)`});
  const s=K(t,[[76.8,0],[78.4,-360],[80.2,-360],[81.6,-538],[83,-538]])[0];pgL.style.transform=`translateY(${s}px)`;
  $('.nv',pgL).style.cssText=`transform:translateY(${-s}px);z-index:3`;
  layMenu(pgL,[1,1,1,1],1,1);
  $$('.pc',pgL).forEach((n,i)=>{const a=i<3?77.5+i*.12:78.3+(i-3)*.12,q=pr(t,a,a+.6);st(n,{opacity:q,transform:`translateY(${(1-q)*36}px)`});});
  const c=K(t,[[78.6,900,600],[79.5,285,325],[80.3,285,325],[81.4,760,600]]);
  st(curL,{opacity:win(t,78.6,81.4,.3,.4),transform:`translate(${c[0]-4}px,${c[1]-3}px) scale(${press(t,[79.75])*.9})`});
}

/* ---------- statement, zoom through the logo shape ---------- */
const sta=el(`<div class="full"><div class="full z"><div class="ctr big" style="top:190px">${split('YOUR BRAND','w')}</div><div class="ctr big" style="top:304px"><span>YOUR</span><span style="width:190px"></span><span>CATALOG</span></div><div class="ctr big" style="top:418px">${split('ONE MARKETPLACE','w')}</div></div>
<svg class="abs shp" style="overflow:visible;left:0;top:0" width="95" height="90" viewBox="0 0 95 90"><defs><radialGradient id="sg" cx=".5" cy=".95" r="1"><stop offset="0" stop-color="#ffb36b"/><stop offset=".35" stop-color="${P}"/><stop offset="1" stop-color="#5a1f08"/></radialGradient></defs><path d="${ringPath}" fill="url(#sg)"/></svg><div class="full bk2" style="background:var(--bg)"></div></div>`);
let shp=[0,0];
function drawState(t){
  const u=t-85.3,z=Math.pow(26,pr(u,3.5,5,'in')),o=$$('.big span',sta).filter(n=>n.textContent.trim());
  o.forEach((n,i)=>{const k=pr(u,i*.17,i*.17+.6);st(n,{opacity:k,transform:`translateY(${(1-k)*54}px)`,filter:k<.98?`blur(${(1-k)*8}px)`:''});});
  st($('.z',sta),{transformOrigin:`${shp[0]}px ${shp[1]}px`,transform:`scale(${z*(1+u*.012)})`});
  const a=pr(u,.7,1.4,'back'),X=mix(shp[0],640,pr(u,3.5,5,'in')),Y=mix(shp[1],360,pr(u,3.5,5,'in'));
  st($('.shp',sta),{transform:`translate(${X-47.5}px,${Y-45}px) scale(${Math.max(.001,a*1.25*z)}) rotate(${(1-a)*-60}deg)`});
  $('.bk2',sta).style.opacity=pr(u,4.95,5.75,'sm');
}

/* ---------- end card ---------- */
const end=el(`<div class="ctr" style="top:492px"><span style="display:inline-block;background:${P};border-radius:12px;font-weight:700;font-size:24px;padding:15px 34px" class="e1">Book a demo</span><div class="e2" style="margin-top:22px;font-size:22px;font-weight:500;color:#e6dedb">racknap.com</div></div>`);
/* ---------- captions ---------- */
const CAP=[[17.4,20.4,'Editor','Start with a blank marketplace page'],[20.8,24.6,'1  Build','Drag in a hero block'],[24.9,28.2,'1  Build','Add a product grid'],[28.5,32.2,'1  Build','Drop in plans and pricing'],[33,38.2,'1  Build','Click any text to edit it'],[38.9,43.2,'1  Build','Match your brand colour'],[44.8,51.2,'2  Navigate','Add pages to your menu'],[51.6,55,'2  Navigate','Drag to change the order'],[55.5,59.6,'2  Navigate','Switch on a header button'],[61.4,65.2,'3  Publish','Check it, then publish'],[67.2,70.6,'3  Publish','Your page is live'],[73,84.2,'Live','What your customers see']];
const cap=el('<div id="cap" class="abs"><div class="in"><span class="n"></span><span class="tx"></span></div></div>');
const ill=el('<div id="ill" class="abs">Illustrative interface, sample prices</div>');

function seek(t){
  drawBg(t);
  const on=(n,a,b)=>show(n,t>=a&&t<b);
  // logos
  if(on(lg1,0,5.05)){drawLogo(lg1,t-.2);const o=pr(t,4.5,5,'in');st(lg1,{left:0,top:0,transformOrigin:'0 0',transform:`translate(640px,350px) scale(${2.55*(1+.02*t)*(1-o)+.001}) translate(-138px,-45px)`});}
  if(on(lg2,95.4,DUR+1)){drawLogo(lg2,t-95.6);const m=pr(t,98.2,99.1,'io');st(lg2,{left:0,top:0,transformOrigin:'0 0',transform:`translate(640px,${mix(350,290,m)}px) scale(${mix(2.6,2.35,m)}) translate(-138px,-45px)`});}
  if(on(end,98.4,DUR+1))[['.e1',98.7],['.e2',99]].forEach(([c,a])=>{const k=pr(t,a,a+.6);st($(c,end),{opacity:k,transform:`translateY(${(1-k)*30}px)`,filter:k<.98?`blur(${(1-k)*8}px)`:''});});
  // hook
  if(on(h1,5,7)){const k=pr(t,5.05,5.6),o=pr(t,6.6,6.95,'in');st(h1,{opacity:pr(t,5.05,5.3)*(1-o),transform:`translateY(${o*50}px) scale(${mix(2.3,1,k)-(t-5.6)*.012})`});b1(h1,(1-k)*34);}
  if(on(h2,6.95,8.95)){const k=pr(t,6.95,7.6),o=pr(t,8.55,8.9,'in');st(h2,{opacity:pr(t,6.95,7.25),letterSpacing:mix(.5,-.025,k)+'em',transform:`scale(${(1-o)*(1-(t-7.6)*.012)+.001})`});b2(h2,(1-k)*16+o*20);}
  if(on(h3,8.9,11.3))drawBurst(h3,t-8.95,.55,1.65);
  // search bar
  if(on(barW,11.3,16.05)){const k=K(t,[[11.35,700,190,3.1,26,-34,-13],[12.3,560,150,2.9,22,-30,-11],[13.1,0,0,1,0,0,0],[15.3,0,0,1,0,0,0],[15.8,0,0,.001,0,0,0]]);
    st($('#bar'),{opacity:pr(t,11.35,11.8),transform:`translate(${k[0]}px,${k[1]}px) rotateX(${k[3]}deg) rotateY(${k[4]}deg) rotateZ(${k[5]}deg) scale(${k[2]})`,filter:t<13.1?`blur(${2.2*(1-pr(t,12.4,13.1,'sm'))}px)`:''});
    $('#bar .q').innerHTML=typed('Create a marketplace page',t,12.5,14.1)+caret(t,t<15);
    $('#bar .b').style.transform=`scale(${press(t,[14.95])})`;}
  if(on(curS,14,15.6)){const c=K(t,[[14,1290,640],[14.7,985,366]],'out');st(curS,{opacity:win(t,14,15.6,.2,.25),transform:`translate(${c[0]}px,${c[1]}px) scale(${1.15*press(t,[14.95])})`});}
  if(on(world,16,71.7))drawEd(t);
  if(on(live,71.7,85.2))drawLive(t);
  if(on(sta,85.25,91.15))drawState(t);
  if(on(cl1,91.1,95.5))drawBurst(cl1,t-91.2,.75,3.1);
  // captions
  const c=CAP.find(c=>t>=c[0]&&t<c[1]);if(show(cap,!!c)){$('.n',cap).textContent=c[2];$('.tx',cap).textContent=c[3];const k=win(t,c[0],c[1],.45,.25);st($('.in',cap),{opacity:k,transform:`translateY(${(1-k)*34}px)`,filter:k<.98?`blur(${(1-k)*6}px)`:''});}
  st(ill,{opacity:Math.max(win(t,17.2,71,.5,.3),win(t,73,84.4,.4,.3))*.8});
  stage.style.opacity=1-pr(t,101.3,101.95,'sm');
}
window.ready=(async()=>{await Promise.all(['500','600','700','800'].map(w=>document.fonts.load(w+' 40px Montserrat','ab\u0131')).concat(document.fonts.load('600 20px Archivo')));fitLogo();
 const g=$$('.big',sta)[1].children[1],r=g.getBoundingClientRect();shp=[r.left+r.width/2,358];
 const q=new URLSearchParams(location.search);if(q.has('t'))seek(+q.get('t'));else if(!q.has('render')){const s=performance.now();(function f(){seek((performance.now()-s)/1000%DUR);requestAnimationFrame(f)})();}})();
