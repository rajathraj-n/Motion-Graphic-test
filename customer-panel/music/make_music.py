"""Original background music for the Racknap Easy demo (98.2 s, 112 BPM).

Everything is synthesised here, so the track is free of third-party licences.
Timeline (seconds) matches racknap-demo-notext-logo-720p.mp4:
  0.0 - 3.4   logo animation: pad fades in quietly under the logo sound
  4.4 - 13.0  intro: pad + arpeggio build, riser, hit at 13.0 (dashboard reveal)
 13.0 - 81.6  32-bar groove: kick, hats, bass, arpeggio, pad (+clap, 16th hats later)
 81.6 - 88.1  breakdown + riser, impact at 88.1 (end logo)
 88.1 - 98.2  final chord tail under the logo sound, fade out

Other videos: set the timing with environment variables (defaults are D2):
  DUR, BPM, T0 (first downbeat), END (final hit), GROOVE_BARS, INTRO_BARS, END_BARS, LAYER (bar where claps join)

Usage: python3 make_music.py out.wav
"""
import os
import sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
env_f = lambda k, d: float(os.environ.get(k, d))
DUR = env_f("DUR", 98.2)
BPM = env_f("BPM", 112)
BEAT = 60 / BPM
BAR = 4 * BEAT
T0 = env_f("T0", 13.0)
END = env_f("END", 88.1)                      # first downbeat of the groove
N = int(DUR * SR)
rng = np.random.default_rng(7)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'low', fs=SR, output='sos'), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)


def saw(f, t, ph=0.0):
    return 2 * ((t * f + ph) % 1.0) - 1


def place(buf, sig, start):
    i = int(round(start * SR))
    if i >= len(buf):
        return
    if i < 0:
        sig, i = sig[-i:], 0
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += sig[:n]


def stereo(n):
    return np.zeros((n, 2))


# chord progression vi-IV-I-V in C (Am F C G)
CHORDS = [
    dict(bass=45, pad=[57, 60, 64], arp=[69, 72, 76, 81]),
    dict(bass=41, pad=[57, 60, 65], arp=[65, 69, 72, 77]),
    dict(bass=48, pad=[55, 60, 64], arp=[67, 72, 76, 79]),
    dict(bass=43, pad=[55, 59, 62], arp=[67, 71, 74, 79]),
]


def chord_at(bar_index):
    return CHORDS[bar_index % 4]


def bar_start(k):
    return T0 + k * BAR


# ---------------------------------------------------------------- instruments
def pad_note(m, dur, amp):
    n = int((dur + 1.2) * SR)
    t = np.arange(n) / SR
    out = stereo(n)
    for ch, cents in ((0, (-9, 0, 6)), (1, (-5, 2, 10))):
        v = sum(saw(mtof(m) * 2 ** (c / 1200), t, rng.random()) for c in cents) / 3
        out[:, ch] = v
    env = np.minimum(1, t / 0.45) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.35))
    out *= (env * amp)[:, None]
    for ch in range(2):
        out[:, ch] = lp(out[:, ch], 1700)
    return out


def pluck(m, amp, dec=0.11):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    v = 0.6 * saw(f, t) + 0.4 * np.sign(np.sin(2 * np.pi * f * t))
    v = lp(v * np.exp(-t / dec), 3200) * amp
    return v


def bass_note(m, dur, amp):
    n = int((dur + 0.05) * SR)
    t = np.arange(n) / SR
    f = mtof(m)
    v = np.sin(2 * np.pi * f * t) + 0.35 * lp(saw(f, t), 500)
    env = np.minimum(1, t / 0.005) * np.exp(-t / 0.28) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.02))
    return v * env * amp


def kick(amp=1.0):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    v = np.sin(ph) * np.exp(-t / 0.19)
    v[:int(0.003 * SR)] += 0.4 * rng.standard_normal(int(0.003 * SR))
    return v * amp


