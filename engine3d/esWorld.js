// EARTH SPLIT world. Layout (metres):
//  SPACE  S0 = (0, 3000, 0). Earth radius R = 10. Two halves in a pivot group at S0, split along Y:
//         half B (top) face DOWN, half A (bottom, Kansas) face UP; gap(t) between the faces. Camera mostly on +z (sunlit side).
//         Canonical half (local units, scaled by R): dome toward +x (x >= 0), flat face disk at x = 0 facing -x.
//         Rounding morph k: dome v -> c + r v, face (0,y,z) -> c + r(-sqrt(1-y²-z²), y, z), c = (3/8,0,0), r = 0.794 (half the volume).
//  FARM   origin (Kansas): Walt's mark (0,0,0); fence rail z = -0.7; hay bale (3.2,0,1.4); house (9,0,-4); barn (-10,0,-9);
//         silo (-13.5,0,-6); windmill (-6,0,-26); wheat everywhere except the yard (x -7..13, z -12..6). Sky world toward -z, up.
//  ROAD   (400,0,0): straight highway along x, lanes z = -1.6 (to +x, inland) and z = +1.6 (to -x, toward the edge glow).
//  OTHER  (-400,0,0): Kemi's beach on the other half: sand, sea toward -z, palms, a hut with a lit window.
import { THREE, mk, box, sph, rcyl, at, grp, ctex, glow, rnd, reseed, shade } from "./lib.js";
import { clamp, sm, lerp } from "./rig/motion.js";

export const R = 10, S0 = new THREE.Vector3(0, 3000, 0), FARM = new THREE.Vector3(0, 0, 0), ROAD = new THREE.Vector3(400, 0, 0), OTHER = new THREE.Vector3(-400, 0, 0);
export const CEN = 0.375, RAD = 0.794;
const css = (c) => "#" + new THREE.Color(c).getHexString();

