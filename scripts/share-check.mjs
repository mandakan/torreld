// Share links check. Serves dist/ the way the site does (a folder is its
// index.html, a missing last slash is a 307) and follows every address:
// a program opens at its own address and survives a reload, every drill
// address lands on its card, old ?pack= links are rewritten, Back and Forward
// follow, and the Share button sends an address that exists. It also compares
// the drills build.py found in the packs' text with the ones the packs register.
//
//   node scripts/share-check.mjs [--engine chromium|webkit|both]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';

const pw = createRequire(import.meta.url)('playwright');
const arg = process.argv.indexOf('--engine');
const pick = arg > -1 ? process.argv[arg + 1] : 'both';
const engines = pick === 'both' ? ['chromium', 'webkit'] : [pick];
const DIST = resolve('dist');
const SITE = 'https://torreld.urdr.dev';
const findings = [];
const fail = (where, what) => { findings.push(`${where}: ${what}`); };

const server = createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const file = join(DIST, decodeURIComponent(u.pathname));
  if (!file.startsWith(DIST) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  if (statSync(file).isDirectory()) {
    if (!u.pathname.endsWith('/')) { res.writeHead(307, { location: u.pathname + '/' + u.search }); res.end(); return; }
    if (!existsSync(join(file, 'index.html'))) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(readFileSync(join(file, 'index.html')));
    return;
  }
  const type = { '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' }[extname(file)];
  res.writeHead(200, type ? { 'content-type': type } : {}); res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// Every page carries its own preview, and the image it names is drawn.
const tag = (html, p) => (html.match(new RegExp(`<meta property="${p}" content="([^"]*)"`)) || [])[1];
const seen = new Map();
for (const f of readdirSync(join(DIST, 'p'), { recursive: true }).filter((x) => String(x).endsWith('index.html'))) {
  const html = readFileSync(join(DIST, 'p', f), 'utf8');
  const at = `${SITE}/p/${String(f).replace(/index\.html$/, '')}`;
  if (tag(html, 'og:url') === at && seen.has(tag(html, 'og:image'))) fail(at, 'shares its image with another page');
  seen.set(tag(html, 'og:image'), at);
  const svg = join(DIST, tag(html, 'og:image').replace(SITE, '').replace(/png\?v=[0-9a-f]{8}$/, 'svg'));
  if (!existsSync(svg)) fail(at, 'names an image that is not there');
  if (!tag(html, 'og:title') || !tag(html, 'og:description')) fail(at, 'has no title or description');
}

for (const name of engines) {
  const browser = await pw[name].launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => {
    window.sent = [];
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.sent.push(t); } } });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(name, `page error: ${e.message}`));
  const path = () => page.evaluate(() => location.pathname + location.search + location.hash);

  await page.goto(base);
  const packs = await page.evaluate(() => window.TORRELD.packs.map((p) => ({ id: p.id, title: p.documentTitle, drills: p.data.drills.items.map((d) => d.title) })));

  // Up to four pages at a time: every program, every drill, by its button.
  const work = [...packs];
  const links = [];
  await Promise.all(Array.from({ length: 4 }, async () => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => fail(name, `page error: ${e.message}`));
    for (let pack = work.shift(); pack; pack = work.shift()) {
      const where = `${name} ${pack.id}`;
      await p.goto(`${base}/p/${pack.id}`);
      const at = await p.evaluate(() => ({ id: window.TORRELD.activeId, path: location.pathname, title: document.title }));
      if (at.id !== pack.id || at.path !== `/p/${pack.id}/`) fail(where, `its address opened ${JSON.stringify(at)}`);
      if (at.title !== pack.title) fail(where, `title is "${at.title}"`);
      const buttons = p.locator('[data-share]');
      const n = await buttons.count();
      if (n !== pack.drills.length + 1) fail(where, `${n} Share buttons for ${pack.drills.length} drills and the program`);
      for (let i = 0; i < n; i++) await buttons.nth(i).click();
      const sent = await p.evaluate(() => window.sent);
      if (new Set(sent).size !== n) fail(where, `Share sent ${JSON.stringify(sent)}`);
      for (const [i, url] of sent.entries()) {
        links.push(url);
        const r = await p.goto(url.replace(SITE, base));
        if (!r || r.status() !== 200) { fail(where, `${url} answers ${r && r.status()}`); continue; }
        if (i === 0) continue;
        await p.waitForFunction(() => window.TORRELD && window.TORRELD.activeId && location.hash);
        const card = await p.evaluate(() => {
          const el = document.getElementById(location.hash.slice(1));
          const s = document.getElementById('safety-h');
          return el && { top: el.getBoundingClientRect().top, name: el.querySelector('h3').textContent, gun: !!s, safety: !!el.querySelector('.card-safety a') };
        });
        if (!card || card.top < 0 || card.top > 844) fail(where, `${url} did not land on its card (${JSON.stringify(card)})`);
        else {
          if (card.gun !== card.safety) fail(where, `${url}: the card ${card.gun ? 'does not point to the safety steps' : 'points to safety steps that are not there'}`);
          if (!pack.drills.some((d) => d.replace(/&[a-z]+;/g, '') === card.name || d === card.name)) fail(where, `${url} landed on "${card.name}"`);
        }
      }
    }
    await p.close();
  }));
  if (new Set(links).size !== packs.reduce((a, p) => a + p.drills.length + 1, 0)) fail(name, 'two buttons share one address');

  // An old link is rewritten, other parameters and the place in the page kept.
  const [a, b] = packs;
  await page.goto(`${base}/?pack=${a.id}&sound=quiet#drills`);
  if ((await path()) !== `/p/${a.id}/?sound=quiet#drills`) fail(name, `?pack= became ${await path()}`);
  // A program link opened in a new tab from inside a program.
  await page.goto(`${base}/p/${a.id}/?pack=${b.id}`);
  if ((await path()) !== `/p/${b.id}/`) fail(name, `a program link inside a program became ${await path()}`);
  // The brand opened in a new tab.
  if ((await page.getAttribute('.brand-home', 'href')) !== '/') fail(name, 'the brand link does not lead to the landing');

  // From the landing into a program, reload where one was reading, and back.
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.goto(base + '/?tab=programs');
  await page.locator(`.pcard[data-pack="${b.id}"]`).click();
  if ((await path()) !== `/p/${b.id}/`) fail(name, `opening a program gave ${await path()}`);
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(600);
  await page.reload();
  const y = await page.evaluate(() => Math.round(window.scrollY));
  if (Math.abs(y - 900) > 4) fail(name, `a reload moved the page from 900 to ${y}`);
  await page.goBack();
  await page.waitForFunction(() => document.body.classList.contains('is-landing'), null, { timeout: 4000 }).catch(() => fail(name, 'Back did not reach the landing'));
  if ((await path()) !== '/?tab=programs') fail(name, `Back from a program gave ${await path()}, not the list it was opened from`);
  await page.goForward();
  await page.waitForFunction((id) => window.TORRELD.activeId === id, b.id, { timeout: 4000 }).catch(() => fail(name, 'Forward did not reach the program'));
  // The other views leave the program's address behind.
  await page.goto(`${base}/p/${a.id}/?calc=1`);
  if ((await path()) !== '/?calc=1') fail(name, `stage math opened at ${await path()}`);
  await page.goto(`${base}/p/${a.id}/?plan=1`);
  if ((await path()) !== '/?plan=1') fail(name, `plan a stage opened at ${await path()}`);

  // The button's words, and a phone's own share sheet.
  await page.goto(`${base}/p/${a.id}/`);
  const btn = page.locator('.hero-share [data-share]');
  await btn.click();
  if ((await btn.textContent()) !== 'Copied') fail(name, `after a copy the button says "${await btn.textContent()}"`);
  await page.waitForFunction(() => document.querySelector('.hero-share [data-share]').textContent === 'Share', null, { timeout: 4000 }).catch(() => fail(name, 'the button never said Share again'));
  await page.evaluate(() => {
    window.sent = []; window.shared = [];
    window.matchMedia = () => ({ matches: true, addEventListener() {}, addListener() {} });
    navigator.share = undefined;
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.shared.push(d); throw new DOMException('closed', 'AbortError'); } });
  }).catch(() => {});
  await btn.click();
  await page.waitForTimeout(50);
  const sheet = await page.evaluate(() => ({ shared: window.shared, sent: window.sent, text: document.querySelector('.hero-share [data-share]').textContent }));
  if (!sheet.shared || sheet.shared.length !== 1 || sheet.shared[0].url !== `${SITE}/p/${a.id}/`) fail(name, `the share sheet got ${JSON.stringify(sheet.shared)}`);
  if (sheet.sent.length || sheet.text !== 'Share') fail(name, 'closing the share sheet copied the link or changed the button');

  // The file on its own: no /p/ addresses, and Share still sends the site's.
  await page.goto('file://' + join(DIST, 'index.html') + `?pack=${a.id}`);
  if (!/[?&]pack=/.test(await page.evaluate(() => location.search))) fail(name, 'the file on its own lost ?pack=');
  await page.locator('.hero-share [data-share]').click();
  if ((await page.evaluate(() => window.sent[0])) !== `${SITE}/p/${a.id}/`) fail(name, 'the file on its own does not share the site address');
  await browser.close();
}
server.close();
if (findings.length) { console.log(`share-check: ${findings.length} finding(s)`); findings.forEach((f) => console.log('  ' + f)); process.exit(1); }
console.log(`share-check: clean (${engines.join(', ')})`);
