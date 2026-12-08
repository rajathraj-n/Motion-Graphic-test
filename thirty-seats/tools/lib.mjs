// Shared building blocks for the "Thirty Seats" compositions.
// Everything here emits static HTML/CSS and a GSAP script; the timeline is the only clock.
import fs from 'fs';

export const W = 1920;
export const H = 1080;
export const ORANGE = '#F06023';
export const CHAR = '#211E1E';
export const WARM = '#F7F2EA';
export const P = JSON.parse(fs.readFileSync(new URL('../data/plates.json', import.meta.url)));
export const IDS = JSON.parse(fs.readFileSync(new URL('../data/ids.json', import.meta.url)));
export const VO = JSON.parse(fs.readFileSync(new URL('../assets/voice/placement.json', import.meta.url)));

export const r3 = (v) => Math.round(v * 1000) / 1000;
export const A = (plate, key) => {
  const b = P[plate]?.anchors?.[key];
  if (!b) throw new Error(`missing anchor ${plate}.${key}`);
  return b;
};
export const ctr = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
export const pad = (b, p) => ({ x: b.x - p, y: b.y - p, w: b.w + 2 * p, h: b.h + 2 * p });

export const FONT_FACES = `
@font-face{font-family:'Archivo';font-weight:500;src:url('assets/fonts/Archivo-500.ttf') format('truetype')}
@font-face{font-family:'Archivo';font-weight:600;src:url('assets/fonts/Archivo-600.ttf') format('truetype')}
`;

export const ARROW = (cls) => `<svg class="arrow ${cls}" width="17" height="25" viewBox="0 0 17 25" aria-hidden="true"><path d="M1 1 L1 19.6 L5.7 15.5 L8.8 22.7 L12 21.3 L8.95 14.35 L15 14.35 Z"/></svg>`;
export const IBEAM = `<svg class="ibeam" width="11" height="24" viewBox="0 0 11 24" aria-hidden="true"><path d="M2 1.5 C4 1.5 5.5 2 5.5 4 L5.5 20 C5.5 22 4 22.5 2 22.5 M9 1.5 C7 1.5 5.5 2 5.5 4 M9 22.5 C7 22.5 5.5 22 5.5 20 M3.5 12 L7.5 12"/></svg>`;

