// DOOMSDAY: frame logic. Zones by camera position: space (altitude), bunker (near BUNK), farm (x > 180), deep sea (under the lid), else Lisbon.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildWorld, paintLED, SEA, FLOOR, HOLE, SUN0, SPACE } from "./ejWorld.js";
import { buildExtra, E0, OUT, LAT, TIPS, FARM, BUNK, ICE_TOP } from "./dmExtra.js";
import { FPS, NF, T, T_END, WS, WE, ottoK, mayaK, niaK, zebK, sunR, COIN_R, earthPos, pouchPos, pullK, skyK, snowK, capK, frostK, iceK, lidT, heatK, cropK, farmSnowK, iceLevel, buryK, tempAt, tramX, STAMPS } from "./dmAnim.js";
import { camAt, SUBJ } from "./dmCam.js";
import { actOtto, actMaya, actNia, actZeb } from "./dmActing.js";
import { buildCharacter } from "./rig/char.js";
import { otto as ottoP, maya as mayaP, nia as niaP, zeb as zebP } from "./rig/defs6.js";
import { clamp, sm, lerp } from "./rig/motion.js";
import { glow } from "./lib.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const W = 720, H = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 1500);
const HW = buildWorld(scene); const X = buildExtra(scene, HW);
HW.scope.visible = false; HW.star.visible = false; HW.moonE.visible = false;
HW.menuTex.image.getContext("2d"); { const g = HW.menuTex.image.getContext("2d"); g.fillStyle = "#1f2a24"; g.fillRect(14, 14, 228, 228); g.fillStyle = "#f4f1ea"; g.font = "900 44px Inter, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("JULY", 128, 70); g.fillText("ICE CREAM", 128, 128); g.fillStyle = "#ff6a4a"; g.fillText("CLOSED", 128, 190); HW.menuTex.needsUpdate = true; }
// plug the old fishing hole in the lid (after the burial nothing lets light in)
const plug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1, 3.4), HW.lid.children[0].material); plug.position.set(0, -0.5, 0); HW.lid.add(plug);
// glass prop (Otto polishes it on day one) + coin
const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.1, 16), new THREE.MeshStandardMaterial({ color: "#dff4ff", roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.75 })); scene.add(glass);
const coin = new THREE.Group(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(COIN_R, COIN_R, 0.005, 32), new THREE.MeshStandardMaterial({ color: "#e8c04a", metalness: 0.5, roughness: 0.35, emissive: "#a8801a", emissiveIntensity: 0.55 })); m.rotation.x = Math.PI / 2; coin.add(m); coin.add(new THREE.Mesh(new THREE.TorusGeometry(COIN_R, 0.003, 8, 32), new THREE.MeshStandardMaterial({ color: "#b8902a", metalness: 0.8, roughness: 0.3 }))); } scene.add(coin);
const coinGlint = glow(0xfff0c0, 0.12, 0); coin.add(coinGlint);

async function makeActor(P, px) {
  const Wd = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); const Bs = Math.max((-probe.top + 0.9 * Wd) * 1.22, 3.6 * Wd), yBot = 0.18 * Wd;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); mesh.position.y = (Bs / 2 - yBot) * K + 0.035;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x10081a, transparent: true, opacity: 0.38, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image();
  return { P, g, shadow, Bs, async draw(pose, o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, faceShift: o.faceShift, blink: o.blink, noShadow: true, pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px);
    ctx.save(); ctx.shadowColor = o.rim || "rgba(255,236,210,0.9)"; ctx.shadowBlur = 6; ctx.drawImage(img, 0, 0, px, px); ctx.restore(); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; return r.hands; } };
}
const otto = await makeActor(ottoP, 1024), maya = await makeActor(mayaP, 1024), nia = await makeActor(niaP, 1024), zeb = await makeActor(zebP, 1024);

const words = await (await fetch("/dmvo2/words.json")).json(); const script = (await (await fetch("/dmvo2/script.txt")).text()).trim().split(/\s+/);
const groups = (() => { const g = []; let cur = []; const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => script[i].replace(/[.,!?;:]$/, "")).join(" "), a: words[cur[0]].start }); cur = []; } }; words.forEach((_, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]$/.test(script[i])) flush(); }); flush(); return g; })();
const capEl = document.getElementById("cap"), stampEl = document.getElementById("stamp"), sttEl = document.getElementById("stt");

