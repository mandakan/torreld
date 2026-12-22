#!/usr/bin/env node
// Compares every pack's text with the pages its references link to and lists
// the runs of words they share. Needs the network, so it is run by hand before
// a pull request that adds or rewrites a pack, never in CI.
//
//   node scripts/source-overlap.mjs            all packs
//   node scripts/source-overlap.mjs draw       one pack
//
// A run of FAIL words or more outside a source's own title fails. Shorter runs
// are listed to be read: most are common phrases. A page that cannot be read
// (a paywall, a 403, a book) is listed as unread; this script says nothing
// about it, and CLAUDE.md "Licensing and attribution" still holds.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const SHOW = 6;
const FAIL = 10;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv[2];

function loadPacks() {
  const packs = [];
  const ctx = { registerPack: (p) => packs.push(p) };
  ctx.window = ctx;
  ctx.TORRELD = { registerPack: ctx.registerPack };
  vm.createContext(ctx);
  const dir = path.join(root, "src", "packs");
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort()) {
    vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f });
  }
  return packs;
}

function plain(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ");
}

function words(text) {
  return plain(text).toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
}

// Every string a shooter reads, with the path to it. Links are left out.
function strings(pack) {
  const out = [];
  (function walk(v, p) {
    if (typeof v === "string") {
      if (!/\.url$/.test(p)) out.push({ where: pack.id + p, title: /\.(src|ref)$/.test(p), w: words(v) });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, p + "[" + i + "]"));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) walk(v[k], p + "." + k);
  })(pack.data, "");
  return out;
}

function links(pack) {
  const urls = new Set();
  JSON.stringify(pack.data.references || {}).replace(/https?:\/\/[^\s"\\<>]+/g, (u) => urls.add(u));
  return [...urls];
}

async function read(url) {
  try {
    const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(25000) });
    if (!res.ok) return { error: "HTTP " + res.status };
    const w = words(await res.text());
    return w.length < 200 ? { error: "no readable text (" + w.length + " words)" } : { w };
  } catch (e) {
    return { error: String(e.message || e) };
  }
}

function shared(text, grams) {
  const runs = [];
  let run = null;
  for (let i = 0; i + SHOW <= text.length; i++) {
    if (grams.has(text.slice(i, i + SHOW).join(" "))) {
      if (run && run.end === i + SHOW - 1) run.end = i + SHOW;
      else runs.push((run = { start: i, end: i + SHOW }));
    }
  }
  return runs.map((r) => text.slice(r.start, r.end));
}

const packs = loadPacks().filter((p) => !only || p.id === only);
if (!packs.length) {
  console.error("source-overlap: no pack called " + only);
  process.exit(2);
}

const pages = new Map();
let failed = 0;
let listed = 0;
const unread = new Set();

for (const pack of packs) {
  const text = strings(pack);
  for (const url of links(pack)) {
    if (!pages.has(url)) {
      pages.set(url, await read(url));
      await new Promise((r) => setTimeout(r, 500));
    }
    const page = pages.get(url);
    if (page.error) {
      unread.add(url + "  (" + page.error + ")");
      continue;
    }
    if (!page.grams) {
      page.grams = new Set();
      for (let i = 0; i + SHOW <= page.w.length; i++) page.grams.add(page.w.slice(i, i + SHOW).join(" "));
    }
    for (const s of text) {
      for (const run of shared(s.w, page.grams)) {
        const bad = run.length >= FAIL && !s.title;
        if (bad) failed++;
        listed++;
        console.log((bad ? "FAIL " : "read ") + "[" + run.length + " words] " + s.where + "\n       \"" + run.join(" ") + "\"\n       " + url);
      }
    }
  }
}

if (unread.size) {
  console.log("\nunread, not checked:");
  for (const u of unread) console.log("  " + u);
}
console.log("\nsource-overlap: " + (pages.size - unread.size) + " pages read, " + unread.size + " unread, " + listed + " shared runs listed, " + failed + " of " + FAIL + " words or more");
process.exit(failed ? 1 : 0);
