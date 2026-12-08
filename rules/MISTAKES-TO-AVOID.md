# MISTAKES THE USER CAUGHT (never repeat; check every one before delivering a video)
## Props / world quality
- Generic, low-quality hero prop (e.g. the opening wall clock): every HERO prop needs real design (ornate frame, crisp dial texture, glass, proper hands) not a flat disc.
- Props must never intersect walls/signs/buildings. Free-standing or on a clear bracket; check from the actual camera angle.
- Needles/hands/parts must stay INSIDE the object and INSIDE the frame; macro shots must be frontal (camera on the dial axis).
- Train must be a structured vehicle: real shell with window/door openings, glass, roof arch, bogies, pantograph, couplers/bellows, and a REAL interior (floor, seats, poles, ceiling lights, passengers). Interior is never "just a colour".
## Physics
- Debris must collide: ground, each other, no sinking/morphing into the stall or floor. Use a real physics engine (cannon-es), box/sphere colliders sized to the visible mesh. No overlapping start positions.
- Falling food must BOUNCE (multiple visible bounces) with cartoon squash/stretch; bounce sounds synced to real contact events.
- Characters never inside the platform/walls (ramp outside, sill at platform height), feet on the surface, held objects really gripped (broom/orange), tools stand on the ground when not held.
## Acting
- Jump/dive at the train must be natural (running leap over the platform gap with forward lean, then stumble/catch the pole), NOT a flying superman dive.
- A character who enters a vehicle/room must stay visible and acting (through glass/door), never vanish.
## Camera / framing
- Camera never inside geometry; platform shots add the platform height; keep subject framed above the caption zone.

## Heist video lessons
- Never reuse an approved cast in a new video: design new faces/hair/clothes each time (heist cast = rig/defs3.js).
- Camera "behind" a moving rider (Hd f<0) can land inside the tower: always check wall clearance.
- Dark/unlit sprites look pasted: tint actors by scene light (night blue / alarm red / power-cut dim).
- Camera readability: portrait 9:16 has horizontal coverage = 56% of vertical; two actors need dist >= 5 m at fov ~55. Always run audit.mjs (raycast occlusion per frame) + a 0.5 s contact sheet before final render.
- Never put the camera on the side of a raised hatch lid / behind columns that sit directly in front of statues; never route a camera path through slabs, rope, A-frame posts.

## Lighthouse video lessons (self-caught, 2026-12-08)
- Qwen3-TTS can babble: one long line came out 13.6 s instead of ~5 s (garbage tail). Generate one line at a time, check each line's length against ~0.42 s/word (tools/voice/qwen_vo.py retries with a new seed), and split long sentences.
- Portrait over-the-shoulder shots: horizontal half-FOV is only ~13-15 deg. Keep the foreground actor within ~10 deg of the look line, or he leaves the frame during the look swing.
- Catmull-Rom tangents drag holds toward the next far key (look target 25 m away). Use eased segments ("e" flag in lhCam.js) into and out of holds before big swings.
- The audit's 0.25 m "inside" rays only hit FRONT faces, so a camera inside a closed mesh (rock) was not flagged. lhVideo.js now also casts double-sided rays and counts back-face hits (>= 3 of 6 = inside).
- A door or mullion straight in front of the two-shot axis blocks the action: place lantern doors/mullions off the main camera axis and keep a clear "window" where the action is filmed.

