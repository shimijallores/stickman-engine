"""Even out a voiceover's pacing: no drawn-out words, consistent pauses.
usage: python even_pace.py <voice.wav> <words.json (aligned to that wav)> <script.txt> <out.wav> [cap1=0.42] [pause_sentence=0.34] [pause_comma=0.18]
- every word is time-compressed (pitch kept, ffmpeg atempo) so its length is at most cap1 * (0.55 + 0.45 * syllables)
  (one-syllable words <= cap1, longer words scale up a little); words already shorter are untouched.
- the gap after a word ending in . ? ! becomes pause_sentence, after , ; : becomes pause_comma, other gaps are capped at 0.10 s.
- squeeze per word is limited to EVEN_MAXT (default 1.3); EVEN_SKIP="a-b" leaves word indices a..b untouched (hand-picked takes).
- 8 ms crossfades at every join (no clicks). Writes <out.wav> and prints old/new length.
"""
import sys, json, re, subprocess, tempfile, os
import numpy as np, soundfile as sf
src, wj, scr, out = sys.argv[1:5]
CAP1 = float(sys.argv[5]) if len(sys.argv) > 5 else 0.42
PS = float(sys.argv[6]) if len(sys.argv) > 6 else 0.34
PC = float(sys.argv[7]) if len(sys.argv) > 7 else 0.18
MAXT = float(os.environ.get('EVEN_MAXT', 1.3))  # never squeeze a word more than this (heavier squeezing warbles)
SKIP = tuple(map(int, os.environ['EVEN_SKIP'].split('-'))) if os.environ.get('EVEN_SKIP') else None  # word index range left untouched
y, sr = sf.read(src, dtype="float32"); y = y if y.ndim == 1 else y.mean(1)
words = json.load(open(wj)); toks = open(scr, encoding="utf8").read().split(); assert len(toks) == len(words), (len(toks), len(words))
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()); n = len(re.findall(r"[aeiouy]+", w)); n -= 1 if w.endswith("e") and n > 1 and not w.endswith("le") else 0; return max(1, n)
tmp = tempfile.mkdtemp()
def stretch(x, tempo):
    if abs(tempo - 1) < 0.02 or len(x) < int(0.04 * sr): return x
    a, b = os.path.join(tmp, "a.wav"), os.path.join(tmp, "b.wav"); sf.write(a, x, sr)
    chain = []; t = tempo
    while t > 2.0: chain.append("atempo=2.0"); t /= 2.0
    chain.append("atempo=%.4f" % t)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af", ",".join(chain), b], check=True)
    z, _ = sf.read(b, dtype="float32"); return z
XF = int(0.008 * sr)
def join(parts):
    o = parts[0]
    for p in parts[1:]:
        if len(o) > XF and len(p) > XF:
            r = np.linspace(0, 1, XF, dtype=np.float32); mid = o[-XF:] * (1 - r) + p[:XF] * r; o = np.concatenate([o[:-XF], mid, p[XF:]])
        else: o = np.concatenate([o, p])
    return o
parts = [y[: max(0, int(words[0]["start"] * sr))][: int(0.25 * sr)]]
for i, w in enumerate(words):
    a, b = int(w["start"] * sr), int(w["end"] * sr); seg = y[a:b]; d = (b - a) / sr
    cap = CAP1 * (0.55 + 0.45 * syl(toks[i])); tempo = min(MAXT, d / cap) if d > cap else 1.0
    if SKIP and SKIP[0] <= i <= SKIP[1]: tempo = 1.0
    if tempo > 1.0: print("  %-12s %.2fs -> %.2fs (x%.2f)" % (toks[i], d, cap, tempo))
    parts.append(stretch(seg, tempo))
    if i + 1 < len(words):
        g0, g1 = b, int(words[i + 1]["start"] * sr); gap = max(0, g1 - g0) / sr
        want = PS if re.search(r"[.?!]$", toks[i]) else PC if re.search(r"[,;:]$", toks[i]) else min(gap, 0.10)
        n = int(want * sr); g = y[g0:g1]
        if len(g) >= n: g = np.concatenate([g[: n // 2], g[len(g) - (n - n // 2):]]) if n > 0 else g[:0]
        else: g = np.concatenate([g, np.zeros(n - len(g), np.float32)])
        parts.append(g)
parts.append(y[int(words[-1]["end"] * sr):][: int(0.4 * sr)])
z = join([p.astype(np.float32) for p in parts if len(p)])
sf.write(out, z, sr); print("length %.2fs -> %.2fs" % (len(y) / sr, len(z) / sr))
