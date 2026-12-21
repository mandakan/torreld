// The test, in a real browser, by taps on a 360 x 640 phone.
//
//   - A whole short test: set-up, three ladders judged rep by rep, the result.
//     The result is stored, shown on the landing, and still there after a
//     reload. A second test shows the change since the first.
//   - Back from the middle of a test leaves it and stores nothing.
//   - Every step passes axe and fits the screen with no sideways scroll; the
//     judge buttons are on screen without scrolling.
//
// Waits over 300 ms run 20 times faster, so a rep takes a fraction of a second.
//
//   node scripts/assess-check.mjs [--engine chromium|webkit|both]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const pw = require('playwright');
const axeSrc = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const arg = process.argv.indexOf('--engine');
const pick = arg > -1 ? process.argv[arg + 1] : 'both';
const engines = pick === 'both' ? ['chromium', 'webkit'] : [pick];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const URL_ = pathToFileURL(resolve('dist/index.html')).href;
const KEY = 'torreld.tests.v1';
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

async function look(page, where) {
  await page.waitForTimeout(350);
  await page.evaluate(axeSrc);
  const res = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  for (const v of res.violations) fail(where, `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (wide > 0) fail(where, `the page is ${wide}px wider than the screen`);
}
const stored = (page) => page.evaluate((k) => (JSON.parse(localStorage.getItem(k) || '{"done":[]}').done || []), KEY);
const tap = (page, sel) => page.locator(sel).first().tap();
const judgeReady = (page) => page.waitForSelector('#asJudge [data-act="clean"][aria-disabled="false"]', { timeout: 8000 });

// One ladder: `reps` is a string, "c" clean and "x" not clean. Ends on the
// screen that shows the par found; returns what that screen says.
async function ladder(page, where, reps, first) {
  await tap(page, '[data-act="go"]');
  for (const ch of reps) {
    await judgeReady(page).catch(() => fail(where, 'the judge buttons never came on'));
    if (first && ch === reps[0]) {
      first = false;
      const below = await page.evaluate(() => document.querySelector('#asJudge').getBoundingClientRect().bottom - window.innerHeight);
      if (below > 0) fail(where, `the judge buttons are ${Math.round(below)}px below the screen`);
      await look(page, `${where}, judging`);
    }
    await tap(page, ch === 'c' ? '[data-act="clean"]' : '[data-act="miss"]');
  }
  await page.waitForSelector('[data-act="next"]', { timeout: 8000 }).catch(() => fail(where, 'the ladder did not end'));
  return page.evaluate(() => document.querySelector('.as-found').textContent);
}

for (const name of engines) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true });
  await ctx.addInitScript(() => {
    const real = window.setTimeout;
    window.setTimeout = (f, ms, ...a) => real(f, ms > 300 ? ms / 20 : ms, ...a);
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL_);

  // In from the landing.
  await look(page, `${name} landing, no test`);
  await tap(page, '[data-test-open]');
  await page.waitForSelector('[data-act="begin"]');
  if (!/[?&]test=1/.test(page.url())) fail(name, 'the test has no address of its own');
  await look(page, `${name} set-up`);

  // Back from the middle: nothing stored.
  await tap(page, '[data-set="short"]');
  await tap(page, '[data-act="begin"]');
  await tap(page, '[data-act="go"]');
  await judgeReady(page);
  await tap(page, '[data-act="clean"]');
  await page.goBack();
  await page.waitForSelector('[data-test-open]');
  if (/[?&]test=1/.test(page.url())) fail(name, 'Back from a test did not leave it');
  if ((await stored(page)).length) fail(name, 'a test left in the middle was stored');
  await page.waitForTimeout(600);                 // a rep still running would show here
  if (await page.$('#asRead')) fail(name, 'the test is still on screen after Back');

  // A whole short test.
  await tap(page, '[data-test-open]');
  await page.waitForSelector('[data-act="begin"]');
  await tap(page, '[data-set="short"]');
  if (!/^3 tests/.test(await page.textContent('#as-plan'))) fail(name, 'Short does not say three tests');
  await tap(page, '[data-act="begin"]');
  await look(page, `${name} card`);
  // Press: 0.70 and 0.65 held, 0.60 not.
  let found = await ladder(page, `${name} press`, 'cccc' + 'cxccc' + 'xx', true);
  if (!/0\.65/.test(found)) fail(name, `press should end at 0.65, the page says "${found}"`);
  await look(page, `${name} between`);
  await tap(page, '[data-act="next"]');
  // Ready-up: the first rung fails, one slower holds.
  found = await ladder(page, `${name} ready-up`, 'xx' + 'cccc');
  if (!/1\.60/.test(found)) fail(name, `ready-up should end at 1.60, the page says "${found}"`);
  await tap(page, '[data-act="next"]');
  // Transition: never clean.
  found = await ladder(page, `${name} transition`, 'xx'.repeat(4));
  if (!/No clean rung/.test(found) || !/1\.50/.test(found)) fail(name, `transition should be over 1.50, the page says "${found}"`);
  await tap(page, '[data-act="next"]');
  await page.waitForSelector('.as-rows');
  await look(page, `${name} result`);

  let list = await stored(page);
  if (list.length !== 1) fail(name, `one test should be stored, there are ${list.length}`);
  else {
    const want = JSON.stringify({ press: { par: 0.65, over: false }, ready: { par: 1.6, over: false }, transition: { par: 1.5, over: true } });
    if (JSON.stringify(list[0].results) !== want) fail(name, `stored ${JSON.stringify(list[0].results)}`);
    if (list[0].short !== true) fail(name, 'the test was not stored as short');
  }
  if (!/Transitions/.test(await page.textContent('#as-h'))) fail(name, 'a test that never held should name its own program');
  if ((await page.locator('.as-row').count()) !== 3) fail(name, 'the short result should have three rows');

  // On the landing, and after a reload.
  await page.goBack();
  await page.waitForSelector('.hero-leak');
  await look(page, `${name} landing, with a result`);
  await page.reload();
  if (!/Transitions/.test(await page.textContent('.hero-leak-v').catch(() => ''))) fail(name, 'the result is not on the landing after a reload');

  // The result's link opens the program.
  await tap(page, '.hero-leak a[data-pack]');
  await page.waitForFunction(() => /[?&]pack=transitions/.test(location.search), null, { timeout: 4000 }).catch(() => fail(name, 'Open Transitions did not open it'));
  await page.goBack();
  await page.waitForSelector('.hero-leak');

  // A second test shows the change.
  await tap(page, '[data-test-open]');
  await page.waitForSelector('[data-act="again"]');
  await tap(page, '[data-act="again"]');
  await tap(page, '[data-set="short"]');
  await tap(page, '[data-act="begin"]');
  await ladder(page, `${name} press 2`, 'cccc' + 'cccc' + 'cccc' + 'xx');     // 0.60
  await tap(page, '[data-act="next"]');
  await ladder(page, `${name} ready-up 2`, 'cccc' + 'xx');                    // 1.50
  await tap(page, '[data-act="next"]');
  await ladder(page, `${name} transition 2`, 'cccc' + 'xx');                  // 1.20
  await tap(page, '[data-act="next"]');
  await page.waitForSelector('.as-rows');
  const deltas = await page.locator('.as-delta').allTextContents();
  if (deltas.length !== 3 || !/0\.05 s faster/.test(deltas[0])) fail(name, `the change since last time reads ${JSON.stringify(deltas)}`);
  if ((await page.locator('.as-hist li').count()) !== 1) fail(name, 'the earlier test is not listed');
  await look(page, `${name} second result`);
  list = await stored(page);
  if (list.length !== 2) fail(name, `two tests should be stored, there are ${list.length}`);

  // A reload inside the test shows the result, with no test under way.
  await page.reload();
  await page.waitForSelector('.as-rows').catch(() => fail(name, 'a reload in the test did not show the result'));

  // A wide screen: rows and earlier tests side by side.
  await page.setViewportSize({ width: 1280, height: 800 });
  const side = await page.evaluate(() => {
    const a = document.querySelector('.as-main').getBoundingClientRect(), b = document.querySelector('.as-side').getBoundingClientRect();
    return b.left >= a.right;
  });
  if (!side) fail(name, 'on a wide screen the earlier tests are not beside the rows');
  await look(page, `${name} result, wide`);

  for (const e of errors) fail(name, `page error: ${e}`);
  await browser.close();
}

if (findings.length) {
  console.log(`assess-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log('  ' + f);
  process.exit(1);
}
console.log(`assess-check: clean (${engines.join(', ')})`);