const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.00006, maxblur: 0.01 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.12 }, vig: { value: 0.4 }, flash: { value: 0 }, fcol: { value: new THREE.Vector3(0.8, 0.9, 1) }, cold: { value: 0 } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,flash,cold;uniform vec3 fcol;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat);col=(col-.5)*1.07+.5;col=mix(col,col*vec3(.9,.97,1.08)+vec3(0.,.01,.03),cold);vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;col=mix(col,fcol,flash);gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

function handW(a, hand) { a.g.updateMatrixWorld(true); return a.g.localToWorld(new THREE.Vector3(hand[0] * K, -hand[1] * K + 0.035, 0.06)); }
function toSvg(a, wp) { a.g.updateMatrixWorld(true); const l = a.g.worldToLocal(wp.clone()); return [l.x / K, -(l.y - 0.035) / K]; }
function reach(a, P, pose, o, side, wp) { if (!wp) return; for (let it = 0; it < 3; it++) { const r = buildCharacter({ ...P, mood: o.mood, pose }, "rq"); const hp = r.hands[side], tg = toSvg(a, wp); const dx = (tg[0] - hp[0]) / P.headW, dy = (tg[1] - hp[1]) / P.headW; const A = pose.arms[side] = { ...pose.arms[side] }; A.h = [A.h[0] + dx, A.h[1] + dy]; const sg = side === "R" ? 1 : -1; A.e = [A.h[0] * 0.5 + sg * 0.1, A.h[1] * 0.5 + 0.09]; if (Math.abs(dx) + Math.abs(dy) < 0.004) break; } }
const C = (h) => new THREE.Color(h);
const FOG = { day: C("#bcd4ea"), dusk: C("#b9a6b4"), night: C("#1a2240"), grey: C("#aeb8c8"), deep: C("#04131d"), bunk: C("#1a120c") };
const HEMI = { day: [C("#dcecff"), C("#6a6a5a"), 1.25], dusk: [C("#ffd9c0"), C("#3a3550"), 1.0], night: [C("#7a8ac8"), C("#1a1a30"), 1.15], grey: [C("#dfe8f4"), C("#6a6a7a"), 1.2] };
const tmpV = new THREE.Vector3();

