"""High-energy tech anthem (~142 BPM, E major) with logo music timed to the logo animation.
Used by make_music.py --style anthem.

Logo tune: the name's own rhythm. "rack" "nap" = two crisp mallet taps, "ea-sy" = one
rounded tone gliding up. End-card events are in seconds after the card starts.
"""
from functools import lru_cache
import numpy as np
from scipy.signal import butter, sosfilt
import make_music as mm, energetic as en
from make_music import SR, rng, f, tt, filt, Bus, ends, saw, ensemble, boom, air, hall, swell

felt, glass, pulse, drive = (lru_cache(None)(g) for g in (mm.felt, mm.glass, mm.pulse, en.drive))
hat, crash, tom = en.hat, en.crash, en.tom
KICK, CLAP = en.kick(), en.clap()
ICONS, TAGLINE, QR, DEMO, SIGNOFF = .57, 1.45, 1.90, 2.54, 3.45      # measured on the end card
TUNE = [(0, 64), (.20, 71), (.42, 78), (.64, 80)]                    # E B F#>G#

# chord -> (bass, voicing)
CH = {"C#m": (37, [56, 61, 64, 68, 75]), "A": (33, [57, 61, 64, 68, 71]), "E": (28, [56, 59, 64, 66, 71]),
      "B": (35, [54, 59, 63, 66, 73]), "F#m": (30, [57, 61, 64, 66, 73])}
PROG = ["C#m", "A", "E", "B"]
HOOK = {"C#m": [(0, 80), (.75, 83), (1.5, 80), (2.25, 78), (3, 76), (3.5, 78)], "A": [(0, 80), (.75, 83), (1.5, 85), (2.5, 83), (3.5, 80)],
        "E": [(0, 78), (.75, 80), (1.5, 83), (2.25, 80), (3, 78), (3.5, 76)], "B": [(0, 78), (.75, 75), (1.5, 78), (2.5, 80), (3.25, 83)]}
GATE = [0, .75, 1.5, 2, 2.75, 3.5]


def mallet(m, d=1.1):
    t = tt(d); w = 2*np.pi*f(m)
    x = np.sin(w*t)*np.exp(-t*5) + .38*np.sin(3.93*w*t)*np.exp(-t*22) + .12*np.sin(9.2*w*t)*np.exp(-t*60)
    return ends(x + .25*filt(rng.normal(size=len(t))*np.exp(-t*220), "bandpass", [700, 5000], 1), .001, .1)

def easy(m0, m1, glide, d):
    """Round, warm lead that slides from m0 to m1: the soft curve around the word 'easy'."""
    t = tt(d); u = np.clip((t - glide + .09)/.09, 0, 1); u = u*u*(3 - 2*u); out = np.zeros((len(t), 2))
    for c in (0, 1):
        for det in (-.07, .06):
            m = m0 + (m1 - m0)*u + det*(1 if c else -1) + .05*np.sin(2*np.pi*5.2*t)*np.clip((t - glide - .3)/.5, 0, 1)
            ph = 2*np.pi*np.cumsum(f(m))/SR
            out[:, c] += np.sin(ph) + .30*np.sin(2*ph) + .16*np.sin(3*ph)*np.exp(-t*2) + .06*np.sin(4*ph)
    return ends(out*.4*(np.exp(-t*.9)*np.minimum(1, t/.018))[:, None], .002, .5)

def swirl(d):
    """Airy sweep that circles the stereo field and settles, like the outline shape settling."""
    t = tt(d); p = t/d; n = rng.normal(size=len(t)); a = 2*np.pi*1.25*(1 - (1 - p)**2)
    x = filt(n, "bandpass", [2600, 7000], 1)*(1 - p)**2 + filt(n, "bandpass", [700, 2200], 1)*p*(1 - p)*2
    x = x*np.minimum(1, t/.02)*(1 - p)
    return np.column_stack([x*(.55 + .45*np.cos(a)), x*(.55 - .45*np.cos(a))])

def riser(d):
    t = tt(d); p = t/d; n = rng.normal(size=(len(t), 2)); out = 0
    for i, c in enumerate((500, 1100, 2400, 5000)): out = out + filt(n, "bandpass", [c*.7, c*1.4], 1)*np.exp(-((p*3.3 - i)/.8)**2)[:, None]
    tone = saw(f(52 + 24*p**1.6)); tone = filt(tone, "lowpass", 2600)[:, None]*.22
    return (out + tone)*(p**2)[:, None]*np.minimum(1, (d - t)/.015)[:, None]

def chop(m, d=.24):
    """Synthetic vowel stab (saw through 'ah' formants)."""
    t = tt(d); x = saw(f(m) + 0*t) + saw(f(m + .08) + 0*t); y = 0
    for fc, g in ((760, 1), (1180, .7), (2750, .35)): y = y + g*filt(x, "bandpass", [fc*.88, fc*1.13], 1)
    return ends(y*np.exp(-t*6), .008, .05)


