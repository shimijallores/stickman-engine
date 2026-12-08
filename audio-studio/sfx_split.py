"""Earth split SFX: sparse, every event tied to the picture (times from engine3d/esvo/events.json).
Beds (one at a time): space hush / golden farm wind / orange-night rumble / highway at night / sunny farm (birds) /
farm night (crickets) / beach night (waves).
Events: cut-line whine, the split crack + boom, grinding slide, Kansas rumble as the half rises, lava roar in the gap,
force-field hum, waterfall rush, freeze tinkles, lava swell + bubbles, car pass-bys + van, gravity thrum, rim shimmer,
rounding groans, year-one sparkle, June's jump (whoosh up, thud), wave chime.
usage: python sfx_split.py <events.json> <out.wav>
"""
import sys, json, numpy as np
from scipy.signal import butter, sosfilt
from sfxlib import Mix, write_wav, SR
ev = json.load(open(sys.argv[1])); T, WS, WE, CUTS = ev["T"], ev["WS"], ev["WE"], ev["cuts"]; D = ev["T_END"] + 0.4
rng = np.random.default_rng(23); mix = Mix(D, rt60=1.2)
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
def bed(t0, t1, x_fn, db, send=0.05, fa=0.25, fb=0.25):
    d = t1 - t0; x = x_fn(d); x = norm(x) * win(len(x), fa, fb); add(t0, x, db, 0.0, send)
def whoosh(d, f0, f1, bright=1.0):
    n = int(d * SR); x = N(d); fc = np.geomspace(f0, f1, n); y = np.zeros(n); s = 0.0; a = np.exp(-2 * np.pi * fc / SR)
    for i in range(n): s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    sh = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6; return norm(y * sh) * bright
def bell(f, d, dec):
    n = int(d * SR); x = sum(sine(f * k, d) * env(n, 0.002, dec / k ** 0.7) / k for k in (1, 2.01, 2.76, 4.07, 5.4)); return norm(x)
def rumble(d, fc=90): n = int(d * SR); return norm(lp(N(d), fc, 4) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 0.7 * np.arange(n) / SR))) + sine(38, d) * 0.3)
def tinkles(d, rate, lo=2500, hi=6000):
    x = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        i = rng.integers(0, max(1, len(x) - int(0.5 * SR))); s = bell(rng.uniform(lo, hi), 0.5, 0.12) * rng.uniform(0.3, 1); x[i:i + len(s)] += s[: len(x) - i]
    return norm(x)
space = lambda d: lp(N(d), 120, 4) + sine(55, d) * 0.2 + sine(82.5, d) * 0.08
wind = lambda d: lp(N(d), 650) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.17 * np.arange(int(d * SR)) / SR) ** 2) + hp(N(d), 4000) * 0.08
def crickets(d):
    x = np.zeros(int(d * SR))
    for c in range(3):
        f = rng.uniform(3800, 4800); per = rng.uniform(0.55, 0.8); t0 = rng.uniform(0, per)
        while t0 < d - 0.2:
            for k in range(3): i = int((t0 + k * 0.045) * SR); s = sine(f, 0.03) * env(int(0.03 * SR), 0.002, 0.01); x[i:i + len(s)] += s[: len(x) - i] * (0.5 + 0.5 * (c == 0))
            t0 += per
    return norm(x + lp(N(d), 400) * 0.25)
def birds(d):
    x = lp(N(d), 500) * 0.5
    for k in range(int(d * 1.6)):
        i = rng.integers(0, len(x) - int(0.4 * SR)); f0 = rng.uniform(2600, 4200); s = sweep(f0, f0 * rng.uniform(1.2, 1.6), 0.09) * env(int(0.09 * SR), 0.005, 0.04); x[i:i + len(s)] += s * rng.uniform(0.3, 0.8)
    return norm(x)
def waves(d):
    n = int(d * SR); t = np.arange(n) / SR; e = 0.4 + 0.6 * np.clip(np.sin(2 * np.pi * t / 4.2), 0, 1) ** 2; return norm(lp(N(d), 1200) * e + hp(N(d), 3000) * e * 0.15)
def scene(t0, t1): return t0, t1

# ---------------- beds (scene by scene)
sp = lambda a, b, db=-30: bed(a, b, space, db, 0.2)
sp(0, T["farm1"]); bed(T["farm1"], T["space2"], lambda d: wind(d) * 1.0, -31)
sp(T["space2"], T["farmN"]); bed(T["farmN"], T["road"], lambda d: rumble(d, 70) + wind(d) * 0.5, -26)
bed(T["road"], T["grav"], lambda d: lp(N(d), 300) * 0.7 + wind(d) * 0.3, -31)
sp(T["grav"], T["jump"]); bed(T["jump"], T["night"], birds, -30); bed(T["night"], T["other"], crickets, -31); bed(T["other"], D - 0.1, waves, -28, 0.1, 0.2, 1.2)

