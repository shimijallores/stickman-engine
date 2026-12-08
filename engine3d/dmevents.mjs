// dump timeline events for the SFX script -> dmvo2/events.json
import fs from "node:fs";
import { T, T_END, WS, WE, tempAt } from "./dmAnim.js";
const ticks = []; let last = null; for (let f = Math.floor(T.temp0 * 30); f <= Math.ceil(T.temp1 * 30) + 2; f++) { const v = tempAt(f / 30); if (v !== last) { ticks.push(+(f / 30).toFixed(3)); last = v; } }
fs.writeFileSync("dmvo2/events.json", JSON.stringify({ T, T_END, WS, WE, ticks }, null, 1)); console.log("events", ticks.length, T_END);