// CSS shared by the bright product scenes. Scoped to each scene's #root.
export const STUDIO_CSS = `
#root{position:absolute;inset:0;overflow:hidden;background:#F3EEE6;font-family:'Archivo',Inter,sans-serif}
#root .studio{position:absolute;inset:0;background:
  radial-gradient(1200px 760px at 50% 44%,#FCFAF6 0%,#F6F1E9 52%,#E9E2D6 100%)}
#root .floor{position:absolute;left:-10%;right:-10%;bottom:-38%;height:62%;border-radius:50%;
  background:radial-gradient(closest-side,rgba(33,30,30,.10),rgba(33,30,30,0));filter:blur(8px)}
#root .bokeh{position:absolute;border-radius:50%;filter:blur(36px);opacity:.55}
#root .stage{position:absolute;inset:0;perspective:2600px;perspective-origin:50% 45%}
#root .rig{position:absolute;left:0;top:0;width:1600px;height:900px;transform-origin:0 0;transform-style:preserve-3d}
#root .tilt{position:absolute;inset:0;transform-origin:800px 450px;transform-style:preserve-3d}
#root .contact{position:absolute;left:40px;right:40px;bottom:-46px;height:70px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(20,18,18,.34),rgba(20,18,18,0));filter:blur(14px)}
#root .bezel{position:absolute;inset:-13px;border-radius:20px;
  background:linear-gradient(180deg,#56575a 0%,#3a3b3e 45%,#2c2d30 100%);
  box-shadow:0 30px 60px -20px rgba(20,18,18,.45),0 8px 18px rgba(20,18,18,.18),inset 0 1px 0 rgba(255,255,255,.18)}
#root .bezel::before{content:'';position:absolute;inset:0;border-radius:20px;opacity:.35;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,rgba(0,0,0,.05) 1px 3px)}
#root .edge{position:absolute;inset:-13px;border-radius:20px;pointer-events:none;
  background:linear-gradient(115deg,rgba(240,96,35,0) 58%,rgba(240,96,35,.55) 80%,rgba(255,160,110,.8) 88%,rgba(240,96,35,0) 96%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;padding:2px}
#root .viewport{position:absolute;inset:0;overflow:hidden;border-radius:8px;background:#f7f8fa}
#root .scroll,#root .cscroll{position:absolute;left:0;top:0;width:1600px}
#root .plate{position:absolute;left:0;top:0;width:1600px;visibility:hidden;opacity:0}
#root .curlayer{position:absolute;inset:0;overflow:visible;pointer-events:none}
#root .cur{position:absolute;left:0;top:0;width:0;height:0;opacity:0}
#root .cscale,#root .cpress{position:absolute;left:0;top:0;transform-origin:0 0}
#root .arrow{position:absolute;left:-1px;top:-1px;overflow:visible}
#root .arrow.product path{fill:#FFFFFF;stroke:${CHAR};stroke-width:1.45;stroke-linejoin:round}
#root .arrow.product{filter:drop-shadow(0 2px 3px rgba(20,18,18,.30))}
#root .ibeam{position:absolute;left:-5.5px;top:-12px;opacity:0;overflow:visible}
#root .ibeam path{fill:none;stroke:${CHAR};stroke-width:1.6;stroke-linecap:round}
#root .ibeam{filter:drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1px #fff)}
#root .ring{position:absolute;left:-19px;top:-19px;width:38px;height:38px;border-radius:50%;border:2px solid ${ORANGE};opacity:0}
#root .hl{position:absolute;border:2.5px solid ${ORANGE};border-radius:8px;opacity:0;
  box-shadow:0 0 0 4px rgba(240,96,35,.13),0 0 22px rgba(240,96,35,.30)}
#root .gline{position:absolute;height:3px;border-radius:2px;background:${ORANGE};transform-origin:0 50%;transform:scaleX(0);
  box-shadow:0 0 10px rgba(240,96,35,.55)}
#root .callout{position:absolute;white-space:nowrap;font:600 12px/1 'Archivo',sans-serif;letter-spacing:.02em;color:${WARM};
  background:${CHAR};padding:6px 9px 6px 18px;border-radius:6px;opacity:0;box-shadow:0 4px 10px rgba(20,18,18,.25)}
#root .callout::before{content:'';position:absolute;left:8px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:${ORANGE}}
#root .menu{position:absolute;background:#fff;border:1px solid #cfd4dc;border-radius:8px;box-shadow:0 14px 30px rgba(20,37,59,.18);
  font:400 14px/1 Inter,sans-serif;color:#202b3b;padding:5px 0;opacity:0;visibility:hidden;transform-origin:50% 0}
#root .menu div{padding:0 12px;height:26px;display:flex;align-items:center}
#root .menu .on{background:#fff0ea;color:#9b370d;font-weight:600}
#root .menu .sel{font-weight:600}
#root .frame{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 18px ${CHAR}}
#root .frame-in{position:absolute;inset:18px;border-radius:26px;pointer-events:none;box-shadow:0 0 0 30px ${CHAR},inset 0 0 50px rgba(20,18,18,.10)}
#root .title{position:absolute;color:${CHAR};font-family:'Montserrat',sans-serif;font-weight:700;letter-spacing:-.02em}
`;

export function studioBack(id) {
  // Warm studio with atmospheric depth; slow drift so the set breathes without touching the UI.
  return `<div class="studio"></div><div class="floor"></div>
  <div class="bokeh" id="${id}-bk1" style="left:-120px;top:120px;width:420px;height:420px;background:rgba(240,96,35,.16)"></div>
  <div class="bokeh" id="${id}-bk2" style="right:-140px;top:-80px;width:520px;height:520px;background:rgba(255,255,255,.95)"></div>
  <div class="bokeh" id="${id}-bk3" style="right:120px;bottom:-160px;width:460px;height:360px;background:rgba(33,30,30,.10)"></div>`;
}

export function frameMarkup() {
  return `<div class="frame"></div><div class="frame-in"></div>`;
}

// ─────────────────────────────────────────────────────────────── ProductShot ──
// One bright-set scene: a dashboard window on a thin plane, a camera rig, plates that
// swap on the click frame, and a cursor registered inside the plane.
export class ProductShot {
  constructor(id, start, dur) {
    Object.assign(this, { id, start, dur });
    this.js = [];
    this.plates = [];
    this.scrollItems = [];
    this.front = [];
    this.cam = null;
    this.cur = { x: 800, y: 1200, o: 0, s: 1 };
    this.activePlate = null;
  }
  L(t) {
    return r3(t - this.start);
  }
  sel(s) {
    return `#${this.id}-${s}`;
  }
  push(s) {
    this.js.push(s);
  }

