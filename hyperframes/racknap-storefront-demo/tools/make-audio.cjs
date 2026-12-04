// Synthesises the film's original soundtrack + SFX (no third-party audio, deterministic).
//   assets/audio/music.wav        120 BPM electronic corporate bed, exactly 73.0 s, 5 s intro, break into the storefront (44-45 s), resolves on the logo at 68.82 s
//   assets/audio/ui-click.wav     subtle digital UI click
//   assets/audio/whoosh.wav       smooth digital whoosh (scene transitions)
//   assets/audio/connect.wav      two-note "connected" blip (vendor authorised)
//   assets/audio/roll.wav         soft decelerating counter ticks (sync counters, prices, totals)
//   assets/audio/typing-name.wav  soft key ticks for the storefront name (17 characters)
//   assets/audio/drop.wav         soft thump when a product lands in the cart
//   assets/audio/chime.wav        confirmation chime (published, order placed, invoice sent)
//   assets/audio/sonic-logo.wav   closing sonic logo
// usage: node tools/make-audio.cjs
const fs = require('fs'), path = require('path');
const SR = 48000, OUT = path.join(__dirname, '..', 'assets', 'audio');
fs.mkdirSync(OUT, { recursive: true });

// deterministic noise
let seed = 1234567;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const TAU = Math.PI * 2;

function writeWav(file, L, R) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(path.join(OUT, file), buf);
}
function normalize(L, R, peakDb) {
  let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const g = Math.pow(10, peakDb / 20) / (pk || 1); for (let i = 0; i < L.length; i++) { L[i] *= g; R[i] *= g; }
}
// Schroeder-style stereo reverb
function reverb(inp, mix, size = 1) {
  const combs = [1557, 1617, 1491, 1422].map(d => Math.round(d * size * SR / 44100));
  const out = [new Float32Array(inp.length), new Float32Array(inp.length)];
  for (let ch = 0; ch < 2; ch++) {
    const acc = new Float32Array(inp.length);
    combs.forEach((d0, k) => {
      const d = d0 + ch * 23, buf = new Float32Array(d); let idx = 0, lp = 0;
      for (let i = 0; i < inp.length; i++) { const y = buf[idx]; lp = y * 0.7 + lp * 0.3; buf[idx] = inp[i] + lp * 0.8; idx = (idx + 1) % d; acc[i] += y * 0.25; }
    });
    [556, 441].forEach(d0 => {
      const d = Math.round((d0 + ch * 17) * SR / 44100), buf = new Float32Array(d); let idx = 0;
      for (let i = 0; i < inp.length; i++) { const b = buf[idx]; const y = -acc[i] + b; buf[idx] = acc[i] + b * 0.5; idx = (idx + 1) % d; acc[i] = y; }
    });
    for (let i = 0; i < inp.length; i++) out[ch][i] = acc[i] * mix;
  }
  return out;
}
const onePoleLP = (x, cutoff) => { const a = Math.exp(-TAU * cutoff / SR); let y = 0; for (let i = 0; i < x.length; i++) { y = x[i] * (1 - a) + y * a; x[i] = y; } return x; };

