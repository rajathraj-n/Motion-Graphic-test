"""Energetic, inspiring tech score (~127 BPM, D major). Used by make_music.py --style energetic."""
import numpy as np
from scipy.signal import butter, sosfilt
from make_music import (SR, rng, f, tt, filt, Bus, ends, ensemble, felt, glass, pulse, boom, air, hall, swell)

# chord -> (bass note, voicing)
CH = {"G": (31, [55, 59, 62, 66, 69]), "A": (33, [57, 61, 64, 69, 71]), "Bm": (35, [54, 59, 62, 66, 73]),
      "D/F#": (30, [57, 62, 64, 66, 69]), "D": (38, [57, 62, 66, 69, 76]), "Em": (28, [55, 59, 64, 66, 71])}
PROG = ["G", "A", "Bm", "D/F#"]
HOOK = {"G": [(0, 78), (.75, 81), (1.5, 78), (2.5, 74), (3.5, 76)], "A": [(.5, 76), (1.5, 73), (2.5, 76), (3.5, 78)],
        "Bm": [(0, 78), (.75, 81), (1.5, 83), (2.5, 81), (3.5, 78)], "D/F#": [(.5, 76), (1.5, 78), (2.5, 74), (3.5, 74)]}
SIG = [(0, 69), (.5, 74), (1, 76), (1.75, 81)]            # A D E A, in beats: the logo signature
STABS = [0, .75, 1.5, 2.5, 3.25]


def kick():
    t = tt(.34); ph = 2*np.pi*(47*t + 130/38*(1 - np.exp(-t*38)))
    ck = filt(rng.normal(size=len(t))*np.exp(-t*330), "highpass", 1800)
    return ends(np.tanh(2.0*np.sin(ph)*np.exp(-t*10)) + .22*ck, .0006, .04)

def clap():
    t = tt(.30); n = rng.normal(size=(len(t), 2)); e = .55*np.exp(-t*21)
    for o in (0, .010, .021): e = e + np.where(t >= o, np.exp(-(t-o)*240), 0)
    snap = np.sin(2*np.pi*205*t)*np.exp(-t*32)
    return filt(filt(n*e[:, None], "highpass", 850), "lowpass", 9000)*.45 + .32*snap[:, None]

def hat(d):
    t = tt(d + .04); n = rng.normal(size=(len(t), 2))*.5 + rng.normal(size=len(t))[:, None]*.5
    return filt(n*np.exp(-t*3.6/d)[:, None], "bandpass", [6500, 14000], 1)

def crash(d=2.4):
    t = tt(d); return filt(rng.normal(size=(len(t), 2))*np.exp(-t*2.6)[:, None], "bandpass", [3500, 11000], 1)

def tom(m):
    t = tt(.4); return ends(np.sin(2*np.pi*(f(m)*t + 2*(1 - np.exp(-t*30))))*np.exp(-t*9), .001, .05)

def drive(m, d):
    """Bass: clean sub plus a gritty upper layer that reads on small speakers."""
    t = tt(d); w = 2*np.pi*f(m); g = 0
    for k in range(2, 16): g = g + np.sin(w*k*t)/k*np.exp(-t*(2 + .9*k))
    return ends(.85*np.sin(w*t) + .6*np.tanh(1.8*g), .004, .03)