  // Plates ------------------------------------------------------------------
  plate(name, t) {
    if (!P[name]) throw new Error('no plate ' + name);
    const pid = `${this.id}-p-${name}`;
    if (!this.plates.find((p) => p.name === name)) this.plates.push({ name, pid, h: P[name].h });
    if (this.activePlate && this.activePlate !== pid) this.push(`tl.set('#${this.activePlate}',{autoAlpha:0},${this.L(t)});`);
    this.push(`tl.set('#${pid}',{autoAlpha:1},${this.L(t)});`);
    this.activePlate = pid;
  }

  // Camera ------------------------------------------------------------------
  // state: cx, cy (plate px at screen centre), z (zoom), s (page scroll), rx, ry (deg), blur
  camState(st) {
    const z = st.z;
    return {
      rig: { x: r3(960 - st.cx * z), y: r3(540 - (st.cy - st.s) * z), scale: r3(z) },
      tilt: { rotationX: st.rx || 0, rotationY: st.ry || 0, z: st.dz || 0 },
      scroll: { y: -st.s },
      cs: { scale: r3(1 / z) },
      blur: st.blur || 0,
    };
  }
  camSet(t, st) {
    st = { s: 0, rx: 0, ry: 0, dz: 0, blur: 0, ...st };
    const c = this.camState(st);
    const T = this.L(t);
    this.push(`tl.set('${this.sel('rig')}',${JSON.stringify({ ...c.rig, filter: c.blur ? `blur(${c.blur}px)` : 'none' })},${T});`);
    this.push(`tl.set('${this.sel('tilt')}',${JSON.stringify(c.tilt)},${T});`);
    this.push(`tl.set(['${this.sel('scroll')}','${this.sel('cscroll')}'],${JSON.stringify(c.scroll)},${T});`);
    this.push(`tl.set('${this.sel('cs')}',${JSON.stringify(c.cs)},${T});`);
    this.cam = st;
  }
  camTo(t, d, st, ease = 'power2.inOut') {
    const from = this.cam;
    st = { s: from.s, rx: 0, ry: 0, dz: 0, blur: 0, ...st };
    const a = this.camState(from);
    const b = this.camState(st);
    const T = this.L(t);
    const o = (x) => JSON.stringify(x).slice(0, -1);
    if (a.blur || b.blur) {
      this.push(`tl.fromTo('${this.sel('rig')}',${JSON.stringify({ ...a.rig, filter: `blur(${a.blur}px)` })},${o({ ...b.rig, filter: `blur(${b.blur}px)` })},"duration":${d},"ease":"${ease}"},${T});`);
      if (!b.blur) this.push(`tl.set('${this.sel('rig')}',{filter:'none'},${r3(T + d)});`);
    } else this.push(`tl.fromTo('${this.sel('rig')}',${JSON.stringify(a.rig)},${o(b.rig)},"duration":${d},"ease":"${ease}"},${T});`);
    if (from.rx || from.ry || st.rx || st.ry || from.dz || st.dz) this.push(`tl.fromTo('${this.sel('tilt')}',${JSON.stringify(a.tilt)},${o(b.tilt)},"duration":${d},"ease":"${ease}"},${T});`);
    if (from.s !== st.s) this.push(`tl.fromTo(['${this.sel('scroll')}','${this.sel('cscroll')}'],${JSON.stringify(a.scroll)},${o(b.scroll)},"duration":${d},"ease":"${ease}"},${T});`);
    this.push(`tl.fromTo('${this.sel('cs')}',${JSON.stringify(a.cs)},${o(b.cs)},"duration":${d},"ease":"${ease}"},${T});`);
    this.cam = st;
  }
  // Camera that keeps a plate point fixed on screen while the plate under it changes (match cut).
  matchState(screenPt, platePt, z, extra = {}) {
    return { cx: platePt.x - (screenPt.x - 960) / z, cy: platePt.y - (screenPt.y - 540) / z, z, ...extra };
  }
  screenOf(pt, st = this.cam) {
    return { x: 960 + (pt.x - st.cx) * st.z, y: 540 + (pt.y - st.cy) * st.z };
  }