// ------------------------------------------------------------------ textures
function earthTex() {
  return ctex(2048, 1024, (g, W, H) => { reseed(91);
    const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, "#1a4f9a"); sea.addColorStop(0.5, "#1f68c0"); sea.addColorStop(1, "#1a4f9a"); g.fillStyle = sea; g.fillRect(0, 0, W, H);
    // continents (rough): Americas on the left half, Europe/Africa/Asia/Australia on the right half
    const C = [[0.18, 0.3, 0.1, 0.14, "#5aa04a"], [0.22, 0.42, 0.05, 0.08, "#c8b064"], [0.27, 0.62, 0.05, 0.14, "#3f8f3c"], [0.3, 0.74, 0.03, 0.06, "#5aa04a"], [0.12, 0.2, 0.08, 0.05, "#7aa85a"],
      [0.53, 0.28, 0.05, 0.06, "#5aa04a"], [0.55, 0.52, 0.06, 0.15, "#d2b060"], [0.57, 0.64, 0.04, 0.08, "#4f9a46"], [0.7, 0.28, 0.14, 0.1, "#6aa050"], [0.66, 0.4, 0.05, 0.05, "#d8b86a"], [0.78, 0.46, 0.04, 0.05, "#4f9a46"], [0.84, 0.68, 0.05, 0.05, "#d0a050"]];
    for (const [x, y, rx, ry, col] of C) for (let k = 0; k < 22; k++) { g.fillStyle = k % 4 === 0 ? css(shade(col, 0.85)) : col; g.beginPath(); g.ellipse((x + (rnd() - 0.5) * rx * 1.6) * W, (y + (rnd() - 0.5) * ry * 1.4) * H, rx * W * (0.25 + rnd() * 0.3), ry * H * (0.2 + rnd() * 0.3), rnd() * 3, 0, 7); g.fill(); }
    g.fillStyle = "#f4f8fb"; g.fillRect(0, 0, W, H * 0.06); g.fillRect(0, H * 0.94, W, H);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.35})`; g.beginPath(); g.ellipse(rnd() * W, H * (0.1 + rnd() * 0.8), 30 + rnd() * 90, 6 + rnd() * 10, (rnd() - 0.5) * 0.4, 0, 7); g.fill(); }
  });
}
function faceTex() { // the cut: thin crust + ocean rim, mantle with convection swirls, outer core, white-hot inner core
  const t = ctex(1024, 1024, (g, W, H) => { reseed(13); const cx = W / 2, cy = H / 2, Rr = W / 2;
    const ring = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r * Rr, 0, 7); g.fill(); };
    ring(1, "#2a6ac0"); ring(0.985, "#7a5a3a"); ring(0.955, "#8a2a16");
    const gm = g.createRadialGradient(cx, cy, 0.5 * Rr, cx, cy, 0.955 * Rr); gm.addColorStop(0, "#ff7a1a"); gm.addColorStop(0.6, "#e0461a"); gm.addColorStop(1, "#9a2a14"); g.fillStyle = gm; g.beginPath(); g.arc(cx, cy, 0.95 * Rr, 0, 7); g.fill();
    for (let i = 0; i < 260; i++) { const a = rnd() * 7, r = (0.56 + rnd() * 0.37) * Rr; g.strokeStyle = rnd() > 0.5 ? "rgba(255,190,90,.35)" : "rgba(120,20,10,.35)"; g.lineWidth = 3 + rnd() * 7; g.beginPath(); g.arc(cx, cy, r, a, a + 0.2 + rnd() * 0.5); g.stroke(); }
    const gc = g.createRadialGradient(cx, cy, 0, cx, cy, 0.55 * Rr); gc.addColorStop(0, "#fffbe0"); gc.addColorStop(0.34, "#fff0a0"); gc.addColorStop(0.4, "#ffc23a"); gc.addColorStop(1, "#ff9a1a"); g.fillStyle = gc; g.beginPath(); g.arc(cx, cy, 0.55 * Rr, 0, 7); g.fill();
    g.strokeStyle = "rgba(120,40,10,.6)"; g.lineWidth = 5; for (const r of [0.55, 0.2]) { g.beginPath(); g.arc(cx, cy, r * Rr, 0, 7); g.stroke(); }
  }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.center.set(0.5, 0.5); return t;
}
function crustTex() { // cooled cut face: dark basalt with faint glowing cracks
  return ctex(1024, 1024, (g, W, H) => { reseed(17); g.fillStyle = "#4a3e3a"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 500; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.12)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 10 + rnd() * 40, 6 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(255,120,40,.55)"; g.lineWidth = 3; for (let k = 0; k < 40; k++) { let x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); } });
}
function spaceDome() {
  const t = ctex(2048, 1024, (g, W, H) => { reseed(31); g.fillStyle = "#04030c"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2400; i++) { const u = rnd(); const x = u * W, y = H * 0.2 + u * H * 0.55 + (rnd() - 0.5) * H * 0.22; g.fillStyle = `rgba(${140 + rnd() * 90},${120 + rnd() * 80},${200 + rnd() * 55},${0.02 + rnd() * 0.05})`; g.beginPath(); g.arc(x, y, 6 + rnd() * 26, 0, 7); g.fill(); }
    for (let i = 0; i < 2400; i++) { const r = rnd(); g.fillStyle = `rgba(255,${235 + rnd() * 20},${220 + rnd() * 35},${0.35 + rnd() * 0.65})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, r < 0.94 ? 0.6 + rnd() * 0.9 : 1.6 + rnd() * 1.4, 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.SphereGeometry(140, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -11; return m;
}
function skyMesh(stops, stars, order, glowAt) {
  const t = ctex(1024, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (glowAt) { const [gx, gy, gr2, col] = glowAt; const rg = g.createRadialGradient(gx * W, gy * H, 0, gx * W, gy * H, gr2 * W); rg.addColorStop(0, col); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
    if (stars) { reseed(5); for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; g.beginPath(); g.arc(rnd() * W, rnd() * H * 0.48, rnd() * 1.4 + 0.4, 0, 7); g.fill(); } } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.SphereGeometry(135 - order, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10 + order; return m;
}
function groundTex(base, dots, n = 2600, rep = 40) { return ctex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { g.fillStyle = dots[(rnd() * dots.length) | 0]; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 2 + rnd() * 6, 1.5 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); } }, rep, rep); }
function stripeTex() { return ctex(64, 256, (g, W, H) => { for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(160,220,255,${i % 2 ? 0.0 : 0.6})`; g.fillRect(0, (i * H) / 16, W, H / 32); } }, 8, 1); }

// ------------------------------------------------------------------ the half planet (shared morph geometry)
function halfGeoms() {
  const dome = new THREE.SphereGeometry(1, 128, 48, 0, Math.PI * 2, 0, Math.PI / 2);
  { const p = dome.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXY(i, y, -x); } } // pole -> +x (equator = the cut)
  const face = new THREE.RingGeometry(0.0, 1, 128, 48);
  { const p = face.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, 0, y, x); } }
  const base = (g) => Float32Array.from(g.attributes.position.array);
  return { dome, face, domeB: base(dome), faceB: base(face) };
}
export function morphHalf(G, k) {
  const c = CEN * k, r = lerp(1, RAD, k);
  { const p = G.dome.attributes.position.array, b = G.domeB; for (let i = 0; i < p.length; i += 3) { p[i] = lerp(b[i], c + RAD * b[i], k); p[i + 1] = lerp(b[i + 1], RAD * b[i + 1], k); p[i + 2] = lerp(b[i + 2], RAD * b[i + 2], k); } }
  { const p = G.face.attributes.position.array, b = G.faceB; for (let i = 0; i < p.length; i += 3) { const y = b[i + 1], z = b[i + 2], vx = -Math.sqrt(Math.max(0, 1 - y * y - z * z)); p[i] = lerp(0, CEN + RAD * vx, k); p[i + 1] = lerp(y, RAD * y, k); p[i + 2] = lerp(z, RAD * z, k); } }
  G.dome.attributes.position.needsUpdate = G.face.attributes.position.needsUpdate = true; G.dome.computeVertexNormals(); G.face.computeVertexNormals(); G.dome.computeBoundingSphere(); G.face.computeBoundingSphere();
  void r;
}

export function buildWorld(scene) {
  const W = {}; reseed(7);
  scene.fog = new THREE.FogExp2(0xbcd4ea, 0.004);
  W.hemi = new THREE.HemisphereLight(0xdcecff, 0x6a5a3a, 1.2); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight(0xfff0d8, 2.4); W.sun.castShadow = true; W.sun.shadow.mapSize.set(2048, 2048); const sc = W.sun.shadow.camera; sc.left = sc.bottom = -16; sc.right = sc.top = 16; sc.near = 1; sc.far = 120; W.sun.shadow.bias = -0.0004; scene.add(W.sun, W.sun.target);
  W.amb = new THREE.AmbientLight(0xffffff, 0); scene.add(W.amb);
  // ---------------- skies (follow the camera)
  W.skyGold = skyMesh([[0, "#3a6ab8"], [0.32, "#7ab0e0"], [0.47, "#ffd8a0"], [0.5, "#ffb070"], [1, "#6a5a40"]], false, 0);
  W.skyNightO = skyMesh([[0, "#05060f"], [0.3, "#1a1030"], [0.45, "#6a2a1a"], [0.5, "#c8521a"], [1, "#1a0e08"]], true, 1);
  W.skyDay = skyMesh([[0, "#2f7fd6"], [0.35, "#7fbcf0"], [0.5, "#d8ecfa"], [1, "#7a8a5a"]], false, 2);
  W.skyNight = skyMesh([[0, "#03040c"], [0.3, "#0e1430"], [0.48, "#2a3460"], [0.5, "#2a3050"], [1, "#05060c"]], true, 3);
  W.skyRoad = skyMesh([[0, "#05060f"], [0.3, "#140e28"], [0.47, "#40203a"], [0.5, "#6a3022"], [1, "#100a08"]], true, 4, [0.25, 0.5, 0.35, "rgba(255,110,30,0.85)"]);
  W.space = spaceDome();
  W.skies = [W.skyGold, W.skyNightO, W.skyDay, W.skyNight, W.skyRoad, W.space]; W.skies.forEach((s) => scene.add(s));

  // ---------------- SPACE: the two halves
  const G = halfGeoms(); W.G = G; morphHalf(G, 0);
  const eT = earthTex(); eT.wrapS = THREE.RepeatWrapping; const eA = eT.clone(), eB = eT.clone(); eA.repeat.set(1, -0.5); eA.offset.set(0.35, 0.5); eB.repeat.set(1, 0.5); eB.offset.set(0.1, 0.5); eA.needsUpdate = eB.needsUpdate = true;
  const fT = faceTex(), cT = crustTex();
  W.faceMat = new THREE.MeshStandardMaterial({ map: fT, emissiveMap: fT, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6, side: THREE.DoubleSide, fog: false });
  W.crustMat = new THREE.MeshStandardMaterial({ map: cT, roughness: 0.95, transparent: true, opacity: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: false, depthWrite: false });
  W.domeMatA = new THREE.MeshStandardMaterial({ map: eA, roughness: 0.75, fog: false }); W.domeMatB = new THREE.MeshStandardMaterial({ map: eB, roughness: 0.75, fog: false });
  W.atmMat = new THREE.MeshBasicMaterial({ color: 0x8ac8ff, transparent: true, opacity: 0.18, side: THREE.BackSide, fog: false, depthWrite: false, blending: THREE.AdditiveBlending });
  // ring / waterfall particles (canonical local units), one shared geometry
  const N = 2600; W.N = N; const rp = new Float32Array(N * 3), rc = new Float32Array(N * 3); W.ringGeo = new THREE.BufferGeometry(); W.ringGeo.setAttribute("position", new THREE.BufferAttribute(rp, 3)); W.ringGeo.setAttribute("color", new THREE.BufferAttribute(rc, 3));
  W.ringBase = []; for (let i = 0; i < N; i++) W.ringBase.push({ th: rnd() * Math.PI * 2, u: rnd(), rho: 1.22 + 0.62 * Math.pow(rnd(), 0.8), dx: (rnd() - 0.5) * 0.05, sp: 0.6 + rnd() * 0.8, tw: rnd() * 7 });
  W.ringGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
  const mkHalf = (domeMat, ringSize) => {
    const g = new THREE.Group();
    const dome = new THREE.Mesh(G.dome, domeMat); const face = new THREE.Mesh(G.face, W.faceMat); const crust = new THREE.Mesh(G.face, W.crustMat); crust.renderOrder = 2;
    const atm = new THREE.Mesh(G.dome, W.atmMat); atm.scale.setScalar(1.035);
    const ring = new THREE.Points(W.ringGeo, new THREE.PointsMaterial({ size: ringSize, vertexColors: true, transparent: true, depthWrite: false, fog: false, sizeAttenuation: true, map: (W._dot ??= ctex(32, 32, (c, w, h) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); })) }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.025, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false })); rim.rotation.y = Math.PI / 2;
    g.add(dome, face, crust, ring, rim); g.userData = { dome, face, crust, atm, ring, rim }; return g;
  };
  W.pivot = new THREE.Group(); W.pivot.position.copy(S0); scene.add(W.pivot);
  W.A = mkHalf(W.domeMatA, 0.32); W.B = mkHalf(W.domeMatB, 0.32); W.A.scale.setScalar(R); W.B.scale.setScalar(R);
  W.A.rotation.z = -Math.PI / 2; W.B.rotation.z = Math.PI / 2; W.pivot.add(W.A, W.B);
  // the faint force holding them apart: an open cylinder of light between the rims
  W.field = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.01, R * 1.01, 1, 96, 1, true), new THREE.MeshBasicMaterial({ map: stripeTex(), color: 0x9ad8ff, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); W.pivot.add(W.field);
  // gravity arrows on half A (canonical local): from the rim/dome toward the centre of mass
  W.arrows = []; const arM = new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 1, fog: false });
  for (const [x, y, z] of [[0.02, 0.96, 0.25], [0.02, -0.96, 0.25], [0.02, 0.5, 0.86], [0.02, -0.5, 0.86], [0.55, 0.78, 0.3], [0.55, -0.78, 0.3], [0.86, 0.1, 0.5], [0.3, 0.0, 0.96]]) {
    const a = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 10), arM); sh.position.y = 0.1; const hd = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 12), arM); hd.position.y = -0.02; hd.rotation.x = Math.PI; a.add(sh, hd);
    const p = new THREE.Vector3(x, y, z).normalize(); if (x < 0.05) { p.set(0.04, y, z).normalize(); p.multiplyScalar(1.0); p.x = 0.03; } const tip = p.clone().multiplyScalar(1.12); tip.x += 0.02;
    a.position.copy(tip); a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(new THREE.Vector3(CEN, 0, 0)).normalize()); a.userData.p0 = tip.clone(); a.visible = false; W.A.add(a); W.arrows.push(a); }
  // sun in space (far, behind the camera side) + light
  W.spLight = new THREE.DirectionalLight(0xfff4e0, 0); W.spLight.position.set(S0.x + 60, S0.y + 50, S0.z + 120); W.spLight.target.position.copy(S0); scene.add(W.spLight, W.spLight.target);
  W.spaceG = new THREE.Group(); scene.add(W.spaceG); W.spaceG.add(W.pivot);

  // ---------------- sky copies of the halves (seen from the ground)
  const mkSky = (domeMat) => { const g = new THREE.Group(); const h = mkHalf(domeMat, 1.6); g.add(h); g.userData.h = h; scene.add(g); return g; };
  W.skyB = mkSky(W.domeMatB); W.skyA = mkSky(W.domeMatA);
  W.skyGlow = glow(0xff8a3a, 1, 0); scene.add(W.skyGlow);

  // ---------------- FARM
  const farm = new THREE.Group(); scene.add(farm); W.farm = farm;
  const gT = groundTex("#8a8a3a", ["#9a9a46", "#7a7a30", "#a8964a", "#6a7a2e"]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.MeshStandardMaterial({ map: gT, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; farm.add(ground);
  const yardT = groundTex("#7a8a40", ["#6a7a36", "#8a9a48", "#9a8a50"], 1800, 6); const yard = new THREE.Mesh(new THREE.PlaneGeometry(22, 18), new THREE.MeshStandardMaterial({ map: yardT, roughness: 1 })); yard.rotation.x = -Math.PI / 2; yard.position.set(3, 0.01, -3); yard.receiveShadow = true; farm.add(yard);
  const dirtT = groundTex("#9a7a52", ["#8a6a44", "#aa8a5c"], 900, 4); const lane = new THREE.Mesh(new THREE.PlaneGeometry(3, 60), new THREE.MeshStandardMaterial({ map: dirtT, roughness: 1 })); lane.rotation.x = -Math.PI / 2; lane.position.set(6, 0.015, 22); farm.add(lane);
  // wheat (instanced, wind sway in the vertex shader)
  { const geo = new THREE.ConeGeometry(0.05, 1.0, 4); geo.translate(0, 0.5, 0); const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    W.windU = { value: 0 }; mat.onBeforeCompile = (s) => { s.uniforms.uT = W.windU; s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position; float hh = position.y; vec4 wp = instanceMatrix * vec4(0.,0.,0.,1.); transformed.x += hh*hh*0.12*sin(uT*1.7 + wp.x*0.35 + wp.z*0.22); transformed.z += hh*hh*0.06*cos(uT*1.3 + wp.x*0.2);"); };
    const pts = []; for (let i = 0; i < 26000 && pts.length < 11000; i++) { const x = -60 + rnd() * 120, z = -80 + rnd() * 100; if (x > -8 && x < 14 && z > -13 && z < 7) continue; if (Math.abs(x - 6) < 2.2 && z > 6) continue; pts.push([x, z]); }
    const im = new THREE.InstancedMesh(geo, mat, pts.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    pts.forEach(([x, z], i) => { e.set((rnd() - 0.5) * 0.2, rnd() * 3, (rnd() - 0.5) * 0.2); q.setFromEuler(e); const h = 0.8 + rnd() * 0.45; m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, h, 1)); im.setMatrixAt(i, m4); col.set(rnd() > 0.5 ? "#e8c050" : rnd() > 0.5 ? "#d8a838" : "#f0d070"); im.setColorAt(i, col); });
    im.castShadow = false; im.receiveShadow = true; farm.add(im); W.wheat = im; W.wheatMat = mat; }
  // fence in front of Walt's mark
  for (let i = -4; i <= 4; i++) farm.add(at(box(0.12, 1.05, 0.12, "#8a6a4a", { r: 0.02 }), i * 1.25, 0.52, -0.75));
  for (const y of [0.55, 0.92]) farm.add(at(box(10.4, 0.09, 0.07, "#9a7a56", { r: 0.02 }), 0, y, -0.75));
  W.FENCE_Y = 0.97;
  // farmhouse: white clapboard, red-brown gable roof, porch with posts, lit windows, porch lamp
  { const H = grp(); const wallT = ctex(256, 256, (g, w, h) => { g.fillStyle = "#f2eee4"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 21) { g.fillStyle = "rgba(90,80,70,.25)"; g.fillRect(0, y, w, 3); } }, 3, 2);
    const body = mk(new THREE.BoxGeometry(7, 3.6, 6), "#ffffff", { map: wallT }); body.position.y = 1.8; H.add(body);
    const roofG = new THREE.CylinderGeometry(4.3, 4.3, 7.6, 3, 1); const roof = mk(roofG, "#8a3a2a"); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 2; roof.scale.set(0.6, 1, 0.82); roof.position.y = 4.65; roof.rotation.order = "ZXY"; H.add(roof);
    H.add(at(box(0.5, 1.6, 0.5, "#9a5a3a"), 2.0, 5.4, -1));
    W.winMats = []; for (const [x, y, z, ry] of [[-1.8, 2.1, 3.02, 0], [1.6, 2.1, 3.02, 0], [-3.52, 2.1, 0.8, -Math.PI / 2], [-3.52, 2.1, -1.6, -Math.PI / 2]]) { const fr = box(1.1, 1.3, 0.1, "#ffffff"); const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshStandardMaterial({ color: "#3a4a5a", emissive: "#ffc060", emissiveIntensity: 0 })); gl.position.z = 0.06; const w = grp(fr, gl); w.position.set(x, y, z); w.rotation.y = ry; H.add(w); W.winMats.push(gl.material); }
    H.add(at(box(1.0, 2.0, 0.12, "#4a6a8a"), 0, 1.0, 3.02));
    H.add(at(box(7.6, 0.18, 2.2, "#b8a080"), 0, 0.3, 4.1)); for (const x of [-3.5, -1.2, 1.2, 3.5]) H.add(at(rcyl(0.08, 0.08, 2.4, "#f4f1ea"), x, 1.5, 5.05)); H.add(at(box(7.8, 0.14, 2.4, "#7a3a2a"), 0, 2.75, 4.15));
    const lamp = sph(0.12, "#fff0c0", { out: false }); lamp.material.emissive.set("#ffc060"); lamp.material.emissiveIntensity = 0; lamp.position.set(0.9, 2.45, 3.3); H.add(lamp); W.porchLampMat = lamp.material; W.porchGlow = glow(0xffc060, 1.6, 0); W.porchGlow.position.set(0.9, 2.45, 3.4); H.add(W.porchGlow);
    W.porchLight = new THREE.PointLight(0xffb050, 0, 14, 1.6); W.porchLight.position.set(0.9, 2.3, 3.8); H.add(W.porchLight);
    H.position.set(9.5, 0, -5); H.rotation.y = -0.5; farm.add(H); }
  // red barn + silo
  { const B = grp(); const barnT = ctex(256, 256, (g, w, h) => { g.fillStyle = "#b8322a"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 18) { g.fillStyle = "rgba(60,10,10,.3)"; g.fillRect(x, 0, 3, h); } }, 3, 2);
    const body = mk(new THREE.BoxGeometry(8, 4.4, 7), "#ffffff", { map: barnT }); body.position.y = 2.2; B.add(body);
    const rg = new THREE.CylinderGeometry(4.6, 4.6, 7.4, 3, 1); const roof = mk(rg, "#5a5a62"); roof.rotation.order = "ZXY"; roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 2; roof.scale.set(0.55, 1, 0.92); roof.position.y = 5.5; roof.rotation.y = Math.PI / 2; B.add(roof);
    const door = grp(at(box(3.2, 3.2, 0.14, "#b8322a"), 0, 1.6, 0)); for (const [w, h, x, y, rz] of [[3.2, 0.16, 0, 0.1, 0], [3.2, 0.16, 0, 3.1, 0], [0.16, 3.2, -1.55, 1.6, 0], [0.16, 3.2, 1.55, 1.6, 0], [4.3, 0.16, 0, 1.6, 0.78], [4.3, 0.16, 0, 1.6, -0.78]]) door.add(at(box(w, h, 0.1, "#f4f1ea"), x, y, 0.08, 0, 0, rz)); door.position.set(0, 0, 3.52); B.add(door);
    B.position.set(-11, 0, -10); B.rotation.y = 0.35; farm.add(B);
    const silo = rcyl(1.5, 1.5, 9, "#c8ccd4", { r: 0.1 }); silo.position.set(-15.5, 4.5, -6.5); farm.add(silo); const cap = sph(1.52, "#a8acb8"); cap.scale.y = 0.6; cap.position.set(-15.5, 9, -6.5); farm.add(cap);
    for (let i = 1; i < 6; i++) farm.add(at(new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.03, 6, 40), new THREE.MeshBasicMaterial({ color: "#7a7e8a" })), -15.5, i * 1.5, -6.5, 0, Math.PI / 2)); }
  // windmill (rotating fan) far behind, a few trees, round hay bales
  { const M = grp(); for (const s of [-1, 1]) for (const s2 of [-1, 1]) M.add(at(box(0.12, 11, 0.12, "#8a8e98", { r: 0.02, t: 0.01 }), s * 0.7, 5.5, s2 * 0.7, 0, s2 * 0.06, -s * 0.06));
    for (let y = 2; y < 11; y += 2.6) M.add(at(box(1.6 - y * 0.08, 0.06, 1.6 - y * 0.08, "#8a8e98", { out: false }), 0, y, 0));
    const fan = grp(); for (let i = 0; i < 12; i++) { const bl = box(0.28, 1.8, 0.04, "#d8dce4", { t: 0.01 }); bl.position.y = 1.0; const arm = grp(bl); arm.rotation.z = (i / 12) * Math.PI * 2; fan.add(arm); } fan.add(sph(0.3, "#5a5e68")); fan.position.set(0, 11.2, 0.4); M.add(fan); M.add(at(box(0.08, 0.8, 1.8, "#c84a2a"), 0, 11.2, -1.3));
    M.position.set(15, 0, -30); farm.add(M); W.fan = fan; }
  for (const [x, z, s] of [[18, -14, 1.2], [21, -9, 1.0], [-20, -16, 1.3], [-22, -2, 1.1], [14, -18, 0.9]]) { const tr = grp(at(rcyl(0.25 * s, 0.32 * s, 3 * s, "#6a4a30"), 0, 1.5 * s, 0)); for (let k = 0; k < 4; k++) tr.add(at(sph((1.5 + rnd() * 0.6) * s, rnd() > 0.5 ? "#3f7a34" : "#4a8a3a"), (rnd() - 0.5) * 1.6 * s, (3.4 + rnd() * 1.2) * s, (rnd() - 0.5) * 1.6 * s)); tr.position.set(x, 0, z); farm.add(tr); }
  W.BALE = [3.2, 0, 1.4];
  for (const [x, z, ry] of [[3.2, 1.4, 0.1], [-2.6, 2.6, 0.6], [5.2, -1.6, 1.2]]) { const bt = ctex(128, 128, (g, w, h) => { g.fillStyle = "#e0c060"; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.strokeStyle = rnd() > 0.5 ? "rgba(150,110,30,.5)" : "rgba(255,240,170,.5)"; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.lineTo(w, y + (rnd() - 0.5) * 20); g.stroke(); } }); const b = mk(new THREE.CylinderGeometry(0.62, 0.62, 1.1, 32), "#ffffff", { map: bt }); b.rotation.z = Math.PI / 2; const g2 = grp(b); g2.position.set(x, 0.62, z); g2.rotation.y = ry; farm.add(g2); }
  // ---------------- ROAD
  const road = new THREE.Group(); road.position.copy(ROAD); scene.add(road); W.road = road;
  { const gg = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.MeshStandardMaterial({ map: groundTex("#5a6a34", ["#4a5a2a", "#6a7a3a", "#7a7a40"]), roughness: 1 })); gg.rotation.x = -Math.PI / 2; gg.receiveShadow = true; road.add(gg);
    const asT = ctex(512, 128, (g, w, h) => { g.fillStyle = "#3a3a42"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.12)"; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.fillStyle = "#f2c21c"; for (let x = 0; x < w; x += 64) g.fillRect(x, h / 2 - 3, 36, 6); g.fillStyle = "#f4f1ea"; g.fillRect(0, 6, w, 4); g.fillRect(0, h - 10, w, 4); }, 40, 1);
    const as = new THREE.Mesh(new THREE.PlaneGeometry(320, 7.5), new THREE.MeshStandardMaterial({ map: asT, roughness: 0.9 })); as.rotation.x = -Math.PI / 2; as.position.y = 0.02; as.receiveShadow = true; road.add(as);
    for (let x = -80; x <= 80; x += 16) { const p = rcyl(0.1, 0.12, 7, "#6a5a4a"); p.position.set(x, 3.5, -6.5); road.add(p); road.add(at(box(1.6, 0.1, 0.1, "#6a5a4a"), x, 6.6, -6.5)); }
    const sign = grp(at(box(0.12, 2.6, 0.12, "#8a8e98"), 0, 1.3, 0)); const st = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: ctex(512, 256, (g, w, h) => { g.fillStyle = "#1f7a44"; g.beginPath(); g.roundRect(0, 0, w, h, 24); g.fill(); g.strokeStyle = "#f4f1ea"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = "#f4f1ea"; g.font = "900 58px Arial"; g.textAlign = "center"; g.fillText("EDGE OF THE", w / 2, 100); g.fillText("WORLD  40 MI", w / 2, 178); }) })); st.position.set(0, 2.9, 0.08); sign.add(st); sign.position.set(-3.5, 0, 4.6); sign.rotation.y = 0.2; road.add(sign); W.roadSign = st; }
  // cars (to +x, inland) + the science van (to -x, toward the glow)
  W.cars = []; const carCols = ["#e0453a", "#3a7ad8", "#f2c21c", "#f4f1ea", "#4ab06a", "#8a4ad0", "#e88a2a", "#5a6a7a", "#d84a8a", "#3ab0c0"];
  const mkCar = (col, long = false) => { const c = grp(); const L = long ? 4.6 : 3.8; c.add(at(box(L, 0.85, 1.75, col, { r: 0.18 }), 0, 0.75, 0)); c.add(at(box(long ? 3.4 : 2.0, 0.75, 1.6, long ? col : "#bcd8ec", { r: 0.2 }), long ? -0.3 : -0.2, 1.5, 0));
    if (!long) for (const s of [-1, 1]) c.add(at(box(1.8, 0.55, 0.04, "#2a3a4a", { out: false }), -0.2, 1.5, s * 0.8));
    for (const x of [-L * 0.32, L * 0.32]) for (const s of [-1, 1]) { const w = rcyl(0.36, 0.36, 0.26, "#1a1a20", { r: 0.06 }); w.rotation.x = Math.PI / 2; w.position.set(x, 0.36, s * 0.84); c.add(w); }
    const hl = []; for (const s of [-1, 1]) { const g = glow(0xfff2c0, 1.4, 0.9); g.position.set(L / 2 + 0.05, 0.8, s * 0.6); c.add(g); hl.push(g); const tl = glow(0xff3020, 0.7, 0.8); tl.position.set(-L / 2 - 0.05, 0.85, s * 0.65); c.add(tl); }
    c.userData.hl = hl; return c; };
  for (let i = 0; i < 12; i++) { const c = mkCar(carCols[i % carCols.length]); c.userData.x0 = -70 + i * 9.5 + rnd() * 3; road.add(c); W.cars.push(c); }
  W.van = mkCar("#f4f1ea", true); { const dish = grp(at(rcyl(0.05, 0.05, 0.5, "#8a8e98"), 0, 0.25, 0)); const d = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, 0.9), new THREE.MeshStandardMaterial({ color: "#e8ecf4", side: THREE.DoubleSide })); d.rotation.x = Math.PI; d.position.y = 0.9; d.rotation.z = 0.6; dish.add(d); dish.position.set(-1.0, 1.9, 0); W.van.add(dish);
    for (const s of [-1, 1]) { const lab = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({ map: ctex(512, 96, (g, w, h) => { g.fillStyle = "#1f5aa8"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffffff"; g.font = "900 60px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("SCIENCE TEAM", w / 2, h / 2 + 3); }), side: THREE.DoubleSide })); lab.position.set(-0.3, 1.0, s * 0.885); if (s < 0) lab.rotation.y = Math.PI; W.van.add(lab); }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 1.2), new THREE.MeshBasicMaterial({ color: 0xff8a20 })); bar.position.set(0.6, 1.95, 0); W.van.add(bar); W.vanBeacon = glow(0xffa030, 1.2, 0.8); W.vanBeacon.position.set(0.6, 2.05, 0); W.van.add(W.vanBeacon); }
  W.van.rotation.y = Math.PI; road.add(W.van);
  // ---------------- OTHER side: Kemi's beach
  const oth = new THREE.Group(); oth.position.copy(OTHER); scene.add(oth); W.other = oth;
  { const sand = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), new THREE.MeshStandardMaterial({ map: groundTex("#d8c08a", ["#c8b07a", "#e8d09a", "#b8a070"]), roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; oth.add(sand);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(320, 150), new THREE.MeshStandardMaterial({ color: "#1a4a7a", roughness: 0.25, metalness: 0.3, emissive: "#0a1a30", emissiveIntensity: 1 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.03, -86); oth.add(sea); W.sea = sea;
    W.foam = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(320, 0.35), new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.6 })); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.04, -11 - i * 1.6); oth.add(f); W.foam.push(f); }
    const palm = (x, z, h, lean) => { const P = grp(); let y = 0; for (let i = 0; i < 8; i++) { const s = rcyl(0.2 - i * 0.012, 0.23 - i * 0.012, h / 8 + 0.02, i % 2 ? "#8a6a44" : "#7a5a3a", { r: 0.03 }); s.position.set(lean * y * y * 0.05, y + h / 16, 0); P.add(s); y += h / 8; }
      for (let k = 0; k < 7; k++) { const lf = box(2.4, 0.06, 0.5, k % 2 ? "#3f8a3a" : "#4a9a42", { r: 0.03 }); lf.position.x = 1.1; const a = grp(lf); a.rotation.y = (k / 7) * Math.PI * 2; a.rotation.z = -0.45; a.position.set(lean * y * y * 0.05, y, 0); P.add(a); }
      P.position.set(x, 0, z); return P; };
    oth.add(palm(-3.6, -3.0, 6.2, 0.9), palm(4.6, -5.5, 7.0, -0.6), palm(-9, -7, 5.5, 0.4));
    const hut = grp(at(box(3.2, 2.4, 2.8, "#c89a5a"), 0, 1.2, 0)); const hr = mk(new THREE.ConeGeometry(2.8, 1.8, 4), "#9a7a3a"); hr.position.y = 3.3; hr.rotation.y = Math.PI / 4; hut.add(hr);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshBasicMaterial({ color: 0xffc060 })); wn.position.set(0.6, 1.4, 1.42); hut.add(wn); const wg = glow(0xffb050, 2.2, 0.7); wg.position.set(0.6, 1.4, 1.6); hut.add(wg); hut.position.set(7, 0, 1.5); hut.rotation.y = -0.6; oth.add(hut);
    W.hutLight = new THREE.PointLight(0xffa040, 0, 10, 1.6); W.hutLight.position.set(6, 1.6, 3.5); oth.add(W.hutLight); }
  return W;
}

// ------------------------------------------------------------------ per-frame: ring / waterfall particles (canonical units)
export function updateRing(W, t, T, k) {
  const p = W.ringGeo.attributes.position.array, c = W.ringGeo.attributes.color.array; const xr = lerp(-0.06, CEN * k, k), rs = lerp(1, 0.95, k);
  for (let i = 0; i < W.N; i++) { const b = W.ringBase[i]; const birth = T.pour0 + b.u * (T.pour1 - T.pour0); const a = t - birth;
    if (a < 0) { p[i * 3] = 0.3; p[i * 3 + 1] = 0; p[i * 3 + 2] = 0; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = 0; continue; }
    // flight: spills over the rim, sprays outward into space
    const fr = 1 + 0.1 * a + 0.07 * a * a * b.sp, th = b.th + 0.02 * a; const fx = -0.05 * a * (0.6 + 0.4 * b.sp) + b.dx * 0.3;
    const fz = sm((t - T.freeze0 - b.u * 0.9) / 1.1); const rr = lerp(Math.min(fr, b.rho * 1.04), b.rho * rs, fz), th2 = th + fz * 0.035 * (t - T.freeze0) / b.rho, x = lerp(fx, xr + b.dx, fz);
    p[i * 3] = x; p[i * 3 + 1] = rr * Math.cos(th2); p[i * 3 + 2] = rr * Math.sin(th2);
    const tw = 0.75 + 0.25 * Math.sin(t * 6 + b.tw); const wc = [0.45, 0.72, 1.0], ic = [0.92 * tw, 0.97 * tw, 1.0 * tw]; for (let j = 0; j < 3; j++) c[i * 3 + j] = lerp(wc[j], ic[j], fz); }
  W.ringGeo.attributes.position.needsUpdate = W.ringGeo.attributes.color.needsUpdate = true;
}
