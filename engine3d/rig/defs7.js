// EARTH SPLIT cast: three NEW characters, never used before.
//  WALT — Kansas farmer, 60s. Long rectangular face, weathered tan skin, grey stubble + bushy grey brows, faded green
//         trucker cap with a white mesh back and a wheat-sheaf badge, red/black buffalo-check flannel, tan work vest, tall + lean.
//  JUNE — his granddaughter, ~9. Big round head, warm brown skin, two puffy braids with yellow bobbles, gap-tooth grin,
//         sunflower-yellow tee under sky-blue overalls with a big front pocket, red sneakers. Small.
//  KEMI — lives on the OTHER half. Oval head, deep brown skin, tall magenta + orange gele head-wrap, gold hoop earrings,
//         teal wrap dress with a white wave print and an orange sash.
// Silhouettes: tall + lean with a cap / tiny + round head with braids / medium with a tall head-wrap. Colours: red check, yellow + sky blue, teal + magenta.
import { INK, f } from "./char.js";

// ------------------------------------------------------------------ WALT
const GREY = "#c9c6c0", CAP = "#4f7a3a";
export const walt = {
  name: "Walt", headW: 214, headH: 268, chinTaper: -0.05, chinDrop: 0.04, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.64, 0.92, 0.98, 0.96, 0.94, 0.86], torsoH: 262, leg: 222, stance: 0.18, knee: 0.012,
  skin: "#d9a07a", cloth: "#b8322c", shoe: "#5a3a22", sole: "#2a1a10",
  eyes: { style: "solid", sp: 0.17, y: 0.5, browY: 0.37, browLen: 0.18, browT: 0.06, browCol: GREY, mw: 0.16, mt: 0.032, mouthY: 0.77, mouthCol: "#4a1414", rx: 0.05, pr: 0.03 },
  arms: { L: { e: [-0.24, 0.42], h: [-0.12, 0.8], hr: 1.5 }, R: { e: [0.24, 0.42], h: [0.12, 0.8], hr: 1.5 } },
  hairFront: ({ a, b, hx, hy, lwHead }) => {
    // grey sideburns under the cap + ears
    let s = "";
    for (const k of [-1, 1]) s += `<path d="M${f(hx + k * a * 0.98)},${f(hy - b * 0.42)} Q${f(hx + k * a * 1.04)},${f(hy - b * 0.05)} ${f(hx + k * a * 0.9)},${f(hy + b * 0.12)} L${f(hx + k * a * 0.8)},${f(hy - b * 0.4)}Z" fill="${GREY}" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}" stroke-linejoin="round"/>`;
    for (const k of [-1, 1]) s += `<ellipse cx="${f(hx + k * a * 1.03)}" cy="${f(hy - b * 0.02)}" rx="${f(a * 0.12)}" ry="${f(b * 0.15)}" fill="#c88a64" stroke="${INK}" stroke-width="${f(lwHead * 0.55)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => {
    // grey stubble dots on the jaw + forehead wrinkles + a sun-reddened nose
    let s = `<g fill="#8a7a70" opacity="0.5">`;
    for (let i = 0; i < 46; i++) { const u = (i * 0.618) % 1, v = (i * 0.37) % 1; const x = (u - 0.5) * 0.62, y = 0.2 + v * 0.22; if (Math.abs(x) < 0.1 && y < 0.3) continue; s += `<circle cx="${f(hx + x * W)}" cy="${f(hy + y * H)}" r="${f(0.008 * W)}"/>`; }
    s += `</g>`;
    for (const y of [-0.26, -0.21]) s += `<path d="M${f(hx - 0.16 * W)},${f(hy + y * H)} q${f(0.16 * W)},${f(-0.03 * W)} ${f(0.32 * W)},0" fill="none" stroke="#a8704e" stroke-width="${f(0.012 * W)}" stroke-linecap="round" opacity="0.6"/>`;
    s += `<ellipse cx="${f(hx)}" cy="${f(hy + 0.1 * H)}" rx="${f(0.05 * W)}" ry="${f(0.045 * W)}" fill="#e07a5a" opacity="0.55"/>`;
    return s;
  },
  hairOver: ({ a, b, hx, hy, lwHead }) => {
    // trucker cap: mesh crown, front panel with badge, long curved bill to the side
    let s = "";
    s += `<path d="M${f(hx - a * 1.0)},${f(hy - b * 0.4)} Q${f(hx - a * 1.02)},${f(hy - b * 1.26)} ${f(hx)},${f(hy - b * 1.24)} Q${f(hx + a * 1.02)},${f(hy - b * 1.26)} ${f(hx + a * 1.0)},${f(hy - b * 0.4)}Z" fill="#f2efe6" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 7; i++) s += `<path d="M${f(hx - a * 0.9 + i * a * 0.3)},${f(hy - b * (Math.abs(i - 3) > 2 ? 0.86 : 1.02))} v${f(b * (Math.abs(i - 3) > 2 ? 0.42 : 0.58))}" stroke="#c9c4b4" stroke-width="${f(lwHead * 0.25)}"/>`;
    s += `<path d="M${f(hx - a * 0.62)},${f(hy - b * 0.42)} Q${f(hx - a * 0.66)},${f(hy - b * 1.2)} ${f(hx)},${f(hy - b * 1.22)} Q${f(hx + a * 0.66)},${f(hy - b * 1.2)} ${f(hx + a * 0.62)},${f(hy - b * 0.42)}Z" fill="${CAP}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}" stroke-linejoin="round"/>`;
    // wheat badge
    s += `<ellipse cx="${f(hx)}" cy="${f(hy - b * 0.8)}" rx="${f(a * 0.26)}" ry="${f(b * 0.16)}" fill="#f4d58a" stroke="${INK}" stroke-width="${f(lwHead * 0.4)}"/>`;
    for (const k of [-1, 0, 1]) s += `<path d="M${f(hx + k * a * 0.08)},${f(hy - b * 0.7)} q${f(k * a * 0.04)},${f(-b * 0.12)} 0,${f(-b * 0.2)}" stroke="#b07a1a" stroke-width="${f(lwHead * 0.45)}" fill="none" stroke-linecap="round"/>`;
    // bill
    s += `<path d="M${f(hx - a * 1.02)},${f(hy - b * 0.42)} Q${f(hx)},${f(hy - b * 0.56)} ${f(hx + a * 1.02)},${f(hy - b * 0.42)} Q${f(hx + a * 0.6)},${f(hy - b * 0.22)} ${f(hx)},${f(hy - b * 0.24)} Q${f(hx - a * 0.6)},${f(hy - b * 0.22)} ${f(hx - a * 1.02)},${f(hy - b * 0.42)}Z" fill="${CAP}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}" stroke-linejoin="round"/>`;
    s += `<circle cx="${f(hx)}" cy="${f(hy - b * 1.22)}" r="${f(a * 0.06)}" fill="${CAP}" stroke="${INK}" stroke-width="${f(lwHead * 0.4)}"/>`;
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, darken, P }) => {
    let s = "";
    // buffalo check: dark squares on red
    const sq = 0.16 * W;
    for (let i = -14; i < 14; i++) for (let j = 0; j < 14; j++) { const x = i * sq, y = torsoTop - 0.1 * W + j * sq; if ((i + j) % 2 === 0) s += `<rect x="${f(x)}" y="${f(y)}" width="${f(sq)}" height="${f(sq)}" fill="#2a1418" opacity="0.55"/>`; else if (j % 2 === 0) s += `<rect x="${f(x)}" y="${f(y)}" width="${f(sq)}" height="${f(sq)}" fill="#2a1418" opacity="0.22"/>`; }
    // tan work vest panels on both sides + buttons + pocket
    for (const k of [-1, 1]) s += `<path d="M${f(k * 0.1 * W)},${f(torsoTop - 0.02 * W)} L${f(k * 0.7 * W)},${f(torsoTop)} L${f(k * 0.7 * W)},${f(torsoBottom + 0.1 * W)} L${f(k * 0.14 * W)},${f(torsoBottom + 0.1 * W)}Z" fill="#c8a46a" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    for (const k of [-1, 1]) s += `<rect x="${f(k * 0.32 * W - 0.09 * W)}" y="${f(torsoTop + 0.42 * torsoH)}" width="${f(0.18 * W)}" height="${f(0.13 * torsoH)}" rx="${f(0.02 * W)}" fill="#b08c52" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    for (let i = 0; i < 4; i++) s += `<circle cx="${f(0.02 * W)}" cy="${f(torsoTop + (0.18 + i * 0.2) * torsoH)}" r="${f(0.022 * W)}" fill="#f2efe6" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, lwBody }) => `<path d="M${f(-0.2 * W)},${f(torsoTop - 0.05 * W)} L${f(-0.02 * W)},${f(torsoTop + 0.12 * W)} L${f(-0.08 * W)},${f(torsoTop - 0.06 * W)}Z M${f(0.2 * W)},${f(torsoTop - 0.05 * W)} L${f(0.02 * W)},${f(torsoTop + 0.12 * W)} L${f(0.08 * W)},${f(torsoTop - 0.06 * W)}Z" fill="#9a2420" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/>`,
};

// ------------------------------------------------------------------ JUNE
const BRAID = "#2a1712", BLUE = "#4aa8e8";
export const june = {
  name: "June", headW: 252, headH: 236, chinTaper: 0.16, chinDrop: 0.02, overlap: 0.14, faceShift: 0.0,
  torsoProfile: [0.62, 0.78, 0.82, 0.84, 0.84, 0.8], torsoH: 196, leg: 152, stance: 0.15, knee: 0.012,
  skin: "#a86a44", cloth: "#f4c430", shoe: "#e23a3a", sole: "#f4f1ea",
  eyes: { style: "ring", rx: 0.085, pr: 0.04, lid: 0.0, sp: 0.18, y: 0.57, browY: 0.43, browLen: 0.11, browT: 0.03, browCol: BRAID, mw: 0.15, mt: 0.032, mouthY: 0.78, mouthCol: "#3a0f14", lash: true },
  arms: { L: { e: [-0.22, 0.32], h: [-0.12, 0.6], hr: 1.6 }, R: { e: [0.22, 0.32], h: [0.12, 0.6], hr: 1.6 } },
  hairBack: ({ a, b, hx, hy, lwHead }) => {
    // two puffy braids sticking out at the sides with yellow bobbles
    let s = "";
    for (const k of [-1, 1]) {
      for (let i = 0; i < 3; i++) { const x = hx + k * a * (1.02 + i * 0.2), y = hy + b * (0.05 + i * 0.16); s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a * 0.16)}" ry="${f(a * 0.12)}" fill="${BRAID}" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`; }
      s += `<circle cx="${f(hx + k * a * 1.08)}" cy="${f(hy - b * 0.06)}" r="${f(a * 0.08)}" fill="#ffd23a" stroke="${INK}" stroke-width="${f(lwHead * 0.45)}"/>`;
      s += `<path d="M${f(hx + k * a * 1.42)},${f(hy + b * 0.42)} q${f(k * a * 0.06)},${f(b * 0.12)} 0,${f(b * 0.22)}" stroke="${BRAID}" stroke-width="${f(lwHead * 1.4)}" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead }) => {
    // hair cap with a centre part
    const pts = [ph(rad(190), 1.04), ph(rad(205), 1.08), ph(rad(240), 1.08), ph(rad(270), 1.07), ph(rad(300), 1.08), ph(rad(335), 1.08), ph(rad(350), 1.04), ph(rad(330), 0.86), ph(rad(290), 0.8), ph(rad(270), 0.84), ph(rad(250), 0.8), ph(rad(210), 0.86)];
    return `<path d="${spline(pts, true)}" fill="${BRAID}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/><path d="M${f(hx)},${f(hy - b * 1.06)} L${f(hx)},${f(hy - b * 0.8)}" stroke="#5a3a2a" stroke-width="${f(lwHead * 0.5)}"/>`;
  },
  faceExtra: ({ W, H, hx, hy }) => { let s = ""; for (const k of [-1, 1]) s += `<ellipse cx="${f(hx + k * 0.29 * W)}" cy="${f(hy + 0.17 * H)}" rx="${f(0.06 * W)}" ry="${f(0.035 * W)}" fill="#f06a6a" opacity="0.4"/>`; return s; },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody }) => {
    let s = "";
    // overalls bib + straps + pocket + buttons, yellow tee above
    s += `<path d="M${f(-2 * W)},${f(torsoTop + 0.48 * torsoH)} H${f(2 * W)} V${f(torsoBottom + 0.2 * W)} H${f(-2 * W)}Z" fill="${BLUE}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    s += `<path d="M${f(-0.24 * W)},${f(torsoTop + 0.16 * torsoH)} H${f(0.24 * W)} V${f(torsoTop + 0.5 * torsoH)} H${f(-0.24 * W)}Z" fill="${BLUE}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/>`;
    for (const k of [-1, 1]) { s += `<path d="M${f(k * 0.2 * W)},${f(torsoTop + 0.18 * torsoH)} L${f(k * 0.26 * W)},${f(torsoTop - 6)}" stroke="${BLUE}" stroke-width="${f(lwBody * 2.2)}" stroke-linecap="round"/>`; s += `<circle cx="${f(k * 0.18 * W)}" cy="${f(torsoTop + 0.22 * torsoH)}" r="${f(0.03 * W)}" fill="#ffd23a" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`; }
    s += `<rect x="${f(-0.14 * W)}" y="${f(torsoTop + 0.28 * torsoH)}" width="${f(0.28 * W)}" height="${f(0.16 * torsoH)}" rx="${f(0.03 * W)}" fill="#3a90d0" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    s += `<path d="M${f(-0.1 * W)},${f(torsoTop + 0.36 * torsoH)} l${f(0.05 * W)},${f(-0.04 * W)} l${f(0.05 * W)},${f(0.04 * W)} l${f(0.05 * W)},${f(-0.04 * W)} l${f(0.05 * W)},${f(0.04 * W)}" fill="none" stroke="#ffd23a" stroke-width="${f(lwBody * 0.4)}"/>`;
    return s;
  },
};

// ------------------------------------------------------------------ KEMI
const MAG = "#d6337a", ORG = "#f08a24", TEAL = "#169c94";
export const kemi = {
  name: "Kemi", headW: 226, headH: 250, chinTaper: 0.1, chinDrop: 0.03, overlap: 0.13, faceShift: 0.0,
  torsoProfile: [0.62, 0.86, 0.84, 0.96, 1.06, 1.12], torsoH: 236, leg: 196, stance: 0.16, knee: 0.012,
  skin: "#6a3e24", cloth: TEAL, shoe: "#f08a24", sole: "#5a2a10",
  eyes: { style: "ring", rx: 0.075, pr: 0.034, lid: 0.0, sp: 0.17, y: 0.54, browY: 0.42, browLen: 0.13, browT: 0.034, browCol: "#1a0e0a", mw: 0.14, mt: 0.034, mouthY: 0.77, mouthCol: "#5a1424", lash: true },
  arms: { L: { e: [-0.22, 0.38], h: [-0.12, 0.7], hr: 1.5 }, R: { e: [0.22, 0.38], h: [0.12, 0.7], hr: 1.5 } },
  hairFront: ({ a, b, hx, hy, lwHead }) => {
    let s = "";
    for (const k of [-1, 1]) { s += `<ellipse cx="${f(hx + k * a * 1.01)}" cy="${f(hy)}" rx="${f(a * 0.11)}" ry="${f(b * 0.14)}" fill="#5a3420" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
      s += `<circle cx="${f(hx + k * a * 1.04)}" cy="${f(hy + b * 0.24)}" r="${f(a * 0.12)}" fill="none" stroke="#f2c21c" stroke-width="${f(lwHead * 0.7)}"/>`; }
    return s;
  },
  hairOver: ({ a, b, hx, hy, lwHead }) => {
    // tall gele head-wrap: magenta dome with orange pleated fan + knot
    let s = "";
    s += `<path d="M${f(hx - a * 1.02)},${f(hy - b * 0.36)} Q${f(hx - a * 1.2)},${f(hy - b * 1.5)} ${f(hx - a * 0.2)},${f(hy - b * 1.9)} Q${f(hx + a * 0.9)},${f(hy - b * 1.9)} ${f(hx + a * 1.16)},${f(hy - b * 1.1)} Q${f(hx + a * 1.14)},${f(hy - b * 0.6)} ${f(hx + a * 1.02)},${f(hy - b * 0.36)} Q${f(hx)},${f(hy - b * 0.6)} ${f(hx - a * 1.02)},${f(hy - b * 0.36)}Z" fill="${MAG}" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${f(hx - a * 0.8 + i * a * 0.38)},${f(hy - b * 0.5)} Q${f(hx - a * 0.5 + i * a * 0.32)},${f(hy - b * 1.3)} ${f(hx - a * 0.1 + i * a * 0.24)},${f(hy - b * 1.82)}" fill="none" stroke="#a81c5a" stroke-width="${f(lwHead * 0.45)}"/>`;
    s += `<path d="M${f(hx + a * 0.3)},${f(hy - b * 1.6)} L${f(hx + a * 1.3)},${f(hy - b * 2.1)} L${f(hx + a * 1.12)},${f(hy - b * 1.5)} L${f(hx + a * 1.5)},${f(hy - b * 1.6)} L${f(hx + a * 0.9)},${f(hy - b * 1.12)}Z" fill="${ORG}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}" stroke-linejoin="round"/>`;
    s += `<circle cx="${f(hx + a * 0.62)}" cy="${f(hy - b * 1.42)}" r="${f(a * 0.16)}" fill="${ORG}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/>`;
    s += `<path d="M${f(hx - a * 0.94)},${f(hy - b * 0.46)} Q${f(hx)},${f(hy - b * 0.7)} ${f(hx + a * 0.94)},${f(hy - b * 0.46)}" fill="none" stroke="${ORG}" stroke-width="${f(lwHead * 1.3)}"/>`;
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody }) => {
    let s = "";
    // white wave print + orange sash + wrap neckline
    for (let j = 0; j < 7; j++) { const y = torsoTop + (0.1 + j * 0.15) * torsoH; s += `<path d="M${f(-0.8 * W)},${f(y)} q${f(0.1 * W)},${f(-0.05 * W)} ${f(0.2 * W)},0 t${f(0.2 * W)},0 t${f(0.2 * W)},0 t${f(0.2 * W)},0 t${f(0.2 * W)},0 t${f(0.2 * W)},0 t${f(0.2 * W)},0 t${f(0.2 * W)},0" fill="none" stroke="#e8fff8" stroke-width="${f(lwBody * 0.45)}" opacity="0.7"/>`; }
    s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + 0.4 * torsoH)}" width="${f(4 * W)}" height="${f(0.1 * torsoH)}" fill="${ORG}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<path d="M${f(0.18 * W)},${f(torsoTop + 0.45 * torsoH)} l${f(0.1 * W)},${f(0.22 * torsoH)} l${f(0.06 * W)},${f(-0.03 * torsoH)} l${f(-0.08 * W)},${f(-0.19 * torsoH)}Z" fill="${ORG}" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(-0.24 * W)},${f(torsoTop - 0.02 * W)} L${f(0.08 * W)},${f(torsoTop + 0.38 * torsoH)}" stroke="#0c6a64" stroke-width="${f(lwBody * 0.7)}"/>`;
    return s;
  },
};
export const CHARS7 = [walt, june, kemi];