/* =========================== MUSIC =========================== */
const DUR = 73.0, N = SR * DUR, BEAT = 0.5;
const START = 5.0;                        // the window opens at 5 s: beat comes in here
const LOGO = 68.82;                       // end-card hit
const BRK0 = 44.0, BRK1 = 45.0;           // one-bar break as the camera dives into the live storefront
const inBreak = t => t >= BRK0 - 1e-6 && t < BRK1 - 1e-6;
const L = new Float32Array(N), R = new Float32Array(N), send = new Float32Array(N);
const add = (i, l, r, s = 0) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; send[i] += s; } };
const AM9 = [57, 60, 64, 67, 71], FM9 = [53, 57, 60, 64, 67], CM9 = [48, 55, 59, 62, 64], G69 = [55, 59, 62, 64, 69], DM9 = [50, 57, 60, 64, 65];
// 2 s bars: Am9 Fmaj9 Cmaj9 G6/9 cycle (bars 0-32), Dm9 tension (66-68), Cmaj9 resolve (68-73, logo at 68.82)
const CYC = [AM9, FM9, CM9, G69], RCYC = [45, 41, 36, 43];
const BARS = [...Array(33)].map((_, i) => CYC[i % 4]).concat([DM9, CM9, CM9, CM9]);
const ROOT = [...Array(33)].map((_, i) => RCYC[i % 4]).concat([38, 36, 36, 36]);
const LASTBAR = BARS.length - 1;
const bar = t => Math.min(LASTBAR, Math.floor(t / 2));
const kickTimes = []; for (let t = START; t < LOGO - 1.4; t += BEAT) if (!inBreak(t)) kickTimes.push(+t.toFixed(3));
kickTimes.push(LOGO);
const duck = new Float32Array(N).fill(1);
for (const kt of kickTimes) { const o = Math.round(kt * SR); for (let i = 0; i < SR * 0.32; i++) if (o + i < N) duck[o + i] = Math.min(duck[o + i], 0.35 + 0.65 * Math.pow(i / (SR * 0.32), 0.7)); }
// pad
{
  const pad = [new Float32Array(N), new Float32Array(N)];
  for (let b = 0; b <= LASTBAR; b++) {
    const t0 = b * 2, t1 = b === LASTBAR ? DUR : t0 + 2.05;
    for (const n of BARS[b]) for (const det of [-0.08, 0.08]) {
      const f = midi(n) * (1 + det * 0.004); let ph = rnd() * 0.5 + 0.5;
      for (let i = Math.round(t0 * SR); i < Math.min(N, Math.round(t1 * SR)); i++) {
        const t = i / SR - t0; ph += f / SR; ph -= Math.floor(ph);
        const env = Math.min(1, t / 0.35) * Math.min(1, (t1 - t0 - t) / 0.25);
        pad[det < 0 ? 0 : 1][i] += (2 * ph - 1) * env * 0.022;
      }
    }
  }
  onePoleLP(pad[0], 1400); onePoleLP(pad[1], 1400); onePoleLP(pad[0], 2400); onePoleLP(pad[1], 2400);
  const intro = i => { const t = i / SR; return t < START ? 0.5 + 0.5 * (t / START) : 1; };
  for (let i = 0; i < N; i++) { const g = duck[i] * intro(i); add(i, pad[0][i] * g, pad[1][i] * g, (pad[0][i] + pad[1][i]) * 0.3 * g); }
}
// sub bass
for (let b = 1; b <= LASTBAR; b++) {
  for (let k = 0; k < 4; k++) {
    const t0 = b * 2 + k * BEAT + 0.25; if (t0 < START || inBreak(t0) || (t0 > LOGO - 1.4 && t0 < LOGO)) continue; if (t0 > LOGO + 1.3) break;
    const f = midi(ROOT[b]);
    for (let i = 0; i < SR * 0.24; i++) { const t = i / SR; const env = Math.min(1, t / 0.006) * Math.exp(-t * 7); const s = (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2 * t)) * env * 0.2; add(Math.round(t0 * SR) + i, s, s); }
  }
}
// kick
for (const kt of kickTimes) {
  const fin = kt === LOGO ? 1.25 : (kt === BRK1 ? 1.15 : 1);
  for (let i = 0; i < SR * 0.4; i++) { const t = i / SR; const s = Math.sin(TAU * (48 * t + 110 * (1 - Math.exp(-t * 32)) / 32)) * Math.exp(-t * 9) * 0.55 * fin; add(Math.round(kt * SR) + i, s, s); }
}
// claps on 2 & 4
for (let t = START + 0.5; t < LOGO - 1.4; t += 1) {
  if (inBreak(t)) continue;
  for (let i = 0; i < SR * 0.25; i++) { const tt = i / SR; const e = (Math.exp(-tt * 40) + 0.6 * Math.exp(-Math.max(0, tt - 0.012) * 30) * (tt > 0.012)) * 0.12; const s = rnd() * e; add(Math.round(t * SR) + i, s * 0.9, s, s * 0.8); }
}
// hats
{
  let hp = 0, prev = 0;
  for (let t = 0.25; t < LOGO + 1.2; t += 0.25) {
    const off = Math.abs((t % 0.5) - 0.25) < 1e-6;
    if ((t < START || t > LOGO - 1.3 || inBreak(t)) && !off) continue;
    if (t > LOGO - 1.3 && t < LOGO) continue;
    const v = (off ? 0.07 : 0.028) * (t < START ? 0.6 : 1), pan = off ? 0.15 : -0.2;
    for (let i = 0; i < SR * 0.06; i++) { const x = rnd(); hp = 0.86 * (hp + x - prev); prev = x; const s = hp * Math.exp(-i / SR * 70) * v; add(Math.round(t * SR) + i, s * (1 - pan), s * (1 + pan)); }
  }
}
// pluck arpeggio with ping-pong echo
{
  const arpL = new Float32Array(N), arpR = new Float32Array(N);
  for (let t = START; t < LOGO - 1.25; t += 0.125) {
    const b = bar(t), notes = BARS[b], step = Math.round((t - START) / 0.125);
    const pattern = [0, 2, 4, 3, 1, 4, 2, 3];
    const n = notes[pattern[step % 8]] + 12, f = midi(n), o = Math.round(t * SR);
    const vel = (step % 4 === 0 ? 1 : 0.7) * (t > 56 ? 1.12 : t > 45 ? 1.08 : t > 25 ? 1.04 : 1) * (inBreak(t) ? 0.55 : 1);
    for (let i = 0; i < SR * 0.3; i++) { const tt = i / SR; const mod = Math.sin(TAU * f * 2 * tt) * 1.6 * Math.exp(-tt * 18); const s = Math.sin(TAU * f * tt + mod) * Math.exp(-tt * 13) * 0.05 * vel; if (o + i < N) { arpL[o + i] += s; arpR[o + i] += s; } }
  }
  const d = Math.round(0.375 * SR);
  for (let i = 0; i < N; i++) { if (i >= d) { arpL[i] += arpR[i - d] * 0.32; } if (i >= d * 2) arpR[i] += arpL[i - d] * 0.32; }
  for (let i = 0; i < N; i++) add(i, arpL[i] * (0.9 + 0.1 * duck[i]), arpR[i] * (0.9 + 0.1 * duck[i]), (arpL[i] + arpR[i]) * 0.25);
}
// risers: intro shimmer, into the storefront dive, into the finale
for (const [a, b, g] of [[0, START - 0.1, 0.022], [BRK0, BRK1, 0.05], [LOGO - 2, LOGO, 0.06]]) {
  let lp = 0;
  for (let i = Math.round(a * SR); i < Math.round(b * SR); i++) { const u = (i / SR - a) / (b - a); const c = 0.02 + 0.25 * u * u; lp += (rnd() - lp) * c; const s = lp * g * u * 3; add(i, s, s * 0.9, s); }
}
{
  const [rl, rr] = reverb(send, 0.5, 1.1);
  for (let i = 0; i < N; i++) { L[i] += rl[i]; R[i] += rr[i]; }
  for (let i = 0; i < N; i++) { const t = i / SR; const g = Math.min(1, t / 0.08) * (t > DUR - 1.1 ? Math.max(0, 1 - (t - (DUR - 1.1)) / 1.05) : 1); L[i] = Math.tanh(L[i] * g * 1.4) / 1.4; R[i] = Math.tanh(R[i] * g * 1.4) / 1.4; }
  normalize(L, R, -3);
  writeWav('music.wav', L, R);
}

