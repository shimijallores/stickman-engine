"""Doomsday (Earth kicked out) SFX: sparse, every event tied to the picture (times from engine3d/dmvo/events.json).
Beds (one at a time): space hush / sunny terrace air / cold wind / farm wind / underwater rumble / bunker hum / dead-still ice.
Events: slingshot band stretch + release twang, launch whoosh, planet fly-bys, dive whoosh, tinny headphone beat, pigeons,
coin glint, dry crop rustle, snow gust, star sparkle, LED ticks + beep, ice cracks, plunge, heat swell, bunker heater + geiger ticks,
ice-sheet groan, air-snow tinkles, plunge through the ice, vent rumble.
usage: python sfx_doomsday.py <events.json> <out.wav>
"""
import sys, json, numpy as np
from scipy.signal import butter, sosfilt
from sfxlib import Mix, write_wav, SR
ev = json.load(open(sys.argv[1])); T, WS, WE = ev["T"], ev["WS"], ev["WE"]; D = ev["T_END"] + 0.4
rng = np.random.default_rng(11); mix = Mix(D, rt60=1.3)
def N(d): return rng.standard_normal(int(d * SR))
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
def env(n, att, dec): t = np.arange(n) / SR; return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def sine(f, d, ph=0): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f * t + ph)
def sweep(f0, f1, d): t = np.arange(int(d * SR)) / SR; f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def norm(x): return x / max(1e-9, np.max(np.abs(x)))
def win(n, a, b): x = np.ones(n); a = int(a * SR); b = int(b * SR); x[:a] = np.linspace(0, 1, a) if a else 1; x[n - b:] = np.linspace(1, 0, b) if b else 1; return x
def add(t, x, db, pan=0.0, send=0.12): mix.add(t, x, db, pan, send)
def bed(t0, t1, x_fn, db, send=0.05, fa=0.6, fb=0.6):
    d = t1 - t0; x = x_fn(d); x = norm(x) * win(len(x), fa, fb); add(t0, x, db, 0.0, send)
def whoosh(d, f0, f1, bright=1.0):
    n = int(d * SR); x = N(d); fc = np.geomspace(f0, f1, n); y = np.zeros(n); s = 0.0; a = np.exp(-2 * np.pi * fc / SR)
    for i in range(n): s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    sh = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6; return norm(y * sh) * bright
def bell(f, d, dec):
    n = int(d * SR); x = sum(sine(f * k, d) * env(n, 0.002, dec / k ** 0.7) / k for k in (1, 2.01, 2.76, 4.07, 5.4)); return norm(x)
def crack(): d = 0.5; n = int(d * SR); x = hp(N(d), 1500) * env(n, 0.0004, 0.012) + bp(N(d), 200, 900) * env(n, 0.002, 0.15) * 0.5; return norm(x)
def creak(d=0.6):
    n = int(d * SR); t2 = np.arange(n) / SR; f = 70 + 25 * np.sin(2 * np.pi * 3 * t2); ph = np.cumsum(f) / SR; x = np.sign(np.sin(2 * np.pi * ph)) * 0.5 + np.sin(2 * np.pi * ph * 3) * 0.3
    return norm(bp(x, 120, 1800) * env(n, 0.05, 0.3))
def bubbles(d, rate):
    x = np.zeros(int(d * SR))
    for k in range(int(d * rate)): i = rng.integers(0, len(x) - 4000); f0 = rng.uniform(500, 1400); s = sweep(f0, f0 * 1.8, 0.06) * env(int(0.06 * SR), 0.002, 0.02); x[i:i + len(s)] += s * rng.uniform(0.3, 1)
    return norm(lp(x, 2500))
space = lambda d: lp(N(d), 120, 4) + sine(55, d) * 0.2 + sine(82.5, d) * 0.08
wind = lambda d: lp(N(d), 700) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.17 * np.arange(int(d * SR)) / SR) ** 2) + hp(N(d), 4000) * 0.1

# ---------------- beds
bed(0, T["dive"] + 0.2, space, -31, 0.2, 0.3, 0.3)
bed(T["dive"] + 0.3, T["m1"] + 0.3, lambda d: lp(N(d), 500) * 0.8 + bp(N(d), 2000, 6000) * 0.04, -33)            # sunny terrace air
bed(T["m1"], T["farm"], wind, -32)                                                                               # it turns cold
bed(T["farm"], T["y1"], lambda d: wind(d) * 1.2 + bp(N(d), 2500, 7000) * 0.06, -28)                                # wind over the dead field
bed(T["y1"], T["freeze1"] + 0.6, wind, -30)                                                                      # night wind
bed(T["hole"] + 0.2, T["bunk"], lambda d: lp(N(d), 160, 4) + sine(41, d) * 0.15, -25, 0.1)                       # under the ice
bed(T["bunk"], T["k10"], lambda d: sine(60, d) * 0.5 + sine(120, d) * 0.25 + lp(N(d), 200) * 0.4, -29, 0.08)     # bunker heater hum
bed(T["k10"], T["plunge"] + 0.6, lambda d: lp(N(d), 260) * 0.6 + hp(N(d), 5000) * 0.05, -34, 0.3)                 # dead-still ice age
bed(T["plunge"] + 0.8, T["zeb0"] + 0.1, lambda d: lp(N(d), 160, 4) + sine(41, d) * 0.15, -24, 0.1, 0.8, 0.4)       # deep sea
bed(T["zeb0"], D - 0.1, lambda d: sine(60, d) * 0.35 + lp(N(d), 220) * 0.5 + bp(N(d), 3000, 8000) * 0.03, -30, 0.15, 0.3, 1.6)  # the old bunker, millions of years on

