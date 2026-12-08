// EARTH SPLIT choreography + world state, keyed to VO word times (esvo/timing.js).
//  L0 0 The 1 Earth 2 split 3 into 4 two 5 perfect 6 halves | L1 7 and 8 a 9 farmer 10 in 11 Kansas 12 watched 13 the 14 other 15 half 16 rise 17 into 18 the 19 sky
//  L2 20 You 21 see 22 the 23 cut 24 went 25 straight 26 through 27 the 28 core | L3 29 and 30 something 31 held 32 the 33 two 34 halves 35 apart
//  L4 36 Minute 37 one 38 The 39 edge 40 of 41 the 42 world 43 became 44 a 45 waterfall | L5 46 Oceans 47 poured 48 off 49 the 50 cliff 51 into 52 space 53 and 54 froze 55 into 56 glittering 57 rings
//  L6 58 Hour 59 one 60 The 61 flat 62 side 63 glowed 64 orange | L7 65 A 66 sea 67 of 68 melted 69 iron 70 as 71 hot ... 77 sun 78 lit 79 up 80 the 81 night
//  L8 82 Everyone 83 fled 84 inland 85 away 86 from 87 the 88 edge | L9 89 Scientists 90 drove 91 straight 92 toward 93 it
//  L10 94 Because .. 100 next | L11 101 Gravity 102 hates 103 corners | L12 104 It 105 pulls 106 every 107 rock 108 toward 109 the 110 middle | L13 111 like 112 hands 113 squeezing 114 clay 115 into 116 a 117 ball
//  L14 118 Day 119 thirty 120 Mountains 121 slumped 122 The 123 cliffs 124 sank | L15 125 The 126 two 127 halves 128 slowly 129 rounded 130 off
//  L16 131 Year 132 one 133 Now 134 two 135 smaller 136 worlds 137 circle 138 each 139 other | L17 140 Gravity .. 146 jump 147 a 148 quarter 149 higher
//  L18 150 And 151 that 152 farmer 153 in 154 Kansas | L19 155 Every 156 night .. 166 planet | L20 167 Somewhere 168 up 169 there 170 someone 171 is 172 looking 173 back
import { sm, lerp, clamp, idlePose, restFeet, gaitPose, GAITS } from "./rig/motion.js";
import { WS, WE, LS, LE } from "./esvo/timing.js";
export { WS, WE, LS, LE };
export const FPS = 30, T_END = +(LE[20] + 2.2).toFixed(2), NF = Math.round(T_END * FPS);
export const T = {
  cut0: 0.35, cut1: WS[2] + 0.2, sep0: WS[2], sep1: WS[6] + 0.4,      // a glowing line, then the halves slide apart
  farm1: WS[7] - 0.15, rise0: WS[12] - 0.3, rise1: WE[19],             // FLASH: Kansas, the other half rises
  space2: WS[20] - 0.2, field0: WS[30] - 0.1, field1: WE[35] + 0.2,    // FLASH: into the gap, the cut faces; the force field
  m1: WS[36] - 0.3, pour0: WS[39] - 0.2, pour1: WE[52], freeze0: WS[54] - 0.1,  // MINUTE 1: waterfall off the rim, freezes into rings
  h1: WS[58] - 0.3, glow0: WS[61], glow1: WE[64], farmN: WS[78] - 0.28,         // HOUR 1: the face glows; FLASH Kansas night lit orange
  road: WS[82] - 0.3, van0: WS[89] - 0.35,                             // FLASH: highway, everyone flees; the science van heads to the edge
  grav: WS[94] - 0.3, corners: WS[103], pull0: WS[105], pull1: WE[117],   // FLASH: gravity arrows, rim glows on "corners", rounding starts
  d30: WS[118] - 0.3, r0: WS[120], r1: WE[130],                        // DAY 30: halves round off
  y1: WS[131] - 0.3, orbit0: WS[133],                                  // YEAR 1: two round ringed worlds circle each other
  jump: WS[140] - 0.3, hop0: WS[146] - 0.55, hop1: WS[146] + 0.85,     // FLASH: June jumps the hay bale in low gravity
  night: WS[150] - 0.3, close: WS[155] - 0.15, wave: WS[167] - 0.1,    // FLASH: Walt at the fence at night; waves up
  other: WS[170] - 0.25,                                               // FLASH: Kemi on the other half waves back
};
export const STAMPS = [[T.m1, "MINUTE 1"], [T.h1, "HOUR 1"], [T.d30, "DAY 30"], [T.y1, "YEAR 1"]];
export const STAMP_OFF = [[T.road, T.d30], [T.jump, 99]];
// scene of a time (for lighting / sets)
export function sceneAt(t) {
  if (t < T.farm1) return "space"; if (t < T.space2) return "farmGold"; if (t < T.farmN) return "space"; if (t < T.road) return "farmNightO";
  if (t < T.grav) return "road"; if (t < T.jump) return "space"; if (t < T.night) return "farmDay"; if (t < T.other) return "farmNight"; return "other";
}
// ---------------------------------------------------------------- world state
export const gapAt = (t) => 0.06 + 5.5 * sm((t - T.sep0) / (T.sep1 - T.sep0)) + 2.0 * sm((t - T.space2) / 8) + 7 * sm((t - T.r0) / (T.r1 - T.r0 + 2));
export const roundK = (t) => 0.16 * sm((t - T.pull0) / (T.pull1 - T.pull0)) + 0.84 * sm((t - T.r0) / (T.r1 - T.r0));
export const glowK = (t) => 0.45 + 0.95 * sm((t - T.glow0) / (T.glow1 - T.glow0)) - 0.9 * sm((t - T.r0) / (T.r1 - T.r0));
export const crustK = (t) => sm((t - T.r0 - 1) / (T.r1 - T.r0));
export const fieldK = (t) => (t > T.field0 - 0.2 && t < T.m1 ? sm((t - T.field0) / 0.8) * (1 - sm((t - T.m1 + 0.6) / 0.5)) : 0);
export const orbitA = (t) => (t > T.orbit0 - 1 ? 0.55 * (t - (T.orbit0 - 1)) + 0.25 * (t - (T.orbit0 - 1)) ** 2 * 0 : 0);
export const cutLineK = (t) => clamp((t - T.cut0) / (T.cut1 - T.cut0));
// sky position of the other half from the farm: elevation rises in the hook
export const skyEl = (t) => (t < T.space2 ? lerp(0.02, 0.36, sm((t - T.rise0) / (T.rise1 - T.rise0))) : 0.36);
export const carX = (c, t) => ((c.userData.x0 + 9.0 * (t - T.road) + 80) % 160) - 80;
export const vanX = (t) => 11 - 9.5 * (t - T.van0);
// ---------------------------------------------------------------- actors (positions in set coordinates)
const H0 = [0, 0, 0];
export const WALT = (t) => {
  const s = sceneAt(t);
  if (s === "farmGold") return { p: [0.0, 0, 0.35], mode: "lookUp", tt: t - T.farm1 };
  if (s === "farmNightO") return { p: [0.0, 0, 0.35], mode: "glow", tt: t - T.farmN };
  if (s === "farmDay") return { p: [-0.5, 0, 0.5], mode: "cheer", tt: t - T.jump };
  if (s === "farmNight") return { p: [0.0, 0, -0.32], mode: t > T.wave ? "wave" : "lean", tt: t - (t > T.wave ? T.wave : T.night) };
  return null;
};
export const JUNE = (t) => {
  if (sceneAt(t) !== "farmDay") return null;
  const run0 = T.jump + 0.2, x0 = 0.2, x1 = 6.6; // runs in from the left, leaps the bale at BALE x = 3.2
  if (t < T.hop0) { const u = clamp((t - run0) / (T.hop0 - run0)); const x = lerp(x0, 2.05, u); return { p: [x, 0, 1.55], mode: t < run0 ? "ready" : "run", tt: t - run0, v: t < run0 ? 0 : 6 }; }
  if (t < T.hop1) { const u = (t - T.hop0) / (T.hop1 - T.hop0); return { p: [lerp(2.05, 4.6, u), 2.3 * 4 * u * (1 - u), 1.55], mode: "air", tt: t - T.hop0, u }; }
  const u = clamp((t - T.hop1) / 0.5); return { p: [lerp(4.6, 5.0, sm(u)), 0, 1.55], mode: "land", tt: t - T.hop1 };
  void x1; void H0;
};
export const KEMI = (t) => (sceneAt(t) === "other" ? { p: [0.0, 0, 0.0], mode: "wave", tt: t - T.other } : null);

