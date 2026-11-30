// Builds lib/data/valid.json (every 5-letter word accepted as a guess) and answers.json from answers.txt.
// Run after editing answers.txt: node scripts/build-words.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const all = require("an-array-of-english-words");
const answers = readFileSync(new URL("../lib/data/answers.txt", import.meta.url), "utf8").split(/\s+/).filter(Boolean);
const set = new Set(all.filter((w) => /^[a-z]{5}$/.test(w)));
for (const a of answers) set.add(a);
writeFileSync(new URL("../lib/data/valid.json", import.meta.url), JSON.stringify([...set].sort()));
writeFileSync(new URL("../lib/data/answers.json", import.meta.url), JSON.stringify(answers));
console.log("valid words:", set.size, "answers:", answers.length);
