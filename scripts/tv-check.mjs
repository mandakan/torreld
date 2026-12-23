// TV check for the built page: a remote has arrows, OK and Back, nothing else.
//
//   - Without ?tv=1 on a desktop browser nothing changes: arrows do not move focus.
//   - With ?tv=1 at 1920x1080: arrows and Enter alone open a program, arm a
//     drill and start it; the running timer covers the screen in large type;
//     Enter stops it; Back returns to the programs.
//   - Every control on the landing, in a program, in stage math and in the guess can be
//     reached by arrows.
//   - The TV views pass axe.
//
//   node scripts/tv-check.mjs [--engine chromium|webkit|both]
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
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

async function axe(page, where) {
  await page.waitForTimeout(350);
  await page.evaluate(axeSrc);
  const res = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  for (const v of res.violations) fail(where, `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`);
}

const active = (page) => page.evaluate(() => {
  const a = document.activeElement;
  return a ? { id: a.id, cls: String(a.className || ''), tag: a.tagName, text: (a.textContent || '').trim().slice(0, 40) } : null;
});

// The remote's Back key (webOS 461), sent after this call returns: going
// back can replace the page under a running evaluate.
const back = (page) => page.evaluate(() => { setTimeout(() => document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 461, bubbles: true, cancelable: true })), 30); });

// Press a key until `test(active)` holds; false after `max` presses.
async function pressUntil(page, key, test, max) {
  const trail = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(key);
    const a = await active(page);
    if (test(a)) return true;
    trail.push(a ? `${a.tag}${a.id ? '#' + a.id : ''}:${a.text.slice(0, 12)}` : 'none');
  }
  if (process.env.TV_TRACE) console.log(trail.join(' > '));
  return false;
}

// Walk the focus graph with synthetic arrow keys from the first control and
// list the visible controls no sequence of arrows reaches.
const unreachable = (page) => page.evaluate(() => {
  const SEL = 'a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
  const vis = (el) => {
    if (el.closest('[inert]') || el.closest('[hidden]')) return false;
    const shut = el.closest('details:not([open])');
    if (shut && !(el.tagName === 'SUMMARY' && el.parentNode === shut)) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  };
  const all = Array.from(document.querySelectorAll(SEL)).filter(vis).filter((el) => !el.classList.contains('skip'));
  const seen = new Set();
  const queue = [];
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (document.activeElement) document.activeElement.blur();
  const press = (key) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  for (let i = 0; i < 12 && (!document.activeElement || document.activeElement === document.body); i++) {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
  }
  if (document.activeElement && document.activeElement !== document.body) { seen.add(document.activeElement); queue.push(document.activeElement); }
  while (queue.length) {
    const el = queue.shift();
    for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
      // A step may only scroll; keep pressing while the page still moves.
      el.focus({ preventScroll: true });
      if (!el.closest('#console')) el.scrollIntoView({ block: 'center', behavior: 'instant' });
      for (let i = 0; i < 12; i++) {
        const y = window.scrollY;
        press(key);
        const a = document.activeElement;
        if ((a !== el && a !== document.body) || window.scrollY === y) break;
      }
      const now = document.activeElement;
      if (now && now !== el && now !== document.body && !seen.has(now)) { seen.add(now); queue.push(now); }
    }
  }
  return all.filter((el) => !seen.has(el)).map((el) => (el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0]) + ' "' + (el.textContent || '').trim().slice(0, 30) + '"');
});

