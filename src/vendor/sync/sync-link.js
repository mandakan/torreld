// sync-link.js: a link code as a link and a QR code (playbook
// contracts/save-sync.md, "What the player sees"). The device that issued
// the code shows a QR code of linkUrl(origin, code); the other device scans
// it with its own camera app, which opens the title with the code in the
// fragment. takeLinkCode reads it at launch, takes it out of the address
// bar, and the game opens its sync sheet with the code filled in; the
// player still presses the button. No camera in the game, no permission,
// no change on the server: the code is the credential either way. The
// fragment never reaches a server log.
//
// No imports, no build step: an ES module with a small QR encoder (byte
// mode, error correction level M, versions 1 to 10, enough for 213 bytes).

const PARAM = "link";

// The title's link for a code: origin is where the receiving device opens
// the title (on the web its own origin; in the app the production web
// origin, since capacitor://localhost opens nothing).
export function linkUrl(origin, code) {
  const u = new URL(origin);
  u.hash = `${PARAM}=${encodeURIComponent(code)}`;
  return u.href;
}

// The code from location.hash, or null. Takes it out of the address bar
// (history.replaceState) whether it is valid or not, so a reload or a
// shared address does not carry it. Other fragment parameters stay. The
// engine's redeem checks the code; this only finds it.
export function takeLinkCode({ location = globalThis.location, history = globalThis.history } = {}) {
  const hash = String(location?.hash ?? "").replace(/^#/, "");
  if (!hash) return null;
  const parts = hash.split("&");
  let code = null;
  const rest = [];
  for (const p of parts) {
    const [k, v = ""] = p.split("=");
    if (k === PARAM && code === null) {
      try { code = decodeURIComponent(v); } catch { code = ""; }
    } else rest.push(p);
  }
  if (code === null) return null;
  try {
    const url = `${location.pathname ?? ""}${location.search ?? ""}${rest.length ? `#${rest.join("&")}` : ""}`;
    history?.replaceState?.(history.state ?? null, "", url);
  } catch { /* the code stays in the address bar; harmless, it is single use */ }
  return code || null;
}

// --- QR encoder --------------------------------------------------------

// Error correction level M, versions 1 to 10: [ec codewords per block,
// [blocks, data codewords per block], ...].
const BLOCKS_M = [
  null,
  [10, [1, 16]],
  [16, [1, 28]],
  [26, [1, 44]],
  [18, [2, 32]],
  [24, [2, 43]],
  [16, [4, 27]],
  [18, [4, 31]],
  [22, [2, 38], [2, 39]],
  [22, [3, 36], [2, 37]],
  [26, [4, 43], [1, 44]],
];
const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const REMAINDER_BITS = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
const MAX_VERSION = 10;

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x; LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
}
const gmul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function generator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gmul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function ecc(data, degree) {
  const gen = generator(degree);
  const res = new Array(degree).fill(0);
  for (const b of data) {
    const factor = b ^ res.shift();
    res.push(0);
    for (let j = 0; j < degree; j++) res[j] ^= gmul(gen[j + 1], factor);
  }
  return res;
}

const dataCodewords = (v) => BLOCKS_M[v].slice(1).reduce((n, [count, size]) => n + count * size, 0);

function codewords(bytes) {
  let version = 0;
  for (let v = 1; v <= MAX_VERSION; v++) {
    const countBits = v < 10 ? 8 : 16;
    if (4 + countBits + bytes.length * 8 <= dataCodewords(v) * 8) { version = v; break; }
  }
  if (!version) throw new RangeError(`QR: ${bytes.length} bytes is more than version ${MAX_VERSION} holds`);
  const capacity = dataCodewords(version) * 8;
  const bits = [];
  const put = (value, n) => { for (let i = n - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
  put(0b0100, 4);
  put(bytes.length, version < 10 ? 8 : 16);
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, capacity - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  const [ecLen, ...groups] = BLOCKS_M[version];
  const blocks = [];
  let at = 0;
  for (const [count, size] of groups) {
    for (let i = 0; i < count; i++) {
      const d = data.slice(at, at + size);
      at += size;
      blocks.push({ d, e: ecc(d, ecLen) });
    }
  }
  const out = [];
  const longest = Math.max(...blocks.map((b) => b.d.length));
  for (let i = 0; i < longest; i++) for (const b of blocks) if (i < b.d.length) out.push(b.d[i]);
  for (let i = 0; i < ecLen; i++) for (const b of blocks) out.push(b.e[i]);
  return { version, out };
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function baseMatrix(version) {
  const size = 17 + 4 * version;
  const m = Array.from({ length: size }, () => new Array(size).fill(false));
  const fn = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (r, c, dark) => { m[r][c] = dark; fn[r][c] = true; };

  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [r0, c0] of [[0, 0], [0, size - 7], [size - 7, 0]]) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r, cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        set(rr, cc, ring !== 2 && ring !== 4);
      }
    }
  }
  const pos = ALIGN[version];
  for (const r of pos) {
    for (const c of pos) {
      if ((r === 6 && c === 6) || (r === 6 && c === pos.at(-1)) || (r === pos.at(-1) && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  }
  // Reserve the format areas (written per mask) and the dark module.
  for (let i = 0; i < 9; i++) { fn[8][i] = true; fn[i][8] = true; }
  for (let i = 0; i < 8; i++) { fn[8][size - 1 - i] = true; fn[size - 1 - i][8] = true; }
  set(size - 8, 8, true);
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3), b = Math.floor(i / 3);
      set(b, a, dark);
      set(a, b, dark);
    }
  }
  return { size, m, fn };
}

