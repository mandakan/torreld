#!/usr/bin/env node
// Copy check: every string a pack renders, against the copy rule in CLAUDE.md
// ("Copy"). Two kinds of finding:
//
//   error    a banned phrase or character, in any pack. Fails the run.
//   budget   a string longer than its field allows. Fails the run for a pack
//            that has been through the copy pass; only reported for a pack
//            listed in NOT_YET_TRIMMED.
//
// A machine can catch padding words and length. It cannot tell whether a
// sentence is needed: that is the review in the new-pack skill.
//
//   node scripts/copy-lint.mjs            check src/packs
//   node scripts/copy-lint.mjs --report   also list every budget overrun

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packDir = join(root, "src", "packs");
const report = process.argv.includes("--report");

// Packs written before the copy pass. Remove a pack from this list in the
// change that trims it; never add one.
const NOT_YET_TRIMMED = new Set([
  "draw", "grip-conditioning", "grip-first", "movement", "non-standard-starts",
  "one-hand", "reloads", "stage-planning", "transitions", "trigger-control",
]);

// Words in a field, tags and entities not counted. A budget is a ceiling,
// not a target: most strings should sit well under it.
const BUDGETS = [
  [/^symptom$/, 16],
  [/^share\.tagline$/, 8],
  [/^share\.description$/, 16],
  [/^data\.hero\.lede$/, 45],
  [/^data\.diagnosis\.intro$/, 40],
  [/^data\.diagnosis\.chain\[\]\.body$/, 22],
  [/^data\.diagnosis\.notes\.(can|cant)\.body$/, 28],
  [/^data\.program\.note$/, 48],
  [/^data\.drills\.intro$/, 52],
  [/^data\.drills\.items\[\]\.why$/, 26],
  [/^data\.drills\.items\[\]\.steps\[\]$/, 32],
  [/^data\.drills\.items\[\]\.read\.(gate|biases\[\])\.sign$/, 18],
  [/^data\.drills\.items\[\]\.read\.(gate|biases\[\])\.cause$/, 20],
  [/^data\.drills\.items\[\]\.read\.(gate|biases\[\])\.fix$/, 30],
  [/^data\.evidence\.intro$/, 34],
  [/^data\.evidence\.items\[\]\.body$/, 24],
  [/^data\.evidence\.caveat$/, 36],
  [/^data\.references\.tiers\[\]\.items\[\]\.body$/, 36],
  [/^data\.footer$/, 12],
];

// Padding, reassurance and model tells. Whole words, any case.
const BANNED = [
  "delve", "leverage", "seamless", "seamlessly", "robust", "harness", "unlock", "paradigm",
  "synergy", "holistic", "cutting-edge", "game-changer", "ultimately", "tapestry",
  "multifaceted", "paramount", "state-of-the-art", "crucial", "crucially",
  "that said", "in conclusion", "it's worth noting", "worth noting", "note that",
  "keep in mind", "bear in mind", "remember that", "it is important", "it's important",
  "in order to", "please", "thank you", "thanks", "don't worry", "feel free", "of course",
  "simply", "basically", "essentially", "actually", "really", "very", "quite", "truly",
  "needless to say", "as you can see", "in other words",
];
const bannedRe = new RegExp("(^|[^a-z'-])(" + BANNED.map((w) => w.replace(/[-']/g, "\\$&")).join("|") + ")(?![a-z-])", "i");

function loadPacks() {
  const packs = [];
  for (const f of readdirSync(packDir).filter((f) => f.endsWith(".js")).sort()) {
    new Function("registerPack", readFileSync(join(packDir, f), "utf8"))((p) => packs.push({ file: f, pack: p }));
  }
  return packs;
}

function strings(v, path, out) {
  if (typeof v === "string") out.push({ path, text: v });
  else if (Array.isArray(v)) v.forEach((x) => strings(x, path + "[]", out));
  else if (v && typeof v === "object") for (const k of Object.keys(v)) strings(v[k], path ? path + "." + k : k, out);
  return out;
}

const plain = (t) => t.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
const words = (t) => plain(t).split(/\s+/).filter(Boolean).length;
const skip = (path) => /\.url$|\.links\[\]\.label$|^id$|\.cls$/.test(path);

let errors = 0, overruns = 0, held = 0;
for (const { file, pack } of loadPacks()) {
  const legacy = NOT_YET_TRIMMED.has(pack.id);
  let packOver = 0;
  for (const { path, text } of strings(pack, "", [])) {
    if (skip(path)) continue;
    const where = `${file} ${path}`;
    const say = (kind, msg) => console.log(`${kind}  ${where}\n        ${msg}\n        "${plain(text).replace(/\s+/g, " ").trim().slice(0, 140)}"`);
    if (/[^\x00-\x7F]/.test(text)) { errors++; say("error ", "a character outside ASCII; use an entity or plain punctuation"); }
    if (/--|&mdash;|&ndash;|\.\.\.\./.test(text)) { errors++; say("error ", "a double hyphen or a dash entity"); }
    const m = bannedRe.exec(plain(text));
    if (m) { errors++; say("error ", `"${m[2]}" is padding; cut it`); }
    const budget = BUDGETS.find(([re]) => re.test(path));
    if (budget && words(text) > budget[1]) {
      packOver++;
      if (!legacy) { overruns++; say("budget", `${words(text)} words, the field allows ${budget[1]}`); }
      else if (report) say("legacy", `${words(text)} words, the field allows ${budget[1]}`);
    }
  }
  if (legacy) held += packOver;
  if (legacy && packOver) console.log(`note    ${file}: ${packOver} strings over budget, not yet trimmed`);
}

console.log(`\ncopy-lint: ${errors} banned, ${overruns} over budget, ${held} over budget in packs not yet trimmed`);
process.exit(errors || overruns ? 1 : 0);