// ---------------------------------------------------------------- acting
const arm = (e, h, front = true, hr = 1.4) => ({ e, h, front, hr });
const blink = (t, off) => ((t + off) % 3.3) < 0.12;
const fin = (pose, mood, look, t, off, extra = {}) => ({ pose, mood, look, faceShift: 0, blink: blink(t, off) && mood !== "shock", sweat: 0, ...extra });
export function actWalt(P, t, k) {
  let pose = idlePose(P, t, 1), mood = "smile", look = 0;
  switch (k.mode) {
    case "lookUp": { const r = sm(k.tt / 0.6); pose.arms = { L: arm([-0.3, 0.3], [-0.14, 0.62]), R: arm([0.3, lerp(0.3, 0.0, r)], [lerp(0.14, 0.22, r), lerp(0.7, -0.32, r)]) }; pose.tilt = -0.12 * r; mood = k.tt > 1.1 ? "shock" : "worry"; look = -0.6; pose.lean = -0.04 * r; break; } // hand shading eyes, jaw drops
    case "glow": { pose.arms = { L: arm([-0.26, 0.3], [-0.12, 0.7]), R: arm([0.26, 0.3], [0.12, 0.7]) }; pose.tilt = -0.14; mood = "shock"; look = -0.6; break; }
    case "cheer": { const c = Math.sin(t * 12); const go = t > T.hop0 - 0.1; pose.arms = go ? { L: arm([-0.32, 0.0], [-0.45, -0.42 + 0.05 * c]), R: arm([0.32, 0.0], [0.45, -0.42 - 0.05 * c]) } : { L: arm([-0.26, 0.3], [-0.06, 0.42 + 0.04 * c]), R: arm([0.26, 0.3], [0.06, 0.42 - 0.04 * c]) }; pose.bob = go ? -0.03 * Math.abs(c) : 0; mood = go ? "laugh" : "smile"; look = 0.6; break; }
    case "lean": { pose.arms = { L: arm([-0.3, 0.28], [-0.32, 0.5]), R: arm([0.3, 0.28], [0.32, 0.5]) }; pose.tilt = -0.1; mood = k.tt > 2.5 ? "smile" : "deadpan"; look = -0.5; break; } // hands on the rail
    case "wave": { const r = sm(k.tt / 0.35), w = Math.sin(k.tt * 10) * r; pose.arms = { L: arm([-0.3, 0.28], [-0.32, 0.5]), R: arm([0.3, lerp(0.28, -0.02, r)], [lerp(0.32, 0.44, r) + 0.1 * w, lerp(0.5, -0.52, r)]) }; pose.tilt = -0.1; mood = "smile"; look = -0.5; break; }
  }
  return fin(pose, mood, look, t, 0.3);
}
export function actJune(P, t, k) {
  let pose = idlePose(P, t, 1), mood = "happy", look = 0; const rest = restFeet(P);
  switch (k.mode) {
    case "ready": { pose.bob = 0.08; pose.lean = 0.08; pose.feet = rest.map((f, i) => ({ x: f.x * 1.3 + (i ? 0.08 : -0.08), y: 0, kd: 1 })); pose.arms = { L: arm([-0.28, 0.26], [-0.36, 0.44]), R: arm([0.28, 0.26], [0.36, 0.44]) }; mood = "smile"; look = 0.6; break; }
    case "run": { pose = gaitPose(P, GAITS.run, (k.tt * 2.6) % 1, 7, 1, 0.9, 1); mood = "laugh"; look = 0.5; break; }
    case "air": { const u = k.u; const tuck = Math.sin(Math.PI * u); pose.feet = [{ x: -0.3 - 0.2 * tuck, y: 0.28 + 0.38 * tuck, kd: 1 }, { x: 0.25 + 0.15 * tuck, y: 0.18 + 0.42 * tuck, kd: 1 }]; pose.arms = { L: arm([-0.34, -0.02], [-0.5, -0.5]), R: arm([0.34, -0.02], [0.5, -0.52]) }; pose.lean = 0.12 * (1 - 2 * u); mood = "laugh"; look = 0.3; pose.tilt = 0.06; break; }
    case "land": { const r = clamp(k.tt / 0.25); pose.bob = 0.14 * Math.sin(Math.PI * r); pose.feet = rest.map((f) => ({ x: f.x * 1.4, y: 0, kd: 1 })); pose.arms = { L: arm([-0.34, -0.02], [-0.48, -0.46]), R: arm([0.34, -0.02], [0.48, -0.48]) }; mood = "laugh"; look = -0.2; break; }
  }
  return fin(pose, mood, look, t, 1.1);
}
export function actKemi(P, t, k) {
  const pose = idlePose(P, t, 1); const r = sm(k.tt / 0.35), w = Math.sin(k.tt * 9) * r;
  pose.arms = { L: arm([-0.24, 0.36], [-0.12, 0.7]), R: arm([0.3, lerp(0.36, -0.02, r)], [lerp(0.12, 0.44, r) + 0.12 * w, lerp(0.7, -0.52, r)]) }; pose.tilt = -0.08 + 0.03 * w;
  return fin(pose, k.tt > 0.5 ? "laugh" : "smile", -0.45, t, 2.2);
}
export const CUTS_FOR_SFX = [T.farm1, T.space2, T.m1, T.h1, T.farmN, T.road, T.grav, T.d30, T.y1, T.jump, T.night, T.other];
