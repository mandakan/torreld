// Plan a stage, in a real browser, by taps on a 360 x 640 phone.
//
//   - In from the landing and from the Stage planning program; Back leaves the
//     same way, and a reload keeps the view.
//   - Each choice opens its answer in place, and the page does not move.
//   - A level changes the numbers and leaves the choices made open.
//   - No paragraph runs over 50 words, and no number is missing.
//   - Every step passes axe and fits the screen with no sideways scroll.
//
//   node scripts/plan-check.mjs [--engine chromium|webkit|both] [--shots dir]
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

for (const name of engines) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(name, `page error: ${e}`));

  await page.goto(URL_ + '?tab=match');
  await page.locator('#app [data-plan-open]').tap();
  await page.waitForSelector('#pl-h');
  if (!/[?&]plan=1/.test(page.url())) fail(name, 'the lesson has no address of its own');
  if (await page.locator('.st-answer:visible').count()) fail(name, 'an answer shows before the choice');
  await look(page, `${name} plan a stage`);

  const ids = await page.evaluate(() => [...document.querySelectorAll('[data-st-answer]')].map((e) => e.getAttribute('data-st-answer')));
  if (ids.join(' ') !== 't4 p2 reload parts change') fail(name, `the scenes are "${ids.join(' ')}"`);
  for (const id of ids) {
    await page.locator(`[data-st-pick="${id}:no"]`).scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => window.scrollY);
    for (const [v, other] of [['no', 'yes'], ['yes', 'no']]) {
      await page.locator(`[data-st-pick="${id}:${v}"]`).tap();
      if (!(await page.isVisible(`[data-st-answer="${id}"] [data-st-if="${v}"]`))) fail(name, `"${id}:${v}" shows nothing`);
      if (await page.isVisible(`[data-st-answer="${id}"] [data-st-if="${other}"]`)) fail(name, `both answers show in "${id}"`);
    }
    if (Math.abs((await page.evaluate(() => window.scrollY)) - y) > 1) fail(name, `the page moved on a choice in "${id}"`);
  }
  for (const t of await page.locator('.st .calc-p').allTextContents()) {
    if (t.trim().split(/\s+/).length > 50) fail(name, `a paragraph over 50 words: "${t.slice(0, 60)}"`);
  }
  const all = await page.textContent('#app');
  if (/NaN|undefined|Infinity/.test(all)) fail(name, 'a number is missing in the text');
  const sums = (await page.locator('.st-table').first().locator('td').allTextContents()).join(' ').replace(/\u00a0/g, ' ');
  if (sums !== '67 17.8 s 3.76 65 18.6 s 3.49 65 17.1 s 3.80') fail(name, `the three plans read "${sums}"`);
  await look(page, `${name} every choice made`);

  // The levels: the numbers follow, and the choices made stay open.
  for (const [lv, past] of [['new', '58 23.6 s 2.46'], ['strong', '69 13.8 s 5.00'], ['pro', '70 11.5 s 6.09'],
    ['open new', '60 23.1 s 2.60'], ['standard strong', '71 14.7 s 4.83'], ['open pro', '74 10.5 s 7.05']]) {
    const [id, group] = lv.split(' ').reverse();
    if (group) await page.locator(`[data-group="${group}"]`).tap();
    await page.locator(`[data-level="${id}"]`).tap();
    const got = (await page.locator('#plBody .st-table').first().locator('tr:last-child td').allTextContents()).join(' ').replace(/\u00a0/g, ' ');
    if (got !== past) fail(name, `running past P2 at level ${lv} reads "${got}"`);
    if ((await page.locator('.st-answer:visible').count()) !== 5) fail(name, `level ${lv} closed an answer`);
    if (/NaN|undefined|Infinity|-0\.0/.test(await page.textContent('#app'))) fail(name, `a number is missing at level ${lv}`);
    if ((await page.getAttribute(`[data-level="${id}"]`, 'aria-pressed')) !== 'true') fail(name, `level ${lv} is not shown as chosen`);
  }
  if (!(await page.textContent('#plBody')).includes('was worth 4.3')) fail(name, 'the last scene does not follow the level');
  await look(page, `${name} open pro`);

  // On to the program, back, and in from the program's own link.
  await page.locator('[data-pack="stage-planning"]').tap();
  await page.waitForFunction(() => window.TORRELD.activeId === 'stage-planning');
  await page.goBack();
  await page.waitForSelector('#pl-h');
  await page.reload();
  await page.waitForSelector('#pl-h').catch(() => fail(name, 'a reload did not keep the lesson'));
  await page.goBack();
  await page.waitForSelector('.pcard');
  if (/[?&]plan=1/.test(page.url())) fail(name, 'Back did not leave the lesson');
  await page.goto(URL_ + '?pack=stage-planning');
  await page.locator('#app [data-plan-open]').tap();
  await page.waitForSelector('#pl-h').catch(() => fail(name, 'the link in the program does not open the lesson'));
  await page.goBack();
  await page.waitForFunction(() => window.TORRELD.activeId === 'stage-planning').catch(() => fail(name, 'Back did not reach the program'));

  // Stage math from the first answer, and a wide screen.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(URL_ + '?plan=1');
  await page.locator('[data-st-pick="t4:yes"]').click();
  await look(page, `${name} plan a stage, wide`);
  await page.locator('.st-answer [data-calc-open]').click();
  await page.waitForSelector('#st-short');
  if (await page.$('#pl-h')) fail(name, 'both lessons are on screen');
  await page.locator('[data-level="new"]').click();
  await page.locator('[data-group="standard"]').click();
  await page.goBack();
  await page.waitForSelector('#pl-h');
  if ((await page.getAttribute('[data-level="new"]', 'aria-pressed')) !== 'true') fail(name, 'the level did not follow from Stage math');
  if ((await page.getAttribute('[data-group="standard"]', 'aria-pressed')) !== 'true') fail(name, 'the group did not follow from Stage math');
  if (!(await page.textContent('#plBody')).includes('hit factor 2.36')) fail(name, 'the numbers did not follow the level from Stage math');
  await browser.close();
}

if (findings.length) {
  console.log(`plan-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log('  ' + f);
  process.exit(1);
}
console.log(`plan-check: clean (${engines.join(', ')})`);
