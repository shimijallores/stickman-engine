"""Qwen3-TTS voiceover: one generation per TTS line, cached per line, joined with fixed pauses.
usage: .venv-qwentts/Scripts/python tools/voice/qwen_vo.py <tts_lines.txt> <out_dir> [speaker] [--redo 3,4]
- Each line is cached as <out_dir>/lines/NN.wav; existing lines are reused unless listed in --redo.
- Sanity check: a line longer than 1.6x the expected length (0.42 s/word + 0.6 s) is babble -> retried with a new seed (max 4 tries).
writes <out_dir>/voice.wav (24 kHz mono) and <out_dir>/lines.json ([{text,start,end}]) + speakers.txt
"""
import sys, json, os, time
import numpy as np, soundfile as sf

args = [a for a in sys.argv[1:] if not a.startswith("--")]
redo = set()
if "--redo" in sys.argv: redo = {int(x) for x in sys.argv[sys.argv.index("--redo") + 1].split(",")}; args = [a for a in args if a != sys.argv[sys.argv.index("--redo") + 1]]
script, out = args[0], args[1]
speaker = args[2] if len(args) > 2 else "ryan"
model_id = "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice"
INSTRUCT = os.environ.get("QWEN_INSTRUCT", "A deep, warm male storyteller narrating an adventure film trailer. Calm and suspenseful, clear diction, slightly dramatic.")
PAUSE, SR = float(os.environ.get('QWEN_PAUSE', 0.32)), 24000
lines = [l.strip() for l in open(script, encoding="utf8") if l.strip()]
cache = os.path.join(out, "lines"); os.makedirs(cache, exist_ok=True)
todo = [i for i, _ in enumerate(lines) if i in redo or not os.path.exists(os.path.join(cache, "%02d.wav" % i))]
if todo:
    import torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(max(1, os.cpu_count() - 1)); t0 = time.time()
    m = Qwen3TTSModel.from_pretrained(model_id, device_map=("cuda:0" if torch.cuda.is_available() and os.environ.get("QWEN_DEVICE", "cuda") != "cpu" else "cpu"), dtype=torch.float32, attn_implementation="eager")
    open(os.path.join(out, "speakers.txt"), "w").write("\n".join(m.get_supported_speakers() or []))
    print("loaded in %.0fs" % (time.time() - t0), flush=True)
    for i in todo:
        line = lines[i]; exp = 0.42 * len(line.split()) + 0.6
        for attempt in range(4):
            torch.manual_seed(1234 + 97 * attempt + i + int(os.environ.get("QWEN_SEED", 0))); t1 = time.time()
            wavs, sr = m.generate_custom_voice(text=line, speaker=speaker, language="English", instruct=INSTRUCT)
            w = np.asarray(wavs[0], dtype=np.float32)
            thr = 10 ** (-45 / 20) * max(1e-6, np.abs(w).max()); idx = np.where(np.abs(w) > thr)[0]
            if len(idx): w = w[max(0, idx[0] - int(0.02 * sr)): idx[-1] + int(0.06 * sr)]
            d = len(w) / sr; ok = d <= 1.6 * exp
            print("line %d try %d: %.2fs (expected ~%.1fs) %s in %.0fs" % (i, attempt, d, exp, "OK" if ok else "TOO LONG -> retry", time.time() - t1), flush=True)
            if ok: break
        sf.write(os.path.join(cache, "%02d.wav" % i), w, sr)
audio, meta, cur = [np.zeros(int(0.25 * SR), np.float32)], [], 0.25
for i, line in enumerate(lines):
    w, sr = sf.read(os.path.join(cache, "%02d.wav" % i), dtype="float32"); assert sr == SR
    act = w[np.abs(w) > 0.02 * np.abs(w).max()]; w = w * (0.1 / max(1e-6, float(np.sqrt(np.mean(act ** 2)))))  # match speech level per line
    meta.append({"text": line, "start": round(cur, 3), "end": round(cur + len(w) / SR, 3)}); pz = 0.12 if line.rstrip().endswith(',') else PAUSE; audio += [w, np.zeros(int(pz * SR), np.float32)]; cur += len(w) / SR + pz
y = np.concatenate(audio)
sf.write(os.path.join(out, "voice.wav"), y / max(1e-6, np.abs(y).max()) * 0.9, SR)
json.dump({"speaker": speaker, "model": model_id, "lines": meta}, open(os.path.join(out, "lines.json"), "w"), indent=1)
print("done: %.2fs total, speaker=%s" % (len(y) / SR, speaker), flush=True)
