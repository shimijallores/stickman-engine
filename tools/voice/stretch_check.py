"""Flag drawn-out words in an aligned voiceover.
usage: python stretch_check.py <words.json> <lines.json> [ratio=1.8]
A word's duration per syllable is compared to the median of the whole VO; words above ratio x median (and > 0.45 s) are
reported with their TTS line index, so those lines can be regenerated (qwen_vo.py --redo with a new QWEN_SEED).
"""
import sys, json, re, statistics
words = json.load(open(sys.argv[1])); lines = json.load(open(sys.argv[2]))["lines"]; R = float(sys.argv[3]) if len(sys.argv) > 3 else 1.8
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()); n = len(re.findall(r"[aeiouy]+", w)); n -= 1 if w.endswith("e") and n > 1 and not w.endswith("le") else 0; return max(1, n)
ps = [(x["end"] - x["start"]) / syl(x["word"]) for x in words]; med = statistics.median(ps)
bad = set()
for i, x in enumerate(words):
    d = x["end"] - x["start"]; r = ps[i] / med
    if r > R and d > 0.45:
        li = max(k for k, l in enumerate(lines) if l["start"] <= x["start"] + 0.05); bad.add(li)
        print(f"{i:3d} {x['word']:<12} {d:.2f}s  x{r:.1f}  line {li}")
print("median per syllable %.3f s" % med); print("REDO", ",".join(map(str, sorted(bad))))
