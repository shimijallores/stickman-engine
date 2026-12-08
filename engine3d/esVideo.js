// EARTH SPLIT: frame logic. Scene per time (esAnim.sceneAt): space / farmGold / farmNightO / road / farmDay / farmNight / other.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buildWorld, morphHalf, updateRing, R, S0, FARM, ROAD, OTHER, CEN } from "./esWorld.js";
import { FPS, T, T_END, WS, WE, STAMPS, STAMP_OFF, sceneAt, gapAt, roundK, glowK, crustK, fieldK, orbitA, cutLineK, skyEl, carX, vanX, WALT, JUNE, KEMI, actWalt, actJune, actKemi } from "./esAnim.js";
import { camAt, CUTS, SUBJ } from "./esCam.js";
import { buildCharacter } from "./rig/char.js";
import { walt as waltP, june as juneP, kemi as kemiP } from "./rig/defs7.js";
import { clamp, sm, lerp } from "./rig/motion.js";
import { glow } from "./lib.js";

const q = new URLSearchParams(location.search); const DPR = +(q.get("dpr") || 1);
const Wd = 720, Hd = 1280, K = 0.0023;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(DPR); renderer.setSize(Wd, Hd); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.getElementById("stage").appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(50, Wd / Hd, 0.05, 1500);
const W = buildWorld(scene);
// the glowing cut line around the whole Earth at the start
const cutLine = new THREE.Mesh(new THREE.TorusGeometry(R * 1.004, 0.07, 8, 160), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0, fog: false })); cutLine.rotation.x = Math.PI / 2; W.pivot.add(cutLine);
const cutGlow = glow(0xffd080, 1, 0); W.pivot.add(cutGlow);
const lavaGlowA = glow(0xff7a2a, 1, 0); W.pivot.add(lavaGlowA);

async function makeActor(P, px) {
  const Wh = P.headW; const probe = buildCharacter({ ...P, mood: "smile" }, "pr"); const Bs = Math.max((-probe.top + 0.9 * Wh) * 1.22, 3.6 * Wh), yBot = 0.18 * Wh;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const ctx = canvas.getContext("2d"); const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(Bs * K, Bs * K), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, fog: false })); mesh.position.y = (Bs / 2 - yBot) * K + 0.035;
  const g = new THREE.Group(); g.add(mesh); scene.add(g);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x10081a, transparent: true, opacity: 0.38, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const img = new Image();
  return { P, g, shadow, Bs, async draw(o) {
    const r = buildCharacter({ ...P, mood: o.mood, sweat: o.sweat, look: o.look, faceShift: o.faceShift, blink: o.blink, noShadow: true, pose: o.pose }, "a");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-Bs / 2} ${yBot - Bs} ${Bs} ${Bs}"><defs>${r.defs}</defs>${r.body}</svg>`;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode(); ctx.clearRect(0, 0, px, px);
    ctx.save(); ctx.shadowColor = o.rim || "rgba(255,236,210,0.9)"; ctx.shadowBlur = 6; ctx.drawImage(img, 0, 0, px, px); ctx.restore(); ctx.drawImage(img, 0, 0, px, px); tex.needsUpdate = true; } };
}
const walt = await makeActor(waltP, 1024), june = await makeActor(juneP, 1024), kemi = await makeActor(kemiP, 1024);

const words = await (await fetch("/esvo/words.json")).json(); const script = (await (await fetch("/esvo/script.txt")).text()).trim().split(/\s+/);
const groups = (() => { const g = []; let cur = []; const flush = () => { if (cur.length) { g.push({ text: cur.map((i) => script[i].replace(/[.,!?;:]$/, "")).join(" "), a: words[cur[0]].start }); cur = []; } }; words.forEach((_, i) => { cur.push(i); if (cur.length === 2 || /[.,!?;:]$/.test(script[i])) flush(); }); flush(); return g; })();
const capEl = document.getElementById("cap"), stampEl = document.getElementById("stamp"), sttEl = document.getElementById("stt");

