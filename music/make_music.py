#!/usr/bin/env python3
"""Synthesise a logo-sting + tech-corporate bed + end-logo score fitted to a video.

  python3 make_music.py --total 42.9333 --drop 11.6 --break 30.4 --name video1

The opening (3 s) and ending (6 s 2 f) logo music is identical for every length;
only the middle changes. Its tempo is nudged so it is always a whole number of
bars, so the end-logo hit lands on a downbeat. Everything is generated here: no
samples, no third-party audio. Needs numpy, scipy, ffmpeg.
"""
import argparse, os, re, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(7)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR


def filt(x, kind, fc, order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output="sos"), x, axis=0)


class Bus:
    def __init__(s, dur): s.b = np.zeros((int((dur + 8) * SR), 2))
    def add(s, t, x, g=1.0, pan=0.0):
        i = int(round(t * SR))
        if i < 0: x, i = x[-i:], 0
        if x.ndim == 1:
            a = (pan + 1) * np.pi / 4
            x = np.column_stack([x * np.cos(a), x * np.sin(a)]) * 1.2
        n = min(len(x), len(s.b) - i)
        s.b[i:i + n] += g * x[:n]


def ends(x, a=.002, r=.02):
    n, m = max(1, int(a * SR)), int(r * SR)
    x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)
    return x

# ---------- instruments ----------
def pluck(m, d=.45, bright=1.0):
    t, x = tt(d), 0
    for k in range(1, 15):
        if f(m) * k > 11000: break
        x = x + np.sin(2*np.pi*f(m)*k*t + k) / k * np.exp(-t * (6 + 4.5 * k / bright))
    return ends(x)

def bell(m, d=2.6):
    t, w = tt(d), 2 * np.pi * f(m)
    x = np.sin(w*t + 1.6*np.exp(-t*7)*np.sin(w*2*t)) * np.exp(-t*2.1)
    x += .28 * np.sin(w*2.002*t) * np.exp(-t*3.2) + .10 * np.sin(w*5.01*t) * np.exp(-t*11)
    return ends(x, .002, .2)

def piano(m, d=2.2):
    t, x = tt(d), 0
    for k in range(1, 11):
        fk = f(m) * k * np.sqrt(1 + .0004 * k * k)
        if fk > 9000: break
        x = x + np.sin(2*np.pi*fk*t + k*k) / k**1.35 * np.exp(-t * (1.3 + .75*k))
    return ends(x, .003, .15)

def pad(ms, d, a=.35, r=.6, cut=2200):
    t, out = tt(d + r), np.zeros((int((d + r) * SR), 2))
    for m in ms:
        for c in (0, 1):
            for det in (-.09, .02, .11):
                f0 = f(m + (det if c == 0 else -det)); ph = rng.uniform(0, 6.3)
                for k in range(1, 24):
                    if f0 * k > 9000: break
                    lp = 1 / (1 + (f0 * k / cut) ** 3)
                    out[:, c] += np.sin(2*np.pi*f0*k*t + ph*k) / k * lp
    env = np.minimum(1, t/a) * np.minimum(1, np.maximum(0, (d + r - t) / r))
    return out * env[:, None] / len(ms) / 3

def bass(m, d):
    t = tt(d); w = 2*np.pi*f(m)
    x = np.sin(w*t) + .45*np.sin(2*w*t)*np.exp(-t*5) + .22*np.sin(3*w*t)*np.exp(-t*8)
    return ends(np.tanh(1.3*x) * np.exp(-t*1.5), .005, .04)

def kick():
    t = tt(.32); ph = 2*np.pi*(48*t + 95/32*(1 - np.exp(-t*32)))
    return ends(np.sin(ph) * np.exp(-t*11) + .15*rng.normal(size=len(t))*np.exp(-t*400), .0008)

def clap():
    t = tt(.28); n = rng.normal(size=(len(t), 2)); e = .7*np.exp(-t*19)
    for o in (0, .011, .022): e = e + np.where(t >= o, np.exp(-(t-o)*230), 0)
    return filt(filt(n * e[:, None], "highpass", 900), "lowpass", 7500) * .5

def hat(d=.05):
    t = tt(d + .03); return filt(rng.normal(size=len(t)) * np.exp(-t*4/d), "highpass", 7500)

def impact(d=2.6, g=1.0):
    t = tt(d); ph = 2*np.pi*(36.7*t + 70/14*(1 - np.exp(-t*14)))
    sub = np.sin(ph) * np.exp(-t*2.4)
    air = filt(rng.normal(size=(len(t), 2)) * np.exp(-t*5)[:, None], "lowpass", 2600)
    return np.column_stack([ends(sub)]*2) + .28*g*air

