// DOOMSDAY extras on top of ejWorld: the giant slingshot + cosmic hand in space, outer planets for the fly-by,
// a day sky, the equator farm (dying crops, palms, EQUATOR sign), the survivors' bunker, the ice sheet that buries Lisbon.
import { THREE, mk, box, sph, rcyl, tor, at, grp, ctex, plane, textTex, glow, reseed, rnd } from "./lib.js";
import { SPACE, SEA } from "./ejWorld.js";

// ---- slingshot frame (all world space, near the sun diorama)
const S = SPACE.sun, th = 0.3;
export const E0 = new THREE.Vector3(S.x + 22 * Math.cos(th), S.y, S.z + 22 * Math.sin(th));  // Earth's rest spot on its orbit
export const OUT = new THREE.Vector3(Math.cos(th), 0.0, Math.sin(th)).normalize();          // launch direction (straight away from the sun)
export const LAT = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), OUT).normalize();
export const FORK = E0.clone().add(OUT.clone().multiplyScalar(5));                            // fork centre (Earth passes through here)
export const TIPS = [-1, 1].map((s) => FORK.clone().add(LAT.clone().multiplyScalar(4.6 * s)).add(new THREE.Vector3(0, 3.2, 0)));
export const FARM = new THREE.Vector3(260, 0, 40), BUNK = new THREE.Vector3(400, -100, 0);
export const JUP = E0.clone().add(OUT.clone().multiplyScalar(70)).add(LAT.clone().multiplyScalar(-11)).add(new THREE.Vector3(0, -2, 0));
export const SAT = E0.clone().add(OUT.clone().multiplyScalar(150)).add(LAT.clone().multiplyScalar(13)).add(new THREE.Vector3(0, 3, 0));
export const ICE_TOP = 10.5;

function handTex(open) { // cosmic hand (deep violet with stars), seen from the side: pinching (thumb on index) or open
  return ctex(512, 512, (g, W, H) => {
    g.lineJoin = "round"; g.lineCap = "round"; const ink = "#120d2e";
    const fillHand = () => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#7a4ad8"); gr.addColorStop(1, "#3a1f8a"); g.fillStyle = gr; g.fill(); g.lineWidth = 14; g.strokeStyle = ink; g.stroke(); };
    // wrist + palm
    g.beginPath(); g.moveTo(40, 470); g.lineTo(150, 300); g.quadraticCurveTo(200, 210, 300, 220); g.quadraticCurveTo(360, 240, 350, 320); g.quadraticCurveTo(300, 400, 160, 500); g.closePath(); fillHand();
    // three back fingers curled
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(310 + k * 8, 300 + k * 34, 52, 26, 0.3, 0, 7); fillHand(); }
    if (!open) { // index finger forward + thumb meeting it (pinch)
      g.beginPath(); g.moveTo(290, 230); g.quadraticCurveTo(380, 180, 440, 230); g.quadraticCurveTo(460, 262, 430, 275); g.quadraticCurveTo(380, 250, 320, 275); g.closePath(); fillHand();
      g.beginPath(); g.moveTo(250, 250); g.quadraticCurveTo(330, 300, 420, 285); g.quadraticCurveTo(450, 300, 425, 318); g.quadraticCurveTo(330, 330, 240, 300); g.closePath(); fillHand();
    } else { // fingers spread open after the release
      g.beginPath(); g.moveTo(290, 230); g.quadraticCurveTo(390, 120, 470, 110); g.quadraticCurveTo(495, 125, 470, 145); g.quadraticCurveTo(390, 170, 330, 265); g.closePath(); fillHand();
      g.beginPath(); g.moveTo(250, 250); g.quadraticCurveTo(360, 330, 470, 360); g.quadraticCurveTo(490, 385, 460, 392); g.quadraticCurveTo(340, 370, 240, 300); g.closePath(); fillHand();
    }
    reseed(9); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; g.beginPath(); g.arc(120 + rnd() * 300, 220 + rnd() * 240, 1 + rnd() * 2.5, 0, 7); g.fill(); }
  });
}
function bandTex(cols) { return ctex(512, 256, (g, W, H) => { cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * H) / cols.length, W, H / cols.length + 1); }); for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,.08)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 60, 3 + rnd() * 4, 0, 0, 7); g.fill(); } g.fillStyle = "#c8503a"; g.beginPath(); g.ellipse(W * 0.62, H * 0.62, 34, 16, 0, 0, 7); g.fill(); }); }
function iceTop() { return ctex(512, 512, (g, W, H) => { g.fillStyle = "#e6f2f8"; g.fillRect(0, 0, W, H); for (let i = 0; i < 600; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.5)" : "rgba(150,190,220,.18)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 8 + rnd() * 40, 3 + rnd() * 9, rnd() * 3, 0, 7); g.fill(); } g.strokeStyle = "rgba(110,150,190,.35)"; g.lineWidth = 2; for (let k = 0; k < 18; k++) { let x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (rnd() - 0.5) * 100; y += (rnd() - 0.5) * 100; g.lineTo(x, y); } g.stroke(); } }, 24, 24); }