const composer = new EffectComposer(renderer); composer.setPixelRatio(DPR); composer.setSize(Wd, Hd); composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.00006, maxblur: 0.01 }); composer.addPass(bokeh); composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.12 }, vig: { value: 0.4 }, flash: { value: 0 }, fcol: { value: new THREE.Vector3(1, 1, 1) }, warm: { value: 0 }, cold: { value: 0 } }, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "uniform sampler2D tDiffuse;uniform float sat,vig,flash,cold,warm;uniform vec3 fcol;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),c.rgb,sat);col=(col-.5)*1.07+.5;col=mix(col,col*vec3(.9,.97,1.08)+vec3(0.,.01,.03),cold);col=mix(col,col*vec3(1.08,.97,.86),warm);vec2 d=vUv-.5;col*=1.-vig*dot(d,d)*1.8;col=mix(col,fcol,flash);gl_FragColor=vec4(col,1.);}" }); composer.addPass(grade);

const C = (h) => new THREE.Color(h);
// per-scene look: sky dome, fog, hemi, key light, actor tint + rim
const LOOK = {
  farmGold:   { sky: "skyGold", fog: ["#e8c8a0", 0.006], hemi: ["#ffe0b8", "#5a4a2a", 1.05], key: ["#ffc890", 2.8, [-30, 14, 8]], tint: [1, 0.95, 0.86], rim: "rgba(255,210,150,0.95)", warm: 0.35, cold: 0, set: "farm", sky3: "B", skyR: 110 },
  farmNightO: { sky: "skyNightO", fog: ["#3a1a10", 0.012], hemi: ["#ff9050", "#2a0e06", 0.85], key: ["#ff7a30", 1.9, [0, 30, -50]], tint: [1, 0.66, 0.5], rim: "rgba(255,150,80,0.95)", warm: 0.3, cold: 0, set: "farm", sky3: "B", skyR: 110 },
  road:       { sky: "skyRoad", fog: ["#2a1820", 0.008], hemi: ["#a070a0", "#1a1010", 0.75], key: ["#ff8a40", 1.6, [-60, 18, -10]], tint: [1, 0.8, 0.75], rim: "rgba(255,170,110,0.9)", warm: 0.15, cold: 0.1, set: "road", sky3: "B", skyR: 70 },
  farmDay:    { sky: "skyDay", fog: ["#cfe4f4", 0.004], hemi: ["#dcecff", "#6a6a4a", 1.25], key: ["#fff4e0", 2.6, [18, 30, 16]], tint: [1, 1, 1], rim: "rgba(255,240,220,0.9)", warm: 0.05, cold: 0, set: "farm", sky3: "B", skyR: 90 },
  farmNight:  { sky: "skyNight", fog: ["#0e1430", 0.012], hemi: ["#7a8ac8", "#1a1a30", 1.15], key: ["#9eb0ff", 1.0, null], tint: [0.66, 0.72, 0.95], rim: "rgba(170,190,255,0.9)", warm: 0, cold: 0.25, set: "farm", sky3: "B", skyR: 120 },
  other:      { sky: "skyNight", fog: ["#0e1430", 0.01], hemi: ["#7a8ac8", "#2a2a30", 1.15], key: ["#9eb0ff", 1.0, null], tint: [0.7, 0.74, 0.95], rim: "rgba(170,190,255,0.9)", warm: 0, cold: 0.2, set: "other", sky3: "A", skyR: 120 },
};
const SETS = { farm: [FARM, W.farm], road: [ROAD, W.road], other: [OTHER, W.other] };
const tmp = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), X1 = new THREE.Vector3(1, 0, 0);
let lastK = -1;