## Ejected-Earth video lessons (self-caught, 2026-12-08)
- A disc that must face the viewer (sun, moon) set with lookAt() BEFORE it was parented ended up edge-on (only its glow showed). Billboard such discs every frame (copy camera.quaternion).
- Catmull-Rom between a look target 380 m away (the sun) and one 14 m away swung the camera BACKWARDS for ~1 s. Keep neighbouring look targets at similar distances (use a point 10-20 m along the same direction).
- A close-up of a planet from its night side is a black frame. In space, put the camera on the sunlit side for close shots; use the night side only as a silhouette against something bright.
- A town on a hill below a viewpoint must stay below eye level from the viewpoint (roof tops < terrace floor - 1 m), or the first row of houses hides the whole vista.
- "Object X is the size of Y" shots (coin vs sun): the camera distance is fixed by geometry (d = r_coin * D_sun / r_sun). Pick the prop sizes so that distance frames the character fully, not the other way round.
- Coin-cam pull-backs along the sun line can push the camera into the building behind; check z against the facade.
- Audit subject points at chest height flag face-framed shots as SUBJ-MISSING; test the HEAD point (captions sit over the torso by design).

## Doomsday "Earth kicked out" lessons
- A huge glow sprite (sun glow, 70 m) covers the whole frame whenever its centre is even slightly in front of the camera. Keep the sun BEHIND the camera plane (check dot(look, sunDir) < 0) in close shots near it.
- Catmull-Rom keys across a flash cut pull the path toward the next location (260 m away = wild swing). Mark cut times and drop the neighbour key on BOTH sides of a cut.
- Keep key times strictly increasing near cuts (a key at WE[x]+0.2 landed after the cut time and broke the order).
- A 2D billboard prop (cosmic hand) placed "behind" an object on the camera axis hides it: offset billboards sideways in camera space (camera right vector), not in world space.
- Night shots with only hemi light read as flat navy: add a cold key light that follows the camera at night.
- three.js `obj.visible = null` still RENDERS (only `false` hides). Always coerce: `visible = !!(cond)` — a stale actor from an earlier scene showed up in the aged bunker.
- A character reveal at the end needs a pulled-back camera (full body + antennae above the stamp) and a smiling mood; too close = "grimace".

## Voice lessons (user-caught, "Earth kicked out" v2/v3)
- Drawn-out words ("the sunnnn") → stretch_check + seed retakes + even_pace (rules/VOICE-QWEN.md).
- One line rendered lower and flatter than the rest (116 Hz / 44 Hz range vs 131 / 77) → the user heard a "weird accent" on "off our orbit". Pitch-check every line against the voice median.
- Squeezing short words harder than 1.3x with atempo made "Day one" glitch. Cap the squeeze (EVEN_MAXT) and leave hand-picked takes unsqueezed (EVEN_SKIP).
- Retaking a line can make it worse (a retake stretched "size" to 0.89 s): always re-check, keep the original if worse.

## Earth-split video lessons (self-caught, 2026-12-08)
- A sky dome with `transparent: true` is drawn AFTER opaque objects, so it covered a planet placed beyond the dome radius. Make sky domes opaque (`depthWrite: false`, renderOrder -10), not transparent.
- A partial SphereGeometry (thetaLength < π) still maps v 0..1 over the part, squeezing the whole texture (the polar ice landed on the cut edge). Remap with texture.repeat/offset (repeat.y = 0.5, offset.y = 0.5 for the upper half).
- A scaled-up hemisphere "atmosphere" shell shows its open edge as a bright band at the cut. Don't put a shell on an open mesh.
- Portrait shots from behind an actor: keep the actor within ~10° of the look line (Walt and Kemi were cut off at the frame edge on the first pass).
- Flash cuts: a cut key 0.03 s after the previous key still left ONE frame interpolating between two locations 300 m apart (camera mid-air between farm and road). esCam.js now HOLDS the previous key up to a cut; the audit at step 3 can miss it, so audit every frame ±5 around each cut.
- Old renders pile up fast (~1 GB per full 1,900-frame render). Delete superseded frame folders and versions after the user approves the next version.
## Voice process lessons (user-caught, Earth split)
- Five voice "improvements" in a row (speed-ups, leveling, take-picking, pitch-matching) all got rejected; the user finally asked to "redo the voice entirely, base it on our old video". Start from the plain VOICE-QWEN recipe and change ONE thing per draft.
