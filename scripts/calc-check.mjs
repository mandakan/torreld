// Stage math, in a real browser, by taps on a 360 x 640 phone.
//
//   - In from the landing, with an address of its own (?calc=1); Back leaves.
//   - The numbers: the hit factor, a row a choice, the power factor, the
//     chance, a decimal comma, and the verdict on one choice.
//   - What was entered is still there after Back and in again; a reload
//     keeps the view.
//   - Every step passes axe and fits the screen with no sideways scroll.
//
//   node scripts/calc-check.mjs [--engine chromium|webkit|both] [--shots dir]
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const pw = require('playwright');
const axeSrc = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const arg = process.argv.indexOf('--engine');
const pick = arg > -1 ? process.argv[arg + 1] : 'both';
const engines = pick === 'both' ? ['chromium', 'webkit'] : [pick];
const sarg = process.argv.indexOf('--shots');
const shots = sarg > -1 ? process.argv[sarg + 1] : null;
if (shots) mkdirSync(shots, { recursive: true });
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const URL_ = pathToFileURL(resolve('dist/index.html')).href;
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

async function look(page, where) {
  await page.waitForTimeout(350);
  await page.evaluate(axeSrc);
  const res = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  for (const v of res.violations) fail(where, `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (wide > 0) fail(where, `the page is ${wide}px wider than the screen`);
  if (shots) await page.screenshot({ path: join(shots, where.replace(/[^a-z0-9]+/gi, '-') + '.png'), fullPage: true });
}
const tap = (page, sel) => page.locator(sel).first().tap();
const text = (page, sel) => page.textContent(sel).then((t) => (t || '').replace(/\u00a0/g, ' ').trim());
const rowTime = (page, n) => text(page, `#calcRows .as-row:nth-child(${n}) .as-row-par`);
async function expect(name, what, got, want) {
  if (got !== want) fail(name, `${what} should read "${want}", the page says "${got}"`);
}

for (const name of engines) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL_);

  // In from the landing.
  await look(page, `${name} landing`);
  await tap(page, '[data-calc-open]');
  await page.waitForSelector('#calcHf');
  if (!/[?&]calc=1/.test(page.url())) fail(name, 'stage math has no address of its own');
  await look(page, `${name} stage math`);

  // 100 points in 20 s, minor.
  await expect(name, 'the hit factor', await text(page, '#calcHf'), '5.00');
  await expect(name, 'a point', await text(page, '#calcPoint'), '1 point = 0.20 s');
  await expect(name, 'C to A', await rowTime(page, 1), '0.40 s');
  await expect(name, 'D to A', await rowTime(page, 2), '0.80 s');
  await expect(name, 'a miss', await rowTime(page, 3), '3.00 s');
  await expect(name, 'a bonus target', await rowTime(page, 4), '2.00 s');
  await expect(name, 'a target left', await rowTime(page, 5), '8.00 s');
  if ((await page.locator('#calcRows .as-row').count()) !== 5) fail(name, 'there should be five rows');

  // One choice: 10 points for 1.5 s raises 5.00, for 3 s lowers it.
  await expect(name, 'the verdict', await text(page, '#calcVerdict'), 'Take it. Hit factor 5.00 \u2192 5.12.');
  await page.fill('#calcCost', '3');
  await expect(name, 'the verdict at 3 s', await text(page, '#calcVerdict'), 'Leave it. Hit factor 5.00 \u2192 4.78.');
  await page.fill('#calcCost', '2');
  await expect(name, 'the verdict at the limit', await text(page, '#calcVerdict'), 'No difference. Hit factor 5.00 \u2192 5.00.');

  // Major, and a chance.
  await tap(page, '[data-calc-set="pf"][data-v="major"]');
  await expect(name, 'C to A, major', await rowTime(page, 1), '0.20 s');
  await expect(name, 'D to A, major', await rowTime(page, 2), '0.60 s');
  await tap(page, '[data-calc-set="chance"][data-v="80"]');
  await expect(name, 'C to A, major at 80%', await rowTime(page, 1), '0.16 s');
  await expect(name, 'the verdict at 80%', await text(page, '#calcVerdict'), 'Leave it. Hit factor 5.00 \u2192 4.91.');
  if ((await page.getAttribute('[data-calc-set="pf"][data-v="major"]', 'aria-pressed')) !== 'true') fail(name, 'Major is not shown as chosen');
  await look(page, `${name} major at 80`);

  // A decimal comma, and a field left empty.
  await page.fill('#calcTime', '12,5');
  await expect(name, 'the hit factor with a comma', await text(page, '#calcHf'), '8.00');
  await page.fill('#calcTime', '');
  await expect(name, 'the hit factor with no time', await text(page, '#calcHf'), '-');
  await expect(name, 'a row with no time', await rowTime(page, 1), '-');
  await look(page, `${name} no time`);
  await page.fill('#calcTime', '12,5');

  // Back leaves; in again, what was entered is still there.
  await page.goBack();
  await page.waitForSelector('[data-calc-open]');
  if (/[?&]calc=1/.test(page.url())) fail(name, 'Back did not leave stage math');
  if (await page.$('#calcHf')) fail(name, 'stage math is still on screen after Back');
  await tap(page, '[data-calc-open]');
  await page.waitForSelector('#calcHf');
  await expect(name, 'the hit factor after Back and in again', await text(page, '#calcHf'), '8.00');

  // The brand link goes up; the test still opens beside it.
  await tap(page, '.brand-home');
  await page.waitForSelector('[data-calc-open]');
  await tap(page, '[data-test-open]');
  await page.waitForSelector('[data-act="begin"]');
  if (await page.$('#calcHf')) fail(name, 'stage math is on screen in the test');
  await page.goBack();
  await page.waitForSelector('[data-calc-open]');

  // A reload keeps the view.
  await tap(page, '[data-calc-open]');
  await page.waitForSelector('#calcHf');
  await page.reload();
  await page.waitForSelector('#calcHf').catch(() => fail(name, 'a reload did not keep stage math'));

  // A wide screen: how it counts beside the calculator.
  await page.setViewportSize({ width: 1280, height: 800 });
  const side = await page.evaluate(() => {
    const a = document.querySelector('.calc-main').getBoundingClientRect(), b = document.querySelector('.calc-side').getBoundingClientRect();
    return b.left >= a.right;
  });
  if (!side) fail(name, 'on a wide screen the reading is not beside the calculator');
  await look(page, `${name} stage math, wide`);

  for (const e of errors) fail(name, `page error: ${e}`);
  await browser.close();
}

if (findings.length) {
  console.log(`calc-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log('  ' + f);
  process.exit(1);
}
console.log(`calc-check: clean (${engines.join(', ')})`);
