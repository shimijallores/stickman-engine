// EJECTED-EARTH cast: three NEW characters drawn from scratch for "What If Earth Was Ejected".
// Design brief (CHARACTER-BIBLE):
//  ELENA — Lisbon local, mid-40s, the one who watches the last sunsets. Tall and slender. Heart-shaped head (wide temples,
//          pointed chin), olive skin, almond solid eyes with lashes, dark wavy chin-length bob with one silver streak,
//          mustard wool coat with wide lapels + belt + horn buttons over a navy/white Breton stripe top, long red scarf
//          with fringe, burgundy ankle boots. Signature prop: a 1-euro-style coin.
//  RUI   — neighbour kid, ~8. Smallest. Big round head, pale skin with rosy cheeks, huge ring eyes, gap-tooth grin,
//          red/white striped knit beanie with a fat pompom, quilted teal puffer jacket with zip + toggles, white sneakers.
//  ABEL  — retired astronomer from the floor below. Short and stout, square jaw, deep brown skin, short grey hair,
//          neat grey goatee, round gold glasses, plum cardigan with leather elbow-patch look + white collar + mustard bow tie,
//          brown brogues. Signature prop: brass telescope on a tripod.
// Silhouettes: tall/thin vs. small/round vs. short/wide. Colours: mustard + red, teal + red stripes, plum + mustard,
// against cold blue-gold dusk, then white snow.
import { INK, lighten, darken, spline, f } from "./char.js";

