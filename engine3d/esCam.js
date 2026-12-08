// EARTH SPLIT camera: Catmull-Rom keys [t, pos, look, fov, roll, "e"?]; CUTS = flash cuts (no blending across them).
// Tokens: SP(x,y,z) = space around S0 (halves split along Y, camera on +z = sunlit side); FA = farm; RD = road; OT = other half.
// { a: "VAN" } = look at the science van; { a: "JUNE" } = follow June's jump.
import { S0, FARM, ROAD, OTHER } from "./esWorld.js";
import { T, T_END, vanX, JUNE } from "./esAnim.js";
const off = (o) => (x, y, z) => [o.x + x, o.y + y, o.z + z];
const SP = off(S0), FA = off(FARM), RD = off(ROAD), OT = off(OTHER);
function res(s, t) {
  if (Array.isArray(s)) return s;
  if (s.a === "VAN") return RD(vanX(t) + 0.8, 1.0, 1.6);
  if (s.a === "JUNE") { const j = JUNE(t); const x = j ? Math.max(1.4, Math.min(4.6, j.p[0])) : 3.0; return FA(x, 1.55 + (j ? 0.35 * j.p[1] : 0), 1.55); }
}
const K = [
  // L0 "The Earth split into two perfect halves," — whole Earth; a glowing line, the halves slide apart
  [0.0, SP(0, 3, 62), SP(0, 0, 0), 42, 0],
  [T.farm1 - 0.03, SP(1.5, 2, 55), SP(0, 0, 0), 42, 0, "e"],
  // L1 "and a farmer in Kansas watched the other half rise into the sky." — behind Walt, tilt up with the rising half
  [T.farm1, FA(0.9, 1.1, 3.9), FA(-0.15, 1.5, 0), 48, 0],
  [T.rise0, FA(0.85, 1.0, 3.7), FA(-0.2, 1.9, -2), 48, 0],
  [T.space2 - 0.03, FA(0.8, 0.8, 3.5), FA(-0.6, 4.4, -12), 54, 0, "e"],
  // L2-L3 "You see, the cut went straight through the core, and something held the two halves apart." — inside the gap, over A's cut face
  [T.space2, SP(0, 1.4, 17), SP(0, -3.3, 0), 50, 0],
  [WSx(29), SP(2.2, 1.0, 14.5), SP(0, -3.6, 0), 52, 0],
  [T.m1 - 0.03, SP(3.4, 0.6, 13), SP(0, -3.8, 0), 54, 0.01, "e"],
  // L4-L5 MINUTE 1 "The edge of the world became a waterfall. Oceans poured off the cliff into space, and froze into glittering rings."
  [T.m1, SP(-5, -1.5, 21), SP(0, -4.2, 8.5), 46, 0],
  [T.pour0 + 1.8, SP(-6, -2.5, 22.5), SP(0, -4.6, 9), 48, 0],
  [T.freeze0 - 0.4, SP(-4, 2, 36), SP(0, -3.5, 0), 50, 0],
  [T.h1 - 0.03, SP(0, 12, 62), SP(0, -1, 0), 50, 0, "e"],
  // L6-L7 HOUR 1 "The flat side glowed orange. A sea of melted iron, as hot as the surface of the sun, ..." — above the gap, push to the lava face
  [T.h1, SP(0, 17, 36), SP(0, -4, 0), 50, 0],
  [WSx(65), SP(0, 11, 26), SP(0, -4, 0), 50, 0],
  [T.farmN - 0.03, SP(0.5, 4.6, 15), SP(0, -4.3, 0), 54, 0, "e"],
  // "... lit up the night." — Kansas at night, lit orange
  [T.farmN, FA(0.9, 1.05, 3.5), FA(-0.4, 2.5, -8), 50, 0],
  [T.road - 0.03, FA(0.85, 0.95, 3.1), FA(-0.4, 2.9, -8), 48, 0, "e"],
  // L8-L9 "Everyone fled inland, away from the edge. Scientists drove straight toward it." — the highway; follow the van
  [T.road, RD(-3, 2.6, 13), RD(2, 0.7, 0), 54, 0],
  [T.van0 - 0.1, RD(-1, 2.3, 12.5), RD(3, 0.7, 0), 54, 0],
  [T.van0 + 0.5, RD(1.5, 1.9, 10.5), { a: "VAN" }, 52, 0],
  [T.grav - 0.03, RD(-2.5, 1.8, 9.5), { a: "VAN" }, 52, 0],
  // L10-L13 "Because they knew ... Gravity hates corners. It pulls every rock toward the middle, like hands squeezing clay into a ball."
  [T.grav, SP(0, 1, 52), SP(0, -1, 0), 46, 0],
  [T.corners, SP(7, 2, 40), SP(0, -4, 0), 46, 0],
  [T.pull1 - 0.03, SP(-5, 1, 44), SP(0, -3, 0), 46, 0, "e"],
  // L14-L15 DAY 30 "Mountains slumped. The cliffs sank. The two halves slowly rounded off." — slow orbit
  [T.d30, SP(-12, 6, 50), SP(0, 0, 0), 48, 0],
  [T.y1 - 0.03, SP(11, 8, 54), SP(0, 0, 0), 50, 0, "e"],
  // L16 YEAR 1 "Now two smaller worlds circle each other." — wide
  [T.y1, SP(0, 15, 74), SP(0, 0, 0), 48, 0],
  [T.jump - 0.03, SP(2, 10, 66), SP(0, 0, 0), 48, 0, "e"],
  // L17 "Gravity is weaker, so you can jump a quarter higher." — side-on: June leaps the hay bale
  [T.jump, FA(2.6, 1.7, 10.0), FA(2.0, 1.75, 1.5), 48, 0],
  [T.hop0 - 0.2, FA(3.0, 1.75, 9.6), { a: "JUNE" }, 48, 0],
  [T.night - 0.03, FA(3.6, 1.7, 9.2), { a: "JUNE" }, 48, 0],
  // L18 "And that farmer in Kansas?" — wide: farm at night under the ringed world
  [T.night, FA(5.0, 1.7, 8.0), FA(-1, 3.4, -8), 52, 0],
  [T.close - 0.15, FA(4.0, 1.4, 6.6), FA(-0.8, 3.4, -8), 52, 0, "e"],
  // L19-L20 "Every night, he looks up at the other half of his planet. Somewhere up there, ..." — behind Walt, looking up with him
  [T.close, FA(0.8, 0.95, 3.0), FA(-0.4, 3.0, -8), 48, 0],
  [T.other - 0.03, FA(0.65, 0.85, 2.5), FA(-0.35, 3.4, -8), 44, 0, "e"],
  // "... someone is looking back." — the other half: Kemi on her beach waves up at our world
  [T.other, OT(0.75, 0.95, 3.6), OT(-0.3, 2.9, -8), 48, 0],
  [T_END, OT(0.6, 0.85, 3.0), OT(-0.3, 3.4, -8), 44, 0],
];
function WSx(i) { return WSref[i]; }
import { WS as WSref } from "./esAnim.js";
export const CUTS = [T.farm1, T.space2, T.m1, T.h1, T.farmN, T.road, T.grav, T.d30, T.y1, T.jump, T.night, T.other];
const KK = [K[0], ...K, K[K.length - 1]];
const cr = (a, b, c, d, u) => [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * u * u * u));
const cs = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
export function camAt(t) {
  let i = 1; while (i < KK.length - 2 && t >= KK[i + 1][0]) i++; const k1 = KK[i], k2 = KK[i + 1];
  let k0 = KK[i - 1], k3 = KK[Math.min(KK.length - 1, i + 2)]; if (CUTS.includes(k1[0])) k0 = k1; if (CUTS.includes(k2[0])) k3 = k2; else if (CUTS.includes(k3[0])) k3 = k2;
  const u = Math.max(0, Math.min(1, (t - k1[0]) / Math.max(1e-6, k2[0] - k1[0])));
  const P = (k) => res(k[1], t), L = (k) => res(k[2], t);
  if (CUTS.includes(k2[0]) && k2[0] - k1[0] < 0.1) return { pos: P(k1), look: L(k1), fov: k1[3], roll: k1[4] }; // hold up to a flash cut, never blend across it
  if (k1[5] === "e") { const e = u * u * (3 - 2 * u), A = P(k1), B = P(k2), la = L(k1), lb = L(k2);
    return { pos: A.map((v, j) => v + (B[j] - v) * e), look: la.map((v, j) => v + (lb[j] - v) * e), fov: k1[3] + (k2[3] - k1[3]) * e, roll: k1[4] + (k2[4] - k1[4]) * e }; }
  return { pos: cr(P(k0), P(k1), P(k2), P(k3), u), look: cr(L(k0), L(k1), L(k2), L(k3), u), fov: Math.max(20, cs(k0[3], k1[3], k2[3], k3[3], u)), roll: cs(k0[4], k1[4], k2[4], k3[4], u) };
}
export const SUBJ = [[T.farm1 + 0.2, T.space2, "W"], [T.farmN + 0.1, T.road, "W"], [T.jump + 0.3, T.night, "J"], [T.close, T.other, "W"], [T.other + 0.2, T_END, "K"]];
