// DOOMSDAY choreography + world state, keyed to VO word times (dmvo/timing.js).
//  L0  0 What 1 if 2 Earth 3 got 4 kicked 5 out 6 of 7 the 8 solar 9 system
//  L1 10 Day 11 one 12 A 13 passing 14 star 15 yanks 16 us 17 off 18 our 19 orbit | L2 20 Nobody 21 feels 22 a 23 thing
//  L3 24 Month 25 one 26 The 27 sun 28 is 29 shrinking 30 Summer 31 never 32 comes
//  L4 33 Month 34 three 35 The 36 sun 37 is 38 the 39 size 40 of 41 a 42 coin | L5 43 Crops 44 die 45 Snow 46 falls 47 on 48 the 49 equator
//  L6 50 Year 51 one 52 The 53 sun 54 is 55 just 56 another 57 star | L7 58 The 59 surface 60 hits 61 minus 62 seventy
//  L8 63 The 64 oceans 65 freeze 66 from 67 the 68 top 69 down | L9 70 and 71 that 72 ice 73 becomes 74 a 75 lid 76 trapping 77 heat 78 from 79 Earth's 80 core
//  L10 81 The 82 survivors 83 move 84 underground 85 huddled 86 around 87 geothermal 88 and 89 nuclear 90 power
//  L11 91 Ten 92 thousand 93 years 94 The 95 ice 96 is 97 a 98 kilometer 99 thick | L12 100 Eventually 101 the 102 air 103 itself 104 freezes 105 and 106 falls 107 as 108 snow
//  L13 109 But 110 deep 111 under 112 the 113 ice 114 around 115 volcanic 116 vents | L14 117 tube 118 worms 119 and 120 bacteria 121 keep 122 living 123 Life 124 thrives 125 in 126 the 127 dark
//  L15 128 And 129 the 130 survivors 131 Who 132 knows | L16 133 In 134 a 135 few 136 million 137 years 138 they 139 might 140 not 141 look 142 human 143 at 144 all
import { THREE } from "./lib.js";
import { sm, lerp, clamp } from "./rig/motion.js";
import { MARK, SUN0, SPACE, SEA, HOLE } from "./ejWorld.js";
import { E0, OUT, LAT, FORK, FARM, BUNK, ICE_TOP } from "./dmExtra.js";
import { WS, WE, LS, LE } from "./dmvo2/timing.js";
export { WS, WE, LS, LE };
export const FPS = 30, T_END = +(LE[16] + 2.0).toFixed(2), NF = Math.round(T_END * FPS);
const ease = sm;
export const T = {
  release: WS[4] + 0.05,                       // slingshot lets go on "kicked"
  dive: WE[19] - 0.35,                          // into Earth -> terrace (flash)
  m1: WS[24] - 0.25,                            // MONTH 1: sun shrinking, cold
  m3: WS[33] - 0.25, coin: WS[42],              // MONTH 3: coin
  farm: WS[43] - 0.35, snowF: WS[45],           // crops die / snow on the equator
  y1: WS[50] - 0.3, star0: WS[52], star1: WE[57] + 0.1,  // YEAR 1: sun -> star, night
  temp0: WS[59] - 0.2, temp1: WE[62] - 0.05,    // LED to -70
  freeze0: WS[63], freeze1: WE[69] + 0.5,       // sea ice
  hole: WS[73] - 0.3, lid0: WS[70], lid1: WE[75], heat: WS[76],
  bunk: WS[81] - 0.35,                          // bunker
  k10: WS[91] - 0.35, bury0: WS[91], bury1: WE[99],     // 10,000 YEARS: ice buries the city
  air: WS[100] - 0.1, airSnow: WS[104],         // air freezes, black sky, air-snow
  plunge: WS[109] - 0.1,                        // down through the ice to the vents
  thrive: WS[123] - 0.1,                        // wide over the living vent field
  zeb0: WS[128] - 0.35,                         // flash to the old bunker, millions of years later
  mil: WS[133] - 0.05, walk0: WS[134], walk1: WS[138] + 0.3, wave: WS[141] - 0.1,
};
const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
function run(segs, t) {
  if (t < segs[0].t0) return null; let s = segs[segs.length - 1]; for (const g of segs) if (t < g.t1) { s = g; break; }
  if (s.hide && t >= s.t0) return null; if (t >= s.t1 && s === segs[segs.length - 1]) return null;
  const u = clamp((t - s.t0) / (s.t1 - s.t0)), e = s.ease === "sm" ? ease(u) : u; const p = mix3(s.p0, s.p1 ?? s.p0, e);
  return { x: p[0], y: p[1], z: p[2], mode: s.mode, u, tt: t - s.t0, e, seg: s };
}
// ------------------------------------------------------------------ cast marks (terrace / farm / bunker)
const B = [BUNK.x, BUNK.y, BUNK.z], Fm = [FARM.x, FARM.y, FARM.z];
const at3 = (o, d) => [o[0] + d[0], o[1] + d[1], o[2] + d[2]];
export const OT_MARK = [0.55, 0, -3.35], MA_MARK = [-1.9, 0, -2.6], OT_NIGHT = [1.0, 0, -2.5], MA_NIGHT = [-0.4, 0, -2.8];
const OTTO = [
  { t0: 0, t1: T.dive - 0.4, mode: "off", p0: OT_MARK, hide: true },
  { t0: T.dive - 0.4, t1: T.m1, mode: "pour", p0: OT_MARK },
  { t0: T.m1, t1: T.m3 - 0.3, mode: "look", p0: OT_MARK },
  { t0: T.m3 - 0.3, t1: T.farm, mode: "coin", p0: OT_MARK },
  { t0: T.farm, t1: T.y1, mode: "off", p0: OT_MARK, hide: true },
  { t0: T.y1, t1: T.freeze0, mode: "shiver", p0: OT_NIGHT },
  { t0: T.freeze0, t1: T.bunk, mode: "off", p0: OT_MARK, hide: true },
  { t0: T.bunk, t1: T.k10, mode: "huddle", p0: at3(B, [-1.7, 0, -0.5]) },
];
const MAYA = [
  { t0: 0, t1: T.dive - 0.4, mode: "off", p0: MA_MARK, hide: true },
  { t0: T.dive - 0.4, t1: T.m1 + 0.6, mode: "dance", p0: MA_MARK },
  { t0: T.m1 + 0.6, t1: T.m3 + 0.3, mode: "shiver", p0: MA_MARK },
  { t0: T.m3 + 0.3, t1: T.y1, mode: "off", p0: MA_MARK, hide: true },
  { t0: T.y1, t1: T.freeze0, mode: "shiver", p0: MA_NIGHT },
  { t0: T.freeze0, t1: T.bunk, mode: "off", p0: MA_MARK, hide: true },
  { t0: T.bunk, t1: T.k10, mode: "huddle", p0: at3(B, [0.9, 0, -0.2]) },
];
const NIA = [
  { t0: 0, t1: T.farm, mode: "off", p0: Fm, hide: true },
  { t0: T.farm, t1: T.snowF, mode: "kneel", p0: at3(Fm, [-1.2, 0, -5.4]) },
  { t0: T.snowF, t1: T.y1, mode: "lookUp", p0: at3(Fm, [-1.2, 0, -5.4]) },
  { t0: T.y1, t1: T.bunk, mode: "off", p0: Fm, hide: true },
  { t0: T.bunk, t1: T.k10, mode: "huddle", p0: at3(B, [-0.3, 0, 0.9]) },
];
const ZEB = [
  { t0: 0, t1: T.walk0, mode: "off", p0: at3(B, [-3.3, 0, 1.6]), hide: true },
  { t0: T.walk0, t1: T.walk1, mode: "walk", p0: at3(B, [-3.3, 0, 1.6]), p1: at3(B, [-1.0, 0, 0.9]), ease: "sm" },
  { t0: T.walk1, t1: T.wave, mode: "look", p0: at3(B, [-1.0, 0, 0.9]) },
  { t0: T.wave, t1: 999, mode: "wave", p0: at3(B, [-1.0, 0, 0.9]) },
];
export const ottoK = (t) => run(OTTO, t), mayaK = (t) => run(MAYA, t), niaK = (t) => run(NIA, t), zebK = (t) => run(ZEB, t);