# ---------------- slingshot: rubber stretch creak during the pull, release twang + snap, launch whoosh
d = T["release"] - 0.25; n = int(d * SR); tt = np.arange(n) / SR; f = 140 + 260 * (tt / d) ** 1.5; ph = np.cumsum(f) / SR
st = (np.sin(2 * np.pi * ph) * 0.5 + np.sign(np.sin(2 * np.pi * ph * 0.5)) * 0.15) * (0.4 + 0.6 * (tt / d)) * (1 + 0.3 * np.sin(2 * np.pi * 9 * tt))
add(0.25, norm(bp(st, 150, 2200)) * win(n, 0.2, 0.02), -19, -0.1, 0.15)
d = 1.4; n = int(d * SR); tw = sweep(110, 70, d) * env(n, 0.002, 0.35) + 0.5 * sweep(220, 150, d) * env(n, 0.002, 0.2) + hp(N(d), 1200) * env(n, 0.0005, 0.01) * 1.2
add(T["release"], norm(tw), -9, 0.0, 0.3)
add(T["release"] + 0.03, whoosh(1.4, 250, 3200), -12, 0.2, 0.25)
for tc, pan in ((WS[10] - 0.5, -0.6), (WS[13] - 0.4, 0.6)): add(tc, whoosh(1.6, 150, 700, 0.9), -17, pan, 0.3)   # banded giant, ringed giant fly-bys
add(T["dive"] - 0.15, whoosh(0.9, 3000, 250), -12, 0.2, 0.25)

# ---------------- terrace day: tinny headphone beat (Maya), glass squeak (Otto); pigeons leave when it turns cold
def tinny(d):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 2.68)):
        i = int(k / 2.68 * SR); s = (hp(N(0.03), 3000) * env(int(0.03 * SR), 0.001, 0.008)) if k % 2 else (bp(sine(180, 0.06), 150, 3000) * env(int(0.06 * SR), 0.001, 0.02)); x[i:i + len(s)] += s[: len(x) - i]
    return norm(bp(x, 900, 6000))
add(T["dive"] + 0.4, tinny(T["m1"] + 0.6 - T["dive"] - 0.4) * win(int((T["m1"] + 0.6 - T["dive"] - 0.4) * SR), 0.3, 0.5), -27, -0.35, 0.05)
d = 0.35; n = int(d * SR); sq = sweep(1800, 2600, d) * env(n, 0.02, 0.12); add(WS[21] + 0.1, norm(sq), -28, 0.35, 0.1)
def flap(d=0.5):
    x = np.zeros(int(d * SR))
    for k in range(7): i = int(k * 0.065 * SR); s = bp(N(0.05), 400, 2600) * env(int(0.05 * SR), 0.003, 0.012); x[i:i + len(s)] += s * (1 - k / 9)
    return norm(x)
for i in range(3): add(T["m1"] + 0.5 + 0.15 * i, flap(), -24, [-0.5, -0.4, 0.5][i], 0.12)

# ---------------- coin glint, farm (dry rustle + snow gust), the sun becomes a star
add(T["coin"] - 0.05, bell(2350, 1.4, 0.5), -21, 0.25, 0.25)
d = 1.6; n = int(d * SR); rs = bp(N(d), 2500, 8000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * np.arange(n) / SR))) * win(n, 0.2, 0.6); add(T["farm"] + 0.1, norm(rs), -24, -0.2, 0.08)
add(T["snowF"] - 0.2, norm(bp(N(1.6), 300, 2500) * np.sin(np.pi * np.linspace(0, 1, int(1.6 * SR))) ** 2), -18, 0.0, 0.2)
for k, tt in enumerate((WS[57] - 0.1, WS[57] + 0.12, WS[57] + 0.3)): add(tt, bell(2900 + 420 * k, 1.8, 0.7), -25 - 2 * k, -0.2 + 0.2 * k, 0.4)

# ---------------- LED countdown + beep
def tick(): d = 0.025; n = int(d * SR); return norm(sine(3100, d) * env(n, 0.0005, 0.005))
for tt in ev["ticks"]: add(tt, tick(), -30, 0.2, 0.05)
beep = np.concatenate([sine(1760, 0.11) * win(int(0.11 * SR), 0.004, 0.02), np.zeros(int(0.07 * SR)), sine(1760, 0.16) * win(int(0.16 * SR), 0.004, 0.05)]); add(WE[62] - 0.1, norm(beep), -22, 0.2, 0.12)