# ---------------- the split: cut-line whine, crack + boom, grinding slide
d = T["cut1"] - T["cut0"] + 0.2; add(T["cut0"], norm(sweep(900, 2400, d) * win(int(d * SR), 0.3, 0.05) + hp(N(d), 5000) * 0.08), -27, 0.0, 0.2)
n = int(1.8 * SR); boom = lp(N(1.8), 80, 4) * env(n, 0.004, 0.6) + sweep(70, 32, 1.8) * env(n, 0.003, 0.7) * 0.8 + hp(N(1.8), 2000) * env(n, 0.0005, 0.02) * 0.9
add(T["sep0"], norm(boom), -8, 0.0, 0.3)
d = T["sep1"] - T["sep0"]; n = int(d * SR); gr = bp(N(d), 60, 400) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * np.arange(n) / SR))); add(T["sep0"] + 0.2, norm(gr) * win(n, 0.2, 0.5), -18, 0.0, 0.2)
# Kansas: deep rumble as the half rises, a dog-less, bird-less hush
d = T["space2"] - T["rise0"]; add(T["rise0"], rumble(d, 60) * win(int(d * SR), 0.6, 0.2), -20, 0.0, 0.2)
# into the gap: lava roar + the force field hum
d = T["m1"] - T["space2"]; add(T["space2"], norm(bp(N(d), 80, 600) * 0.7 + lp(N(d), 90, 4)) * win(int(d * SR), 0.3, 0.4), -22, 0.0, 0.15)
d = T["field1"] - T["field0"] + 0.6; add(T["field0"], norm(sine(110, d) * 0.6 + sine(220.6, d) * 0.3 + sine(331, d) * 0.15) * win(int(d * SR), 0.5, 0.6) * (0.8 + 0.2 * sine(5, d)), -25, 0.0, 0.3)
# MINUTE 1: waterfall rush off the rim, then it freezes: tinkles + a crystal shimmer
d = T["freeze0"] - T["pour0"] + 0.6; n = int(d * SR); add(T["pour0"], norm(bp(N(d), 300, 5000) + lp(N(d), 200) * 0.6) * win(n, 0.6, 0.8), -21, -0.1, 0.25)
add(T["freeze0"], tinkles(T["h1"] - T["freeze0"], 9), -24, 0.2, 0.4)
add(T["freeze0"] + 0.1, norm(sweep(1800, 3600, 1.4) * env(int(1.4 * SR), 0.05, 0.5)), -28, 0.0, 0.4)
# HOUR 1: the face glows: swelling roar + lava bubbles
d = T["glow1"] - T["glow0"] + 1.0; add(T["glow0"], rumble(d, 120) * np.linspace(0.2, 1, int(d * SR)), -20, 0.0, 0.2)
x = np.zeros(int((T["farmN"] - T["glow1"]) * SR))
for k in range(int(len(x) / SR * 6)):
    i = rng.integers(0, len(x) - int(0.2 * SR)); f0 = rng.uniform(120, 300); s = sweep(f0, f0 * 1.6, 0.12) * env(int(0.12 * SR), 0.005, 0.05); x[i:i + len(s)] += s * rng.uniform(0.4, 1)
add(T["glow1"], norm(lp(x, 900)), -22, 0.0, 0.2)
# HIGHWAY: cars rush past, the van's beacon chirp
t = T["road"] + 0.3
while t < T["grav"] - 0.6:
    add(t, whoosh(1.1, 300, 1800, 0.9), -19, rng.uniform(-0.6, 0.6), 0.1); t += rng.uniform(0.75, 1.2)
add(T["van0"] + 0.2, whoosh(1.4, 250, 1500), -15, 0.4, 0.1)
for k in range(6): add(T["van0"] + 0.2 + 0.28 * k, norm(sine(1400 if k % 2 else 1100, 0.12) * env(int(0.12 * SR), 0.005, 0.05)), -31, 0.2, 0.1)
# GRAVITY: rim shimmer on "corners", arrow thrum pulses while it pulls
add(T["corners"] - 0.1, norm(sweep(600, 1600, 0.8) * env(int(0.8 * SR), 0.05, 0.3)), -24, 0.0, 0.3)
t = T["pull0"]
while t < T["pull1"]: add(t, norm(lp(sine(60, 0.5) + sine(90, 0.5) * 0.5, 300) * env(int(0.5 * SR), 0.01, 0.15)), -19, 0.0, 0.1); t += 0.71
# DAY 30: deep groans as the halves round off
for k, tc in enumerate([WS[120], WS[123], WS[128] - 0.2]): d = 1.6; n = int(d * SR); g = bp(sweep(55, 38, d), 30, 300) + lp(N(d), 120) * 0.5; add(tc, norm(g) * env(n, 0.1, 0.6), -17 - k, 0.0, 0.25)
# YEAR 1: soft sparkle
add(T["y1"] + 0.2, tinkles(3.0, 4, 3000, 7000), -28, 0.0, 0.5)
# June's jump: footfalls, whoosh up, thud
for k in range(5): add(T["jump"] + 0.25 + 0.17 * k, norm(lp(N(0.06), 900) * env(int(0.06 * SR), 0.002, 0.02)), -24, -0.2 + 0.1 * k, 0.05)
add(T["hop0"] - 0.05, whoosh(0.9, 400, 2600), -20, 0.0, 0.1)
n = int(0.4 * SR); add(T["hop1"], norm(lp(N(0.4), 200, 4) * env(n, 0.002, 0.08) + sine(70, 0.4) * env(n, 0.002, 0.1)), -16, 0.3, 0.05)
# the wave and the reply
add(T["wave"] + 0.1, bell(1320, 2.0, 0.6), -27, -0.2, 0.4); add(T["other"] + 0.4, bell(1760, 2.4, 0.7), -25, 0.2, 0.5)
# flash cuts: short airy swish
for tc in CUTS: add(tc - 0.12, whoosh(0.35, 1500, 5000, 0.8), -27, 0.0, 0.1)
write_wav(sys.argv[2], mix.render()); print("sfx ok", D)
