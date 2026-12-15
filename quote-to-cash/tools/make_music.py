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

# ── level reference: the platform bed's main section sits at -21.5 dBFS RMS ──
plat = load(PLATFORM)
PLAT_GAIN = 10 ** ((-21.5 - rms_db(plat[int(20 * SR): int(80 * SR)])) / 20)
X0, X1 = L - 2 * BAR, L                  # the two-bar crossfade, ending on the logo downbeat
DROP = L + 2 * BAR                       # the platform's main section, as the window rises
intro_rms = rms_db(plat[int((PLAT_AT_LOGO - 2 * BAR) * SR): int(PLAT_DROP * SR)] * PLAT_GAIN)

# ── THE OLD WAY (0 → logo): the chaos build, on the shared grid and in E ─────
nA = int((X1 + BEAT) * SR)               # its tail runs one beat past the downbeat
ta = np.arange(nA) / SR
c = load(cache)
hit = CHAOS_HIT / STRETCH
i0 = int((hit - L) * SR)
a = c[i0:i0 + nA]
a = filt(a, 'band', [90, 6500])
crk = np.zeros(nA)
p = rng.integers(0, nA, int(X1 * 9))
crk[p] = rng.normal(0, 0.1, len(p))
a += filt(np.stack([crk, crk], 1), 'band', [1200, 7000]) * 0.5
# level-matched: its last bars before the crossfade sit at the platform intro's level (+1 dB)
a *= 10 ** ((intro_rms + 1 - rms_db(a[int((X0 - 2 * BAR) * SR): int(X0 * SR)])) / 20)
# the chaos thins (a gentle high-pass sweep) and fades out across the two bars: equal power
hp = filt(a, 'high', 900, 2)
w = ramp(X0, X1, ta)[:, None]
a = a * (1 - w) + hp * w
a *= np.cos(np.clip((ta - X0) / (X1 + BEAT - X0), 0, 1) * np.pi / 2)[:, None]
thud = filt(load('assets/sfx/impact-bass-2.mp3'), 'low', 160)
thud = thud[: int(1.6 * SR)] * (1 - ramp(1.0, 1.6, np.arange(int(1.6 * SR)) / SR))[:, None]
for h, g in [(HIT['cell'], -28), (HIT['portal'], -24), (HIT['mail'], -24)]:
    place(a, thud, h - 0.02, 10 ** (g / 20))
# the brand opener plays over silence and its sonic logo; the old way fades in as the frame opens
OPEN = TL.get('open', 0)
a *= ramp(max(0, OPEN - 1.7), OPEN + 0.4, ta)[:, None]
place(out, a, 0)

# ── ONE PLATFORM: one continuous take from two bars before the logo to the end ──
start = X0
b = plat[int((PLAT_AT_LOGO - 2 * BAR) * SR):][: n - int(start * SR)] * PLAT_GAIN
if len(b) < n - int(start * SR):
    b = np.concatenate([b, np.zeros((n - int(start * SR) - len(b), 2))])
tb = np.arange(len(b)) / SR + start
# the filter opens over four bars, crossfade → drop: dark under the chaos, full as the window lands
l1, l2 = filt(b, 'low', 450), filt(b, 'low', 1800)
u = ramp(X0, DROP, tb)
w1 = np.clip(1 - 2 * u, 0, 1); w3 = np.clip(2 * u - 1, 0, 1); w2 = 1 - w1 - w3
b = l1 * w1[:, None] + l2 * w2[:, None] + b * w3[:, None]
# equal-power fade in across the crossfade; the intro is lifted so the drop is a lift, not a jump
b *= np.sin(np.clip((tb - X0) / (X1 - X0), 0, 1) * np.pi / 2)[:, None]
b *= (10 ** (2.5 / 20) * (1 - ramp(DROP - BAR / 2, DROP + BAR / 2, tb)) + ramp(DROP - BAR / 2, DROP + BAR / 2, tb))[:, None]
# the track has its own half-second break before the main section: fill it so there is no gap
env = np.sqrt(np.convolve(b.mean(1) ** 2, np.ones(int(0.2 * SR)) / int(0.2 * SR), 'same')) + 1e-6
ref = np.median(env[(tb > DROP - 2 * BAR) & (tb < DROP - BAR)])
g = np.clip(ref / env, 1, 10 ** (9 / 20))
g = np.convolve(g, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
zone = ramp(DROP - BAR, DROP - BAR + 0.2, tb) * (1 - ramp(DROP + 0.05, DROP + 0.3, tb))
b *= (1 + (g - 1) * zone)[:, None]
place(out, b, start)
sw = filt(load('assets/sfx/riser.mp3')[int(1.4 * SR): int(3.3 * SR)], 'band', [300, 5000])
sw *= (ramp(0, 0.6, np.arange(len(sw)) / SR) * (1 - ramp(len(sw) / SR - 0.15, len(sw) / SR, np.arange(len(sw)) / SR)))[:, None]
place(out, sw, DROP - len(sw) / SR, 10 ** (-29 / 20))  # a soft swell into the drop

# ── accents: a subtle riser into the downbeat, a soft low boom on it ────────
r = load('assets/sfx/riser.mp3')[: int(3.5 * SR)]
r *= (1 - ramp(3.1, 3.5, np.arange(len(r)) / SR))[:, None]
place(out, filt(r, 'low', 6000), X1 - 3.3, 10 ** (-27 / 20))
boom = filt(load('assets/sfx/impact-bass-1.mp3'), 'low', 220)
place(out, boom, X1 - 0.01, 10 ** (-21 / 20))
print('crossfade', round(X0, 2), '→', round(X1, 2), 's · drop', round(DROP, 2), 's · window', HIT['window'], 's')

# ── voice ducking, end, level ────────────────────────────────────────────────
duck = np.ones(n)
for v in TL['vo']:
    depth = 8 if v['id'].startswith('i') else 10
    s0, s1 = v['start'] - 0.35, v['start'] + v['dur'] + 0.1
    w = ramp(s0, s0 + 0.35) * (1 - ramp(s1, s1 + 0.7))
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
