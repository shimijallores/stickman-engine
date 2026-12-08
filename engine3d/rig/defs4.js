// LIGHTHOUSE cast — three NEW characters drawn from scratch for "The Lighthouse's Last Light".
// Design brief (CHARACTER-BIBLE):
//  EZRA  — old keeper. Tallest, thin. Long narrow oval head with a pointed chin, bald dome with white side tufts,
//          big white cloud beard + mustache, thick white brows, pale skin. Bottle-green cable-knit roll-neck sweater,
//          brass whistle on a cord, rib hem, brown boots. Signature prop: oil can.
//  PIP   — apprentice kid. Smallest. Wide round head, deep brown skin, freckles, big ring eyes, short dark bangs under a
//          bright yellow raincoat hood. Yellow oilskin with horn toggles + pocket flaps + reflective stripe, red boots.
//          Signature prop: matchbox.
//  BO    — ship captain. Stout and broad, pear head with a wide jaw, thick black curly beard, teal sou'wester rain hat,
//          burgundy double-breasted pea coat with brass buttons, black boots. Signature prop: ship's wheel.
// Silhouettes: tall/thin vs. small/round vs. wide/stout. Colours: green, yellow, burgundy+teal against storm-blue night.
import { INK, lighten, darken, spline, f } from "./char.js";
const J = (s1, s2) => s1 + s2.replace(/^M/, " L") + "Z";