def score(total, intro, outro, cuts):
    t0, t1 = intro, total - outro; mid = t1 - t0
    nbar = max(4, round(mid/1.6933)); bar = mid/nbar; bt = bar/4; s = bt/4
    c0, c1 = (cuts[0], cuts[-1]) if len(cuts) > 1 else (t0 + .25*mid, t0 + .80*mid)
    b0 = min(max(round((c0 - t0)/bar), 1), nbar - 3); b1 = min(max(round((c1 - t0)/bar), b0 + 1), nbar - 1)
    P, L, M, D, K, B, X = (Bus(total) for _ in range(7)); kicks = []
    def K_(t, g=.74): K.add(t, KICK, g); kicks.append((t, g))
    def arp(t, v, br, g, steps):
        seq = [v[0], v[2], v[3], v[4], v[3], v[2], v[4], v[1] + 12]
        for i in range(steps):
            M.add(t + i*s, pulse(seq[i % 8] + 12, round(br, 1), .24), g*(1 if i % 4 == 0 else .74 if i % 2 == 0 else .58), .55*(-1)**i)
    def tune(t, g, hold):
        for i, (o, m) in enumerate(TUNE):
            if i < 2:                                             # "rack" "nap": crisp taps
                L.add(t + o, mallet(m), .52*g, -.25 + .35*i); L.add(t + o, mallet(m + 12), .26*g, .25 - .35*i)
                L.add(t + o, felt(m, 2, .95), .20*g)
            else: L.add(t + o, glass(m + 12, 2.4), .07*g, -.3 + .6*(i - 2)); L.add(t + o, felt(m, 2.4, .8), .16*g)
        a, b = TUNE[2], TUNE[3]
        L.add(t + a[0], easy(a[1], b[1], b[0] - a[0], hold), .50*g); L.add(t + b[0], easy(83, 83, .1, hold - .2), .15*g)

    # ---- opening logo: on screen from frame 0, shrinks and settles, tagline fades in by 0.3 s
    X.add(0, boom(2.2), .42); K.add(0, KICK, .6); X.add(0, swirl(1.7), .55); X.add(0, crash(1.4), .08)
    P.add(0, ensemble([52, 59, 64, 66, 71], intro - .2, .02, .3, 3600, 3000, 6, .14), .38); B.add(0, drive(28, intro - .25), .24)
    for m in (40, 52, 59): L.add(0, felt(m, 2.8, .9), .22)
    tune(0, 1.1, 2.2)
    for i, m in enumerate((83, 88, 90, 95)): L.add(1.25 + i*.11, glass(m, 1.6), .045, -.4 + .27*i)      # settle sparkle
    for i in range(20):                                           # quick pulse keeps the card alive
        M.add(.85 + i*.1058, pulse([64, 71, 76, 71, 78, 71, 76, 80][i % 8], round(.6 + i*.05, 1), .24), .10 + .008*i, .5*(-1)**i)
    for i in range(1, 7): K_(i*.4233, .34 + .04*i)
    X.add(t0 - 1.2, riser(1.2), .22); X.add(t0 - .9, swell([56, 61, 64, 71], .9), .32)

    # ---- build: already moving on the first bar
    for b in range(b0):
        T = t0 + b*bar; c = PROG[b % 4] if b < b0 - 1 else "B"; root, v = CH[c]; u = (b + 1)/b0; last = b == b0 - 1
        P.add(T, ensemble(v, bar, .02, .15, 900 + 1600*u, 1300 + 3000*u, 5, .13), .19)
        arp(T, v, .6 + .7*u, .10 + .05*u, 16 if not last else 12)
        for g in GATE:
            if last and g > 2: continue
            for m in v[1:]: L.add(T + g*bt, felt(m, 1.3, .9), .075 + .03*u)
        for i in range(8 if not last else 4): B.add(T + i*bt/2, drive(root + 12*(root < 31), bt*.42), .20)
        for q in range(4 if not last else 2):
            K_(T + q*bt, .42 + .12*u); D.add(T + (q + .5)*bt, hat(.10), .10 + .06*u)
            if b >= 1 and q % 2: D.add(T + q*bt, CLAP, .22 + .15*u)
        if b >= b0//2 and not last:
            for i in range(16): D.add(T + i*s, hat(.025), .06 if i % 2 == 0 else .04, .3)
    drop, brk = t0 + b0*bar, t0 + b1*bar
    for i in range(12): D.add(drop - bar + i*s, CLAP, .10 + .025*i)                                   # snare rush, then a gap
    X.add(drop - 2*bar, riser(2*bar), .24); X.add(drop - bar, swell([59, 63, 66, 71, 76], bar), .45)
    for i, m in enumerate((52, 47, 42)): K.add(drop - 3*s + i*s, tom(m), .38)
    X.add(t0, crash(1.6), .10)

    # ---- drop: feature cards
    nm = b1 - b0; X.add(drop, boom(2), .34)
    for b in range(nm):
        T = drop + b*bar; c = PROG[b % 4] if b < nm - 1 or nm % 4 == 0 else "B"; root, v = CH[c]; hi = b >= 4 or nm < 5; top = b >= 8
        P.add(T, ensemble(v, bar, .006, .08, 3400 + 250*min(b, 8), 4200 + 250*min(b, 8), 6, .16), .25)
        for g in GATE:
            P.add(T + g*bt, ensemble(v[1:] + [v[1] + 12], .17, .003, .10, 6500, 2800, 5, .15), .25)
            for m in v[1:]: L.add(T + g*bt, felt(m + 12*(m < 60), 1.2, 1.0), .07)
        r = root + 12*(root < 30)
        for q in range(4):                                       # galloping bass between the kicks
            for i, g in ((1, .24), (2, .36), (3, .28)): B.add(T + q*bt + i*s, drive(r + (12 if (q, i) in ((1, 3), (3, 2)) else 0), s*.9), g)
            K_(T + q*bt, .80); D.add(T + (q + .5)*bt, hat(.12), .26)
            if q % 2: D.add(T + q*bt, CLAP, .60)
        for i, g in ((7, .10), (9, .13), (15, .10)): D.add(T + i*s, CLAP, g)                       # break-style ghosts
        for i in range(16): D.add(T + i*s, hat(.024), (.12 if i % 2 == 0 else .08)*rng.uniform(.8, 1.1), .35)
        arp(T, v, 1.3 + .05*b, .13, 16)
        for p, m in HOOK[c]:
            L.add(T + p*bt, felt(m, 1.8, 1.0), .17); L.add(T + p*bt, glass(m, 1.4), .06, .2)
            P.add(T + p*bt, ensemble([m] + ([m - 12] if hi else []), .26, .004, .20, 6500, 3600, 6, .15, .03, 300), .20 if hi else .13)
        if hi:
            for p, m in ((.5, v[3] + 12), (1.25, v[4]), (2.5, v[3] + 12), (3.75, v[2] + 12)): M.add(T + p*bt, chop(m), .26, .45*(-1)**int(p*4))
            P.add(T, ensemble([v[2] + 12, v[3] + 12], bar, .12, .2, 3600, 5600, 4, .12, .07, 400), .12 + .05*top)
        if top:
            for q in range(8): D.add(T + q*bt/2, hat(.22), .08, -.35)
        if b % 4 == 3 or b == nm - 1:
            for i in range(6): D.add(T + 2.5*bt + i*s, CLAP, .10 + .06*i)
            X.add(T, riser(bar), .13)
        if b % 4 == 0: X.add(T, crash(), .20)
    for c in cuts[1:-1]:                                         # accent on each card change, nearest 16th
        q = t0 + round((c - t0)/s)*s; X.add(q, crash(.8), .09); X.add(q - .35, riser(.35), .10)
        L.add(q, glass(88, 1.8), .06, -.3); L.add(q, glass(95, 1.8), .04, .3)

    # ---- payments: half-time breath, then an all-in climb to the logo
    X.add(brk, boom(2.2), .32); X.add(brk, crash(2), .12); ne = nbar - b1
    for b in range(ne):
        T = brk + b*bar; c = "B" if b == ne - 1 else ["A", "C#m", "F#m"][b % 3]; root, v = CH[c]; u = (b + 1)/ne; last = b == ne - 1
        P.add(T, ensemble(v, bar - (.09 if last else 0), .02, .10, 1000 + 1800*u, 1500 + 4200*u, 6, .14), .26)
        B.add(T, drive(root + 12*(root < 31), bar*.85), .19); X.add(T, air([v[2] + 12, v[4] + 12], bar + .3), .35)
        for g in GATE:
            for m in v[1:]: L.add(T + g*bt, felt(m, 1.5, .85), .08)
        arp(T, v, .5 + 1.1*u*u, .13 + .06*u, 16)
        for q in range(4):
            if b >= ne/2: K_(T + q*bt, .60)
            elif q == 0: K_(T, .60)
        if b < ne/2: D.add(T + 2*bt, CLAP, .45)
        elif not last:
            for i in range(8): D.add(T + i*bt/2, CLAP, .16 + .02*i)
    for i in range(14): D.add(t1 - bar + i*s, CLAP, .20 + .022*i)
    rl = min(3, ne)*bar; X.add(t1 - rl, riser(rl), .30); X.add(t1 - bar, swell([59, 63, 66, 71, 76], bar), .55)
    K.add(t1 - 2*s, tom(47), .40); K.add(t1 - s, tom(42), .42)

    # ---- ending logo, one musical event per on-screen event
    def stab(o, c, g, d):
        root, v = CH[c]; P.add(t1 + o, ensemble(v + [v[1] + 12], d, .005, .12, 6000, 3800, 6, .16), .32*g)
        B.add(t1 + o, drive(root + 12*(root < 31), d*.95), .27*g); K_(t1 + o, .74*g)
        for m in v[1:]: L.add(t1 + o, felt(m, 2, .95), .12*g)
    X.add(t1, boom(2.6), .46); X.add(t1, crash(2.4), .22); X.add(t1, swirl(1.5), .50)                 # logo + orange waves
    stab(0, "E", 1, TAGLINE - .02); tune(t1, 1.2, 1.5)
    for i, m in enumerate((76, 78, 80, 83, 85, 88)): L.add(t1 + ICONS + i*.055, mallet(m + 12, .5), .17, -.6 + .24*i)   # six icons
    stab(TAGLINE, "A", 1.15, QR - TAGLINE - .02)                                                      # tagline
    stab(QR, "B", .95, DEMO - QR - .03); D.add(t1 + QR, CLAP, .50); L.add(t1 + QR, glass(90, 1.6), .08)  # QR + button
    for i in range(6): D.add(t1 + QR + .11 + i*.0885, CLAP, .10 + .05*i)
    X.add(t1 + QR, riser(DEMO - QR), .22)
    for o in (.42, .84, 1.27): K_(t1 + o, .55)
    for o in (.21, .63, 1.05, 1.66): D.add(t1 + o, hat(.11), .18)
    D.add(t1 + .42, CLAP, .40); D.add(t1 + 1.27, CLAP, .40)
    F = t1 + DEMO; ring = total - F                                                                    # "Book a demo": resolve
    X.add(F, boom(3), .54); X.add(F, crash(2.8), .20); K_(F, .78); D.add(F, CLAP, .40); B.add(F, drive(28, 2.2), .28)
    P.add(F, ensemble([52, 59, 64, 68, 71, 78], ring*.40, .006, ring*.60, 5600, 1600, 6, .15), .38)
    P.add(F, ensemble([76, 80], ring*.35, .05, ring*.6, 4200, 1800, 4, .12, .07, 400), .16)
    for m in (40, 52, 59, 64, 68, 76): L.add(F, felt(m, 3.4, .95), .17)
    tune(t1 + SIGNOFF, .80, 1.9)                                                                       # sign-off: the name once more
    X.add(F, air([76, 83, 88], ring), .5)

    # ---- mix
    duck = np.ones(len(M.b))
    for k, g in kicks:
        i = int(k*SR); t = tt(bt*.95); e = 1 - .95*g*np.exp(-t*12)*np.minimum(1, t/.003); duck[i:i+len(t)] = np.minimum(duck[i:i+len(t)], e)
    du = duck[:, None]; dl = np.zeros_like(M.b); q = int(3*s*SR); src = filt(M.b*.5 + L.b*.28, "highpass", 600)
    for r in (1, 2, 3): dl[q*r:] += .36**r*src[:-q*r][:, ::(-1)**r]
    P.b *= du; B.b *= du; M.b *= .5 + .5*du; L.b *= .75 + .25*du
    wet = hall(.17*P.b + .36*L.b + .18*M.b + .45*dl + .20*D.b + .40*X.b, 2.3)*(.45 + .55*du)
    x = filt(P.b, "highpass", 160) + L.b + M.b + .5*dl + D.b + K.b + B.b + X.b + .5*filt(wet, "highpass", 280)
    x = filt(x, "highpass", 29); m_, sd = x.mean(1), (x[:, 0] - x[:, 1])/2
    sd = filt(sd, "highpass", 140); sd = sd + .3*filt(sd, "highpass", 1800, 1); x = np.column_stack([m_ + sd, m_ - sd])
    x = x + .8*filt(x, "highpass", 2400, 1) - .25*filt(x, "bandpass", [190, 420], 1)
    lvl = np.sqrt(np.maximum(1e-9, sosfilt(butter(1, 6, "lowpass", fs=SR, output="sos"), (x**2).mean(1))))
    x *= (np.maximum(1, lvl/np.percentile(lvl[:int(total*SR)], 50))**-.3)[:, None]
    x = x[:int(round(total*SR))]; k = int(1.0*SR); x[-k:] *= (np.cos(np.linspace(0, np.pi, k))[:, None] + 1)/2
    return x, dict(bpm=60/bt, bars=nbar, drop=drop, breakdown=brk, end_logo=t1, demo_hit=F), [drop + i*bar for i in range(nm + 1)]