def score(total, intro, outro, cuts):
    t0, t1 = intro, total - outro; mid = t1 - t0
    n = max(8, 2*round(mid/.4704/2)); bt = mid/n; s = bt/4       # even beat count, one constant tempo
    c0, c1 = (cuts[0], cuts[-1]) if len(cuts) > 1 else (t0 + .25*mid, t0 + .80*mid)
    d0 = min(max(2*round((c0 - t0)/bt/2), 2), n - 6)              # drop
    nm = max(1, min(round((c1 - t0 - d0*bt)/bt/4), (n - d0 - 2)//4))   # full-beat bars
    at = lambda b: t0 + b*bt; d1 = d0 + 4*nm; nb = n - d1
    P, L, M, D, K, B, X = (Bus(total) for _ in range(7)); kicks = []
    def K_(t, g=.62): K.add(t, kick(), g); kicks.append((t, g))
    def sig(t, g, o=0):
        for i, (b, m) in enumerate(SIG):
            p = -.3 + .2*i
            L.add(t + b*bt, felt(m + o, 2.4, .95), .27*g); L.add(t + b*bt, glass(m + 12), .09*g, p)
            M.add(t + b*bt, pulse(m, 1.5, .4), .20*g, -p)
    def arp(t, v, br, g, steps=16):
        seq = [v[0], v[2], v[3], v[4], v[2], v[3], v[4], v[1] + 12]
        for i in range(steps):
            M.add(t + i*s, pulse(seq[i % 8] + 12, br, .26), g*(1 if i % 4 == 0 else .72 if i % 2 == 0 else .55), .5*(-1)**i)

    # opening logo: hit, signature, quick pulse, swell into the cut
    X.add(0, boom(2.4), .40); X.add(0, crash(1.8), .10); K.add(0, kick(), .45)
    P.add(0, ensemble(CH["D"][1], intro - .25, .02, .4, 3000, 2400, 5, .13), .36); B.add(0, drive(38, intro - .2), .24)
    for m in (38, 50, 57): L.add(0, felt(m, 2.8, .85), .26)
    sig(0, 1.05)
    for i in range(8, 24): M.add(i*s, pulse([62, 69, 74, 69][i % 4], .5 + i/30, .25), .07 + .006*(i - 8), .4*(-1)**i)
    X.add(t0 - 1.0, swell([57, 64, 69, 74], 1.0), .42)

    # build-up: muted piano rhythm, opening arpeggio, kick from halfway
    chords = ["Bm", "G", "D/F#", "A"]; pick = d0 % 4             # spare beats become the pre-drop fill
    nbars = d0//4; K_(t0, .5); X.add(t0, crash(1.6), .06)
    for b in range(nbars + (1 if pick else 0)):
        T = at(4*b); c = chords[b % 4] if b < nbars else "A"; root, v = CH[c]; u = (4*b)/d0
        L_ = 4 if b < nbars else pick; fill = b >= nbars
        P.add(T, ensemble(v, L_*bt, .08, .3, 700 + 1500*u, 1000 + 2800*u, 4, .11), .24)
        if not fill:
            arp(T, v, .35 + .75*u, .10 + .07*u)
            B.add(T, drive(root, bt*3.8), .15)
            for st in STABS:
                for m in v[1:4]: L.add(T + st*bt, felt(m, 1.6, .6 + .3*u), .085 + .03*u)
            if b >= nbars//2:
                for q in range(4): K_(T + q*bt, .42)
                for q in range(16): D.add(T + q*s, hat(.03), .05 if q % 4 == 2 else .025)
            else: K_(T, .40)
        X.add(T, air([v[2] + 12, v[4] + 12], L_*bt + .5), .35)
    r0 = max(2, min(6, d0 - 2)); tail = pick or 1                 # clap roll, then a breath before the drop
    for i in range(2*(r0 - tail)): D.add(at(d0 - r0) + i*bt/2, clap(), .10 + .30*i/(2*r0))
    for i, m in enumerate((50, 47, 45, 38)): K.add(at(d0 - 1) + i*s, tom(m), .34)
    X.add(at(d0 - min(4, d0)), swell([57, 61, 64, 69, 76], min(4, d0)*bt), .46)

    # main: four-on-the-floor, rolling bass, pumping chords, hook; a new layer every four bars
    for b in range(nm):
        T = at(d0 + 4*b); c = PROG[b % 4]; root, v = CH[c]; full = b >= 4 or nm < 5; top = b >= 8
        P.add(T, ensemble(v, 4*bt, .01, .12, 2600 + 300*min(b, 6), 3600 + 300*min(b, 6), 6, .15), .30)
        for st in STABS:
            P.add(T + st*bt, ensemble(v[1:], .20, .004, .12, 5200, 2200, 4, .13), .20)
            for m in v[1:] : L.add(T + st*bt, felt(m + (12 if m < 60 else 0), 1.5, .95), .085)
        for i in range(16):                                      # bass ducks out of the kick's way
            if i % 4: B.add(T + i*s, drive(root + (12 if i in (7, 14) else 0), s*.92), .30)
        B.add(T, drive(root, s*.9), .18)
        arp(T, v, 1.0 + .06*b, .125)
        for q in range(4):
            K_(T + q*bt, .74); D.add(T + (q + .5)*bt, hat(.13), .22)
            if q % 2: D.add(T + q*bt, clap(), .52)
        for i in range(16): D.add(T + i*s + (.006 if i % 2 else 0), hat(.028), (.11 if i % 2 == 0 else .07)*rng.uniform(.8, 1.1), .3)
        for p, m in HOOK[c]:
            if b >= 2 or nm < 4:
                L.add(T + p*bt, felt(m, 2, .95), .20); L.add(T + p*bt, glass(m, 1.6), .07, .2)
            if full: P.add(T + p*bt, ensemble([m], .30, .008, .22, 5200, 3000, 6, .14, .03, 300), .15)
        if full: P.add(T, ensemble([v[2] + 12, v[4] + 12], 4*bt, .15, .3, 3000, 5000, 4, .12, .07, 400), .12 + .04*top)
        if b % 4 == 3 or b == nm - 1:
            for i in range(4): D.add(T + 3*bt + i*s, clap(), .10 + .07*i)
            X.add(T + 2*bt, swell([57, 64, 69, 73], 2*bt), .24)
        if b % 4 == 0: X.add(T, crash(), .17)
    X.add(at(d0), boom(2), .30)
    for c in cuts[1:-1]:                                         # sparkle on each card, snapped to the nearest 8th
        q = at(0) + round((c - t0)/(bt/2))*bt/2
        X.add(q, crash(.9), .07); L.add(q, glass(86, 2), .06, -.3); L.add(q, glass(93, 2), .035, .3)

    # breakdown and rebuild into the end logo
    X.add(at(d1), boom(2), .24); X.add(at(d1), crash(2), .10)
    segs = [(0, nb//2, "Em"), (nb//2, nb - nb//2, "A")] if nb >= 4 else [(0, nb, "A")]
    for st, ln, c in segs:
        T = at(d1 + st); root, v = CH[c]; last = c == "A"
        P.add(T, ensemble(v, ln*bt, .05, .2, 900 + 900*last, 1700 + 3300*last, 5, .13), .27)
        B.add(T, drive(root, ln*bt*.8), .17); X.add(T, air([v[2] + 12, v[4] + 12], ln*bt + .3), .45)
        for q in np.arange(0, ln, 1.5):
            for m in v[1:]: L.add(T + q*bt, felt(m, 2, .75), .10)
            L.add(T + q*bt, felt(v[int(q/1.5) % 3 + 2] + 12, 2.2, .85), .18)
    seq = [62, 66, 69, 74, 69, 66, 71, 69]
    for i in range(4*nb - 2):
        u = i/(4*nb); M.add(at(d1) + i*s, pulse(seq[i % 8] + (12 if i % 4 == 3 else 0), .4 + 1.3*u*u, .26), .10 + .08*u, .5*(-1)**i)
    for q in range(nb//2, nb - 1): K_(at(d1 + q), .50)
    rl = min(6, nb - 1)
    for i in range(4*rl - 4):                                    # roll: 8ths, then 16ths
        if i % 2 == 0 or i >= 2*rl: D.add(t1 - rl*bt + i*s, clap(), .08 + .34*i/(4*rl))
    for i, m in enumerate((50, 47, 45, 38)): K.add(t1 - bt + i*s, tom(m), .36)
    X.add(t1 - min(6, nb)*bt, swell([57, 61, 64, 69, 76], min(6, nb)*bt), .62)

    # ending logo: arrival, signature twice over a short groove, final hit, ring-out
    X.add(t1, boom(3), .46); X.add(t1, crash(3), .20); hit = 8*bt
    for b, c in ((0, "D"), (4, "G"), (6, "A")):
        T = t1 + b*bt; root, v = CH[c]; ln = 4 if b == 0 else 2
        P.add(T, ensemble(v, ln*bt, .01, .15, 4200, 3400, 6, .15), .30)
        for q in range(2*ln):
            if q % 2: B.add(T + q*bt/2, drive(root, bt*.45), .28)
        for m in v[1:]: L.add(T, felt(m, 2.2, .9), .11)
        arp(T, v, 1.2, .10, 4*ln)
    for q in range(8):
        K_(t1 + q*bt, .66)
        if q < 7: D.add(t1 + (q + .5)*bt, hat(.12), .13)
        if q % 2: D.add(t1 + q*bt, clap(), .42)
    sig(t1, 1.15)
    for b, m in ((4, 78), (4.75, 81), (5.5, 83), (6.5, 81), (7.25, 76)): L.add(t1 + b*bt, felt(m, 2, .95), .24); L.add(t1 + b*bt, glass(m, 2), .08)
    F = t1 + hit; ring = total - F
    X.add(F, boom(3), .48); X.add(F, crash(2.6), .15); K_(F, .6); B.add(F, drive(38, 1.8), .24)
    P.add(F, ensemble([50, 57, 62, 66, 69, 76], ring*.35, .01, ring*.65, 4600, 1500, 6, .14), .38)
    for m in (38, 50, 57, 62, 66, 74, 81): L.add(F, felt(m, 3.2, .9), .20)
    L.add(F, glass(86), .10, .3); L.add(F, glass(93), .05, -.3)

    # mix
    duck = np.ones(len(M.b))
    for k, g in kicks:
        i = int(k*SR); t = tt(bt*.95); e = 1 - .95*g*np.exp(-t*11)*np.minimum(1, t/.003); duck[i:i+len(t)] = np.minimum(duck[i:i+len(t)], e)
    du = duck[:, None]; dl = np.zeros_like(M.b); q = int(3*s*SR); src = filt(M.b*.5 + L.b*.3, "highpass", 600)
    for r in (1, 2, 3): dl[q*r:] += .38**r*src[:-q*r][:, ::(-1)**r]
    P.b *= du; B.b *= du; M.b *= .45 + .55*du; L.b *= .7 + .3*du
    wet = hall(.20*P.b + .38*L.b + .20*M.b + .5*dl + .26*D.b + .45*X.b, 2.6)*(.45 + .55*du)
    x = filt(P.b, "highpass", 150) + L.b + M.b + .55*dl + D.b + K.b + B.b + X.b + .55*filt(wet, "highpass", 260)
    x = filt(x, "highpass", 28); m_, sd = x.mean(1), (x[:, 0] - x[:, 1])/2
    sd = filt(sd, "highpass", 140); sd = sd + .25*filt(sd, "highpass", 1800, 1)
    x = np.column_stack([m_ + sd, m_ - sd])
    x = x + .8*filt(x, "highpass", 2400, 1) - .25*filt(x, "bandpass", [190, 420], 1)
    lvl = np.sqrt(np.maximum(1e-9, sosfilt(butter(1, 6, "lowpass", fs=SR, output="sos"), (x**2).mean(1))))
    x *= (np.maximum(1, lvl/np.percentile(lvl[:int(total*SR)], 50))**-.3)[:, None]
    x = x[:int(round(total*SR))]; k = int(1.1*SR); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1)/2
    return x, dict(bpm=60/bt, beats=n, drop=at(d0), breakdown=at(d1), end_logo=t1, final_hit=F), [at(d0 + 4*i) for i in range(nm + 1)]
