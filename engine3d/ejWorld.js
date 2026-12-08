// EJECTED EARTH world. Four connected zones in ONE coordinate system (metres):
//  A  LISBON MIRADOURO (terrace) — floor y=0, x -7..7, z -4..5. Parapet (azulejo wall 0.55 m + iron rail to 1.1 m) along z=-4.
//     Back facade at z=5. Below the parapet the hill drops along -z: hillY(z) from -2 (z=-5) to -30 (z=-52). River/sea y=SEA (-30) for z<-50.
//     Sun disc far away toward -z (SUN0), low over the water. Marks: Elena (0.55,0,-3.35), Abel+telescope (-3.0,0,-2.7), kiosk (5.0,0,3.0),
//     pharmacy cross + thermometer panel on a pole at THERMO (3.3, 0, -3.55) facing +z, lamp post (-1.7,0,-3.6).
//  B  FROZEN SEA + ICE HOLE — the sea at y=SEA freezes; an ice-fishing hole HOLE (0,SEA,-160), 3.2 m square, lets the camera drop under the ice.
//  C  DEEP SEA (under the hole) — ice lid underside y=SEA-iceT, sea floor y=FLOOR (-62). Vents around VENT (2,FLOOR,-170).
//  D  SPACE — far above: sun ball at SPACE.sun (0,300,-200), Earth orbit r=22 (xz plane), rogue field around SPACE.rogue.
import { THREE, mk, box, sph, rcyl, tor, at, grp, ctex, plane, textTex, plankTex, plasterTex, glow, shaft, skyDome, reseed, rnd } from "./lib.js";

export const SEA = -30, FLOOR = -62, HOLE = [0, SEA, -160], VENT = [2, FLOOR, -170];
export const MARK = { elena: [0.55, 0, -3.35], abel: [-3.0, 0, -2.75], scope: [-3.55, 0, -3.1], kiosk: [5.0, 0, 3.0], thermo: [3.3, 0, -3.55], lamp: [-4.7, 0, -3.6] };
export const SUN0 = new THREE.Vector3(-12, 14.5, -380);
export const SPACE = { sun: new THREE.Vector3(0, 300, -200), orbitR: 22, rogue: new THREE.Vector3(0, 330, -180) };
export const hillY = (z) => (z > -5 ? -11 : z < -52 ? SEA - 1 : -11 - 18 * ((u) => u * u * (3 - 2 * u))((-z - 5) / 47));

const css = (c) => "#" + new THREE.Color(c).getHexString();
function calcadaTex() { // Lisbon wave pavement: black basalt waves in cream limestone cobbles
  return ctex(512, 512, (g, W, H) => { g.fillStyle = "#d9d2c2"; g.fillRect(0, 0, W, H); const s = 11;
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const wave = Math.sin((x / W) * Math.PI * 4) * 60; const band = ((y + wave + 600) % 128) < 34; g.fillStyle = band ? (rnd() > 0.5 ? "#2a2a30" : "#36353c") : (rnd() > 0.5 ? "#e4ddcc" : "#cfc7b5"); g.beginPath(); g.roundRect(x + 1 + rnd() * 1.5, y + 1 + rnd() * 1.5, s - 3, s - 3, 3); g.fill(); } }, 3, 2);
}
function azulejoTex(rx = 1, ry = 1) { // blue-and-white tiles with a quatrefoil motif
  return ctex(256, 256, (g, W, H) => { const n = 4, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * s, y = j * s; g.fillStyle = "#eef1f4"; g.fillRect(x, y, s, s); g.fillStyle = "#1f4f9a"; g.strokeStyle = "#1f4f9a"; g.lineWidth = 3; const cx = x + s / 2, cy = y + s / 2;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.beginPath(); g.ellipse(cx + Math.cos(a) * s * 0.18, cy + Math.sin(a) * s * 0.18, s * 0.14, s * 0.08, a, 0, 7); g.fill(); }
    g.beginPath(); g.arc(cx, cy, s * 0.07, 0, 7); g.fillStyle = "#f2c94c"; g.fill(); for (const [qx, qy] of [[x, y], [x + s, y], [x, y + s], [x + s, y + s]]) { g.beginPath(); g.arc(qx, qy, s * 0.16, 0, 7); g.fillStyle = "#2f63b5"; g.fill(); }
    g.strokeStyle = "rgba(20,30,60,.35)"; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, s - 2, s - 2); } }, rx, ry);
}
function facadeTex(base, shutter, lit) { // 2 x 3 windows with shutters; lit=true -> emissive night windows
  return ctex(128, 192, (g, W, H) => { g.fillStyle = lit ? "#000" : css(base); g.fillRect(0, 0, W, H);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = 20 + c * 56, y = 22 + r * 58; if (lit) { if (rnd() < 0.55) { g.fillStyle = rnd() > 0.3 ? "#ffc867" : "#ffe7b0"; g.fillRect(x + 6, y + 4, 20, 30); } continue; }
      g.fillStyle = "#2c3148"; g.fillRect(x + 6, y + 4, 20, 30); g.fillStyle = css(shutter); g.fillRect(x - 4, y + 2, 9, 34); g.fillRect(x + 27, y + 2, 9, 34); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x + 2, y + 35, 28, 4); } });
}
function iceTex() { return ctex(512, 512, (g, W, H) => { g.fillStyle = "#cfe6f2"; g.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.35)" : "rgba(120,170,210,.18)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 6 + rnd() * 30, 3 + rnd() * 10, rnd() * 3, 0, 7); g.fill(); } g.strokeStyle = "rgba(70,120,170,.55)"; g.lineWidth = 2; for (let k = 0; k < 26; k++) { let x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd() - 0.5) * 90; y += (rnd() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } }, 30, 30); }
function earthTex(frozen) {
  return ctex(1024, 512, (g, W, H) => { reseed(frozen ? 77 : 77); g.fillStyle = frozen ? "#b9d2e4" : "#1f63b5"; g.fillRect(0, 0, W, H);
    const blobs = [[0.2, 0.35, 0.12, 0.16], [0.27, 0.62, 0.06, 0.14], [0.5, 0.3, 0.08, 0.1], [0.53, 0.55, 0.07, 0.15], [0.7, 0.3, 0.16, 0.12], [0.82, 0.62, 0.06, 0.06]];
    for (const [x, y, rx, ry] of blobs) for (let k = 0; k < 14; k++) { g.fillStyle = frozen ? (k % 2 ? "#eef5fa" : "#dfeaf3") : (k % 3 ? "#4f9a46" : "#b8a15a"); g.beginPath(); g.ellipse((x + (rnd() - 0.5) * rx) * W, (y + (rnd() - 0.5) * ry) * H, rx * W * 0.45, ry * H * 0.4, rnd() * 3, 0, 7); g.fill(); }
    g.fillStyle = "#f4f8fb"; g.fillRect(0, 0, W, H * (frozen ? 0.3 : 0.07)); g.fillRect(0, H * (frozen ? 0.72 : 0.93), W, H); if (!frozen) for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,.6)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 60, 5 + rnd() * 8, rnd(), 0, 7); g.fill(); }
    if (frozen) { g.strokeStyle = "rgba(90,130,170,.5)"; g.lineWidth = 3; for (let k = 0; k < 40; k++) { let x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } } });
}
function spaceDome() {
  const t = ctex(2048, 1024, (g, W, H) => { reseed(31); g.fillStyle = "#03030a"; g.fillRect(0, 0, W, H);
    // milky way band (diagonal), dust + glow
    for (let i = 0; i < 2600; i++) { const u = rnd(); const x = u * W, y = H * 0.25 + u * H * 0.5 + (rnd() - 0.5) * H * 0.22 * (0.4 + rnd()); g.fillStyle = `rgba(${150 + rnd() * 80},${140 + rnd() * 70},${200 + rnd() * 55},${0.02 + rnd() * 0.05})`; g.beginPath(); g.arc(x, y, 6 + rnd() * 26, 0, 7); g.fill(); }
    for (let i = 0; i < 2200; i++) { const r = rnd(); g.fillStyle = `rgba(255,${235 + rnd() * 20},${220 + rnd() * 35},${0.35 + rnd() * 0.65})`; g.beginPath(); g.arc(rnd() * W, rnd() * H, r < 0.94 ? 0.6 + rnd() * 0.9 : 1.6 + rnd() * 1.4, 0, 7); g.fill(); }
    for (let i = 0; i < 600; i++) { const u = rnd(); g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(u * W, H * 0.25 + u * H * 0.5 + (rnd() - 0.5) * H * 0.12, 0.6 + rnd(), 0, 7); g.fill(); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.SphereGeometry(140, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 1 })); m.renderOrder = -11; return m;
}
function duskTex(stops, stars) { return ctex(1024, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H); if (stars) { reseed(5); for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; g.beginPath(); g.arc(rnd() * W, rnd() * H * 0.48, rnd() * 1.4 + 0.4, 0, 7); g.fill(); } } }); }
function skyMesh(tex, order) { tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.SphereGeometry(135 - order, 40, 20), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 1 })); m.renderOrder = -10 + order; return m; }