// ------------------------------------------------------------------ EZRA
const BEARD = "#f3f1ea", BEARD_SH = "#c9c6d6";
export const ezra = {
  name: "Ezra", headW: 210, headH: 290, chinTaper: 0.26, chinDrop: 0.06, overlap: 0.11, faceShift: 0.02,
  torsoProfile: [0.6, 0.76, 0.78, 0.74, 0.7, 0.62], torsoH: 288, leg: 236, stance: 0.13, knee: -0.012,
  skin: "#efc6a4", cloth: "#2f6a4c", shoe: "#5a3a22", sole: "#2a1a10",
  eyes: { style: "solid", sp: 0.15, y: 0.47, browY: 0.36, browLen: 0.21, browT: 0.08, browCol: "#f4f3ee", mw: 0.13, mt: 0.032, mouthY: 0.63, mouthCol: "#7a2a2a", rx: 0.055, pr: 0.026,
    mustache: ({ mx, my, W, mouth }) => {
      const y = my - 0.045 * W, w = 0.2 * W;
      return `<path d="M${f(mx)},${f(y - 0.02 * W)} Q${f(mx - 0.1 * W)},${f(y - 0.055 * W)} ${f(mx - w)},${f(y + 0.03 * W)} Q${f(mx - 0.1 * W)},${f(y + 0.05 * W)} ${f(mx)},${f(y + 0.01 * W)} Q${f(mx + 0.1 * W)},${f(y + 0.05 * W)} ${f(mx + w)},${f(y + 0.03 * W)} Q${f(mx + 0.1 * W)},${f(y - 0.055 * W)} ${f(mx)},${f(y - 0.02 * W)}Z" fill="${BEARD}" stroke="${INK}" stroke-width="${f(0.016 * W)}" stroke-linejoin="round"/>`;
    } },
  arms: { L: { e: [-0.16, 0.44], h: [-0.08, 0.86], hr: 1.45 }, R: { e: [0.16, 0.44], h: [0.08, 0.86], hr: 1.45 } },
  hairBack: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // side tufts behind the ears
    let s = "";
    for (const s2 of [-1, 1]) { const c = [hx + s2 * a * 1.0, hy - b * 0.05]; const pts = []; for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2, r = 1 + 0.18 * Math.sin(i * 2.6); pts.push([c[0] + s2 * 0.1 * a + a * 0.24 * r * Math.cos(t), c[1] + b * 0.2 * r * Math.sin(t)]); } s += `<path d="${spline(pts, true)}" fill="${BEARD}" stroke="${INK}" stroke-width="${f(lwHead * 0.7)}" stroke-linejoin="round"/>`; }
    return s;
  },
  hairOver: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // cloud beard: top edge dips under the mouth, outer edge scallops below the chin
    const top = [[hx + a * 0.98, hy + b * 0.02], [hx + a * 0.55, hy + b * 0.3], [hx + a * 0.2, hy + b * 0.46], [hx, hy + b * 0.48], [hx - a * 0.2, hy + b * 0.46], [hx - a * 0.55, hy + b * 0.3], [hx - a * 0.98, hy + b * 0.02]];
    const out = []; for (let i = 0; i <= 12; i++) { const th = rad(178 - i * 14.5); const r = 1.08 + 0.07 * Math.cos(i * 2.2) + (i > 2 && i < 10 ? 0.12 : 0); const s = Math.sin(th), c = Math.cos(th); out.push([hx + a * r * c * (1 - 0.18 * Math.max(0, s)), hy + b * (r * 1.05) * Math.max(0.05, s) + b * 0.06]); }
    const d = spline([...top, ...out], true);
    let s = `<path d="${d}" fill="${BEARD}" stroke="${INK}" stroke-width="${f(lwHead * 0.85)}" stroke-linejoin="round"/>`;
    for (const k of [-0.4, 0, 0.4]) s += `<path d="M${f(hx + k * a)},${f(hy + b * 0.75)} q${f(a * 0.08)},${f(b * 0.16)} ${f(a * 0.02)},${f(b * 0.3)}" fill="none" stroke="${BEARD_SH}" stroke-width="${f(lwHead * 0.35)}" stroke-linecap="round"/>`;
    // shine on the bald dome
    s += `<path d="${spline([ph(rad(232), 0.86), ph(rad(250), 0.9), ph(rad(268), 0.9)], false)}" fill="none" stroke="#fff6e8" stroke-width="${f(lwHead * 0.5)}" stroke-linecap="round" opacity="0.7"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => `<g stroke="#c98a6a" stroke-width="${f(0.01 * W)}" fill="none" stroke-linecap="round" opacity="0.8"><path d="M${f(hx - 0.12 * W)},${f(hy - 0.33 * H)} h${f(0.24 * W)}"/><path d="M${f(hx - 0.09 * W)},${f(hy - 0.3 * H)} h${f(0.18 * W)}"/></g>`,
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    const c = P.cloth; let s = "";
    for (let i = -3; i <= 3; i++) { const x = i * 0.12 * W; s += `<path d="M${f(x)},${f(torsoTop + 0.12 * torsoH)} ${Array.from({ length: 9 }, (_, k) => `Q${f(x + (k % 2 ? 1 : -1) * 0.03 * W)},${f(torsoTop + (0.12 + k * 0.085 + 0.04) * torsoH)} ${f(x)},${f(torsoTop + (0.12 + (k + 1) * 0.085) * torsoH)}`).join(" ")}" fill="none" stroke="${darken(c, 0.3)}" stroke-width="${f(lwBody * 0.5)}"/>`; }
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.1 * torsoH)}" width="${f(4 * W)}" height="${f(0.2 * torsoH)}" fill="${darken(c, 0.14)}" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (let i = -10; i <= 10; i++) s += `<path d="M${f(i * 0.05 * W)},${f(torsoBottom - 0.1 * torsoH)} v${f(0.1 * torsoH)}" stroke="${darken(c, 0.4)}" stroke-width="${f(lwBody * 0.3)}"/>`;
    // whistle cord + brass whistle
    s += `<path d="M${f(-0.2 * W)},${f(torsoTop + 0.06 * torsoH)} Q${f(0.0)},${f(torsoTop + 0.42 * torsoH)} ${f(0.16 * W)},${f(torsoTop + 0.06 * torsoH)}" fill="none" stroke="#d9c9a0" stroke-width="${f(lwBody * 0.45)}"/>`;
    s += `<rect x="${f(-0.06 * W)}" y="${f(torsoTop + 0.3 * torsoH)}" width="${f(0.1 * W)}" height="${f(0.05 * W)}" rx="${f(0.02 * W)}" fill="#e2b13c" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    return s;
  },
  neckLayer: ({ W, torsoTop, lwBody, INK, f, darken, P }) => `<rect x="${f(-0.21 * W)}" y="${f(torsoTop - 0.1 * W)}" width="${f(0.42 * W)}" height="${f(0.16 * W)}" rx="${f(0.06 * W)}" fill="${darken(P.cloth, 0.08)}" stroke="${INK}" stroke-width="${f(lwBody * 0.8)}"/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${f(-0.15 * W + i * 0.05 * W)},${f(torsoTop - 0.08 * W)} v${f(0.12 * W)}" stroke="${darken(P.cloth, 0.38)}" stroke-width="${f(lwBody * 0.3)}"/>`).join(""),
};