def hat(amp, dec=0.028):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7500) * np.exp(-t / dec) * amp


def clap(amp):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    env = np.zeros(n)
    for o in (0, 0.011, 0.022):
        env += (t >= o) * np.exp(-np.maximum(t - o, 0) / (0.012 if o < 0.02 else 0.13))
    return bp(rng.standard_normal(n), 900, 3200) * env * amp


def riser(dur, amp):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    steps = 40
    for k in range(steps):
        a, b = k * n // steps, (k + 1) * n // steps
        fc = 400 * (12000 / 400) ** (k / steps)
        out[a:b] = hp(noise, fc)[a:b]
    sweep = np.sin(2 * np.pi * np.cumsum(220 * (6 ** (t / dur))) / SR) * 0.25
    ramp = (t / dur) ** 2.2
    return (out * 0.6 + sweep) * ramp * amp


def impact(amp):
    n = int(2.5 * SR)
    t = np.arange(n) / SR
    f = 32 + 70 * np.exp(-t / 0.08)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9)
    crash = hp(rng.standard_normal(n), 3000) * np.exp(-t / 0.6) * 0.35
    return (boom + crash) * amp


def reverb_ir(seconds=2.4):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t / (seconds / 5))[:, None]
    ir[:, 0] = lp(ir[:, 0], 6000)
    ir[:, 1] = lp(ir[:, 1], 6000)
    return ir / np.sqrt((ir ** 2).sum(axis=0))


# ---------------------------------------------------------------- arrangement
pad = stereo(N)
arp = stereo(N)
bass = np.zeros(N)
drums = stereo(N)
fx = stereo(N)
clap_bus = stereo(N)
kicks = []

GROOVE_BARS = int(env_f("GROOVE_BARS", 32))
LAYER = int(env_f("LAYER", 8))
INTRO_BARS = int(env_f("INTRO_BARS", 4))               # 4.43 s -> 13.0 s
END_BARS = int(env_f("END_BARS", 3))                 # breakdown 81.57 s -> 88.0 s

# pad: from the logo all the way to the end (first chord starts early, quiet)
first = bar_start(-INTRO_BARS)
for m in CHORDS[0]['pad']:
    seg = pad_note(m, first + BAR - 1.6, 0.10)
    place(pad[:, 0], seg[:, 0], 1.6); place(pad[:, 1], seg[:, 1], 1.6)
for k in range(-INTRO_BARS + 1, GROOVE_BARS + END_BARS):
    c = chord_at(k)
    for m in c['pad']:
        seg = pad_note(m, BAR, 0.12)
        place(pad[:, 0], seg[:, 0], bar_start(k)); place(pad[:, 1], seg[:, 1], bar_start(k))
# final chord (C major add9) held under the logo
for m in (48, 55, 60, 64, 67, 74):
    seg = pad_note(m, 6.5, 0.11)
    place(pad[:, 0], seg[:, 0], END); place(pad[:, 1], seg[:, 1], END)

# arpeggio: 16ths, from the 3rd intro bar through the breakdown
pattern = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 3, 1, 2]
for k in range(-2, GROOVE_BARS + END_BARS):
    c = chord_at(k)
    for s in range(16):
        t = bar_start(k) + s * BEAT / 4
        if t >= END - 0.1:
            break
        accent = 1.0 if s % 4 == 0 else 0.7
        build = 0.55 if k < 0 else (0.8 if k < LAYER else 1.0)
        v = pluck(c['arp'][pattern[s]], 0.085 * accent * build)
        pan = 0.35 if s % 2 else -0.35
        place(arp[:, 0], v * (1 - pan) / 1.35, t)
        place(arp[:, 1], v * (1 + pan) / 1.35, t)

