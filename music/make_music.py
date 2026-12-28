#!/usr/bin/env python3
"""Synthesise a premium logo-sting + cinematic-tech bed + end-logo score fitted to a video.

  python3 make_music.py --total 42.9333 --name video1 \\
      --cuts 11.6 14.03 16.5 19.23 21.97 24.7 27.43 30.17

--cuts are the times the feature cards change (last one = features end). The beat
is fitted to them so each card gets its own chord. The opening (3 s) and ending
(6 s 2 f) logo music has the same notes and timing at every length. Everything is generated
here: no samples, no third-party audio. Needs numpy, scipy, ffmpeg.
"""
import argparse, os, re, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
rng = np.random.default_rng(11)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR


def filt(x, kind, fc, order=2):
    return sosfilt(butter(order, fc, kind, fs=SR, output="sos"), x, axis=0)


class Bus:
    def __init__(s, dur): s.b = np.zeros((int((dur + 10) * SR), 2))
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
    e = np.ones(len(x)); e[:n] = np.linspace(0, 1, n); e[-m:] *= np.linspace(1, 0, m)
    return x * (e[:, None] if x.ndim == 2 else e)

# ---------- instruments ----------
def saw(freq):
    """Band-limited (polyBLEP) saw from a per-sample frequency array."""
    dt = freq / SR; p = (np.cumsum(dt) + rng.uniform()) % 1; y = 2*p - 1
    a = p < dt; u = p[a]/dt[a]; y[a] -= u + u - u*u - 1
    b = p > 1 - dt; u = (p[b] - 1)/dt[b]; y[b] -= u*u + u + u + 1
    return y

def ensemble(ms, d, a, r, cut0, cut1, voices=4, spread=.10, vib=0.0, hp=90):
    """Detuned drifting saws; the filter opens from cut0 to cut1 over the note."""
    t = tt(d + r); out = np.zeros((len(t), 2))
    for m in ms:
        for c in (0, 1):
            for v in range(voices):
                det = spread * (2*(v + .5)/voices - 1) * (1 if c else -1)
                drift = .035*np.sin(2*np.pi*rng.uniform(.1, .4)*t + rng.uniform(0, 6.3))
                vb = vib*np.sin(2*np.pi*rng.uniform(4.6, 5.6)*t + rng.uniform(0, 6.3))*np.minimum(1, t/.8)
                out[:, c] += saw(f(m + det + drift + vb))
    lo, hi = filt(out, "lowpass", cut0), filt(out, "lowpass", cut1)
    x = np.clip(t/d, 0, 1)[:, None]
    env = np.sin(np.pi/2*np.minimum(1, t/a))**2 * np.sin(np.pi/2*np.clip((d + r - t)/r, 0, 1))**2
    return filt(lo*(1-x) + hi*x, "highpass", hp) * env[:, None] / (len(ms)*voices)**.5 * .5

def felt(m, d=3.0, vel=.6):
    """Soft felt piano: three detuned strings, muted overtones, hammer thud."""
    t = tt(d); out = np.zeros((len(t), 2)); slow = 2 ** ((60 - m)/26)
    for s, det in enumerate((-.022, .0, .025)):
        for k in range(1, 13):
            fk = f(m + det)*k*np.sqrt(1 + .00035*k*k)
            if fk > 8000: break
            amp = np.exp(-k*(.95 - .5*vel)) * (1 - .35*(k == 7))
            dec = np.exp(-t*(.55 + .42*k)/slow)*.65 + .35*np.exp(-t*(3 + k)/slow)
            y = amp*np.sin(2*np.pi*fk*t + rng.uniform(0, .6))*dec
            out[:, 0] += y*(1.15 - .3*s); out[:, 1] += y*(.55 + .3*s)
    th = filt(rng.normal(size=len(t))*np.exp(-t*70), "bandpass", [140, 900], 1)
    return ends(out*1.1 + .10*th[:, None], .004, .3)

