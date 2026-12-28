"""Energetic corporate-tech score (~127 BPM, A major). Used by make_music.py --style corporate.

A syncopated four-note chime is the logo tune and the background's hook. The opening logo leaves
it open (C# B E B), the ending logo resolves it (C# B E A). End-card events are in seconds.
"""
from functools import lru_cache
import numpy as np
from scipy.signal import butter, sosfilt
from make_music import SR, rng, f, tt, filt, Bus, ends, ensemble, boom, air, hall, swell
from anthem import swirl, riser, mallet as _mallet, ICONS, TAGLINE, QR, DEMO, SIGNOFF
from inspire import guitar, drum, felt, glass, pulse, drive, KICK, CLAP, hat, crash

mallet = lru_cache(None)(_mallet)
Q, A_ = (85, 83, 76, 83), (85, 83, 76, 81)
TIMES = (0, .235, .353, .588)

# chord -> (bass, voicing)
CH = {"A": (33, [57, 61, 64, 69, 71]), "F#m": (30, [57, 61, 64, 66, 73]), "D": (38, [57, 62, 64, 66, 73]),
      "E": (28, [56, 59, 64, 66, 71]), "Bm": (35, [54, 59, 62, 66, 69])}
PROG = ["A", "F#m", "D", "E"]
TAIL = {"A": [(2.5, 76), (3, 78), (3.5, 81)], "F#m": [(2.5, 81), (3.25, 78)], "D": [(2.5, 78), (3, 81), (3.5, 83)], "E": [(2.5, 80), (3.25, 83)],
        "Bm": [(2.5, 78), (3.25, 81)]}
STABS = [0, .75, 1.5, 2.5, 3.25]
BASS = [(.5, 0), (.75, 0), (1.25, 0), (1.5, 12), (2.25, 0), (2.5, 0), (3.25, 7), (3.5, 12), (3.75, 0)]


@lru_cache(None)
def blip(m, d=.09):
    """Tiny digital tick: interface-like detail."""
    t = tt(d); w = 2*np.pi*f(m); return ends(np.sin(w*t + 2.2*np.sin(2*w*t)*np.exp(-t*60))*np.exp(-t*45), .001, .01)

@lru_cache(None)
def snap():
    t = tt(.16); n = filt(rng.normal(size=(len(t), 2))*np.exp(-t*55)[:, None], "bandpass", [1500, 5200], 1)
    return ends(n + .35*(np.sin(2*np.pi*1750*t)*np.exp(-t*90))[:, None], .0008, .02)


