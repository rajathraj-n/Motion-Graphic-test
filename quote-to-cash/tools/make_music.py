#!/usr/bin/env python3
"""v5 score (Envato Elements tracks, licensed by the user; see assets/music/envato/CREDITS.md) → assets/music/music.wav (48 kHz stereo, the film's length).
Two licensed tracks from the HeyGen music library (assets/music/v5/), cut to picture.
Cut points and hit points come from data/timeline.json (written by build.mjs).

THE OLD WAY (0 → logo)
  · chaos-tick.mp3 ("tense ticking clock, dark minimal suspense bed, building urgency"): the stretch
    that ends at its loudest point (25 s into the track) is used, so the ticking urgency climbs
    all the way into the logo
  · lightly aged (band-limited, faint crackle) so it reads as "the old way"
  · a low thud as each tool lands (spreadsheet, portal, mail)
  · silence 0.3 s before the logo
THE TURN (logo): a riser into that silence, then a deep impact on the logo
ONE PLATFORM (logo → end)
  · platform-150.mp3 ("modern professional corporate background, upbeat but serious, technology
    focused", 109 BPM, 150 s): one continuous track, no loops or joins
  · held under a low-pass while the logo is on screen, opening fully as the platform window appears
  · ducked 11 dB under the voice, released between lines
  · rings out under the end line and fades by the last frame
usage: python3 tools/make_music.py"""
import json, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt

SR = 48000
TL = json.load(open('data/timeline.json'))
DUR, L, HIT = TL['duration'], TL['logo'], TL['hits']
n = int(round(SR * DUR))
t = np.arange(n) / SR
rng = np.random.default_rng(5)
CHAOS = 'assets/music/envato/chaos-blockbuster-suspense.wav'
PLATFORM = 'assets/music/envato/platform-upbeat-corporate-technology.wav'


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


out = np.zeros((n, 2))
END_A = L - 0.3  # silence from here until the impact

# ── one key, one tempo, one beat grid ────────────────────────────────────────
# Measured: chaos track ~119.76 BPM, centred on D; platform track 116.73 BPM, E minor.
# The chaos excerpt is time-stretched to 116.73 BPM and shifted up 2 semitones to E (rubberband),
# and placed so its beat grid runs straight on into the platform's.
BEAT = 60 / 116.73                       # one beat of the shared grid (s)
BAR = 4 * BEAT
CHAOS_BPM, CHAOS_HIT = 119.76, 60.166    # the chaos build's hit (on its beat grid)
STRETCH = 116.73 / CHAOS_BPM
PLAT_DROP = 19.482                       # the platform's main section (a downbeat)
PLAT_AT_LOGO = PLAT_DROP - 2 * BAR       # two bars of its intro play under the logo
import os
cache = 'assets/music/envato/.chaos-E-116.73.wav'
if not os.path.exists(cache):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', CHAOS, '-af',
                    f'rubberband=tempo={STRETCH:.6f}:pitch={2 ** (2 / 12):.6f}:transients=crisp', cache], check=True)

# ── THE OLD WAY (0 → logo) ───────────────────────────────────────────────────
BRK = L - BEAT / 2                       # an eighth-note break right before the downbeat
nA = int(BRK * SR)
ta = np.arange(nA) / SR
c = load(cache)
hit = CHAOS_HIT / STRETCH                # where the hit sits in the stretched file
i0 = int((hit - L) * SR)                 # the hit lands on the logo downbeat
a = c[i0:i0 + nA]
a = filt(a, 'band', [90, 6500])
a *= 10 ** ((-18 - rms_db(a[-int(4 * SR):])) / 20)
crk = np.zeros(nA)
p = rng.integers(0, nA, int(BRK * 9))
crk[p] = rng.normal(0, 0.1, len(p))
a += filt(np.stack([crk, crk], 1), 'band', [1200, 7000])
# over the last two bars the chaos thins out (a high-pass sweep) while the platform rises under it
hp = filt(a, 'high', 1400)
w = ramp(L - 2 * BAR, BRK - 0.05, ta)[:, None]
a = a * (1 - w) + hp * w * 1.15
thud = filt(load('assets/sfx/impact-bass-2.mp3'), 'low', 160)
thud = thud[: int(1.6 * SR)] * (1 - ramp(1.0, 1.6, np.arange(int(1.6 * SR)) / SR))[:, None]
for h, g in [(HIT['cell'], -26), (HIT['portal'], -21), (HIT['mail'], -21)]:
    place(a, thud, h - 0.02, 10 ** (g / 20))