window.renderFrame = async (f) => {
  const t = f / FPS, cam = window.__cam ? window.__cam : camAt(t); const cp = new THREE.Vector3(...cam.pos);
  camera.position.copy(cp); camera.lookAt(...cam.look); camera.rotation.z += cam.roll; camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const sc = sceneAt(t), inSpace = sc === "space", L = LOOK[sc];
  W.windU.value = t;
  // ------------------------------------------------ the halves: gap, rounding, glow, crust, rings, orbit
  const k = roundK(t); if (Math.abs(k - lastK) > 1e-4) { morphHalf(W.G, k); lastK = k; }
  const gap = gapAt(t), half = gap / 2;
  W.A.position.set(0, -half, 0); W.B.position.set(0, half, 0);
  const spin = 0.05 * t; W.A.rotation.order = W.B.rotation.order = "ZYX"; W.A.rotation.set(spin, 0, -Math.PI / 2); W.B.rotation.set(-spin * 0.8, 0, Math.PI / 2);
  W.pivot.rotation.set(0.25 * sm((t - T.y1 + 0.5) / 2), 0, orbitA(t));
  W.faceMat.emissiveIntensity = Math.max(0.12, glowK(t)); W.faceMat.map.rotation = W.faceMat.emissiveMap.rotation = 0.03 * t;
  W.crustMat.opacity = crustK(t); W.crustMat.depthWrite = false;
  updateRing(W, t, T, k);
  W.field.visible = fieldK(t) > 0.01; W.field.material.opacity = 0.22 * fieldK(t) * (0.8 + 0.2 * Math.sin(t * 9)); W.field.scale.y = Math.max(0.01, gap - 0.4); W.field.material.map.offset.y = -t * 0.6;
  { const ck = cutLineK(t), fade = 1 - sm((t - T.sep0) / 0.6); cutLine.material.opacity = ck * fade; cutLine.visible = cutLine.material.opacity > 0.01; cutLine.scale.setScalar(1 + 0.02 * Math.sin(t * 20)); cutGlow.scale.setScalar(R * 3.4 * ck); cutGlow.material.opacity = 0.7 * ck * fade; }
  { const gk = clamp((glowK(t) - 0.5) / 0.9) * (1 - k); lavaGlowA.position.set(0, 0, 0); lavaGlowA.scale.setScalar(R * 2.6 * gk + 0.01); lavaGlowA.material.opacity = inSpace ? 0.5 * gk * clamp(gap / 6) : 0; }
  // gravity arrows + rim glow (on "corners")
  { const on = t > T.grav + 0.3 && t < T.d30 + 1.2; const pk = sm((t - T.corners + 0.2) / 0.4) * (1 - sm((t - T.d30 - 0.6) / 0.6));
    W.arrows.forEach((a, i) => { a.visible = on && t > T.pull0 - 0.4; const ph = ((t * 1.4 + i * 0.13) % 1); a.position.copy(a.userData.p0).lerp(new THREE.Vector3(CEN, 0, 0), 0.06 + 0.08 * ph); a.scale.setScalar(2.2 * (1.0 + 0.15 * Math.sin(t * 6 + i))); });
    for (const h of [W.A, W.B]) { const rim = h.userData.rim; rim.material.opacity = on ? 0.95 * pk * (0.7 + 0.3 * Math.sin(t * 10)) : 0; rim.visible = rim.material.opacity > 0.01; rim.scale.setScalar(lerp(1, 0.9, k)); } }
  // ------------------------------------------------ space vs ground sets, skies, fog, light
  W.spaceG.visible = inSpace; W.spLight.intensity = inSpace ? 3.0 : 0; W.amb.intensity = inSpace ? 0.14 : 0;
  for (const s of W.skies) { s.visible = false; s.position.copy(cp); }
  if (inSpace) { W.space.visible = true; scene.fog.density = 0; scene.background = C("#04030c"); W.hemi.intensity = 0; W.sun.intensity = 0; grade.uniforms.warm.value = 0.05; grade.uniforms.cold.value = 0.05; }
  else { W[L.sky].visible = true; scene.fog.color.set(L.fog[0]); scene.fog.density = L.fog[1]; scene.background = C(L.fog[0]);
    W.hemi.color.set(L.hemi[0]); W.hemi.groundColor.set(L.hemi[1]); W.hemi.intensity = L.hemi[2]; grade.uniforms.warm.value = L.warm; grade.uniforms.cold.value = L.cold;
    const [o] = SETS[L.set]; W.sun.color.set(L.key[0]); W.sun.intensity = L.key[1];
    if (L.key[2]) W.sun.position.set(o.x + L.key[2][0], o.y + L.key[2][1], o.z + L.key[2][2]); else W.sun.position.set(cp.x + 12, cp.y + 30, cp.z + 18); // cold key follows the camera at night
    W.sun.target.position.set(o.x, 0, o.z - 1); W.sun.target.updateMatrixWorld(); }
  for (const [nm, [, g]] of Object.entries(SETS)) g.visible = !inSpace && L.set === nm;
  // night practicals
  { const night = sc === "farmNightO" || sc === "farmNight"; W.winMats.forEach((m) => (m.emissiveIntensity = night ? 1.6 : 0)); W.porchLampMat.emissiveIntensity = night ? 2 : 0; W.porchGlow.material.opacity = night ? 0.85 : 0; W.porchLight.intensity = night ? 10 : 0; W.hutLight.intensity = sc === "other" ? 10 : 0; }
  W.fan.rotation.z = -t * 1.6;
  // ------------------------------------------------ the other half in the sky (copy of B from the farm/road, of A from the beach)
  W.skyB.visible = W.skyA.visible = false; W.skyGlow.material.opacity = 0;
  if (!inSpace) {
    const S = L.sky3 === "A" ? W.skyA : W.skyB; S.visible = true; const h = S.userData.h; const Dd = 600;
    let dir; if (sc === "road") dir = new THREE.Vector3(-1, 0.32, -0.45).normalize(); else { const el = sc === "farmGold" ? skyEl(t) : sc === "farmDay" ? 0.32 : 0.38; dir = new THREE.Vector3(-0.12, Math.sin(el), -Math.cos(el)).normalize(); }
    S.position.copy(cp).addScaledVector(dir, Dd); S.scale.setScalar(L.skyR);
    const roundSc = sc === "farmDay" || sc === "farmNight" || sc === "other"; const td = roundSc ? dir.clone().negate().applyAxisAngle(up, 0.5).applyAxisAngle(X1, 0.35).normalize() : dir.clone().applyAxisAngle(up, 0.95).normalize(); S.quaternion.setFromUnitVectors(X1, td); h.rotation.set(0, 0, 0); h.scale.setScalar(1);
    h.userData.ring.material.size = 1.4 * L.skyR / 10 * 0.9; h.userData.rim.visible = false;
    const dome = h.userData.dome; dome.material = L.sky3 === "A" ? W.domeMatA : W.domeMatB;
    W.skyGlow.position.copy(S.position).addScaledVector(dir, -L.skyR * 0.5); W.skyGlow.scale.setScalar(L.skyR * 5.5); W.skyGlow.material.opacity = sc === "farmNightO" ? 0.75 : sc === "road" ? 0.55 : sc === "farmNight" || sc === "other" ? 0.18 : 0.0; W.skyGlow.material.color.set(sc === "farmNight" || sc === "other" ? 0x9ac0ff : 0xff8a3a);
  }
  // sky copies are lit by the space light direction only in space; on the ground the scene key light does it (good enough), plus ambient at night
  if (!inSpace) W.amb.intensity = sc === "farmNight" || sc === "other" ? 0.35 : sc === "farmNightO" ? 0.2 : 0.05;
  // ------------------------------------------------ road traffic
  if (sc === "road") { W.cars.forEach((c) => { c.position.set(carX(c, t), 0, -1.6); c.rotation.y = 0; c.position.y = 0.01 * Math.sin(t * 20 + c.userData.x0); }); W.van.position.set(vanX(t), 0, 1.6); W.van.visible = t > T.van0 - 0.6; W.vanBeacon.material.opacity = 0.5 + 0.5 * Math.sin(t * 14); }
  // ------------------------------------------------ actors
  for (const [a, P, fn, act, nm] of [[walt, waltP, WALT, actWalt, "W"], [june, juneP, JUNE, actJune, "J"], [kemi, kemiP, KEMI, actKemi, "K"]]) {
    const kk = fn(t); a.g.visible = a.shadow.visible = !!kk && !inSpace; if (!a.g.visible) continue;
    const [o] = SETS[L.set]; const px = o.x + kk.p[0], py = o.y + kk.p[1], pz = o.z + kk.p[2];
    a.g.position.set(px, py, pz); a.g.rotation.y = Math.atan2(cp.x - px, cp.z - pz); a.shadow.position.set(px, 0.015, pz); const hs = 1 / (1 + 0.8 * kk.p[1]); a.shadow.scale.set(0.42 * hs, 0.18 * hs, 1); a.shadow.material.opacity = 0.38 * hs;
    const o2 = act(P, t, kk); o2.rim = L.rim; await a.draw(o2); a.g.children[0].material.color.setRGB(...L.tint);
  }
  // ------------------------------------------------ DoF, flashes, HUD
  const dist = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]); const fdist = inSpace ? dist : Math.min(dist, 12);
  bokeh.uniforms.focus.value = fdist; bokeh.uniforms.aperture.value = inSpace ? 0.0 : Math.min(0.00025, 0.0005 / Math.max(1.4, fdist)); bokeh.uniforms.maxblur.value = inSpace ? 0.0 : 0.008;
  { let fl = 0; const pulse = (tc, a, b, s = 1) => { const d = t - tc; return d > -a && d < b ? s * (d < 0 ? 1 + d / a : 1 - d / b) : 0; };
    for (const tc of CUTS) { const v = pulse(tc, 0.12, 0.3, 0.85); if (v > fl) { fl = v; grade.uniforms.fcol.value.set(1, 0.96, 0.9); } }
    { const v = pulse(T.sep0 + 0.05, 0.08, 0.35, 0.5); if (v > fl) { fl = v; grade.uniforms.fcol.value.set(1, 0.9, 0.7); } }
    grade.uniforms.flash.value = clamp(fl, 0, 1); }
  composer.render();
  let gi = -1; for (let i = 0; i < groups.length; i++) if (t >= groups[i].a - 0.03) gi = i; const gc = groups[Math.max(0, gi)]; const age = t - gc.a; capEl.textContent = gi < 0 ? "" : gc.text; capEl.style.transform = `translate(-50%,0) scale(${(0.78 + 0.22 * Math.min(1, Math.max(0, age) / 0.12)).toFixed(3)})`; capEl.style.opacity = t > WE[WE.length - 1] + 0.8 ? "0" : "1";
  { let si = -1; for (let i = 0; i < STAMPS.length; i++) if (t >= STAMPS[i][0]) si = i; const off = STAMP_OFF.some(([a, b]) => t >= a && t < b); stampEl.style.opacity = si < 0 || off ? "0" : "1"; if (si >= 0) { sttEl.textContent = STAMPS[si][1]; const a = t - STAMPS[si][0]; const scl = a < 0.14 ? lerp(1.7, 0.94, a / 0.14) : a < 0.26 ? lerp(0.94, 1, (a - 0.14) / 0.12) : 1; stampEl.style.transform = `scale(${scl.toFixed(3)})`; sttEl.style.color = si >= 2 ? "#bfe6ff" : "#ffd9a0"; } }
  return { t, sc };
};

