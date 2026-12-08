// YouTube branding: profile picture (800x800) + channel banner (2560x1440, safe area 1546x423 centred) with mascot Pip.
// usage: node brand.mjs [outDir]   -> pip_sheet.png, youtube_profile.png, youtube_banner.png
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path";
import { buildCharacter } from "./rig/char.js";
import { pip } from "./rig/defsBrand.js";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const OUT = process.argv[2] || "out/brand"; fs.mkdirSync(OUT, { recursive: true });
const TITLE = process.env.BRAND_TITLE || "WHAT IF?";
const TAG = process.env.BRAND_TAG || "The world's wildest what-ifs, animated";

// seeded random for stars
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const stars = (W, H, n, maxR = 2.4) => { let s = ""; for (let i = 0; i < n; i++) { const r = 0.5 + rnd() ** 3 * maxR, o = 0.35 + rnd() * 0.65; s += `<circle cx="${(rnd() * W).toFixed(1)}" cy="${(rnd() * H).toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}"/>`; } return s; };
const sparkle = (x, y, r, c = "#fff6c8") => `<path d="M${x},${y - r} Q${x + r * 0.14},${y - r * 0.14} ${x + r},${y} Q${x + r * 0.14},${y + r * 0.14} ${x},${y + r} Q${x - r * 0.14},${y + r * 0.14} ${x - r},${y} Q${x - r * 0.14},${y - r * 0.14} ${x},${y - r}Z" fill="${c}"/>`;

// tiny cartoon Earth (ink outline, ocean gradient, continents, ice caps, glow)
const earth = (id, cx, cy, r) => `
<defs><radialGradient id="${id}o" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stop-color="#7fd6ff"/><stop offset="0.55" stop-color="#2f8fe0"/><stop offset="1" stop-color="#174a9a"/></radialGradient>
<radialGradient id="${id}g"><stop offset="0.6" stop-color="#7fd6ff" stop-opacity="0.55"/><stop offset="1" stop-color="#7fd6ff" stop-opacity="0"/></radialGradient>
<clipPath id="${id}c"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>
<circle cx="${cx}" cy="${cy}" r="${r * 1.45}" fill="url(#${id}g)"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}o)"/>
<g clip-path="url(#${id}c)" stroke="#1d1418" stroke-width="${(r * 0.04).toFixed(1)}" stroke-linejoin="round">
 <path d="M${cx - r * 0.75},${cy - r * 0.45} q${r * 0.3},${-r * 0.3} ${r * 0.62},${-r * 0.12} q${r * 0.18},${r * 0.22} ${-r * 0.05},${r * 0.42} q${r * 0.2},${r * 0.25} ${-r * 0.1},${r * 0.55} q${-r * 0.3},${r * 0.05} ${-r * 0.38},${-r * 0.3} q${-r * 0.2},${-r * 0.2} ${-r * 0.09},${-r * 0.55}Z" fill="#5cc25a"/>
 <path d="M${cx + r * 0.2},${cy - r * 0.1} q${r * 0.35},${-r * 0.15} ${r * 0.6},${r * 0.1} q${r * 0.1},${r * 0.35} ${-r * 0.15},${r * 0.55} q${-r * 0.25},${r * 0.1} ${-r * 0.35},${-r * 0.2} q${-r * 0.12},${-r * 0.25} ${-r * 0.1},${-r * 0.45}Z" fill="#7ccf4a"/>
 <path d="M${cx - r},${cy - r * 0.86} H${cx + r} V${cy - r * 1.2} H${cx - r}Z" fill="#f4fbff"/>
 <path d="M${cx - r},${cy + r * 0.88} H${cx + r} V${cy + r * 1.2} H${cx - r}Z" fill="#f4fbff"/>
</g>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1d1418" stroke-width="${(r * 0.07).toFixed(1)}"/>
<ellipse cx="${cx - r * 0.38}" cy="${cy - r * 0.42}" rx="${r * 0.22}" ry="${r * 0.12}" fill="#fff" opacity="0.6" transform="rotate(-30 ${cx - r * 0.38} ${cy - r * 0.42})"/>`;

let ringN = 0;
const ringed = (cx, cy, r, c1, c2) => { const id = "rg" + ringN++, ring = `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.9}" ry="${r * 0.45}" fill="none" stroke="#1d1418" stroke-width="${r * 0.22}"/><ellipse cx="${cx}" cy="${cy}" rx="${r * 1.9}" ry="${r * 0.45}" fill="none" stroke="${c2}" stroke-width="${r * 0.12}"/>`;
  return `<defs><clipPath id="${id}"><rect x="${cx - r * 3}" y="${cy}" width="${r * 6}" height="${r * 3}"/></clipPath></defs>
<g transform="rotate(-16 ${cx} ${cy})">${ring}</g>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c1}" stroke="#1d1418" stroke-width="${r * 0.08}"/>
<path d="M${cx - r * 0.9},${cy - r * 0.25} q${r * 0.9},${r * 0.2} ${r * 1.8},0" fill="none" stroke="${c2}" stroke-width="${r * 0.12}" opacity="0.7"/>
<ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.5}" rx="${r * 0.2}" ry="${r * 0.1}" fill="#fff" opacity="0.5"/>
<g transform="rotate(-16 ${cx} ${cy})"><g clip-path="url(#${id})">${ring}</g></g>`; };

