// CHANNEL MASCOT "PIP" — the what-if explorer (profile picture + banner only; not a video cast).
//  Round-cheeked egg head, warm tan skin + freckles, big ring eyes, messy dark-teal curls under a mustard beanie with
//  space goggles pushed up on it, orange bomber jacket with a white collar, a star patch and a zip. Holds a tiny Earth.
import { INK, f } from "./char.js";
const TEAL = "#1f5f6a", MUSTARD = "#f2b631", ORANGE = "#f0702a";
export const pip = {
  name: "Pip", headW: 262, headH: 248, chinTaper: 0.06, chinDrop: 0.03, overlap: 0.13, faceShift: 0.0,
  torsoProfile: [0.66, 0.9, 0.98, 1.0, 0.98, 0.9], torsoH: 220, leg: 170, stance: 0.16, knee: 0.012,
  skin: "#d99a6c", cloth: ORANGE, shoe: "#2f3a5a", sole: "#f4f1ea",
  eyes: { style: "ring", rx: 0.085, pr: 0.038, lid: 0.0, sp: 0.18, y: 0.56, browY: 0.4, browLen: 0.14, browT: 0.04, browCol: TEAL, mw: 0.17, mt: 0.034, mouthY: 0.78, mouthCol: "#4a1214" },
  arms: { L: { e: [-0.3, 0.3], h: [-0.46, 0.06], hr: 1.6, front: true }, R: { e: [0.3, 0.0], h: [0.42, -0.5], hr: 1.6 } },
  hairBack: ({ a, b, hx, hy, lwHead }) => {
    let s = "";
    for (const [x, y, r] of [[-0.95, -0.05, 0.22], [0.95, -0.05, 0.22], [-0.85, 0.2, 0.18], [0.85, 0.2, 0.18]]) s += `<circle cx="${f(hx + x * a)}" cy="${f(hy + y * b)}" r="${f(r * a)}" fill="${TEAL}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => {
    let s = `<g fill="#a8603a" opacity="0.55">`;
    for (const [x, y] of [[-0.25, 0.12], [-0.21, 0.16], [-0.29, 0.17], [0.25, 0.12], [0.21, 0.16], [0.29, 0.17]]) s += `<circle cx="${f(hx + x * W)}" cy="${f(hy + y * H)}" r="${f(0.011 * W)}"/>`;
    s += `</g>`;
    for (const k of [-1, 1]) s += `<ellipse cx="${f(hx + k * 0.3 * W)}" cy="${f(hy + 0.2 * H)}" rx="${f(0.06 * W)}" ry="${f(0.035 * W)}" fill="#f06a6a" opacity="0.35"/>`;
    return s;
  },
  hairFront: ({ a, b, hx, hy, lwHead }) => {
    // curls poking out under the beanie
    let s = "";
    for (const [x, y, r] of [[-0.72, -0.5, 0.16], [-0.5, -0.6, 0.15], [0.55, -0.58, 0.15], [0.75, -0.46, 0.16], [-0.2, -0.64, 0.13]]) s += `<circle cx="${f(hx + x * a)}" cy="${f(hy + y * b)}" r="${f(r * a)}" fill="${TEAL}" stroke="${INK}" stroke-width="${f(lwHead * 0.55)}"/>`;
    return s;
  },
  hairOver: ({ a, b, hx, hy, lwHead }) => {
    let s = "";
    // beanie dome + ribbed cuff + pom
    s += `<path d="M${f(hx - a * 0.98)},${f(hy - b * 0.52)} Q${f(hx - a * 0.95)},${f(hy - b * 1.5)} ${f(hx)},${f(hy - b * 1.46)} Q${f(hx + a * 0.95)},${f(hy - b * 1.5)} ${f(hx + a * 0.98)},${f(hy - b * 0.52)}Z" fill="${MUSTARD}" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(hx - a * 0.6)},${f(hy - b * 1.2)} Q${f(hx - a * 0.3)},${f(hy - b * 1.38)} ${f(hx + a * 0.1)},${f(hy - b * 1.36)}" fill="none" stroke="#fff6c8" stroke-width="${f(lwHead * 0.9)}" stroke-linecap="round" opacity="0.6"/>`;
    s += `<circle cx="${f(hx + a * 0.1)}" cy="${f(hy - b * 1.56)}" r="${f(a * 0.2)}" fill="${MUSTARD}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}"/>`;
    s += `<rect x="${f(hx - a * 1.04)}" y="${f(hy - b * 0.78)}" width="${f(a * 2.08)}" height="${f(b * 0.32)}" rx="${f(b * 0.1)}" fill="#d99a1e" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}"/>`;
    for (let i = 1; i < 14; i++) s += `<path d="M${f(hx - a * 1.04 + i * a * 0.148)},${f(hy - b * 0.74)} v${f(b * 0.24)}" stroke="#a8700e" stroke-width="${f(lwHead * 0.3)}"/>`;
    // space goggles pushed up on the beanie: strap + two lenses
    s += `<path d="M${f(hx - a * 0.96)},${f(hy - b * 1.02)} Q${f(hx)},${f(hy - b * 1.16)} ${f(hx + a * 0.96)},${f(hy - b * 1.02)}" fill="none" stroke="#2a2430" stroke-width="${f(lwHead * 1.6)}"/>`;
    for (const k of [-1, 1]) {
      const cx = hx + k * a * 0.3, cy = hy - b * 1.1;
      s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(a * 0.25)}" fill="#8a96a8" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}"/>`;
      s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(a * 0.18)}" fill="#3fc8e8" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
      s += `<ellipse cx="${f(cx - a * 0.06)}" cy="${f(cy - a * 0.06)}" rx="${f(a * 0.07)}" ry="${f(a * 0.045)}" fill="#ffffff" opacity="0.85"/>`;
    }
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, darken, lighten, P }) => {
    let s = "";
    // zip, ribbed hem, star patch, chest pocket
    s += `<path d="M${f(0.02 * W)},${f(torsoTop)} V${f(torsoBottom)}" stroke="${darken(P.cloth, 0.35)}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<rect x="${f(0.0)}" y="${f(torsoTop + 0.14 * torsoH)}" width="${f(0.04 * W)}" height="${f(0.07 * W)}" rx="${f(0.01 * W)}" fill="#c9ccd6" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.12 * torsoH)}" width="${f(4 * W)}" height="${f(0.14 * torsoH)}" fill="${darken(P.cloth, 0.22)}"/>`;
    for (let i = -12; i < 13; i++) s += `<path d="M${f(i * 0.04 * W)},${f(torsoBottom - 0.11 * torsoH)} v${f(0.11 * torsoH)}" stroke="${darken(P.cloth, 0.4)}" stroke-width="${f(lwBody * 0.25)}"/>`;
    // star patch
    const sx = -0.2 * W, sy = torsoTop + 0.38 * torsoH, R = 0.085 * W; let pts = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.45 : R, t = -Math.PI / 2 + i * Math.PI / 5; pts.push(`${f(sx + r * Math.cos(t))},${f(sy + r * Math.sin(t))}`); }
    s += `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(R * 1.35)}" fill="#22305a" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/><polygon points="${pts.join(" ")}" fill="${MUSTARD}" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/>`;
    s += `<rect x="${f(0.1 * W)}" y="${f(torsoTop + 0.32 * torsoH)}" width="${f(0.2 * W)}" height="${f(0.03 * W)}" rx="${f(0.01 * W)}" fill="${darken(P.cloth, 0.3)}"/>`;
    s += `<path d="M${f(-0.42 * W)},${f(torsoTop + 0.08 * torsoH)} q${f(0.1 * W)},${f(0.3 * torsoH)} ${f(0.05 * W)},${f(0.6 * torsoH)}" fill="none" stroke="${lighten(P.cloth, 0.3)}" stroke-width="${f(lwBody * 0.5)}" opacity="0.6"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, lwBody }) => `<path d="M${f(-0.24 * W)},${f(torsoTop - 0.05 * W)} Q0,${f(torsoTop + 0.1 * W)} ${f(0.24 * W)},${f(torsoTop - 0.05 * W)} L${f(0.2 * W)},${f(torsoTop + 0.06 * W)} Q0,${f(torsoTop + 0.18 * W)} ${f(-0.2 * W)},${f(torsoTop + 0.06 * W)}Z" fill="#f4f1ea" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/>`,
};
