#!/usr/bin/env python3
"""Builds assets/music/music.wav (48 kHz stereo, the length of the film) from two cues made with
MusicGen (tools/gen_music.py) and reads the cut points from data/timeline.json (written by build.mjs).

  0 → logo   Cue A: tense, worried, old. Dusty piano and low strings, made older: band-limited,
             a little tape wobble, vinyl crackle, and a soft clock tick at 80 BPM.
  logo       The transition: Cue A drains away under a riser, a low impact lands on the logo,
             and Cue B blooms in (a filter opens over 1.6 s).
  logo → end Cue B: bright modern corporate bed, ducked about 8 dB under every voice line.
             It swells back up after the last line and fades out over the final 3.5 s.
usage: python3 tools/make_music.py"""
import json, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, resample_poly

SR = 48000
TL = json.load(open('data/timeline.json'))
DUR, L = TL['duration'], TL['logo']
n = int(round(SR * DUR))
t = np.arange(n) / SR
rng = np.random.default_rng(3)


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def ramp(a, b, tt=t):  # 0 before a, 1 after b, smooth in between
    r = np.clip((tt - a) / (b - a), 0, 1)
    return r * r * (3 - 2 * r)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def place(dst, src, at, gain=1.0):
    i = int(round(at * SR))
    j = min(len(dst), i + len(src))
    if j > i:
        dst[i:j] += src[: j - i] * gain


def bp(x, lo, hi):
    return sosfiltfilt(butter(4, [lo, hi], 'band', fs=SR, output='sos'), x, axis=0)


out = np.zeros((n, 2))

# ── Cue A: the chaos (0 → logo) ───────────────────────────────────────────────
a = load('assets/music/cueA_raw.wav')
need = int((L + 0.6) * SR)
while len(a) < need:  # never needed for a ~12 s opening, but keep it safe
    a = np.concatenate([a, a])
a = a[:need]
ta = np.arange(len(a)) / SR
# old: narrow band, slight tape wobble (time-varying delay), mono-ish
wob = 0.0016 * np.sin(2 * np.pi * 0.55 * ta) + 0.0007 * np.sin(2 * np.pi * 3.1 * ta)
idx = np.clip(np.arange(len(a)) - wob * SR, 0, len(a) - 1)
a = np.stack([np.interp(idx, np.arange(len(a)), a[:, c]) for c in range(2)], 1)
a = bp(a, 140, 4200)
mid = a.mean(1, keepdims=True)
a = mid * 0.75 + a * 0.25
a *= 10 ** ((-23 - rms_db(a)) / 20)
# vinyl crackle + hiss
crk = np.zeros(len(a))
pops = rng.integers(0, len(a), int(len(a) / SR * 14))
crk[pops] = rng.normal(0, 0.18, len(pops))
crk = bp(np.stack([crk, crk], 1), 900, 7000) + bp(rng.normal(0, 0.003, (len(a), 2)), 2000, 9000)
a += crk
# the clock: a soft woody tick every 0.75 s (80 BPM), alternating tick / tock
tick_len = int(0.03 * SR)
tk = np.arange(tick_len) / SR
for k, tt in enumerate(np.arange(0.4, L - 0.6, 0.75)):
    f = 2600 if k % 2 == 0 else 2100
    s = np.sin(2 * np.pi * f * tk) * np.exp(-tk * 260) * 0.05
    place(a, np.stack([s, s], 1), tt)
env_a = ramp(0, 0.4, ta) * (1 - ramp(L - 1.4, L + 0.05, ta))  # drains away into the riser
a *= env_a[:, None]
place(out, a, 0)

# ── the transition ───────────────────────────────────────────────────────────
r = load('assets/sfx/riser.mp3')[: int(4.4 * SR)]
r *= (1 - ramp(4.0, 4.4, np.arange(len(r)) / SR))[:, None]
place(out, r, L - 3.35, 10 ** (-12 / 20))  # the riser peaks just before the logo
imp = load('assets/sfx/impact-bass-1.mp3')
place(out, imp, L - 0.02, 10 ** (-9 / 20))

# ── Cue B: one platform (logo → end) ─────────────────────────────────────────
# sections cueB_0..3, each made level-matched and joined with 2.5 s equal-power crossfades
import glob
secs = []
for f in sorted(glob.glob('assets/music/cueB_[0-9].wav')):
    x = load(f)
    x = x[: len(x) - int(0.3 * SR)]  # MusicGen endings can tail off; trim a little
    secs.append(x * 10 ** ((-19 - rms_db(x)) / 20))
xf = int(2.5 * SR)
w = np.sin(np.linspace(0, np.pi / 2, xf))[:, None]
b = secs[0]
for x in secs[1:]:
    b = np.concatenate([b[:-xf], b[-xf:] * np.cos(np.linspace(0, np.pi / 2, xf))[:, None] + x[:xf] * w, x[xf:]])
lenB = n - int(L * SR)
if len(b) < lenB:  # crossfade-loop the tail if MusicGen came up short
    xf = int(2.0 * SR)
    while len(b) < lenB:
        seg = b[int(len(b) * 0.25):]
        w = np.linspace(0, 1, xf)[:, None]
        b = np.concatenate([b[:-xf], b[-xf:] * (1 - w) + seg[:xf] * w, seg[xf:]])
b = b[:lenB]
tb = np.arange(lenB) / SR
b = sosfiltfilt(butter(2, 70, 'high', fs=SR, output='sos'), b, axis=0)
b *= 10 ** ((-19 - rms_db(b)) / 20)
# bloom: a low-passed copy crossfades to the full bed over 1.6 s
lo = sosfiltfilt(butter(4, 700, 'low', fs=SR, output='sos'), b, axis=0)
op = ramp(0.15, 1.75, tb)[:, None]
b = lo * (1 - op) + b * op
b *= ramp(0, 0.12, tb)[:, None]
place(out, b, L)

# ── duck under the voice; swell at the end; fade ─────────────────────────────
duck = np.ones(n)
for v in TL['vo']:
    if v['id'].startswith('i'):
        depth = 4  # the opening cue is already quiet
    else:
        depth = 8
    s0, s1 = v['start'] - 0.2, v['start'] + v['dur'] + 0.15
    w = ramp(s0, s0 + 0.2) * (1 - ramp(s1, s1 + 0.45))
    duck = np.minimum(duck, 1 - w * (1 - 10 ** (-depth / 20)))
out *= duck[:, None]
out *= (1 - ramp(DUR - 3.6, DUR - 0.05))[:, None]
out *= 10 ** (-1.5 / 20)
peak = np.abs(out).max()
if peak > 0.95:
    out *= 0.95 / peak
wavfile.write('assets/music/music.wav', SR, (out * 32767).astype(np.int16))
print('music.wav', round(n / SR, 3), 's, logo at', L, 's, peak', round(20 * np.log10(np.abs(out).max()), 1), 'dBFS')
