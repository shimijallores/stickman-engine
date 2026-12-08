// DOOMSDAY (Earth kicked out) cast: three NEW characters, never used before.
//  OTTO — café owner. Pear-shaped head (narrow bald crown, wide jaw), pale freckled skin, ginger horseshoe fringe + big
//         ginger handlebar moustache, white shirt with rolled sleeves under a cobalt bib apron, big belly. Prop: a coin.
//  MAYA — teenager. Small wide head, warm brown skin, two big afro puffs, lime over-ear headphones, oversized hot-pink
//         puffer parka with a fur-trimmed hood behind her shoulders, yellow boots.
//  NIA  — farmer, 60s. Very wide flat oval head, deep brown skin, short white hair, wide straw sun hat with a red band,
//         olive dungarees with brass buckles over a red gingham shirt, brown work boots.
// Silhouettes: tall + round belly / small + puffy / tall + lean with a wide hat. Colours: cobalt, hot pink + lime, olive + red.
import { INK, lighten, darken, spline, f } from "./char.js";

// ------------------------------------------------------------------ OTTO
const GINGER = "#d2702a";
export const otto = {
  name: "Otto", headW: 236, headH: 254, chinTaper: -0.3, chinDrop: 0.05, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.6, 0.86, 1.08, 1.26, 1.2, 0.96], torsoH: 262, leg: 186, stance: 0.18, knee: 0.012,
  skin: "#f4cdb2", cloth: "#2456b0", shoe: "#1f1a1e", sole: "#0c0a0c",
  eyes: { style: "solid", sp: 0.16, y: 0.47, browY: 0.36, browLen: 0.16, browT: 0.05, browCol: GINGER, mw: 0.15, mt: 0.034, mouthY: 0.74, mouthCol: "#5a1a1a", rx: 0.055, pr: 0.03 },
  arms: { L: { e: [-0.24, 0.4], h: [-0.1, 0.74], hr: 1.5 }, R: { e: [0.24, 0.4], h: [0.1, 0.74], hr: 1.5 } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // bald crown with a shine + ginger horseshoe fringe only at the sides/back
    let s = "";
    for (const k of [-1, 1]) { const pts = [ph(rad(k > 0 ? 345 : 195), 1.03), ph(rad(k > 0 ? 8 : 172), 1.06), ph(rad(k > 0 ? 24 : 156), 1.0), ph(rad(k > 0 ? 18 : 162), 0.86), ph(rad(k > 0 ? 352 : 188), 0.9)]; s += `<path d="${spline(pts, true)}" fill="${GINGER}" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/>`; }
    s += `<ellipse cx="${f(hx - a * 0.32)}" cy="${f(hy - b * 0.7)}" rx="${f(a * 0.2)}" ry="${f(b * 0.07)}" fill="#ffffff" opacity="0.55" transform="rotate(-18 ${f(hx - a * 0.32)} ${f(hy - b * 0.7)})"/>`;
    // ears
    for (const k of [-1, 1]) s += `<ellipse cx="${f(hx + k * a * 1.02)}" cy="${f(hy + b * 0.02)}" rx="${f(a * 0.13)}" ry="${f(b * 0.17)}" fill="#f0bfa0" stroke="${INK}" stroke-width="${f(lwHead * 0.55)}"/>`;
    return s;
  },
  hairOver: ({ a, b, hx, hy, lwHead, INK, f }) => {
    // big ginger handlebar moustache with curled tips
    const my = hy + b * 0.36; let s = "";
    for (const k of [-1, 1]) s += `<path d="M${f(hx)},${f(my - b * 0.02)} Q${f(hx + k * a * 0.3)},${f(my - b * 0.12)} ${f(hx + k * a * 0.52)},${f(my + b * 0.02)} Q${f(hx + k * a * 0.66)},${f(my - b * 0.04)} ${f(hx + k * a * 0.6)},${f(my - b * 0.14)} Q${f(hx + k * a * 0.72)},${f(my + b * 0.06)} ${f(hx + k * a * 0.5)},${f(my + b * 0.1)} Q${f(hx + k * a * 0.26)},${f(my + b * 0.08)} ${f(hx)},${f(my + b * 0.05)}Z" fill="${GINGER}" stroke="${INK}" stroke-width="${f(lwHead * 0.55)}" stroke-linejoin="round"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => { let s = `<g fill="#c8744a" opacity="0.55">`; const fr = [[-0.24, 0.1], [-0.2, 0.14], [-0.28, 0.15], [0.24, 0.1], [0.2, 0.14], [0.28, 0.15], [-0.05, 0.06], [0.05, 0.06]]; for (const [x, y] of fr) s += `<circle cx="${f(hx + x * W)}" cy="${f(hy + y * H)}" r="${f(0.012 * W)}"/>`; return s + `</g><ellipse cx="${f(hx)}" cy="${f(hy + 0.08 * H)}" rx="${f(0.06 * W)}" ry="${f(0.05 * W)}" fill="#e8a084" opacity="0.7"/>`; },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    let s = "";
    // white shirt showing at the shoulders/chest, apron bib + neck strap + pocket with a pen, waist tie
    s += `<path d="M${f(-2 * W)},${f(torsoTop - 10)} H${f(2 * W)} V${f(torsoTop + 0.3 * torsoH)} H${f(-2 * W)}Z" fill="#f2f0ea"/>`;
    s += `<path d="M${f(-0.3 * W)},${f(torsoTop + 0.22 * torsoH)} H${f(0.3 * W)} L${f(0.36 * W)},${f(torsoTop + 0.5 * torsoH)} H${f(-0.36 * W)}Z" fill="${P.cloth}" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/>`;
    for (const k of [-1, 1]) s += `<path d="M${f(k * 0.26 * W)},${f(torsoTop + 0.22 * torsoH)} L${f(k * 0.18 * W)},${f(torsoTop - 6)}" stroke="${darken(P.cloth, 0.2)}" stroke-width="${f(lwBody * 1.2)}" stroke-linecap="round"/>`;
    s += `<rect x="${f(-0.14 * W)}" y="${f(torsoTop + 0.3 * torsoH)}" width="${f(0.28 * W)}" height="${f(0.14 * torsoH)}" rx="${f(0.02 * W)}" fill="${darken(P.cloth, 0.12)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<rect x="${f(0.06 * W)}" y="${f(torsoTop + 0.24 * torsoH)}" width="${f(0.03 * W)}" height="${f(0.12 * torsoH)}" fill="#f2c21c" stroke="${INK}" stroke-width="${f(lwBody * 0.3)}"/>`;
    s += `<path d="M${f(-2 * W)},${f(torsoTop + 0.56 * torsoH)} H${f(2 * W)}" stroke="${darken(P.cloth, 0.35)}" stroke-width="${f(lwBody * 0.8)}"/>`;
    s += `<path d="M${f(0.3 * W)},${f(torsoTop + 0.56 * torsoH)} l${f(0.08 * W)},${f(0.14 * torsoH)} M${f(0.3 * W)},${f(torsoTop + 0.56 * torsoH)} l${f(-0.02 * W)},${f(0.16 * torsoH)}" stroke="${darken(P.cloth, 0.35)}" stroke-width="${f(lwBody * 0.7)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(-0.4 * W)},${f(torsoTop + 0.8 * torsoH)} q${f(0.4 * W)},${f(0.05 * torsoH)} ${f(0.8 * W)},0" fill="none" stroke="${lighten(P.cloth, 0.3)}" stroke-width="${f(lwBody * 0.4)}" opacity="0.6"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, lwBody, INK, f }) => `<path d="M${f(-0.16 * W)},${f(torsoTop - 0.06 * W)} L0,${f(torsoTop + 0.08 * W)} L${f(0.16 * W)},${f(torsoTop - 0.06 * W)} L${f(0.12 * W)},${f(torsoTop + 0.04 * W)} L0,${f(torsoTop + 0.12 * W)} L${f(-0.12 * W)},${f(torsoTop + 0.04 * W)}Z" fill="#ffffff" stroke="${INK}" stroke-width="${f(lwBody * 0.55)}" stroke-linejoin="round"/>`,
};

// ------------------------------------------------------------------ MAYA
const PINK = "#e0457b", PUFF = "#2a1612", LIME = "#9ad42a";
export const maya = {
  name: "Maya", headW: 240, headH: 220, chinTaper: 0.14, chinDrop: 0.02, overlap: 0.13, faceShift: 0.0,
  torsoProfile: [0.74, 1.0, 1.08, 1.1, 1.08, 0.98], torsoH: 214, leg: 168, stance: 0.16, knee: 0.012,
  skin: "#9a6440", cloth: PINK, shoe: "#f2c21c", sole: "#3a2a10",
  eyes: { style: "ring", rx: 0.08, pr: 0.034, lid: 0.0, sp: 0.17, y: 0.55, browY: 0.42, browLen: 0.13, browT: 0.034, browCol: PUFF, mw: 0.14, mt: 0.032, mouthY: 0.76, mouthCol: "#3a0f14", lash: true },
  arms: { L: { e: [-0.22, 0.34], h: [-0.14, 0.62], hr: 1.6 }, R: { e: [0.22, 0.34], h: [0.14, 0.62], hr: 1.6 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead, INK, f }) => {
    // two big afro puffs high on the head + hair mass behind
    let s = ""; for (const k of [-1, 1]) { const cx = hx + k * a * 0.78, cy = hy - b * 0.92, r = a * 0.5; const pts = []; for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; const rr = r * (1 + 0.07 * Math.sin(i * 3.1)); pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); } s += `<path d="${spline(pts, true)}" fill="${PUFF}" stroke="${INK}" stroke-width="${f(lwHead * 0.75)}" stroke-linejoin="round"/>`; s += `<circle cx="${f(cx - k * r * 0.25)}" cy="${f(cy - r * 0.3)}" r="${f(r * 0.18)}" fill="#4a2a22" opacity="0.8"/>`; }
    const pts = []; for (let i = 0; i <= 20; i++) { const t = Math.PI + (i / 20) * Math.PI; pts.push([hx + a * 1.08 * Math.cos(t), hy + b * 1.08 * Math.sin(t) + b * 0.05]); } s += `<path d="${spline(pts, false)}Z" fill="${PUFF}" stroke="${INK}" stroke-width="${f(lwHead * 0.75)}"/>`;
    return s;
  },
  hairOver: ({ a, b, hx, hy, lwHead, INK, f }) => {
    // lime over-ear headphones: band over the top + two big cups
    let s = `<path d="M${f(hx - a * 1.02)},${f(hy - b * 0.05)} Q${f(hx - a * 1.1)},${f(hy - b * 1.32)} ${f(hx)},${f(hy - b * 1.3)} Q${f(hx + a * 1.1)},${f(hy - b * 1.32)} ${f(hx + a * 1.02)},${f(hy - b * 0.05)}" fill="none" stroke="${INK}" stroke-width="${f(lwHead * 2.6)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(hx - a * 1.02)},${f(hy - b * 0.05)} Q${f(hx - a * 1.1)},${f(hy - b * 1.32)} ${f(hx)},${f(hy - b * 1.3)} Q${f(hx + a * 1.1)},${f(hy - b * 1.32)} ${f(hx + a * 1.02)},${f(hy - b * 0.05)}" fill="none" stroke="#2c2a33" stroke-width="${f(lwHead * 1.5)}" stroke-linecap="round"/>`;
    for (const k of [-1, 1]) s += `<rect x="${f(hx + k * a * 1.02 - a * 0.17)}" y="${f(hy - b * 0.28)}" width="${f(a * 0.34)}" height="${f(b * 0.56)}" rx="${f(a * 0.12)}" fill="${LIME}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<g fill="#d0604a" opacity="0.35"><ellipse cx="${f(hx - 0.28 * W)}" cy="${f(hy + 0.16 * H)}" rx="${f(0.06 * W)}" ry="${f(0.035 * W)}"/><ellipse cx="${f(hx + 0.28 * W)}" cy="${f(hy + 0.16 * H)}" rx="${f(0.06 * W)}" ry="${f(0.035 * W)}"/></g>`,
  backLayer: ({ W, torsoTop, lwBody, f, INK }) => {
    // fur-trimmed hood lying behind the shoulders
    let s = `<path d="M${f(-0.46 * W)},${f(torsoTop + 0.06 * W)} Q${f(-0.5 * W)},${f(torsoTop - 0.32 * W)} 0,${f(torsoTop - 0.36 * W)} Q${f(0.5 * W)},${f(torsoTop - 0.32 * W)} ${f(0.46 * W)},${f(torsoTop + 0.06 * W)}Z" fill="${darken(PINK, 0.15)}" stroke="${INK}" stroke-width="${f(lwBody * 0.8)}" stroke-linejoin="round"/>`;
    const fur = []; for (let i = 0; i <= 22; i++) { const t = Math.PI + (i / 22) * Math.PI; const r = 0.5 + 0.035 * (i % 2); fur.push([r * W * Math.cos(t), torsoTop - 0.02 * W + r * 0.7 * W * Math.sin(t)]); }
    s += `<path d="${spline(fur, false)}" fill="none" stroke="#efe4cf" stroke-width="${f(lwBody * 2.6)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    const c = P.cloth; let s = "";
    for (let k = 1; k < 5; k++) { const y = torsoTop + k * 0.2 * torsoH; s += `<path d="M${f(-2 * W)},${f(y)} Q0,${f(y + 0.06 * W)} ${f(2 * W)},${f(y)}" fill="none" stroke="${darken(c, 0.3)}" stroke-width="${f(lwBody * 0.65)}"/>`; }
    s += `<path d="M0,${f(torsoTop)} V${f(torsoBottom + 20)}" stroke="#2c2a33" stroke-width="${f(lwBody * 0.8)}"/>`;
    for (const k of [-1, 1]) s += `<path d="M${f(k * 0.14 * W)},${f(torsoTop + 0.62 * torsoH)} l${f(k * 0.2 * W)},${f(0.06 * torsoH)}" stroke="${darken(c, 0.45)}" stroke-width="${f(lwBody * 0.8)}" stroke-linecap="round"/>`;
    s += `<rect x="${f(-0.36 * W)}" y="${f(torsoTop + 0.16 * torsoH)}" width="${f(0.14 * W)}" height="${f(0.09 * torsoH)}" rx="${f(0.02 * W)}" fill="${LIME}" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, lwBody, INK, f, darken, P }) => `<path d="M${f(-0.24 * W)},${f(torsoTop - 0.1 * W)} Q0,${f(torsoTop + 0.04 * W)} ${f(0.24 * W)},${f(torsoTop - 0.1 * W)} L${f(0.24 * W)},${f(torsoTop + 0.05 * W)} Q0,${f(torsoTop + 0.15 * W)} ${f(-0.24 * W)},${f(torsoTop + 0.05 * W)}Z" fill="${darken(P.cloth, 0.1)}" stroke="${INK}" stroke-width="${f(lwBody * 0.8)}" stroke-linejoin="round"/>`,
};

