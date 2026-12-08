"""Generate several takes (different seeds) of short phrases with Qwen3-TTS, for picking the cleanest one.
usage: .venv-qwentts/Scripts/python tools/voice/qwen_takes.py <out_dir> <n_takes> "<phrase 1>" ["<phrase 2>" ...]
writes <out_dir>/p<k>_t<j>.wav (trimmed like qwen_vo.py)
"""
import sys, os, time
import numpy as np, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
out, n, phrases = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
os.makedirs(out, exist_ok=True); torch.set_num_threads(max(1, os.cpu_count() - 1))
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map=("cuda:0" if torch.cuda.is_available() and os.environ.get("QWEN_DEVICE", "cuda") != "cpu" else "cpu"), dtype=torch.float32, attn_implementation="eager")
for k, ph in enumerate(phrases):
    for j in range(n):
        torch.manual_seed(5000 + 131 * j + 17 * k); t0 = time.time()
        wavs, sr = m.generate_custom_voice(text=ph, speaker="ryan", language="English")
        w = np.asarray(wavs[0], dtype=np.float32); thr = 10 ** (-45 / 20) * max(1e-6, np.abs(w).max()); idx = np.where(np.abs(w) > thr)[0]
        if len(idx): w = w[max(0, idx[0] - int(0.02 * sr)): idx[-1] + int(0.06 * sr)]
        sf.write(os.path.join(out, "p%d_t%d.wav" % (k, j)), w, sr); print("phrase %d take %d: %.2fs in %.0fs" % (k, j, len(w) / sr, time.time() - t0), flush=True)
