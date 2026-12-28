"""Inspiring, uplifting tech score (~113 BPM, F major). Used by make_music.py --style inspire.

One theme runs through everything: F C A G. The opening logo states it unresolved (ends on G),
the background develops it, and the ending logo answers it (F C A F). End-card events are timed
to the logo animation, in seconds after the card starts.
"""
from functools import lru_cache
import numpy as np
from scipy.signal import butter, sosfilt
import make_music as mm, energetic as en
from make_music import SR, rng, f, tt, filt, Bus, ends, ensemble, boom, air, hall, swell
from anthem import swirl, riser, ICONS, TAGLINE, QR, DEMO, SIGNOFF

felt, glass, pulse, drive = (lru_cache(None)(g) for g in (mm.felt, mm.glass, mm.pulse, en.drive))
KICK, CLAP, hat, crash = en.kick(), en.clap(), en.hat, en.crash
Q, A_ = (77, 84, 81, 79), (77, 84, 81, 77)                # question / answer
TIMES = (0, .22, .44, .74)

# chord -> (bass, voicing)
CH = {"F": (29, [57, 60, 65, 67, 72]), "C/E": (28, [55, 60, 64, 67, 74]), "Dm": (38, [57, 60, 65, 69, 76]),
      "Bb": (34, [58, 62, 65, 69, 72]), "Gm": (31, [58, 62, 65, 67, 74]), "C": (36, [55, 60, 65, 67, 74])}
PROG = ["F", "C/E", "Dm", "Bb"]
HOOK = {"F": [(0, 77), (.5, 84), (1.5, 81), (2.5, 79)], "C/E": [(0, 76), (.5, 84), (1.5, 79), (2.5, 81), (3.5, 79)],
        "Dm": [(0, 77), (.5, 84), (1.5, 81), (2.5, 79), (3.5, 81)], "Bb": [(0, 77), (.5, 86), (1.5, 84), (2.5, 81), (3.5, 79)],
        "C": [(0, 79), (.5, 84), (1.5, 81), (2.5, 79)], "Gm": [(0, 77), (.5, 82), (1.5, 81), (2.5, 79)]}


@lru_cache(None)
def guitar(m, mute=.5, d=1.3):
    """Clean electric-guitar pluck; mute 0 = ringing, 1 = tight palm mute."""
    t = tt(d); out = np.zeros((len(t), 2))
    for c in (0, 1):
        for k in range(1, 26):
            fk = f(m + (.035 if c else -.03))*k*np.sqrt(1 + .00012*k*k)
            if fk > 9500: break
            a = np.sin(np.pi*k*.17)/k/(1 + (k/11)**2)
            out[:, c] += a*np.sin(2*np.pi*fk*t + .4*c)*np.exp(-t*((1.3 + .30*k) + mute*(7 + 1.1*k)))
    pick = filt(rng.normal(size=len(t))*np.exp(-t*420), "bandpass", [1500, 6000], 1)
    return ends(np.tanh(1.6*out)*.8 + .10*pick[:, None], .0015, .15)

def drum(m, d=.9):
    """Large cinematic tom."""
    t = tt(d); s = np.sin(2*np.pi*(f(m)*t + 1.6*(1 - np.exp(-t*26))))*np.exp(-t*6)
    n = filt(rng.normal(size=len(t))*np.exp(-t*45), "lowpass", 2200)
    return ends(np.tanh(1.5*s) + .30*n, .001, .1)