// ------------------------------------------------------------------ NIA
const STRAW = "#e8c676", OLIVE = "#5f7a2c", GING = "#c8322c";
export const nia = {
  name: "Nia", headW: 282, headH: 204, chinTaper: 0.02, chinDrop: 0.02, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.56, 0.76, 0.8, 0.84, 0.88, 0.78], torsoH: 252, leg: 214, stance: 0.14, knee: 0.01,
  skin: "#4e3024", cloth: OLIVE, shoe: "#6a4224", sole: "#2a160c",
  eyes: { style: "solid", sp: 0.2, y: 0.52, browY: 0.4, browLen: 0.15, browT: 0.04, browCol: "#e8e4dc", mw: 0.16, mt: 0.032, mouthY: 0.74, mouthCol: "#1a0a0a", line: "#120808", rx: 0.05, pr: 0.03 },
  arms: { L: { e: [-0.16, 0.44], h: [-0.08, 0.86], hr: 1.45 }, R: { e: [0.16, 0.44], h: [0.08, 0.86], hr: 1.45 } },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // short white cropped hair visible under the hat brim at the temples
    let s = ""; for (const k of [-1, 1]) { const pts = [ph(rad(k > 0 ? 330 : 210), 1.04), ph(rad(k > 0 ? 355 : 185), 1.05), ph(rad(k > 0 ? 8 : 172), 0.98), ph(rad(k > 0 ? 345 : 195), 0.9)]; s += `<path d="${spline(pts, true)}" fill="#ece8e0" stroke="${INK}" stroke-width="${f(lwHead * 0.55)}" stroke-linejoin="round"/>`; }
    return s;
  },
  hairOver: ({ a, b, hx, hy, spline, lwHead, INK, f }) => {
    // wide straw sun hat: crown + red band + very wide brim (wider than the head) with weave lines
    const by = hy - b * 0.55; let s = "";
    s += `<path d="M${f(hx - a * 0.78)},${f(by)} Q${f(hx - a * 0.8)},${f(by - b * 0.82)} ${f(hx)},${f(by - b * 0.86)} Q${f(hx + a * 0.8)},${f(by - b * 0.82)} ${f(hx + a * 0.78)},${f(by)}Z" fill="${STRAW}" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(hx - a * 0.8)},${f(by - b * 0.02)} Q${f(hx)},${f(by - b * 0.12)} ${f(hx + a * 0.8)},${f(by - b * 0.02)} L${f(hx + a * 0.79)},${f(by - b * 0.2)} Q${f(hx)},${f(by - b * 0.3)} ${f(hx - a * 0.79)},${f(by - b * 0.2)}Z" fill="${GING}" stroke="${INK}" stroke-width="${f(lwHead * 0.5)}"/>`;
    s += `<ellipse cx="${f(hx)}" cy="${f(by + b * 0.02)}" rx="${f(a * 1.62)}" ry="${f(b * 0.2)}" fill="${STRAW}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}"/>`;
    for (let i = 1; i < 4; i++) s += `<ellipse cx="${f(hx)}" cy="${f(by + b * 0.02)}" rx="${f(a * (0.8 + i * 0.2))}" ry="${f(b * (0.08 + i * 0.03))}" fill="none" stroke="#b8924a" stroke-width="${f(lwHead * 0.25)}"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<g stroke="#2a1810" stroke-width="${f(0.01 * W)}" fill="none" stroke-linecap="round" opacity="0.7"><path d="M${f(hx - 0.34 * W)},${f(hy + 0.02 * H)} l${f(-0.04 * W)},${f(0.02 * W)}"/><path d="M${f(hx + 0.34 * W)},${f(hy + 0.02 * H)} l${f(0.04 * W)},${f(0.02 * W)}"/></g><circle cx="${f(hx - 0.42 * W)}" cy="${f(hy + 0.2 * H)}" r="${f(0.022 * W)}" fill="#e2b13c" stroke="#8a6a1a" stroke-width="${f(0.006 * W)}"/><circle cx="${f(hx + 0.42 * W)}" cy="${f(hy + 0.2 * H)}" r="${f(0.022 * W)}" fill="#e2b13c" stroke="#8a6a1a" stroke-width="${f(0.006 * W)}"/>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    let s = "";
    // red gingham shirt on the upper chest, dungaree bib with straps + brass buckles, front pocket
    s += `<path d="M${f(-2 * W)},${f(torsoTop - 10)} H${f(2 * W)} V${f(torsoTop + 0.34 * torsoH)} H${f(-2 * W)}Z" fill="${GING}"/>`;
    for (let i = -8; i <= 8; i++) s += `<path d="M${f(i * 0.06 * W)},${f(torsoTop - 10)} V${f(torsoTop + 0.34 * torsoH)}" stroke="#f4e8e0" stroke-width="${f(0.02 * W)}" opacity="0.6"/>`;
    for (let j = 0; j < 5; j++) s += `<path d="M${f(-2 * W)},${f(torsoTop + j * 0.07 * torsoH)} H${f(2 * W)}" stroke="#f4e8e0" stroke-width="${f(0.02 * W)}" opacity="0.6"/>`;
    s += `<path d="M${f(-0.26 * W)},${f(torsoTop + 0.2 * torsoH)} H${f(0.26 * W)} L${f(0.3 * W)},${f(torsoTop + 0.5 * torsoH)} H${f(-0.3 * W)}Z" fill="${P.cloth}" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/>`;
    for (const k of [-1, 1]) { s += `<path d="M${f(k * 0.2 * W)},${f(torsoTop + 0.22 * torsoH)} L${f(k * 0.16 * W)},${f(torsoTop - 6)}" stroke="${darken(P.cloth, 0.15)}" stroke-width="${f(lwBody * 1.3)}" stroke-linecap="round"/>`; s += `<rect x="${f(k * 0.2 * W - 0.04 * W)}" y="${f(torsoTop + 0.2 * torsoH)}" width="${f(0.08 * W)}" height="${f(0.06 * W)}" rx="${f(0.01 * W)}" fill="#d8a83c" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`; }
    s += `<rect x="${f(-0.12 * W)}" y="${f(torsoTop + 0.3 * torsoH)}" width="${f(0.24 * W)}" height="${f(0.12 * torsoH)}" rx="${f(0.02 * W)}" fill="${darken(P.cloth, 0.1)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<path d="M0,${f(torsoTop + 0.6 * torsoH)} V${f(torsoBottom + 20)}" stroke="${darken(P.cloth, 0.35)}" stroke-width="${f(lwBody * 0.6)}" stroke-dasharray="${f(0.03 * W)} ${f(0.02 * W)}"/>`;
    return s;
  },
};

