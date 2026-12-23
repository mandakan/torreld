#!/usr/bin/env node
// Copy check: every string a pack renders and every string in the views
// (src/framework/*.js), against the copy rule in CLAUDE.md ("Copy"). Two
// kinds of finding, the second for packs only:
//
//   error    a banned phrase or character, anywhere. Fails the run.
//   budget   a string longer than its field allows. Fails the run, except
//            for the few safety rules listed in SAFETY_ROOM.
//
// A machine can catch padding words and length. It cannot tell whether a
// sentence is needed: that is the review in the new-pack skill.
//
//   node scripts/copy-lint.mjs            check src/packs and src/framework

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packDir = join(root, "src", "packs");

// A string that holds a safety rule may run over its field's budget when the
// rule does not fit: a safety step is never cut to make a number. Each entry
// names the pack, the field, how the string begins and its own ceiling. Add
// one only for a safety rule, and say which in the pull request.
const SAFETY_ROOM = [
  { pack: "movement", path: "data.drills.intro", starts: "Put two or three small marks", max: 64 },
  { pack: "one-hand", path: "data.drills.items[].steps[]", starts: "On the beep, open both thumbs", max: 48 },
];

// Words in a field, tags and entities not counted. A budget is a ceiling,
// not a target: most strings should sit well under it.
const BUDGETS = [
  [/^trains$/, 14],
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

let errors = 0, overruns = 0;
for (const { file, pack } of loadPacks()) {
  for (const { path, text } of strings(pack, "", [])) {
    if (skip(path)) continue;
    const where = `${file} ${path}`;
    const say = (kind, msg) => console.log(`${kind}  ${where}\n        ${msg}\n        "${plain(text).replace(/\s+/g, " ").trim().slice(0, 140)}"`);
    if (/[^\x00-\x7F]/.test(text)) { errors++; say("error ", "a character outside ASCII; use an entity or plain punctuation"); }
    if (/--|&mdash;|&ndash;|\.\.\.\./.test(text)) { errors++; say("error ", "a double hyphen or a dash entity"); }
    const m = bannedRe.exec(plain(text));
    if (m) { errors++; say("error ", `"${m[2]}" is padding; cut it`); }
    const budget = BUDGETS.find(([re]) => re.test(path));
    if (!budget) continue;
    const room = SAFETY_ROOM.find((r) => r.pack === pack.id && r.path === path && plain(text).trim().startsWith(r.starts));
    const max = room ? room.max : budget[1];
    if (words(text) > max) { overruns++; say("budget", `${words(text)} words, the field allows ${max}`); }
  }
}

// The views: string literals, comments left out.
const viewDir = join(root, "src", "framework");
let views = 0;
for (const file of readdirSync(viewDir).filter((f) => f.endsWith(".js")).sort()) {
  const code = readFileSync(join(viewDir, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  code.split("\n").forEach((row, i) => {
    for (const [, dq, sq] of row.matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g)) {
      const text = dq ?? sq;
      views++;
      const m = bannedRe.exec(plain(text));
      const what = m ? `"${m[2]}" is padding; cut it`
        : /[^\x00-\x7F]/.test(text) ? "a character outside ASCII; use an entity or plain punctuation"
        : / -- |&mdash;|&ndash;|\.\.\.\./.test(text) ? "a double hyphen or a dash entity" : null;
      if (what) { errors++; console.log(`error   ${file}:${i + 1}\n        ${what}\n        "${plain(text).trim().slice(0, 140)}"`); }
    }
  });
}
if (!views) { errors++; console.log("error   no strings found in src/framework"); }

console.log(`\ncopy-lint: ${errors} banned, ${overruns} over budget`);
process.exit(errors || overruns ? 1 : 0);
