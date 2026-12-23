// How the page changes. Records every frame of the changes of view and of the
// timer sheet on a phone screen, and holds them to docs/DESIGN.md, "Motion":
//
//   - a new view is there from its first frame: never empty, never faded
//   - into a view it moves (12 px at most); between the tabs it does not
//   - each page of the test and the guess moves in like a view
//   - a link to a drill flashes its card, inside the app too
//   - closing the timer sheet leaves the page where it is, also after a
//     section tab
//   - Edit timer sizes the sheet with its action row standing still
//
//   node scripts/motion-check.mjs [--engine chromium|webkit|both]
//
// Needs playwright resolvable from NODE_PATH or a local install. Exits 1 on
// any finding.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const pw = require('playwright');
const arg = process.argv.indexOf('--engine');
const pick = arg > -1 ? process.argv[arg + 1] : 'both';
const engines = pick === 'both' ? ['chromium', 'webkit'] : [pick];
const base = pathToFileURL(resolve('dist/index.html')).href;
const findings = [];
let steps = 0;

function record() {
  window.__record = (ms) => {
    const F = [], end = performance.now() + ms;
    window.__done = new Promise((res) => {
      (function tick() {
        const app = document.getElementById('app'), hero = document.getElementById('hero');
        const con = document.getElementById('console'), go = document.getElementById('go');
        const shift = (el) => { const t = getComputedStyle(el).transform; return t === 'none' ? 0 : new DOMMatrix(t).m42; };
        F.push({
          y: Math.round(scrollY), key: hero.textContent + app.textContent.slice(0, 400), empty: !app.childElementCount,
          op: Math.min(+getComputedStyle(app).opacity, +getComputedStyle(hero).opacity), shift: Math.max(Math.abs(shift(app)), Math.abs(shift(hero))),
          sheet: con.getBoundingClientRect().top, go: go.getBoundingClientRect().top,
          anims: document.getAnimations().map((a) => (a.effect.target.id || a.effect.target.className) + ':' + (a.animationName || a.transitionProperty)),
        });
        if (performance.now() < end) requestAnimationFrame(tick); else res(F);
      })();
    });
  };
}

async function run(engine) {
  const browser = await pw[engine].launch();
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })).newPage();
  page.setDefaultTimeout(10000);
  await page.addInitScript(record);
  const fail = (what, why) => findings.push(`${engine} ${what}: ${why}`);
  page.on('pageerror', (e) => fail('page', e.message));
  const during = async (act, ms = 500) => {
    steps++;
    await page.evaluate((t) => window.__record(t), ms);
    await act();
    return page.evaluate(() => window.__done);
  };
  const press = (sel) => () => page.evaluate((s) => document.querySelector(s).click(), sel);
  const has = (F, name) => F.some((f) => f.anims.some((a) => a.endsWith(name)));
  // kind: "in", "back", or "" for a change with no movement
  const view = async (what, kind, act) => {
    const F = await during(act), key = F[F.length - 1].key, now = F.filter((f) => f.key === key);
    if (F[0].key === key) fail(what, 'the view did not change');
    if (F.some((f) => f.empty)) fail(what, 'a frame has no view');
    if (F.some((f) => f.op < 1)) fail(what, `the view fades (${Math.min(...F.map((f) => f.op)).toFixed(2)})`);
    if (Math.max(...now.map((f) => f.shift)) > 12.5) fail(what, 'moves more than 12 px');
    if (new Set(now.map((f) => f.y)).size > 1) fail(what, `the page scrolls after the change (${[...new Set(now.map((f) => f.y))].join(', ')})`);
    if (kind && !F.some((f) => f.anims.includes(`app:view-${kind}`))) fail(what, `does not move ${kind}`);
    if (!kind && F.some((f) => f.anims.some((a) => /^(app|hero):/.test(a)))) fail(what, 'moves');
    return F;
  };
  const open = async (q) => { await page.goto(base + q); await page.waitForTimeout(100); };
  const back = () => page.evaluate(() => history.back());

  await open('');
  await view('Train to Programs', '', press('#tabs [data-tab=programs]'));
  await view('Programs to Match', '', press('#tabs [data-tab=match]'));
  await view('Match to Train', '', press('#tabs [data-tab=train]'));
  await view('into a program', 'in', press('#app a[data-pack]'));
  await view('Back', 'back', back);
  await view('Forward', 'in', () => page.evaluate(() => history.forward()));
  await view('the brand link', 'back', press('.brand-home'));
  await view('into the test', 'in', press('[data-test-open]'));
  await view('the test, Start', 'in', press('[data-act=begin]'));
  await view('the test, stopped', 'back', press('[data-act=quit]'));
  await view('into the guess', 'in', press('[data-guess-open]'));
  await view('the guess, its answer', 'in', press('[data-gact=done]'));
  await view('the guess, again', 'in', press('[data-gact=again]'));
  await open('?tab=match');
  await view('into Stage math', 'in', press('[data-calc-open]'));
  await view('its deep dive', 'in', press('[data-numbers-open]'));
  await open('?tab=match');
  await view('into Plan a stage', 'in', press('[data-plan-open]'));
  await open('?tab=match');
  const F = await view('a drill link', 'in', press('#app a[data-at]'));
  if (!has(F, ':target-flash')) fail('a drill link', 'the card does not flash');

  // The sheet, after a section tab and some reading on.
  await open('?pack=draw');
  await page.locator('#topnav a').nth(1).tap();
  await page.waitForTimeout(1300);
  await page.evaluate(() => window.scrollBy({ top: 900, behavior: 'instant' }));
  await page.waitForTimeout(600);
  const still = (what, G) => { const ys = [...new Set(G.map((f) => f.y))]; if (ys.length > 1) fail(what, `moves the page (${ys.join(', ')})`); };
  still('opening the sheet after a section tab', await during(() => page.locator('#consoleBarInfo').tap()));
  for (const what of ['Edit timer opens', 'Edit timer closes']) {
    // Measured from rest: on a busy machine the last slide can still be under way.
    await page.waitForFunction(() => !document.querySelector('.console.snapping, .console.sizing, .console.settle'));
    const G = await during(() => page.locator('#setToggle').tap());
    still(what, G);
    const from = G[0].sheet, to = G[G.length - 1].sheet, goes = G.map((f) => f.go);
    if (Math.abs(to - from) < 50) fail(what, 'the sheet does not change height');
    if (!has(G, ':height')) fail(what, 'the sheet takes its new height at once');
    if (G.some((f, i) => i && (f.sheet - G[i - 1].sheet) * Math.sign(to - from) < -1)) fail(what, 'the top edge turns back on its way');
    if (Math.max(...goes) - Math.min(...goes) > 1.5) fail(what, `the Start button moves (${Math.min(...goes)} to ${Math.max(...goes)})`);
  }
  still('closing the sheet after a section tab', await during(() => page.locator('#consoleGrip').tap(), 900));
  await browser.close();
}

await Promise.all(engines.map(run));
if (findings.length) {
  console.error(`motion-check: ${findings.length} finding(s)\n  ${findings.join('\n  ')}`);
  process.exit(1);
}
console.log(`motion-check: OK - ${steps} steps in ${engines.join(' and ')}`);
