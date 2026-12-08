# VOICE — Qwen3-TTS "ryan", evenly paced (user choice 2026-12-08; proven on "Earth kicked out" v3)
The user rejects: drawn-out words ("the sunnnn"), uneven pacing, a line whose accent/pitch differs from the rest, glitchy/warbly words.
The 0.6B CustomVoice model IGNORES `QWEN_INSTRUCT` (instruct is forced to None), so style cannot be prompted.
The seed is the only lever: retake, measure, pick. You cannot listen, so pick by numbers and ask the user to listen.

## Steps (python = `.venv-qwentts/Scripts/python`, run from the pack root; TTS runs on the GPU when CUDA torch is installed, `QWEN_DEVICE=cpu` forces CPU)
1. `tts_lines.txt` (one short sentence per line, <= ~12 words; split long ones) + `script.txt` (same words, for alignment).
2. `python tools/voice/qwen_vo.py tts_lines.txt <vo_dir> ryan` → `lines/NN.wav` + `voice_raw.wav` (per-line babble check: ~0.42 s/word).
   Cached lines are reused; `QWEN_SEED=<n> ... --redo i,j` regenerates only lines i,j with new seeds.
3. `python tools/voice/align.py voice_raw.wav script.txt words_raw.json`.
4. `python tools/voice/stretch_check.py words_raw.json lines.json` → lists drawn-out words + `REDO` line list. Retake those lines with a new `QWEN_SEED` and re-check; if a retake is worse, keep the original.
5. Problem PHRASE inside a line (user names it): `python tools/voice/qwen_takes.py <vo_dir>/takes 6 "Phrase one." "Phrase two."` → `p<k>_t<j>.wav`.
   Pick by measurement, not by luck:
   - median F0 and F0 range (librosa.pyin) close to the whole voice (doomsday ref: 131 Hz / range 77 Hz). A low, flat take (116 Hz / 44 Hz) is what sounded like a "weird accent".
   - aligned word lengths: no word > ~0.7 s per syllable; total length sane.
   - splice the takes with 0.34 s silence after sentences, loudness-matched; keep a backup of the old line.
6. `python tools/voice/even_pace.py voice_raw.wav words_raw.json script.txt voice.wav 0.45 0.34 0.18`
   - caps every word at 0.45 s x syllable factor, sentence gap 0.34 s, comma gap 0.18 s.
   - `EVEN_MAXT=1.3` (default) = never squeeze a word more than 1.3x: heavier atempo squeezing on short words ("Day", "A") makes them warble/glitch.
   - `EVEN_SKIP=a-b` leaves hand-picked takes (word indices a..b) untouched.
7. Re-align `voice.wav` → `words.json`, run stretch_check again (goal: nothing or one word flagged), `make_timing.py` → `timing.js`.
8. Any VO change moves word times → re-run camera audit, re-render, regenerate SFX events + mix (-14 LUFS).
9. Tell the user honestly you chose takes by measurement, and that spare takes exist for a quick swap.

## Lessons from "Earth split in half" (2026-12-08) — read before any voice work
The user approved ONLY the plain recipe above. Everything below was tried and REJECTED; do not repeat it:
- Speeding the whole voice up (1.10x, 1.05x atempo): "horrible", "awkward cadence".
- Stretching each line/word to one rate and gaining every word to one level: sounded robotic, "fast parts then slow parts".
- Assembling the whole VO from naturally slow 1.0x takes (80 s): "horrible".
- Pitch-shifting lines (rubberband) to match a reference: rejected with the rest. Do not invent extra processing.
- Never clone or copy a real creator's voice (the user asked for Ricks Clips' voice): match the delivery STYLE (pace, pauses, energy) instead.
- Qwen runs on the GPU (CUDA torch in .venv-qwentts): ~10 s per line vs minutes on CPU.
