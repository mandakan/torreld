// The guess, in a real browser, by taps on a 360 x 640 phone.
//
//   - The landing offers the test and the guess side by side. The guess has
//     its own address; Back from the questions stores nothing.
//   - Answers rank three programs, often before sometimes, the more basic
//     skill first. "I don't" shoot matches hides the match statements and
//     keeps what was answered. New to dry fire puts Start here first.
//   - The answer is stored, shown on the landing, and there after a reload.
//     Nothing marked names nothing and points at the test.
//   - A test result goes before the guess on the landing.
//   - Every step passes axe and fits the screen with no sideways scroll, and
//     the answer opens at the top of the page.
//
//   node scripts/guess-check.mjs [--engine chromium|webkit|both] [--shots <dir>]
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
const shots = process.argv.indexOf('--shots') > -1 ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const URL_ = pathToFileURL(resolve('dist/index.html')).href;
const KEY = 'torreld.guess.v1';
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

async function look(page, where, shot) {
  await page.waitForTimeout(350);
  await page.evaluate(axeSrc);
  const res = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  for (const v of res.violations) fail(where, `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (wide > 0) fail(where, `the page is ${wide}px wider than the screen`);
  const small = await page.evaluate(() => Array.from(document.querySelectorAll('#hero a, #hero button, .assess a, .assess button'))
    .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.height < 44 || r.width < 44); })
    .map((el) => (el.textContent || '').trim().slice(0, 20)));
  if (small.length) fail(where, `targets under 44px: ${small.join(', ')}`);
  if (shots && shot) await page.screenshot({ path: `${shots}/${shot}.png`, fullPage: true });
}
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
const tap = (page, sel) => page.locator(sel).first().tap();
const answer = (page, pack, n) => tap(page, `[data-gans="${pack}:${n}"]`);
const picks = (page) => page.locator('.gs-pick-name').allTextContents();
const count = (page) => page.locator('.gs-item').count();

for (const name of engines) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL_);

  // The landing: two ways in.
  if ((await page.locator('.hero-find [data-test-open]').count()) !== 1 || (await page.locator('.hero-find [data-guess-open]').count()) !== 1) {
    fail(name, 'the landing does not offer the test and the guess together');
  }
  await look(page, `${name} landing, nothing done`, `${name}-1-landing`);
  await tap(page, '[data-guess-open]');
  await page.waitForSelector('[data-gact="done"]');
  if (!/[?&]guess=1/.test(page.url())) fail(name, 'the guess has no address of its own');
  await look(page, `${name} questions`, `${name}-2-questions`);

  // Back from the questions: nothing stored.
  await answer(page, 'draw', 2);
  await page.goBack();
  await page.waitForSelector('.hero-find');
  if (/[?&]guess=1/.test(page.url())) fail(name, 'Back from the questions did not leave them');
  if (await stored(page)) fail(name, 'answers left in the middle were stored');

  // The questions again: the answer left behind is gone.
  await tap(page, '[data-guess-open]');
  await page.waitForSelector('[data-gact="done"]');
  if ((await page.getAttribute('[data-gans="draw:2"]', 'aria-pressed')) !== 'false') fail(name, 'an answer from a visit that was left is still marked');
  const all = await count(page);
  // One statement for every program but the starting one, which asks nothing.
  const programs = await page.evaluate(() => window.TORRELD.packs.filter((p) => p.id !== 'start-here').length);
  if (programs < 2 || all !== programs) fail(name, `${programs} statements expected, one for each program, there are ${all}`);
  await answer(page, 'transitions', 2);
  await answer(page, 'stage-planning', 2);
  await page.locator('[data-gset="nomatches"]').scrollIntoViewIfNeeded();   // a tap scrolls to its target first
  const y0 = await page.evaluate(() => window.scrollY);
  await tap(page, '[data-gset="nomatches"]');
  if ((await count(page)) !== 6) fail(name, `without matches six statements expected, there are ${await count(page)}`);
  if ((await page.getAttribute('[data-gans="transitions:2"]', 'aria-pressed')) !== 'true') fail(name, 'changing Matches dropped an answer');
  if (Math.abs((await page.evaluate(() => window.scrollY)) - y0) > 1) fail(name, 'changing Matches moved the page');
  await tap(page, '[data-gset="matches"]');
  if ((await page.getAttribute('[data-gans="stage-planning:2"]', 'aria-pressed')) !== 'true') fail(name, 'a match answer was lost by a round trip');
  await answer(page, 'stage-planning', 0);
  await answer(page, 'reloads', 1);
  await answer(page, 'trigger-control', 1);
  await answer(page, 'draw', 1);
  await tap(page, '[data-gact="done"]');
  await page.waitForSelector('.gs-picks');
  let got = await picks(page);
  if (JSON.stringify(got) !== JSON.stringify(['Transitions', 'Trigger control', 'Draw'])) fail(name, `the guess reads ${JSON.stringify(got)}`);
  if (!/A guess: Transitions/.test(await page.textContent('#as-h'))) fail(name, 'the heading does not name the first program');
  if ((await page.evaluate(() => window.scrollY)) !== 0) fail(name, 'the answer did not open at the top of the page');
  if ((await page.evaluate(() => document.activeElement && document.activeElement.id)) !== 'as-h') fail(name, 'the focus is not on the answer\'s heading');
  await look(page, `${name} answer`, `${name}-3-answer`);
  let s = await stored(page);
  if (!s || JSON.stringify(s.answers) !== JSON.stringify({ draw: 1, reloads: 1, transitions: 2, 'trigger-control': 1 }) || s.fresh !== false || s.matches !== true) {
    fail(name, `stored ${JSON.stringify(s)}`);
  }

  // On the landing, and after a reload.
  await page.goBack();
  await page.waitForSelector('.hero-leak');
  if (!/Transitions, Trigger control, Draw/.test(await page.textContent('.hero-leak-v'))) fail(name, 'the guess is not on the landing');
  if (!/Not measured/.test(await page.textContent('.hero-leak-when'))) fail(name, 'the landing does not say the guess is not measured');
  await look(page, `${name} landing, with a guess`, `${name}-4-landing-guess`);
  await page.reload();
  if (!/Transitions/.test(await page.textContent('.hero-leak-v').catch(() => ''))) fail(name, 'the guess is not on the landing after a reload');
  await tap(page, '.hero-leak a[data-pack]');
  await page.waitForFunction(() => /[?&]pack=transitions/.test(location.search), null, { timeout: 4000 }).catch(() => fail(name, 'Open Transitions did not open it'));
  await page.goBack();
  await page.waitForSelector('.hero-leak');

  // See the guess; a program in the list opens; Back returns to the answer.
  await tap(page, '[data-guess-open]');
  await page.waitForSelector('.gs-picks');
  await page.locator('.gs-pick-name').nth(2).tap();
  await page.waitForFunction(() => /[?&]pack=draw/.test(location.search), null, { timeout: 4000 }).catch(() => fail(name, 'a program in the answer did not open'));
  await page.goBack();
  await page.waitForSelector('.gs-picks').catch(() => fail(name, 'Back from a program did not return to the answer'));

  // A reload inside the guess shows the answer.
  await page.reload();
  await page.waitForSelector('.gs-picks').catch(() => fail(name, 'a reload in the guess did not show the answer'));

  // Answer again: the last answers are marked; new to dry fire goes first.
  await tap(page, '[data-gact="again"]');
  await page.waitForSelector('[data-gact="done"]');
  if ((await page.getAttribute('[data-gans="transitions:2"]', 'aria-pressed')) !== 'true') fail(name, 'Answer again does not start from the last answers');
  await tap(page, '[data-gset="fresh"]');
  await tap(page, '[data-gact="done"]');
  await page.waitForSelector('.gs-picks');
  got = await picks(page);
  if (JSON.stringify(got) !== JSON.stringify(['Start here', 'Transitions', 'Trigger control'])) fail(name, `new to dry fire reads ${JSON.stringify(got)}`);
  await look(page, `${name} answer, new`, `${name}-5-answer-new`);

  // The test from the answer, and Back to it.
  await tap(page, '.assess [data-test-open]');
  await page.waitForSelector('[data-act="begin"]').catch(() => fail(name, 'Test it did not open the test'));
  if (!/[?&]test=1/.test(page.url()) || /guess=1/.test(page.url())) fail(name, `the test's address reads ${page.url()}`);
  await page.goBack();
  await page.waitForSelector('.gs-picks').catch(() => fail(name, 'Back from the test did not return to the answer'));
  if (await page.$('[data-act="begin"]')) fail(name, 'the test is still on screen after Back');

  // Nothing marked: no program named, the test offered, the landing as before.
  await tap(page, '[data-gact="again"]');
  await tap(page, '[data-gset="trained"]');
  for (const p of ['transitions', 'reloads', 'trigger-control', 'draw']) await answer(page, p, 0);
  await tap(page, '[data-gact="done"]');
  await page.waitForSelector('.assess [data-test-open]');
  if (!/Nothing marked/.test(await page.textContent('#as-h'))) fail(name, 'nothing marked still names a program');
  await look(page, `${name} answer, nothing marked`, `${name}-6-nothing`);
  await page.goBack();
  await page.waitForSelector('.hero-find').catch(() => fail(name, 'with nothing marked the landing does not offer both ways in'));

  // A test result goes before a guess on the landing; the guess stays in reach.
  await page.evaluate((k) => {
    localStorage.setItem(k, JSON.stringify({ at: Date.now(), v: 1, fresh: false, matches: true, answers: { reloads: 2 } }));
    localStorage.setItem('torreld.tests.v1', JSON.stringify({ done: [{ id: 't1', at: Date.now(), v: 1, short: true,
      results: { press: { par: 0.5, over: false }, ready: { par: 1.5, over: false }, transition: { par: 1.2, over: false } } }] }));
  }, KEY);
  await page.reload();
  await page.waitForSelector('.hero-leak');
  if (!/Your largest leak/.test(await page.textContent('.hero-leak-h'))) fail(name, 'a guess went before a test result on the landing');
  if (!/See the guess/.test(await page.textContent('.hero-leak-acts'))) fail(name, 'with a test result the guess is out of reach');
  await look(page, `${name} landing, test and guess`, `${name}-7-landing-test`);
  await tap(page, '[data-guess-open]');
  await page.waitForSelector('.gs-picks');
  if (JSON.stringify(await picks(page)) !== JSON.stringify(['Reloads'])) fail(name, 'one statement marked should name one program');

  // A wide screen.
  await page.setViewportSize({ width: 1280, height: 800 });
  await look(page, `${name} answer, wide`, `${name}-8-answer-wide`);
  await tap(page, '[data-gact="again"]');
  await look(page, `${name} questions, wide`, `${name}-9-questions-wide`);

  for (const e of errors) fail(name, `page error: ${e}`);
  await browser.close();
}

if (findings.length) {
  console.log(`guess-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log('  ' + f);
  process.exit(1);
}
console.log(`guess-check: clean (${engines.join(', ')})`);
