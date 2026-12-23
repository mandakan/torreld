// Sync check for the built page, in a real browser, against a stand-in for
// the sync service that follows its spec (register, state with versions,
// link codes, erase).
//
//   - Opened as a file there is no Sync button and no request at all.
//   - Served over http://localhost:8000 nothing is requested until the
//     shooter asks for a code, whatever they open first.
//   - Two devices with a session each: A shows a code, B opens the link and
//     presses Link, and both end up with both sessions. The service never
//     sees a readable save.
//   - The sheet passes axe in each of its views.
//
//   node scripts/sync-check.mjs [--engine chromium|webkit|both]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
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
const SYNC = 'https://sync-staging.gelopard.com';
const ORIGIN = 'http://localhost:8000';
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

// ----- The stand-in service -----
function fakeService() {
  const players = new Map(); // id -> { version, schemaVersion, payload, secrets:Set }
  const codes = new Map();   // code -> playerId
  const seen = [];           // every payload the service was sent
  let n = 0;
  const json = (status, body) => ({ status, contentType: 'application/json', body: JSON.stringify(body), headers: { 'access-control-allow-origin': ORIGIN } });
  const err = (status, code, extra = {}) => json(status, { error: { code, message: code, ...extra } });
  const state = (p) => ({ version: p.version, schemaVersion: p.schemaVersion, payload: p.payload, updatedAt: new Date().toISOString() });
  function handle(method, path, auth, body) {
    const m = path.match(/^\/v1\/torreld(\/.*)$/);
    if (!m) return err(404, 'UNKNOWN_GAME');
    const rest = m[1];
    const secret = (auth || '').replace(/^Bearer /, '');
    if (method === 'POST' && rest === '/players') {
      if (players.has(body.playerId)) return err(409, 'PLAYER_EXISTS');
      const s = `secret-${++n}`;
      players.set(body.playerId, { version: 1, schemaVersion: body.state.schemaVersion, payload: body.state.payload, secrets: new Set([s]) });
      seen.push(body.state.payload);
      return json(201, { deviceSecret: s, deviceId: `dev-${n}`, state: { version: 1 } });
    }
    let r = rest.match(/^\/link-codes\/([^/]+)\/redeem$/);
    if (method === 'POST' && r) {
      const id = codes.get(decodeURIComponent(r[1]));
      if (!id) return err(404, 'INVALID_CODE');
      codes.delete(decodeURIComponent(r[1]));
      const s = `secret-${++n}`;
      players.get(id).secrets.add(s);
      return json(200, { playerId: id, deviceSecret: s, deviceId: `dev-${n}` });
    }
    if (method === 'POST' && rest === '/link-codes') {
      const p = players.get(body.playerId);
      if (!p || !p.secrets.has(secret)) return err(401, 'UNAUTHORIZED');
      const code = `${String(1000 + ++n)}-ABCD`;
      codes.set(code, body.playerId);
      return json(201, { code, expiresAt: new Date(Date.now() + 600000).toISOString() });
    }
    r = rest.match(/^\/players\/([^/]+)(\/state)?$/);
    if (r) {
      const p = players.get(r[1]);
      if (!p || !p.secrets.has(secret)) return err(401, 'UNAUTHORIZED');
      if (method === 'GET' && r[2]) return json(200, state(p));
      if (method === 'PUT' && r[2]) {
        if (body.baseVersion !== p.version) return err(409, 'VERSION_CONFLICT', { current: state(p) });
        p.version++; p.schemaVersion = body.schemaVersion; p.payload = body.payload;
        seen.push(body.payload);
        return json(200, { version: p.version });
      }
      if (method === 'DELETE' && !r[2]) { players.delete(r[1]); return { status: 204, headers: { 'access-control-allow-origin': ORIGIN } }; }
    }
    return err(404, 'NOT_FOUND');
  }
  return { handle, players, seen };
}

const html = readFileSync(resolve('dist/index.html'));
const server = createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); });
await new Promise((r) => server.listen(8000, '127.0.0.1', r));

const entry = (id, pack, at) => ({ id, pack, session: 0, at });
const seed = (log, par) => `localStorage.setItem('torreld.log.v1', ${JSON.stringify(JSON.stringify({ done: log }))});` +
  (par ? `localStorage.setItem('torreld.progress.v1', ${JSON.stringify(JSON.stringify(par))});` : '');