a *= (ramp(0, 0.6, ta) * (1 - ramp(BRK - 0.04, BRK, ta)))[:, None]
place(out, a, 0)

# ── THE TURN: the platform's intro rises under the last two bars, a short break, then the downbeat ──
plat = load(PLATFORM)
pre_t0 = L - 2 * BAR
pre = plat[int((PLAT_AT_LOGO - 2 * BAR) * SR): int((PLAT_AT_LOGO - BEAT / 2) * SR)]
pre *= 10 ** ((-21.5 - rms_db(plat[int(20 * SR): int(80 * SR)])) / 20)
tp = np.arange(len(pre)) / SR + pre_t0
lo2 = filt(pre, 'low', 500)
pw = ramp(pre_t0, BRK, tp)[:, None]
pre = (lo2 * (1 - pw) + filt(pre, 'low', 2500) * pw) * (0.15 + 0.75 * ramp(pre_t0, BRK, tp) ** 1.5)[:, None]
pre *= (1 - ramp(BRK - 0.04, BRK, tp))[:, None]
place(out, pre, pre_t0)
r = load('assets/sfx/riser.mp3')[: int(3.5 * SR)]
r *= (1 - ramp(3.2, 3.5, np.arange(len(r)) / SR))[:, None]
place(out, r, BRK - 3.5, 10 ** (-19 / 20))
place(out, load('assets/sfx/impact-bass-1.mp3'), L - 0.01, 10 ** (-11 / 20))

# ── ONE PLATFORM (logo → end): two bars of intro opening up, then the drop ──
lenB = n - int(L * SR)
b = plat[int(PLAT_AT_LOGO * SR):][:lenB]
if len(b) < lenB:
    b = np.concatenate([b, np.zeros((lenB - len(b), 2))])
b *= 10 ** ((-21.5 - rms_db(plat[int(20 * SR): int(80 * SR)])) / 20)
tb = np.arange(lenB) / SR + L
DROP = L + 2 * BAR
lo = filt(b, 'low', 900)
op = ramp(L + BAR, DROP - 0.02, tb)[:, None]
b = lo * (1 - op) + b * op
b *= (0.8 + 0.2 * ramp(L, DROP, tb))[:, None]
place(out, b, L)
print('drop at', round(DROP, 3), 's (window at', HIT['window'], 's)')

# ── voice ducking, end, level ────────────────────────────────────────────────
duck = np.ones(n)
for v in TL['vo']:
    depth = 9 if v['id'].startswith('i') else 11
    s0, s1 = v['start'] - 0.2, v['start'] + v['dur'] + 0.12
    w = ramp(s0, s0 + 0.2) * (1 - ramp(s1, s1 + 0.45))
    duck = np.minimum(duck, 1 - w * (1 - 10 ** (-depth / 20)))
out *= duck[:, None]
out *= (1 - ramp(DUR - 1.2, DUR - 0.05))[:, None]  # the track's own ending lands on the end line
out *= 10 ** (-1.0 / 20)
pk = np.abs(out).max()
if pk > 0.93:
    out *= 0.93 / pk
wavfile.write('assets/music/music.wav', SR, (out * 32767).astype(np.int16))
print('music.wav', round(n / SR, 3), 's · logo', L, '· window', HIT['window'],
      '· peak', round(20 * np.log10(np.abs(out).max()), 1), 'dBFS')