/* =========================== SFX =========================== */
function sfx(dur, fn, file, peak = -3, rev = 0) {
  const n = Math.round(dur * SR), l = new Float32Array(n), r = new Float32Array(n), s = new Float32Array(n);
  fn(n, l, r, s);
  if (rev) { const [a, b] = reverb(s, rev, 0.9); for (let i = 0; i < n; i++) { l[i] += a[i]; r[i] += b[i]; } }
  for (let i = 0; i < n; i++) { const fo = Math.min(1, (n - i) / (SR * 0.03)); l[i] *= fo; r[i] *= fo; }
  normalize(l, r, peak); writeWav(file, l, r);
}
// subtle digital click
sfx(0.09, (n, l, r) => {
  for (let i = 0; i < n; i++) { const t = i / SR; const v = (Math.sin(TAU * 3150 * t) * Math.exp(-t * 260) * 0.42 + Math.sin(TAU * 1180 * t + 2.2 * Math.exp(-t * 90)) * Math.exp(-t * 110) * 0.5 + Math.sin(TAU * 420 * t) * Math.exp(-t * 70) * 0.16) * Math.min(1, t / 0.0008); l[i] = v; r[i] = v; }
}, 'ui-click.wav', -6);
// smooth digital whoosh: band-passed noise sweep with stereo motion
sfx(0.8, (n, l, r, s) => {
  let b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n, f = 300 + 3800 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 2;
    const q = 0.35, w = TAU * f / SR, x = rnd();
    b1 += w * (x - b1 - q * b2); b2 += w * b1;               // state-variable band-pass
    const env = Math.sin(Math.PI * Math.pow(u, 0.75)) ** 2;
    const v = b1 * env * 0.6, pan = Math.sin(TAU * u * 0.5 - Math.PI / 2) * 0.6;
    l[i] = v * (1 - pan); r[i] = v * (1 + pan); s[i] = v * 0.4;
  }
}, 'whoosh.wav', -8, 0.3);
// confirmation chime: two FM bells
sfx(1.8, (n, l, r, s) => {
  for (const [note, at, g] of [[88, 0, 0.5], [95, 0.11, 0.42]]) {
    const f = midi(note), o = Math.round(at * SR);
    for (let i = 0; o + i < n; i++) { const t = i / SR; const v = Math.sin(TAU * f * t + 1.1 * Math.exp(-t * 6) * Math.sin(TAU * f * 3.5 * t)) * Math.exp(-t * 3.2) * g * Math.min(1, t / 0.002); l[o + i] += v; r[o + i] += v * 0.9; s[o + i] += v * 0.5; }
  }
}, 'chime.wav', -5, 0.45);
// closing sonic logo: rising C - G - E bell motif over a warm swell
sfx(2.0, (n, l, r, s) => {
  for (const [note, at, g] of [[72, 0, 0.42], [79, 0.16, 0.42], [88, 0.32, 0.5]]) {
    const f = midi(note), o = Math.round(at * SR);
    for (let i = 0; o + i < n; i++) { const t = i / SR; const v = Math.sin(TAU * f * t + 0.8 * Math.exp(-t * 4) * Math.sin(TAU * f * 2 * t)) * Math.exp(-t * 2.4) * g * Math.min(1, t / 0.003); l[o + i] += v * (note === 79 ? 0.8 : 1); r[o + i] += v * (note === 72 ? 0.8 : 1); s[o + i] += v * 0.6; }
  }
  for (const note of [48, 55, 64, 71]) {
    const f = midi(note);
    for (let i = 0; i < n; i++) { const t = i / SR; const env = Math.min(1, t / 0.4) * Math.exp(-Math.max(0, t - 0.5) * 2.2); const v = Math.sin(TAU * f * t) * env * 0.07; l[i] += v; r[i] += v; s[i] += v * 0.3; }
  }
}, 'sonic-logo.wav', -4, 0.5);
// KPI values rolling: soft counter ticks that slow down as the number settles (matches the 1.0 s ease)
sfx(1.1, (n, l, r) => {
  const K = 16;
  for (let k = 0; k < K; k++) {
    const u = k / K, at = (1 - Math.pow(1 - u, 1.8)) * 0.95, o = Math.round(at * SR), f = 2600 + ((k * 7) % 5) * 140, g = 0.36 * (1 - 0.45 * u), pan = ((k % 3) - 1) * 0.12;
    for (let i = 0; i < SR * 0.025 && o + i < n; i++) { const t = i / SR; const v = (Math.sin(TAU * f * t) * Math.exp(-t * 380) + rnd() * 0.25 * Math.exp(-t * 700)) * g; l[o + i] += v * (1 - pan); r[o + i] += v * (1 + pan); }
  }
}, 'roll.wav', -13);
// soft low thump + tiny click when a product lands in the cart
sfx(0.35, (n, l, r, s) => {
  for (let i = 0; i < n; i++) { const t = i / SR; const v = (Math.sin(TAU * (90 * t + 140 * (1 - Math.exp(-t * 40)) / 40)) * Math.exp(-t * 16) * 0.7 + Math.sin(TAU * 2100 * t) * Math.exp(-t * 300) * 0.25) * Math.min(1, t / 0.0015); l[i] = v; r[i] = v; s[i] = v * 0.3; }
}, 'drop.wav', -6, 0.15);
// "connected": two quick rising sine blips
sfx(0.5, (n, l, r, s) => {
  for (const [note, at] of [[84, 0], [91, 0.075]]) {
    const f = midi(note), o = Math.round(at * SR);
    for (let i = 0; o + i < n; i++) { const t = i / SR; const v = Math.sin(TAU * f * t) * Math.exp(-t * 14) * 0.45 * Math.min(1, t / 0.002); l[o + i] += v; r[o + i] += v; s[o + i] += v * 0.4; }
  }
}, 'connect.wav', -10, 0.25);
// typing: one soft key tick per character
const typing = (chars, dur, file) => sfx(dur + 0.1, (n, l, r) => {
  for (let k = 0; k < chars; k++) {
    const at = k * (dur / chars) + ((k * 7) % 5) * 0.002, o = Math.round(at * SR), f = 2400 + ((k * 13) % 7) * 120, g = 0.32 + ((k * 5) % 3) * 0.06, pan = ((k % 3) - 1) * 0.15;
    for (let i = 0; i < SR * 0.03 && o + i < n; i++) { const t = i / SR; const v = (Math.sin(TAU * f * t) * Math.exp(-t * 420) + rnd() * 0.35 * Math.exp(-t * 600)) * g; l[o + i] += v * (1 - pan); r[o + i] += v * (1 + pan); }
  }
}, file, -12);
typing(17, 1.3, 'typing-name.wav');    // "Great Lakes Cloud"
console.log('audio written to', OUT);