// ------------------------------------------------------------------ ZEB (the far descendant: a green alien, millions of years later)
//  Inverted-teardrop head (huge cranium, tiny chin), lime-green skin with darker freckle spots, giant glossy black almond eyes,
//  two springy antennae with glowing tips, Maya's lime headphones (an heirloom), cobalt jumpsuit with a pink patch + a tool belt.
const ZG = "#6fcf5a";
export const zeb = {
  name: "Zeb", headW: 256, headH: 296, chinTaper: 0.5, chinDrop: 0.04, overlap: 0.1, faceShift: 0.0,
  torsoProfile: [0.42, 0.56, 0.6, 0.62, 0.66, 0.6], torsoH: 210, leg: 176, stance: 0.12, knee: 0.012,
  skin: ZG, cloth: "#3a4a9a", shoe: "#2c2a33", sole: "#101014",
  eyes: { style: "solid", sp: 0.17, y: 0.52, browY: 0.36, browLen: 0.0, browT: 0.001, browCol: ZG, mw: 0.1, mt: 0.026, mouthY: 0.8, mouthCol: "#1a3a14", rx: 0.05, pr: 0.03 },
  arms: { L: { e: [-0.18, 0.4], h: [-0.1, 0.78], hr: 1.4 }, R: { e: [0.18, 0.4], h: [0.1, 0.78], hr: 1.4 } },
  faceExtra: ({ W, H, hx, hy }) => {
    let s = "";
    for (const k of [-1, 1]) { const cx = hx + k * 0.2 * W, cy = hy + 0.06 * H; s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(0.15 * W)}" ry="${f(0.085 * W)}" transform="rotate(${-k * 28} ${f(cx)} ${f(cy)})" fill="#0c0e14" stroke="#0a1a08" stroke-width="${f(0.012 * W)}"/>`;
      s += `<ellipse cx="${f(cx - k * 0.04 * W)}" cy="${f(cy - 0.03 * W)}" rx="${f(0.035 * W)}" ry="${f(0.022 * W)}" fill="#ffffff" opacity="0.9"/><circle cx="${f(cx + k * 0.05 * W)}" cy="${f(cy + 0.03 * W)}" r="${f(0.012 * W)}" fill="#8af0ff" opacity="0.8"/>`; }
    for (const [x, y] of [[-0.3, -0.3], [-0.24, -0.36], [0.28, -0.32], [0.05, -0.42], [-0.08, -0.38]]) s += `<circle cx="${f(hx + x * W)}" cy="${f(hy + y * H)}" r="${f(0.018 * W)}" fill="#3f9a3a" opacity="0.6"/>`;
    return s;
  },
  hairOver: ({ a, b, hx, hy, lwHead, INK, f }) => {
    let s = "";
    // springy antennae with glowing tips
    for (const k of [-1, 1]) { const x0 = hx + k * a * 0.3, y0 = hy - b * 0.92; s += `<path d="M${f(x0)},${f(y0)} q${f(k * a * 0.1)},${f(-b * 0.25)} ${f(k * a * 0.32)},${f(-b * 0.36)} t${f(k * a * 0.12)},${f(-b * 0.22)}" fill="none" stroke="${INK}" stroke-width="${f(lwHead * 1.6)}" stroke-linecap="round"/><path d="M${f(x0)},${f(y0)} q${f(k * a * 0.1)},${f(-b * 0.25)} ${f(k * a * 0.32)},${f(-b * 0.36)} t${f(k * a * 0.12)},${f(-b * 0.22)}" fill="none" stroke="#4faa3a" stroke-width="${f(lwHead * 0.7)}" stroke-linecap="round"/>`;
      const tx = x0 + k * a * 0.44, ty = y0 - b * 0.58; s += `<circle cx="${f(tx)}" cy="${f(ty)}" r="${f(a * 0.14)}" fill="#d8ff6a" opacity="0.35"/><circle cx="${f(tx)}" cy="${f(ty)}" r="${f(a * 0.085)}" fill="#e8ff8a" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}"/>`; }
    // heirloom lime headphones
    s += `<path d="M${f(hx - a * 1.0)},${f(hy - b * 0.1)} Q${f(hx - a * 1.05)},${f(hy - b * 1.18)} ${f(hx)},${f(hy - b * 1.16)} Q${f(hx + a * 1.05)},${f(hy - b * 1.18)} ${f(hx + a * 1.0)},${f(hy - b * 0.1)}" fill="none" stroke="${INK}" stroke-width="${f(lwHead * 2.4)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(hx - a * 1.0)},${f(hy - b * 0.1)} Q${f(hx - a * 1.05)},${f(hy - b * 1.18)} ${f(hx)},${f(hy - b * 1.16)} Q${f(hx + a * 1.05)},${f(hy - b * 1.18)} ${f(hx + a * 1.0)},${f(hy - b * 0.1)}" fill="none" stroke="#2c2a33" stroke-width="${f(lwHead * 1.3)}" stroke-linecap="round"/>`;
    for (const k of [-1, 1]) s += `<rect x="${f(hx + k * a * 0.98 - a * 0.15)}" y="${f(hy - b * 0.3)}" width="${f(a * 0.3)}" height="${f(b * 0.42)}" rx="${f(a * 0.1)}" fill="#9ad42a" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}"/>`;
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    let s = `<path d="M0,${f(torsoTop)} V${f(torsoBottom + 20)}" stroke="${darken(P.cloth, 0.4)}" stroke-width="${f(lwBody * 0.7)}"/>`;
    s += `<rect x="${f(-0.26 * W)}" y="${f(torsoTop + 0.2 * torsoH)}" width="${f(0.16 * W)}" height="${f(0.16 * W)}" rx="${f(0.02 * W)}" fill="#e0457b" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}" transform="rotate(-8 ${f(-0.18 * W)} ${f(torsoTop + 0.28 * torsoH)})"/>`;
    for (let i = 0; i < 4; i++) s += `<path d="M${f(-0.25 * W + i * 0.04 * W)},${f(torsoTop + 0.21 * torsoH)} v${f(0.03 * W)}" stroke="#f4f1ea" stroke-width="${f(0.008 * W)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoTop + 0.7 * torsoH)}" width="${f(4 * W)}" height="${f(0.09 * torsoH)}" fill="#6a4a2a" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    s += `<rect x="${f(0.1 * W)}" y="${f(torsoTop + 0.68 * torsoH)}" width="${f(0.1 * W)}" height="${f(0.15 * torsoH)}" rx="${f(0.02 * W)}" fill="#c99a3c" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    s += `<circle cx="${f(0.2 * W)}" cy="${f(torsoTop + 0.2 * torsoH)}" r="${f(0.03 * W)}" fill="#5ae8ff" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    return s;
  },
};
export const CHARS6 = [otto, maya, nia];
export const CHARS6B = [zeb, maya, otto];