def sweep(d, up=True):
    """Filtered-noise riser (up) or faller, with smoothly moving brightness."""
    t = tt(d); p = t/d if up else 1 - t/d; out = 0
    n = rng.normal(size=(len(t), 2)); cs = [400, 900, 1900, 3800, 7500]
    for i, c in enumerate(cs):
        w = np.exp(-((p*4 - i) / .9) ** 2)
        out = out + filt(n, "bandpass", [c*.7, c*1.4], 1) * w[:, None]
    return out * (p ** 2.2)[:, None] * np.minimum(1, (d-t)/.02)[:, None]

def reverb(x, d=2.4, pre=.018):
    t = tt(d); ir = rng.normal(size=(len(t), 2)) * np.exp(-t*6.9/d)[:, None]
    ir = filt(filt(ir, "lowpass", 6000, 1), "highpass", 250); ir /= np.sqrt((ir**2).sum(0))
    ir = np.vstack([np.zeros((int(pre*SR), 2)), ir])
    return np.column_stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)])

# ---------- score (D major) ----------
# chord -> (bass, pad voicing, arpeggio)
CH = {"D":  (38, [50,57,62,66], [62,66,69,74]), "A":  (33, [49,57,61,64], [61,64,69,73]),
      "Bm": (35, [47,54,59,62], [62,66,71,74]), "G":  (31, [47,55,59,62], [62,67,71,74])}
MOTIF = [(0, 69), (1, 74), (2, 78), (3, 81)]          # A D F# A: the logo signature

def score(total, intro, outro, drop, brk):
    t0, t1 = intro, total - outro; mid = t1 - t0
    bars = max(2, round(mid * 116 / 240)); bar = mid / bars; bt = bar / 4; s16 = bt / 4
    db = min(max(round(((drop or t0 + mid*.25) - t0) / bar), 1), bars - 1)
    bb = min(max(round(((brk or t0 + mid*.80) - t0) / bar), db + 1), bars)
    L = Bus(total); M = Bus(total); D = Bus(total); K = Bus(total); S = Bus(total); FX = Bus(total)

    # opening logo: hit on frame 0, signature, swell into the cut
    FX.add(0, impact(), .55)
    S.add(0, pad([50,57,62,66], intro - .2, a=.03, r=.8), .50)
    for m in (50, 57, 62): L.add(0, piano(m), .16)
    for i, m in MOTIF:
        L.add(.08 + i*.19, bell(m), .26, -.25 + i*.17); L.add(.08 + i*.19, pluck(m-12), .2)
    L.add(.08 + 4*.19 + .3, bell(86), .11, .3)
    FX.add(intro - 1.1, sweep(1.1), .16)

    # middle
    prog = ["D", "A", "Bm", "G"]; duck = np.ones(len(M.b)); kicks = []
    for b in range(bars):
        T = t0 + b*bar; c = prog[b % 4]
        if b == bars - 1: c = "A"                     # dominant: pulls into the end logo
        root, pv, arp = CH[c]
        main = db <= b < bb; brkdn = b >= bb; second = main and b - db >= 4; last = b == bars - 1
        S.add(T, pad(pv, bar, a=.12, r=.35, cut=2600 if main else 1500), .28 if main else .36)
        pat = [0,2,1,3,2,1,3,2, 0,2,1,3,2,3,1,2]
        for i in range(16):
            if brkdn and i % 2: continue
            acc = 1 if i % 4 == 0 else .62 if i % 2 == 0 else .42
            br = 1.5 if main else .7 + .6*min(1, b/max(db, 1))
            M.add(T + i*s16, pluck(arp[pat[i]], .4, br), .19*acc*(1 if main else .9), .45*(-1)**i)
        if main:
            for n, (p, d) in enumerate([(0,1.4),(1.5,.45),(2,1.4),(3.5,.45)]):
                D.add(T + p*bt, bass(root + (12 if n == 3 else 0), d*bt), .30)
            for p in range(4): kicks.append(T + p*bt); K.add(T + p*bt, kick(), .50)
            for p in (1, 3): D.add(T + p*bt, clap(), .20)
            for i in range(16): D.add(T + i*s16, hat(.05 if i % 4 == 2 else .022), .10 if i % 4 == 2 else .045, .25)
        else:
            D.add(T, bass(root, bar*.95), .20)
            if b >= db//2 and not brkdn:              # light pulse before the drop
                for p in (0, 2): K.add(T + p*bt, kick(), .26); kicks.append(T + p*bt)
                for i in range(2, 16, 4): D.add(T + i*s16, hat(.03), .03, .25)
        for p in ([0, 1.5, 3] if main else [0]):
            for m in pv[1:]: L.add(T + p*bt, piano(m, 1.8), .055 if main else .06)
        if second or (brkdn and not last):            # sparse top line, leaves room for VO
            line = {"D":[(0,78),(3,76)], "A":[(0,73),(2.5,76)], "Bm":[(0,74),(3,78)], "G":[(0,79),(2.5,74)]}[c]
            for p, m in line: L.add(T + p*bt, bell(m, 2), .085, .2)
        if last and bars > 4:                         # build
            for i in range(8): D.add(T + i*bt/2, clap(), .03 + .013*i)
            for i in range(8): D.add(T + 2*bt + i*s16, hat(.03), .02 + .005*i)
    FX.add(t0 + db*bar - bar, sweep(bar), .17); FX.add(t0 + db*bar, impact(1.8), .30)
    if bb < bars: FX.add(t0 + bb*bar, sweep(1.4, False), .10)
    FX.add(t1 - bar, sweep(bar), .24)

    # ending logo: hit, same signature an octave wider, resolve and ring out
    FX.add(t1, impact(3.2), .62)
    S.add(t1, pad([50,57,62,66,69], outro - 1.8, a=.03, r=1.7, cut=2600), .60)
    D.add(t1, bass(38, 2.4), .22)
    for m in (38, 50, 57, 62, 66): L.add(t1, piano(m, 3.5), .13)
    for i, m in MOTIF:
        L.add(t1 + .08 + i*.19, bell(m), .28, -.25 + i*.17); L.add(t1 + .08 + i*.19, pluck(m-12), .22)
    for i, (p, m) in enumerate([(1.3,79),(1.8,78),(2.35,86)]): L.add(t1 + p, bell(m, 3), .15, .3-.3*i)
    for m in (50, 57, 62, 69, 74): L.add(t1 + 2.35, piano(m, 3.4), .09)

    # mix: sidechain, delay, reverb
    for k in kicks:
        i = int(k*SR); t = tt(.26); duck[i:i+len(t)] = np.minimum(duck[i:i+len(t)], 1 - .38*np.exp(-t*13))
    dl = np.zeros_like(M.b); q = int(3*s16*SR)
    for r in (1, 2, 3): dl[q*r:] += .33**r * M.b[:-q*r][:, ::(-1)**r]
    S.b *= duck[:, None]; M.b = (M.b + dl) * (.4 + .6*duck[:, None]); D.b *= (.55 + .45*duck[:, None])
    wet = reverb(.30*M.b + .42*L.b + .28*S.b + .06*D.b + .22*FX.b)
    x = filt(M.b + L.b + filt(S.b, "highpass", 110) + D.b + K.b + FX.b + wet, "highpass", 28)
    x = x + 1.3*filt(x, "highpass", 2200, 1) - .25*filt(x, "bandpass", [170, 420], 1)  # air up, mud down
    n = int(round(total*SR)); x = x[:n]
    k = int(1.6*SR); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1) / 2
    info = dict(bpm=60/bt, bars=bars, drop=t0+db*bar, breakdown=t0+bb*bar, end_logo=t1)
    return x, info

