Generic voiceover/SFX/asset tools (style-independent):
- align.py <wav> <script.txt> <out.json>: forced alignment of the script to audio (offline pocketsphinx; needs `pip install pocketsphinx`). Spell numbers/symbols in script_spoken.txt; per-token overrides in spoken.json
- qwen_vo.py <tts_lines.txt> <outdir> ryan [--redo i,j]: Qwen3-TTS per line (QWEN_SEED env changes takes); writes lines/NN.wav, voice_raw.wav, lines.json
- qwen_takes.py <outdir> <n> "phrase" ...: N seeded takes per phrase to pick the cleanest
- stretch_check.py <words.json> <lines.json> [ratio]: flags drawn-out words and the lines to redo
- even_pace.py <voice.wav> <words.json> <script.txt> <out.wav> [cap1 pause_sentence pause_comma]: even pacing (EVEN_MAXT, EVEN_SKIP env)
- Full workflow: rules/VOICE-QWEN.md