# ---------------- sea freezing, plunge through the hole, heat swell
add(WS[63] - 0.1, whoosh(2.0, 400, 1800), -17, 0.3, 0.2)
for tt, pan in ((T["freeze0"] + 0.3, -0.4), (T["freeze0"] + 1.0, 0.5), (T["freeze0"] + 1.6, -0.2)): add(tt, crack(), -17, pan, 0.4)
add(T["freeze0"] + 0.6, creak(), -22, 0.3, 0.3)
d = 1.2; n = int(d * SR); spl = bp(N(d), 300, 4000) * env(n, 0.005, 0.12) + lp(N(d), 250) * env(n, 0.01, 0.35); add(T["hole"] + 0.3, norm(spl), -12, 0.0, 0.25)
add(T["hole"] + 0.35, bubbles(1.6, 18), -20, 0.0, 0.3)
d = 2.4; n = int(d * SR); sw = lp(N(d), 180, 4) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 + sine(62, d) * 0.3 * np.sin(np.pi * np.linspace(0, 1, n)); add(T["heat"], norm(sw), -18, 0.0, 0.3)

# ---------------- bunker: heater roar swell on the cut, geiger ticks at "nuclear"
d = 1.2; n = int(d * SR); add(T["bunk"], norm(lp(N(d), 400) * env(n, 0.05, 0.5)), -18, -0.2, 0.15)
gt = WS[89] - 0.1
for k in range(14): add(gt + k * 0.12 + rng.uniform(0, 0.08), norm(hp(N(0.01), 2000) * env(int(0.01 * SR), 0.0003, 0.002)), -24 + rng.uniform(-3, 0), 0.35, 0.05)

# ---------------- 10,000 years: the ice sheet rises with a deep groan; air freezes: glassy tinkles as it falls
d = T["bury1"] - T["bury0"] + 0.8; n = int(d * SR); gr = lp(N(d), 90, 4) + sweep(38, 30, d) * 0.6; add(T["bury0"], norm(gr) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.2, -16, 0.0, 0.35)
for tt, pan in ((T["bury0"] + 0.7, -0.4), (T["bury0"] + 1.9, 0.4)): add(tt, creak(0.9), -20, pan, 0.35)
for k in range(16): add(T["airSnow"] - 0.3 + k * 0.17 + rng.uniform(0, 0.1), bell(rng.uniform(3500, 5200), 0.7, 0.15), -32 + rng.uniform(-3, 0), rng.uniform(-0.7, 0.7), 0.5)

# ---------------- plunge through the ice to the vents; vents rumble; a few bubbles from the worms
add(T["plunge"] + 0.2, whoosh(1.2, 2500, 200), -13, 0.0, 0.3)
d = 1.0; n = int(d * SR); add(WS[113] - 0.05, norm(lp(N(d), 300) * env(n, 0.005, 0.25) + sine(48, d) * env(n, 0.005, 0.4)), -14, 0.0, 0.3)
d = T["zeb0"] + 0.2 - WS[114]; n = int(d * SR); vr = lp(N(d), 90, 4) + bp(N(d), 1500, 6000) * 0.08 * (1 + 0.4 * np.sin(2 * np.pi * 0.7 * np.arange(n) / SR)); add(WS[114], norm(vr) * win(n, 0.8, 0.3), -19, 0.1, 0.2)
add(WS[118], bubbles(3.0, 4), -26, -0.3, 0.3)

# ---------------- life thrives: a warm rising pad; the bunker flash; fungus shimmer; Zeb's footsteps and a friendly "bloop" with the wave
d = 2.4; n = int(d * SR); pad = (sine(196, d) + 0.6 * sine(294, d) + 0.4 * sine(392.5, d)) * np.minimum(1, np.arange(n) / SR / 0.9) * np.exp(-np.arange(n) / SR / 1.6); add(T["thrive"], norm(pad), -22, 0.0, 0.5)
add(T["zeb0"] - 0.1, whoosh(0.8, 2500, 300), -15, 0.0, 0.3)
for k in range(9): add(T["zeb0"] + 0.4 + k * 0.33 + rng.uniform(0, 0.12), bell(rng.uniform(1800, 2800), 0.9, 0.25), -33 + rng.uniform(-3, 0), rng.uniform(-0.6, 0.6), 0.5)
def step(): d = 0.12; n = int(d * SR); return norm(lp(N(d), 500) * env(n, 0.002, 0.025) + bp(N(d), 1500, 4000) * env(n, 0.001, 0.01) * 0.4)
tt = T["walk0"] + 0.15
while tt < T["walk1"] - 0.1: add(tt, step(), -25, -0.3, 0.1); tt += 1 / 1.9 / 2 * 2
d = 0.5; n = int(d * SR); bl = sweep(300, 900, d) * env(n, 0.01, 0.12) * 0.8 + sweep(600, 1800, d) * env(n, 0.01, 0.08) * 0.3; add(T["wave"] + 0.05, norm(bl), -20, -0.2, 0.3)
add(T["wave"] + 0.35, bell(2100, 1.2, 0.4), -26, -0.2, 0.4)

write_wav(sys.argv[2], mix.render(peak=0.9)); print("sfx ok", round(D, 2))
