// dump timeline events for the SFX script -> esvo/events.json
import fs from "node:fs";
import { T, T_END, WS, WE, CUTS_FOR_SFX } from "./esAnim.js";
fs.writeFileSync("esvo/events.json", JSON.stringify({ T, T_END, WS, WE, cuts: CUTS_FOR_SFX }, null, 1)); console.log("events", T_END);