// ------------------------------------------------------------------ sun on the terrace sky + the coin
export const COIN_R = 0.045;
export const COIN_BASE = new THREE.Vector3(OT_MARK[0] + 0.42, 1.95, OT_MARK[2] + 0.12);
export const sunR = (t) => t < T.m1 ? 5.2 : t < T.m3 ? lerp(5.2, 3.2, ease((t - T.m1 - 0.6) / 2.5)) : t < T.star0 ? 3.2 : lerp(3.2, 0.34, ease((t - T.star0) / (T.star1 - T.star0)));
export function coinCam(t, back = COIN_R * SUN0.distanceTo(COIN_BASE) / 3.2) {
  const c = COIN_BASE.clone(), s = SUN0.clone(); const dir = c.clone().sub(s).normalize(); const ang = 3.2 / s.distanceTo(c);
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize(); const slide = 1 - ease((t - (T.coin - 0.45)) / 0.6);
  const off = right.multiplyScalar(-back * ang * 2.3 * slide);
  return { pos: c.clone().add(dir.clone().multiplyScalar(back)).add(off), look: s };
}
export function coinPos() { return COIN_BASE.clone(); }

// ------------------------------------------------------------------ slingshot: pull back during the hook, release on "kicked", Earth flies out
export const PULL = 7.0;
export function pullK(t) { return t < T.release ? ease(clamp((t - 0.2) / (T.release - 0.6))) * (1 + 0.015 * Math.sin(t * 40) * clamp((t - 1.5) / 2)) : 0; }
export function earthPos(t) {
  if (t < T.release) return E0.clone().addScaledVector(OUT, -PULL * pullK(t)).add(new THREE.Vector3(0, 0, 0));
  const tt = t - T.release; const d = -PULL + 22 * tt + 3 * tt * tt; return E0.clone().addScaledVector(OUT, d).addScaledVector(LAT, 0.6 * Math.sin(tt * 0.8));
}
export function pouchPos(t) { // cup centre = Earth centre while loaded; after release it snaps forward and wobbles to rest just behind the fork
  if (t < T.release) return earthPos(t);
  const tt = t - T.release; const d = Math.min(-PULL + 22 * tt + 3 * tt * tt, 4); const wob = tt > 0.25 ? 2.0 * Math.exp(-(tt - 0.25) * 3) * Math.sin((tt - 0.25) * 16) : 0; return E0.clone().addScaledVector(OUT, d + wob);
}
// ------------------------------------------------------------------ world-state helpers
// sky: day (blue) -> cold pale (month 1) -> golden low (month 3, coin) -> night (year 1) -> grey snow (freeze) -> black (air freezes)
export const skyK = (t) => {
  const day = t < T.m1 ? 1 : 1 - ease((t - T.m1) / 1.2);
  const night = ease((t - T.y1 + 0.25) / 0.5);
  const grey = clamp(ease((t - T.m1) / 1.2) * 0.3 * (1 - ease((t - T.m3 + 0.2) / 0.4)) + (t > T.farm - 0.2 && t < T.y1 ? 0.9 : 0));
  return { day, night, grey, black: ease((t - T.air) / 1.4) };
};
export const snowK = (t) => (t > T.snowF - 0.3 && t < T.y1 ? ease((t - T.snowF) / 0.6) : t > T.y1 + 0.5 && t < T.freeze0 + 0.6 ? ease((t - T.temp0 + 0.4) / 0.8) : t > T.airSnow - 0.4 ? ease((t - T.airSnow + 0.4) / 0.8) : 0);
export const capK = (t) => ease((t - T.y1) / (T.temp1 - T.y1 + 1.0));
export const frostK = (t) => ease((t - T.m1 - 1) / 3) * 0.35 + ease((t - T.y1) / 2) * 0.65;
export const iceK = (t) => ease((t - T.freeze0) / (T.freeze1 - T.freeze0));
export const lidT = (t) => lerp(0.35, 3.2, ease((t - T.lid0) / (T.lid1 - T.lid0)));
export const heatK = (t) => ease((t - T.heat) / 1.6);
export const cropK = (t) => ease((t - T.farm - 0.2) / 1.4);       // green-gold -> dead brown, drooping
export const farmSnowK = (t) => ease((t - T.snowF) / 1.6);
export const buryK = (t) => ease((t - T.bury0) / (T.bury1 - T.bury0));
export const iceLevel = (t) => lerp(SEA - 4, ICE_TOP, buryK(t));
export function tempAt(t) { if (t < T.temp0) return -31; const u = clamp((t - T.temp0) / (T.temp1 - T.temp0)); return Math.round(lerp(-31, -70, Math.pow(u, 0.8))); }
export const tramX = (t) => -42 + 3.2 * t;
// date stamp (top HUD): label + time it slams in
export const STAMPS = [[WS[10] - 0.05, "DAY 1"], [WS[24] - 0.05, "MONTH 1"], [WS[33] - 0.05, "MONTH 3"], [WS[50] - 0.05, "YEAR 1"], [WS[91] - 0.05, "10,000 YEARS"], [WS[133] - 0.05, "MILLIONS\nOF YEARS"]];
