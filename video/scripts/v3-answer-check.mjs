#!/usr/bin/env node
// Usage: v3-answer-check.mjs <transcript.txt>  -> prints OK (exit 0) if Claude's answer names products/27 and price null.
import fs from "node:fs";
const t = fs.readFileSync(process.argv[2], "utf8");
const ok = /\b27\b/.test(t) && /price/i.test(t) && /null/i.test(t);
console.log(ok ? "OK" : "FAIL: answer must cite 27, price and null");
process.exit(ok ? 0 : 1);