export function buildWorld(scene) {
  reseed(2027); const H = {};
  scene.fog = new THREE.FogExp2("#a7a2b8", 0.0032);
  // ------------------------------------------------------------ skies (all follow the camera; opacities driven per frame)
  H.space = spaceDome(); scene.add(H.space);
  H.skyDusk = skyMesh(duskTex([[0, "#1c2550"], [0.3, "#4a4f86"], [0.47, "#c78a8a"], [0.52, "#f2b884"], [0.56, "#d98a6a"], [1, "#3a2c3a"]]), 1); scene.add(H.skyDusk);
  H.skyNight = skyMesh(duskTex([[0, "#05081c"], [0.35, "#0d1636"], [0.5, "#1f2a52"], [0.56, "#2c3058"], [1, "#0c0c18"]], true), 2); scene.add(H.skyNight);
  H.skyGrey = skyMesh(duskTex([[0, "#6f7c92"], [0.4, "#9aa6b8"], [0.52, "#c3cbd6"], [1, "#5c6474"]]), 3); scene.add(H.skyGrey);
  H.skyDeep = new THREE.Color("#03101a");
  // ------------------------------------------------------------ lights
  H.hemi = new THREE.HemisphereLight("#ffd9c0", "#3a3550", 1.0); scene.add(H.hemi);
  H.sunLight = new THREE.DirectionalLight("#ffc890", 2.2); H.sunLight.position.copy(SUN0).normalize().multiplyScalar(60); H.sunLight.position.y = 18; H.sunLight.target.position.set(0, 0, 0); H.sunLight.castShadow = true; H.sunLight.shadow.mapSize.set(2048, 2048);
  { const c = H.sunLight.shadow.camera; c.left = -14; c.right = 14; c.top = 14; c.bottom = -14; c.near = 5; c.far = 140; } H.sunLight.shadow.bias = -0.0005; H.sunLight.shadow.normalBias = 0.04; scene.add(H.sunLight, H.sunLight.target);
  // ------------------------------------------------------------ the (shrinking) sun over the river + glitter path
  H.sun = new THREE.Group(); H.sun.position.copy(SUN0); scene.add(H.sun);
  H.sunDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0xfff2d0, fog: false })); H.sunDisc.lookAt(0, 1.5, 0); H.sun.add(H.sunDisc);
  H.sunGlow = glow(0xffc27a, 1, 0.85); H.sun.add(H.sunGlow);
  { const sp = ctex(128, 128, (g, W, Hh) => { g.translate(64, 64); for (const r of [0, Math.PI / 2]) { g.save(); g.rotate(r); const gr = g.createLinearGradient(-64, 0, 64, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 64, 3.5, 0, 0, 7); g.fill(); g.restore(); } });
    H.sunSpark = new THREE.Sprite(new THREE.SpriteMaterial({ map: sp, color: 0xeef4ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); H.sun.add(H.sunSpark); } H.sunHalo = glow(0xff9a5a, 1, 0.45); H.sun.add(H.sunHalo);
  { const gt = ctex(64, 512, (g, W, Hh) => { const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, "rgba(255,220,160,0.9)"); gr.addColorStop(1, "rgba(255,220,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); for (let i = 0; i < 300; i++) { g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(Math.random() * W, Math.random() * Hh, 6 + Math.random() * 20, 2); } });
    H.glitter = new THREE.Mesh(new THREE.PlaneGeometry(9, 320), new THREE.MeshBasicMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.6 })); H.glitter.rotation.x = -Math.PI / 2; H.glitter.position.set(-8, SEA + 0.08, -215); H.glitter.rotation.z = -0.02; scene.add(H.glitter); }
  // ------------------------------------------------------------ terrace
  const T = H.terrace = new THREE.Group(); scene.add(T);
  { const fl = mk(new THREE.BoxGeometry(14, 0.5, 9), "#ffffff", { map: calcadaTex(), t: 0.03 }); fl.position.set(0, -0.25, 0.5); T.add(fl); H.floor = fl; }
  // parapet: azulejo wall + capstone + iron railing with balusters
  { const az = azulejoTex(7, 0.5); const w = mk(new THREE.BoxGeometry(14, 0.6, 0.3), "#ffffff", { map: az, t: 0.02 }); w.position.set(0, 0.3, -4.0); T.add(w);
    T.add(at(box(14.2, 0.08, 0.42, "#e9e2d2", { r: 0.02 }), 0, 0.64, -4.0));
    T.add(at(box(14.0, 0.05, 0.05, "#1d1f2a", { out: false }), 0, 1.12, -4.0), at(box(14.0, 0.035, 0.035, "#1d1f2a", { out: false }), 0, 0.78, -4.0));
    for (let i = 0; i <= 56; i++) { const x = -7 + i * 0.25; T.add(at(box(0.025, 0.46, 0.025, "#1d1f2a", { out: false }), x, 0.91, -4.0)); }
    for (const x of [-7, -3.5, 0, 3.5, 7]) T.add(at(rcyl(0.04, 0.05, 0.56, "#1d1f2a", { seg: 10 }), x, 0.92, -4.0), at(sph(0.06, "#c99a3c", { out: false }), x, 1.22, -4.0));
    // side walls (low, tiled)
    for (const s of [-1, 1]) { const sw = mk(new THREE.BoxGeometry(0.3, 0.6, 9), "#ffffff", { map: azulejoTex(4.5, 0.5), t: 0.02 }); sw.position.set(s * 7.0, 0.3, 0.5); T.add(sw); T.add(at(box(0.42, 0.08, 9.2, "#e9e2d2", { r: 0.02 }), s * 7.0, 0.64, 0.5)); }
  }
  { const st = ctex(256, 256, (g, W, Hh) => { g.fillStyle = "#8a8276"; g.fillRect(0, 0, W, Hh); for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { g.fillStyle = rnd() > 0.5 ? "#b5ab9a" : "#a69c8a"; g.beginPath(); g.roundRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26, 6); g.fill(); } }, 6, 4);
    const bw = mk(new THREE.BoxGeometry(16, 13, 1.2), "#ffffff", { map: st, t: 0.04 }); bw.position.set(0, -6.8, -4.6); T.add(bw); for (const s of [-1, 1]) { const sw2 = mk(new THREE.BoxGeometry(1.2, 13, 10), "#ffffff", { map: st, t: 0.04 }); sw2.position.set(s * 7.6, -6.8, 0.2); T.add(sw2); } }
  // back facade (pastel yellow building with shuttered windows, tiled band, door)
  { const fac = grp(at(box(16, 9, 0.6, "#f0c75e", { r: 0.05, map: facadeTex("#f0c75e", "#2f7a5a", false) }), 0, 4.5, 0), at(box(16.2, 0.25, 0.8, "#efe6d4", { r: 0.04 }), 0, 9.05, 0), at(box(1.6, 2.4, 0.2, "#3b5a3a", { r: 0.03 }), -3.0, 1.2, -0.35), at(box(2.0, 0.2, 0.3, "#efe6d4"), -3.0, 2.5, -0.38));
    fac.children[0].material.map.repeat.set(4, 2); fac.position.set(0, 0, 5.3); T.add(fac);
    const band = mk(new THREE.BoxGeometry(16, 0.7, 0.05), "#ffffff", { map: azulejoTex(8, 0.35), out: false }); band.position.set(0, 3.0, 4.97); T.add(band);
    // flower boxes with bougainvillea on two balconies
    for (const x of [-5.5, 2.5, 6.0]) { T.add(at(box(1.6, 0.25, 0.4, "#9a5a3a"), x, 4.1, 4.85)); for (let k = 0; k < 7; k++) T.add(at(sph(0.16 + rnd() * 0.08, rnd() > 0.4 ? "#d23f8a" : "#e86aa8", { seg: 10, t: 0.008 }), x - 0.7 + k * 0.23, 4.32 + rnd() * 0.1, 4.75)); } }
  // café kiosk (green iron, octagonal, striped awning) + menu board
  { const K = new THREE.Group(); K.add(at(rcyl(1.15, 1.15, 2.4, "#2f6a4e", { seg: 8, r: 0.04 }), 0, 1.2, 0)); K.add(at(mk(new THREE.ConeGeometry(1.6, 0.9, 8), "#d8333a", { t: 0.02 }), 0, 2.85, 0)); K.add(at(sph(0.14, "#c99a3c"), 0, 3.35, 0));
    const aw = ctex(256, 64, (g, W, Hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f4f1ea" : "#d8333a"; g.fillRect(i * W / 8, 0, W / 8 + 1, Hh); } }); K.add(at(mk(new THREE.CylinderGeometry(1.62, 1.62, 0.28, 8, 1, true), "#ffffff", { map: aw, side: THREE.DoubleSide, t: 0.015 }), 0, 2.32, 0));
    K.add(at(box(1.0, 0.7, 0.06, "#ffd27a", { out: false, emissive: "#ffb84a", ei: 0.9 }), 0.0, 1.6, -1.12, Math.PI)); K.add(at(box(1.3, 0.08, 0.4, "#c9b48a"), 0, 1.15, -1.25));
    K.position.set(...MARK.kiosk); T.add(K); H.kiosk = K;
    H.menuTex = textTex("JULY 14\nGELATO\nCAFÉ  1€", "#1f2a24", "#f4f1ea", 256, 256, { size: 48, round: 12, border: "#c99a3c", bw: 10 });
    const board = grp(at(box(0.7, 0.95, 0.05, "#3a2a1e", { r: 0.02 }), 0, 0.85, 0), at(plane(0.6, 0.6, H.menuTex), 0, 0.95, 0.03), ...[-1, 1].map((s) => at(box(0.04, 0.9, 0.04, "#3a2a1e", { out: false }), s * 0.3, 0.45, -0.12, 0, s * 0.0)));
    board.position.set(4.4, 0, -1.9); board.rotation.y = -0.5; T.add(board); H.board = board; }
  // café tables + chairs
  const tableAt = (x, z) => { const g2 = grp(at(rcyl(0.38, 0.38, 0.04, "#e9e2d2", { seg: 20 }), 0, 0.74, 0), at(rcyl(0.03, 0.03, 0.72, "#1d1f2a", { seg: 8 }), 0, 0.37, 0), at(rcyl(0.2, 0.22, 0.03, "#1d1f2a", { seg: 14 }), 0, 0.015, 0), at(rcyl(0.04, 0.04, 0.09, "#f4f1ea", { seg: 10 }), 0.12, 0.8, 0.05));
    for (const a of [0.6, 0.6 + Math.PI]) { const ch = grp(at(box(0.4, 0.04, 0.4, "#2f6a4e", { r: 0.02 }), 0, 0.45, 0), at(box(0.4, 0.4, 0.04, "#2f6a4e", { r: 0.02 }), 0, 0.68, 0.2), ...[[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].map(([a2, b2]) => at(box(0.03, 0.45, 0.03, "#1d1f2a", { out: false }), a2, 0.225, b2))); ch.position.set(Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62); ch.rotation.y = a; g2.add(ch); }
    g2.position.set(x, 0, z); T.add(g2); return g2; };
  H.tables = [tableAt(4.2, 2.0), tableAt(2.6, 2.8)];
  // bench (wood slats, iron frame) facing the view
  { const b = grp(...[0, 1, 2].map((k) => at(box(1.8, 0.04, 0.12, "#8a5a32", { r: 0.01 }), 0, 0.46, -0.18 + k * 0.15)), ...[0, 1].map((k) => at(box(1.8, 0.12, 0.04, "#8a5a32", { r: 0.01 }), 0, 0.7 + k * 0.16, 0.2)), ...[-0.8, 0.8].map((x) => at(box(0.06, 0.48, 0.5, "#1d1f2a", { out: false }), x, 0.24, 0)));
    b.position.set(-5.2, 0, 0.3); T.add(b); H.bench = b; }
  // orange tree in a planter + potted plants
  { const tr = grp(at(box(1.1, 0.7, 1.1, "#c8b08a", { r: 0.04, map: azulejoTex(1, 1) }), 0, 0.35, 0), at(rcyl(0.07, 0.1, 1.4, "#6a4a32", { seg: 8 }), 0, 1.4, 0));
    for (let k = 0; k < 9; k++) tr.add(at(sph(0.42 + rnd() * 0.2, rnd() > 0.5 ? "#3f7a3a" : "#4f8a3e", { seg: 12, t: 0.012 }), (rnd() - 0.5) * 0.9, 2.2 + rnd() * 0.6, (rnd() - 0.5) * 0.9));
    for (let k = 0; k < 10; k++) tr.add(at(sph(0.07, "#f29a1c", { out: false }), (rnd() - 0.5) * 1.1, 2.0 + rnd() * 0.7, (rnd() - 0.5) * 1.1));
    tr.position.set(-6.0, 0, -2.6); T.add(tr); H.tree = tr;
    for (const [x, z] of [[6.2, -3.3], [-6.3, 4.2], [1.9, 4.6]]) T.add(grp(at(rcyl(0.25, 0.2, 0.45, "#b8643a", { seg: 14 }), x, 0.225, z), at(sph(0.32, "#4f8a3e", { seg: 12, t: 0.01 }), x, 0.6, z))); }
  // ornate lamp post (lit at night)
  { const L = grp(at(rcyl(0.16, 0.22, 0.4, "#1d1f2a", { seg: 12 }), 0, 0.2, 0), at(rcyl(0.06, 0.08, 3.0, "#1d1f2a", { seg: 10 }), 0, 1.9, 0), at(tor(0.12, 0.025, "#1d1f2a", { seg: 16 }), 0, 1.2, 0, 0, Math.PI / 2), at(rcyl(0.22, 0.12, 0.5, "#ffe7b0", { seg: 6, emissive: "#ffc867", ei: 0.0, opacity: 0.9 }), 0, 3.6, 0), at(mk(new THREE.ConeGeometry(0.3, 0.25, 6), "#1d1f2a"), 0, 3.97, 0));
    L.position.set(...MARK.lamp); T.add(L); H.lampPost = L; H.lampGlass = L.children[3]; H.lampLight = new THREE.PointLight("#ffc867", 0, 10, 1.6); H.lampLight.position.set(MARK.lamp[0], 3.5, MARK.lamp[2]); scene.add(H.lampLight); H.lampGlow = glow(0xffc867, 1.6, 0); H.lampGlow.position.copy(H.lampLight.position); scene.add(H.lampGlow); }
  // HERO PROP: pharmacy cross + street thermometer on a pole (LED panel faces +z)
  { const P = new THREE.Group(); P.add(at(rcyl(0.06, 0.08, 2.4, "#2c2f3a", { seg: 10 }), 0, 1.2, 0), at(rcyl(0.18, 0.22, 0.12, "#2c2f3a", { seg: 12 }), 0, 0.06, 0));
    const cross = new THREE.Group(); const cm = { emissive: "#21c45a", ei: 1.1 }; cross.add(at(box(0.62, 0.2, 0.12, "#3ad46e", cm), 0, 0, 0), at(box(0.2, 0.62, 0.12, "#3ad46e", cm), 0, 0, 0)); cross.position.set(0, 3.05, 0); P.add(cross); H.cross = cross;
    P.add(at(box(0.96, 0.5, 0.14, "#20232c", { r: 0.04 }), 0, 2.45, 0), at(box(1.02, 0.06, 0.16, "#c99a3c", { r: 0.01, out: false }), 0, 2.72, 0));
    H.ledCanvas = document.createElement("canvas"); H.ledCanvas.width = 256; H.ledCanvas.height = 128; H.ledTex = new THREE.CanvasTexture(H.ledCanvas); H.ledTex.colorSpace = THREE.SRGBColorSpace;
    const led = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.4), new THREE.MeshBasicMaterial({ map: H.ledTex, fog: false })); led.position.set(0, 2.45, 0.075); P.add(led); H.led = led;
    P.add(at(sph(0.035, "#ff5a3a", { out: false, emissive: "#ff3a1a", ei: 2 }), 0.38, 2.64, 0.08));
    P.position.set(...MARK.thermo); T.add(P); H.thermo = P; H.ledGlow = glow(0xff6a3a, 1.4, 0.35); H.ledGlow.position.set(MARK.thermo[0], 2.45, MARK.thermo[2] + 0.12); scene.add(H.ledGlow); }
  // HERO PROP: Abel's brass telescope on a wooden tripod, pointing at the sun (over the parapet)
  { const S = new THREE.Group(); for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.3; const leg = at(box(0.04, 1.35, 0.04, "#6a4a32", { r: 0.01, t: 0.006 }), 0.24 * Math.sin(a), 0.64, 0.24 * Math.cos(a)); leg.rotation.set(-0.18 * Math.cos(a), 0, 0.18 * Math.sin(a)); S.add(leg); }
    const tube = new THREE.Group(); tube.add(at(rcyl(0.07, 0.09, 1.05, "#c99a3c", { metal: 0.55, rough: 0.35, seg: 20 }), 0, 0, 0)); tube.add(at(rcyl(0.1, 0.1, 0.12, "#8a6a2a", { metal: 0.5, seg: 20 }), 0, 0.5, 0)); tube.add(at(rcyl(0.035, 0.04, 0.18, "#2c2a33", { seg: 10 }), 0, -0.6, 0)); tube.add(at(sph(0.06, "#bfe4ff", { out: false, emissive: "#6ab8ff", ei: 0.2 }), 0, 0.57, 0));
    tube.rotation.x = -1.25; tube.position.y = 1.38; S.add(tube); S.position.set(...MARK.scope); S.rotation.y = 0.1; T.add(S); H.scope = S; H.scopeTube = tube; }
  // pigeons on the parapet (they fly off when it snows)
  H.pigeons = []; for (const x of [-5.6, -5.2, 4.6]) { const p = grp(at(sph(0.09, "#8a8fa0", { seg: 10, t: 0.006 }), 0, 0.09, 0), at(sph(0.055, "#6a7080", { seg: 10, t: 0.005 }), 0.08, 0.17, 0), at(mk(new THREE.ConeGeometry(0.018, 0.05, 6), "#e2a82c", { out: false }), 0.14, 0.17, 0, 0, 0, -Math.PI / 2)); p.scale.set(1, 1, 0.8); p.position.set(x, 0.68, -4.0); p.userData.x0 = x; scene.add(p); H.pigeons.push(p); }

  // ------------------------------------------------------------ city on the hill below (pastel houses, terracotta roofs, church, tram)
  H.city = new THREE.Group(); scene.add(H.city); H.cityLit = [];
  const PAL = ["#f0c75e", "#f2b5a0", "#eae4d6", "#9fc3d9", "#e89a7a", "#f4e3a8", "#c8d6a8", "#e8b6c8"], SHUT = ["#2f7a5a", "#2f5a8a", "#8a3a2e"];
  const facs = PAL.map((c, i) => facadeTex(c, SHUT[i % 3], false)), lits = PAL.map((c, i) => facadeTex(c, SHUT[i % 3], true));
  for (let row = 0; row < 9; row++) { const z = -8 - row * 4.6; let x = -46 + rnd() * 3; while (x < 46) { const w = 3.2 + rnd() * 2.6, d = 3.4, h = 4.0 + rnd() * 3.5; if (Math.abs(z + 14.4) < 2.4) { x += w + 0.4; continue; } // tram street gap
      const ci = Math.floor(rnd() * PAL.length); const y0 = hillY(z) - 2; const far = row > 4;
      const body = mk(new THREE.BoxGeometry(w, h + 2, d), PAL[ci], { map: facs[ci], t: far ? 0.018 : 0.03, shadow: !far }); body.material.map = facs[ci].clone(); body.material.map.needsUpdate = true; body.material.map.repeat.set(Math.max(1, Math.round(w / 2.4)), Math.max(1, Math.round(h / 3)));
      body.material.emissiveMap = lits[ci]; body.material.emissive = new THREE.Color("#ffb860"); body.material.emissiveIntensity = 0; H.cityLit.push(body.material);
      body.position.set(x + w / 2, y0 + (h + 2) / 2, z); H.city.add(body);
      const roof = mk(new THREE.ConeGeometry(Math.max(w, d) * 0.74, 1.6, 4), rnd() > 0.5 ? "#b8563a" : "#a84a32", { t: far ? 0.016 : 0.025, shadow: !far }); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); roof.position.set(x + w / 2, y0 + h + 2 + 0.8, z); H.city.add(roof);
      if (rnd() < 0.3) H.city.add(at(box(0.4, 0.9, 0.4, "#d9d2c4", { t: 0.01 }), x + w * 0.7, y0 + h + 2.6, z - 0.6));
      x += w + 0.25 + rnd() * 0.6; } }
  // church with two bell towers + dome
  { const y0 = hillY(-26) - 1; const C = grp(at(box(8, 10, 10, "#f2ede2", { r: 0.1 }), 0, 5, 0), ...[-1, 1].map((s) => at(box(2.4, 15, 2.4, "#f2ede2", { r: 0.08 }), s * 4.4, 7.5, 4.0)), ...[-1, 1].map((s) => at(mk(new THREE.ConeGeometry(1.7, 2.6, 4), "#b8563a"), s * 4.4, 16.3, 4.0, Math.PI / 4)), at(sph(3.2, "#e9e2d2", { seg: 28 }), 0, 10, -1.5), at(box(2.4, 3.6, 0.3, "#5a3e2a"), 0, 1.8, 5.05), at(tor(1.0, 0.12, "#e2d6b8", { seg: 24 }), 0, 6.4, 5.05));
    C.position.set(-20, y0, -26); C.rotation.y = 0.25; H.city.add(C); }
  // tram street + yellow tram (moves along x)
  { const z = -14.4, y = hillY(z) - 0.02; H.city.add(at(box(110, 0.1, 3.4, "#7a7670", { out: false }), 0, y - 1.95, z)); for (const dz of [-0.7, 0.7]) H.city.add(at(box(110, 0.05, 0.08, "#b8b4aa", { out: false }), 0, y - 1.88, z + dz));
    const tr = new THREE.Group(); tr.add(at(box(6.2, 2.4, 2.3, "#f2c21c", { r: 0.25 }), 0, 1.5, 0), at(box(6.0, 0.5, 2.32, "#f4f1ea", { r: 0.1, out: false }), 0, 2.2, 0), at(box(6.3, 0.2, 2.4, "#4a4a52", { r: 0.05 }), 0, 0.35, 0));
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) tr.add(at(box(0.7, 0.7, 0.05, "#2c3148", { out: false, emissive: "#ffd27a", ei: 0.0 }), -2.3 + k * 0.92, 1.95, s * 1.17));
    tr.add(at(box(0.08, 1.2, 0.08, "#2c2a33", { out: false }), 0.8, 3.3, 0), at(box(1.6, 0.06, 0.06, "#2c2a33", { out: false }), 0.8, 3.9, 0)); tr.add(at(plane(1.2, 0.3, textTex("28", "#2c2a33", "#ffd27a", 128, 32, { size: 26 }), { basic: true }), 3.11, 2.6, 0, Math.PI / 2));
    tr.position.set(0, y - 1.9, z); H.city.add(tr); H.tram = tr; H.tramY = y - 1.9; H.tramZ = z; }
  // hill ground under the houses
  { const g = new THREE.PlaneGeometry(130, 52, 20, 26); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) - 28; p.setZ(i, z); p.setY(i, hillY(z) - 2.1); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#8a7a66", roughness: 1 })); m.receiveShadow = true; H.city.add(m); }

  // ------------------------------------------------------------ river / sea, far bank, bridge, boats
  { const g = new THREE.PlaneGeometry(1400, 1400, 1, 1); g.rotateX(-Math.PI / 2); H.water = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#2a4a6a", roughness: 0.22, metalness: 0.25 })); H.water.position.set(0, SEA, -700 + 640); H.water.receiveShadow = true; scene.add(H.water); }
  // ice sheet (opacity grows) with the fishing hole cut out at HOLE
  { const s = new THREE.Shape(); const R = 700; s.moveTo(-R, -R); s.lineTo(R, -R); s.lineTo(R, R); s.lineTo(-R, R); s.closePath(); const hp = new THREE.Path(); const hx = HOLE[0], hz = -(HOLE[2] + 60); hp.moveTo(hx - 1.6, hz - 1.6); hp.lineTo(hx - 1.6, hz + 1.6); hp.lineTo(hx + 1.6, hz + 1.6); hp.lineTo(hx + 1.6, hz - 1.6); hp.closePath(); s.holes.push(hp);
    const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 20, p.getZ(i) / 20);
    const tx = iceTex(); tx.repeat.set(1, 1); H.ice = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, color: "#ffffff", roughness: 0.35, metalness: 0.05, transparent: true, opacity: 0 })); H.ice.position.set(0, SEA + 0.06, -60); H.ice.receiveShadow = true; scene.add(H.ice); }
  // pressure ridges + frozen-in ice slabs over the sea (appear with the freeze)
  H.iceBits = new THREE.Group(); H.iceBits.visible = false; scene.add(H.iceBits);
  for (let i = 0; i < 70; i++) { const z = -70 - rnd() * 150, x = (rnd() - 0.5) * 120; if (Math.hypot(x - HOLE[0], z - HOLE[2]) < 7 || Math.abs(x) < 3 && z > -160) continue; const b = mk(new THREE.BoxGeometry(1 + rnd() * 3, 0.4 + rnd() * 0.9, 0.8 + rnd() * 2), rnd() > 0.5 ? "#dff0f8" : "#c8e2f0", { t: 0.02, rough: 0.3 }); b.position.set(x, SEA + 0.2, z); b.rotation.set((rnd() - 0.5) * 0.6, rnd() * 3, (rnd() - 0.5) * 0.6); H.iceBits.add(b); }
  for (let r = 0; r < 4; r++) { const z0 = -80 - r * 35; for (let k = 0; k < 18; k++) { const sl = mk(new THREE.BoxGeometry(1.6, 0.25, 1.1), "#e8f4fa", { t: 0.015, rough: 0.3 }); sl.position.set(-60 + k * 7 + rnd() * 2, SEA + 0.35, z0 + (rnd() - 0.5) * 2); sl.rotation.set(0.5 + rnd() * 0.4, rnd() * 0.5, (rnd() - 0.5) * 0.5); H.iceBits.add(sl); } }
  // the hole: raised ice rim chunks + a little ice-fishing flag on a stick
  { const R = new THREE.Group(); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; const c = mk(new THREE.DodecahedronGeometry(0.35 + rnd() * 0.25, 0), "#e6f2f8", { t: 0.012, rough: 0.3 }); const r = 2.3 + rnd() * 0.3; c.position.set(Math.cos(a) * r * 1.0, 0.1, Math.sin(a) * r * 1.0); c.scale.y = 0.55; c.rotation.set(rnd(), rnd(), rnd()); R.add(c); }
    R.add(at(box(0.04, 1.4, 0.04, "#6a4a32", { out: false }), 2.8, 0.7, 1.4), at(box(0.5, 0.32, 0.02, "#d8333a", { out: false }), 3.06, 1.22, 1.4)); R.position.set(HOLE[0], SEA, HOLE[2]); R.visible = false; scene.add(R); H.holeRim = R; }
  // far bank: low hills with town lights
  { for (let i = 0; i < 16; i++) { const hl = sph(40 + rnd() * 40, rnd() > 0.5 ? "#4a4660" : "#3e3a54", { out: false, shadow: false, seg: 18 }); hl.scale.set(2.2, 0.35, 1); hl.position.set(-500 + i * 66 + rnd() * 20, SEA - 4, -560 - rnd() * 40); scene.add(hl); } }
  // red suspension bridge (far right), two towers, deck, main cables
  { const B = new THREE.Group(); const red = "#c4372c"; for (const x of [0, 160]) { B.add(at(box(3, 70, 3, red, { t: 0.05 }), x, 35, -3), at(box(3, 70, 3, red, { t: 0.05 }), x, 35, 3), at(box(3, 3, 9, red), x, 66, 0), at(box(3, 3, 9, red), x, 30, 0)); }
    B.add(at(box(420, 2.2, 8, red, { t: 0.05 }), 80, 22, 0)); for (const z of [-3, 3]) { const pts = []; for (let i = 0; i <= 40; i++) { const x = -130 + i * 10.5; const u = (x - 80) / 80; pts.push(new THREE.Vector3(x, x < 0 || x > 160 ? 68 - Math.abs(x < 0 ? x : x - 160) * 0.45 : 24 + 44 * u * u, z)); } B.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.4, 5), new THREE.MeshStandardMaterial({ color: red }))); }
    B.position.set(90, SEA, -230); B.rotation.y = 0.35; scene.add(B); H.bridge = B; }
  // boats on the water (stop when it freezes)
  H.boats = []; for (const [x, z, s] of [[-30, -110, 1], [26, -150, 1.3], [-60, -200, 1.6]]) { const b = grp(at(box(4, 0.8, 1.6, "#f4f1ea", { r: 0.2 }), 0, 0.3, 0), at(box(1.4, 0.9, 1.2, "#2f5a8a", { r: 0.08 }), -0.4, 1.1, 0), at(box(0.06, 3.0, 0.06, "#2c2a33", { out: false }), 0.6, 2.0, 0)); b.scale.setScalar(s); b.position.set(x, SEA, z); b.userData.x0 = x; scene.add(b); H.boats.push(b); }

  // ------------------------------------------------------------ low cloud layer between the city and space (makes the crane up/down read as altitude)
  H.cloudsLow = new THREE.Group(); scene.add(H.cloudsLow);
  for (let i = 0; i < 40; i++) { const cl = new THREE.Group(); const n = 4 + Math.floor(rnd() * 4); for (let k = 0; k < n; k++) { const s = sph(6 + rnd() * 8, rnd() > 0.5 ? "#f2c8b8" : "#e8b8b0", { out: false, shadow: false, seg: 14 }); s.material.roughness = 1; s.position.set((k - n / 2) * 7 + rnd() * 3, rnd() * 3, rnd() * 6); s.scale.y = 0.45; cl.add(s); } cl.position.set((rnd() - 0.5) * 300, 95 + rnd() * 30, -80 - rnd() * 260); H.cloudsLow.add(cl); }

  // ------------------------------------------------------------ DEEP SEA under the hole (visible only when the camera is under the ice)
  const D = H.deep = new THREE.Group(); D.visible = false; scene.add(D);
  { // ice lid underside: thick slab with the hole (4 boxes), top at SEA; thickness animated via scale on the group
    H.lid = new THREE.Group(); H.lid.position.set(HOLE[0], SEA, HOLE[2]); D.add(H.lid); const lidCol = "#9fd0ea";
    for (const [cx, cz, w, d] of [[0, -21.6, 80, 40], [0, 21.6, 80, 40], [-21.6, 0, 40, 3.2], [21.6, 0, 40, 3.2]]) { const b = mk(new THREE.BoxGeometry(w, 1, d), lidCol, { out: false, rough: 0.25, metal: 0.1, emissive: "#2a6a9a", ei: 0.25 }); b.position.set(cx, -0.5, cz); H.lid.add(b); }
    // icicle stalactites under the lid
    for (let i = 0; i < 70; i++) { const ic = mk(new THREE.ConeGeometry(0.15 + rnd() * 0.3, 0.8 + rnd() * 2.2, 6), "#cfeaf8", { out: false, rough: 0.2, emissive: "#3a8ac0", ei: 0.3 }); ic.rotation.x = Math.PI; const a = rnd() * 6.28, r = 3 + rnd() * 26; ic.position.set(Math.cos(a) * r, -1.2, Math.sin(a) * r); ic.userData.r = r; H.lid.add(ic); }
    // trapped heat: warm glow sheet just under the lid
    H.heatSheet = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshBasicMaterial({ map: ctex(256, 256, (g, W, Hh) => { const gr = g.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, W / 2); gr.addColorStop(0, "rgba(255,150,70,.9)"); gr.addColorStop(1, "rgba(255,120,60,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); }), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    H.heatSheet.rotation.x = Math.PI / 2; H.heatSheet.position.set(HOLE[0], SEA - 2.5, HOLE[2] - 6); D.add(H.heatSheet);
    // the shaft of daylight from the hole (only while it is day)
    H.holeShaft = shaft(0xcfeaff, 3.0, 26, 0.25); H.holeShaft.position.set(HOLE[0], SEA - 0.2, HOLE[2]); D.add(H.holeShaft);
    // sea floor: bumpy rock with glowing magma cracks
    const g = new THREE.PlaneGeometry(120, 120, 60, 60); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.8 * Math.sin(x * 0.3) * Math.cos(z * 0.25) + 0.5 * Math.sin(x * 0.9 + z * 0.7) + Math.max(0, 6 - Math.hypot(x - 2, z + 10)) * 0.25); } g.computeVertexNormals();
    const fl = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#1c2230", roughness: 1, flatShading: true })); fl.position.set(HOLE[0], FLOOR, HOLE[2] - 10); fl.receiveShadow = true; D.add(fl); H.seaFloor = fl;
    H.cracks = []; reseed(91); for (let k = 0; k < 9; k++) { let x = (rnd() - 0.5) * 30, z = -10 + (rnd() - 0.5) * 24; const pts = []; for (let s = 0; s < 7; s++) { pts.push(new THREE.Vector3(x, 0.55, z)); x += (rnd() - 0.5) * 3; z += (rnd() - 0.5) * 3; } const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.09, 5), new THREE.MeshBasicMaterial({ color: "#ff7a2a", fog: false })); c.position.set(HOLE[0], FLOOR, HOLE[2]); D.add(c); H.cracks.push(c); }
    // boulders
    for (let i = 0; i < 30; i++) { const r = mk(new THREE.DodecahedronGeometry(0.8 + rnd() * 1.8, 0), rnd() > 0.5 ? "#34343e" : "#2a2a32", { t: 0.03 }); const a = rnd() * 6.28, d = 8 + rnd() * 30; r.position.set(HOLE[0] + Math.cos(a) * d, FLOOR + 0.2, HOLE[2] - 10 + Math.sin(a) * d); r.scale.y = 0.6; r.rotation.set(rnd(), rnd(), rnd()); D.add(r); }
    // VENTS: stacked chimneys with glowing cracks, black smoke
    H.vents = []; for (const [dx, dz, h] of [[0, 0, 6.5], [-4.2, 1.8, 4.2], [3.8, -2.6, 5.0]]) { const V = new THREE.Group(); let y = 0; for (let k = 0; k < 5; k++) { const hh = h / 5, r0 = 1.25 - k * 0.18, r1 = r0 - 0.16; const seg = mk(new THREE.CylinderGeometry(r1, r0, hh, 9, 1), k % 2 ? "#1e1a1e" : "#28222a", { t: 0.03, rough: 1, flatShading: true }); seg.position.y = y + hh / 2; seg.rotation.y = rnd() * 3; V.add(seg); y += hh; }
      for (let k = 0; k < 4; k++) { const c = mk(new THREE.TorusGeometry(1.0 - k * 0.15, 0.05, 6, 14, 1.4), "#ff8a3a", { out: false, emissive: "#ff5a1a", ei: 2.2 }); c.rotation.set(Math.PI / 2 + (rnd() - 0.5) * 0.4, 0, rnd() * 6); c.position.y = 0.6 + k * h / 4.6; V.add(c); }
      V.add(at(sph(0.32, "#7a3a1a", { out: false, emissive: "#ff5a1a", ei: 0.8 }), 0, h - 0.05, 0)); V.position.set(VENT[0] + dx, FLOOR + 0.3, VENT[2] + dz); D.add(V); V.userData.top = new THREE.Vector3(VENT[0] + dx, FLOOR + 0.3 + h, VENT[2] + dz); H.vents.push(V);
      const vg = glow(0xff7a2a, 3.5, 0.4); vg.position.copy(V.userData.top); D.add(vg); }
    H.ventLight = new THREE.PointLight("#ff8a3a", 22, 24, 1.8); H.ventLight.position.set(VENT[0], FLOOR + 6.5, VENT[2] + 2); D.add(H.ventLight);
    H.ventLight2 = new THREE.PointLight("#ff6a2a", 10, 14, 1.8); H.ventLight2.position.set(VENT[0] - 3, FLOOR + 2, VENT[2] + 5); D.add(H.ventLight2);
    H.deepHemi = new THREE.HemisphereLight("#2a6a8a", "#140a08", 0.0); scene.add(H.deepHemi);
    // smoke puffs (dark, rising, expanding) and heat sprites (orange, rising to the lid)
    const smokeT = ctex(64, 64, (g2, W, Hh) => { const gr = g2.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, W / 2); gr.addColorStop(0, "rgba(40,34,38,.9)"); gr.addColorStop(1, "rgba(40,34,38,0)"); g2.fillStyle = gr; g2.fillRect(0, 0, W, Hh); });
    H.smoke = []; for (let i = 0; i < 48; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, opacity: 0.8 })); s.userData = { v: i % 3, ph: rnd(), dx: (rnd() - 0.5) * 2 }; D.add(s); H.smoke.push(s); }
    H.heat = []; for (let i = 0; i < 36; i++) { const s = glow(0xff9a4a, 1.2, 0); s.userData = { x: (rnd() - 0.5) * 34, z: -8 + (rnd() - 0.5) * 26, ph: rnd(), sp: 0.6 + rnd() * 0.5 }; D.add(s); H.heat.push(s); }
    // TUBE WORMS: white tubes with red plumes, clustered around the vents (sway per frame)
    H.worms = []; for (let i = 0; i < 46; i++) { const vi = i % 3, V = H.vents[vi]; const a = rnd() * 6.28, r = 1.4 + rnd() * 1.6; const len = 0.7 + rnd() * 1.1; const W = new THREE.Group();
      W.add(at(rcyl(0.07, 0.09, len, "#efe9dc", { seg: 10, t: 0.01 }), 0, len / 2, 0)); for (let k = 1; k < 4; k++) W.add(at(tor(0.085, 0.015, "#d8d0c0", { seg: 12 }), 0, len * k / 4, 0, 0, Math.PI / 2));
      const pl = new THREE.Group(); for (let k = 0; k < 7; k++) { const f = mk(new THREE.SphereGeometry(0.06, 10, 8).scale(1, 2.4, 1), "#e2263a", { out: false, emissive: "#8a0a1a", ei: 0.5 }); f.position.set(0.06 * Math.cos(k), 0.12, 0.06 * Math.sin(k)); f.rotation.set(0.5 * Math.sin(k), 0, 0.5 * Math.cos(k)); pl.add(f); } pl.position.y = len; W.add(pl);
      W.position.set(V.position.x + Math.cos(a) * r, FLOOR + 0.35, V.position.z + Math.sin(a) * r); W.userData = { ph: rnd() * 6, pl, len }; D.add(W); H.worms.push(W); }
    // bacterial mats (yellow-white) + a few white vent crabs
    for (let i = 0; i < 26; i++) { const m = sph(0.4 + rnd() * 0.6, rnd() > 0.5 ? "#f2e6a0" : "#e8d8b8", { out: false, seg: 10 }); m.scale.y = 0.14; const V = H.vents[i % 3]; const a = rnd() * 6.28, r = 1.2 + rnd() * 3; m.position.set(V.position.x + Math.cos(a) * r, FLOOR + 0.35, V.position.z + Math.sin(a) * r); D.add(m); }
    H.crabs = []; for (let i = 0; i < 4; i++) { const c = grp(at(sph(0.18, "#f2eee4", { seg: 10, t: 0.008 }), 0, 0.12, 0), ...[-1, 1].map((s) => at(box(0.28, 0.03, 0.03, "#e8e2d4", { out: false }), s * 0.2, 0.08, 0.05))); c.scale.set(1, 0.7, 1.2); const V = H.vents[i % 3]; c.position.set(V.position.x + 2.2 * Math.cos(i * 1.7), FLOOR + 0.35, V.position.z + 2.2 * Math.sin(i * 1.7)); c.userData.a = i * 1.7; c.userData.r = 1.7; D.add(c); H.crabs.push(c); }
    // marine snow particles
    { const N = 900, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = HOLE[0] + (rnd() - 0.5) * 50; pos[i * 3 + 1] = FLOOR + rnd() * 32; pos[i * 3 + 2] = HOLE[2] - 10 + (rnd() - 0.5) * 50; } const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(pos, 3)); H.mSnow = new THREE.Points(g2, new THREE.PointsMaterial({ color: "#bcd8e8", size: 0.08, transparent: true, opacity: 0.6, depthWrite: false })); H.mSnowBase = Float32Array.from(pos); D.add(H.mSnow); }
  }

  // ------------------------------------------------------------ SPACE: sun, planets + orbit rings, the passing star, Earth (normal + frozen + cutaway), rogue worlds
  const SP = H.spaceG = new THREE.Group(); SP.visible = false; scene.add(SP);
  { const S = SPACE.sun; H.spSun = grp(at(sph(6, "#fff1b8", { out: false, emissive: "#ffcf5a", ei: 1.6 }), 0, 0, 0)); H.spSun.position.copy(S); SP.add(H.spSun);
    H.spSunGlow = glow(0xffc25a, 34, 0.9); H.spSunGlow.position.copy(S); SP.add(H.spSunGlow); H.spSunGlow2 = glow(0xff8a3a, 70, 0.35); H.spSunGlow2.position.copy(S); SP.add(H.spSunGlow2);
    H.spLight = new THREE.PointLight("#fff0d0", 6000, 0, 1.6); H.spLight.position.copy(S); SP.add(H.spLight); H.spAmb = new THREE.AmbientLight("#4a5a8a", 0.0); scene.add(H.spAmb);
    const ringAt = (r, col, op) => { const pts = []; for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(new THREE.Vector3(S.x + r * Math.cos(a), S.y, S.z + r * Math.sin(a))); } const g = new THREE.BufferGeometry().setFromPoints(pts); const l = new THREE.LineLoop(g, new THREE.LineDashedMaterial({ color: col, dashSize: 1.2, gapSize: 0.8, transparent: true, opacity: op, fog: false })); l.computeLineDistances(); SP.add(l); return l; };
    H.orbitE = ringAt(SPACE.orbitR, "#9fd0ff", 0.8); ringAt(13, "#d8c49a", 0.35); ringAt(32, "#e8a08a", 0.35); ringAt(52, "#c8b090", 0.3);
    H.planets = []; for (const [r, rad, col, ph, sp] of [[13, 1.0, "#e8c47a", 0.7, 0.9], [32, 0.9, "#d8643a", 3.6, 0.45], [52, 3.6, "#d8b48a", 2.2, 0.2]]) { const p = sph(rad, col, { t: 0.04 }); p.userData = { r, ph, sp }; SP.add(p); H.planets.push(p); }
    // Earth: day texture, frozen texture (crossfade), thin atmosphere, moon left behind on the old orbit
    H.earth = new THREE.Group(); SP.add(H.earth);
    H.earthDay = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 32), new THREE.MeshStandardMaterial({ map: earthTex(false), roughness: 0.7 })); H.earth.add(H.earthDay);
    H.earthIce = new THREE.Mesh(new THREE.SphereGeometry(1.505, 48, 32), new THREE.MeshStandardMaterial({ map: earthTex(true), roughness: 0.4, transparent: true, opacity: 0 })); H.earth.add(H.earthIce);
    H.earthAtm = glow(0x7ab8ff, 4.6, 0.55); H.earth.add(H.earthAtm);
    { const ol = new THREE.Mesh(new THREE.SphereGeometry(1.5, 48, 32), new THREE.MeshBasicMaterial({ color: "#0a1a3a", side: THREE.BackSide })); ol.scale.setScalar(1.025); H.earth.add(ol); H.earthOl = ol; }
    H.moonE = sph(0.4, "#c9c6c0", { t: 0.02 }); SP.add(H.moonE);
    // trail dots behind Earth (shows the flung path)
    H.trail = []; for (let i = 0; i < 60; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: "#9fd0ff", transparent: true, opacity: 0, fog: false })); SP.add(d); H.trail.push(d); }
    // the passing star (red dwarf) with a long glow
    H.star = grp(at(sph(3.2, "#ff8a6a", { out: false, emissive: "#ff3a2a", ei: 1.4 }), 0, 0, 0)); SP.add(H.star); H.starGlow = glow(0xff4a3a, 26, 0.85); H.star.add(H.starGlow); H.starLight = new THREE.PointLight("#ff6a4a", 0, 60, 1.6); H.star.add(H.starLight);
    // cutaway: a quarter wedge removed from Earth showing ice crust / dark ocean (glowing) / rock mantle / core
    H.cut = new THREE.Group(); H.earth.add(H.cut); H.cut.visible = false;
    { const layers = [[1.5, "#e8f4fa"], [1.32, "#1a6a9a"], [1.12, "#5a3a2e"], [0.6, "#ff9a3a"]]; const half = (r, col, rot, em) => { const g = new THREE.CircleGeometry(r, 48, 0, Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, emissive: em ? col : "#000000", emissiveIntensity: em ? 0.7 : 0, side: THREE.DoubleSide, roughness: 0.6 })); m.rotation.copy(rot); return m; };
      for (const [r, col] of layers) { const em = col === "#ff9a3a" || col === "#1a6a9a"; H.cut.add(half(r, col, new THREE.Euler(0, 0, 0), em)); const b = half(r, col, new THREE.Euler(0, -Math.PI / 2, 0), em); H.cut.add(b); }
      H.cut.children.forEach((m, i) => (m.position.z = 0.002 * (i % 2 ? 1 : -1) * (i + 1) * 0.0)); H.cutGlow = glow(0x5ac8ff, 2.2, 0); H.cutGlow.position.set(0.5, 0.5, 0.5); H.cut.add(H.cutGlow); }
    // rogue worlds drifting in the dark (dim, ice-crusted, rim-lit by starlight)
    H.rogues = []; for (const [dx, dy, dz, r, col] of [[-14, 4, -10, 2.4, "#4a5a72"], [12, -6, -22, 3.2, "#3a4256"], [-26, -8, -40, 4.0, "#5a6478"], [24, 10, -48, 1.6, "#6a7486"], [4, 14, -70, 5.0, "#343a4c"], [-40, 16, -90, 3.0, "#4a4a5e"], [40, -14, -84, 2.6, "#56607a"], [-8, -20, -60, 1.9, "#606a80"]]) {
      const p = sph(r, col, { t: 0.04, rough: 0.9 }); p.material.map = earthTex(true); p.material.color = new THREE.Color(col).lerp(new THREE.Color("#ffffff"), 0.15); p.position.set(SPACE.rogue.x + dx, SPACE.rogue.y + dy, SPACE.rogue.z + dz); p.userData = { p0: p.position.clone(), r }; SP.add(p); H.rogues.push(p); }
    H.rogueLight = new THREE.DirectionalLight("#b8c8ff", 0); H.rogueLight.position.set(-60, 360, 40); H.rogueLight.target.position.copy(SPACE.rogue); scene.add(H.rogueLight, H.rogueLight.target);
  }

  // ------------------------------------------------------------ snow (camera-following flakes) + snow caps that grow on the terrace
  { const N = 2400, pos = new Float32Array(N * 3); H.snowBase = new Float32Array(N * 4); for (let i = 0; i < N; i++) { H.snowBase[i * 4] = (rnd() - 0.5) * 26; H.snowBase[i * 4 + 1] = rnd() * 16; H.snowBase[i * 4 + 2] = (rnd() - 0.5) * 26; H.snowBase[i * 4 + 3] = 0.6 + rnd() * 0.8; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const st = ctex(32, 32, (g2, W, Hh) => { const gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,.8)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g2.fillStyle = gr; g2.fillRect(0, 0, W, Hh); });
    H.snow = new THREE.Points(g, new THREE.PointsMaterial({ map: st, size: 0.09, transparent: true, opacity: 0, depthWrite: false, color: "#ffffff" })); H.snow.frustumCulled = false; scene.add(H.snow); }
  H.caps = []; const cap = (w, d, x, y, z, ry = 0) => { const c = mk(new RoundedBoxGeometryish(w, d), "#f6fafe", { out: false, rough: 0.9 }); c.position.set(x, y, z); c.rotation.y = ry; c.scale.y = 0.001; c.userData.h = 1; scene.add(c); H.caps.push(c); return c; };
  cap(14.2, 0.44, 0, 0.68, -4.0); for (const s of [-1, 1]) cap(0.44, 9.2, s * 7.0, 0.68, 0.5); cap(14, 9, 0, 0.0, 0.5); cap(1.8, 0.4, -5.2, 0.48, 0.3); for (const tb of H.tables) cap(0.76, 0.76, tb.position.x, 0.76, tb.position.z);
  for (const ch of H.city.children) if (ch.geometry && ch.geometry.type === "ConeGeometry") { const c = mk(new THREE.ConeGeometry(ch.geometry.parameters.radius * 1.02, 0.9, 4), "#f6fafe", { out: false }); c.rotation.y = Math.PI / 4; c.scale.set(ch.scale.x, 0.001, ch.scale.z); c.position.set(ch.position.x, ch.position.y + 0.45, ch.position.z); c.userData.roof = true; scene.add(c); H.caps.push(c); }
  // frost overlay on the terrace floor (white, opacity grows)
  { const fr = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ map: iceTex(), color: "#ffffff", transparent: true, opacity: 0, roughness: 0.4 })); fr.material.map.repeat.set(1, 1); fr.rotation.x = -Math.PI / 2; fr.position.set(0, 0.015, 0.5); fr.receiveShadow = true; scene.add(fr); H.frost = fr; }
  return H;
}
// a flat snow slab with soft rounded top (cheap): box with rounded edges via RoundedBoxGeometry-like bevel
function RoundedBoxGeometryish(w, d) { const g = new THREE.BoxGeometry(w, 0.12, d, 1, 1, 1); g.translate(0, 0.06, 0); return g; }

// LED panel painter: big digital temperature + small label
export function paintLED(H, txt, col = "#ff5a2a", sub = "TEMP") {
  if (H.ledLast === txt + col) return; H.ledLast = txt + col; const g = H.ledCanvas.getContext("2d"); const W = 256, Hh = 128;
  g.fillStyle = "#0b0c10"; g.fillRect(0, 0, W, Hh); for (let y = 2; y < Hh; y += 5) for (let x = 2; x < W; x += 5) { g.fillStyle = "rgba(255,90,40,.05)"; g.fillRect(x, y, 3, 3); }
  g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 14; g.font = "900 62px 'Arial Black', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, W / 2, Hh / 2 + 10);
  g.shadowBlur = 0; g.font = "700 18px Arial"; g.fillStyle = "#9aa0aa"; g.fillText(sub, W / 2, 14); H.ledTex.needsUpdate = true;
}
