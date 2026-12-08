// Character sheet for the ejected-earth cast: full bodies on one ground line + 5 expressions each -> out/dm_alien.png
import { createRequire } from "node:module"; import fs from "node:fs";
import { buildCharacter } from "./rig/char.js";
import { CHARS6B as CHARS5 } from "./rig/defs6.js";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const W = 2400, H = 1900, GROUND = 1080, XS = [420, 1200, 1980];
let defs = "", body = "";
CHARS5.forEach((C, i) => {
  const r = buildCharacter({ ...C, mood: "smile" }, "full" + i); defs += r.defs;
  body += `<g transform="translate(${XS[i]},${GROUND})">${r.body}</g><text x="${XS[i]}" y="${GROUND + 80}" text-anchor="middle" font-family="Arial" font-weight="900" font-size="52" fill="#1d1418">${C.name}</text>`;
  ["smile", "happy", "shock", "worry", "deadpan"].forEach((m, j) => {
    const rr = buildCharacter({ ...C, mood: m, sweat: m === "worry" ? 1 : 0 }, `h${i}${j}`); defs += rr.defs;
    const cx = XS[i] - 300 + j * 150, cy = 1500, s = 0.42;
    body += `<g transform="translate(${cx},${cy}) scale(${s}) translate(${-rr.hx},${-rr.hy})"><g clip-path="none">${rr.body}</g></g>`;
  });
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs><rect width="${W}" height="${H}" fill="#cfd8e6"/><rect y="${GROUND}" width="${W}" height="4" fill="#8a93a8"/><rect y="1290" width="${W}" height="600" fill="#e9edf3"/>${body}</svg>`;
fs.mkdirSync("out", { recursive: true }); fs.writeFileSync("out/dm_alien.svg", svg);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
await p.setContent(`<html><body style="margin:0">${svg}</body></html>`); await p.screenshot({ path: "out/dm_alien.png" }); await b.close(); console.log("ok");