def score(total, intro, outro, cuts):
    t0, t1 = intro, total - outro; mid = t1 - t0
    nbar = max(4, round(mid/2.1167)); bar = mid/nbar; bt = bar/4; s = bt/4
    c0, c1 = (cuts[0], cuts[-1]) if len(cuts) > 1 else (t0 + .25*mid, t0 + .80*mid)
    b0 = min(max(round((c0 - t0)/bar), 1), nbar - 3); b1 = min(max(round((c1 - t0)/bar), b0 + 1), nbar - 1)
    P, L, M, D, K, B, X = (Bus(total) for _ in range(7)); kicks = []
    low = lambda r: r + 12*(r < 31)
    def K_(t, g=.7): K.add(t, KICK, g); kicks.append((t, g))
    def theme(t, notes, g, hold=2.6):                             # the logo tune
        for i, (o, m) in enumerate(zip(TIMES, notes)):
            p = -.3 + .2*i; last = i == 3
            L.add(t + o, felt(m, 3.0, .95), .27*g); L.add(t + o, felt(m - 12, 2.6, .8), .14*g)
            L.add(t + o, guitar(m, .05, 2.4), .15*g); L.add(t + o, glass(m + 12), .055*g, p)
            P.add(t + o, ensemble([m], hold*.5 if last else .16, .02, hold*.5 if last else .25, 3800, 2600, 6, .12, .05, 300), .15*g)
    def picked(t, v, g, mute, steps=16):                          # dotted, interlocking guitar figure
        seq = [v[0], v[2], v[4], v[2], v[3], v[4], v[2], v[4]]
        for i in range(steps):
            if i % 8 == 7: continue
            L.add(t + i*s, guitar(seq[(i*3) % 8] + (12 if i % 8 == 4 else 0), mute, .9), g*(1 if i % 4 == 0 else .75 if i % 2 == 0 else .58))

    # ---- opening logo: theme as a question while the logo settles
    X.add(0, boom(2.6), .42); X.add(0, swirl(1.7), .42); X.add(0, crash(1.6), .07)
    P.add(0, ensemble([53, 60, 65, 67, 72], intro - .2, .03, .4, 2600, 1900, 5, .12), .34); B.add(0, drive(29, intro - .25), .22)
    for m in (41, 53, 60): L.add(0, felt(m, 3.2, .85), .26)
    theme(0, Q, 1.05); X.add(0, air([77, 84, 91], 2.9), .45)
    for i in range(15): L.add(1.06 + i*s, guitar([65, 72, 77, 79, 72, 77, 84, 79][i % 8], .45, .9), .07 + .008*i)
    X.add(t0 - 1.1, swell([57, 60, 65, 72], 1.1), .34)

    # ---- first section: guitar and piano, opening up bar by bar
    for b in range(b0):
        T = t0 + b*bar; c = PROG[b % 4] if b < b0 - 1 else "Bb"; root, v = CH[c]; u = (b + 1)/b0; last = b == b0 - 1
        P.add(T, ensemble(v, bar, .15, .4, 700 + 900*u, 1000 + 1800*u, 4, .11), .32)
        B.add(T, drive(low(root), bar*.92), .15); X.add(T, air([v[2] + 12, v[4] + 12], bar + .5), .35)
        picked(T, v, .24 + .04*u, .60 - .25*u)
        for m in [root + 12] + v[1:4]: L.add(T, felt(m, 3, .8), .13)
        for m in v[1:4]: L.add(T + 2.5*bt, felt(m, 2, .7), .08)
        for p, m in HOOK[c]:                                      # hint of the theme
            if b >= b0//2 and p < 2: L.add(T + p*bt, felt(m, 2.4, .75), .15)
        if b >= 1:
            for q in (0, 2): K_(T + q*bt, .40 + .1*u)
        if b >= b0//2:
            for i in range(16): D.add(T + i*s, hat(.03), .055 if i % 4 == 2 else .03, .3)
            for q in (1, 3): D.add(T + q*bt, CLAP, .16)
    drop, brk = t0 + b0*bar, t0 + b1*bar
    for i, (o, m) in enumerate(((2, 45), (2.5, 45), (2.75, 43), (3, 41), (3.25, 41), (3.5, 38), (3.75, 36))): K.add(drop - bar + o*bt, drum(m), .22 + .03*i)
    X.add(drop - bar, riser(bar), .17); X.add(drop - bar, swell([58, 62, 65, 72, 77], bar), .42)

    # ---- feature cards: the theme takes flight
    nm = b1 - b0; X.add(drop, boom(2.4), .36)
    for b in range(nm):
        T = drop + b*bar; c = PROG[b % 4] if b < nm - 1 or nm % 4 == 0 else "Bb"; root, v = CH[c]; hi = b >= min(4, nm//2); r = low(root)
        P.add(T, ensemble(v, bar, .03, .15, 2200 + 260*b, 3000 + 300*b, 6, .14), .27)
        for p in (0, 1.5, 2.5, 3.5):
            for m in v[1:]: L.add(T + p*bt, felt(m, 1.8, .95), .10)
            if hi: P.add(T + p*bt, ensemble(v[1:], .30, .005, .16, 5200, 2600, 5, .14), .15)
        picked(T, v, .20, .40 if not hi else .25)
        for i in range(8): B.add(T + i*bt/2, drive(r + (12 if i == 7 else 0), bt*.44), .38 if i % 2 else .27)
        for q in range(4):
            K_(T + q*bt, .82); D.add(T + (q + .5)*bt, hat(.11), .17)
            if q % 2: D.add(T + q*bt, CLAP, .50)
        for i in range(16): D.add(T + i*s + (.006 if i % 2 else 0), hat(.026), (.095 if i % 2 == 0 else .06)*rng.uniform(.8, 1.1), .3)
        for p, m in HOOK[c]:
            L.add(T + p*bt, felt(m, 2.4, 1.0), .19); L.add(T + p*bt, glass(m, 1.8), .06, .2)
            if hi: L.add(T + p*bt, felt(m - 12, 2, .9), .12); P.add(T + p*bt, ensemble([m], .42, .015, .28, 5000, 3200, 6, .13, .05, 300), .20)
        if hi:                                                    # soaring strings, big toms
            P.add(T, ensemble([v[2] + 12, v[4] + 12], bar, .25, .35, 2800, 5000, 5, .12, .08, 380), .19)
            for o, m in ((0, 36), (1.5, 41), (2.75, 41), (3.5, 38)): K.add(T + o*bt, drum(m), .20)
            for i in range(8): M.add(T + i*bt/2, pulse(v[(i*2) % 5] + 12, 1.3, .28), .09, .5*(-1)**i)
        if b % 4 == 3 or b == nm - 1:
            for i in range(4): D.add(T + 3*bt + i*s, CLAP, .10 + .07*i)
            X.add(T + 2*bt, swell([57, 60, 65, 72], 2*bt), .28)
        if b % 4 == 0: X.add(T, crash(), .17)
    for c in cuts[1:-1]:
        q = t0 + round((c - t0)/s)*s; X.add(q, crash(.9), .07); X.add(q - .4, riser(.4), .07)
        L.add(q, glass(89, 2), .06, -.3); L.add(q, glass(96, 2), .035, .3)

    # ---- payments: drop to piano and guitar, then one long climb
    ne = nbar - b1; X.add(brk, boom(2.4), .28); X.add(brk, crash(2), .10)
    for b in range(ne):
        T = brk + b*bar; last = b == ne - 1; c = "C" if last else ["Dm", "Bb", "Gm"][b % 3]; root, v = CH[c]; u = (b + 1)/ne
        P.add(T, ensemble(v, bar - (.08 if last else 0), .1, .15, 900 + 1300*u, 1400 + 3400*u, 5, .13), .27)
        P.add(T, ensemble([v[3] + 12, v[4] + 12], bar - (.08 if last else 0), .5, .15, 1800, 2400 + 2600*u, 4, .12, .07, 380), .10 + .10*u)
        B.add(T, drive(low(root), bar*.88), .18); X.add(T, air([v[2] + 12, v[4] + 12], bar + .3), .4)
        picked(T, v, .16 + .05*u, .55 - .3*u)
        for m in [root + 12] + v[1:]: L.add(T, felt(m, 3, .85), .11)
        for p, m in HOOK[c]: L.add(T + p*bt, felt(m, 2.4, .8), .19)
        if b == 0: K_(T, .6)
        else:
            for q in range(4): K_(T + q*bt, .56)
            for q in range(8): D.add(T + q*bt/2, CLAP, .08 + .14*u*(q/8 + .3))
    for i in range(14): K.add(t1 - bar + i*s, drum(43 if i % 4 else 38), .12 + .014*i); D.add(t1 - bar + i*s, CLAP, .08 + .02*i)
    rl = min(2, ne)*bar; X.add(t1 - rl, riser(rl), .22); X.add(t1 - rl, swell([55, 60, 65, 67, 72], rl), .60)

    # ---- ending logo: the answer, one event per on-screen event
    def stab(o, c, g, d):
        root, v = CH[c]; P.add(t1 + o, ensemble(v + [v[2] + 12], d, .008, .15, 4600, 3400, 6, .14), .33*g)
        B.add(t1 + o, drive(low(root), d*.95), .26*g); K_(t1 + o, .70*g); K.add(t1 + o, drum(36), .26*g)
        for m in v[1:]: L.add(t1 + o, felt(m, 2.4, .95), .13*g)
    X.add(t1, boom(3), .48); X.add(t1, crash(2.6), .19); X.add(t1, swirl(1.5), .42)
    stab(0, "F", 1, TAGLINE - .02); theme(t1, Q, 1.15, 1.6)
    for i, m in enumerate((77, 79, 81, 84, 86, 89)): L.add(t1 + ICONS + i*.055, guitar(m, .35, .8), .30); L.add(t1 + ICONS + i*.055, glass(m + 12, 1.2), .10, -.6 + .24*i)
    for o in (.44, .97): K_(t1 + o, .5)
    for o in (.70, 1.20): D.add(t1 + o, hat(.1), .14)
    stab(TAGLINE, "Bb", 1.1, QR - TAGLINE - .02); stab(QR, "C", 1.0, DEMO - QR - .03)
    D.add(t1 + QR, CLAP, .45); L.add(t1 + QR, glass(91, 1.8), .08); X.add(t1 + QR, riser(DEMO - QR), .15)
    for i in range(5): K.add(t1 + QR + .12 + i*.104, drum(43 - i), .16 + .05*i)
    F = t1 + DEMO; ring = total - F
    X.add(F, boom(3.2), .56); X.add(F, crash(2.8), .17); K_(F, .74); K.add(F, drum(36), .32); B.add(F, drive(29, 2.4), .27)
    P.add(F, ensemble([53, 60, 65, 69, 72, 79], ring*.40, .01, ring*.60, 4600, 1500, 6, .14), .40)
    P.add(F, ensemble([77, 81, 84], ring*.35, .08, ring*.62, 3800, 1700, 5, .12, .08, 380), .20)
    for m in (41, 53, 60, 65, 69, 77): L.add(F, felt(m, 3.4, .95), .18)
    for i, m in enumerate((65, 72, 77, 81)): L.add(F + i*.02, guitar(m, 0, 2.8), .13)
    theme(t1 + SIGNOFF, A_, .95, 2.2); X.add(F, air([77, 84, 89], ring), .5)     # sign-off: theme resolved home

    # ---- mix
    duck = np.ones(len(M.b))
    for k, g in kicks:
        i = int(k*SR); t = tt(bt*.95); e = 1 - .75*g*np.exp(-t*10)*np.minimum(1, t/.003); duck[i:i+len(t)] = np.minimum(duck[i:i+len(t)], e)
    du = duck[:, None]; dl = np.zeros_like(M.b); q = int(3*s*SR); src = filt(M.b*.5 + L.b*.34, "highpass", 600)
    for r in (1, 2, 3): dl[q*r:] += .40**r*src[:-q*r][:, ::(-1)**r]
    P.b *= du; B.b *= du; M.b *= .5 + .5*du; L.b *= .8 + .2*du
    wet = hall(.24*P.b + .42*L.b + .20*M.b + .5*dl + .26*D.b + .12*filt(K.b, "highpass", 90) + .45*X.b, 2.9)*(.55 + .45*du)
    x = filt(P.b, "highpass", 150) + L.b + M.b + .55*dl + D.b + K.b + B.b + X.b + .58*filt(wet, "highpass", 260)
    x = filt(x, "highpass", 28); m_, sd = x.mean(1), (x[:, 0] - x[:, 1])/2
    sd = filt(sd, "highpass", 140); sd = sd + .3*filt(sd, "highpass", 1800, 1); x = np.column_stack([m_ + sd, m_ - sd])
    x = x + .9*filt(x, "highpass", 2400, 1) - .25*filt(x, "bandpass", [190, 420], 1)
    lvl = np.sqrt(np.maximum(1e-9, sosfilt(butter(1, 6, "lowpass", fs=SR, output="sos"), (x**2).mean(1))))
    x *= (np.maximum(1, lvl/np.percentile(lvl[:int(total*SR)], 50))**-.3)[:, None]
    x = x[:int(round(total*SR))]; k = int(1.1*SR); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1)/2
    return x, dict(bpm=60/bt, bars=nbar, drop=drop, breakdown=brk, end_logo=t1, demo_hit=F), [drop + i*bar for i in range(nm + 1)]