function placeData(size, m, fn, data) {
  let i = 0;
  const total = data.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        if (fn[r][c]) continue;
        if (i < total) m[r][c] = ((data[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
        i++;
      }
    }
  }
}

function writeFormat(size, m, mask) {
  const data = (0b00 << 3) | mask; // level M is 00
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) m[i][8] = bit(i);
  m[7][8] = bit(6);
  m[8][8] = bit(7);
  m[8][7] = bit(8);
  for (let i = 9; i < 15; i++) m[8][14 - i] = bit(i);
  for (let i = 0; i < 8; i++) m[8][size - 1 - i] = bit(i);
  for (let i = 8; i < 15; i++) m[size - 15 + i][8] = bit(i);
  m[size - 8][8] = true;
}

function penalty(size, m) {
  let p = 0;
  const line = (get) => {
    let run = 1;
    for (let i = 1; i <= size; i++) {
      if (i < size && get(i) === get(i - 1)) { run++; continue; }
      if (run >= 5) p += run - 2;
      run = 1;
    }
    for (let i = 0; i + 11 <= size; i++) {
      const s = Array.from({ length: 11 }, (_, k) => (get(i + k) ? 1 : 0)).join("");
      if (s === "10111010000" || s === "00001011101") p += 40;
    }
  };
  for (let r = 0; r < size; r++) line((c) => m[r][c]);
  for (let c = 0; c < size; c++) line((r) => m[r][c]);
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (m[r][c]) dark++;
      if (r + 1 < size && c + 1 < size && m[r][c] === m[r][c + 1] && m[r][c] === m[r + 1][c] && m[r][c] === m[r + 1][c + 1]) p += 3;
    }
  }
  p += 10 * Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5);
  return p;
}

// The modules of a QR code for text: { version, size, modules }, where
// modules[row][col] is true for dark. mask 0 to 7 forces one (for tests);
// otherwise the one with the lowest penalty is chosen.
export function qrMatrix(text, { mask = null } = {}) {
  const { version, out } = codewords(new TextEncoder().encode(String(text)));
  let best = null;
  for (const k of mask === null ? [0, 1, 2, 3, 4, 5, 6, 7] : [mask]) {
    const { size, m, fn } = baseMatrix(version);
    placeData(size, m, fn, out);
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!fn[r][c] && MASKS[k](r, c)) m[r][c] = !m[r][c];
    writeFormat(size, m, k);
    const score = mask === null ? penalty(size, m) : 0;
    if (!best || score < best.score) best = { version, size, modules: m, score, mask: k };
  }
  return { version: best.version, size: best.size, modules: best.modules, mask: best.mask };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

// An SVG string of the QR code for text, scaled by its container (set a
// width in CSS). Dark on light, never inverted: some phone cameras do not
// read light on dark. quiet is the margin in modules (the standard's 4).
export function qrSvg(text, { dark = "#000", light = "#fff", quiet = 4, label = "" } = {}) {
  const { size, modules } = qrMatrix(text);
  const n = size + 2 * quiet;
  let d = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!modules[r][c]) continue;
      let len = 1;
      while (c + len < size && modules[r][c + len]) len++;
      d += `M${c + quiet} ${r + quiet}h${len}v1h-${len}z`;
      c += len - 1;
    }
  }
  const aria = label ? ` role="img" aria-label="${esc(label)}"` : ` aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"${aria}>` +
    `<rect width="${n}" height="${n}" fill="${esc(light)}"/><path d="${d}" fill="${esc(dark)}"/></svg>`;
}