  // Cursor ------------------------------------------------------------------
  curShow(t, x, y, d = 0.18) {
    const T = this.L(t);
    this.push(`tl.set('${this.sel('cur')}',{x:${r3(x)},y:${r3(y)}},${T});`);
    this.push(`tl.fromTo('${this.sel('cur')}',{opacity:0},{opacity:1,duration:${d},ease:'power1.out'},${T});`);
    Object.assign(this.cur, { x, y, o: 1 });
  }
  curJump(t, x, y) {
    this.push(`tl.set('${this.sel('cur')}',{x:${r3(x)},y:${r3(y)}},${this.L(t)});`);
    Object.assign(this.cur, { x, y });
  }
  curHide(t, d = 0.2) {
    this.push(`tl.fromTo('${this.sel('cur')}',{opacity:1},{opacity:0,duration:${d},ease:'power1.in'},${this.L(t)});`);
    this.cur.o = 0;
  }
  curMove(t, d, x, y, ease = 'power2.inOut') {
    // a measured approach: arrive with a long tail so the tip settles before any click
    this.push(`tl.fromTo('${this.sel('cur')}',{x:${r3(this.cur.x)},y:${r3(this.cur.y)}},{x:${r3(x)},y:${r3(y)},duration:${d},ease:'${ease}'},${this.L(t)});`);
    Object.assign(this.cur, { x, y });
  }
  click(t, { ring = false } = {}) {
    const T = this.L(t);
    this.push(`tl.to('${this.sel('press')}',{scale:0.84,duration:0.05,ease:'power2.out'},${T});`);
    this.push(`tl.to('${this.sel('press')}',{scale:1,duration:0.1,ease:'power2.out'},${r3(T + 0.06)});`);
    if (ring) this.push(`tl.fromTo('${this.sel('ring')}',{scale:0.25,opacity:0.95},{scale:1.25,opacity:0,duration:0.2,ease:'power2.out',immediateRender:false},${T});`);
  }
  ibeam(t0, t1) {
    this.push(`tl.set('${this.sel('arrow')}',{opacity:0},${this.L(t0)});tl.set('${this.sel('ibeam')}',{opacity:1},${this.L(t0)});`);
    this.push(`tl.set('${this.sel('arrow')}',{opacity:1},${this.L(t1)});tl.set('${this.sel('ibeam')}',{opacity:0},${this.L(t1)});`);
  }

  // Attention ---------------------------------------------------------------
  hl(t0, t1, box, { p = 6, r = 8, label = null, labelSide = 'top' } = {}) {
    const n = this.scrollItems.length;
    const id = `${this.id}-hl${n}`;
    const b = pad(box, p);
    this.scrollItems.push(`<div class="hl" id="${id}" style="left:${r3(b.x)}px;top:${r3(b.y)}px;width:${r3(b.w)}px;height:${r3(b.h)}px;border-radius:${r}px"></div>`);
    this.push(`tl.fromTo('#${id}',{opacity:0,scale:1.12},{opacity:1,scale:1,duration:0.28,ease:'power3.out'},${this.L(t0)});`);
    this.push(`tl.to('#${id}',{opacity:0,duration:0.2,ease:'power1.in'},${this.L(t1 - 0.2)});`);
    if (label) this.callout(t0 + 0.08, t1, b, label, labelSide);
    return id;
  }
  callout(t0, t1, b, text, side = 'top') {
    const id = `${this.id}-co${this.scrollItems.length}`;
    const pos = side === 'top' ? `left:${r3(b.x)}px;top:${r3(b.y - 30)}px` : side === 'bottom' ? `left:${r3(b.x)}px;top:${r3(b.y + b.h + 8)}px` : side === 'right' ? `left:${r3(b.x + b.w + 10)}px;top:${r3(b.y + b.h / 2 - 12)}px` : `left:${r3(b.x - 10)}px;top:${r3(b.y + b.h / 2 - 12)}px;transform:translateX(-100%)`;
    this.scrollItems.push(`<div class="callout" id="${id}" style="${pos}">${text}</div>`);
    this.push(`tl.fromTo('#${id}',{opacity:0,y:4},{opacity:1,y:0,duration:0.22,ease:'power3.out'},${this.L(t0)});`);
    this.push(`tl.to('#${id}',{opacity:0,duration:0.18,ease:'power1.in'},${this.L(t1 - 0.18)});`);
  }
  // The orange guide line: drawn under a record reference, carried through match cuts.
  gline(t0, box, id = null) {
    id = id || `${this.id}-gl${this.scrollItems.length}`;
    this.scrollItems.push(`<div class="gline" id="${id}" style="left:${r3(box.x)}px;top:${r3(box.y + box.h + 4)}px;width:${r3(box.w)}px"></div>`);
    if (t0 !== null) this.push(`tl.fromTo('#${id}',{scaleX:0},{scaleX:1,duration:0.3,ease:'power3.out'},${this.L(t0)});`);
    return id;
  }
  glineOut(t, id, d = 0.25) {
    this.push(`tl.to('#${id}',{opacity:0,duration:${d},ease:'power1.in'},${this.L(t)});`);
  }
  // A purpose-built open list for a native <select> (headless capture cannot paint the OS popup).
  menu(t0, t1, anchor, items, onIndex, selIndex = -1) {
    const id = `${this.id}-menu${this.scrollItems.length}`;
    const rows = items.map((s, i) => `<div class="${i === onIndex ? 'on' : ''}${i === selIndex ? ' sel' : ''}" id="${id}-i${i}">${s}</div>`).join('');
    this.scrollItems.push(`<div class="menu" id="${id}" style="left:${r3(anchor.x)}px;top:${r3(anchor.y + anchor.h + 3)}px;width:${r3(anchor.w)}px">${rows}</div>`);
    this.push(`tl.fromTo('#${id}',{autoAlpha:0,scaleY:0.92},{autoAlpha:1,scaleY:1,duration:0.12,ease:'power2.out'},${this.L(t0)});`);
    this.push(`tl.set('#${id}',{autoAlpha:0},${this.L(t1)});`);
    return { id, itemY: (i) => anchor.y + anchor.h + 3 + 5 + i * 26 + 13 };
  }
  raw(html) {
    this.scrollItems.push(html);
  }
  frontRaw(html) {
    this.front.push(html);
  }