def glass(m, d=3.2):
    t = tt(d); w = 2*np.pi*f(m)
    x = np.sin(w*t + .7*np.exp(-t*9)*np.sin(3*w*t))*np.exp(-t*1.7) + .12*np.sin(2.756*w*t)*np.exp(-t*6)
    return ends(x, .006, .4)

def pulse(m, bright, d=.30):
    t = tt(d); x = 0
    for k in range(1, 22):
        if f(m)*k > 9000: break
        x = x + np.sin(2*np.pi*f(m)*k*t)/k * np.exp(-t*(7 + 2.6*k/bright)) / (1 + (k/(9*bright))**2)
    return ends(np.tanh(1.2*x), .003, .03)

def sub(m, d):
    t = tt(d); w = 2*np.pi*f(m)
    x = np.tanh(1.5*np.sin(w*t)) + .12*np.sin(2*w*t)
    return ends(x*(.75 + .25*np.exp(-t*2)), .012, .10)

def kick():
    t = tt(.5); ph = 2*np.pi*(44*t + 75/26*(1 - np.exp(-t*26)))
    ck = filt(rng.normal(size=len(t))*np.exp(-t*260), "bandpass", [900, 4500], 1)
    return ends(np.tanh(1.5*np.sin(ph)*np.exp(-t*7.5)) + .16*ck, .0008, .05)

def snare():
    """Layered finger-snap / soft clap: short, wide, mostly carried by the hall."""
    t = tt(.35); n = rng.normal(size=(len(t), 2)); e = .5*np.exp(-t*24)
    for o in (0, .009, .019): e = e + np.where(t >= o, np.exp(-(t-o)*260), 0)
    body = np.sin(2*np.pi*190*t)*np.exp(-t*38)
    return filt(filt(n*e[:, None], "highpass", 1100), "lowpass", 8500)*.42 + .30*body[:, None]

def shaker(v):
    t = tt(.09); e = np.minimum(1, t/.012)*np.exp(-t*48)
    return filt(rng.normal(size=len(t))*e, "bandpass", [5200, 12500], 1)*v

def boom(d=3.4):
    t = tt(d); ph = 2*np.pi*(36.7*t + 38/9*(1 - np.exp(-t*9)))
    s = np.tanh(1.4*np.sin(ph))*np.exp(-t*1.7)
    a = filt(rng.normal(size=(len(t), 2))*np.exp(-t*7)[:, None], "lowpass", 900)
    return np.column_stack([ends(s, .004, .3)]*2) + .35*a

def air(ms, d):
    """Breath-like texture: noise ringing at the chord's own pitches."""
    t = tt(d); out = np.zeros((len(t), 2))
    for m in ms:
        n = rng.normal(size=(len(t), 2)); out += filt(n, "bandpass", [f(m)*.992, f(m)*1.008], 1)
    return out*(np.sin(np.pi*np.clip(t/d, 0, 1))**1.2)[:, None]

def hall(x, d=3.4, pre=.028):
    """Dense hall whose highs die away faster than its lows."""
    t = tt(d); ir = np.zeros((len(t), 2))
    for lo, hi, rt in ((180, 500, 1.0), (500, 1600, .92), (1600, 4500, .62), (4500, 11000, .36)):
        ir += filt(rng.normal(size=(len(t), 2)), "bandpass", [lo, hi], 1)*np.exp(-t*6.9/(d*rt))[:, None]
    ir *= np.minimum(1, t/.02)[:, None]; ir /= np.sqrt((ir**2).sum(0))
    ir = np.vstack([np.zeros((int(pre*SR), 2)), ir])
    return np.column_stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)])

def swell(ms, d):
    """Reversed hall tail of a piano chord: an organic lead-in instead of a noise riser."""
    b = np.zeros((int((d + .3)*SR), 2))
    for m in ms: y = felt(m, d, .9); b[:len(y)] += y
    y = hall(b, 2.6, 0)[:int(d*SR)][::-1]
    return y/np.abs(y).max()*(np.linspace(0, 1, len(y))**1.6)[:, None]*np.minimum(1, np.arange(len(y))[::-1]/(.012*SR))[:, None]

