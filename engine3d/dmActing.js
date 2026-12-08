// DOOMSDAY acting: pose + mood + reach per mode for Otto, Maya, Nia.
import { idlePose, restFeet, gaitPose, GAITS, clamp, sm, lerp } from "./rig/motion.js";
import { T, coinPos } from "./dmAnim.js";
const ease = sm;
const arm = (e, h, front = true, hr = 1.4) => ({ e, h, front, hr });
const blink = (t, off) => ((t + off) % 3.4) < 0.12;
const shiver = (t, pose, a = 1) => { pose.dx = 0.012 * a * Math.sin(t * 47); pose.sy = 0.975 + 0.006 * Math.sin(t * 31); pose.sx = 1 / Math.sqrt(pose.sy); pose.tilt = 0.03 * Math.sin(t * 23) * a; };
const HUG = (k = 1) => ({ L: arm([-0.28, 0.22], [0.2 * k, 0.32]), R: arm([0.28, 0.22], [-0.2 * k, 0.36]) });
const WARM = (t) => ({ L: arm([-0.3, 0.2], [-0.5, 0.18 + 0.03 * Math.sin(t * 2)]), R: arm([0.3, 0.2], [0.5, 0.16 + 0.03 * Math.sin(t * 2.3)]) }); // palms out to the heat
const out0 = () => ({ props: {}, reach: {} });
const fin = (pose, fd, sideK, mood, look, t, off, o, sweat = 0) => { pose.fd = pose.fd ?? fd; return { pose, mood, sweat, look, faceShift: fd * 0.03 * sideK, blink: blink(t, off) && mood !== "shock", ...o }; };

export function actOtto(P, t, k, view) {
  const { fd, sideK } = view; let pose = idlePose(P, t, 1), mood = "smile", look = 0; const o = out0();
  switch (k.mode) {
    case "pour": { // day one: polishing a glass, humming, totally calm
      const w = Math.sin(t * 6); pose.arms = { L: arm([-0.3, 0.2], [-0.12, 0.3]), R: arm([0.3, 0.22], [0.02 + 0.06 * w, 0.28 + 0.03 * w]) }; o.props.glass = true; mood = "happy"; look = 0.2; pose.tilt = 0.04 * Math.sin(t * 2.4); break; }
    case "look": { pose.arms = { L: arm([-0.26, 0.3], [-0.1, 0.5]), R: arm([0.3, 0.1], [0.18, -0.2]) }; mood = "worry"; look = -0.6; pose.tilt = -0.06; break; } // hand shading eyes
    case "coin": { const r = ease(k.tt / 0.45); pose.arms = { L: arm([-0.24, 0.4], [-0.1, 0.74], false), R: arm([lerp(0.24, 0.4, r), lerp(0.4, 0.02, r)], [lerp(0.1, 0.55, r), lerp(0.74, -0.4, r)]) }; if (r > 0.98) o.reach.R = coinPos(t); mood = t < T.coin ? "worry" : "deadpan"; look = -0.5; pose.tilt = 0.05; o.props.coin = r > 0.2; break; }
    case "shiver": { pose.arms = HUG(1.15); shiver(t, pose, 1.1); mood = "worry"; look = 0.4; break; }
    case "huddle": { pose.arms = WARM(t); shiver(t, pose, 0.35); pose.bob = 0.04; mood = "worry"; look = -0.3; break; }
  }
  return fin(pose, fd, sideK, mood, look, t, 0.4, o);
}

export function actMaya(P, t, k, view) {
  const { fd, sideK } = view; let pose = idlePose(P, t, 1), mood = "happy", look = 0; const o = out0();
  switch (k.mode) {
    case "dance": { // headphones on, nodding + shoulder bounce to the beat
      const b = Math.sin(t * 8.4); pose.bob = 0.03 * Math.abs(b); pose.tilt = 0.09 * b; pose.arms = { L: arm([-0.3, 0.12], [-0.38 + 0.08 * b, -0.08]), R: arm([0.3, 0.12], [0.38 + 0.08 * b, -0.04]) }; mood = t % 2.6 < 1.3 ? "happy" : "laugh"; look = 0.3; break; }
    case "shiver": { pose.arms = HUG(1); shiver(t, pose, 1); mood = "worry"; look = -0.4; break; }
    case "gasp": { pose.arms = { L: arm([-0.24, 0.12], [-0.1, -0.12]), R: arm([0.24, 0.12], [0.1, -0.12]) }; mood = "shock"; look = -0.5; pose.tilt = -0.05; break; } // hands to mouth
    case "huddle": { pose.arms = WARM(t + 1); shiver(t, pose, 0.4); pose.bob = 0.03; mood = "worry"; look = 0.3; break; }
  }
  return fin(pose, fd, sideK, mood, look, t, 1.3, o);
}

export function actNia(P, t, k, view) {
  const { fd, sideK } = view; let pose = idlePose(P, t, 1), mood = "worry", look = 0; const o = out0();
  const rest = restFeet(P);
  switch (k.mode) {
    case "kneel": { // crouched over the dead crop, one hand cupping a wilted stalk
      const r = ease(k.tt / 0.6); pose.bob = 0.42 * r; pose.feet = rest.map((f, i) => ({ x: f.x * 1.5, y: 0, kd: i ? 1 : -1 })); pose.lean = 0.06 * r;
      pose.arms = { L: arm([-0.3, 0.28], [-0.12, 0.5]), R: arm([0.3, 0.3], [lerp(0.1, 0.42, r), lerp(0.8, 0.62, r)]) }; mood = "worry"; look = 0.6; pose.tilt = 0.1 * r; break; }
    case "lookUp": { pose.arms = { L: arm([-0.3, 0.1], [-0.5, -0.04]), R: arm([0.3, 0.1], [0.5, -0.06]) }; mood = "shock"; look = -0.2; pose.tilt = -0.14; break; } // palms up at the snow
    case "huddle": { pose.arms = WARM(t + 2); shiver(t, pose, 0.3); pose.bob = 0.05; mood = "deadpan"; look = -0.2; break; }
  }
  return fin(pose, fd, sideK, mood, look, t, 2.1, o);
}

export function actZeb(P, t, k, view) {
  const { fd, sideK } = view; let pose = idlePose(P, t, 1), mood = "smile", look = 0; const o = out0();
  switch (k.mode) {
    case "walk": { const g = GAITS.walk, v = 1.6 * Math.sin(Math.PI * clamp(k.u)) + 0.3; pose = gaitPose(P, g, (k.tt * 1.9) % 1, v, fd, sideK, 1); mood = "smile"; look = 0.6; break; }
    case "look": { pose.arms = { L: arm([-0.22, 0.36], [-0.12, 0.7], false), R: arm([0.22, 0.36], [0.12, 0.7], false) }; mood = "smile"; look = 0; pose.tilt = 0.08 * Math.sin(k.tt * 2.2); break; }
    case "wave": { const w = Math.sin(k.tt * 11); pose.arms = { L: arm([-0.22, 0.36], [-0.12, 0.7], false), R: arm([0.3, 0.0], [0.42 + 0.12 * w, -0.5]) }; mood = "smile"; look = 0; pose.tilt = -0.06 + 0.03 * w; pose.bob = -0.02 * Math.abs(w); break; }
  }
  return fin(pose, fd, sideK, mood, look, t, 0.9, o);
}