const stored = (page) => page.evaluate(() => ({
  log: (JSON.parse(localStorage.getItem('torreld.log.v1') || '{"done":[]}').done || []).map((e) => e.id).sort(),
  par: JSON.parse(localStorage.getItem('torreld.progress.v1') || '{}'),
}));
async function axe(page, where) {
  // The sheet fades in; contrast is read once it has arrived.
  await page.waitForTimeout(350);
  await page.evaluate(axeSrc);
  const r = await page.evaluate((tags) => axe.run(document, { runOnly: tags }), TAGS);
  for (const v of r.violations) fail(where, `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')}`);
}

try {
  for (const name of engines) {
    const browser = await pw[name].launch();
    const svc = fakeService();
    const device = async (script) => {
      // No service worker here: Playwright cannot route what a page under one asks
      // for in WebKit. The worker leaves other hosts alone (sw.js); pwa-check has it.
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      if (script) await ctx.addInitScript(`if(!localStorage.getItem('seeded')){${script}localStorage.setItem('seeded','1');}`);
      const page = await ctx.newPage();
      const out = { ctx, page, requests: [], errors: [] };
      page.on('pageerror', (e) => out.errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') out.errors.push(m.text()); });
      await ctx.route(`${SYNC}/**`, async (route) => {
        const req = route.request();
        out.requests.push(`${req.method()} ${new URL(req.url()).pathname}`);
        if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': ORIGIN, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, PUT, POST, DELETE' } });
        let body = null; try { body = req.postDataJSON(); } catch { body = null; }
        return route.fulfill(svc.handle(req.method(), new URL(req.url()).pathname, req.headers().authorization, body));
      });
      return out;
    };

    // Opened as a file: no Sync, no requests, no policy violation.
    {
      const d = await device('');
      const net = [];
      d.page.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) net.push(r.url()); });
      await d.page.goto(pathToFileURL(resolve('dist/index.html')).href + '?tab=programs');
      await d.page.locator('.pcard').first().click();
      await d.page.waitForTimeout(200);
      await d.page.goto(pathToFileURL(resolve('dist/index.html')).href);
      await d.page.waitForSelector('.landing');
      if (await d.page.locator('[data-sync-open]').count()) fail(`${name} file`, 'a Sync button is shown on a page opened as a file');
      if (net.length) fail(`${name} file`, `requests made: ${net.join(', ')}`);
      if (d.errors.length) fail(`${name} file`, `errors: ${d.errors.join(' | ')}`);
      await d.ctx.close();
    }

    const A = await device(seed([entry('a1', 'draw', 1000)], { 'draw::Draw and press': { par: 1.4, streak: 1, at: 5000 }, 'draw::Old': { par: 2.0, streak: 0 } }));
    const B = await device(seed([entry('b1', 'reloads', 2000)], { 'draw::Draw and press': { par: 1.6, streak: 0, at: 4000 }, 'draw::Old': { at: 6000 } }));

    // Served, not linked: nothing is requested until a code is asked for.
    await A.page.goto(ORIGIN + '/?tab=programs');
    await A.page.locator('.pcard').first().click();
    await A.page.goBack();
    await A.page.goto(ORIGIN);
    await A.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await A.page.waitForTimeout(300);
    if (A.requests.length) fail(`${name} A`, `requests before a code was asked for: ${A.requests.join(', ')}`);
    if (A.errors.length) fail(`${name} A`, `errors on load: ${A.errors.join(' | ')}`);

    const open = A.page.locator('[data-sync-open]');
    if (!(await open.count())) { fail(`${name} A`, 'no Sync button on the landing page'); await browser.close(); continue; }
    await open.click();
    await axe(A.page, `${name} sheet, not linked`);
    await A.page.locator('[data-act="code"]').click();
    await A.page.locator('#syncCode').waitFor({ timeout: 5000 });
    const code = (await A.page.locator('#syncCode').textContent()).trim();
    if (code.replace(/-/g, '').length !== 36) fail(`${name} A`, `the code is ${code.replace(/-/g, '').length} characters, a sealed code is 36`);
    if (!(await A.page.locator('.sync-qr svg').count())) fail(`${name} A`, 'no QR code');
    await axe(A.page, `${name} sheet, code shown`);

    // B opens the link: the code is in the field, nothing is sent until Link.
    await B.page.goto(`${ORIGIN}/#link=${encodeURIComponent(code)}`);
    await B.page.locator('#syncIn').waitFor({ timeout: 5000 });
    if ((await B.page.inputValue('#syncIn')) !== code) fail(`${name} B`, 'the code from the link is not in the field');
    if (B.page.url().includes('link=')) fail(`${name} B`, 'the code stays in the address bar');
    if (B.requests.length) fail(`${name} B`, `requests before Link was pressed: ${B.requests.join(', ')}`);
    await axe(B.page, `${name} sheet, enter a code`);
    await B.page.locator('[data-act="link"]').click();
    await B.page.locator('[data-act="unlink"]').waitFor({ timeout: 8000 });
    await axe(B.page, `${name} sheet, linked`);
    await B.page.waitForTimeout(300);

    // A comes back to the front and pulls.
    await A.page.locator('[data-act="home"]').click();
    await A.page.locator('[data-act="close"]').click();
    await A.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await A.page.waitForFunction(() => (JSON.parse(localStorage.getItem('torreld.log.v1') || '{"done":[]}').done || []).length === 2, null, { timeout: 8000 }).catch(() => {});

    for (const [who, d] of [['A', A], ['B', B]]) {
      const s = await stored(d.page);
      if (s.log.join() !== 'a1,b1') fail(`${name} ${who}`, `log holds ${s.log.join() || 'nothing'}, wanted a1,b1`);
      const dp = s.par['draw::Draw and press'];
      if (!dp || dp.par !== 1.4) fail(`${name} ${who}`, `par is ${JSON.stringify(dp)}, the later change was 1.4`);
      const old = s.par['draw::Old'];
      if (!old || 'par' in old) fail(`${name} ${who}`, `a reset lost to an older par: ${JSON.stringify(old)}`);
      if (d.errors.length) fail(`${name} ${who}`, `errors: ${d.errors.join(' | ')}`);
    }
    if ((await A.page.locator('[data-sync-open]').textContent()).indexOf('on') < 0) fail(`${name} A`, 'the landing button does not say sync is on');

    // The service was never sent a readable save.
    if (!svc.seen.length) fail(`${name}`, 'the service was sent nothing');
    for (const p of svc.seen) if (!/^s1\./.test(p)) fail(`${name}`, 'a save reached the service unsealed');

    // A session run on B reaches A.
    await B.page.locator('[data-act="close"]').click();
    await B.page.evaluate(() => { window.TORRELD.log.record('movement', 1, 3000); });
    await B.page.waitForTimeout(3600);
    await A.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await A.page.waitForFunction(() => (JSON.parse(localStorage.getItem('torreld.log.v1') || '{"done":[]}').done || []).length === 3, null, { timeout: 8000 })
      .catch(() => fail(`${name} A`, 'a session recorded on B did not reach A'));

    // A finished test on B reaches A, and A's landing shows it.
    await B.page.evaluate(() => {
      localStorage.setItem('torreld.tests.v1', JSON.stringify({ done: [{ id: 't1', at: Date.now(), v: 1, short: true,
        results: { press: { par: 0.5, over: false }, ready: { par: 1.1, over: false }, transition: { par: 1.3, over: false } } }] }));
      window.TORRELD.assess.reload();
      window.TORRELD.assess.onChange();
    });
    await B.page.waitForTimeout(3600);
    await A.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await A.page.waitForFunction(() => !!window.TORRELD.assess.latest() && !!document.querySelector('.hero-leak'), null, { timeout: 8000 })
      .catch(() => fail(`${name} A`, 'a test finished on B did not reach A'));

    // Erase from A: the record is gone, the local log stays.
    await A.page.locator('[data-sync-open]').click();
    await A.page.locator('[data-act="erase"]').click();
    await axe(A.page, `${name} sheet, erase`);
    await A.page.locator('[data-act="erase-yes"]').click();
    await A.page.locator('[data-act="enter"]').waitFor({ timeout: 8000 });
    if (svc.players.size) fail(`${name} A`, 'the record is still at the service after Erase');
    if ((await stored(A.page)).log.length !== 3) fail(`${name} A`, 'Erase removed the local log');

    await browser.close();
  }
} finally {
  server.close();
}

if (findings.length) {
  console.log(`sync-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log('  ' + f);
  process.exit(1);
}
console.log(`sync-check: clean (${engines.join(', ')})`);