// ------------------------------------------------------------------ PIP
const HOOD = "#f6c21c";
export const pip = {
  name: "Pip", headW: 252, headH: 232, chinTaper: 0.02, chinDrop: 0.0, overlap: 0.15, faceShift: -0.02,
  torsoProfile: [0.62, 0.84, 0.94, 0.98, 0.96, 0.82], torsoH: 196, leg: 152, stance: 0.17, knee: 0.012,
  skin: "#8d5a3b", cloth: HOOD, shoe: "#d7362b", sole: "#7a1612",
  eyes: { style: "ring", rx: 0.078, pr: 0.034, lid: 0.0, sp: 0.17, y: 0.56, browY: 0.42, browLen: 0.13, browT: 0.032, browCol: "#1b0f0a", mw: 0.16, mt: 0.034, mouthCol: "#3b1410" },
  arms: { L: { e: [-0.2, 0.3], h: [-0.14, 0.58], hr: 1.6 }, R: { e: [0.2, 0.3], h: [0.14, 0.58], hr: 1.6 } },
  hairBack: ({ a, b, hx, hy, spline, lwHead, INK, f }) => {
    const pts = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2, s = Math.sin(t); pts.push([hx + a * 1.2 * Math.cos(t), hy - b * 0.1 + b * (s < 0 ? 1.24 : 1.05) * s]); }
    return `<path d="${spline(pts, true)}" fill="${darken(HOOD, 0.12)}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
  },
  hairFront: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // bangs
    const bang = []; bang.push(ph(rad(196), 1.0)); for (let i = 0; i <= 8; i++) { const d = 200 + i * 17.5; bang.push(ph(rad(d), i % 2 ? 0.62 : 0.72)); } bang.push(ph(rad(344), 1.0));
    let s = `<path d="${spline([ph(rad(190), 1.02), ph(rad(230), 1.02), ph(rad(270), 1.02), ph(rad(310), 1.02), ph(rad(350), 1.02)], false)} L${bang.slice().reverse().map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="#1b0f0a" stroke="${INK}" stroke-width="${f(lwHead * 0.6)}" stroke-linejoin="round"/>`;
    // hood rim (thick yellow band framing the face)
    const o = [], i2 = []; for (let i = 0; i <= 14; i++) { const d = 160 + i * (220 / 14); o.push(ph(rad(d), 1.16)); i2.push(ph(rad(d), 0.98)); }
    s += `<path d="${spline(o, false)} L${i2.slice().reverse().map((p) => f(p[0]) + "," + f(p[1])).join(" L")}Z" fill="${HOOD}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    s += `<path d="${spline([ph(rad(200), 1.07), ph(rad(250), 1.07), ph(rad(300), 1.07)], false)}" fill="none" stroke="#fff3b0" stroke-width="${f(lwHead * 0.4)}" stroke-linecap="round" opacity="0.8"/>`;
    return s;
  },
  faceExtra: ({ W, H, hx, hy }) => { let s = ""; for (const s2 of [-1, 1]) for (const [dx, dy] of [[0.0, 0.0], [0.05, 0.02], [0.02, 0.05], [0.07, -0.02]]) s += `<circle cx="${f(hx + s2 * (0.22 + dx) * W)}" cy="${f(hy + (0.12 + dy) * H)}" r="${f(0.012 * W)}" fill="#5a3320" opacity="0.8"/>`; return s + `<g fill="#e87a6a" opacity="0.35"><ellipse cx="${f(hx - 0.3 * W)}" cy="${f(hy + 0.15 * H)}" rx="${f(0.06 * W)}" ry="${f(0.035 * W)}"/><ellipse cx="${f(hx + 0.3 * W)}" cy="${f(hy + 0.15 * H)}" rx="${f(0.06 * W)}" ry="${f(0.035 * W)}"/></g>`; },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    let s = `<path d="M0,${f(torsoTop)} V${f(torsoBottom + 20)}" stroke="${darken(HOOD, 0.4)}" stroke-width="${f(lwBody * 0.8)}"/>`;
    for (const k of [0.25, 0.48, 0.71]) s += `<path d="M${f(-0.09 * W)},${f(torsoTop + k * torsoH)} h${f(0.18 * W)}" stroke="#5a3a22" stroke-width="${f(lwBody * 0.5)}"/><rect x="${f(-0.035 * W)}" y="${f(torsoTop + k * torsoH - 0.03 * W)}" width="${f(0.07 * W)}" height="${f(0.06 * W)}" rx="${f(0.025 * W)}" fill="#e8dcc0" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}"/>`;
    s += `<rect x="${f(-2 * W)}" y="${f(torsoBottom - 0.28 * torsoH)}" width="${f(4 * W)}" height="${f(0.07 * torsoH)}" fill="#dfe7ee" stroke="${INK}" stroke-width="${f(lwBody * 0.4)}" opacity="0.9"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.12 * W)},${f(torsoBottom - 0.16 * torsoH)} h${f(s2 * 0.22 * W)} v${f(0.07 * torsoH)} h${f(-s2 * 0.22 * W)}Z" fill="${darken(HOOD, 0.1)}" stroke="${INK}" stroke-width="${f(lwBody * 0.5)}"/>`;
    return s;
  },
};