// ---- audit: is the subject in frame / blocked, camera inside geometry
let OCC = null;
window.auditFrame = async (f) => {
  const r0 = await window.renderFrame(f);
  if (!OCC) { OCC = []; const skip = new Set([walt.g, june.g, kemi.g]); scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh) return; const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.side === THREE.BackSide || m.depthWrite === false) return; let p = o, bad = false; while (p) { if (skip.has(p) || p === W.skyA || p === W.skyB) bad = true; p = p.parent; } if (!bad) OCC.push(o); }); }
  const rc = new THREE.Raycaster(); const cp = camera.position.clone();
  const vis = OCC.filter((o) => { let p = o; while (p) { if (p.visible === false) return false; p = p.parent; } return true; });
  const hit = (dir, far) => { rc.set(cp, dir); rc.near = 0.02; rc.far = far; const h = rc.intersectObjects(vis, false); return h[0] || null; };
  const acts = [["W", walt, 1.55], ["J", june, 1.1], ["K", kemi, 1.45]].filter(([, a]) => a.g.visible).map(([n, a, hh]) => { const tp = a.g.position.clone(); tp.y += hh; const d = tp.clone().sub(cp), dist = d.length(); d.normalize(); const ndc = tp.clone().project(camera); const inF = ndc.z < 1 && Math.abs(ndc.x) < 0.95 && ndc.y > -0.55 && ndc.y < 0.95; const h = hit(d, dist - 0.25); return { n, inF, bl: !!h, d: +dist.toFixed(1), hf: +((hh + 0.2) / (2 * dist * Math.tan(camera.fov * Math.PI / 360))).toFixed(2) }; });
  let inside = 0; for (const dd of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (hit(new THREE.Vector3(...dd), 0.25)) inside++;
  const tt = f / FPS; const sj = (SUBJ.find(([a, b]) => tt >= a && tt < b) || [0, 0, ""])[2];
  return { f, t: +tt.toFixed(2), sc: r0.sc, cam: [cp.x, cp.y, cp.z].map((x) => +x.toFixed(1)), acts, nearFrac: 0, inside, subj: sj };
};
window.__dbg = { camera, scene, W, THREE };
window.__ready = true;
void S0; void tmp; void WS; void T_END;
