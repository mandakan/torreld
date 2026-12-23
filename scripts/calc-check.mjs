// Stage math, in a real browser, by taps on a 360 x 640 phone.
//
//   - In from the landing to the lesson: each choice opens its answer in
//     place, the page does not move, and no paragraph runs over 50 words.
//   - The lesson (?calc=1): the seconds and the answers in the tables follow the
//     level and the group (minor, Open major, Standard major). On to the deep
//     dive (?numbers=1); Back goes the same way out.
//   - The deep dive: a stage and a scenario fill the fields, typing lets go of
//     them, and the hit factor, the rows, the chart and the verdict follow.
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
  await page.goto(URL_ + '?tab=match');

  // In from Match.
  await look(page, `${name} landing`);
  await tap(page, '[data-calc-open]');
  await page.waitForSelector('#st-short');
  if (!/[?&]calc=1/.test(page.url())) fail(name, 'stage math has no address of its own');
  await look(page, `${name} stage math`);

  // The scenes: no answer before the choice, and then the one for it.
  if (await page.locator('.st-answer:visible').count()) fail(name, 'an answer shows before the choice');
  const ids = await page.evaluate(() => [...document.querySelectorAll('[data-st-answer]')].map((e) => e.getAttribute('data-st-answer')));
  await expect(name, 'the scenes', ids.join(' '), 'd c miss bonus');
  for (const id of ids) {
    await page.locator(`[data-st-pick="${id}:no"]`).scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => window.scrollY);
    await tap(page, `[data-st-pick="${id}:no"]`);
    if (!(await page.isVisible(`[data-st-answer="${id}"] [data-st-if="no"]`))) fail(name, `Go on shows nothing in "${id}"`);
    await tap(page, `[data-st-pick="${id}:yes"]`);
    if (!(await page.isVisible(`[data-st-answer="${id}"] [data-st-if="yes"]`))) fail(name, `Fire shows nothing in "${id}"`);
    if (await page.isVisible(`[data-st-answer="${id}"] [data-st-if="no"]`)) fail(name, `both answers show in "${id}"`);
    if (Math.abs((await page.evaluate(() => window.scrollY)) - y) > 1) fail(name, `the page moved on a choice in "${id}"`);
  }
  for (const t of await page.locator('.st .calc-p').allTextContents()) {
    if (t.trim().split(/\s+/).length > 50) fail(name, `a paragraph over 50 words: "${t.slice(0, 60)}"`);
  }
  await look(page, `${name} every choice made`);

  // The seconds for all four levels, and what to do at the one picked.
  const cells = (cap) => page.locator('.st-table', { has: page.locator('caption', { hasText: cap }) }).first()
    .locator('td').allTextContents().then((l) => l.map((x) => x.replace(/\u00a0s$/, '')).join(' '));
  await expect(name, 'the seconds, minor', await cells('A make-up may take, Minor'), '0.8 1.6 6.0 0.5 1.1 3.9 0.4 0.8 3.1 0.3 0.7 2.6');
  const M = 'Make it up', G = 'Go on', E = 'Even';
  for (const [lv, want] of [
    ['minor new', [E, G, G, M, M, G, M, M, M]], ['club', [G, G, G, M, E, G, M, M, E]], ['strong', [G, G, G, M, G, G, M, M, G]], ['pro', [G, G, G, M, E, G, M, M, G]],
    ['open new', [G, G, G, M, E, G, M, M, M]], ['open club', [G, G, G, M, G, G, M, M, E]], ['open strong', [G, G, G, E, G, G, M, M, G]], ['open pro', [G, G, G, M, G, G, M, M, G]],
    ['standard new', [G, G, G, M, M, G, M, M, M]], ['standard club', [G, G, G, M, G, G, M, M, M]], ['standard strong', [G, G, G, M, G, G, M, M, G]], ['standard pro', [G, G, G, M, G, G, M, M, G]]]) {
    const [id, group] = lv.split(' ').reverse();
    if (group) await tap(page, `[data-group="${group}"]`);
    await tap(page, `[data-level="${id}"]`);
    const few = (await text(page, '#lvShare')).includes('too few shooters');
    if (few !== ['open new', 'standard new', 'standard pro'].includes(lv)) fail(name, `the note about too few shooters is wrong at ${lv}`);
    await expect(name, `what to do, ${lv}`, await cells('What to do'), want.join(' '));
    const body = await text(page, '#stBody');
    if (/(^|[^\d.])1 points\b/.test(body)) fail(name, `"1 points" at ${lv}`);
    if (/NaN|undefined|Infinity|-0\.0/.test(body)) fail(name, `a number is missing at ${lv}`);
    for (const t of await page.locator('.st .calc-p').allTextContents()) if (t.trim().split(/\s+/).length > 50) fail(name, `a paragraph over 50 words at ${lv}: "${t.slice(0, 60)}"`);
    if ((await page.locator('.st-answer:visible').count()) !== 4) fail(name, `${lv} closed an answer`);
  }
  await look(page, `${name} stage math, Standard Pro`);
  await tap(page, '[data-group="minor"]');
  await tap(page, '[data-level="club"]');

  // On to the deep dive: it opens on the usual stage and a scenario.
  await tap(page, '[data-numbers-open]');
  await page.waitForSelector('#calcHf');
  if (!/[?&]numbers=1/.test(page.url()) || /[?&]calc=/.test(page.url())) fail(name, `the deep dive's address is ${page.url()}`);
  const fields = () => page.evaluate(() => ['calcPoints', 'calcTime', 'calcGain', 'calcCost'].map((id) => document.getElementById(id).value).join(' '));
  const limits = () => page.locator('#calcChart .ch-val').allTextContents().then((l) => l.map((x) => x.replace('under ', '')).join(' '));
  const pressed = (a) => page.locator(`[${a}][aria-pressed="true"]`).count();
  await expect(name, 'the fields at the start', await fields(), '101 26.7 15 3.8');
  await expect(name, 'the limits at 3.8 s', await limits(), '3.9 1.1 0.5');
  await look(page, `${name} deep dive`);
  for (const [sc, want] of [['c-on', '2 0.7'], ['d-on', '4 0.7'], ['d-back', '4 1.1'], ['miss-back', '15 1.1'], ['swing', '10 1.5'], ['wait', '10 2.5']]) {
    await tap(page, `[data-calc-scene="${sc}"]`);
    await expect(name, `the scenario ${sc}`, await fields(), `101 26.7 ${want}`);
  }
  await tap(page, '[data-calc-pace="slow"]');
  await tap(page, '[data-calc-scene="c-on"]');
  await expect(name, 'a C on a slow stage', await fields(), '101 37.5 2 0.7');
  await expect(name, 'the limits, minor at 0.7 s', await limits(), '21.4 5.7 2.9');
  await tap(page, '[data-group="open"]');
  await expect(name, 'the limits, major at 0.7 s', await limits(), '21.4 4.3 1.4');
  await tap(page, '[data-level="pro"]');
  await expect(name, 'a C in Open at Pro', (await fields()).split(' ').slice(2).join(' '), '1 0.4');
  await look(page, `${name} deep dive, Open Pro`);
  await tap(page, '[data-group="minor"]');

  // Typed: nothing is picked any more, and a power factor leaves it alone.
  for (const [id, v] of [['calcPoints', '100'], ['calcTime', '20'], ['calcGain', '10'], ['calcCost', '1.5']]) await page.fill('#' + id, v);
  if ((await pressed('data-calc-pace')) || (await pressed('data-calc-scene'))) fail(name, 'a stage or a scenario is still picked after typing');
  await tap(page, '[data-group="standard"]');
  await expect(name, 'the typed fields after a new power factor', await fields(), '100 20 10 1.5');
  await tap(page, '[data-group="minor"]');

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
  await tap(page, '[data-group="open"]');
  await expect(name, 'C to A, major', await rowTime(page, 1), '0.20 s');
  await expect(name, 'D to A, major', await rowTime(page, 2), '0.60 s');
  await tap(page, '[data-calc-set="chance"][data-v="80"]');
  await expect(name, 'C to A, major at 80%', await rowTime(page, 1), '0.16 s');
  await expect(name, 'the verdict at 80%', await text(page, '#calcVerdict'), 'Leave it. Hit factor 5.00 \u2192 4.91.');
  if ((await page.getAttribute('[data-group="open"]', 'aria-pressed')) !== 'true') fail(name, 'Major is not shown as chosen');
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
  await page.waitForSelector('#st-short');
  if (await page.$('#calcHf')) fail(name, 'the deep dive is still on screen after Back');
  await page.goBack();
  await page.waitForSelector('.pcard');
  if (/[?&](calc|numbers)=1/.test(page.url())) fail(name, 'Back did not leave stage math');
  await tap(page, '[data-calc-open]');
  await tap(page, '[data-numbers-open]');
  await page.waitForSelector('#calcHf');
  await expect(name, 'the hit factor after Back and in again', await text(page, '#calcHf'), '8.00');

  // The brand link goes up to Train; the test opens from there.
  await tap(page, '.brand-home');
  await page.waitForSelector('.landing');
  if ((await page.evaluate(() => window.TORRELD.tab)) !== 'train') fail(name, 'the brand link did not show Train');
  await tap(page, '[data-test-open]');
  await page.waitForSelector('[data-act="begin"]');
  if (await page.$('#calcHf')) fail(name, 'stage math is on screen in the test');
  await page.goBack();
  await tap(page, '#tabs a[data-tab="match"]');
  await page.waitForSelector('[data-calc-open]');

  // A reload keeps the view.
  await tap(page, '[data-calc-open]');
  await page.waitForSelector('#st-short');
  await page.reload();
  await page.waitForSelector('#st-short').catch(() => fail(name, 'a reload did not keep stage math'));
  await tap(page, '[data-numbers-open]');
  await page.waitForSelector('#calcHf');
  await page.reload();
  await page.waitForSelector('#calcHf').catch(() => fail(name, 'a reload did not keep the deep dive'));

  // A wide screen: one choice beside the stage.
  await page.setViewportSize({ width: 1280, height: 800 });
  const side = await page.evaluate(() => {
    const a = document.querySelector('.calc-main').getBoundingClientRect(), b = document.querySelector('.calc-side').getBoundingClientRect();
    return b.left >= a.right;
  });
  if (!side) fail(name, 'on a wide screen one choice is not beside the stage');
  await look(page, `${name} deep dive, wide`);
  await page.goBack();
  await page.waitForSelector('#st-short');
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