// ------------------------------------------------------------------ CAPTAIN BO
const HAT = "#2b7a78", BEARD_B = "#17121a";
export const bo = {
  name: "Bo", headW: 258, headH: 236, chinTaper: -0.18, chinDrop: 0.08, overlap: 0.12, faceShift: 0.0,
  torsoProfile: [0.9, 1.12, 1.2, 1.18, 1.08, 0.86], torsoH: 232, leg: 162, stance: 0.22, knee: 0.016,
  skin: "#c98d64", cloth: "#7a2335", shoe: "#141016", sole: "#0b0a0c",
  eyes: { style: "ring", rx: 0.06, pr: 0.028, lid: 0.12, sp: 0.18, y: 0.5, browY: 0.41, browLen: 0.18, browT: 0.07, browCol: "#17121a", mw: 0.17, mt: 0.04, mouthY: 0.7, mouthCol: "#5a1820" },
  arms: { L: { e: [-0.3, 0.34], h: [-0.06, 0.6], front: true, hr: 1.7 }, R: { e: [0.3, 0.34], h: [0.06, 0.6], front: true, hr: 1.7 } },
  hairOver: ({ a, b, hx, hy, ph, rad, spline, lwHead, INK, f }) => {
    // curly black beard around the mouth (mouth hole left open)
    const out = []; for (let i = 0; i <= 14; i++) { const th = rad(176 - i * (172 / 14)); const s = Math.sin(th), c = Math.cos(th); const r = 1.04 + 0.06 * Math.sin(i * 3.1); out.push([hx + a * r * c * (1 + 0.12 * Math.max(0, s)), hy + b * r * Math.max(0.0, s) * 1.12 + b * 0.04]); }
    const top = [[hx + a * 1.0, hy + b * 0.02], [hx + a * 0.6, hy + b * 0.22], [hx + a * 0.3, hy + b * 0.3], [hx, hy + b * 0.28], [hx - a * 0.3, hy + b * 0.3], [hx - a * 0.6, hy + b * 0.22], [hx - a * 1.0, hy + b * 0.02]];
    const my = hy - b + 0.7 * 2 * b, ex = a * 0.3, ey = b * 0.16; const hole = `M${f(hx - ex)},${f(my)} a${f(ex)},${f(ey)} 0 1,0 ${f(2 * ex)},0 a${f(ex)},${f(ey)} 0 1,0 ${f(-2 * ex)},0Z`;
    let s = `<path d="${spline([...top, ...out], true)} ${hole}" fill-rule="evenodd" fill="${BEARD_B}" stroke="${INK}" stroke-width="${f(lwHead * 0.8)}" stroke-linejoin="round"/>`;
    for (let i = 0; i < 9; i++) { const p = out[2 + i]; s += `<path d="M${f(p[0] * 0.92 + hx * 0.08)},${f(p[1] - b * 0.12)} q${f(a * 0.05)},${f(-b * 0.05)} ${f(a * 0.09)},0" fill="none" stroke="#4a3a52" stroke-width="${f(lwHead * 0.3)}" stroke-linecap="round"/>`; }
    // sou'wester: dome + wide drooping brim
    const dome = spline([ph(rad(190), 1.02), ph(rad(225), 1.1), ph(rad(270), 1.16), ph(rad(315), 1.1), ph(rad(350), 1.02)], false);
    const line = [[hx + a * 1.02, hy - b * 0.32], [hx, hy - b * 0.38], [hx - a * 1.02, hy - b * 0.32]];
    s += `<path d="${J(dome, spline(line, false))}" fill="${HAT}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(hx - a * 1.42)},${f(hy - b * 0.12)} Q${f(hx - a * 1.1)},${f(hy - b * 0.42)} ${f(hx)},${f(hy - b * 0.42)} Q${f(hx + a * 1.1)},${f(hy - b * 0.42)} ${f(hx + a * 1.42)},${f(hy - b * 0.12)} Q${f(hx + a * 1.0)},${f(hy - b * 0.24)} ${f(hx)},${f(hy - b * 0.26)} Q${f(hx - a * 1.0)},${f(hy - b * 0.24)} ${f(hx - a * 1.42)},${f(hy - b * 0.12)}Z" fill="${darken(HAT, 0.12)}" stroke="${INK}" stroke-width="${f(lwHead * 0.9)}" stroke-linejoin="round"/>`;
    s += `<path d="${spline([ph(rad(215), 1.05), ph(rad(245), 1.1), ph(rad(270), 1.12)], false)}" fill="none" stroke="${lighten(HAT, 0.45)}" stroke-width="${f(lwHead * 0.45)}" stroke-linecap="round" opacity="0.8"/>`;
    return s;
  },
  clothing: ({ W, torsoTop, torsoBottom, torsoH, lwBody, INK, f, darken, lighten, P }) => {
    const c = P.cloth; let s = `<path d="M${f(-0.14 * W)},${f(torsoTop - 6)} L${f(0.02 * W)},${f(torsoTop + 0.3 * torsoH)} L${f(0.14 * W)},${f(torsoTop - 6)}Z" fill="#e8e2d4" stroke="${INK}" stroke-width="${f(lwBody * 0.6)}"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.13 * W)},${f(torsoTop - 6)} L${f(s2 * 0.42 * W)},${f(torsoTop + 0.2 * torsoH)} L${f(s2 * 0.12 * W)},${f(torsoTop + 0.34 * torsoH)}Z" fill="${lighten(c, 0.1)}" stroke="${INK}" stroke-width="${f(lwBody * 0.7)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(0.12 * W)},${f(torsoTop + 0.3 * torsoH)} L${f(0.12 * W)},${f(torsoBottom + 20)}" stroke="${darken(c, 0.4)}" stroke-width="${f(lwBody * 0.7)}"/>`;
    for (const k of [0.42, 0.6, 0.78]) for (const x of [-0.14, 0.3]) s += `<circle cx="${f(x * W)}" cy="${f(torsoTop + k * torsoH)}" r="${f(0.035 * W)}" fill="#e2b13c" stroke="${INK}" stroke-width="${f(lwBody * 0.45)}"/>`;
    for (const s2 of [-1, 1]) s += `<path d="M${f(s2 * 0.2 * W)},${f(torsoBottom - 0.2 * torsoH)} l${f(s2 * 0.22 * W)},${f(-0.03 * torsoH)}" stroke="${darken(c, 0.45)}" stroke-width="${f(lwBody * 0.7)}" stroke-linecap="round"/>`;
    return s;
  },
};
export const CHARS4 = [ezra, pip, bo];