// mascot, posed: R hand waving, L hand palm up holding Earth
const C = buildCharacter({ ...pip, mood: "laugh", noShadow: true }, "pip");
const hand = C.hands.L;
const mascot = (tx, ty, s, id) => `<g transform="translate(${tx},${ty}) scale(${s})"><defs>${C.defs}</defs>${C.body}${earth(id, hand[0], hand[1] - 62, 58)}</g>`;
const outline = (txt, x, y, size, fill, anchor = "start", sw = 0.16) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${size}" fill="${fill}" stroke="#1d1418" stroke-width="${size * sw}" stroke-linejoin="round" paint-order="stroke">${txt}</text>`;

const pages = [];
// 1) character sheet (moods)
{
  const W = 1800, H = 1100; let body = "";
  body += mascot(420, 1000, 1.05, "e0");
  ["smile", "happy", "laugh", "shock", "worry", "deadpan"].forEach((m, j) => {
    const r = buildCharacter({ ...pip, mood: m, noShadow: true }, "m" + j);
    const cx = 950 + (j % 3) * 280, cy = 330 + Math.floor(j / 3) * 420;
    body += `<g transform="translate(${cx},${cy}) scale(0.62) translate(${-r.hx},${-r.hy})"><defs>${r.defs}</defs>${r.body}</g>`;
  });
  pages.push(["pip_sheet.png", W, H, `<rect width="${W}" height="${H}" fill="#d8dfeb"/><text x="420" y="1080" text-anchor="middle" font-family="Arial" font-weight="900" font-size="44" fill="#1d1418">Pip</text>${body}`]);
}
// 2) profile picture 800x800 (shown as a circle: keep everything important inside r~360)
{
  const W = 800; seed = 11;
  const bg = `<defs><radialGradient id="pbg" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#5a3fa8"/><stop offset="0.55" stop-color="#2a2366"/><stop offset="1" stop-color="#0e0f2e"/></radialGradient>
  <radialGradient id="phalo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffcf6a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${W}" fill="url(#pbg)"/>${stars(W, W, 140)}
  <circle cx="400" cy="330" r="300" fill="url(#phalo)"/>
  ${ringed(640, 170, 34, "#f29a5a", "#ffd9a0")}${sparkle(150, 190, 22)}${sparkle(660, 560, 14, "#a8f0ff")}${sparkle(120, 540, 12)}`;
  // waist-up framing: head top ~ C.top - beanie, torso bottom = C.torsoTop + torsoH
  pages.push(["youtube_profile.png", W, W, bg + mascot(425, 950, 1.1, "e1")]);
}
// 3) banner 2560x1440 (safe area x 507-2053, y 508-931)
{
  const W = 2560, H = 1440; seed = 23;
  let s = `<defs><linearGradient id="bbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1f66"/><stop offset="0.5" stop-color="#1a1848"/><stop offset="1" stop-color="#0b0c24"/></linearGradient>
  <radialGradient id="sun"><stop offset="0" stop-color="#fff6c8"/><stop offset="0.25" stop-color="#ffd25a"/><stop offset="0.55" stop-color="#ff8a2a" stop-opacity="0.55"/><stop offset="1" stop-color="#ff5a2a" stop-opacity="0"/></radialGradient>
  <linearGradient id="trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fd6ff" stop-opacity="0"/><stop offset="1" stop-color="#7fd6ff" stop-opacity="0.75"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#bbg)"/>${stars(W, H, 520, 2.8)}`;
  // sun glowing at the far left, orbit arcs, Earth flung out to the right with a speed trail
  s += `<circle cx="120" cy="720" r="620" fill="url(#sun)"/><circle cx="120" cy="720" r="190" fill="#ffd25a" stroke="#1d1418" stroke-width="10"/><circle cx="120" cy="720" r="150" fill="#ffe58a" opacity="0.7"/>`;
  for (const [r, o] of [[520, 0.22], [760, 0.16], [1040, 0.12]]) s += `<circle cx="120" cy="720" r="${r}" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="14 18" opacity="${o}"/>`;
  s += `<path d="M1980,180 Q2140,230 2330,330 L2322,346 Q2130,252 1976,196Z" fill="url(#trail)" transform="translate(-420,-40) rotate(180 2155 262)"/><circle cx="1570" cy="150" r="16" fill="#e8fbff" stroke="#1d1418" stroke-width="5"/>`;
  s += ringed(2330, 330, 70, "#9a7ae0", "#e0d0ff") + ringed(820, 1220, 46, "#f29a5a", "#ffd9a0");
  s += sparkle(980, 420, 26) + sparkle(1500, 380, 18, "#a8f0ff") + sparkle(700, 1020, 16) + sparkle(2440, 1100, 20, "#a8f0ff");
  // title + tagline inside the safe area (left half)
  s += outline(TITLE, 540, 715, 176, "#ffd25a", "start", 0.14);
  s += outline(TAG, 548, 812, 46, "#ffffff", "start", 0.16);
  // mascot: waist-up in the safe area, right side
  s += `<g>${mascot(1875, 1080, 0.78, "e3")}</g>`;
  if (process.env.BRAND_SAFE) s += `<rect x="507" y="508" width="1546" height="423" fill="none" stroke="#ff2a6a" stroke-width="4" stroke-dasharray="20 12"/>`;
  pages.push(["youtube_banner.png", W, H, s]);
}

const b = await chromium.launch();
for (const [name, W, H, inner] of pages) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`;
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`); await p.screenshot({ path: path.join(OUT, name) }); await p.close();
  console.log("wrote", path.join(OUT, name));
}
await b.close();
console.log("top", C.top.toFixed(0), "torsoTop", C.torsoTop.toFixed(0), "handL", C.hands.L.map((v) => v.toFixed(0)).join(","), "handR", C.hands.R.map((v) => v.toFixed(0)).join(","));
