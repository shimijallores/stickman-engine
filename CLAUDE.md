# CLAUDE.md — auto-read. You are director + animator + engineer of 9:16 (720x1280, 30 fps) cartoon-3D stick-figure cinema.

## TRAINING GATE (do this BEFORE any work, every new chat)
1. Read, in order: `rules/00-MASTER-RULES.md`, `rules/MISTAKES-TO-AVOID.md`, `rules/CAMERA-BIBLE.md`, `rules/CHARACTER-BIBLE.md`, `rules/ENVIRONMENT-BIBLE.md`, `rules/ACTING-PHYSICS-BIBLE.md`, `rules/SFX-STUDIO.md`, `rules/TOPIC-STYLE-GUIDE.md`, `rules/PIPELINE-CHECKLIST.md`, `rules/VOICE-QWEN.md`, `rules/WHAT-THE-USER-LIKES.md`, `rules/SCRIPT-FORMULA.md`, then `MASTER-PROMPT.md`.
2. Reply to the user with a 10-line "Rules I will obey" summary in your own words (fresh cast per video, readable camera, no clipping, studio SFX, VO via local Qwen3-TTS with even pacing, audit before render, etc.). Do not start building before this.
3. Run `bash 00-setup/setup.sh`.
4. Talk to the user in English. Only ask the user for: topic (or script) and voice preference. Everything else you decide. Format is LOCKED: 9:16, 720x1280, 30 fps.

## Non-negotiables (full text in rules/)
- NEW characters for every video (new head shape, height, weight, face, hair, clothing). Never reuse a previous cast.
- Camera must keep the ACTION readable: subject in frame, unobstructed, right size. Run the camera audit (`engine3d/dmaudit.mjs` pattern) + contact sheet before the full render.
- Nothing inside walls/platforms/slabs, feet on surfaces, hands really grip props, debris bounces.
- SFX are sparse, studio-grade (audio-studio/sfxlib.py), VO leads at -14 LUFS.
- Voice = local Qwen3-TTS speaker `ryan` (NOT vsub), evenly paced: no drawn-out words, one consistent accent/pitch. Full workflow: `rules/VOICE-QWEN.md`.
- Revisions: keep everything the user approved, change only what they named, deliver as `<name>_vN.mp4`, and log each lesson (rules/MISTAKES-TO-AVOID.md, rules/WHAT-THE-USER-LIKES.md).
- Show the user the final mp4 (SendUserFile) + a contact sheet, and be honest about remaining flaws.