# ---------- score (D major, open voicings) ----------
# chord -> (sub note, pad voicing, piano top line [(beat, note)])
CH = {"Dadd9": (38, [50,57,62,64,69], [(0,78),(2.5,76)]), "D/F#": (30, [54,57,62,64,69], [(0,76),(2.5,81)]),
      "Gmaj9": (31, [55,59,62,66,69], [(0,78),(2.5,74)]), "Bm9":  (35, [47,54,57,61,66], [(0,73),(2.5,78)]),
      "Asus":  (33, [52,57,59,62,64], [(0,76),(2.5,71)]), "Em9":  (28, [52,59,62,66,71], [(0,74),(2.5,78)])}
MAIN = ["Gmaj9", "D/F#", "Bm9", "Asus", "Gmaj9", "D/F#", "Em9", "Asus"]
INTRO = ["Dadd9", "Bm9", "Asus"]
MOTIF = [(.06, 69), (.30, 74), (.54, 76), (.90, 81)]      # A D E A: open, unhurried signature

def score(total, intro, outro, cuts):
    t0, t1 = intro, total - outro; mid = t1 - t0
    if len(cuts) >= 3:                                    # least-squares bar grid through the cards
        n = np.arange(len(cuts)); bar, m0 = np.polyfit(n, cuts, 1); nm = len(cuts) - 1
        k = max(1, round(bar/2.67)); bar /= k; nm *= k    # keep the tempo near 90 bpm
    else:
        bar = 2.67; nm = max(1, round(mid*.56/bar)); m0 = t0 + max(1, round(mid*.24/bar))*bar
    m1 = m0 + nm*bar; bt = bar/4
    ni = max(1, round((m0 - t0)/bar)); ib = (m0 - t0)/ni  # whole bars before and whole beats after
    nb = max(2, round((t1 - m1)/bt)); eb = (t1 - m1)/nb
    P = Bus(total); L = Bus(total); M = Bus(total); D = Bus(total); K = Bus(total); B = Bus(total); X = Bus(total)
    kicks = []
    def K_(t, g): K.add(t, kick(), g); kicks.append((t, g))

    def sig(t, g):                                        # the logo signature
        for i, (o, m) in enumerate(MOTIF):
            p = -.3 + .2*i
            L.add(t + o, felt(m, 3, .75), .30*g); L.add(t + o, glass(m + 12), .075*g, p)
            L.add(t + o, glass(m), .10*g, -p)

    # opening logo
    X.add(0, boom(), .42); B.add(0, sub(38, intro - .3), .16)
    P.add(0, ensemble([50,57,62,64,69], intro - .5, .05, 1.0, 900, 2600), .34)
    for m in (38, 50, 57): L.add(0, felt(m, 3.5, .7), .30)
    sig(0, 1); X.add(0, air([74, 81, 86], 3.0), .55)
    X.add(t0 - 1.0, swell([57, 64, 69, 74], 1.0), .16)

    # first section: piano, air, a distant pulse
    for b in range(ni):
        T = t0 + b*ib; q = ib/4; root, v, top = CH[(["Dadd9"] + INTRO[1:])[b % 3] if b < ni - 1 else "Asus"]
        g = (b + 1)/ni
        P.add(T, ensemble(v, ib, .5, .9, 700 + 300*g, 1100 + 900*g), .30)
        X.add(T, air([v[2] + 12, v[4] + 12], ib + .8), .45)
        B.add(T, sub(root, ib*.96), .13)
        for m in v[:3]: L.add(T, felt(m, 3.5, .5), .17)
        for p, m in top + [(1.5, v[3] + 12), (3.25, v[2] + 12)]: L.add(T + p*q, felt(m, 3, .55), .19)
        for i in range(16):
            if b or i >= 8: M.add(T + i*q/4, pulse(root + (24 if root < 36 else 12), .25 + .35*g), .05*(1 + g)*(1 if i % 4 == 0 else .6), .3*(-1)**i)
    X.add(m0 - bar*.75, swell([55, 62, 66, 71], bar*.75), .32)

    # feature cards: one chord per card, half-time groove that keeps gaining layers
    for b in range(nm):
        T = m0 + b*bar; root, v, top = CH[MAIN[b % 8] if b < nm - 1 else "Em9"]; g = b/max(1, nm - 1)
        s = bt/4; sw = .012                               # slight swing
        P.add(T, ensemble(v, bar, .18, .5, 1300 + 500*g, 2100 + 1300*g), .27)
        B.add(T, sub(root, bt*2.6), .19); B.add(T + 2.75*bt, sub(root, bt*1.15), .17)
        for m in v[:2]: L.add(T, felt(m, 3, .7), .20)
        L.add(T, felt(v[4], 3, .8), .15)
        for p, m in top: L.add(T + p*bt, felt(m, 3, .75), .23)
        L.add(T, glass(top[0][1] + 12), .055, .25)        # small sparkle as each card lands
        rr = root + (24 if root < 36 else 12)
        for i in range(16):
            n = rr + (12 if i in (3, 11, 14) else 7 if i in (6,) else 0)
            M.add(T + i*s + (sw if i % 2 else 0), pulse(n, .55 + .55*g), .20*(1 if i % 4 == 0 else .7 if i % 2 == 0 else .5), .35*(-1)**i)
            D.add(T + i*s + (sw if i % 2 else 0), shaker(1 if i % 4 == 2 else .45 + .1*rng.uniform()), .19 if b else .13, .3)
        K_(T, .72); K_(T + 2.75*bt, .48)
        if b % 2: K_(T + 1.5*bt, .36)
        D.add(T + 2*bt, snare(), .62)
        if b % 2: D.add(T + 3.75*bt, snare(), .13)
        if b >= nm//2:                                    # strings and high arpeggio lift the second half
            P.add(T, ensemble([v[2] + 12, v[4] + 12], bar, .7, .6, 2200, 4200, 4, .12, .07, 350), .15)
            for i in range(8): L.add(T + i*bt/2, glass([v[2], v[4], v[3], v[4]][i % 4] + 12, 1.6), .035, .5*(-1)**i)
    X.add(m0, boom(2.6), .22)

    # payments: drums fall away, tension holds on the dominant, then the logo
    half = max(1, nb//2)
    for start, n, c in ((0, half, "Gmaj9"), (half, nb - half, "Asus")):
        T = m1 + start*eb; root, v, top = CH[c]; last = start > 0
        P.add(T, ensemble(v, n*eb, .3, .5, 1500 if last else 900, 3200 if last else 1300), .29)
        B.add(T, sub(root, n*eb*.95), .15); X.add(T, air([v[2] + 12, v[4] + 12], n*eb + .5), .5)
        for m in v[:3]: L.add(T, felt(m, 3.5, .55), .19)
        for p, m in top: L.add(T + p*eb, felt(m, 3, .6), .22)
        for i in range(n*4):
            u = (start*4 + i)/(nb*4)
            M.add(T + i*eb/4, pulse(root + 24, .25 + .8*u*u), .06 + .07*u, .3*(-1)**i)
    P.add(m1 + half*eb, ensemble([69, 74, 76], (nb - half)*eb - .12, (nb - half)*eb*.95, .15, 1800, 4800, 4, .12, .07, 350), .27)
    for i in range(min(8, nb*2)): K.add(t1 - (i + 1)*eb/2, kick(), .20*(1 - i/8)**1.3)
    X.add(t1 - min(2.2, half*eb), swell([57, 62, 64, 69, 74], min(2.2, half*eb)), .50)

    # ending logo: arrival, signature, answer, long ring-out
    X.add(t1, boom(4), .55); B.add(t1, sub(38, 3.2), .20); K.add(t1, kick(), .35)
    P.add(t1, ensemble([50,57,62,64,69], outro - 2.4, .05, 2.2, 3000, 1100), .36)
    P.add(t1, ensemble([74, 78, 81], outro - 3.2, .25, 2.4, 3800, 1800, 4, .12, .07, 350), .17)
    for m in (38, 45, 50, 57): L.add(t1, felt(m, 5, .8), .30)
    sig(t1, 1.05); X.add(t1, air([74, 81, 86], 4.6), .7)
    for o, m in ((1.75, 78), (2.15, 76), (2.75, 74)): L.add(t1 + o, felt(m, 3.3, .6), .25); L.add(t1 + o, glass(m + 12), .05, .2)
    for m in (38, 50, 57, 66): L.add(t1 + 2.75, felt(m, 3.3, .55), .20)

    # mix: sidechain, ping-pong delay, hall, glue
    N = len(M.b); duck = np.ones(N)
    for k, g in kicks:
        i = int(k*SR); t = tt(.42); e = 1 - .75*g*np.exp(-t*8)*np.minimum(1, t/.004); duck[i:i+len(t)] = np.minimum(duck[i:i+len(t)], e)
    du = duck[:, None]; dl = np.zeros_like(M.b); q = int(.75*bt*SR); src = filt(M.b*.5 + L.b*.35, "highpass", 500)
    for r in (1, 2, 3, 4): dl[q*r:] += .42**r*src[:-q*r][:, ::(-1)**r]*(1 if r % 2 else .9)
    P.b *= du; M.b *= .35 + .65*du; B.b *= du
    wet = hall(.30*P.b + .55*L.b + .22*M.b + .55*dl + .45*D.b + .55*X.b*[1, 1])
    x = filt(P.b, "highpass", 130) + L.b + M.b + .6*dl + D.b + K.b + B.b + X.b + .62*filt(wet, "highpass", 220)
    x = filt(x, "highpass", 26)
    mid_, side = x.mean(1), (x[:, 0] - x[:, 1])/2         # mono lows, wider highs
    side = filt(side, "highpass", 130); side = side + .25*filt(side, "highpass", 1800, 1)
    x = np.column_stack([mid_ + side, mid_ - side])
    x = x + 1.1*filt(x, "highpass", 2400, 1) - .22*filt(x, "bandpass", [190, 420], 1)
    lvl = np.sqrt(np.maximum(1e-9, sosfilt(butter(1, 5, "lowpass", fs=SR, output="sos"), (x**2).mean(1))))
    th = np.percentile(lvl[:int(total*SR)], 55); x *= (np.maximum(1, lvl/th)**-.4)[:, None]   # 1.7:1 glue
    x = x[:int(round(total*SR))]
    k = int(1.5*SR); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1)/2
    return x, dict(bpm=60/bt, groove=m0, cards_end=m1, end_logo=t1, intro_bpm=240/ib, build_bpm=60/eb), [m0 + i*bar for i in range(nm + 1)]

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
    p.add_argument("--cuts", type=float, nargs="*", default=[], help="feature-card change times")
    p.add_argument("--style", choices=["cinematic", "energetic", "anthem", "inspire", "corporate"], default="cinematic")
    p.add_argument("--lufs", type=float, default=-16)
    p.add_argument("--name", default="music"); p.add_argument("--out", default="out")
    a = p.parse_args(); outro = a.outro or 6 + 2/a.fps
    if a.total < a.intro + outro + 4: p.error("video too short for both logo cards plus a middle")
    os.makedirs(a.out, exist_ok=True); path = f"{a.out}/{a.name}_full_mix.wav"
    if a.style == "energetic": from energetic import score as compose
    elif a.style == "anthem": from anthem import score as compose
    elif a.style == "inspire": from inspire import score as compose
    elif a.style == "corporate": from corporate import score as compose
    else: compose = score
    x, info, grid = compose(a.total, a.intro, outro, a.cuts)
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
    print({k: round(float(v), 3) for k, v in info.items()}, "LUFS/peak", lufs(path))
    print("chord changes:", [round(float(g), 2) for g in grid])

if __name__ == "__main__": main()
