// sync-player-id.js: the player id for gelopard-sync (service spec
// 01-identity-and-linking.md, playbook contracts/save-sync.md). 128 bits
// from a CSPRNG as 26 characters of Crockford base32, made on the client at
// first launch and set as the RevenueCat app user id before any purchase is
// possible. Never derived from anything the OS or a store assigned. Pure
// logic: storage and the random source come in, so everything is testable.
//
// Kept in localStorage next to the save: in the Capacitor shell the
// WebView's storage persists, and an id without its save is worth nothing.
// What rescues a player who lost their storage is the link code, not the id.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const ID_RE = /^[0-9A-HJKMNP-TV-Z]{26}$/;

const defaultRandom = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));

// 16 bytes -> 26 characters, read the way the service reads an id: the
// 128 bits at the end of 130, the two spare bits on top zero, so the first
// character is 0 to 7 (gelopard-sync src/ids.ts). Until 2026-11-28 the bits
// stood at the front and three ids in four began with 8 or later, which
// the service refuses ("invalid playerId"): those players could not link.
export function generatePlayerId(random = defaultRandom) {
  const bytes = random(16);
  let out = "";
  let acc = 0;
  let bits = 2;
  for (const b of bytes) {
    acc = (acc << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(acc >>> (bits - 5)) & 31];
      bits -= 5;
    }
    acc &= (1 << bits) - 1;
  }
  return out;
}

// Any 26 Crockford characters: an id made before 2026-11-28 may begin with 8
// or later and is kept, since it is the RevenueCat app user id its purchases
// hang on. isServiceId says whether gelopard-sync will take it.
export const isPlayerId = (v) => typeof v === "string" && ID_RE.test(v);
export const isServiceId = (v) => isPlayerId(v) && /^[0-7]/.test(v);

// key is the game's: "<game>.player". Blocked storage gives an id that
// lives for the session, not an error.
export function createPlayerIdStore({ storage, key, random = defaultRandom }) {
  if (typeof key !== "string" || !key) throw new TypeError("createPlayerIdStore needs the game's storage key");
  let cached = null;
  return {
    get() {
      if (cached) return cached;
      try {
        const saved = storage?.getItem(key);
        if (isPlayerId(saved)) { cached = saved; return cached; }
      } catch { /* blocked storage */ }
      cached = generatePlayerId(random);
      try { storage?.setItem(key, cached); } catch { /* lives in this tab only */ }
      return cached;
    },
    // Linked from another device (sync-engine.js redeem): this device
    // becomes that player. An invalid id is ignored.
    set(id) {
      if (!isPlayerId(id)) return false;
      cached = id;
      try { storage?.setItem(key, id); } catch { /* lives in this tab only */ }
      return true;
    },
    // Erase (spec 04-api.md, DELETE /players): the next get makes a new one.
    clear() {
      cached = null;
      try { storage?.removeItem(key); } catch { /* ignore */ }
    },
  };
}
