#!/usr/bin/env python3
"""v4 score → assets/music/music.wav (48 kHz stereo, the film's length).
Cut points and hit points come from data/timeline.json (written by build.mjs).

THE OLD WAY (0 → logo), problem-section scoring as in SaaS launch films:
  · Cue A (MusicGen): slow dissonant piano and low cello, made old (band-limited, wobble, crackle)
  · a low drone that slowly swells: the tension builds as more tools pile up
  · a clock whose tick speeds up from 70 to 140 BPM: time is being lost
  · a low thud as each tool lands (spreadsheet, portal, mail)
  · suck-out: everything drops to silence 0.3 s before the logo
THE TURN (logo): a riser into that silence, then a deep impact on the logo
ONE PLATFORM (logo → end):
  · Cue B (MusicGen sections, crossfaded): modern product-launch bed, 118 BPM
  · held under a low-pass while the logo is on screen, opening fully as the platform window appears
  · ducked about 11 dB under the voice (9 dB in the opening), released between lines
  · rings out under the end line and fades by the last frame
usage: python3 tools/make_music.py [A-candidate]  (default A2: darker, and it builds)"""
import glob, json, subprocess, sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt, sosfilt

SR = 48000
TL = json.load(open('data/timeline.json'))
DUR, L, HIT = TL['duration'], TL['logo'], TL['hits']
n = int(round(SR * DUR))
t = np.arange(n) / SR
rng = np.random.default_rng(4)
ACAND = sys.argv[1] if len(sys.argv) > 1 else 'A2'


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def ramp(a, b, tt=t):
    r = np.clip((tt - a) / (b - a), 0, 1)
    return r * r * (3 - 2 * r)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def place(dst, src, at, gain=1.0):
    i = int(round(at * SR))
    j = min(len(dst), i + len(src))
    if j > i:
        dst[i:j] += src[: j - i] * gain


def filt(x, kind, f, order=4):
    return sosfiltfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)


def st(m):
    return np.stack([m, m], 1)


out = np.zeros((n, 2))
END_A = L - 0.3  # suck-out: silence from here until the impact

# ── THE OLD WAY ──────────────────────────────────────────────────────────────
nA = int(END_A * SR)
ta = np.arange(nA) / SR
a = load(f'assets/music/v4/{ACAND}.wav')
while len(a) < nA:
    a = np.concatenate([a, a])
a = a[:nA]
wob = 0.0018 * np.sin(2 * np.pi * 0.5 * ta) + 0.0006 * np.sin(2 * np.pi * 2.9 * ta)
idx = np.clip(np.arange(nA) - wob * SR, 0, nA - 1)
a = np.stack([np.interp(idx, np.arange(nA), a[:, c]) for c in range(2)], 1)
a = filt(a, 'band', [120, 4000])
a = a.mean(1, keepdims=True) * 0.7 + a * 0.3
a *= 10 ** ((-22.5 - rms_db(a)) / 20)
crk = np.zeros(nA)
p = rng.integers(0, nA, int(END_A * 16))
crk[p] = rng.normal(0, 0.16, len(p))
a += filt(st(crk), 'band', [900, 7000]) + filt(rng.normal(0, 0.0025, (nA, 2)), 'band', [2000, 9000])
# drone: D2 + slightly sharp A2 + D1 sub, swelling as the tools pile up
dr = (np.sin(2 * np.pi * 73.42 * ta) * 0.5 + np.sin(2 * np.pi * 110.4 * ta + 1) * 0.28
      + np.sin(2 * np.pi * 36.71 * ta) * 0.45 + np.sin(2 * np.pi * 77.8 * ta) * 0.12)  # the E♭ rub is the unease
dr *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.22 * ta) ** 2
a += st(dr) * (0.012 + 0.036 * ramp(1.0, END_A, ta) ** 1.6)[:, None]
# clock: 70 → 140 BPM
tk_t, tt_ = [], 0.35
while tt_ < END_A - 0.1:
    tk_t.append(tt_)
    bpm = 70 + 70 * (tt_ / END_A) ** 1.8
    tt_ += 60 / bpm
tl_ = np.arange(int(0.035 * SR)) / SR
for k, x in enumerate(tk_t):
    s = np.sin(2 * np.pi * (2500 if k % 2 == 0 else 1950) * tl_) * np.exp(-tl_ * 240) * (0.045 + 0.03 * x / END_A)
    place(a, st(s), x)
