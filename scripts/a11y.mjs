// Accessibility check for the built page: axe (WCAG 2.2 AA rules) on the
// landing and every pack, with the timer sheet closed and open, at a phone and
// a desktop viewport, plus the checks axe cannot make: reflow at 320 px, text
// spacing, focus into and out of the sheet, and the spoken timer state.
//
//   node scripts/a11y.mjs [--engine chromium|webkit|both]
//
// Needs playwright and axe-core resolvable from NODE_PATH or a local install.
// Exits 1 on any finding.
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
const base = pathToFileURL(resolve('dist/index.html')).href;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 800 },
];
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

async function axe(page, where) {
  await page.evaluate(axeSrc);
  const r = await page.evaluate((tags) => axe.run(document, { runOnly: tags }), TAGS);
  for (const v of r.violations) {
    fail(where, `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')}`);
  }
}

for (const name of engines) {
  const browser = await pw[name].launch();
  for (const vp of VIEWPORTS) {
    // Reduced motion: the page cancels its transitions, so a scan never lands
    // mid-fade and reads a half-blended colour.
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => fail(`${name} ${vp.name}`, `page error: ${e.message}`));
    await page.goto(base);
    const packs = await page.evaluate(() => window.TORRELD.packs.map((p) => p.id));
    await axe(page, `${name} ${vp.name} landing`);

    for (const id of packs) {
      const where = `${name} ${vp.name} ${id}`;
      await page.goto(`${base}?pack=${id}`);
      await axe(page, where);

      // Arm the first drill and open the sheet; scan again with the panel live.
      const arm = page.locator('button[data-label]').first();
      const armName = await arm.getAttribute('aria-label');
      if (!armName || !armName.startsWith('Arm timer: ')) fail(where, 'arm button has no drill in its name');
      await arm.click();
      if (vp.name === 'phone') {
        const opener = page.locator('#consoleBarInfo');
        if ((await opener.getAttribute('aria-expanded')) !== 'true') await opener.click();
        await page.waitForTimeout(350);
        await axe(page, `${where} sheet open`);
        const inside = await page.evaluate(() => !!document.activeElement.closest('#console'));
        if (!inside) fail(where, 'focus is outside the open timer sheet');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(350);
        const state = await page.evaluate(() => ({
          expanded: document.getElementById('console').getAttribute('aria-expanded'),
          inert: document.getElementById('consolePanel').hasAttribute('inert'),
          focus: document.activeElement.id || document.activeElement.tagName,
        }));
        if (state.expanded !== 'false' || !state.inert) fail(where, `Escape did not close the sheet (${JSON.stringify(state)})`);
        if (state.focus === 'BODY') fail(where, 'focus is lost after the sheet closes');
      }
    }

    // Run a session from the first pack that has one: scan with the session
    // strip showing, step to the end by keyboard, and check focus survives.
    for (const id of packs) {
      await page.goto(`${base}?pack=${id}`);
      const run = page.locator('.day-run').first();
      if (!(await run.count())) continue;
      const where = `${name} ${vp.name} ${id} session`;
      await run.click();
      await page.waitForTimeout(100);
      await axe(page, where);
      for (let i = 0; i < 6 && !(await page.locator('#sess').isHidden()); i++) {
        await page.locator('#sessNext').focus();
        await page.keyboard.press('Enter');
      }
      const end = await page.evaluate(() => ({
        hidden: document.getElementById('sess').hidden,
        focus: document.activeElement.id || document.activeElement.tagName,
      }));
      if (!end.hidden) fail(where, 'the session never ended');
      if (end.focus === 'BODY') fail(where, 'focus is lost when the session ends');
      // The finished session is marked in text, counted, and spoken.
      const done = await page.evaluate(() => ({
        mark: document.querySelector('.day .day-state').textContent,
        line: document.getElementById('weekProg').textContent,
        live: document.getElementById('timerLive').textContent,
      }));
      if (!/done/.test(done.mark)) fail(where, 'the finished session is not marked done');
      if (!/1 of \d+ sessions done/.test(done.line)) fail(where, `progress line reads "${done.line}"`);
      if (done.live !== done.line) fail(where, `the result is not spoken (live region says "${done.live}")`);
      await axe(page, `${where} done`);
      break;
    }

    // Spoken timer state: start a run and read the live region.
    await page.goto(`${base}?pack=${packs[0]}`);
    await page.locator('button[data-label]').first().click();
    await page.evaluate(() => { document.getElementById('fDmin').value = 0; document.getElementById('fDmax').value = 0; });
    await page.evaluate(() => document.getElementById('go').click());
    await page.waitForTimeout(200);
    const spoken = await page.locator('#timerLive').textContent();
    if (!/go|stand by/i.test(spoken || '')) fail(`${name} ${vp.name}`, `timer state not spoken (live region says "${spoken}")`);
    await page.evaluate(() => document.getElementById('reset').click());
    await ctx.close();
  }

  // Reflow (1.4.10): 320 CSS px wide is 1280 px at 400% zoom. No sideways scroll.
  // Text spacing (1.4.12): the WCAG overrides must not clip or cause overflow.
  const ctx = await browser.newContext({ viewport: { width: 320, height: 256 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(base);
  const packs = await page.evaluate(() => window.TORRELD.packs.map((p) => p.id));
  for (const q of ['', ...packs.map((id) => `?pack=${id}`)]) {
    await page.goto(base + q);
    for (const spaced of [false, true]) {
      if (spaced) {
        await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' });
      }
      const wide = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth <= vw) return null;
        const el = [...document.querySelectorAll('body *')].find((e) => e.getBoundingClientRect().right > vw + 1 && getComputedStyle(e).position !== 'fixed');
        return el ? (el.className || el.tagName) : 'unknown';
      });
      if (wide) fail(`${name} 320px ${q || 'landing'}${spaced ? ' text spacing' : ''}`, `page scrolls sideways (${wide})`);
    }
  }
  await ctx.close();
  await browser.close();
}

if (findings.length) {
  console.error(`a11y: ${findings.length} finding(s)`);
  for (const f of findings) console.error('  ' + f);
  process.exit(1);
}
console.log(`a11y: clean (${engines.join(', ')})`);