export function buildExtra(scene, HW) {
  reseed(606); const X = {};
  // ------------------------------------------------------------ day sky (on top of the other domes)
  { const t = ctex(1024, 512, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); [[0, "#2a6ad0"], [0.35, "#5a9ae8"], [0.5, "#bfe0f6"], [0.56, "#e6f0f2"], [1, "#6a7a8a"]].forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, W, H); reseed(3); for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(255,255,255,.75)"; const x = rnd() * W, y = H * (0.18 + rnd() * 0.25); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 22, y + (k % 2) * 6, 40, 14, 0, 0, 7); g.fill(); } } });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; X.skyDay = new THREE.Mesh(new THREE.SphereGeometry(131, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true, opacity: 0 })); X.skyDay.renderOrder = -6; scene.add(X.skyDay); }
  // ------------------------------------------------------------ SLINGSHOT (wooden Y fork, red rubber bands, leather pouch) + cosmic hand
  const SG = X.sling = new THREE.Group(); HW.spaceG.add(SG);
  { const wood = "#7a4626", dark = "#3e220e";
    const limb = (a, b, r0, r1, col) => { const d = b.clone().sub(a), L = d.length(); const m = rcyl(r1, r0, L, col, { seg: 16, t: 0.05 }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); SG.add(m); return m; };
    const crotch = FORK.clone().add(new THREE.Vector3(0, -3.6, 0)), base = FORK.clone().add(new THREE.Vector3(0, -12, 0));
    limb(base, crotch, 0.95, 0.85, wood); TIPS.forEach((tp) => limb(crotch, tp, 0.8, 0.55, wood));
    SG.add(at(sph(1.05, wood, { t: 0.05 }), crotch.x, crotch.y, crotch.z));
    for (let k = 0; k < 4; k++) { const r = tor(1.0, 0.12, dark, { seg: 20 }); r.position.copy(base).lerp(crotch, 0.2 + k * 0.14); r.rotation.x = Math.PI / 2; SG.add(r); } // grip wrap
    TIPS.forEach((tp) => { SG.add(at(sph(0.62, wood, { t: 0.04 }), tp.x, tp.y, tp.z)); const r = tor(0.6, 0.14, dark, { seg: 18 }); r.position.copy(tp).add(new THREE.Vector3(0, -0.5, 0)); r.rotation.x = Math.PI / 2; SG.add(r); });
    X.bands = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1, 10), new THREE.MeshStandardMaterial({ color: "#d8333a", roughness: 0.6 })); const ol = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: "#2a0a10", side: THREE.BackSide })); ol.scale.set(1.25, 1, 1.25); m.add(ol); SG.add(m); return m; });
    X.pouch = new THREE.Group(); { const p = mk(new THREE.CylinderGeometry(2.0, 2.0, 1.0, 20, 1, true, -1.1, 2.2), "#3e1e0c", { side: THREE.DoubleSide, t: 0.04, rough: 1 }); X.pouch.add(p); } SG.add(X.pouch);
    X.handPinch = handTex(false); X.handOpen = handTex(true);
    X.hand = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: X.handPinch, transparent: true, alphaTest: 0.05, fog: false, side: THREE.DoubleSide })); SG.add(X.hand);
    X.handGlow = glow(0x9a6aff, 12, 0.35); SG.add(X.handGlow); }
  // band helper: stretch a cylinder between two points
  X.setBand = (m, a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  // ------------------------------------------------------------ outer planets on the flight path: banded giant + ringed giant
  { X.jup = new THREE.Mesh(new THREE.SphereGeometry(7, 48, 32), new THREE.MeshStandardMaterial({ map: bandTex(["#e8d2b0", "#c89a6a", "#f2e2c8", "#b8784a", "#e8cca2", "#c8946a", "#f0dcc0", "#a86a42"]), roughness: 0.8 })); X.jup.position.copy(JUP); HW.spaceG.add(X.jup);
    X.sat = new THREE.Group(); const sb = new THREE.Mesh(new THREE.SphereGeometry(5.5, 48, 32), new THREE.MeshStandardMaterial({ map: bandTex(["#f2e2b8", "#e0c890", "#f6ead0", "#d8bc84", "#efdcb0"]), roughness: 0.8 })); X.sat.add(sb);
    const rg = new THREE.Mesh(new THREE.RingGeometry(7.5, 13, 64), new THREE.MeshStandardMaterial({ map: ctex(256, 16, (g, W, H) => { for (let x = 0; x < W; x++) { const v = 0.5 + 0.5 * Math.sin(x * 0.4) * Math.sin(x * 0.07); g.fillStyle = `rgba(${220 + v * 30},${200 + v * 30},${160 + v * 40},${x > 150 && x < 165 ? 0.1 : 0.55 + 0.4 * v})`; g.fillRect(x, 0, 1, H); } }), side: THREE.DoubleSide, transparent: true, roughness: 0.8 }));
    { const p = rg.geometry.attributes.position, uv = rg.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); uv.setXY(i, (r - 7.5) / 5.5, 0.5); } } rg.rotation.x = -Math.PI / 2 + 0.45; X.sat.add(rg); X.sat.position.copy(SAT); X.sat.rotation.z = 0.2; HW.spaceG.add(X.sat);
    X.outerLight = new THREE.DirectionalLight("#fff0d8", 0); X.outerLight.position.copy(S); X.outerLight.target.position.copy(SAT); scene.add(X.outerLight, X.outerLight.target); }
  // ------------------------------------------------------------ EQUATOR FARM (flat ground at FARM): crop rows, palms, barn, sign
  const F = X.farm = new THREE.Group(); F.position.copy(FARM); scene.add(F);
  { const gnd = mk(new THREE.BoxGeometry(260, 1, 260), "#9a7a4a", { out: false, map: ctex(256, 256, (g, W, H) => { g.fillStyle = "#8a6a3e"; g.fillRect(0, 0, W, H); for (let i = 0; i < 2500; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,230,180,.08)" : "rgba(40,20,10,.1)"; g.fillRect(rnd() * W, rnd() * H, 3, 3); } }, 40, 40) }); gnd.position.y = -0.5; F.add(gnd); X.farmGround = gnd;
    // crop rows: instanced wheat tufts (colour animated green-gold -> dead brown -> snow-dusted)
    const N = 2600, geo = new THREE.ConeGeometry(0.09, 1, 5); geo.translate(0, 0.5, 0); X.crops = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: "#c8b040", roughness: 0.9 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); X.cropBase = [];
    let n = 0; for (let r = 0; r < 26 && n < N; r++) for (let k = 0; k < 100 && n < N; k++) { const x = -22 + k * 0.45 + (rnd() - 0.5) * 0.2, z = -4 - r * 1.1 + (rnd() - 0.5) * 0.25; const h = 0.7 + rnd() * 0.35, lean = (rnd() - 0.5) * 0.3; X.cropBase.push([x, z, h, lean, rnd() * 6]); e.set(lean, 0, (rnd() - 0.5) * 0.3); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, h, 1)); X.crops.setMatrixAt(n++, m4); }
    X.crops.count = n; X.crops.castShadow = true; F.add(X.crops); X.cropN = n;
    // furrows between rows
    for (let r = 0; r < 26; r++) F.add(at(box(46, 0.06, 0.35, "#6a4a2a", { out: false }), 0.3, 0.03, -4.55 - r * 1.1));
    // palm trees
    X.palms = []; const palm = (x, z, h, lean) => { const P = new THREE.Group(); let y = 0; for (let k = 0; k < 7; k++) { const sgm = rcyl(0.2 - k * 0.012, 0.24 - k * 0.012, h / 7, k % 2 ? "#8a6a42" : "#9a7a4e", { seg: 10, t: 0.012 }); sgm.position.set(lean * y * y * 0.04, y + h / 14, 0); P.add(sgm); y += h / 7; }
      const top = new THREE.Vector3(lean * h * h * 0.04, h, 0); const fr = new THREE.Group(); fr.position.copy(top); for (let k = 0; k < 8; k++) { const lf = mk(new THREE.SphereGeometry(1, 12, 6).scale(1.9, 0.08, 0.42).translate(1.7, 0, 0), "#3f8a3a", { t: 0.02 }); lf.rotation.set(0, (k / 8) * Math.PI * 2, -0.35 - 0.15 * (k % 2)); fr.add(lf); } P.add(fr); P.userData.fr = fr; for (let k = 0; k < 3; k++) P.add(at(sph(0.2, "#6a4a22", { seg: 10 }), top.x + Math.cos(k * 2) * 0.3, h - 0.3, Math.sin(k * 2) * 0.3));
      P.position.set(x, 0, z); P.rotation.y = rnd() * 6; F.add(P); X.palms.push(P); return P; };
    for (const [x, z, h, l] of [[-26, -2, 7.5, 0.4], [-28, -12, 8.5, -0.3], [26, -3, 7, -0.4], [27, -16, 8, 0.3], [-12, 6, 6.5, 0.3], [14, 7, 7.2, -0.3], [-30, -26, 9, 0.2], [30, -30, 8.5, -0.2], [4, -34, 9, 0.2], [-14, -36, 8, -0.3]]) palm(x, z, h, l);
    // red barn + water tank
    { const B = grp(at(box(7, 4.2, 5, "#b8322a", { r: 0.06 }), 0, 2.1, 0), at(mk(new THREE.ConeGeometry(4.9, 2.2, 4), "#5a4a42"), 0, 5.3, 0, Math.PI / 4), at(box(2.4, 3, 0.2, "#f4ead8", { r: 0.03 }), 0, 1.5, 2.55)); B.children[1].scale.set(1, 1, 0.75); B.position.set(16, 0, -38); F.add(B); }
    // EQUATOR sign: wooden post + board, globe line painted on the ground
    { const sg = textTex("EQUATOR\n0°00'00\"", "#f4e3a8", "#2a1a10", 512, 256, { size: 70, round: 16, border: "#6a3e1e", bw: 14 });
      const P = grp(at(box(0.22, 3.2, 0.22, "#6a3e1e", { r: 0.03 }), -1.1, 1.6, 0), at(box(0.22, 3.2, 0.22, "#6a3e1e", { r: 0.03 }), 1.1, 1.6, 0), at(box(3.0, 1.5, 0.14, "#6a3e1e", { r: 0.04 }), 0, 2.6, 0), at(plane(2.8, 1.36, sg), 0, 2.6, 0.08));
      P.position.set(-4, 0, 3.2); P.rotation.y = 0.25; F.add(P); X.eqSign = P;
      F.add(at(box(80, 0.04, 0.18, "#f4f1ea", { out: false }), 0, 0.02, 4.6)); }
    // snow layer + frost on the farm (opacity animated)
    X.farmSnow = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: "#f4f8fc", transparent: true, opacity: 0, roughness: 0.9 })); X.farmSnow.rotation.x = -Math.PI / 2; X.farmSnow.position.y = 0.05; F.add(X.farmSnow);
    X.farmLight = new THREE.DirectionalLight("#dfe8ff", 0); X.farmLight.position.set(FARM.x + 20, 40, FARM.z + 30); X.farmLight.target.position.copy(FARM); X.farmLight.castShadow = true; { const c = X.farmLight.shadow.camera; c.left = -30; c.right = 30; c.top = 30; c.bottom = -30; c.far = 120; } X.farmLight.shadow.mapSize.set(1024, 1024); scene.add(X.farmLight, X.farmLight.target); }
  // ------------------------------------------------------------ BUNKER (room 12 x 3.6 x 9 around BUNK, floor at BUNK.y)
  const B = X.bunker = new THREE.Group(); B.position.copy(BUNK); scene.add(B);
  { const con = ctex(256, 256, (g, W, H) => { g.fillStyle = "#7a7670"; g.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.08)"; g.fillRect(rnd() * W, rnd() * H, 3, 3); } g.strokeStyle = "rgba(30,30,40,.25)"; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4); }, 3, 1);
    const wall = (w, h, d, x, y, z, col = "#8a867e") => { const m = mk(new THREE.BoxGeometry(w, h, d), col, { out: false, map: con }); m.position.set(x, y, z); B.add(m); return m; };
    wall(13, 0.3, 10, 0, -0.15, 0, "#6a6660"); wall(13, 0.3, 10, 0, 3.75, 0, "#5a5650"); wall(13, 4, 0.4, 0, 1.8, -4.8); wall(13, 4, 0.4, 0, 1.8, 4.8); wall(0.4, 4, 10, -6.3, 1.8, 0); wall(0.4, 4, 10, 6.3, 1.8, 0);
    // ceiling pipes + string lights
    for (const [z, c] of [[-3.6, "#5a7a8a"], [-3.2, "#8a5a3a"], [3.4, "#6a6a72"]]) B.add(at(rcyl(0.12, 0.12, 12.4, c, { seg: 12 }), 0, 3.35, z, 0, 0, Math.PI / 2));
    X.bulbs = []; for (let k = 0; k < 9; k++) { const b = sph(0.08, "#ffe0a0", { out: false, emissive: "#ffc060", ei: 1.6 }); b.position.set(-5 + k * 1.25, 3.1 - 0.12 * Math.sin((k / 8) * Math.PI), -0.5 + 0.6 * Math.sin(k)); B.add(b); X.bulbs.push(b); }
    // GEOTHERMAL heater: a fat pipe out of the floor, glowing grill, valve wheel, label
    { const G = grp(at(rcyl(0.7, 0.8, 2.4, "#6a5a4a", { seg: 20, metal: 0.4 }), 0, 1.2, 0), at(rcyl(0.82, 0.82, 0.16, "#3a3230", { seg: 20 }), 0, 0.6, 0), at(rcyl(0.82, 0.82, 0.16, "#3a3230", { seg: 20 }), 0, 1.9, 0), at(rcyl(0.3, 0.3, 1.5, "#6a5a4a", { seg: 14 }), 0, 3.0, 0));
      for (let k = 0; k < 5; k++) G.add(at(box(1.0, 0.07, 0.1, "#ff7a2a", { out: false, emissive: "#ff5a1a", ei: 2.4 }), 0, 0.9 + k * 0.2, 0.72));
      G.add(at(tor(0.32, 0.05, "#c8322c", { seg: 18 }), 0.75, 1.5, 0.3, Math.PI / 2)); G.add(at(plane(1.3, 0.34, textTex("GEOTHERMAL", "#f2c21c", "#1a1410", 512, 128, { size: 60 })), 0, 2.2, 0.83));
      G.position.set(-0.4, 0, -1.6); B.add(G); X.geo = G; X.geoGlow = glow(0xff7a2a, 3.2, 0.6); X.geoGlow.position.set(BUNK.x - 0.4, BUNK.y + 1.3, BUNK.z - 0.8); scene.add(X.geoGlow); }
    // small NUCLEAR battery (radioisotope generator): finned cylinder with the trefoil sign + cyan glow
    { const tre = ctex(256, 256, (g, W, H) => { g.fillStyle = "#f2c21c"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = "#1a1410"; for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * (2 * Math.PI / 3); g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 104, a - 0.52, a + 0.52); g.closePath(); g.fill(); } g.fillStyle = "#f2c21c"; g.beginPath(); g.arc(128, 128, 26, 0, 7); g.fill(); g.fillStyle = "#1a1410"; g.beginPath(); g.arc(128, 128, 18, 0, 7); g.fill(); });
      const R = grp(at(rcyl(0.55, 0.55, 1.5, "#d8dce0", { seg: 24, metal: 0.4 }), 0, 0.75, 0)); for (let k = 0; k < 8; k++) R.add(at(box(0.05, 1.3, 0.3, "#a8acb4", { out: false }), Math.cos(k * 0.785) * 0.6, 0.75, Math.sin(k * 0.785) * 0.6, -k * 0.785));
      R.add(at(plane(0.7, 0.7, tre), 0, 0.85, 0.62)); R.add(at(sph(0.16, "#6af0ff", { out: false, emissive: "#3ad8ff", ei: 2 }), 0, 1.6, 0)); R.position.set(3.6, 0, -3.0); B.add(R); X.rtg = R; X.rtgGlow = glow(0x5ae8ff, 2.2, 0.5); X.rtgGlow.position.set(BUNK.x + 3.6, BUNK.y + 1.65, BUNK.z - 3.0); scene.add(X.rtgGlow); }
    // cots, crates of cans, a ladder up to a hatch
    for (const [x, z] of [[-4.6, 2.6], [-4.6, 0.4]]) B.add(grp(at(box(2.0, 0.12, 0.8, "#5a6a4a", { r: 0.03 }), x, 0.5, z), ...[[-0.9, -0.35], [0.9, -0.35], [-0.9, 0.35], [0.9, 0.35]].map(([a, b]) => at(box(0.05, 0.5, 0.05, "#3a3a3a", { out: false }), x + a, 0.25, z + b)), at(box(0.5, 0.14, 0.6, "#e8e2d4", { r: 0.05 }), x - 0.7, 0.62, z)));
    for (let k = 0; k < 6; k++) B.add(at(box(0.8, 0.5, 0.6, k % 2 ? "#8a6a42" : "#7a5a3a", { r: 0.03 }), 5.2, 0.25 + Math.floor(k / 2) * 0.52, 1.8 + (k % 2) * 0.85));
    for (let k = 0; k < 8; k++) B.add(at(rcyl(0.09, 0.09, 0.2, k % 3 ? "#c8322c" : "#e8e2d4", { seg: 10 }), 4.95 + (k % 4) * 0.22, 1.67, 2.1 + Math.floor(k / 4) * 0.4));
    { const L = new THREE.Group(); for (const s of [-1, 1]) L.add(at(box(0.06, 3.6, 0.06, "#9a9aa2", { out: false }), s * 0.3, 1.8, 0)); for (let k = 0; k < 9; k++) L.add(at(box(0.6, 0.04, 0.05, "#9a9aa2", { out: false }), 0, 0.3 + k * 0.38, 0)); L.position.set(-5.6, 0, -4.4); B.add(L); B.add(at(rcyl(0.55, 0.55, 0.12, "#4a4a52", { seg: 20 }), -5.6, 3.62, -4.2)); }
    X.bunkLight = new THREE.PointLight("#ff9a4a", 30, 14, 1.6); X.bunkLight.position.set(BUNK.x - 0.4, BUNK.y + 1.6, BUNK.z - 0.6); scene.add(X.bunkLight);
    X.bunkLight2 = new THREE.PointLight("#ffd8a0", 10, 16, 1.6); X.bunkLight2.position.set(BUNK.x, BUNK.y + 3.0, BUNK.z + 1.5); scene.add(X.bunkLight2);
    X.bunkLight3 = new THREE.PointLight("#5ae8ff", 6, 6, 1.8); X.bunkLight3.position.set(BUNK.x + 3.6, BUNK.y + 1.7, BUNK.z - 2.4); scene.add(X.bunkLight3); }
  // ------------------------------------------------------------ millions of years later: bioluminescent fungus + moss in the old bunker
  { const G = X.fungus = new THREE.Group(); B.add(G); G.visible = false; X.fungusGlows = [];
    const shroom = (x, y, z, h, r, col) => { const m = grp(at(rcyl(r * 0.25, r * 0.3, h, "#d8e8e0", { seg: 10, t: 0.008 }), 0, h / 2, 0), at(mk(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), col, { emissive: col, ei: 1.4, t: 0.01 }), 0, h, 0)); m.position.set(x, y, z); G.add(m); };
    const cols = ["#3ae8c8", "#6aff8a", "#4ac8ff"];
    for (const [cx, cz, n] of [[-5.6, -3.8, 9], [5.6, -3.9, 8], [-5.7, 3.6, 7], [2.2, 4.3, 6], [-2.6, -4.3, 7], [5.5, 0.4, 5]]) { for (let k = 0; k < n; k++) shroom(cx + (rnd() - 0.5) * 1.4, 0, cz + (rnd() - 0.5) * 0.9, 0.12 + rnd() * 0.32, 0.08 + rnd() * 0.16, cols[k % 3]); const gl = glow(0x5affd0, 2.6, 0.45); gl.position.set(BUNK.x + cx, BUNK.y + 0.4, BUNK.z + cz); scene.add(gl); X.fungusGlows.push(gl); }
    for (let k = 0; k < 26; k++) { const m = mk(new THREE.SphereGeometry(0.25 + rnd() * 0.45, 10, 6), rnd() > 0.5 ? "#2a6a3a" : "#3a8a4a", { out: false, emissive: "#1a6a3a", ei: 0.25 }); m.scale.set(1, 0.35 + rnd() * 0.3, 0.25); const side = k % 3; if (side === 0) m.position.set(-6 + rnd() * 12, 0.3 + rnd() * 3.2, -4.55); else if (side === 1) m.position.set(-6.05, 0.3 + rnd() * 3, -4 + rnd() * 8); else m.position.set(6.05, 0.3 + rnd() * 3, -4 + rnd() * 8); if (side) m.scale.set(0.25, 0.35 + rnd() * 0.3, 1); G.add(m); }
    X.fungusLight = new THREE.PointLight("#4affc8", 0, 12, 1.6); X.fungusLight.position.set(BUNK.x - 3, BUNK.y + 1.2, BUNK.z + 2); scene.add(X.fungusLight);
    X.fungusLight2 = new THREE.PointLight("#4ac8ff", 0, 10, 1.6); X.fungusLight2.position.set(BUNK.x + 4.5, BUNK.y + 1.0, BUNK.z - 2.5); scene.add(X.fungusLight2); }
  // ------------------------------------------------------------ the ice sheet that buries Lisbon (top y = level, animated)
  { const m = new THREE.Mesh(new THREE.BoxGeometry(600, 200, 600), [new THREE.MeshStandardMaterial({ color: "#bcdcec", roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: "#bcdcec", roughness: 0.4 }), new THREE.MeshStandardMaterial({ map: iceTop(), color: "#ffffff", roughness: 0.35 }), new THREE.MeshStandardMaterial({ color: "#9fc8e0" }), new THREE.MeshStandardMaterial({ color: "#bcdcec", roughness: 0.4 }), new THREE.MeshStandardMaterial({ color: "#bcdcec", roughness: 0.4 })]);
    m.position.set(0, -500, -100); m.receiveShadow = true; scene.add(m); X.iceSheet = m; X.iceSheet.visible = false;
    // pressure ridges on the sheet surface (rise with it)
    X.ridges = new THREE.Group(); for (let i = 0; i < 60; i++) { const r = mk(new THREE.BoxGeometry(2 + rnd() * 6, 0.6 + rnd() * 1.4, 1 + rnd() * 2), rnd() > 0.5 ? "#e8f4fa" : "#d4e8f4", { t: 0.02, rough: 0.3 }); const a = rnd() * 6.28, d = 25 + rnd() * 160; r.position.set(Math.cos(a) * d, 0, -100 + Math.sin(a) * d); r.rotation.set((rnd() - 0.5) * 0.4, rnd() * 3, (rnd() - 0.5) * 0.4); X.ridges.add(r); } X.ridges.visible = false; scene.add(X.ridges); }
  return X;
}