# groove
for k in range(GROOVE_BARS):
    c = chord_at(k)
    b0 = bar_start(k)
    lastbars = k >= GROOVE_BARS - 1
    for beat in range(4):
        t = b0 + beat * BEAT
        if not (lastbars and beat == 3):
            kicks.append(t)
            place(drums[:, 0], kick(0.9), t); place(drums[:, 1], kick(0.9), t)
        # off-beat open-ish hat
        h = hat(0.16, 0.05)
        place(drums[:, 0], h * 0.8, t + BEAT / 2); place(drums[:, 1], h, t + BEAT / 2)
        if k >= LAYER:
            for s in (1, 3):
                h2 = hat(0.06)
                place(drums[:, 0], h2, t + s * BEAT / 4); place(drums[:, 1], h2 * 0.7, t + s * BEAT / 4)
        if k >= LAYER and beat in (1, 3):
            cl = clap(0.32)
            place(clap_bus[:, 0], cl, t); place(clap_bus[:, 1], cl, t)
    # bass: 8ths with octave hop on the last two
    for e in range(8):
        m = c['bass'] + (12 if e in (3, 7) else 0)
        place(bass, bass_note(m, BEAT / 2 * 0.9, 0.42), b0 + e * BEAT / 2)

# intro hats on the last intro bar to lead into the drop
for s in range(8):
    place(drums[:, 1], hat(0.05 + 0.012 * s), bar_start(-1) + s * BEAT / 2)

# fx: risers and impacts
r = riser(2 * BAR, 0.22)
place(fx[:, 0], r, T0 - 2 * BAR); place(fx[:, 1], r, T0 - 2 * BAR)
im = impact(0.55)
place(fx[:, 0], im, T0); place(fx[:, 1], im, T0)
r2 = riser(2 * BAR, 0.24)
place(fx[:, 0], r2, END - 2 * BAR); place(fx[:, 1], r2, END - 2 * BAR)
im2 = impact(0.5)
place(fx[:, 0], im2, END); place(fx[:, 1], im2, END)
# soft mid-song lifts every 8 bars
for k in range(LAYER, GROOVE_BARS, LAYER):
    rr = riser(BAR, 0.08)
    place(fx[:, 0], rr, bar_start(k) - BAR); place(fx[:, 1], rr, bar_start(k) - BAR)

# ---------------------------------------------------------------- mix
t = np.arange(N) / SR
duck = np.ones(N)
for kt in kicks:
    i = int(kt * SR)
    n = int(0.3 * SR)
    seg = 1 - 0.55 * np.exp(-np.arange(n) / SR / 0.09)
    duck[i:i + n] = np.minimum(duck[i:i + n], seg[:max(0, min(n, N - i))])

ir = reverb_ir()
def verb(x, wet):
    y = np.stack([fftconvolve(x[:, ch], ir[:, ch])[:N] for ch in range(2)], axis=1)
    return x + wet * y

# simple ping-pong delay on the arp (3/16)
d = int(0.75 * BEAT * SR)
arp_d = arp.copy()
for rep in range(1, 4):
    g = 0.38 ** rep
    src = arp[:-d * rep] * g
    if rep % 2:
        arp_d[d * rep:, 0] += src[:, 1]; arp_d[d * rep:, 1] += src[:, 0]
    else:
        arp_d[d * rep:] += src

mix = (verb(pad, 0.35) * duck[:, None]
       + verb(arp_d, 0.25) * (0.5 + 0.5 * duck)[:, None]
       + (bass * duck)[:, None] * np.array([1, 1])
       + drums
       + verb(clap_bus, 0.3)
       + verb(fx, 0.4))

# overall envelope: quiet under the opening logo, fade at the very end
env = np.ones(N)
env *= np.clip((t - 1.4) / 3.0, 0, 1) * 0.65 + np.clip((t - 4.4) / 2.0, 0, 1) * 0.35
env *= np.where(t > DUR - 3.7, np.clip((DUR - t) / (3.7), 0, 1), 1)
mix *= env[:, None]

mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix /= np.abs(mix).max() / 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'music.wav', SR, (mix * 32767).astype(np.int16))
print('ok', DUR, 's')