def write(path, x): wavfile.write(path, SR, (np.clip(x, -1, 1)*32767).astype(np.int16))

def lufs(path):
    e = subprocess.run(["ffmpeg","-hide_banner","-i",path,"-af","ebur128=peak=true","-f","null","-"],
                       capture_output=True, text=True).stderr.split("Summary:")[1]
    return float(re.search(r"I:\s+(-?[\d.]+)", e)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", e)[1])

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--total", type=float, required=True, help="video length in seconds")
    p.add_argument("--fps", type=float, default=30)
    p.add_argument("--intro", type=float, default=3.0)
    p.add_argument("--outro", type=float, help="default: 6 s + 2 frames")
    p.add_argument("--drop", type=float, help="time the full beat should enter (snaps to a bar)")
    p.add_argument("--break", dest="brk", type=float, help="time the beat should drop out (snaps to a bar)")
    p.add_argument("--lufs", type=float, default=-16)
    p.add_argument("--name", default="music"); p.add_argument("--out", default="out")
    a = p.parse_args(); outro = a.outro or 6 + 2/a.fps
    if a.total < a.intro + outro + 4: p.error("video too short for both logo cards plus a middle")
    os.makedirs(a.out, exist_ok=True); path = f"{a.out}/{a.name}_full_mix.wav"
    x, info = score(a.total, a.intro, outro, a.drop, a.brk)
    x = x / np.abs(x).max() * .8
    for _ in range(3):                                # loudness, with a soft ceiling
        write(path, x); x = x * 10**((a.lufs - lufs(path)[0])/20)
        y = np.abs(x); x = np.where(y > .6, np.sign(x)*(.6 + .25*np.tanh((y-.6)/.25)), x)
    write(path, x)
    def cut(name, s, e, fi, fo):
        y = x[int(round(s*SR)):int(round(e*SR))].copy(); i, o = int(fi*SR), int(fo*SR)
        if i: y[:i] *= np.linspace(0, 1, i)[:, None]
        if o: y[-o:] *= np.linspace(1, 0, o)[:, None]
        write(f"{a.out}/{a.name}_{name}.wav", y)
    # butt-joined pieces: placed end to end they equal the full mix
    e = a.total - outro
    cut("1_logo_intro", 0, a.intro, 0, .004); cut("2_background", a.intro, e, .004, .004); cut("3_logo_ending", e, a.total, .001, 0)
    print({k: round(v, 3) for k, v in info.items()}, "LUFS/peak", lufs(path))

if __name__ == "__main__": main()
