// Accessibility and interaction check for the built page: axe (WCAG 2.2 AA
// rules) on the landing and every pack, with the timer sheet closed, open, and
// with Edit timer open, at a phone and a desktop viewport, plus the checks axe
// cannot make: reflow at 320 px, text spacing, focus into and out of the
// sheet, the spoken timer state, the armed sheet fitting a 360 x 640 phone,
// Back and Forward, dragging the sheet, and the screen kept on while a set runs.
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
let packIds = [];
const page0Packs = async () => packIds;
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
    packIds = packs;
    await axe(page, `${name} ${vp.name} landing`);
    for (const tab of ['programs', 'match']) {
      await page.goto(`${base}?tab=${tab}`);
      await axe(page, `${name} ${vp.name} ${tab}`);
    }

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

    // A session with one drill a sight: each Run button arms its own.
    await page.goto(`${base}?pack=grip-first`);
    for (const [sight, title] of [['dot', 'Target-focused presentation'], ['irons', 'Front sight presentation']]) {
      await page.locator(`.day-run[data-sight="${sight}"]`).click();
      const armed = await page.locator('.card.armed').textContent();
      if (!armed.includes(title)) fail(`${name} ${vp.name} grip-first`, `Run, ${sight} does not arm ${title}`);
      if (!/1 of 1/.test(await page.locator('#sessText').textContent())) fail(`${name} ${vp.name} grip-first`, `Run, ${sight} queues more than one drill`);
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
      const ended = () => page.evaluate(() => document.getElementById('sess').hidden);
      for (let i = 0; i < 6 && !(await ended()); i++) {
        // On a phone Next drill is in the sheet, which arming leaves closed.
        if (vp.name === 'phone' && (await page.locator('#consoleBarInfo').getAttribute('aria-expanded')) !== 'true') {
          await page.locator('#consoleBarInfo').click();
        }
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
      // Scanned from the top of the page: where the result sits, a link in
      // the plan can lie half under a fixed bar and read as too small.
      // The page first goes to the result, a frame or two after the tap.
      await page.evaluate(() => new Promise((res) => {
        let last = -1, same = 0;
        (function tick() {
          same = scrollY === last ? same + 1 : 0; last = scrollY;
          if (same >= 10) res(); else requestAnimationFrame(tick);
        })();
      }));
      await page.evaluate(() => window.scrollTo(0, 0));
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

  // ----- The screen stays on while a set runs, and may sleep again after it:
  //       a stand-in counts the locks held, since no engine here has a screen.
  {
    const where = `${name} screen lock`;
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
    await page.addInitScript(() => {
      window.locks = [];
      const request = async () => {
        const w = new EventTarget();
        w.release = async () => { window.locks = window.locks.filter((l) => l !== w); w.dispatchEvent(new Event('release')); };
        window.locks.push(w);
        return w;
      };
      Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
    });
    await page.goto(`${base}?pack=${packIds[0]}`);
    await page.locator('button[data-label]').first().click();
    const go = () => page.evaluate(() => document.getElementById('go').click());
    const held = async () => { await page.waitForTimeout(50); return page.evaluate(() => window.locks.length); };
    const set = (d, p) => page.evaluate(([dd, pp]) => {
      for (const id of ['fDmin', 'fDmax']) document.getElementById(id).value = dd;
      document.getElementById('fPar').value = pp;
      document.getElementById('fReps').value = 1;
    }, [d, p]);
    await set(5, 1);
    if (await held()) fail(where, 'held before the timer runs');
    await go();
    if ((await held()) !== 1) fail(where, 'not held while the timer waits for the beep');
    // The browser drops it when the page is hidden; coming back asks again.
    await page.evaluate(() => window.locks[0] && window.locks[0].release());
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    if ((await held()) !== 1) fail(where, 'not taken back when the page is shown again');
    await go();
    if (await held()) fail(where, 'still held after Stop');
    await go();
    await go();
    if (await held()) fail(where, 'still held after a quick Start and Stop');
    await set(0, 0.3);
    await go();
    await page.waitForTimeout(700);
    if (await held()) fail(where, 'still held when the set is done');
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
    if ((await open()) !== 'false') fail(where, 'arming a drill on a phone opened the sheet over it');
    await page.locator('#consoleBarInfo').click();
    await fits('drill armed', ['readout', 'status', 'go']);
    await page.locator('#setToggle').click();
    await fits('Edit timer open', ['go']);
    await page.locator('#setToggle').click();
    await page.goto(packUrl);
    if (await page.locator('.day-run').count()) {
      await page.locator('.day-run').first().click();
      await page.locator('#consoleBarInfo').click();
      await fits('session running', ['readout', 'status', 'go', 'sessNext']);
    }

    // 2. History, from the list of programs.
    await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    await page.goto('about:blank');
    await page.goto(base + '?tab=programs');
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
    if ((await page.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-label'))) === null) fail(where, 'arming a drill by keyboard moved the focus off its button');
    await page.locator('#consoleBarInfo').focus();
    await page.keyboard.press('Enter');
    if ((await open()) !== 'true') fail(where, 'the bar did not open the sheet');
    await page.goBack();
    await page.waitForTimeout(100);
    st = await page.evaluate(() => ({
      open: document.getElementById('console').getAttribute('aria-expanded'),
      pack: window.TORRELD.activeId,
      focus: document.activeElement && document.activeElement.id,
    }));
    if (st.open !== 'false' || !st.pack) fail(where, `Back with the sheet open did not just close it (${JSON.stringify(st)})`);
    if (st.focus !== 'consoleBarInfo') fail(where, `Back closing the sheet did not return focus to the bar that opened it (${st.focus})`);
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

    // Tabs. From Train a tab is a new entry and Back returns to Train;
    // between the other two the entry is replaced. A tab pressed keeps the
    // focus. A bare visit shows Train, also after a program was open.
    const ctx2 = await browser.newContext({ viewport: { width: 360, height: 640 }, reducedMotion: 'reduce' });
    const p2 = await ctx2.newPage();
    p2.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
    await p2.goto(base);
    const tabNow = () => p2.evaluate(() => ({
      tab: window.TORRELD.tab, q: new URL(location.href).searchParams.get('tab'), len: history.length,
      focus: document.activeElement && document.activeElement.getAttribute('data-tab'),
      current: [...document.querySelectorAll('#tabs a[aria-current]')].map((a) => a.getAttribute('data-tab')).join(','),
    }));
    let t0 = await tabNow();
    if (t0.tab !== 'train' || t0.q !== null) fail(where, `a bare visit shows ${t0.tab}, not Train`);
    await p2.locator('#tabs a[data-tab="programs"]').focus();
    await p2.keyboard.press('Enter');
    let t1 = await tabNow();
    if (t1.tab !== 'programs' || t1.q !== 'programs' || t1.current !== 'programs') fail(where, `the Programs tab did not show Programs (${JSON.stringify(t1)})`);
    if (t1.len !== t0.len + 1) fail(where, 'a tab from Train added no history entry');
    if (t1.focus !== 'programs') fail(where, `the tab pressed lost the focus (${t1.focus})`);
    if (!(await p2.locator('.pcard[data-pack]').count())) fail(where, 'Programs lists no program');
    // Each row says what the program trains, and then the fault, labelled.
    const bare = await p2.evaluate(() => [...document.querySelectorAll('.pcard[data-pack]')].filter((a) => {
      const line = a.querySelector('.pcard-line'), when = a.querySelector('.pcard-if');
      return !line || !when || !/^Run this if: \S/.test(when.textContent) || !(line.compareDocumentPosition(when) & Node.DOCUMENT_POSITION_FOLLOWING);
    }).map((a) => a.getAttribute('data-pack')));
    if (bare.length) fail(where, `rows without what they train and then "Run this if": ${bare.join(', ')}`);
    await p2.locator('#tabs a[data-tab="match"]').click();
    t1 = await tabNow();
    if (t1.tab !== 'match' || t1.len !== t0.len + 1) fail(where, `Programs to Match is not one entry (${JSON.stringify(t1)})`);
    for (const sel of ['[data-plan-open]', '[data-calc-open]', '[data-numbers-open]', '.pcard[data-at]']) {
      if ((await p2.locator(sel).count()) !== 1) fail(where, `Match does not list ${sel} once`);
    }
    await p2.goBack();
    t1 = await tabNow();
    if (t1.tab !== 'train' || t1.q !== null || t1.current !== 'train') fail(where, `Back from a tab did not show Train (${JSON.stringify(t1)})`);
    await p2.goForward();
    await p2.locator('#tabs a[data-tab="train"]').click();
    t1 = await tabNow();
    if (t1.tab !== 'train' || t1.q !== null) fail(where, `the Train tab did not show Train (${JSON.stringify(t1)})`);
    // The drill listed on Match opens its program at that drill.
    await p2.goto(base + '?tab=match');
    const at = await p2.getAttribute('.pcard[data-at]', 'data-at');
    await p2.locator('.pcard[data-at]').click();
    await p2.waitForTimeout(100);
    const drill = await p2.evaluate((id) => ({ hash: location.hash, top: Math.round(document.getElementById(id).getBoundingClientRect().top), safety: !!document.querySelector('#' + id + ' .card-safety') }), at);
    if (drill.hash !== '#' + at || drill.top < 0 || drill.top > 200) fail(where, `the drill on Match did not open at its card (${JSON.stringify(drill)})`);
    if (!drill.safety) fail(where, 'the drill opened from Match does not point to the safety steps');
    await p2.goBack();
    if ((await tabNow()).tab !== 'match') fail(where, 'Back from the drill did not show Match');
    await p2.goto(`${base}?pack=${first}`);
    await p2.goto('about:blank');
    await p2.goto(base);
    if (await p2.evaluate(() => window.TORRELD.activeId)) fail(where, 'a bare visit opened a program, not Train');
    // Train before anything is run: where to start, the two ways to find a
    // fault, and the safety steps, all four.
    if (!(await p2.locator('.top-card a[data-pack="start-here"]').count())) fail(where, 'Train does not offer Start here on a first visit');
    if ((await p2.locator('.landing .safety li').count()) !== 4) fail(where, 'Train does not show the four safety steps');
    // The link to the list, in the page: Programs, and Back returns to Train.
    if ((await p2.locator('.top-all a[data-tab="programs"]').count()) !== 1) fail(where, 'Train has no link to all programs');
    else {
      await p2.locator('.top-all a').click();
      if ((await tabNow()).tab !== 'programs' || !(await p2.locator('.pcard[data-pack]').count())) fail(where, 'All programs on Train did not show Programs');
      await p2.goBack();
      if ((await tabNow()).tab !== 'train') fail(where, 'Back from All programs did not show Train');
    }
    // Train with a session run: the next one, and Run starts it.
    await p2.evaluate((id) => localStorage.setItem('torreld.log.v1', JSON.stringify({ done: [{ id: 'a11y-1', pack: id, session: 0, at: Date.now() }] })), first);
    await p2.reload();
    await axe(p2, `${where} train, a session run`);
    if (!/Session 2 of/.test(await p2.textContent('.top-card').catch(() => ''))) fail(where, 'Train does not name the next session');
    if ((await p2.locator('.landing .safety li').count()) !== 4) fail(where, 'Train with a session run lost the safety steps');
    await p2.locator('[data-run-pack]').first().click();
    await p2.waitForTimeout(100);
    const ran = await p2.evaluate(() => ({ pack: window.TORRELD.activeId, running: [...document.querySelectorAll('.day.running')].map((d) => d.getAttribute('data-session')).join(',') }));
    if (ran.pack !== first || ran.running !== '1') fail(where, `Run on Train did not start session 2 (${JSON.stringify(ran)})`);
    await p2.goBack();
    await p2.waitForTimeout(100);
    if ((await tabNow()).tab !== 'train' || await p2.evaluate(() => window.TORRELD.activeId)) fail(where, 'Back from a session started on Train did not show Train');
    await ctx2.close();

    // 2b. A tap on the dimmed page closes the sheet and reaches nothing under
    //     it: not by the tap itself, and not by a click that follows it.
    const ctxT = await browser.newContext({ viewport: { width: 384, height: 780 }, hasTouch: true });
    const pT = await ctxT.newPage();
    await pT.goto(packUrl);
    await pT.locator('button[data-label]').first().click();
    await pT.waitForTimeout(900);
    await pT.locator('#consoleBarInfo').tap();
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

    // 2c. The page moves only when the shooter asked it to, and then it
    //     travels: with motion on, on a touch phone.
    {
      const ctxF = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true });
      const pF = await ctxF.newPage();
      pF.on('pageerror', (e) => fail(where, `page error: ${e.message}`));
      const flowPack = await (async () => {
        for (const id of await page0Packs()) {
          await pF.goto(`${base}?pack=${id}`);
          if (await pF.locator('.day-run').count()) return id;
        }
        return null;
      })();
      if (flowPack) {
        // Every scroll position seen over `ms`, repeats dropped.
        const watch = (ms) => pF.evaluate((t) => new Promise((res) => {
          const seen = [Math.round(scrollY)], end = performance.now() + t;
          (function tick() {
            const y = Math.round(scrollY);
            if (y !== seen[seen.length - 1]) seen.push(y);
            if (performance.now() < end) requestAnimationFrame(tick); else res(seen);
          })();
        }), ms);
        const sheet = () => pF.evaluate(() => document.getElementById('console').getAttribute('aria-expanded'));
        const armed = () => pF.evaluate(() => {
          const c = document.querySelector('.card.armed');
          if (!c) return null;
          const bar = document.querySelector('.topbar').getBoundingClientRect().bottom;
          return { top: Math.round(c.getBoundingClientRect().top - bar), how: !!(c.querySelector('details.how') || {}).open,
                   title: c.querySelector('h3').textContent, focus: document.activeElement === c.querySelector('h3'),
                   label: document.getElementById('armedLabel').textContent };
        });
        // Watch from before the action: start it in the page, act, then read.
        const during = async (ms, act) => {
          await pF.evaluate((t) => { window.__seen = new Promise((res) => {
            const seen = [Math.round(scrollY)], end = performance.now() + t;
            (function tick() {
              const y = Math.round(scrollY);
              if (y !== seen[seen.length - 1]) seen.push(y);
              if (performance.now() < end) requestAnimationFrame(tick); else res(seen);
            })();
          }); }, ms);
          await act();
          return pF.evaluate(() => window.__seen);
        };
        // Some headless builds place a smooth scroll at once. Ask this one
        // first; where it does not animate, "it travels" cannot be read.
        const animates = (await during(900, () => pF.evaluate(() => window.scrollTo({ top: 600, behavior: 'smooth' })))).length >= 4;
        if (!animates) console.log(`  note: ${name} does not animate a smooth scroll here; travel is not checked`);
        await pF.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        const still = async (what, act) => {
          const y0 = await pF.evaluate(() => Math.round(scrollY));
          await act();
          const seen = await watch(900);
          if (seen.some((y) => Math.abs(y - y0) > 2)) fail(where, `${what} moved the page (${y0} to ${seen[seen.length - 1]})`);
        };

        // Run on a session: the sheet stays shut, the page travels to the
        // drill, the drill is open to read and named in the bar.
        await pF.locator('.day-run').first().scrollIntoViewIfNeeded();
        await pF.waitForTimeout(600);
        let seen = await during(1800, () => pF.locator('.day-run').first().tap());
        if ((await sheet()) !== 'false') fail(where, 'Run opened the sheet over the drill');
        if (animates && seen.length < 4) {
          // The same WebKit on Linux behaviour as at Next drill below. The
          // owner accepted this note for Run too 2026-12-22.
          if (name === 'webkit' && process.platform === 'linux') console.log(`  note: webkit on Linux placed the Run scroll at once (${seen.join(', ')})`);
          else fail(where, `Run put the drill in place with a jump (${seen.join(', ')})`);
        }
        let a = await armed();
        if (!a) fail(where, 'Run armed no drill');
        else {
          if (a.top < -2 || a.top > 80) fail(where, `after Run the drill starts ${a.top}px from the top bar`);
          if (!a.how) fail(where, 'after Run the drill\'s steps are not open');
          if (!a.focus) fail(where, 'after Run the focus is not on the drill\'s title');
          if (a.label.toLowerCase() !== a.title.toLowerCase() && !a.label) fail(where, 'the bar does not name the armed drill');
        }
        const firstTitle = a && a.title;

        // Start in the bar opens the sheet and moves nothing.
        await pF.evaluate(() => { document.getElementById('fDmin').value = 5; document.getElementById('fDmax').value = 5; });
        await still('Start in the bar', () => pF.locator('#goMini').tap());
        if ((await sheet()) !== 'true') fail(where, 'Start in the bar did not open the sheet');
        if (!/stand by|go/i.test(await pF.locator('#status').textContent())) fail(where, 'Start in the bar did not start the set');
        await pF.locator('#go').tap();

        // Next drill: the sheet closes and the page travels to the next drill.
        seen = await during(1800, () => pF.locator('#sessNext').tap());
        a = await armed();
        if ((await sheet()) !== 'false') fail(where, 'Next drill left the sheet over the drill');
        if (!a || a.title === firstTitle) fail(where, 'Next drill did not arm the next drill');
        else if (a.top < -2 || a.top > 80) fail(where, `after Next drill the drill starts ${a.top}px from the top bar`);
        if (animates && seen.length < 4) {
          // WebKit's Linux build (CI) sometimes places this one scroll at once,
          // though it animates others; macOS WebKit and Chromium animate it
          // every time. Why is not known. Where the drill ends is checked
          // above in every engine. The owner accepted this note 2026-12-21.
          if (name === 'webkit' && process.platform === 'linux') console.log(`  note: webkit on Linux placed the Next drill scroll at once (${seen.join(', ')})`);
          else fail(where, `Next drill put the drill in place with a jump (${seen.join(', ')})`);
        }

        // End session, last in this walk, is checked below.
        // Opening and closing the sheet, by any route, moves nothing.
        const openIt = async () => { await pF.locator('#consoleBarInfo').tap(); await pF.waitForTimeout(450); };
        await still('opening the sheet', () => pF.locator('#consoleBarInfo').tap());
        await still('closing the sheet by its grip', () => pF.locator('#consoleGrip').tap());
        await openIt();
        await still('closing the sheet by Back', () => pF.goBack());
        await openIt();
        await still('closing the sheet by the dimmed page', () => pF.touchscreen.tap(180, 40));
        await openIt();
        await still('closing the sheet by Escape', () => pF.keyboard.press('Escape'));
        if ((await sheet()) !== 'false') fail(where, 'the sheet is still open after Escape');

        // A link inside the page, then Back: where the reader was.
        const link = pF.locator('.day a[href^="#drill-"]').first();
        if (await link.count()) {
          await link.scrollIntoViewIfNeeded();
          await pF.waitForTimeout(600);
          const y0 = await pF.evaluate(() => Math.round(scrollY));
          await link.tap();
          await pF.waitForTimeout(900);
          const y1 = await pF.evaluate(() => Math.round(scrollY));
          if (Math.abs(y1 - y0) < 50) fail(where, 'a drill link in a session did not go to the drill');
          await pF.goBack();
          await pF.waitForTimeout(300);
          const y2 = await pF.evaluate(() => Math.round(scrollY));
          if (Math.abs(y2 - y0) > 2) fail(where, `Back from a link inside the page put it at ${y2}, not ${y0}`);
          await pF.goForward();
          await pF.waitForTimeout(300);
          const y3 = await pF.evaluate(() => Math.round(scrollY));
          if (Math.abs(y3 - y1) > 2) fail(where, `Forward to a link inside the page put it at ${y3}, not ${y1}`);
          await pF.goBack();
          await pF.waitForTimeout(300);
        }

        // End the session: the sheet closes and the page travels to the
        // result under the plan, which takes the focus.
        for (let i = 0; i < 6 && !(await pF.evaluate(() => document.getElementById('sess').hidden)); i++) {
          if ((await sheet()) !== 'true') await openIt();
          await pF.locator('#sessNext').tap();
          await pF.waitForTimeout(1300);
        }
        const fin = await pF.evaluate(() => {
          const el = document.getElementById('weekProg'), r = el.getBoundingClientRect();
          const bar = document.getElementById('console').getBoundingClientRect().top;
          return { top: Math.round(r.top), bottom: Math.round(r.bottom), bar: Math.round(bar), focus: document.activeElement === el, text: el.textContent };
        });
        if (!/done/.test(fin.text)) fail(where, 'the session did not end as done');
        if (fin.top < 60 || fin.bottom > fin.bar) fail(where, `the session's result is off screen (${fin.top} to ${fin.bottom}, bar at ${fin.bar})`);
        if (!fin.focus) fail(where, 'the focus is not on the session\'s result');
        if ((await sheet()) !== 'false') fail(where, 'the sheet is still open after the session ended');

        // A reload keeps the place.
        await pF.waitForTimeout(600);
        const yr = await pF.evaluate(() => Math.round(scrollY));
        await pF.reload();
        await pF.waitForTimeout(300);
        const yr2 = await pF.evaluate(() => Math.round(scrollY));
        if (Math.abs(yr2 - yr) > 2) fail(where, `a reload put the page at ${yr2}, not ${yr}`);
      }
      await ctxF.close();
    }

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
  for (const q of ['', '?tab=programs', '?tab=match', ...packs.map((id) => `?pack=${id}`)]) {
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
