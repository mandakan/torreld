// Accessibility and interaction check for the built page: axe (WCAG 2.2 AA
// rules) on the landing and every pack, with the timer sheet closed, open, and
// with Edit timer open, at a phone and a desktop viewport, plus the checks axe
// cannot make: reflow at 320 px, text spacing, focus into and out of the
// sheet, the spoken timer state, the armed sheet fitting a 360 x 640 phone,
// Back and Forward, and dragging the sheet.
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
        if (id === packs[0]) {
          await page.locator('#setToggle').click();
          await axe(page, `${where} sheet open, Edit timer open`);
          await page.locator('#setToggle').click();
        }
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
      // The page scrolls to the armed card. Scan once it has stopped: a scan
      // in mid-scroll reads whatever happens to be passing under the bars.
      await page.evaluate(() => new Promise((res) => {
        let last = -1, same = 0;
        (function tick() {
          same = scrollY === last ? same + 1 : 0; last = scrollY;
          if (same >= 10) res(); else requestAnimationFrame(tick);
        })();
      }));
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
    await page.evaluate(() => { const g = document.getElementById('go'); if (/stop/i.test(g.textContent)) g.click(); });
    await ctx.close();
  }

  // ----- Phone interaction: 360 x 640 is a phone with its browser bars shown.
  {
    const where = `${name} 360x640`;
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
    const open = () => page.evaluate(() => document.getElementById('console').getAttribute('aria-expanded'));
    const box = (id) => page.evaluate((i) => {
      const r = document.getElementById(i).getBoundingClientRect();
      return { top: r.top, bottom: r.bottom };
    }, id);
    const first = (await (async () => { await page.goto(base); return page.evaluate(() => window.TORRELD.packs[0].id); })());
    const packUrl = `${base}?pack=${first}`;

    // 1. The armed sheet fits: readout, status, Start/Stop (and Next drill in
    //    a session) on screen without scrolling; every sheet control >= 44 px.
    async function fits(label, ids) {
      for (const id of ids) {
        const b = await box(id);
        if (b.top < 0 || b.bottom > 640) fail(`${where} ${label}`, `#${id} is off screen (${Math.round(b.top)}-${Math.round(b.bottom)})`);
      }
      const small = await page.evaluate(() => [...document.querySelectorAll('#console button, #console input')]
        .filter((el) => el.offsetParent && el.id !== 'goMini' && !el.closest('#consoleBar'))
        .map((el) => { const r = el.getBoundingClientRect(); return { id: el.id, w: r.width, h: r.height }; })
        .filter((r) => r.w < 44 || r.h < 44));
      for (const s of small) fail(`${where} ${label}`, `#${s.id} is ${Math.round(s.w)}x${Math.round(s.h)}, under 44 px`);
    }
    await page.goto(packUrl);
    await page.locator('button[data-label]').first().click();
    await fits('drill armed', ['readout', 'status', 'go']);
    await page.locator('#setToggle').click();
    await fits('Edit timer open', ['go']);
    await page.locator('#setToggle').click();
    await page.goto(packUrl);
    if (await page.locator('.day-run').count()) {
      await page.locator('.day-run').first().click();
      await fits('session running', ['readout', 'status', 'go', 'sessNext']);
    }

    // 2. History. Clear the remembered pack so a bare visit shows the landing.
    await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    await page.goto('about:blank');
    await page.goto(base);
    const card = page.locator(`.pcard[data-pack="${first}"]`);
    await page.evaluate(() => window.scrollTo(0, 600));
    const landingY = await page.evaluate(() => Math.round(window.scrollY));
    const len0 = await page.evaluate(() => history.length);
    await card.evaluate((el) => el.click());
    let st = await page.evaluate(() => ({ id: window.TORRELD.activeId, y: Math.round(window.scrollY), len: history.length }));
    if (st.id !== first) fail(where, 'a landing card did not open its pack');
    if (st.y !== 0) fail(where, `a pack opens scrolled to ${st.y}, not the top`);
    if (st.len !== len0 + 1) fail(where, 'opening a pack added no history entry');
    await page.goBack();
    st = await page.evaluate(() => ({ landing: document.body.classList.contains('is-landing'), y: Math.round(window.scrollY) }));
    if (!st.landing) fail(where, 'Back from a pack did not show the landing');
    if (Math.abs(st.y - landingY) > 2) fail(where, `Back put the landing at ${st.y}, not ${landingY}`);
    await page.goForward();
    if ((await page.evaluate(() => window.TORRELD.activeId)) !== first) fail(where, 'Forward did not show the pack again');
    const len1 = await page.evaluate(() => history.length);
    for (const tab of ['#drills', '#references', '#program']) await page.locator(`#topnav a[href="${tab}"]`).click();
    if ((await page.evaluate(() => history.length)) !== len1) fail(where, 'section tabs add history entries');
    const arm = page.locator('button[data-label]').first();
    await arm.focus();
    await page.keyboard.press('Enter');
    if ((await open()) !== 'true') fail(where, 'arming a drill did not open the sheet');
    await page.goBack();
    await page.waitForTimeout(100);
    st = await page.evaluate(() => ({
      open: document.getElementById('console').getAttribute('aria-expanded'),
      pack: window.TORRELD.activeId,
      focus: document.activeElement && document.activeElement.getAttribute('data-label'),
    }));
    if (st.open !== 'false' || !st.pack) fail(where, `Back with the sheet open did not just close it (${JSON.stringify(st)})`);
    if (!st.focus) fail(where, 'Back closing the sheet did not return focus to the Arm button');
    // Leaving a pack stops a running timer: by Up, and by Back.
    for (const how of ['up', 'back']) {
      if (how === 'back') { await page.goForward(); if (!(await page.evaluate(() => window.TORRELD.activeId))) await card.evaluate((el) => el.click()); }
      await page.locator('button[data-label]').first().click();
      await page.evaluate(() => { document.getElementById('fDmin').value = 5; document.getElementById('fDmax').value = 5; document.getElementById('go').click(); });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(100);
      if (how === 'up') await page.locator('.brand-home').click(); else await page.goBack();
      await page.waitForTimeout(100);
      st = await page.evaluate(() => ({ landing: document.body.classList.contains('is-landing'), status: document.getElementById('status').textContent }));
      if (!st.landing) fail(where, `${how} from a pack did not show the landing`);
      if (!/ready/i.test(st.status)) fail(where, `leaving a pack by ${how} left the timer running (${st.status})`);
    }
    await ctx.close();

    // Bare URL that resumes the last pack: Back shows the landing.
    const ctx2 = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce' });
    const p2 = await ctx2.newPage();
    p2.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
    await p2.goto(base);
    await p2.locator(`.pcard[data-pack="${first}"]`).click();
    await p2.goto('about:blank');
    await p2.goto(base);
    if ((await p2.evaluate(() => window.TORRELD.activeId)) !== first) fail(where, 'a bare visit did not resume the last pack');
    else {
      await p2.goBack();
      if (!(await p2.evaluate(() => document.body.classList.contains('is-landing')))) fail(where, 'Back from a resumed pack did not show the landing');
    }
    await ctx2.close();

    // 2b. A tap on the dimmed page closes the sheet and reaches nothing under
    //     it: not by the tap itself, and not by a click that follows it.
    const ctxT = await browser.newContext({ viewport: { width: 384, height: 780 }, hasTouch: true });
    const pT = await ctxT.newPage();
    await pT.goto(packUrl);
    await pT.locator('button[data-label]').first().click();
    await pT.waitForTimeout(400);
    const under = await pT.evaluate(() => {
      const d = document.querySelector('details.read:not([open])');
      d.setAttribute('data-under', '');
      document.documentElement.style.scrollBehavior = 'auto';
      scrollTo(0, scrollY + d.getBoundingClientRect().top - 200);
      const r = d.querySelector('summary').getBoundingClientRect();
      return { x: r.left + 60, y: r.top + r.height / 2 };
    });
    await pT.touchscreen.tap(under.x, under.y);
    // The click a phone can send after the tap, straight at the row.
    await pT.evaluate(() => document.querySelector('[data-under] summary').click());
    await pT.waitForTimeout(100);
    const tapped = await pT.evaluate(() => ({
      sheet: document.getElementById('console').getAttribute('aria-expanded'),
      under: document.querySelector('[data-under]').open,
    }));
    if (tapped.sheet !== 'false') fail(where, 'a tap on the dimmed page did not close the sheet');
    if (tapped.under) fail(where, 'a tap on the dimmed page opened the row under it');
    await pT.waitForTimeout(500);
    await pT.evaluate(() => document.querySelector('[data-under] summary').click());
    if (!(await pT.evaluate(() => document.querySelector('[data-under]').open))) fail(where, 'the row under the sheet does not open after the sheet has closed');
    await ctxT.close();

    // 3. Drag the sheet (pointer events; a mouse drives them in both engines).
    const ctx3 = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce' });
    const p3 = await ctx3.newPage();
    p3.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
    await p3.goto(packUrl);
    const isOpen = () => p3.evaluate(() => document.getElementById('console').getAttribute('aria-expanded'));
    async function drag(sel, dy) {
      const r = await p3.locator(sel).boundingBox();
      const x = r.x + Math.min(r.width / 2, 60), y = r.y + r.height / 2;
      await p3.mouse.move(x, y);
      await p3.mouse.down();
      for (let i = 1; i <= 10; i++) { await p3.mouse.move(x, y + (dy * i) / 10); await p3.waitForTimeout(30); }
      await p3.mouse.up();
      await p3.waitForTimeout(80);
    }
    await drag('#consoleBarInfo', -200);
    if ((await isOpen()) !== 'true') fail(where, 'dragging the bar up did not open the sheet');
    await drag('#consoleGrip', 200);
    if ((await isOpen()) !== 'false') fail(where, 'dragging the grip down did not close the sheet');
    await drag('#consoleBarInfo', -4);
    if ((await isOpen()) !== 'true') fail(where, 'a short move on the bar is not a tap');
    await drag('#consoleGrip', 4);
    if ((await isOpen()) !== 'false') fail(where, 'a short move on the grip is not a tap');
    await drag('#consoleGrip', -40);
    if ((await isOpen()) !== 'false') fail(where, 'a short slow drag toggled the sheet');
    await p3.locator('#consoleBarInfo').click();
    await p3.locator('#setToggle').click();
    await drag('#consoleScroll', 200);
    if ((await isOpen()) !== 'true') fail(where, 'a drag in the sheet body closed the sheet');
    const sc = p3.locator('#consoleScroll');
    await sc.hover();
    await p3.mouse.wheel(0, 300);
    await p3.waitForTimeout(150);
    if ((await sc.evaluate((el) => el.scrollTop)) <= 0) fail(where, 'the sheet body does not scroll');
    await ctx3.close();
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