// ------------------------------------------------------------------ ELENA
const HAIR_E = "#2a1a1c", STREAK = "#c9c4cf", SCARF = "#c8322c";
export const elena = {
  name: "Elena", headW: 224, headH: 268, chinTaper: 0.34, chinDrop: 0.03, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.56, 0.74, 0.64, 0.74, 0.78, 0.7], torsoH: 270, leg: 228, stance: 0.12, knee: 0.01,
  skin: "#d9a27c", cloth: "#d79a2b", shoe: "#6a1f2a", sole: "#2a0f14",
  eyes: { style: "solid", lash: true, sp: 0.155, y: 0.5, browY: 0.39, browLen: 0.17, browT: 0.034, browCol: HAIR_E, mw: 0.13, mt: 0.03, mouthY: 0.7, mouthCol: "#8a2a34", rx: 0.06, pr: 0.03 },
  arms: { L: { e: [-0.12, 0.44], h: [-0.08, 0.86], hr: 1.35 }, R: { e: [0.12, 0.44], h: [0.08, 0.86], hr: 1.35 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead, INK, f }) => {
    // wavy bob mass behind the head: wider than the face, ends at the jaw with soft scallops
    const pts = []; for (let i = 0; i <= 26; i++) { const t = Math.PI + (i / 26) * Math.PI * 2; const s = Math.sin(t), c = Math.cos(t); const wav = 1 + 0.045 * Math.sin(i * 2.7); const ry = s > 0 ? 0.78 : 1.13; pts.push([hx + a * 1.2 * wav * c, hy - b * 0.04 + b * ry * s * wav]); }
    let s = `<path d="${spline(pts, true)}" fill="${HAIR_E}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    for (const k of [-1, 1]) s += `<path d="M${f(hx + k * a * 1.05)},${f(hy + b * 0.1)} q${f(k * a * 0.14)},${f(b * 0.25)} ${f(k * a * 0.02)},${f(b * 0.52)}" fill="none" stroke="#4a3236" stroke-width="${f(lwHead * 0.4)}" stroke-linecap="round"/>`;
    return s;
  },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // side-swept fringe (parting on her left), sweeping to the right temple, silver streak in it
    const top = [ph(rad(186), 1.03), ph(rad(220), 1.07), ph(rad(260), 1.08), ph(rad(300), 1.07), ph(rad(336), 1.04), ph(rad(358), 1.0)];
    const low = [ph(rad(352), 0.74), ph(rad(320), 0.52), ph(rad(290), 0.5), ph(rad(255), 0.66), ph(rad(222), 0.86), ph(rad(196), 0.92)];
    let s = `<path d="${spline([...top, ...low], true)}" fill="${HAIR_E}" stroke="${INK}" stroke-width="${f(lwHead * 0.75)}" stroke-linejoin="round"/>`;
    s += `<path d="${spline([ph(rad(250), 1.02), ph(rad(275), 0.78), ph(rad(310), 0.6), ph(rad(345), 0.7)], false)}" fill="none" stroke="${STREAK}" stroke-width="${f(lwHead * 0.9)}" stroke-linecap="round"/>`;
    s += `<path d="${spline([ph(rad(215), 0.98), ph(rad(240), 0.84), ph(rad(262), 0.72)], false)}" fill="none" stroke="#5a4048" stroke-width="${f(lwHead * 0.35)}" stroke-linecap="round"/>`;
    // small gold hoop earrings
    for (const k of [-1, 1]) s += `<circle cx="${f(hx + k * a * 0.98)}" cy="${f(hy + b * 0.3)}" r="${f(a * 0.07)}" fill="none" stroke="#e2b13c" stroke-width="${f(lwHead * 0.45)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<g fill="#e07a6a" opacity="0.28"><ellipse cx="${f(hx - 0.27 * W)}" cy="${f(hy + 0.12 * H)}" rx="${f(0.06 * W)}" ry="${f(0.03 * W)}"/><ellipse cx="${f(hx + 0.27 * W)}" cy="${f(hy + 0.12 * H)}" rx="${f(0.06 * W)}" ry="${f(0.03 * W)}"/></g><circle cx="${f(hx + 0.2 * W)}" cy="${f(hy + 0.2 * H)}" r="${f(0.012 * W)}" fill="#5a3320" opacity="0.8"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    const c = P.cloth; let s = "";
    // Breton stripe top in the V of the coat
    s += `<path d="M${f(-0.2 * W)},${f(torsoTop - 8)} L${f(0)},${f(torsoTop + 0.42 * torsoH)} L${f(0.2 * W)},${f(torsoTop - 8)}Z" fill="#f4f1ea"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${f(-0.2 * W)},${f(torsoTop + (0.03 + i * 0.065) * torsoH)} h${f(0.4 * W)}" stroke="#1f2f5a" stroke-width="${f(0.026 * W)}" clip-path="none"/>`;
    s += `<path d="M${f(-0.2 * W)},${f(torsoTop - 8)} L${f(0)},${f(torsoTop + 0.42 * torsoH)} L${f(0.2 * W)},${f(torsoTop - 8)}" fill="none" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    // wide lapels
    for (const k of [-1, 1]) s += `<path d="M${f(k * 0.19 * W)},${f(torsoTop - 8)} L${f(k * 0.44 * W)},${f(torsoTop + 0.16 * torsoH)} L${f(k * 0.3 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(k * 0.02 * W)},${f(torsoTop + 0.44 * torsoH)}Z" fill="${lighten(c, 0.12)}" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/>`;
    // placket + horn buttons
    s += `<path d="M${f(0.04 * W)},${f(torsoTop + 0.44 * torsoH)} V${f(torsoBottom + 30)}" stroke="${darken(c, 0.4)}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (const k of [0.52, 0.86]) s += `<circle cx="${f(0.14 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.032 * W)}" fill="#6a4a2a" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    // belt with buckle
    s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + 0.66 * torsoH)}" width="${f(4 * W)}" height="${f(0.07 * torsoH)}" fill="${darken(c, 0.18)}" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    s += `<rect x="${f(-0.07 * W)}" y="${f(torsoTop + 0.655 * torsoH)}" width="${f(0.14 * W)}" height="${f(0.08 * torsoH)}" rx="${f(0.02 * W)}" fill="none" stroke="#e2b13c" stroke-width="${f(lwBody * 0.55)}"/>`;
    // pocket flaps
    for (const k of [-1, 1]) s += `<path d="M${f(k * 0.1 * W)},${f(torsoTop + 0.8 * torsoH)} h${f(k * 0.24 * W)}" stroke="${darken(c, 0.45)}" stroke-width="${f(lwBody * 0.7)}" stroke-linecap="round"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, torsoH, lwBody, INK, f, darken, lighten }) => {
    // red scarf: a wrap at the neck + one long tail hanging down her right side with fringe
    let s = `<path d="M${f(-0.24 * W)},${f(torsoTop - 0.1 * W)} Q0,${f(torsoTop + 0.1 * W)} ${f(0.24 * W)},${f(torsoTop - 0.1 * W)} L${f(0.22 * W)},${f(torsoTop + 0.04 * W)} Q0,${f(torsoTop + 0.2 * W)} ${f(-0.22 * W)},${f(torsoTop + 0.04 * W)}Z" fill="${SCARF}" stroke="${INK}" stroke-width="${f(lwBody * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(0.08 * W)},${f(torsoTop + 0.08 * W)} L${f(0.22 * W)},${f(torsoTop + 0.08 * W)} L${f(0.25 * W)},${f(torsoTop + 0.52 * torsoH)} L${f(0.11 * W)},${f(torsoTop + 0.52 * torsoH)}Z" fill="${darken(SCARF, 0.08)}" stroke="${INK}" stroke-width="${f(lwBody * 0.8)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${f((0.12 + i * 0.03) * W)},${f(torsoTop + 0.52 * torsoH)} v${f(0.05 * W)}" stroke="${SCARF}" stroke-width="${f(lwBody * 0.45)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(-0.12 * W)},${f(torsoTop - 0.02 * W)} q${f(0.1 * W)},${f(0.06 * W)} ${f(0.22 * W)},0" fill="none" stroke="${lighten(SCARF, 0.35)}" stroke-width="${f(lwBody * 0.4)}" stroke-linecap="round" opacity="0.8"/>`;
    return s;
  },
};

// ------------------------------------------------------------------ RUI
const KNIT = "#d8333a", JACKET = "#1f9a93";
export const rui = {
  name: "Rui", headW: 246, headH: 252, chinTaper: 0.06, chinDrop: 0.02, overlap: 0.14, faceShift: 0.0,
  torsoProfile: [0.66, 0.92, 1.0, 1.02, 0.98, 0.84], torsoH: 198, leg: 150, stance: 0.18, knee: 0.012,
  skin: "#f1c6a6", cloth: JACKET, shoe: "#f4f1ea", sole: "#2f5fb8",
  eyes: { style: "ring", rx: 0.088, pr: 0.036, lid: 0.0, sp: 0.18, y: 0.6, browY: 0.47, browLen: 0.12, browT: 0.03, browCol: "#6a3a1a", mw: 0.15, mt: 0.034, mouthY: 0.79, mouthCol: "#3b1410" },
  arms: { L: { e: [-0.2, 0.32], h: [-0.14, 0.6], hr: 1.7 }, R: { e: [0.2, 0.32], h: [0.14, 0.6], hr: 1.7 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead, INK, f }) => {
    // little brown tufts sticking out under the beanie at the sides
    let s = ""; for (const k of [-1, 1]) { const pts = [[hx + k * a * 0.9, hy - b * 0.25], [hx + k * a * 1.12, hy - b * 0.12], [hx + k * a * 1.04, hy + b * 0.02], [hx + k * a * 1.14, hy + b * 0.08], [hx + k * a * 0.92, hy + b * 0.12]]; s += `<path d="${spline(pts, true)}" fill="#7a4a2a" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/>`; }
    return s;
  },
  hairOver: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // striped knit beanie with a turned-up cuff and a fat pompom
    const dome = []; for (let i = 0; i <= 12; i++) dome.push(ph(rad(184 + i * 14.3), 1.07 + 0.02 * Math.sin(i)));
    const edge = [[hx + a * 1.08, hy - b * 0.28], [hx, hy - b * 0.34], [hx - a * 1.08, hy - b * 0.28]];
    const id = "rb" + Math.round(hx * 10 + hy);
    let s = `<clipPath id="${id}"><path d="${spline(dome, false)} L${f(edge[0][0])},${f(edge[0][1])} L${f(edge[2][0])},${f(edge[2][1])}Z"/></clipPath>`;
    s += `<path d="${spline(dome, false)} L${f(edge[0][0])},${f(edge[0][1])} L${f(edge[2][0])},${f(edge[2][1])}Z" fill="${KNIT}"/>`;
    s += `<g clip-path="url(#${id})">`; for (let k = 0; k < 4; k++) s += `<rect x="${f(hx - a * 1.2)}" y="${f(hy - b * (1.02 - k * 0.2))}" width="${f(a * 2.4)}" height="${f(b * 0.09)}" fill="#f4f1ea"/>`; s += `</g>`;
    s += `<path d="${spline(dome, false)} L${f(edge[0][0])},${f(edge[0][1])} L${f(edge[2][0])},${f(edge[2][1])}Z" fill="none" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    // cuff (ribbed band)
    s += `<path d="M${f(hx - a * 1.14)},${f(hy - b * 0.18)} Q${f(hx)},${f(hy - b * 0.3)} ${f(hx + a * 1.14)},${f(hy - b * 0.18)} L${f(hx + a * 1.1)},${f(hy - b * 0.42)} Q${f(hx)},${f(hy - b * 0.54)} ${f(hx - a * 1.1)},${f(hy - b * 0.42)}Z" fill="${darken(KNIT, 0.12)}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
    for (let i = -6; i <= 6; i++) s += `<path d="M${f(hx + i * a * 0.16)},${f(hy - b * (0.44 - 0.0025 * i * i))} v${f(b * 0.2)}" stroke="${darken(KNIT, 0.4)}" stroke-width="${f(lwHead * 0.3)}"/>`;
    // pompom
    const pc = ph(rad(270), 1.18); const pp = []; for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2, r = a * 0.27 * (1 + 0.1 * Math.sin(i * 3.3)); pp.push([pc[0] + r * Math.cos(t), pc[1] - a * 0.12 + r * Math.sin(t)]); }
    s += `<path d="${spline(pp, true)}" fill="#f4f1ea" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<g fill="#f07a7a" opacity="0.45"><ellipse cx="${f(hx - 0.3 * W)}" cy="${f(hy + 0.2 * H)}" rx="${f(0.07 * W)}" ry="${f(0.04 * W)}"/><ellipse cx="${f(hx + 0.3 * W)}" cy="${f(hy + 0.2 * H)}" rx="${f(0.07 * W)}" ry="${f(0.04 * W)}"/></g><path d="M${f(hx - 0.02 * W)},${f(hy + 0.16 * H)} q${f(0.02 * W)},${f(0.025 * W)} ${f(0.04 * W)},0" fill="none" stroke="#b9785a" stroke-width="${f(0.016 * W)}" stroke-linecap="round"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    const c = P.cloth; let s = "";
    // quilted puffer: curved horizontal baffles
    for (let k = 1; k < 6; k++) { const y = torsoTop + k * 0.17 * torsoH; s += `<path d="M${f(-2 * W)},${f(y)} Q0,${f(y + 0.05 * W)} ${f(2 * W)},${f(y)}" fill="none" stroke="${darken(c, 0.35)}" stroke-width="${f(lwBody * 0.6)}"/>`; s += `<path d="M${f(-0.6 * W)},${f(y - 0.05 * torsoH)} Q0,${f(y - 0.03 * torsoH)} ${f(0.6 * W)},${f(y - 0.05 * torsoH)}" fill="none" stroke="${lighten(c, 0.35)}" stroke-width="${f(lwBody * 0.35)}" opacity="0.6"/>`; }
    // zip + pull
    s += `<path d="M0,${f(torsoTop)} V${f(torsoBottom + 20)}" stroke="#cfd6dc" stroke-width="${f(lwBody * 0.7)}"/>`;
    s += `<rect x="${f(-0.025 * W)}" y="${f(torsoTop + 0.12 * torsoH)}" width="${f(0.05 * W)}" height="${f(0.1 * W)}" rx="${f(0.02 * W)}" fill="#cfd6dc" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    // chest patch: small yellow star badge
    s += `<path d="M${f(0.22 * W)},${f(torsoTop + 0.2 * torsoH)} l${f(0.025 * W)},${f(0.05 * W)} l${f(0.055 * W)},0 l${f(-0.045 * W)},${f(0.035 * W)} l${f(0.02 * W)},${f(0.055 * W)} l${f(-0.055 * W)},${f(-0.035 * W)} l${f(-0.055 * W)},${f(0.035 * W)} l${f(0.02 * W)},${f(-0.055 * W)} l${f(-0.045 * W)},${f(-0.035 * W)} l${f(0.055 * W)},0Z" fill="#f6c21c" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    // ribbed hem
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.08 * torsoH)}" width="${f(4 * W)}" height="${f(0.1 * torsoH)}" fill="${darken(c, 0.25)}"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, lwBody, INK, f, darken, P }) => `<path d="M${f(-0.26 * W)},${f(torsoTop - 0.08 * W)} Q0,${f(torsoTop + 0.06 * W)} ${f(0.26 * W)},${f(torsoTop - 0.08 * W)} L${f(0.26 * W)},${f(torsoTop + 0.05 * W)} Q0,${f(torsoTop + 0.16 * W)} ${f(-0.26 * W)},${f(torsoTop + 0.05 * W)}Z" fill="${darken(P.cloth, 0.12)}" stroke="${INK}" stroke-width="${f(lwBody * 0.8)}" stroke-linejoin="round"/>`,
};

