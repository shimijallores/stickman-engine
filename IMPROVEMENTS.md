# IMPROVEMENTS LOG (everything we learned and built, 2026-12-08)
Read this together with `CLAUDE.md`. The details live in `rules/`; this file is the one-page summary of what changed and why.

## Videos made
| Video | Final file | Notes |
|---|---|---|
| Lighthouse "Last Light" | `deliver/lighthouse_last_light.mp4` | first Qwen-voice video |
| Earth kicked out of the solar system (doomsday timeline) | `deliver/earth_kicked_out_v3.mp4` (64 s, -13.9 LUFS) | v1 → v2 (voice pacing, alien ending) → v3 (fixed "Day one" + "off our orbit") |
| Earth split in half (fantasy what-if) | `deliver/earth_split_in_half_v4.mp4` (63 s, -14.0 LUFS) | hook → "You see," flow; farmer Walt + June + Kemi (rig/defs7.js); split-Earth morph, rings, farm/road/beach sets (engine3d/es*.js); voice redone 4x, v4 = plain recipe + brisk takes (see VOICE-QWEN "Lessons"); SFX audio-studio/sfx_split.py |
| Channel branding (mascot Pip) | `deliver/brand/` | profile 800x800, banner 2560x1440, character sheet |

Source of the doomsday video (kept so it can be re-rendered or reused): `engine3d/dm*.js`, `dm.html`, `rig/defs6.js`, VO in `engine3d/dmvo2/`, SFX `audio-studio/sfx_doomsday.py`.
Re-render: rebuild frames with `engine3d/dmshot.mjs` (6 workers, ports 8400+), then mux with the existing `dmvo2/mix.wav`.

## 1. Voice (biggest improvement) — `rules/VOICE-QWEN.md`
- Voice is local Qwen3-TTS speaker `ryan` (vsub retired).
- The 0.6B model ignores style instructions; the seed is the only lever → retake, measure, pick.
- New tools in `tools/voice/`:
  - `stretch_check.py`: flags drawn-out words ("the sunnnn") and the lines to redo.
  - `qwen_takes.py`: N seeded takes of a single phrase.
  - `even_pace.py`: even pacing (word cap 0.45 s/syllable, 0.34 s sentence gaps, 0.18 s comma gaps); `EVEN_MAXT=1.3` stops over-squeezing (which made "Day one" glitch); `EVEN_SKIP` protects hand-picked takes.
  - `qwen_vo.py`: `QWEN_SEED` env for retakes.
- Pick takes by pitch: a line that is lower/flatter than the rest (116 Hz / 44 Hz range vs 131 / 77) sounds like a "weird accent".
- After any VO change, word times move: redo timing, camera audit, render, SFX and mix.

## 2. What the user likes — `rules/WHAT-THE-USER-LIKES.md`
- What-if topics as "what happens" timelines (DAY 1 → MONTH 3 → YEAR 1 → 10,000 YEARS), not a single-character story.
- Hook = one big literal visual metaphor (giant cosmic slingshot firing Earth away).
- Flash cuts with big time stamps between eras.
- Hopeful twist ending with a character reveal (life thrives; a green alien descendant waves).
- Revisions: change only what was asked, keep the rest, ship v2/v3.

## 1b. Voice lessons (Earth split)
- Plain recipe wins: fresh per-line takes, seed retakes picked by measurement (brisk + lively), even_pace with tight pauses, no speed-up. Speed-ups, leveling, pitch-matching were all rejected. Details: `rules/VOICE-QWEN.md` → Lessons.
- Qwen on the GPU (CUDA torch): ~10 s per line.

## 2b. Script flow — `rules/SCRIPT-FORMULA.md`
- Hook as a strange concrete fact, then "You see, ..." into the story, payoff calls back the hook, one-line button. Modelled on the flow of Ricks Clips Shorts.

## 3. Rendering / camera lessons — `rules/MISTAKES-TO-AVOID.md`
- Huge glow sprites cover the frame if their centre is in front of the camera: keep the sun behind the camera plane in close shots.
- Catmull-Rom keys across a flash cut swing the camera toward the next location: drop neighbour keys on both sides of every cut; keep key times strictly increasing.
- Neighbouring look targets must be at similar distances (no 380 m → 14 m jumps).
- Billboard props (cosmic hand) must be offset in CAMERA space, not world space.
- Night shots need a cold key light that follows the camera.
- three.js `visible = null` still renders → always `visible = !!cond`.
- Ending reveal: pull the camera back, smiling mood, keep the stamp off the head.
- Discs that must face the viewer (sun) are billboarded every frame.

## 4. Pack/rules changes
- `CLAUDE.md`, `MASTER-PROMPT.md`, `rules/00-MASTER-RULES.md`, `rules/USER-DIRECTIVES.md`, `rules/PIPELINE-CHECKLIST.md`: Qwen voice workflow, revision step, flash cuts allowed for timelines, doomsday code as newest reference.
- `rules/TOPIC-STYLE-GUIDE.md`: new "What-if / doomsday timeline" genre row.

## 5. Branding
- Mascot Pip (`engine3d/rig/defsBrand.js`), rendered by `engine3d/brand.mjs` (`BRAND_TITLE`, `BRAND_TAG`, `BRAND_SAFE=1` env).
- Banner key content inside the 1546x423 safe strip; profile content inside the circle crop.
- Pip is for branding only; videos still get a fresh cast.

## 6. Publishing
- "Earth kicked out" title: *What If Earth Got Kicked Out of the Solar System? 🌍💥*; description = timeline beats + rogue-planet fact + "which what-if next?" + #WhatIf #Space #Earth #Science #Shorts.

## 7. Storage
- 2026-12-08 cleanup: deleted legacy docs/Remotion engine, charkit/envkit, and the source of the heist, market-chase, lighthouse and first "Earth ejected" videos (their finished mp4s and lessons remain). The doomsday code is now the only reference build; rules point at it.
- Rendered PNG frames (`engine3d/out/*/f*.png`), audit dumps, debug renders, old versions and voice takes are disposable: delete them after the final mp4 is delivered. Everything above can be regenerated from the source files.