def score(total, intro, outro, cuts):
    t0, t1 = intro, total - outro; mid = t1 - t0
    n = max(12, round(mid/.4704)); bt = mid/n; s = bt/4; at = lambda b: t0 + b*bt
    c0, c1 = (cuts[0], cuts[-1]) if len(cuts) > 1 else (t0 + .25*mid, t0 + .80*mid)
    d0 = min(max(2*round((c0 - t0)/bt/2), 4), n - 8)
    nm = max(1, min(round((c1 - t0 - d0*bt)/bt/4), (n - d0 - 1)//4)); d1 = d0 + 4*nm; nb = n - d1
    P, L, M, D, K, B, X = (Bus(total) for _ in range(7)); kicks = []
    low = lambda r: r + 12*(r < 31)
    def K_(t, g=.8): K.add(t, KICK, g); kicks.append((t, g))
    def theme(t, notes, g, hold=2.4):
        for i, (o, m) in enumerate(zip(TIMES, notes)):
            p = -.35 + .23*i; d = 2.8 if i == 3 else 1.6
            L.add(t + o, mallet(m), .24*g, p); L.add(t + o, felt(m, d, 1.0), .22*g); L.add(t + o, felt(m - 12, d, .9), .15*g)
            L.add(t + o, glass(m, 2.4), .09*g, -p); M.add(t + o + .5*s, blip(m + 12), .05*g, -p)
        P.add(t + TIMES[3], ensemble([notes[3], notes[3] - 12], hold*.5, .02, hold*.5, 3600, 2400, 6, .13, .05, 300), .17*g)
    def stabs(T, v, g, pts=STABS, syn=0.):
        for p in pts:
            for m in v: L.add(T + p*bt, felt(m + (12 if m < 60 else 0), 1.3, 1.0), .085*g)
            L.add(T + p*bt, felt(v[0], 1.3, .95), .09*g)
            if syn: P.add(T + p*bt, ensemble(v[1:] + [v[1] + 12], .16, .003, .10, 5600, 2600, 5, .14), syn)
    def marimba(T, v, g, steps=16):
        seq = [v[1], v[3], v[4], v[2] + 12, v[3], v[4], v[1] + 12, v[3]]
        for i in range(steps):
            if i % 16 in (5, 12): continue
            L.add(T + i*s, mallet(seq[(i*3) % 8] + 12, .5), g*(1 if i % 4 == 0 else .7), .5*(-1)**i)
    def funk(T, v, g):                                            # tight muted guitar chops
        for i in (1, 3, 6, 9, 11, 14):
            for m in v[2:]: L.add(T + i*s, guitar(m, 1.0, .35), g, )

    # ---- opening logo
    X.add(0, boom(2.4), .42); K.add(0, KICK, .6); X.add(0, swirl(1.6), .42); X.add(0, crash(1.4), .08)
    P.add(0, ensemble([57, 61, 64, 71, 76], intro - .2, .015, .35, 3400, 2600, 5, .13), .32); B.add(0, drive(33, intro - .25), .26)
    for m in (45, 57, 64): L.add(0, felt(m, 2.8, .95), .22)
    theme(0, Q, 1.15)
    for i in range(16): L.add(1.12 + i*.1176, mallet([69, 76, 81, 83][i % 4], .5), .07 + .008*i, .5*(-1)**i)
    for i in range(3, 13): D.add(i*.2352, snap(), .16 if i % 2 else .05)
    for i in range(1, 6): K_(i*.4704, .36 + .04*i)
    X.add(t0 - 1.1, riser(1.1), .16); X.add(t0 - .9, swell([57, 61, 64, 71], .9), .30)

    # ---- first section: snaps, marimba and muted guitar, bass joins halfway
    bars = d0//4; rest = d0 - 4*bars
    for b in range(bars):
        T = at(4*b); c = PROG[b % 4]; root, v = CH[c]; u = (b + 1)/bars; half = b >= bars//2
        P.add(T, ensemble(v, 4*bt, .06, .2, 900 + 900*u, 1300 + 2000*u, 4, .12), .24)
        marimba(T, v, .11 + .03*u); funk(T, v, .05 + .03*u); stabs(T, v, .75 if not half else 1, (0, 1.5) if not half else STABS)
        if half:
            for p, o in BASS: B.add(T + p*bt, drive(low(root) + o, s*1.5), .24)
        B.add(T, drive(low(root), bt*(.45 if half else 3.6)), .20)
        for q in range(4):
            K_(T + q*bt, .46 + .12*u); D.add(T + (q + .5)*bt, hat(.09), .08 + .07*u)
            if q % 2: D.add(T + q*bt, snap(), .42); D.add(T + q*bt, CLAP, .10 + .18*u)
        for i, m in ((10, 93), (11, 88), (13, 95)): M.add(T + i*s, blip(m), .07, .6*(-1)**i)
    if rest:                                                      # spare beats: held chord, fill, tiny gap
        T = at(4*bars); root, v = CH["E"]
        P.add(T, ensemble(v, rest*bt - 1.5*s, .02, .05, 2200, 5200, 5, .13), .30); stabs(T, v, 1, (0, .5, 1, 1.25)); K_(T, .55)
        for i in range(4*rest - 2): D.add(T + i*s, CLAP, .14 + .05*i)
        B.add(T, drive(40, rest*bt*.7), .20)
    rl = min(6, d0); X.add(at(d0 - rl), riser(rl*bt), .20); X.add(at(d0 - 2), swell([56, 59, 64, 71, 76], 2*bt), .36)
    for i in (2, 1): K.add(at(d0) - i*s, drum(38 + i), .28)

    # ---- feature cards
    X.add(at(d0), boom(2), .34)
    for b in range(nm):
        T = at(d0 + 4*b); c = PROG[b % 4] if b < nm - 1 or nm % 4 == 0 else "E"; root, v = CH[c]; r = low(root); hi = b >= min(4, nm//2); top = b >= 8
        P.add(T, ensemble(v, 4*bt, .008, .10, 2800 + 220*b, 3600 + 260*b, 6, .15), .23)
        stabs(T, v, 1.05, STABS, .20 if hi else .13); funk(T, v, .085); marimba(T, v, .10 if not hi else .13)
        B.add(T, drive(r, s*.9), .20)
        for p, o in BASS: B.add(T + p*bt, drive(r + o, s*(.9 if p % .5 else 1.6)), .37)
        for q in range(4):
            K_(T + q*bt, .82); D.add(T + (q + .5)*bt, hat(.12), .24)
            if q % 2: D.add(T + q*bt, CLAP, .54); D.add(T + q*bt, snap(), .25)
        for i, g in ((7, .09), (10, .06), (15, .09)): D.add(T + i*s, CLAP, g)
        for i in range(16): D.add(T + i*s + (.008 if i % 2 else 0), hat(.025), (.11 if i % 2 == 0 else .07)*rng.uniform(.8, 1.1), .35)
        for i, m in ((6, 93), (7, 88), (13, 95), (15, 100)): M.add(T + i*s, blip(m), .075, .7*(-1)**i)
        hook = [(p*s/bt, m) for p, m in zip((0, 2, 3, 5), A_ if b % 2 else Q)] + TAIL[c]
        for p, m in hook:                                         # the logo tune is the hook
            L.add(T + p*bt, felt(m, 1.8, 1.0), .19); L.add(T + p*bt, mallet(m), .13, -.15); L.add(T + p*bt, glass(m, 1.5), .05, .2)
            if hi: P.add(T + p*bt, ensemble([m, m - 12], .24, .005, .20, 5600, 3400, 6, .14, .03, 300), .19)
        if hi: P.add(T, ensemble([v[2] + 12, v[4] + 12], 4*bt, .2, .3, 3000, 5200, 4, .12, .07, 400), .13 + .04*top)
        if b % 4 == 3 or b == nm - 1:
            for i in range(5): D.add(T + 2.75*bt + i*s, CLAP, .10 + .07*i)
            X.add(T + 2*bt, riser(2*bt), .15)
        if b % 4 == 0: X.add(T, crash(), .18)
    for c in cuts[1:-1]:
        q = t0 + round((c - t0)/s)*s; X.add(q, crash(.8), .08); X.add(q - .35, riser(.35), .08); L.add(q, glass(88, 1.8), .06, .3); M.add(q + s, blip(100), .09, -.4)

    # ---- payments: strip back, then climb
    short = nb < 4                                                # no room for a breakdown: climb over the last cards instead
    if short:
        w = 8*bt; X.add(t1 - w, riser(w), .26); X.add(t1 - w/2, swell([56, 59, 64, 71, 76], w/2), .46)
        for i in range(14): D.add(t1 - 4*bt + i*s, CLAP, .10 + .024*i)
    else: X.add(at(d1), boom(2.2), .28); X.add(at(d1), crash(2), .10)
    for b in range(0, nb, 4):
        ln = min(4, nb - b); T = at(d1 + b); last = b + ln == nb; c = "E" if last else ["D", "F#m", "Bm"][(b//4) % 3]; root, v = CH[c]; u = (b + ln)/nb
        L_ = ln*bt - (.09 if last else 0)
        P.add(T, ensemble(v, L_, .03, .10, 1000 + 1800*u, 1500 + 4000*u, 6, .14), .28); B.add(T, drive(low(root), L_*.85), .20)
        X.add(T, air([v[2] + 12, v[4] + 12], ln*bt + .3), .3); stabs(T, v, .9, [p for p in STABS if p < ln]); marimba(T, v, .13 + .05*u, 4*ln)
        if not last:
            for p, m in [(p*s/bt, m) for p, m in zip((0, 2, 3, 5), Q)]: L.add(T + p*bt, felt(m, 2.2, .85), .20)
        for q in range(ln):
            if b: K_(T + q*bt, .60)
            D.add(T + q*bt, snap(), .30 if q % 2 else 0)
    K_(at(d1), .6); rl = min(6, nb)
    for i in range(0 if short else 4*rl - 2):
        if i % 2 == 0 or i >= 2*rl: D.add(at(n - rl) + i*s, CLAP, .08 + .34*i/(4*rl))
    if not short: X.add(at(n - rl), riser(rl*bt), .26); X.add(at(n - min(4, nb)), swell([56, 59, 64, 71, 76], min(4, nb)*bt), .52)
    for i in (3, 2, 1): K.add(t1 - i*s, drum(37 + 2*i), .32)

    # ---- ending logo: groove, one event per on-screen event, tune resolved at the end
    def hit(o, c, g, d):
        root, v = CH[c]; P.add(t1 + o, ensemble(v + [v[2] + 12], d, .005, .12, 5200, 3600, 6, .15), .32*g)
        K_(t1 + o, .76*g); stabs(t1 + o, v, 1.5*g, (0,)); B.add(t1 + o, drive(low(root), d*.95), .28*g)
    X.add(t1, boom(2.8), .46); X.add(t1, crash(2.4), .20); X.add(t1, swirl(1.5), .42)
    hit(0, "A", 1, TAGLINE - .02); theme(t1, Q, 1.2, 1.4)
    for i, m in enumerate((81, 83, 85, 88, 90, 93)): L.add(t1 + ICONS + i*.0588, mallet(m, .5), .26, -.6 + .24*i); M.add(t1 + ICONS + i*.0588, blip(m + 12), .10, -.6 + .24*i)
    for o in (.47, .97): K_(t1 + o, .55); D.add(t1 + o, CLAP if o < .5 else snap(), .38)
    for o in (.235, .72, 1.2, 1.68): D.add(t1 + o, hat(.1), .17)
    hit(TAGLINE, "D", 1.1, QR - TAGLINE - .02); hit(QR, "E", 1.05, DEMO - QR - .03); D.add(t1 + QR, CLAP, .50); L.add(t1 + QR, glass(92, 1.8), .08)
    X.add(t1 + QR, riser(DEMO - QR), .18)
    for i in range(5): D.add(t1 + QR + .11 + i*.106, CLAP, .10 + .06*i)
    F = t1 + DEMO; ring = total - F
    X.add(F, boom(3), .54); X.add(F, crash(2.8), .18); K_(F, .8); D.add(F, CLAP, .42); B.add(F, drive(33, 2.4), .30)
    P.add(F, ensemble([57, 64, 69, 73, 76, 83], ring*.40, .006, ring*.60, 5000, 1600, 6, .14), .38)
    P.add(F, ensemble([76, 81, 85], ring*.35, .06, ring*.62, 3800, 1700, 4, .12, .07, 400), .16)
    for m in (45, 57, 61, 64, 69, 76): L.add(F, felt(m, 3.4, 1.0), .18)
    theme(t1 + SIGNOFF, A_, 1.0, 2.2); X.add(F, air([81, 85, 88], ring), .45)

    # ---- mix
    duck = np.ones(len(M.b))
    for k, g in kicks:
        i = int(k*SR); t = tt(bt*.95); e = 1 - .85*g*np.exp(-t*11)*np.minimum(1, t/.003); duck[i:i+len(t)] = np.minimum(duck[i:i+len(t)], e)
    du = duck[:, None]; dl = np.zeros_like(M.b); q = int(3*s*SR); src = filt(M.b*.6 + L.b*.28, "highpass", 600)
    for r in (1, 2, 3): dl[q*r:] += .36**r*src[:-q*r][:, ::(-1)**r]
    P.b *= du; B.b *= 1.35*du; K.b *= 1.15; D.b *= 1.12; M.b *= .6 + .4*du; L.b *= .86*(.78 + .22*du)
    wet = hall(.19*P.b + .34*L.b + .22*M.b + .45*dl + .20*D.b + .10*filt(K.b, "highpass", 90) + .42*X.b, 2.2)*(.5 + .5*du)
    x = filt(P.b, "highpass", 155) + L.b + M.b + .5*dl + D.b + K.b + B.b + X.b + .5*filt(wet, "highpass", 280)
    x = filt(x, "highpass", 29); m_, sd = x.mean(1), (x[:, 0] - x[:, 1])/2
    sd = filt(sd, "highpass", 140); sd = sd + .3*filt(sd, "highpass", 1800, 1); x = np.column_stack([m_ + sd, m_ - sd])
    x = x + .9*filt(x, "highpass", 2400, 1) - .28*filt(x, "bandpass", [190, 420], 1)
    lvl = np.sqrt(np.maximum(1e-9, sosfilt(butter(1, 6, "lowpass", fs=SR, output="sos"), (x**2).mean(1))))
    x *= (np.maximum(1, lvl/np.percentile(lvl[:int(total*SR)], 50))**-.3)[:, None]
    x = x[:int(round(total*SR))]; k = int(1.1*SR); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1)/2
    return x, dict(bpm=60/bt, beats=n, drop=at(d0), breakdown=at(d1), end_logo=t1, demo_hit=F), [at(d0 + 4*i) for i in range(nm + 1)]