# a low thud as each tool lands
thud = filt(load('assets/sfx/impact-bass-2.mp3'), 'low', 160)
thud = thud[: int(1.6 * SR)] * (1 - ramp(1.0, 1.6, np.arange(int(1.6 * SR)) / SR))[:, None]
for h, g in [(HIT['cell'], -24), (HIT['portal'], -20), (HIT['mail'], -21)]:
    place(a, thud, h - 0.02, 10 ** (g / 20))
a *= (ramp(0, 0.5, ta) * (1 - ramp(END_A - 0.12, END_A, ta)))[:, None]
place(out, a, 0)

# ── THE TURN ─────────────────────────────────────────────────────────────────
r = load('assets/sfx/riser.mp3')[: int(3.5 * SR)]
r *= (1 - ramp(3.2, 3.5, np.arange(len(r)) / SR))[:, None]
place(out, r, END_A - 3.5, 10 ** (-16 / 20))  # peaks, then the suck-out
place(out, load('assets/sfx/impact-bass-1.mp3'), L - 0.02, 10 ** (-10 / 20))

# ── ONE PLATFORM ─────────────────────────────────────────────────────────────
def beat_grid(x):
    """Beat period and phase (s) from the onset envelope: joins land on the beat."""
    m = x.mean(1)
    hop = SR // 100
    env = np.sqrt(np.convolve(m ** 2, np.ones(hop * 2) / (hop * 2), 'same')[::hop])
    on = np.maximum(np.diff(env), 0)
    on -= on.mean()
    ac = np.correlate(on, on, 'full')[len(on) - 1:]
    lags = np.arange(len(ac)) / 100
    k = (lags > 0.4) & (lags < 0.8)
    P = lags[k][np.argmax(ac[k])]
    pk = int(round(P * 100))
    score = [on[o::pk].sum() for o in range(pk)]
    return P, np.argmax(score) / 100


secs = []
for f in sorted(glob.glob('assets/music/v4/B[0-9].wav')):
    x = load(f)
    P, ph = beat_grid(x)
    x = x[int(ph * SR):]  # each section starts on a beat
    nb = int((len(x) / SR - 0.5) / P)  # whole beats only
    x = x[: int(nb * P * SR)]
    secs.append((x * 10 ** ((-19 - rms_db(x)) / 20), P))
    print(f, 'beat', round(P, 3), 's (', round(60 / P, 1), 'BPM ), phase', ph)
order = list(range(len(secs))) + [1]  # the second section returns as the closing section


def join(b, x, P):
    xf = int(4 * P * SR)  # a one-bar crossfade, on the beat
    ci = np.linspace(0, np.pi / 2, xf)[:, None]
    return np.concatenate([b[:-xf], b[-xf:] * np.cos(ci) + x[:xf] * np.sin(ci), x[xf:]])


b = secs[order[0]][0]
for k in order[1:]:
    b = join(b, *secs[k])
lenB = n - int(L * SR)
while len(b) < lenB:
    b = join(b, *secs[2])
b = filt(b[:lenB], 'high', 60, 2)
tb = np.arange(lenB) / SR + L
# low-passed while the logo holds; opens over 1.2 s as the window appears
lo = filt(b, 'low', 600)
op = (0.15 + 0.85 * ramp(HIT['window'] - 0.6, HIT['window'] + 0.6, tb))[:, None]
b = lo * (1 - op) + b * op
b *= (0.55 + 0.45 * ramp(HIT['window'] - 0.6, HIT['window'] + 0.6, tb))[:, None]
b *= ramp(L, L + 0.08, tb)[:, None]
place(out, b, L)

# ── voice ducking, end, level ────────────────────────────────────────────────
duck = np.ones(n)
for v in TL['vo']:
    depth = 9 if v['id'].startswith('i') else 11
    s0, s1 = v['start'] - 0.2, v['start'] + v['dur'] + 0.12
    w = ramp(s0, s0 + 0.2) * (1 - ramp(s1, s1 + 0.45))
    duck = np.minimum(duck, 1 - w * (1 - 10 ** (-depth / 20)))
out *= duck[:, None]
out *= (1 - ramp(HIT['endline'] + 0.8, DUR - 0.05))[:, None]
out *= 10 ** (-1.0 / 20)
pk = np.abs(out).max()
if pk > 0.93:
    out *= 0.93 / pk
wavfile.write('assets/music/music.wav', SR, (out * 32767).astype(np.int16))
print('music.wav', round(n / SR, 3), 's · logo', L, '· window', HIT['window'], '· A =', ACAND,
      '· peak', round(20 * np.log10(np.abs(out).max()), 1), 'dBFS')
