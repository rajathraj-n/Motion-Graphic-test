// 01:36–01:45 · recap on four shallow planes, then the charcoal framing comes forward for the end card.
import { P, IDS, FONT_FACES, CHAR, ORANGE, WARM, r3 } from './lib.mjs';

const strips = [
  ['QUOTE', 'quotes-converted', 'Converted to order'],
  ['ORDER', 'orders-provisioned', 'Provisioned'],
  ['SUBSCRIPTION', 'subs-active', '30 licenses · renews 11/17/2027'],
  ['INVOICE', 'invoices-paid', 'Paid'],
];
const SX = 295, SY = 336, SW = 1262, SH = 65; // the record row in each list plate
const SC = 1.06;
const GAP = 24;
const TOP = 352;
const LEFT = (1920 - SW * SC) / 2 + 70;

export function endScene() {
  const items = strips
    .map(([k, plate, note], i) => {
      const y = TOP + i * (SH * SC + GAP);
      return `<div class="pl" id="s8-pl${i}" style="left:${r3(LEFT)}px;top:${r3(y)}px;width:${r3(SW * SC)}px;height:${r3(SH * SC)}px">
        <div class="crop"><img src="${P[plate].file}" alt="" style="width:${r3(1600 * SC)}px;left:${r3(-SX * SC)}px;top:${r3(-SY * SC)}px"></div>
      </div>
      <div class="lab" id="s8-lab${i}" style="top:${r3(y + (SH * SC) / 2 - 11)}px;right:${r3(1920 - (LEFT - 26))}px">${k}</div>`;
    })
    .join('\n      ');
  const lineY = TOP + 4 * (SH * SC + GAP) - GAP + 26;
  const words1 = ['One', 'deal.', 'Every', 'step', 'in', 'view.'];
  const t1 = [96.39, 96.57, 97.13, 97.36, 97.66, 97.79];
  const words2 = ['Quote', 'to', 'cash.', 'Made', 'easy.'];
  const t2 = [100.62, 100.91, 101.04, 101.3, 101.56];
  const L = (t) => r3(t - 96);

  let js = '';
  strips.forEach((_, i) => {
    js += `tl.fromTo('#s8-pl${i}',{x:${260 + i * 60},z:${-180 + i * 70},rotationY:-16,opacity:0},{x:0,z:${(i - 1.5) * 26},rotationY:-5,opacity:1,duration:0.75,ease:'expo.out'},${r3(0.05 + i * 0.12)});\n      `;
    js += `tl.to('#s8-pl${i}',{z:0,rotationY:0,duration:0.6,ease:'power2.inOut'},${r3(1.05 + i * 0.05)});\n      `;
    js += `tl.fromTo('#s8-lab${i}',{opacity:0,x:-10},{opacity:1,x:0,duration:0.3,ease:'power3.out'},${r3(0.35 + i * 0.12)});\n      `;
  });
  words1.forEach((w, i) => (js += `tl.fromTo('#s8-a${i}',{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:0.14,ease:'power2.out'},${L(t1[i])});\n      `));
  // the orange line draws under the four records as they settle
  js += `tl.fromTo('#s8-line',{scaleX:0},{scaleX:1,duration:0.7,ease:'power3.inOut'},${L(97.55)});\n      `;
  // the charcoal framing comes forward; the records recede
  js += `tl.to(['#s8-recap','#s8-h1'],{scale:0.94,opacity:0,filter:'blur(8px)',duration:0.5,ease:'power2.in'},${L(98.55)});\n      `;
  js += `tl.fromTo('#s8-frame',{'--f':'18px'},{'--f':'560px',duration:0.65,ease:'power3.inOut'},${L(98.6)});\n      `;
  js += `tl.fromTo('#s8-line',{x:0,y:0,width:${r3(SW * SC)}},{x:${r3(960 - 330 - LEFT)},y:${r3(706 - lineY)},width:660,duration:0.65,ease:'power3.inOut'},${L(98.65)});\n      `;
  // brand lockup as the card settles; "RackNap Easy" starts at 99.39
  js += `tl.fromTo('#s8-logo',{opacity:0,scale:0.965,filter:'blur(10px)'},{opacity:1,scale:1,filter:'blur(0px)',duration:0.55,ease:'expo.out'},${L(99.2)});\n      `;
  words2.forEach((w, i) => (js += `tl.fromTo('#s8-b${i}',{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:0.14,ease:'power2.out'},${L(t2[i])});\n      `));

  return `<template>
  <style>
${FONT_FACES}
    #root{position:absolute;inset:0;overflow:hidden;background:radial-gradient(1200px 760px at 50% 44%,#FCFAF6 0%,#F6F1E9 52%,#E9E2D6 100%)}
    #root .recap{position:absolute;inset:0;perspective:2200px;perspective-origin:50% 50%}
    #root .pl{position:absolute;border-radius:10px;background:#fff;box-shadow:0 18px 34px -14px rgba(20,18,18,.35),0 2px 6px rgba(20,18,18,.10);transform-style:preserve-3d}
    #root .crop{position:absolute;inset:0;overflow:hidden;border-radius:10px;border:1px solid #e5e8ed}
    #root .crop img{position:absolute}
    #root .lab{position:absolute;font:600 17px/22px 'Archivo',sans-serif;letter-spacing:.2em;color:#6d655b;text-align:right;white-space:nowrap}
    #root .h1{position:absolute;left:0;right:0;top:160px;text-align:center;font:700 64px/1.1 'Montserrat',sans-serif;letter-spacing:-.025em;color:${CHAR}}
    #root .h1 span,#root .tag span{display:inline-block;opacity:0}
    #root .line{position:absolute;left:${r3(LEFT)}px;top:${r3(lineY)}px;width:${r3(SW * SC)}px;height:6px;border-radius:3px;background:${ORANGE};transform-origin:0 50%;box-shadow:0 0 16px rgba(240,96,35,.5)}
    #root .frame{position:absolute;inset:0;--f:18px;box-shadow:inset 0 0 0 var(--f) ${CHAR};pointer-events:none}
    #root .logo{position:absolute;left:50%;top:268px;width:560px;margin-left:-280px;opacity:0}
    #root .tag{position:absolute;left:0;right:0;top:610px;text-align:center;font:600 60px/1.1 'Montserrat',sans-serif;letter-spacing:-.02em;color:${WARM}}
  </style>
  <div id="root" data-composition-id="s8" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap>
    <div class="h1" id="s8-h1">${words1.map((w, i) => `<span id="s8-a${i}">${w}</span>`).join(' ')}</div>
    <div class="recap" id="s8-recap">
      ${items}
    </div>
    <div class="frame" id="s8-frame"></div>
    <div class="line" id="s8-line"></div>
    <img class="logo" id="s8-logo" src="assets/brand/racknap-easy-logo-light.png" alt="RackNap Easy">
    <div class="tag" id="s8-tag">${words2.map((w, i) => `<span id="s8-b${i}">${w}</span>`).join(' ')}</div>
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      ${js}
      tl.set({}, {}, 9);
      window.__timelines["s8"] = tl;
    })();
  </script>
</template>
`;
}