window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  camera.position.copy(cp); camera.lookAt(...cam.look); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix();
  const inBunk = cp.distanceTo(BUNK) < 25, inFarm = !inBunk && cp.x > 180 && cp.y < 120, lvl = iceLevel(t), buried = t > T.bury0 - 0.3;
  const under = !inBunk && !inFarm && cp.y < SEA - 0.02, inIce = buried && !under && cp.y < lvl && !inBunk && !inFarm;
  const alt = inBunk ? 0 : clamp((cp.y - 40) / 150), sk = skyK(t), sn = snowK(t);
  // ------------------------------------------------ skies / fog / hemi
  const outside = !under && !inBunk; HW.skyDusk.visible = HW.skyNight.visible = HW.skyGrey.visible = X.skyDay.visible = HW.space.visible = outside;
  const skyVis = (1 - alt) * (1 - sk.black); HW.skyDusk.material.opacity = skyVis * (1 - sk.night); HW.skyNight.material.opacity = skyVis * sk.night; HW.skyGrey.material.opacity = skyVis * sk.grey * (1 - sk.night); X.skyDay.material.opacity = skyVis * sk.day;
  [HW.skyDusk, HW.skyNight, HW.skyGrey, HW.space, X.skyDay].forEach((d) => d.position.copy(cp));
  const kn = sk.night;
  const fogC = FOG.dusk.clone().lerp(FOG.grey, sk.grey).lerp(FOG.day, sk.day).lerp(FOG.night, kn).lerp(C("#02030a"), sk.black);
  if (under) { scene.fog.color.copy(FOG.deep); scene.fog.density = 0.036; scene.background = FOG.deep; }
  else if (inBunk) { scene.fog.color.copy(FOG.bunk); scene.fog.density = 0.01; scene.background = FOG.bunk; }
  else { scene.fog.color.copy(fogC); scene.fog.density = (0.0032 + 0.004 * sn * (1 - sk.black) + (inFarm ? 0.006 * sk.grey : 0)) * (1 - alt) * (1 - 0.8 * sk.black); scene.background = null; }
  { const a = HEMI.dusk, b = HEMI.grey, c = HEMI.day, d = HEMI.night; HW.hemi.color.copy(a[0]).lerp(b[0], sk.grey).lerp(c[0], sk.day).lerp(d[0], kn); HW.hemi.groundColor.copy(a[1]).lerp(b[1], sk.grey).lerp(c[1], sk.day).lerp(d[1], kn);
    HW.hemi.intensity = inBunk ? 0.6 : under ? 0 : lerp(lerp(lerp(a[2], b[2], sk.grey), c[2], sk.day), d[2], kn) * (1 - 0.8 * alt) * (1 - 0.35 * sk.black); if (inBunk) { HW.hemi.color.set("#ffc890"); HW.hemi.groundColor.set("#2a1a10"); } }
  const sunI = (inBunk || under || inFarm) ? 0 : (2.6 * sk.day + 2.0 * (1 - sk.day) * (1 - sk.grey)) * (1 - kn) * (1 - alt) + 0.6 * sk.grey * (1 - kn); HW.sunLight.intensity = sunI;
  HW.sunLight.color.set(sk.day > 0.5 ? "#fff4e0" : sk.grey > 0.4 ? "#e6ecff" : "#ffc890"); if (sk.day > 0.5) HW.sunLight.position.set(-8, 30, -26); else HW.sunLight.position.set(-2, 8, -40);
  if (kn > 0.5 && !inBunk && !under && !inFarm) { HW.sunLight.intensity = 0.9 * kn * (1 - alt); HW.sunLight.color.set("#8ea4ff"); HW.sunLight.position.set(cp.x + 20, cp.y + 40, cp.z + 25); HW.sunLight.target.position.set(cp.x, cp.y - 10, cp.z - 20); HW.sunLight.target.updateMatrixWorld(); } else { HW.sunLight.target.position.set(0, 0, 0); HW.sunLight.target.updateMatrixWorld(); }
  X.farmLight.intensity = inFarm ? 1.0 : 0;
  HW.deepHemi.intensity = under ? 0.8 : 0; HW.deep.visible = under;
  grade.uniforms.cold.value = under ? 0.3 : inBunk ? 0 : 0.45 * sk.grey + 0.3 * kn + 0.2 * (1 - sk.day) * (t > T.m1 ? 1 : 0);
  // ------------------------------------------------ the sun on the Lisbon sky
  { const r = sunR(t), star = clamp((2.0 - r) / 1.6); const vis = outside && !inFarm && alt < 0.95 && t > T.dive - 0.5 && t < T.freeze0 + 1; HW.sun.visible = vis; HW.sunDisc.scale.setScalar(r); HW.sunDisc.quaternion.copy(camera.quaternion); HW.sunDisc.material.color.set(star > 0.5 ? "#f4f6ff" : sk.day > 0.5 ? "#fffbe8" : "#fff2d0");
    HW.sunGlow.scale.setScalar(r * 5.5 + star * 9); HW.sunGlow.material.opacity = 0.85 * (1 - 0.6 * sk.grey); HW.sunHalo.scale.setScalar(r * 14 * (1 - star) + 1); HW.sunHalo.material.opacity = 0.45 * (1 - star) * (1 - sk.grey);
    HW.sunSpark.scale.setScalar(26 * star); HW.sunSpark.material.opacity = star; HW.sunSpark.material.rotation = 0.2 * Math.sin(t * 0.7); HW.glitter.visible = false; }
  // ------------------------------------------------ lamps, city windows, tram, pigeons, boats
  const nightK = kn; HW.lampLight.intensity = 22 * nightK * (under ? 0 : 1) * (1 - buryK(t)); HW.lampGlow.material.opacity = 0.9 * nightK * (1 - buryK(t)); HW.lampGlass.material.emissiveIntensity = 1.6 * nightK;
  HW.cityLit.forEach((m) => (m.emissiveIntensity = 1.2 * nightK * (1 - buryK(t)))); HW.tram.position.x = tramX(t);
  HW.pigeons.forEach((p, i) => { const d = t - (T.m1 + 0.5 + 0.15 * i); if (d > 0) { p.position.set(p.userData.x0 + 2.2 * d * (i % 2 ? 1 : -1), 0.68 + 3.2 * d + 0.6 * d * d, -4.0 - 2.5 * d); p.rotation.z = 0.3 * Math.sin(d * 30); } else { p.position.set(p.userData.x0, 0.68, -4.0); p.rotation.z = 0; p.position.y += 0.02 * Math.abs(Math.sin(t * 3 + i)); } p.visible = d < 3; });
  HW.boats.forEach((b, i) => { const ft = Math.min(t, T.freeze0 + 1.5); b.position.x = b.userData.x0 + (0.5 + 0.2 * i) * ft; b.rotation.z = t < T.freeze1 ? 0.03 * Math.sin(t * 1.3 + i) : 0.05; });
  // ------------------------------------------------ snow (blue-white "air snow" at the end), caps, frost, LED
  { const air = t > T.air; const pos = HW.snow.geometry.attributes.position.array, b = HW.snowBase, n = b.length / 4; const vs = air ? 0.7 : 1.1;
    for (let i = 0; i < n; i++) { const sp = b[i * 4 + 3]; const yy = ((b[i * 4 + 1] - vs * sp * t) % 16 + 16) % 16; pos[i * 3] = cp.x + b[i * 4] + 0.35 * Math.sin(t * 1.3 * sp + i); pos[i * 3 + 1] = cp.y - 7 + yy; pos[i * 3 + 2] = cp.z + b[i * 4 + 2] + 0.3 * Math.cos(t * 1.1 * sp + i * 0.7); }
    HW.snow.geometry.attributes.position.needsUpdate = true; HW.snow.material.opacity = 0.95 * sn * (1 - alt); HW.snow.material.color.set(air ? "#bfe0ff" : "#ffffff"); HW.snow.material.size = air ? 0.16 : 0.09; HW.snow.visible = sn > 0.01 && outside && !inIce; }
  { const ck = capK(t); HW.caps.forEach((c) => { c.scale.y = Math.max(0.001, ck); c.visible = ck > 0.01; }); HW.frost.material.opacity = 0.85 * Math.max(frostK(t), 0.5 * ck); }
  { const tc = tempAt(t); paintLED(HW, tc + "°C", "#6ad0ff", "LISBOA  ·  12:00"); HW.ledGlow.material.color.set(0x6ad0ff); HW.ledGlow.material.opacity = 0.25 + 0.25 * nightK; }
  // ------------------------------------------------ sea ice / deep sea
  { const ik = iceK(t); HW.ice.material.opacity = ik; HW.ice.visible = ik > 0.005; HW.holeRim.visible = ik > 0.6 && !buried; HW.iceBits.visible = ik > 0.4; HW.iceBits.scale.y = clamp((ik - 0.4) / 0.6); HW.water.material.color.set(ik > 0.5 ? "#1a2a3a" : "#2a4a6a");
    plug.visible = buried; HW.lid.scale.y = buried ? 3.6 : lidT(t);
    if (under) { const hk = Math.max(heatK(t), buried ? 1 : 0); HW.heatSheet.material.opacity = 0.55 * hk; HW.heatSheet.position.y = SEA - HW.lid.scale.y - 0.3; HW.holeShaft.children.forEach((m) => (m.material.opacity = buried ? 0 : 0.12));
      HW.heat.forEach((s, i) => { const u = s.userData; const ph = ((t * 0.22 * u.sp + u.ph) % 1); const y = FLOOR + 1 + ph * (SEA - HW.lid.scale.y - FLOOR - 1.5); s.position.set(HOLE[0] + u.x + 0.6 * Math.sin(t * 2 + i), y, HOLE[2] + u.z); s.scale.setScalar(0.9 + 1.6 * ph); s.material.opacity = 0.55 * hk * Math.sin(ph * Math.PI) * (0.6 + 0.4 * Math.sin(t * 5 + i)); });
      HW.smoke.forEach((s, i) => { const u = s.userData, V = HW.vents[u.v].userData.top; const ph = ((t * 0.16 + u.ph) % 1); s.position.set(V.x + u.dx * ph + 0.3 * Math.sin(t * 1.5 + i), V.y + ph * 9, V.z + 0.4 * Math.cos(t * 1.2 + i)); s.scale.setScalar(0.8 + 3.2 * ph); s.material.opacity = 0.75 * (1 - ph); });
      HW.worms.forEach((w) => { const u = w.userData; w.rotation.x = 0.12 * Math.sin(t * 0.9 + u.ph); w.rotation.z = 0.12 * Math.cos(t * 0.7 + u.ph * 1.3); u.pl.scale.setScalar(1 + 0.12 * Math.sin(t * 2.4 + u.ph)); u.pl.rotation.y = t * 0.4 + u.ph; });
      HW.crabs.forEach((c, i) => { const a = c.userData.a + 0.15 * t * (i % 2 ? 1 : -1); const V = HW.vents[i % 3].position; c.position.set(V.x + c.userData.r * Math.cos(a), FLOOR + 0.35 + 0.02 * Math.abs(Math.sin(t * 12 + i)), V.z + c.userData.r * Math.sin(a)); c.rotation.y = -a; });
      HW.cracks.forEach((c, i) => c.material.color.setHSL(0.06, 1, 0.5 + 0.08 * Math.sin(t * 2 + i)));
      { const p = HW.mSnow.geometry.attributes.position.array, b = HW.mSnowBase; for (let i = 0; i < p.length / 3; i++) p[i * 3 + 1] = FLOOR + ((b[i * 3 + 1] - FLOOR - 0.25 * t) % 32 + 32) % 32; HW.mSnow.geometry.attributes.position.needsUpdate = true; }
      HW.ventLight.intensity = 22 + 4 * Math.sin(t * 7); }
  }
  // ------------------------------------------------ the ice sheet burying Lisbon
  X.iceSheet.visible = buried && !under && !inIce && !inBunk && !inFarm; X.iceSheet.position.y = lvl - 100; X.ridges.visible = X.iceSheet.visible && buryK(t) > 0.6; X.ridges.position.y = lvl;
  HW.water.visible = HW.ice.visible = !(buried && buryK(t) > 0.3) || under; if (under) HW.water.visible = false;
  // ------------------------------------------------ farm: crops die, palms droop, snow covers
  { X.farm.visible = inFarm; if (inFarm) { const ck = cropK(t), fs = farmSnowK(t); X.crops.material.color.set("#c8b040").lerp(C("#6a4a2a"), ck).lerp(C("#e8eef4"), 0.6 * fs); X.farmSnow.material.opacity = 0.85 * fs;
      const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e = new THREE.Euler(); X.cropBase.forEach(([x, z, h, lean, ph], i) => { e.set(lean + ck * 0.9 * (0.6 + 0.4 * Math.sin(ph)), 0, 0.05 * Math.sin(t * 1.5 + ph) * (1 - ck)); qq.setFromEuler(e); m4.compose(tmpV.set(x, 0, z), qq, new THREE.Vector3(1, h * (1 - 0.25 * ck), 1)); X.crops.setMatrixAt(i, m4); }); X.crops.instanceMatrix.needsUpdate = true;
      X.palms.forEach((p, i) => { p.userData.fr.rotation.x = 0.05 * Math.sin(t * 1.1 + i); p.userData.fr.children.forEach((lf, k) => { if (lf.rotation) lf.rotation.z = -0.35 - 0.15 * (k % 2) - 0.5 * ck; if (lf.material) lf.material.color.set("#3f8a3a").lerp(C("#8a7a4a"), ck * 0.8).lerp(C("#f0f4f8"), 0.5 * fs); }); }); } }
  // ------------------------------------------------ bunker lights flicker
  { X.bunker.visible = inBunk; [X.bunkLight, X.bunkLight2, X.bunkLight3].forEach((l) => (l.visible = inBunk)); X.geoGlow.visible = X.rtgGlow.visible = inBunk; const aged = t > T.zeb0; X.fungus.visible = aged && inBunk; X.fungusGlows.forEach((g, i) => { g.visible = aged && inBunk; g.material.opacity = 0.4 + 0.12 * Math.sin(t * 1.7 + i); }); X.fungusLight.intensity = aged && inBunk ? 9 : 0; X.fungusLight2.intensity = aged && inBunk ? 6 : 0; X.bulbs.forEach((b, i) => (b.visible = !aged || i % 3 === 1));
    if (inBunk) { const fl = 1 + 0.08 * Math.sin(t * 13) * Math.sin(t * 7.3); X.bunkLight.intensity = (aged ? 18 : 30) * fl; X.bunkLight2.intensity = aged ? 6 : 26; X.bunkLight2.distance = 22; X.bunkLight3.intensity = 14; X.bunkLight3.distance = 9; X.geoGlow.material.opacity = 0.55 * fl; X.rtgGlow.material.opacity = 0.45 + 0.1 * Math.sin(t * 3); } }
  // ------------------------------------------------ SPACE: sun diorama, slingshot, the launch, outer planets
  { const inSpace = outside && alt > 0.02 && !inFarm; HW.spaceG.visible = inSpace; HW.spAmb.intensity = inSpace ? 0.45 : 0; HW.spLight.intensity = inSpace ? 6000 : 0; X.outerLight.intensity = inSpace ? 1.6 : 0;
    HW.planets.forEach((p) => { const u = p.userData, a = u.ph + u.sp * 0.16 * t; p.position.set(SPACE.sun.x + u.r * Math.cos(a), SPACE.sun.y, SPACE.sun.z + u.r * Math.sin(a)); p.rotation.y = t * 0.5; });
    const ep = earthPos(t); HW.earth.position.copy(ep); HW.earthDay.rotation.y = HW.earthIce.rotation.y = 0.35 * t; HW.earthIce.material.opacity = 0; HW.earthAtm.material.opacity = 0.6; HW.cut.visible = false;
    HW.orbitE.visible = true; HW.rogues.forEach((r) => (r.visible = false));
    HW.trail.forEach((d, i) => { const tt = t - i * 0.06; d.visible = inSpace && tt > T.release; if (d.visible) { d.position.copy(earthPos(tt)); d.material.opacity = 0.75 * (1 - i / HW.trail.length); } });
    // slingshot: bands from the fork tips to the cup ends, cup wraps Earth's back, cosmic hand pinches the cup
    const pc = pouchPos(t), back = OUT.clone().negate(); X.pouch.position.copy(pc); X.pouch.lookAt(pc.clone().add(back));
    const ends = [-1, 1].map((s) => pc.clone().addScaledVector(back, 2.0 * Math.cos(1.1)).addScaledVector(LAT, 2.0 * Math.sin(1.1) * s)); X.bands.forEach((m, i) => X.setBand(m, TIPS[i], ends[i]));
    const rel = t > T.release; camera.updateMatrixWorld(true); const cR = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), cU = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const pinch = rel ? E0.clone().addScaledVector(OUT, -PULLH - 2.0 - 2.5 * (t - T.release)) : pc.clone().addScaledVector(back, 2.0); const hp = pinch.clone().addScaledVector(cR, -2.0).addScaledVector(cU, -0.3);
    X.hand.position.copy(hp); X.hand.quaternion.copy(camera.quaternion); X.hand.scale.setScalar(0.62); X.hand.material.transparent = true; X.hand.material.opacity = rel ? clamp(1 - (t - T.release) / 0.45) : 1; X.hand.visible = X.hand.material.opacity > 0.01; { const mp = rel ? X.handOpen : X.handPinch; if (X.hand.material.map !== mp) { X.hand.material.map = mp; X.hand.material.needsUpdate = true; } } X.hand.material.opacity = 1; X.handGlow.position.copy(hp); X.handGlow.material.opacity = rel ? 0.35 * Math.max(0, 1 - (t - T.release) / 2) : 0.35;
    X.jup.rotation.y = 0.2 * t; X.sat.children[0].rotation.y = 0.25 * t; }
  // ------------------------------------------------ actors
  const near = (k) => k && cp.distanceTo(tmpV.set(k.x, k.y, k.z)) < 30 && !under && alt < 0.5;
  let oo = null, oH = null;
  for (const [a, P, kf, act, nm, off] of [[otto, ottoP, ottoK, actOtto, "O", 0], [maya, mayaP, mayaK, actMaya, "M", 1.3], [nia, niaP, niaK, actNia, "N", 2.1], [zeb, zebP, zebK, actZeb, "Z", 0.9]]) {
    const k = kf(t); a.g.visible = a.shadow.visible = !!(near(k) && !inIce); if (!a.g.visible) continue;
    a.g.position.set(k.x, k.y, k.z); a.g.rotation.y = Math.atan2(cp.x - k.x, cp.z - k.z); a.shadow.position.set(k.x, k.y + 0.012, k.z); a.shadow.scale.set(0.42, 0.18, 1);
    const o = act(P, t, k, { fd: 1, sideK: 0.35 }); if (o.reach) for (const s of ["L", "R"]) if (o.reach[s]) reach(a, P, o.pose, o, s, o.reach[s]);
    o.rim = nm === "Z" ? "rgba(150,255,210,0.95)" : inBunk ? "rgba(255,190,120,0.95)" : nightK > 0.5 ? "rgba(170,190,255,0.9)" : sk.grey > 0.5 ? "rgba(235,245,255,0.95)" : "rgba(255,236,210,0.9)";
    const hands = await a.draw(o.pose, o);
    const kk = inBunk ? 1 : 1 - 0.38 * nightK; a.g.children[0].material.color.setRGB(Math.min(1, kk + (inBunk ? 0 : 0)), Math.min(1, (inBunk ? 0.92 : 1 - 0.3 * nightK)), Math.min(1, inBunk ? 0.82 : 1 - 0.05 * nightK));
    if (nm === "O") { oo = o; oH = hands; }
  }
  coin.visible = !!(oo?.props?.coin && oH) && otto.g.visible; if (coin.visible) { coin.position.copy(handW(otto, oH.R)); coin.position.y += 0.012; coin.lookAt(cp); coinGlint.material.opacity = t > T.coin - 0.1 && t < T.coin + 0.5 ? 0.9 * Math.sin(clamp((t - T.coin + 0.1) / 0.6) * Math.PI) : 0; coinGlint.scale.setScalar(0.25); }
  glass.visible = !!(oo?.props?.glass && oH) && otto.g.visible; if (glass.visible) { glass.position.copy(handW(otto, oH.L)); glass.position.y += 0.05; }
  // ------------------------------------------------ DoF, whip blur, flashes, HUD
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); const coinShot = t > T.m3 - 0.1 && t < T.farm - 0.2; const fdist = coinShot ? 3.4 : Math.min(dist, 40);
  bokeh.uniforms.focus.value = fdist; bokeh.uniforms.aperture.value = coinShot ? 0.00004 : Math.min(0.0003, 0.0005 / Math.max(1.4, fdist)); bokeh.uniforms.maxblur.value = alt > 0.5 ? 0.004 : 0.01;
  let blur = 0; if (!window.__cam) { const pc = camAt(Math.max(0, t - 1 / FPS)); const dl = Math.hypot(cam.look[0] - pc.look[0], cam.look[1] - pc.look[1], cam.look[2] - pc.look[2]) + 0.35 * Math.hypot(cam.pos[0] - pc.pos[0], cam.pos[1] - pc.pos[1], cam.pos[2] - pc.pos[2]); blur = clamp((dl * FPS / Math.max(6, dist * 2.4) - 3.0) * 2.6, 0, 8); if (pc && Math.hypot(cam.pos[0] - pc.pos[0], cam.pos[1] - pc.pos[1], cam.pos[2] - pc.pos[2]) > 40) blur = 0; }
  renderer.domElement.style.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : "none";
  { let fl = 0; const pulse = (tc, a, b, s = 1) => { const d = t - tc; return d > -a && d < b ? s * (d < 0 ? 1 + d / a : 1 - d / b) : 0; };
    const cuts = [[T.dive + 0.3, [0.75, 0.88, 1]], [T.farm, [0.92, 0.95, 1]], [T.y1, [0.75, 0.85, 1]], [T.bunk, [1, 0.8, 0.55]], [T.k10, [0.85, 0.92, 1]], [T.zeb0, [0.6, 1, 0.85]]];
    for (const [tc, col] of cuts) { const v = pulse(tc, 0.18, 0.35); if (v > fl) { fl = v; grade.uniforms.fcol.value.set(...col); } }
    { const v = pulse(T.release, 0.05, 0.3, 0.45); if (v > fl) { fl = v; grade.uniforms.fcol.value.set(0.85, 0.75, 1); } }
    const d3 = Math.abs(cp.y - SEA); if (d3 < 0.9 && t > T.hole - 1 && t < T.bunk) { const v = 0.5 * (1 - d3 / 0.9); if (v > fl) { fl = v; grade.uniforms.fcol.value.set(0.7, 0.85, 0.95); } }
    if (t > T.plunge && (inIce || (cp.y < lvl + 0.3 && cp.y > SEA - 4))) { fl = Math.max(fl, 0.92); grade.uniforms.fcol.value.set(0.72, 0.88, 0.98); }
    grade.uniforms.flash.value = clamp(fl, 0, 1); }
  composer.render();
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a; capEl.textContent = gi < 0 ? "" : gc.text; capEl.style.transform = `translate(-50%,0) scale(${(0.78 + 0.22 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`; capEl.style.opacity = t > WE[144] + 0.8 ? "0" : "1";
  { let si = -1; for (let i = 0; i < STAMPS.length; i++) if (t >= STAMPS[i][0]) si = i; stampEl.style.opacity = si < 0 || (t > T.plunge && t < T.mil) ? "0" : "1"; if (si >= 0) { sttEl.textContent = STAMPS[si][1]; const a = t - STAMPS[si][0]; const sc = a < 0.14 ? lerp(1.7, 0.94, a / 0.14) : a < 0.26 ? lerp(0.94, 1, (a - 0.14) / 0.12) : 1; stampEl.style.transform = `scale(${sc.toFixed(3)})`; sttEl.style.color = si >= 5 ? "#9dff7a" : si >= 3 ? "#bfe6ff" : "#ffffff"; } }
  return { t };
};
const PULLH = 7.0;