  html({ extraCss = '', title = '' } = {}) {
    const imgs = this.plates
      .map((p) => `<img class="plate" id="${p.pid}" src="${P[p.name].file}" alt="" style="height:${p.h}px">`)
      .join('\n          ');
    return `<template>
  <style>
${FONT_FACES}
${STUDIO_CSS}
${extraCss}
  </style>
  <div id="root" data-composition-id="${this.id}" data-width="1920" data-height="1080" data-layout-allow-overflow data-layout-allow-overlap>
    ${studioBack(this.id)}
    <div class="stage">
      <div class="rig" id="${this.id}-rig">
        <div class="tilt" id="${this.id}-tilt">
          <div class="contact"></div>
          <div class="bezel"></div>
          <div class="edge"></div>
          <div class="viewport">
            <div class="scroll" id="${this.id}-scroll">
          ${imgs}
          ${this.scrollItems.join('\n          ')}
            </div>
          </div>
          <div class="curlayer"><div class="cscroll" id="${this.id}-cscroll">
            <div class="cur" id="${this.id}-cur"><div class="cscale" id="${this.id}-cs"><div class="ring" id="${this.id}-ring"></div><div class="cpress" id="${this.id}-press">
              <div id="${this.id}-arrow">${ARROW('product')}</div><div class="ibeam-w" id="${this.id}-ibeam" style="opacity:0">${IBEAM.replace('class="ibeam"', 'class="ibeam" style="opacity:1"')}</div>
            </div></div></div>
          </div></div>
        </div>
      </div>
    </div>
    ${this.front.join('\n    ')}
    ${frameMarkup()}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      // slow drift of the set's atmosphere (3-6 px/s), independent of the camera
      tl.fromTo('#${this.id}-bk1', { x: 0, y: 0 }, { x: ${r3(this.dur * 4)}, y: ${r3(this.dur * 1.5)}, duration: ${this.dur}, ease: 'none' }, 0);
      tl.fromTo('#${this.id}-bk2', { x: 0 }, { x: ${r3(-this.dur * 5)}, duration: ${this.dur}, ease: 'none' }, 0);
      tl.fromTo('#${this.id}-bk3', { x: 0 }, { x: ${r3(-this.dur * 3)}, duration: ${this.dur}, ease: 'none' }, 0);
      ${this.js.join('\n      ')}
      tl.set({}, {}, ${r3(this.dur)});
      window.__timelines["${this.id}"] = tl;
    })();
  </script>
</template>
`;
  }
}

export const DEF = { cx: 800, cy: 450, z: 1, s: 0 };
