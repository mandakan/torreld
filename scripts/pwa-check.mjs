// The site as an app, in a real browser: the manifest, and the page with no
// network (src/framework/pwa.js, sw.js).
//
//   - Served, the page links its manifest and registers the service worker.
//     The manifest names the site's own icons and starts at the front page.
//   - With the network gone: the front page, a lesson and a program opened
//     before all load. A program never opened loads too, and a drill's address
//     lands on its card. The manifest is kept too.
//   - With the network back, a page is asked for again, so a deploy shows.
//   - Install shows on the landing when the browser offers it and asks the
//     browser when pressed; on an iPhone it says where Add to Home Screen is.
//   - Opened as a file there is no manifest, no service worker and no request.
//
//   node scripts/pwa-check.mjs [--engine chromium|webkit|both] [--shots dir]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const pw = require('playwright');
const axeSrc = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const arg = process.argv.indexOf('--engine');
const pick = arg > -1 ? process.argv[arg + 1] : 'both';
const engines = pick === 'both' ? ['chromium', 'webkit'] : [pick];
const DIST = resolve('dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const sarg = process.argv.indexOf('--shots');
const shots = sarg > -1 ? process.argv[sarg + 1] : null;
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

async function axe(page, where) {
  await page.evaluate(axeSrc);
  const res = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  for (const v of res.violations) fail(where, `${v.id} (${v.nodes.length}): ${v.nodes[0].target}`);
}

// The site, with a switch for the network. `asked` counts the pages served.
let down = false;
const asked = [];
const server = createServer((req, res) => {
  if (down) { req.socket.destroy(); return; }
  const u = new URL(req.url, 'http://x');
  let file = join(DIST, decodeURIComponent(u.pathname));
  if (!file.startsWith(DIST) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  if (statSync(file).isDirectory()) {
    if (!u.pathname.endsWith('/')) { res.writeHead(307, { location: u.pathname + '/' + u.search }); res.end(); return; }
    file = join(file, 'index.html');
    if (!existsSync(file)) { res.writeHead(404); res.end(); return; }
    asked.push(u.pathname);
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://localhost:${server.address().port}`;

// The manifest by itself.
const man = JSON.parse(readFileSync(join(DIST, 'manifest.webmanifest'), 'utf8'));
if (man.start_url !== '/' || man.scope !== '/' || man.display !== 'standalone') fail('manifest', 'start_url, scope or display is off');
for (const size of ['192x192', '512x512']) for (const purpose of ['any', 'maskable']) {
  if (!man.icons.some((i) => i.sizes === size && i.purpose === purpose && /^\/icon-\d+\.png$/.test(i.src))) fail('manifest', `no ${purpose} icon of ${size}`);
}

const drill = readFileSync('src/share-links.txt', 'utf8').split('\n').find((l) => /^draw\/[a-z0-9-]+$/.test(l.trim())).trim();

try {
  for (const name of engines) {
    const browser = await pw[name].launch();
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    const active = () => page.evaluate(() => window.TORRELD && window.TORRELD.activeId);
    // The front page may open the program used last, so any drawn view counts.
    const drawn = () => page.waitForFunction(() => window.TORRELD && document.getElementById('app').children.length > 0, null, { timeout: 8000 });

    // Served: the manifest is linked and the worker takes the page.
    down = false;
    await page.goto(ORIGIN + '/');
    await page.waitForSelector('.pcard');
    if ((await page.getAttribute('link[rel="manifest"]', 'href').catch(() => null)) !== '/manifest.webmanifest') fail(name, 'the page does not link its manifest');
    const ready = await page.evaluate(() => Promise.race([
      navigator.serviceWorker.ready.then(() => new Promise((r) => {
        if (navigator.serviceWorker.controller) return r(true);
        navigator.serviceWorker.addEventListener('controllerchange', () => r(true));
      })),
      new Promise((r) => setTimeout(() => r(false), 10000)),
    ])).catch(() => false);
    if (!ready) { fail(name, 'the service worker did not take the page'); await browser.close(); continue; }
    await page.goto(ORIGIN + '/p/grip-first/');
    await page.waitForFunction(() => window.TORRELD.activeId === 'grip-first');

    // No network.
    down = true;
    await page.reload().catch(() => {});
    await page.waitForFunction(() => window.TORRELD.activeId === 'grip-first', null, { timeout: 8000 }).catch(() => fail(name, 'a program opened before does not load with no network'));
    await page.goto(ORIGIN + '/').catch(() => {});
    await drawn().catch(() => fail(name, 'the front page does not load with no network'));
    await page.goto(ORIGIN + '/?calc=1').catch(() => {});
    await page.waitForSelector('#st-short', { timeout: 8000 }).catch(() => fail(name, 'a lesson does not load with no network'));
    await page.goto(ORIGIN + '/p/draw/').catch(() => {});
    await page.waitForFunction(() => window.TORRELD && window.TORRELD.activeId === 'draw', null, { timeout: 8000 }).catch(() => fail(name, 'a program never opened does not load with no network'));
    await page.goto(`${ORIGIN}/p/${drill}/`).catch(() => {});
    await page.waitForSelector(`#drill-${drill.split('/')[1]}`, { timeout: 8000 }).catch(() => fail(name, 'a drill\'s address does not reach its card with no network'));
    if (!page.url().endsWith(`/p/draw/#drill-${drill.split('/')[1]}`)) fail(name, `a drill's address ended at ${page.url()}`);
    if ((await active()) !== 'draw') fail(name, 'a drill\'s address did not open its program');

    // Read from the cache: the page's own policy lets it fetch from the sync hosts only.
    const kept = await page.evaluate(() => caches.open('torreld-v1').then((c) => c.match('/manifest.webmanifest')).then((r) => r && r.json()).then((m) => m && m.name).catch(() => null));
    if (kept !== 'TORRELD') fail(name, 'the manifest is not kept for a time with no network');

    // The network is back: the page is asked for again.
    down = false;
    const before = asked.length;
    await page.goto(ORIGIN + '/');
    await drawn();
    if (asked.length === before) fail(name, 'with the network back the page was not asked for');

    // Install: not there until the browser offers it, and gone once it is used.
    await page.goto(ORIGIN + '/?x=1');
    await page.evaluate(() => { try { localStorage.removeItem('torreld.lastPack.v1'); } catch (e) {} });
    await page.goto(ORIGIN + '/');
    await page.waitForSelector('.pcard');
    if (await page.locator('[data-install]').count()) fail(name, 'Install shows before the browser has offered it');
    await page.evaluate(() => {
      const e = new Event('beforeinstallprompt', { cancelable: true });
      e.prompt = () => { window.prompted = (window.prompted || 0) + 1; };
      e.userChoice = Promise.resolve({ outcome: 'accepted' });
      window.dispatchEvent(e);
    });
    if ((await page.locator('[data-install]').count()) !== 1) fail(name, 'Install does not show when the browser offers it');
    else {
      await axe(page, `${name} install`);
      await page.click('[data-install]');
      await page.waitForTimeout(100);
      if ((await page.evaluate(() => window.prompted)) !== 1) fail(name, 'Install did not ask the browser');
      if (await page.locator('[data-install]').count()) fail(name, 'Install is still there after it was used');
    }

    for (const e of errors) fail(name, `page error: ${e}`);
    await ctx.close();

    // An iPhone has no prompt: the button says where Add to Home Screen is.
    const phone = await browser.newContext({ ...pw.devices['iPhone 13'], serviceWorkers: 'block' });
    const ip = await phone.newPage();
    await ip.goto(ORIGIN + '/');
    await ip.waitForSelector('.pcard');
    if ((await ip.locator('[data-install]').count()) !== 1) fail(`${name} iphone`, 'no Install button');
    else {
      if (await ip.locator('.hero-install-how').count()) fail(`${name} iphone`, 'the instruction shows before Install is pressed');
      await ip.locator('[data-install]').tap();
      const said = (await ip.textContent('.hero-install-how').catch(() => '')) || '';
      if (!/Share/.test(said)) fail(`${name} iphone`, 'Install does not say where Add to Home Screen is');
      if ((await ip.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) > 0) fail(`${name} iphone`, 'the page is wider than the screen');
      await axe(ip, `${name} iphone install`);
      if (shots) await ip.screenshot({ path: `${shots}/${name}-iphone-install.png` });
    }
    await phone.close();

    // Opened as a file: nothing of this.
    const file = await browser.newPage();
    const net = [];
    file.on('request', (r) => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) net.push(r.url()); });
    await file.goto(pathToFileURL(join(DIST, 'index.html')).href);
    await file.waitForSelector('.pcard');
    if (await file.locator('[data-install]').count()) fail(`${name} file`, 'Install shows on a page opened as a file');
    if (await file.locator('link[rel="manifest"]').count()) fail(`${name} file`, 'a manifest is linked on a page opened as a file');
    if (net.length) fail(`${name} file`, `requests made: ${net.join(', ')}`);
    await browser.close();
  }
} finally {
  server.close();
  server.closeAllConnections();
}

if (findings.length) {
  console.log(`pwa-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log('  ' + f);
  process.exit(1);
}
console.log(`pwa-check: clean (${engines.join(', ')})`);
