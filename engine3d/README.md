# engine3d — Three.js + 2D-rig sprite engine (Chromium swiftshader)
Run from this folder after `npm install` (setup.sh does it). Reference video = DOOMSDAY "Earth kicked out" (deliver/earth_kicked_out_v3.mp4).
- `node dmshot.mjs <outDir> <dpr> <a-b | f1,f2,..> <port>`  render frames (dm.html → dmVideo.js; `window.renderFrame(f)`); full render: `bash ../tools/render_all.sh out/dmfinal 1919 6 dmshot.mjs`.
- `node dmdbg.mjs '<[["name",frame,{"pos":[..],"look":[..],"fov":46,"roll":0}],..]>'` custom camera test shots → out/dbg/.
- `node dmaudit.mjs <a-b> <step> <port>` (run several ranges in parallel) then `python dmauditrep.py`: camera occlusion/readability audit (`window.auditFrame`).
- `node dmprobe.mjs '<js expr>' f1,f2` inspect world state; `node camq_dm.mjs t1 t2 ..` print camera at times; `node dmevents.mjs` → dmvo2/events.json (SFX times).
- Doomsday files: dmExtra.js (world additions) + ejWorld.js (sun/Earth/town base world), dmAnim.js (timeline, keyed to dmvo2/timing.js), dmActing.js (poses), dmCam.js (camera keys + flash cuts), dmVideo.js (frame logic), dmsheet*.mjs (cast sheets), dmvo2/ (VO + timing + SFX + mix).
- rig/: character rig (char.js, motion.js; defs.js–defs6.js = previous casts, kept so new casts never repeat them; defsBrand.js = channel mascot Pip).
- brand.mjs: YouTube profile + banner with Pip.
Copy-and-rename the dm* files to make a new video (<name>World/Anim/Acting/Cam/Video.js, <name>.html, <name>shot/audit/dbg.mjs); never edit the reference in place.
