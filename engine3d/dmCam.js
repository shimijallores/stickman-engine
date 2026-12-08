// DOOMSDAY camera: Catmull-Rom keys [t, pos, look, fov, roll, "e"?]; "e" = eased segment. Flash cuts hide the jumps between places.
// Tokens: EO(a,l,u) = Earth centre + a*OUT + l*LAT + u*UP (follows the flying Earth); SL(a,l,u) = same frame around the static rest spot E0;
//         CC(k) = coin camera; F(x,y,z) = farm-relative; B(x,y,z) = bunker-relative.
import { earthPos, coinCam, WS, WE, T, T_END } from "./dmAnim.js";
import { E0, OUT, LAT, FARM, BUNK } from "./dmExtra.js";
import { VENT } from "./ejWorld.js";
const EO = (a, l, u) => ({ a: "EO", v: [a, l, u] }), SL = (a, l, u) => [E0.x + OUT.x * a + LAT.x * l, E0.y + u, E0.z + OUT.z * a + LAT.z * l];
const CC = (k = 1, part = "pos") => ({ a: "CC", k, part });
const F = (x, y, z) => [FARM.x + x, FARM.y + y, FARM.z + z], B = (x, y, z) => [BUNK.x + x, BUNK.y + y, BUNK.z + z];
function res(spec, t) {
  if (Array.isArray(spec)) return spec;
  if (spec.a === "EO") { const e = earthPos(t), [a, l, u] = spec.v; return [e.x + OUT.x * a + LAT.x * l, e.y + u, e.z + OUT.z * a + LAT.z * l]; }
  if (spec.a === "CC") { const c = coinCam(t); if (spec.part === "look") { const p = c.pos.clone().add(c.look.clone().sub(c.pos).normalize().multiplyScalar(14)); return [p.x - 0.75, p.y - 0.35, p.z]; } const dir = c.pos.clone().sub(c.look).normalize(); const p = c.pos.clone().add(dir.multiplyScalar((spec.k - 1) * 3.4)); return [p.x, p.y + (spec.k - 1) * 0.25, p.z]; }
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const V = [VENT[0], VENT[1], VENT[2]];
const K = [
  // L0 "What if Earth got kicked out of the solar system?" — close on Earth loaded in the giant slingshot's pouch; pull back behind it (through the Y);
  //    release on "kicked": chase the launched Earth
  [0.0, SL(-13.5, 6.4, 4.0), SL(-1, 0, 0.4), 52, 0],
  [WS[2], SL(-16, 6.2, 4.2), SL(-2, 0, 0.6), 48, 0],
  [WS[4] - 0.15, SL(-16.5, 4.6, 3.2), SL(4, 0, 1.2), 50, 0, "e"],
  [T.release + 0.35, SL(-15.5, 0.8, 2.6), SL(10, 0, 1.0), 54, 0, "e"],
  [WS[6], EO(-9, 0.6, 2.4), EO(10, 0, 0), 54, 0],
  // L1 "Day one. A passing star yanks us off our orbit." — chase past the banded giant, then the ringed giant; look back at the shrinking sun
  [WS[10], EO(-8, 4.2, 2.4), EO(12, -1, 0), 56, 0],
  [WS[12], EO(-7, 1.5, 3.0), EO(12, -3, 0), 56, 0.01],
  [WS[14], EO(-6.5, -3.5, 2.0), EO(12, 3, 0.5), 54, -0.01],
  [WS[16], EO(5.5, -5.5, 1.8), EO(-25, -1, 0), 50, 0],
  [WE[19] - 0.6, EO(4.5, -4.5, 1.5), EO(-25, -1, 0), 48, 0, "e"],
  // dive: push into Earth, flash, land on the sunny terrace
  [T.dive, EO(3.0, 2.0, 0.6), EO(0, 0, 0), 44, 0, "e"],
  [T.dive + 0.3, EO(1.9, 0.4, 0.1), EO(0, 0, 0), 44, 0, "e"],
  [T.dive + 0.48, [1.7, 2.2, 3.0], [-0.55, 1.0, -3.0], 50, 0, "e"],
  // L2 "Nobody feels a thing." — sunny day: Otto polishing a glass at the rail, Maya dancing with her headphones
  [WS[21], [1.6, 1.65, 2.6], [-0.3, 1.0, -3.0], 50, 0],
  [WE[23], [1.4, 1.6, 2.1], [-0.3, 1.05, -3.0], 48, 0],
  // L3 "Month one. The sun is shrinking. Summer never comes." — over Otto's shoulder at the sun (it shrinks); then Maya shivering
  [WS[25], [1.0, 1.45, -0.2], [0.7, 1.95, -14], 46, 0],
  [WE[29], [0.95, 1.45, -0.4], [0.7, 1.95, -14], 42, 0],
  [WS[31], [-0.8, 1.35, 0.6], [-1.9, 1.05, -2.6], 44, 0, "e"],
  [WE[32], [-0.95, 1.3, 0.3], [-1.9, 1.05, -2.6], 42, 0, "e"],
  // L4 "Month three. The sun is the size of a coin." — coin beside the sun, same size
  [WS[35], CC(1.45), CC(1, "look"), 32, 0],
  [WS[39], CC(1.0), CC(1, "look"), 26, 0],
  [WE[42] - 0.05, CC(0.98), CC(1, "look"), 25, 0, "e"],
  // L5 "Crops die. Snow falls on the equator." — flash to the farm: Nia over the dying wheat; crane back to the EQUATOR sign + palms in snow
  [T.farm + 0.02, F(1.9, 0.95, -2.4), F(-1.2, 0.55, -5.6), 44, 0, "e"],
  [WS[45] - 0.2, F(1.5, 1.0, -2.9), F(-1.2, 0.5, -5.6), 42, 0],
  [WS[46], F(-0.6, 2.2, 9.0), F(-3.0, 1.9, 0.5), 50, 0],
  [T.y1 - 0.1, F(-1.0, 2.5, 10.8), F(-3.0, 2.0, 0.5), 52, 0, "e"],
  // L6 "Year one. The sun is just another star." — flash to the terrace at night: Otto + Maya shivering, the sun now a star
  [T.y1 + 0.02, [0.3, 1.35, 2.7], [0.2, 1.9, -14], 48, 0, "e"],
  [WE[57], [0.3, 1.4, 2.2], [0.2, 2.0, -14], 46, 0],
  // L7 "The surface hits minus seventy." — the pharmacy thermometer counts down
  [WS[59], [3.25, 2.4, -0.25], [3.3, 2.65, -3.55], 42, 0],
  [WS[61], [3.28, 2.45, -0.6], [3.3, 2.5, -3.55], 36, 0, "e"],
  [WE[62] + 0.2, [3.3, 2.46, -0.75], [3.3, 2.47, -3.55], 31, 0, "e"],
  // L8 "The oceans freeze from the top down," — rise over the parapet and fly out over the roofs to the freezing sea
  [WS[63] + 0.1, [1.4, 3.7, -1.4], [1.0, -2.0, -30], 52, 0],
  [WS[65] + 0.1, [2.6, 9.5, -6.8], [1.0, -12, -60], 54, -0.01],
  [WS[68], [1.5, 16, -24], [0, -28, -110], 56, -0.015],
  [WE[69] + 0.3, [0.4, 2, -104], [0, -30, -160], 54, -0.01],
  // L9 "and that ice becomes a lid, trapping heat from Earth's core." — down through the fishing hole; under the lid, heat rising to it
  [WS[71], [0, -24.5, -151], [0, -30.5, -160], 50, 0],
  [WS[73] - 0.15, [0.1, -27.2, -158.6], [0, -40, -161], 54, 0, "e"],
  [WS[74] + 0.1, [0.1, -32.5, -160.0], [0, -36, -165], 58, 0],
  [WS[76], [-3.5, -37.5, -152], [0.5, -33, -162], 58, 0],
  [WS[78], [-9, -43, -141], [1.5, -41, -168], 58, 0],
  [WE[80] + 0.05, [-8.5, -45, -142], [2, -43, -168], 56, 0, "e"],
  // L10 "The survivors move underground, huddled around geothermal and nuclear power." — the bunker; push to the reactor on "nuclear"
  [T.bunk + 0.02, B(2.0, 1.75, 3.9), B(-0.9, 1.0, -1.0), 52, 0, "e"],
  [WS[86], B(1.6, 1.65, 3.5), B(-0.8, 1.0, -1.1), 50, 0],
  [WS[89] - 0.1, B(2.3, 1.45, 0.9), B(3.5, 0.95, -3.0), 46, 0],
  [T.k10 - 0.1, B(2.5, 1.4, 0.5), B(3.5, 0.95, -3.0), 44, 0, "e"],
  // L11 "Ten thousand years. The ice is a kilometer thick." — flash to the night terrace: the ice rises out of the valley and buries Lisbon; crane up to a white plain
  [T.k10 + 0.02, [2.5, 2.1, 2.4], [-1, -5, -26], 52, 0, "e"],
  [WS[93], [2.4, 3.6, 2.2], [-1, -6, -30], 54, 0],
  [WS[95], [1.4, 10.5, 3.4], [0, -2, -40], 56, 0],
  [WS[98], [0.5, 17, 9], [0, 4, -60], 56, 0],
  [WE[99] + 0.2, [0.0, 24, 12], [0, 8, -80], 56, 0, "e"],
  // L12 "Eventually, the air itself freezes and falls as snow." — low glide over the plain under a black, starry sky; air-snow falls
  [WS[101], [0, 15, -30], [0, 13.5, -120], 56, 0],
  [WS[104], [0, 14, -70], [0, 14.5, -160], 52, 0],
  [WE[108], [0, 15.5, -118], [0, 11, -160], 50, 0],
  // L13 "But deep under the ice, around volcanic vents," — tip down and plunge straight through the ice to the vents
  [WS[110], [0, 15, -150], [0, -30, -160.5], 54, 0, "e"],
  [WS[111] + 0.15, [0.05, 11.8, -159], [0, -40, -160.5], 56, 0, "e"],
  [WS[113], [0.1, -34, -160], [0, -42, -165], 58, 0],
  [WS[115], [5, -50, -155], add(V, [0, 5, 0]), 52, 0],
  [WE[116], [6.4, -55.6, -161.2], add(V, [0, 5.6, 0]), 46, 0],
  // L14 "tube worms and bacteria keep living. Life thrives in the dark." — macro on the worm garden; pull up and back over the glowing vent field
  [WS[117] + 0.1, [1.0, -60.2, -164.2], add(V, [-0.6, 0.6, 0.6]), 44, 0],
  [WE[122], [-0.6, -60.4, -164.4], add(V, [-0.9, 0.5, 0.4]), 42, 0],
  [WS[124], [4.0, -58.6, -161.0], add(V, [0.2, 1.0, 0.0]), 48, 0],
  [WE[127] + 0.1, [8.5, -53.5, -150.5], add(V, [0, 2.4, 0]), 56, 0, "e"],
  // L15 "And the survivors? Who knows." — flash to the old bunker, millions of years on: empty cots, glowing fungus, the heater still burning
  [T.zeb0 + 0.02, B(2.6, 1.9, 3.9), B(-1.4, 0.9, -0.6), 54, 0, "e"],
  [WE[132], B(2.2, 1.75, 3.6), B(-1.4, 0.9, -0.2), 52, 0],
  // L16 "In a few million years, they might not look human at all." — someone steps into the heater light: a green alien in Maya's headphones; waves
  [WS[135], B(1.6, 1.55, 3.4), B(-2.0, 1.25, 1.0), 52, 0],
  [WS[139], B(0.9, 1.4, 3.4), B(-1.0, 1.25, 0.9), 50, 0],
  [WS[142], B(0.7, 1.35, 3.2), B(-1.0, 1.25, 0.9), 48, 0],
  [T_END, B(0.5, 1.3, 3.0), B(-1.0, 1.25, 0.9), 46, 0],
];
const KK = [K[0], ...K, K[K.length - 1]];
const cr = (a, b, c, d, u) => [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * u * u * u));
const cs = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
// hard cuts (flash): Catmull must not blend across these times
const CUTS = [T.dive + 0.48, T.farm + 0.02, T.y1 + 0.02, T.bunk + 0.02, T.k10 + 0.02, T.zeb0 + 0.02];
export function camAt(t) {
  let i = 1; while (i < KK.length - 2 && t >= KK[i + 1][0]) i++; const k1 = KK[i], k2 = KK[i + 1];
  let k0 = KK[i - 1], k3 = KK[Math.min(KK.length - 1, i + 2)]; if (CUTS.includes(k1[0])) k0 = k1; if (CUTS.includes(k2[0]) || CUTS.includes(k3[0])) k3 = k2; if (CUTS.includes(k1[0]) || CUTS.includes(KK[i - 1][0]) && false) k0 = k1;
  const u = Math.max(0, Math.min(1, (t - k1[0]) / Math.max(1e-6, k2[0] - k1[0])));
  if (k1[5] === "e") { const e = u * u * (3 - 2 * u), A2 = res(k1[1], t), B2 = res(k2[1], t), la = res(k1[2], t), lb = res(k2[2], t);
    return { pos: A2.map((v, j) => v + (B2[j] - v) * e), look: la.map((v, j) => v + (lb[j] - v) * e), fov: k1[3] + (k2[3] - k1[3]) * e, roll: k1[4] + (k2[4] - k1[4]) * e }; }
  const pos = cr(res(k0[1], t), res(k1[1], t), res(k2[1], t), res(k3[1], t), u), look = cr(res(k0[2], t), res(k1[2], t), res(k2[2], t), res(k3[2], t), u);
  return { pos, look, fov: Math.max(20, cs(k0[3], k1[3], k2[3], k3[3], u)), roll: cs(k0[4], k1[4], k2[4], k3[4], u) };
}
export const SUBJ = [[WS[21], WE[23], "O"], [WS[25] + 0.3, WE[29], "O"], [WS[31] + 0.3, WE[32], "M"], [WS[36], WE[42], "O"], [T.farm + 0.3, WS[45] - 0.2, "N"], [T.y1 + 0.3, WE[57], "O"], [T.bunk + 0.3, WS[86], "N"], [WS[137], T_END, "Z"]];
