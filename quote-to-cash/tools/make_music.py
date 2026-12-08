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
CHAOS, CHAOS_PEAK = 'assets/music/envato/chaos-blockbuster-suspense.wav', 59.86  # its build hits at 60.16 s: lands on the logo
PLATFORM, PLATFORM_DROP = 'assets/music/envato/platform-upbeat-corporate-technology.wav', 19.48  # main section starts here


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

# ── THE OLD WAY ──────────────────────────────────────────────────────────────
nA = int(END_A * SR)
ta = np.arange(nA) / SR
c = load(CHAOS)
i0 = int((CHAOS_PEAK - END_A) * SR)
a = c[i0:i0 + nA]
a = filt(a, 'band', [90, 6500])
a *= 10 ** ((-18 - rms_db(a[-int(4 * SR):])) / 20)  # its loudest last 4 s sit at -20 dBFS
crk = np.zeros(nA)
p = rng.integers(0, nA, int(END_A * 9))
crk[p] = rng.normal(0, 0.1, len(p))
a += filt(np.stack([crk, crk], 1), 'band', [1200, 7000])
thud = filt(load('assets/sfx/impact-bass-2.mp3'), 'low', 160)
thud = thud[: int(1.6 * SR)] * (1 - ramp(1.0, 1.6, np.arange(int(1.6 * SR)) / SR))[:, None]
for h, g in [(HIT['cell'], -26), (HIT['portal'], -21), (HIT['mail'], -21)]:
    place(a, thud, h - 0.02, 10 ** (g / 20))
a *= (ramp(0, 0.6, ta) * (1 - ramp(END_A - 0.1, END_A, ta)))[:, None]
place(out, a, 0)

# ── THE TURN ─────────────────────────────────────────────────────────────────
r = load('assets/sfx/riser.mp3')[: int(3.5 * SR)]
r *= (1 - ramp(3.2, 3.5, np.arange(len(r)) / SR))[:, None]
place(out, r, END_A - 3.5, 10 ** (-17 / 20))
place(out, load('assets/sfx/impact-bass-1.mp3'), L - 0.02, 10 ** (-10 / 20))

# ── ONE PLATFORM ─────────────────────────────────────────────────────────────
lenB = n - int(L * SR)
PLATFORM_IN = PLATFORM_DROP - (HIT['window'] - L)  # the main section kicks in with the product window
b = load(PLATFORM)[int(PLATFORM_IN * SR):][:lenB]
if len(b) < lenB:
    b = np.concatenate([b, np.zeros((lenB - len(b), 2))])
b *= 10 ** ((-21.5 - rms_db(b[: int(60 * SR)])) / 20)
tb = np.arange(lenB) / SR + L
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
out *= (1 - ramp(DUR - 1.2, DUR - 0.05))[:, None]  # the track's own ending lands on the end line
out *= 10 ** (-1.0 / 20)
pk = np.abs(out).max()
if pk > 0.93:
    out *= 0.93 / pk
wavfile.write('assets/music/music.wav', SR, (out * 32767).astype(np.int16))
print('music.wav', round(n / SR, 3), 's · logo', L, '· window', HIT['window'],
      '· peak', round(20 * np.log10(np.abs(out).max()), 1), 'dBFS')