// ---- audit: occlusion / readability per frame
let OCC = null;
window.auditFrame = async (f) => {
  await window.renderFrame(f);
  if (!OCC) { OCC = []; const skip = new Set([otto.g, maya.g, nia.g, zeb.g]); scene.traverse((o) => { if (!o.isMesh || o.isPoints || o.isSprite || o.isInstancedMesh) return; const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.side === THREE.BackSide || m.depthWrite === false) return; if (o === HW.water) return; let p = o, bad = false; while (p) { if (skip.has(p)) bad = true; p = p.parent; } if (!bad) OCC.push(o); }); }
  const rc = new THREE.Raycaster(); camera.updateMatrixWorld(true); const cp = camera.position.clone();
  const vis = OCC.filter((o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; });
  const hit = (dir, far) => { rc.set(cp, dir); rc.near = 0.02; rc.far = far; const h = rc.intersectObjects(vis, false); return h[0] || null; };
  const acts = [["O", otto], ["M", maya], ["N", nia], ["Z", zeb]].filter(([, a]) => a.g.visible).map(([n, a]) => { const tp = a.g.position.clone(); tp.y += n === "M" ? 1.12 : 1.3; const d = tp.clone().sub(cp), dist = d.length(); d.normalize(); const ndc = tp.clone().project(camera); const inF = ndc.z < 1 && Math.abs(ndc.x) < 0.95 && ndc.y > -0.55 && ndc.y < 0.95; const h = hit(d, dist - 0.25); const hgt = n === "M" ? 1.35 : 1.55; return { n, inF, bl: !!h, d: +dist.toFixed(1), hf: +(hgt / (2 * dist * Math.tan(camera.fov * Math.PI / 360))).toFixed(2), hitP: h ? [h.point.x, h.point.y, h.point.z].map((v) => +v.toFixed(1)) : null }; });
  let near = 0, tot = 0; for (const sx of [-0.8, -0.4, 0, 0.4, 0.8]) for (const sy of [-0.8, -0.5, -0.2, 0.1, 0.4, 0.7]) { const dd = new THREE.Vector3(sx, sy, 0.5).unproject(camera).sub(cp).normalize(); const h = hit(dd, 60); tot++; if (h && h.distance < 0.6) near++; }
  let inside = 0; for (const dd of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (hit(new THREE.Vector3(...dd), 0.25)) inside++;
  const tt = f / FPS; const sj = (SUBJ.find(([a, b]) => tt >= a && tt < b) || [0, 0, ""])[2];
  return { f, t: +tt.toFixed(2), cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(1)), acts, nearFrac: +(near / tot).toFixed(2), inside, below: false, subj: sj };
};
window.__dbg = { camera, otto, maya, nia, zeb, scene, HW, X, THREE, coin };
window.__ready = true;