// ------------------------------------------------------------------ ABEL
const CARD = "#5b3a78", GREY = "#cfcbd2";
export const abel = {
  name: "Abel", headW: 262, headH: 246, chinTaper: -0.16, chinDrop: 0.07, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.78, 0.98, 1.1, 1.18, 1.12, 0.92], torsoH: 236, leg: 164, stance: 0.2, knee: 0.014,
  skin: "#6e4630", cloth: CARD, shoe: "#6a3e22", sole: "#2a160c",
  glasses: { color: "#c9962c" },
  eyes: { style: "solid", sp: 0.17, y: 0.48, browY: 0.37, browLen: 0.19, browT: 0.06, browCol: GREY, mw: 0.15, mt: 0.034, mouthY: 0.7, mouthCol: "#2a0f0f", line: "#140c10" },
  arms: { L: { e: [-0.26, 0.36], h: [-0.08, 0.66], hr: 1.6 }, R: { e: [0.26, 0.36], h: [0.08, 0.66], hr: 1.6 } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // short grey hair cap with a receding hairline + grey sideburns
    const outer = []; for (let i = 0; i <= 14; i++) outer.push(ph(rad(176 + i * (188 / 14)), 1.07 + 0.025 * Math.sin(i * 2.9)));
    const inner = []; for (let i = 14; i >= 0; i--) { const d = 176 + i * (188 / 14); const k = 0.83 - 0.08 * Math.sin(rad((d - 176) * 180 / 188)); inner.push(ph(rad(d), d < 205 || d > 335 ? 0.95 : k)); }
    let s = `<path d="${spline(outer, false)} L${inner.map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="${GREY}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 18; i++) { const d = 190 + i * 9; const p = ph(rad(d), 0.97); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(a * 0.025)}" fill="#a8a3ad"/>`; }
    return s;
  },
  hairOver: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // neat grey goatee around the chin + short mustache
    const g = [ph(rad(60), 0.62), ph(rad(75), 0.98), ph(rad(90), 1.06), ph(rad(105), 0.98), ph(rad(120), 0.62), ph(rad(105), 0.7), ph(rad(90), 0.78), ph(rad(75), 0.7)];
    let s = `<path d="${spline(g, true)}" fill="${GREY}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/>`;
    const my = hy - b + 0.62 * 2 * b; s += `<path d="M${f(hx - a * 0.26)},${f(my + b * 0.02)} Q${f(hx)},${f(my - b * 0.1)} ${f(hx + a * 0.26)},${f(my + b * 0.02)} Q${f(hx)},${f(my + b * 0.02)} ${f(hx - a * 0.26)},${f(my + b * 0.02)}Z" fill="${GREY}" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<g stroke="#4a2c1e" stroke-width="${f(0.012 * W)}" fill="none" stroke-linecap="round" opacity="0.85"><path d="M${f(hx - 0.1 * W)},${f(hy - 0.3 * H)} h${f(0.2 * W)}"/><path d="M${f(hx - 0.36 * W)},${f(hy + 0.0 * H)} q${f(-0.03 * W)},${f(0.06 * W)} 0,${f(0.1 * W)}"/><path d="M${f(hx + 0.36 * W)},${f(hy + 0.0 * H)} q${f(0.03 * W)},${f(0.06 * W)} 0,${f(0.1 * W)}"/></g>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    const c = P.cloth; let s = "";
    // white shirt V + collar points
    s += `<path d="M${f(-0.18 * W)},${f(torsoTop - 8)} L${f(0)},${f(torsoTop + 0.4 * torsoH)} L${f(0.18 * W)},${f(torsoTop - 8)}Z" fill="#f1ede4" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (const k of [-1, 1]) s += `<path d="M${f(k * 0.02 * W)},${f(torsoTop + 0.02 * torsoH)} L${f(k * 0.17 * W)},${f(torsoTop + 0.1 * torsoH)} L${f(k * 0.15 * W)},${f(torsoTop - 6)}Z" fill="#ffffff" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}" stroke-linejoin="round"/>`;
    // cardigan edges, buttons, pockets with a pencil
    for (const k of [-1, 1]) s += `<path d="M${f(k * 0.18 * W)},${f(torsoTop - 8)} L${f(k * 0.02 * W)},${f(torsoTop + 0.4 * torsoH)} V${f(torsoBottom + 20)}" fill="none" stroke="${darken(c, 0.45)}" stroke-width="${f(lwBody * 0.8)}"/>`;
    for (const k of [0.5, 0.66, 0.82]) s += `<circle cx="${f(0.07 * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.03 * W)}" fill="#e2b13c" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    for (const k of [-1, 1]) s += `<rect x="${f(k > 0 ? 0.16 * W : -0.42 * W)}" y="${f(torsoTop + 0.62 * torsoH)}" width="${f(0.26 * W)}" height="${f(0.2 * torsoH)}" rx="${f(0.03 * W)}" fill="${darken(c, 0.1)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<rect x="${f(-0.34 * W)}" y="${f(torsoTop + 0.5 * torsoH)}" width="${f(0.035 * W)}" height="${f(0.16 * torsoH)}" fill="#f6c21c" stroke="${INK}" stroke-width="${f(lwBody * 0.35)}"/>`;
    // knit rib hem
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.08 * torsoH)}" width="${f(4 * W)}" height="${f(0.1 * torsoH)}" fill="${darken(c, 0.18)}"/>`;
    for (let i = -12; i <= 12; i++) s += `<path d="M${f(i * 0.05 * W)},${f(torsoBottom - 0.08 * torsoH)} v${f(0.1 * torsoH)}" stroke="${darken(c, 0.4)}" stroke-width="${f(lwBody * 0.3)}"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, lwBody, INK, f }) => `<path d="M0,${f(torsoTop + 0.03 * W)} L${f(-0.13 * W)},${f(torsoTop - 0.03 * W)} L${f(-0.13 * W)},${f(torsoTop + 0.09 * W)}Z M0,${f(torsoTop + 0.03 * W)} L${f(0.13 * W)},${f(torsoTop - 0.03 * W)} L${f(0.13 * W)},${f(torsoTop + 0.09 * W)}Z" fill="#e2a82c" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}" stroke-linejoin="round"/><circle cx="0" cy="${f(torsoTop + 0.03 * W)}" r="${f(0.035 * W)}" fill="#c98a1c" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`,
};
export const CHARS5 = [elena, rui, abel];
