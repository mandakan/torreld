// sync-seal.js: optional end-to-end encryption of the save (playbook
// contracts/save-sync.md, "Sealed saves"). A title that passes
// seal = createSeal({ storage, key }) to createSync sends only ciphertext,
// so whoever runs or breaks into gelopard-sync cannot read a save. The
// service needs to know nothing: the payload is opaque to it either way.
//
// The key is 128 random bits, made on the first device and kept next to the
// device secret. It reaches the next device inside the link code, which the
// player carries: in the QR code's link (after the #, which browsers never
// send) or typed. The service issues and redeems only the first eight
// characters and never sees the rest.
//
// AES-128-GCM with a fresh 96-bit nonce for every save. A sealed title
// refuses a payload that is not sealed with its key, so the service cannot
// slip in one of its own either. What it still sees: size, times, how many
// devices. What it can still do: hand back an older save, or none.
//
// No imports; needs crypto.subtle, so https or localhost.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const KEY_RE = /^[0-9A-HJKMNP-TV-Z]{26}$/;
const FULL_RE = /^[0-9A-HJKMNP-TV-Z]{36}$/;
const PREFIX = "s1.";

const defaultRandom = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));

function keyText(bytes) {
  let out = "", acc = 0, bits = 2; // 128 bits at the end of 130, like the player id
  for (const b of bytes) {
    acc = (acc << 8) | b;
    bits += 8;
    while (bits >= 5) { out += ALPHABET[(acc >>> (bits - 5)) & 31]; bits -= 5; }
    acc &= (1 << bits) - 1;
  }
  return out;
}
function keyBytes(text) {
  const out = [];
  let acc = 0, bits = -2;
  for (const ch of text) {
    acc = (acc << 5) | ALPHABET.indexOf(ch);
    bits += 5;
    if (bits >= 8) { bits -= 8; out.push((acc >>> bits) & 255); acc &= (1 << bits) - 1; }
  }
  return new Uint8Array(out);
}

// Two characters that catch a typing mistake before the code is used up.
// Not a secret and not protection: GCM is.
function check(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  h ^= h >>> 15;
  return ALPHABET[(h >>> 5) & 31] + ALPHABET[h & 31];
}

const b64 = (bytes) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

// key is the title's storage key for it: "<title>.seal".
export function createSeal({ storage, key, random = defaultRandom, subtle = globalThis.crypto?.subtle }) {
  if (typeof key !== "string" || !key) throw new TypeError("createSeal needs the title's storage key");
  let cached = null;
  function text() {
    if (cached) return cached;
    try { const saved = storage?.getItem(key); if (KEY_RE.test(saved ?? "")) return (cached = saved); } catch { /* blocked storage */ }
    cached = keyText(random(16));
    try { storage?.setItem(key, cached); } catch { /* lives in this tab only */ }
    return cached;
  }
  const load = (use) => subtle.importKey("raw", keyBytes(text()), "AES-GCM", false, [use]);

  return {
    async seal(payload) {
      const iv = random(12);
      const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, await load("encrypt"), new TextEncoder().encode(payload)));
      const all = new Uint8Array(12 + ct.length);
      all.set(iv);
      all.set(ct, 12);
      return PREFIX + b64(all);
    },
    // The payload, or null when it was not sealed with this key.
    async open(sealed) {
      if (typeof sealed !== "string" || !sealed.startsWith(PREFIX)) return null;
      try {
        const all = unb64(sealed.slice(PREFIX.length));
        return new TextDecoder().decode(await subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, await load("decrypt"), all.slice(12)));
      } catch {
        return null;
      }
    },
    // The service's code plus this device's key, in groups of four.
    join(code) {
      const body = code.replace(/-/g, "") + text();
      return (body + check(body)).match(/.{4}/g).join("-");
    },
    // { code, key } from what was scanned or typed, or null. Same reading
    // rules as a plain link code.
    split(raw) {
      const s = String(raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
      if (!FULL_RE.test(s) || check(s.slice(0, 34)) !== s.slice(34)) return null;
      return { code: `${s.slice(0, 4)}-${s.slice(4, 8)}`, key: s.slice(8, 34) };
    },
    // Linked from another device: this device uses that one's key.
    adopt(k) {
      if (!KEY_RE.test(k)) return false;
      cached = k;
      try { storage?.setItem(key, k); } catch { /* lives in this tab only */ }
      return true;
    },
    clear() {
      cached = null;
      try { storage?.removeItem(key); } catch { /* ignore */ }
    },
  };
}
