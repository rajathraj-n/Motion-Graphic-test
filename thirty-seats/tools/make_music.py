"""Procedural score for "Thirty Seats" (RackNap Easy, 105 s).

Cue A  00:00-00:12   84 BPM analogue office tension on a D pedal, one new layer per cut,
                     hard cut at 12.000 s.
Sweep  00:12.20-12.30 quiet 3-frame sweep under the orange wipe (after 6 frames of silence).
Cue B  00:12.30-01:45 104 BPM warm electronic score in D major; first downbeat lands on
                     frame 369 (12.30 s). Light percussion from the quote->order handoff,
                     quieter bed under narration, strip to chord + bass under the tagline,
                     short sonic logo after the final word, silence at 105 s.

Writes stems and mixes to assets/music/ (48 kHz, 24-bit WAV):
  cueA_pulse, cueA_ticks, cueA_hum, cueA_tension, cueA_mix
  sweep
  cueB_pads, cueB_bass, cueB_perc, cueB_motif, cueB_logo, cueB_mix
  accent_two_note (reconciliation highlight accent, an effect clip)

Usage: python3 tools/make_music.py [--vo assets/voice/placement.json]
Deterministic: every random source is seeded.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "music")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(1105)

A4 = 440.0
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}


def hz(name):
    """'D3' -> frequency."""
    n, o = name[:-1], int(name[-1])
    midi = 12 * (o + 1) + NOTE[n]
    return A4 * 2 ** ((midi - 69) / 12)


def buf(seconds):
    return np.zeros((int(seconds * SR), 2))


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def env_adsr(n, a, d, s, r, sustain_len):
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    s_n = max(0, int(sustain_len * SR) - a_n - d_n)
    e = np.concatenate([
        np.linspace(0, 1, max(a_n, 1)),
        np.linspace(1, s, max(d_n, 1)),
        np.full(s_n, s),
        np.linspace(s, 0, max(r_n, 1)),
    ])
    if len(e) < n:
        e = np.pad(e, (0, n - len(e)))
    return e[:n]


def saw(f, t, harmonics=24):
    y = np.zeros_like(t)
    for k in range(1, harmonics + 1):
        if f * k > 9000:
            break
        y += np.sin(2 * np.pi * f * k * t) / k
    return y * (2 / np.pi)


def place(dst, src, at):
    i = int(round(at * SR))
    if i >= len(dst):
        return
    if src.ndim == 1:
        src = np.stack([src, src], 1)
    j = min(len(dst), i + len(src))
    dst[i:j] += src[: j - i]


def pan(mono, p):
    """p in [-1, 1]."""
    l, r = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
    return np.stack([mono * l, mono * r], 1)


def reverb(x, seconds=2.2, mix=0.25, seed=7, damp=5000):
    g = np.random.default_rng(seed)
    n = int(seconds * SR)
    decay = np.exp(-np.linspace(0, 7, n))
    ir = np.stack([g.standard_normal(n) * decay, g.standard_normal(n) * decay], 1)
    ir = lp(ir, damp)
    ir /= np.sqrt((ir ** 2).sum(0, keepdims=True))
    wet = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)
    return x * (1 - mix) + wet * mix


def norm_peak(x, peak_db=-1.0):
    m = np.abs(x).max() or 1.0
    return x * (10 ** (peak_db / 20) / m)


def db(v):
    return 10 ** (v / 20)


def write(name, x):
    sf.write(os.path.join(OUT, name + ".wav"), np.clip(x, -1, 1), SR, subtype="PCM_24")


# ─────────────────────────────────────────────────────────────── Cue A ─────
def cue_a():
    DUR = 12.0
    beat = 60 / 84
    pulse, ticks, hum, tension = buf(DUR), buf(DUR), buf(DUR), buf(DUR)

    # Low filtered pulse on D1/D2, eighth notes, from 0.
    d1 = hz("D1")
    step = beat / 2
    k = 0
    while k * step < DUR:
        at = k * step
        n = int(0.32 * SR)
        t = t_axis(0.32)
        y = 0.7 * np.sin(2 * np.pi * d1 * t) + 0.35 * saw(d1 * 2, t, 10)
        y = lp(y, 260 + 180 * (at / DUR))  # opens slowly as the clutter grows
        e = env_adsr(n, 0.004, 0.12, 0.35, 0.14, 0.18)
        accent = 1.0 if k % 2 == 0 else 0.62
        place(pulse, pan(np.tanh(1.6 * y * e) * accent, 0), at)
        k += 1

    # Faint office-machine hum on the pedal (D2 + D3 partials) with filtered air, from 0.
    t = t_axis(DUR)
    h = 0.5 * np.sin(2 * np.pi * hz("D2") * t) + 0.22 * np.sin(2 * np.pi * hz("D3") * 1.003 * t) + 0.08 * np.sin(2 * np.pi * hz("A3") * t)
    h *= 1 + 0.08 * np.sin(2 * np.pi * 0.7 * t)
    air = bp(rng.standard_normal(len(t)), 300, 1400) * 0.05
    hum[:] = pan(h * 0.35 + air, 0) * np.minimum(1, t / 1.2)[:, None]

    # Dry relay ticks: enter at the 4 s cut (portal tabs), denser at 8 s and 11 s.
    def tick(at, gain, p):
        n = int(0.03 * SR)
        y = rng.standard_normal(n) * np.exp(-np.linspace(0, 9, n))
        y = bp(y, 1800, 6500, 2)
        place(ticks, pan(y * gain, p), at)

    sixteenth = beat / 4
    pattern = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0]
    k = 0
    while k * sixteenth < DUR:
        at = k * sixteenth
        if at >= 4.0 and pattern[k % 16]:
            g = 0.32 if at < 8 else 0.42
            tick(at + (0.004 if k % 3 else 0), g, -0.4 if k % 2 else 0.4)
        if at >= 8.0 and not pattern[k % 16] and k % 3 == 0:
            tick(at, 0.22, 0.6)
        if at >= 11.0:
            tick(at + sixteenth / 2, 0.24, -0.6)
        k += 1

    # Tension pad: D/Eb/A cluster enters at the 8 s inbox cut, crescendos to 12.
    seg = DUR - 8.0
    t = t_axis(seg)
    y = np.zeros_like(t)
    for f, g in [(hz("D3"), 0.5), (hz("D#3"), 0.32), (hz("A3"), 0.35), (hz("D4"), 0.18)]:
        y += g * (saw(f * 0.998, t, 16) + saw(f * 1.002, t, 16)) / 2
    sweep_fc = 500 + 2200 * (t / seg) ** 2
    # time-varying LP approximated by crossfading two fixed filters
    lo, hi = lp(y, 500), lp(y, 2600)
    mixv = (sweep_fc - 500) / 2200
    y = lo * (1 - mixv) + hi * mixv
    swell = (t / seg) ** 1.6
    # crowding noise riser in the last second
    nz = hp(rng.standard_normal(len(t)), 2500) * np.clip((t - (seg - 1.2)) / 1.2, 0, 1) ** 2 * 0.12
    place(tension, pan(y * swell * 0.55, 0) + pan(nz, 0.2), 8.0)

    stems = {"cueA_pulse": pulse, "cueA_ticks": ticks, "cueA_hum": hum, "cueA_tension": tension}
    mix = pulse * db(-6) + ticks * db(-9) + hum * db(-12) + tension * db(-8)
    mix = reverb(mix, 1.2, 0.12, seed=3)
    # decisive clean cutoff at exactly 12.000 s (5 ms de-click)
    fade = int(0.005 * SR)
    for x in list(stems.values()) + [mix]:
        x[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return stems, mix


# ──────────────────────────────────────────────────────────────── Sweep ────
def sweep():
    dur = 0.12
    t = t_axis(dur)
    y = rng.standard_normal(len(t))
    y = bp(y, 900, 7000)
    e = np.sin(np.pi * np.clip(t / 0.1, 0, 1)) ** 2
    s = pan(y * e * 0.25, 0)
    return s


# ─────────────────────────────────────────────────────────────── Cue B ─────
B0 = 12.30  # first downbeat (frame 369)
BEAT = 60 / 104
BAR = BEAT * 4
END = 105.0
DUR_B = END - B0
# Chord loop, one chord per bar, on a D pedal: D  Bm  G  A  (with D held in the pads)
PROG = [
    ("D2", ["D3", "F#3", "A3", "D4"]),
    ("B1", ["D3", "F#3", "B3", "D4"]),
    ("G1", ["D3", "G3", "B3", "D4"]),
    ("A1", ["C#3", "E3", "A3", "D4"]),
]


def bars():
    n = int(np.ceil(DUR_B / BAR))
    return [(i, B0 + i * BAR) for i in range(n)]


def tag_zone(at):
    """Tagline + logo zone: strip back to chord and bass."""
    return at >= 99.0


def cue_b(vo_windows):
    pads, bass, perc, motif, logo = (buf(END) for _ in range(5))

    for i, at in bars():
        if at >= 102.0:
            break
        root, chord = PROG[i % 4]
        if at >= 96.0:  # recap + tagline: resolve and sit on D
            root, chord = PROG[0]
        dur = BAR + 0.6
        t = t_axis(dur)
        y = np.zeros_like(t)
        for nme in chord:
            f = hz(nme)
            y += saw(f * 0.997, t, 18) + saw(f * 1.003, t, 18)
        y = lp(y, 1500, 2) * 0.12
        e = env_adsr(len(t), 0.35 if i else 0.01, 0.4, 0.85, 0.6, BAR)
        place(pads, np.stack([y * e, lp(y, 1300, 2) * e], 1), at)

        # round bass pulse, eighths, root of the chord
        for k in range(8):
            bt = at + k * BEAT / 2
            if bt >= 102.0:
                break
            tt = t_axis(0.26)
            f = hz(root)
            yb = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * 2 * f * tt)
            eb = env_adsr(len(tt), 0.006, 0.09, 0.5, 0.1, 0.16)
            g = 1.0 if k % 2 == 0 else 0.7
            if tag_zone(bt):
                g *= 0.9
            place(bass, pan(np.tanh(1.3 * yb * eb) * g * 0.42, 0), bt)

    # the reveal downbeat gets a clean low D under the chord
    tt = t_axis(2.5)
    hit = np.sin(2 * np.pi * hz("D1") * tt) * np.exp(-tt * 1.8) * 0.5
    place(bass, pan(hit, 0), B0)

    # percussion: soft kick + hats from the quote -> order handoff (37 s), not in tag zone
    def kick(at, g):
        tt = t_axis(0.28)
        f = 48 + 70 * np.exp(-tt * 30)
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = np.sin(ph) * np.exp(-tt * 13)
        place(perc, pan(y * g, 0), at)

    def hat(at, g, p):
        n = int(0.05 * SR)
        y = hp(rng.standard_normal(n), 7000) * np.exp(-np.linspace(0, 8, n))
        place(perc, pan(y * g, p), at)

    def snap(at, g):
        n = int(0.12 * SR)
        y = bp(rng.standard_normal(n), 1200, 5000) * np.exp(-np.linspace(0, 10, n))
        place(perc, pan(y * g, 0.1), at)

    for i, at in bars():
        for b in range(4):
            bt = at + b * BEAT
            if bt < 37.0 or bt >= 96.0:
                continue
            kick(bt, 0.55 if b in (0, 2) else 0.0)
            if bt >= 47.0 and b in (1, 3):
                snap(bt, 0.16)
            hat(bt + BEAT / 2, 0.10, 0.35)
            if bt >= 51.0:
                hat(bt, 0.05, -0.35)

    # motif: a short pluck phrase every two bars, same through quote/subs/billing/recon
    phrase = [("F#5", 0.0), ("A5", 0.5), ("D6", 1.0), ("C#6", 1.75), ("A5", 2.5)]
    phrase2 = [("F#5", 0.0), ("A5", 0.5), ("B5", 1.0), ("A5", 1.75), ("E5", 2.5)]

    def pluck(note, at, g):
        tt = t_axis(1.2)
        f = hz(note)
        y = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 9) + 0.12 * np.sin(2 * np.pi * 3 * f * tt) * np.exp(-tt * 14)
        y *= np.exp(-tt * 4.2) * np.minimum(1, tt / 0.004)
        place(motif, pan(y * g, 0.25), at)

    for i, at in bars():
        if at < B0 + BAR * 2 or at >= 95.0 or i % 2:
            continue
        ph = phrase if (i // 2) % 2 == 0 else phrase2
        for nme, off in ph:
            pluck(nme, at + off * BEAT, 0.16)

    # sonic logo: after the final word (~102.2 s): rising D-A-D-F# + held D major, gone by 105
    L0 = 102.35
    for k, (nme, off) in enumerate([("D5", 0.0), ("A5", 0.11), ("D6", 0.22), ("F#6", 0.33)]):
        tt = t_axis(2.4)
        f = hz(nme)
        y = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.01 * f * tt) * np.exp(-tt * 3)) * np.exp(-tt * 2.2)
        y *= np.minimum(1, tt / 0.003)
        place(logo, pan(y * (0.22 + 0.03 * k), -0.2 + 0.15 * k), L0 + off)
    tt = t_axis(2.6)
    ch = sum(saw(hz(n), tt, 14) for n in ["D3", "A3", "D4", "F#4"])
    ch = lp(ch, 2000) * 0.1 * np.minimum(1, tt / 0.05) * np.exp(-tt * 1.1)
    place(logo, pan(ch, 0), L0 + 0.33)
    tt = t_axis(2.6)
    place(logo, pan(np.sin(2 * np.pi * hz("D2") * tt) * np.exp(-tt * 1.4) * 0.35, 0), L0 + 0.33)

    stems = {"cueB_pads": pads, "cueB_bass": bass, "cueB_perc": perc, "cueB_motif": motif, "cueB_logo": logo}

    # mix + reverb
    mix = pads * db(-4) + bass * db(-3) + perc * db(-6) + motif * db(-5)
    mix = reverb(mix, 2.4, 0.22, seed=11)
    mix += reverb(logo, 3.0, 0.35, seed=12) * db(-2)

    # dynamics: quieter bed through narration (about -5 dB), deeper in the densest lines
    t = np.arange(len(mix)) / SR
    gain = np.ones_like(t)
    for (s, e, depth) in vo_windows:
        if e <= B0:
            continue
        g = db(-depth)
        ramp = 0.25
        w = np.clip(np.minimum((t - (s - ramp)) / ramp, ((e + ramp) - t) / ramp), 0, 1)
        gain = np.minimum(gain, 1 - (1 - g) * w)
    mix *= gain[:, None]

    # silence before the first downbeat, fade to silence at 105 s
    mix[t < B0] = 0
    fo = (t >= 104.2)
    mix[fo] *= np.clip((105.0 - t[fo]) / 0.8, 0, 1)[:, None]
    for x in stems.values():
        x[t < B0] = 0
        x[fo] *= np.clip((105.0 - t[fo]) / 0.8, 0, 1)[:, None]

    # trim to the cue's own clock (starts at 12.30)
    i0 = int(B0 * SR)
    return {k: v[i0:] for k, v in stems.items()}, mix[i0:]


def accent_two_note():
    out = buf(1.4)
    for nme, at in [("A5", 0.0), ("D6", 0.42)]:
        tt = t_axis(0.9)
        f = hz(nme)
        y = (np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 8)) * np.exp(-tt * 5) * np.minimum(1, tt / 0.003)
        place(out, pan(y * 0.5, 0), at)
    return reverb(out, 1.0, 0.2, seed=5)


def main():
    vo_windows = []
    if "--vo" in sys.argv:
        vo = json.load(open(sys.argv[sys.argv.index("--vo") + 1]))
        for v in vo:
            vo_windows.append((v["start"], v["start"] + v["duration"], v.get("duck", 5.0)))

    stems_a, mix_a = cue_a()
    for k, v in stems_a.items():
        write(k, norm_peak(v, -3))
    write("cueA_mix", norm_peak(mix_a, -1.5))
    write("sweep", norm_peak(sweep(), -6))
    stems_b, mix_b = cue_b(vo_windows)
    for k, v in stems_b.items():
        write(k, norm_peak(v, -3))
    write("cueB_mix", norm_peak(mix_b, -1.5))
    write("accent_two_note", norm_peak(accent_two_note(), -3))
    print("music written to", OUT)


if __name__ == "__main__":
    main()
