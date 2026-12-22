// Deterministic animation helpers: every value is a pure function of time.
const E={lin:x=>x,out:x=>1-Math.pow(1-x,4),in:x=>x*x*x,io:x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,sm:x=>x*x*(3-2*x),
 back:x=>1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,k)=>a+(b-a)*k;
const pr=(t,a,b,e='out')=>E[e](cl((t-a)/(b-a)));             // progress 0..1 between two times
const win=(t,a,b,i=.35,o=.3)=>Math.min(pr(t,a,a+i),1-pr(t,b-o,b,'in')); // fade in and out
function K(t,ks,e='io'){ // keyframes [time, v1, v2...]
  if(t<=ks[0][0])return ks[0].slice(1); const L=ks.length-1; if(t>=ks[L][0])return ks[L].slice(1);
  let i=0; while(t>=ks[i+1][0])i++; const k=E[e]((t-ks[i][0])/(ks[i+1][0]-ks[i][0]));
  return ks[i].slice(1).map((v,j)=>mix(v,ks[i+1][j+1],k)); }
const stage=document.getElementById('stage');
function el(html,parent=stage){const d=document.createElement('template');d.innerHTML=html.trim();const n=d.content.firstElementChild;parent.appendChild(n);return n;}
const $=(s,r=stage)=>r.querySelector(s), $$=(s,r=stage)=>[...r.querySelectorAll(s)];
function st(n,o){for(const k in o)n.style[k]=o[k];}
function show(n,v){n.style.display=v?'':'none';return v;}
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mixc=(a,b,k)=>{a=hex(a);b=hex(b);return `rgb(${a.map((v,i)=>Math.round(mix(v,b[i],k)))})`;};
// split text into word or letter spans
const split=(s,by)=>(by=='w'?s.split(/(?<= )/):[...s]).map(x=>`<span>${x}</span>`).join('');
// horizontal motion blur filters, one per user
const svgF=el('<svg width="0" height="0" class="abs"><defs></defs></svg>');
function hblur(id){const f=document.createElementNS('http://www.w3.org/2000/svg','filter');f.id=id;
 f.setAttribute('x','-30%');f.setAttribute('width','160%');f.setAttribute('y','-10%');f.setAttribute('height','120%');
 const g=document.createElementNS('http://www.w3.org/2000/svg','feGaussianBlur');f.appendChild(g);svgF.firstElementChild.appendChild(f);
 return (n,v)=>{if(v<.3){n.style.filter='';return;}g.setAttribute('stdDeviation',v.toFixed(2)+' 0');n.style.filter=`url(#${id})`;};}
