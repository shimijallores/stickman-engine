# PIPELINE CHECKLIST (tick every box; do not skip)
0. [ ] Training gate done (rules summary sent). `bash 00-setup/setup.sh` passed.
1. [ ] Topic + script in the `rules/SCRIPT-FORMULA.md` flow (hook fact → "You see," → stakes → obvious way → hidden force → payoff → button), ~150-165 words for ~60 s. Save `script.txt`.
2. [ ] VO = Qwen3-TTS `ryan`, follow `rules/VOICE-QWEN.md` exactly (incl. its "Lessons" section): generate per line → align → stretch_check → retake bad lines/phrases → pitch-check the takes → even_pace (cap 1.3x) → re-align → make_timing. Save `words.json` + `timing.js`. (vsub only if the user asks for it.)
3. [ ] Cast brief + NEW `defsN.js` (CHARACTER-BIBLE). Render a character sheet and look.
4. [ ] World layout numbers + build (`*World.js`), test render of empty world from 3 angles.
5. [ ] Choreography tables (`*Anim.js`) keyed to word times; acting (`*Acting.js`).
6. [ ] Camera keys (`*Cam.js`) per CAMERA-BIBLE.
7. [ ] Camera audit: `node <name>audit.mjs a-b 3 <port>` in parallel ranges, then `python <name>auditrep.py` (doomsday: dmaudit/dmauditrep) → fix SUBJ/inside/huge/tiny runs; render problem frames (`<name>dbg.mjs`) and look.
8. [ ] Full-timeline contact sheet at 0.5 s (python tools/contact_sheet.py) → look at EVERY frame row; fix; repeat (re-render only changed ranges).
9. [ ] Render: `bash tools/render_all.sh <outDir> <frames> <workers> <name>shot.mjs`.
10. [ ] Audio: write `sfx_<video>.py` with `sfxlib.Mix`, then `audio-studio/master.sh voice.wav sfx.wav mix.wav <dur>`; verify -14 LUFS.
11. [ ] Mux: `ffmpeg -framerate 30 -i out/f%04d.png -i mix.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart final.mp4`.
12. [ ] Final verification vs MISTAKES-TO-AVOID (clipping, grips, bounce, clock ticking, readable camera, new cast).
13. [ ] Deliver with SendUserFile (mp4 + contact sheets) and an honest list of remaining weak spots.
14. [ ] Append every new user-caught mistake to `rules/MISTAKES-TO-AVOID.md`, and every approved choice to `rules/WHAT-THE-USER-LIKES.md`.
15. [ ] Revision round: change only what the user named; after any VO change re-run steps 2, 7, 10, 11 (timing moves everything).
