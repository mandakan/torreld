// How the page arrives. The page is one file, and on a real connection its
// shell is painted before the script below it has come. This check serves the
// built page in two parts with a pause between them and watches every frame,
// on every kind of view, at a phone and a desktop size:
//
//   - before the script: the empty top bar, and nothing else
//   - after it: the view stands where it will stay from its first frame, with
//     nothing moving or fading
//   - a reload far down a page: the first frame is already at that place
//
//   node scripts/load-check.mjs [--engine chromium|webkit|both]
//
// Needs playwright resolvable from NODE_PATH or a local install. Exits 1 on
// any finding.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const pw = require('playwright');
const arg = process.argv.indexOf('--engine');
const pick = arg > -1 ? process.argv[arg + 1] : 'both';
const engines = pick === 'both' ? ['chromium', 'webkit'] : [pick];
const PAUSE = 400;

const html = readFileSync('dist/index.html', 'utf8');
const cut = html.lastIndexOf('<script>') + '<script>'.length;
if (cut < 1000) throw new Error('no main script found in dist/index.html');
const server = createServer((req, res) => {
  if (!/^\/(p\/[a-z0-9-]+\/)?(\?|$)/.test(req.url)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.write(html.slice(0, cut));
  setTimeout(() => res.end(html.slice(cut)), PAUSE);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;

const VIEWS = ['', '?tab=programs', '?tab=match', '?pack=draw', '?test=1', '?guess=1', '?calc=1', '?numbers=1', '?plan=1'];
const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 800 },
];

// Runs in the page from its very start: one note a frame.
function watch() {
  window.__frames = [];
  const seen = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && r.top < innerHeight && r.bottom > 0 && s.visibility === 'visible' && s.opacity !== '0';
  };
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : el.className ? '.' + String(el.className).split(' ')[0] : '');
  const note = () => {
    const app = document.getElementById('app'), foot = document.querySelector('.colophon'), brand = document.getElementById('brand');
    if (app && document.body) {
      const top = (el) => (el ? Math.round(el.getBoundingClientRect().top + scrollY) : null);
      window.__frames.push({
        drawn: app.childElementCount > 0,
        shown: [...document.body.children].filter((el) => !el.matches('.topbar, .skip, script') && seen(el)).map(name),
        brand: brand && seen(brand) ? brand.textContent.trim() + '@' + Math.round(brand.getBoundingClientRect().left) + ',' + Math.round(brand.getBoundingClientRect().top) : '',
        app: top(app), foot: top(foot), y: Math.round(scrollY),
        moving: document.getAnimations().map((a) => (a.effect && a.effect.target ? name(a.effect.target) : '?') + ' ' + (a.animationName || a.transitionProperty || '')),
      });
    }
  };
  (function tick() { note(); requestAnimationFrame(tick); })();
  // WebKit draws no frame for a short wait but lays the page out all the same:
  // read that too, up to the moment the script draws.
  const wait = setInterval(() => {
    if (document.getElementById('app')?.childElementCount) clearInterval(wait); else note();
  }, 40);
}

const findings = [];
const fail = (where, what) => findings.push(`${where}: ${what}`);
const uniq = (list) => [...new Set(list)];

function judge(where, frames, wantY) {
  const before = frames.filter((f) => !f.drawn), after = frames.filter((f) => f.drawn);
  if (!before.length || !after.length) { fail(where, `saw ${before.length} frames before the script and ${after.length} after`); return; }
  const early = uniq(before.flatMap((f) => f.shown));
  if (early.length) fail(where, `on screen before the page is drawn: ${early.join(', ')}`);
  const brands = uniq(after.map((f) => f.brand));
  if (brands.length > 1) fail(where, `the brand changes on load: ${brands.join(' then ')}`);
  for (const key of ['app', 'foot', 'y']) {
    const vals = uniq(after.map((f) => f[key]));
    if (vals.length > 1) fail(where, `${key} moves after the first frame: ${vals.join(', ')}`);
  }
  const moving = uniq(after.flatMap((f) => f.moving));
  if (moving.length) fail(where, `animates on load: ${moving.join(', ')}`);
  if (wantY && Math.abs(after[0].y - wantY) > 2) fail(where, `the first frame is at ${after[0].y}, not at ${wantY}`);
}

let loads = 0;
for (const engine of engines) {
  const browser = await pw[engine].launch();
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => fail(`${engine} ${vp.name}`, `page error: ${e.message}`));
    await page.addInitScript(watch);
    for (const view of VIEWS) {
      await page.goto(base + view);
      await page.waitForTimeout(350);
      judge(`${engine} ${vp.name} ${view || 'train'}`, await page.evaluate(() => window.__frames), 0);
      loads++;
    }
    await page.goto(`${base}?pack=draw`);
    await page.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
    await page.waitForTimeout(700); // the place is kept 400 ms after the last scroll
    await page.reload();
    await page.waitForTimeout(350);
    judge(`${engine} ${vp.name} reload at 1500`, await page.evaluate(() => window.__frames), 1500);
    loads++;
    await ctx.close();
  }
  await browser.close();
}
server.close();

if (findings.length) {
  console.error(`load-check: ${findings.length} finding(s)\n  ${findings.join('\n  ')}`);
  process.exit(1);
}
console.log(`load-check: OK - ${loads} loads in ${engines.join(' and ')}`);