for (const name of engines) {
  const browser = await pw[name].launch();

  // Off by default.
  {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await ctx.newPage();
    await page.goto(URL_);
    if (await page.evaluate(() => document.documentElement.classList.contains('tv'))) fail(name, 'TV mode is on without being asked');
    await page.keyboard.press('ArrowDown');
    const a = await active(page);
    if (a && a.tag !== 'BODY') fail(name, 'an arrow key moved the focus outside TV mode');
    await ctx.close();
  }

  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(URL_ + '?tv=1');
  if (!(await page.evaluate(() => document.documentElement.classList.contains('tv')))) fail(name, '?tv=1 did not turn TV mode on');
  await axe(page, `${name} tv landing`);

  const lost = await unreachable(page);
  if (lost.length) fail(`${name} landing`, `not reachable by arrows: ${lost.join(', ')}`);
  await page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); document.activeElement && document.activeElement.blur(); });

  // The tabs answer Enter, and what they show is in reach of the arrows.
  for (const tab of ['match', 'programs']) {
    await page.focus(`#topnav a[data-tab="${tab}"]`);
    await page.keyboard.press('Enter');
    if ((await page.evaluate(() => window.TORRELD.tab)) !== tab) fail(name, `Enter on the ${tab} tab did not show it`);
    await axe(page, `${name} tv ${tab}`);
    const lostTab = await unreachable(page);
    if (lostTab.length) fail(`${name} ${tab}`, `not reachable by arrows: ${lostTab.join(', ')}`);
  }
  await page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); document.activeElement && document.activeElement.blur(); });

  // Open a program with arrows and Enter.
  if (!(await pressUntil(page, 'ArrowDown', (a) => a && /\bpcard\b/.test(a.cls), 30))) fail(name, 'arrows never reached a program card');
  if (shots) await page.screenshot({ path: `${shots}/${name}-landing.png` });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => /[?&]pack=/.test(location.search), null, { timeout: 4000 }).catch(() => fail(name, 'Enter on a program card did not open it'));
  await page.waitForTimeout(400);

  const lostPack = await unreachable(page);
  if (lostPack.length) fail(`${name} program`, `not reachable by arrows: ${lostPack.join(', ')}`);
  await page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); document.activeElement && document.activeElement.blur(); });

  // Arm a drill.
  if (!(await pressUntil(page, 'ArrowDown', (a) => a && a.tag === 'BUTTON' && !a.id && /^(Run|Arm)/i.test(a.text), 80))) fail(name, 'arrows never reached a drill\'s Run button');
  if (shots) await page.screenshot({ path: `${shots}/${name}-program.png` });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  if (await page.evaluate(() => document.getElementById('armedLabel').textContent.trim() === '- none -')) fail(name, 'Enter on Run armed nothing');
  await axe(page, `${name} tv program, armed`);

  // Reach Start and run.
  // Arming puts the focus on Start; Up returns to the drill, Down from the
  // page's end comes back.
  if (((await active(page)) || {}).id !== 'go') fail(name, 'arming a drill did not put the focus on Start');
  for (let i = 0; i < 6 && await page.evaluate(() => !!document.activeElement.closest('#console')); i++) await page.keyboard.press('ArrowUp');
  if (await page.evaluate(() => { const a = document.activeElement; return a === document.body || !!a.closest('#console, .topbar'); })) fail(name, 'Up from the dock did not return to the page');
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  if (!(await pressUntil(page, 'ArrowDown', (x) => x && x.id === 'go', 40))) fail(name, 'Down from the end of the page never reached Start');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  const big = await page.evaluate(() => {
    const b = document.querySelector('.tv-big'), r = document.querySelector('.tv-read');
    if (!b || b.hidden) return null;
    const box = r.getBoundingClientRect();
    return { text: r.textContent, real: document.getElementById('readout').textContent, h: box.height, vh: window.innerHeight, name: document.querySelector('.tv-name').textContent };
  });
  if (!big) fail(name, 'the big timer did not show while running');
  else {
    if (big.text !== big.real) fail(name, `the big timer shows ${big.text}, the timer ${big.real}`);
    if (!big.name || big.name === '- none -') fail(name, 'the big timer has no drill name');
  }
  if (shots) await page.screenshot({ path: `${shots}/${name}-running.png` });
  await axe(page, `${name} tv running`);

  // Enter stops; so does Back, tried on a second run.
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  if (await page.evaluate(() => !document.querySelector('.tv-big').hidden)) fail(name, 'Enter did not stop the running timer');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  if (await page.evaluate(() => document.querySelector('.tv-big').hidden)) fail(name, 'Enter did not start the timer again');
  await back(page);
  await page.waitForTimeout(300);
  if (await page.evaluate(() => !document.querySelector('.tv-big').hidden)) fail(name, 'Back did not stop the running timer');
  if (!/[?&]pack=/.test(await page.evaluate(() => location.search))) fail(name, 'Back left the program while it only had to stop the timer');

  // Back with nothing running goes back to the programs.
  await back(page);
  await page.waitForFunction(() => !/[?&]pack=/.test(location.search), null, { timeout: 4000 }).catch(() => fail(name, 'Back did not return to the programs'));

  // The guess: arrows reach every control on the questions and on the answer.
  await page.goto(URL_ + '?guess=1');
  await page.waitForSelector('[data-gact="done"]');
  const lostAsk = await unreachable(page);
  if (lostAsk.length) fail(`${name} guess, questions`, `not reachable by arrows: ${lostAsk.join(', ')}`);
  await axe(page, `${name} tv guess, questions`);
  await page.click('[data-gans="draw:2"]');
  await page.click('[data-gans="reloads:1"]');
  await page.click('[data-gact="done"]');
  await page.waitForSelector('.gs-picks');
  const lostAns = await unreachable(page);
  if (lostAns.length) fail(`${name} guess, answer`, `not reachable by arrows: ${lostAns.join(', ')}`);
  await axe(page, `${name} tv guess, answer`);
  await page.evaluate(() => localStorage.removeItem('torreld.guess.v1'));

  // The lessons and the deep dive: every field and switch.
  for (const [view, sel] of [['calc', '#st-short'], ['numbers', '#calcHf'], ['plan', '#pl-h']]) {
    await page.goto(`${URL_}?${view}=1`);
    await page.waitForSelector(sel);
    const lostCalc = await unreachable(page);
    if (lostCalc.length) fail(`${name} stage math, ${view}`, `not reachable by arrows: ${lostCalc.join(', ')}`);
    await axe(page, `${name} tv stage math, ${view}`);
  }

  // Remembered without the flag; ?tv=0 turns it off.
  await page.goto(URL_);
  if (!(await page.evaluate(() => document.documentElement.classList.contains('tv')))) fail(name, 'TV mode was not remembered');
  await page.goto(URL_ + '?tv=0');
  if (await page.evaluate(() => document.documentElement.classList.contains('tv'))) fail(name, '?tv=0 did not turn TV mode off');

  for (const e of errors) fail(name, `page error: ${e}`);
  await browser.close();
}

if (findings.length) {
  console.log(`tv-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log('  ' + f);
  process.exit(1);
}
console.log(`tv-check: clean (${engines.join(', ')})`);
