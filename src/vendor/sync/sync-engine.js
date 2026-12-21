// sync-engine.js: the sync engine for gelopard-sync (service spec
// 02-state-sync.md, "Client sync loop"; playbook contracts/save-sync.md).
// Owns this device's link state: the secret, the device id, the last
// server version seen and whether anything local is unsynced.
// Game-neutral like the client: what a blob holds and how two merge come
// in as blob = { encode, read, merge, apply, empty } (the game's blob
// rules), and playerId is a store with get/set/clear (sync-player-id.js).
//
// The rules: the game is always playable locally and never blocked on the
// network; an unlinked device sends nothing at all; pull at launch and on
// return to the foreground (only when nothing is in progress, so nothing
// running is overwritten); push after every save and when the page hides;
// a 409 is resolved by a merge and one more push, otherwise the server's
// copy is taken. No method throws.
//
// The link state is stored under key as { deviceSecret, deviceId, version,
// dirtyAt }. version is the server's counter for what we last saw; dirtyAt
// is the timestamp of the local save that has not reached the server, or
// null. That timestamp becomes the blob's savedAt, so the merge compares
// when the saves were made, not when they were sent.
//
// seal is optional (sync-seal.js): with it every payload is encrypted on
// the way out and must open with this device's key on the way in, and the
// link code carries the key. Without it nothing here differs.
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

// The code as the player wrote it: case, hyphens and spaces do not matter,
// O reads as 0 and I and L as 1 (spec 01). Gives XXXX-XXXX, or null when it
// is not eight characters from the alphabet.
export function normalizeLinkCode(raw) {
  const s = String(raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (!/^[0-9A-HJKMNP-TV-Z]{8}$/.test(s)) return null;
  return `${s.slice(0, 4)}-${s.slice(4)}`;
}

export function createSync({
  client, storage, key, playerId, blob, seal = null, now = () => new Date().toISOString(), log = () => {},
}) {
  function readLink() {
    try {
      const raw = storage?.getItem(key);
      const l = raw ? JSON.parse(raw) : null;
      if (!isObj(l) || typeof l.deviceSecret !== "string" || typeof l.deviceId !== "string") return null;
      return {
        deviceSecret: l.deviceSecret,
        deviceId: l.deviceId,
        version: Number.isInteger(l.version) ? l.version : 0,
        dirtyAt: typeof l.dirtyAt === "string" ? l.dirtyAt : null,
      };
    } catch {
      return null;
    }
  }
  function writeLink(l) {
    try {
      if (l) storage?.setItem(key, JSON.stringify(l));
      else storage?.removeItem(key);
    } catch { /* blocked storage: the link lives for the session */ }
  }
  let link = readLink();
  const auth = () => ({ playerId: playerId.get(), secret: link.deviceSecret });

  // One thing at a time against the server: a push started while another
  // is in the air (a save, then pagehide) would otherwise send the same
  // baseVersion and conflict with itself. The public methods are queued;
  // the internal ones (do*) call each other freely inside the queue.
  let chain = Promise.resolve();
  function serial(fn) {
    const run = chain.then(fn, fn);
    chain = run.then(() => {}, () => {});
    return run;
  }

  // The local blob as { savedAt, keys }, or null when there is nothing.
  function localData(savedAt) {
    const b = blob.encode(storage, { now: () => savedAt });
    if (!b) return null;
    const r = blob.read(b);
    return r.ok ? r.data : null;
  }

  // The only two places a payload crosses to or from the server.
  async function outgoing(b) {
    return seal ? { schemaVersion: b.schemaVersion, payload: await seal.seal(b.payload) } : b;
  }
  async function incoming(record) {
    if (!seal) return blob.read(record);
    const payload = await seal.open(record?.payload);
    return payload === null ? { ok: false, reason: "locked" } : blob.read({ ...record, payload });
  }

  function forget() {
    link = null;
    writeLink(null);
  }

  // The secret is no longer valid (device revoked, player erased): forget
  // the link locally, play goes on with the local save.
  function failed(r) {
    if (r.error === "UNAUTHORIZED") forget();
    return { ok: false, error: r.error };
  }

  async function pushOnce({ keepalive = false } = {}) {
    const savedAt = link.dirtyAt ?? now();
    const local = blob.encode(storage, { now: () => savedAt });
    if (!local) { link.dirtyAt = null; writeLink(link); return { ok: true }; }
    const b = await outgoing(local);
    const r = await client.putState({ ...auth(), schemaVersion: b.schemaVersion, baseVersion: link.version, payload: b.payload, keepalive });
    if (r.ok) {
      link.version = r.version;
      link.dirtyAt = null;
      writeLink(link);
    }
    return r;
  }

  // First link from this device: register the player with the local save.
  // An empty save works too (state is required but may be an empty blob).
  async function doLink() {
    if (link) return { ok: true };
    const b = await outgoing(blob.encode(storage, { now }) ?? blob.empty());
    const r = await client.register({ playerId: playerId.get(), state: { schemaVersion: b.schemaVersion, payload: b.payload } });
    if (!r.ok) return { ok: false, error: r.error };
    link = { deviceSecret: r.deviceSecret, deviceId: r.deviceId, version: r.state?.version ?? 1, dirtyAt: null };
    writeLink(link);
    return { ok: true };
  }

  // A code to enter on another device. Links first if needed and sends
  // anything unsynced, so the other device gets the latest.
  async function doIssueCode() {
    const l = await doLink();
    if (!l.ok) return l;
    if (link.dirtyAt) await doPush();
    const r = await client.issueCode(auth());
    if (!r.ok) return failed(r);
    return { ok: true, code: seal ? seal.join(r.code) : r.code, expiresAt: r.expiresAt };
  }

  // A code from another device: this device becomes that player. When the
  // redeem succeeds the link is stored before the save is fetched, so a
  // network failure afterwards does not lose the link; the next pull
  // adopts. The caller reloads the page when adopted is true (the save is
  // read at launch).
  async function doRedeem(code) {
    // A sealed title's code holds the key too. It is checked before the
    // service sees any of it, so a typing mistake does not use the code up.
    const full = seal ? seal.split(code) : null;
    const normalized = seal ? full?.code : normalizeLinkCode(code);
    if (!normalized) return { ok: false, error: "INVALID_CODE" };
    const r = await client.redeem({ code: normalized });
    if (!r.ok) return { ok: false, error: r.error };
    // An id that is not a player id is not stored, and then neither is the
    // link: the secret would otherwise land under the old player.
    if (!playerId.set(r.playerId)) return { ok: false, error: "invalid" };
    if (seal) seal.adopt(full.key);
    link = { deviceSecret: r.deviceSecret, deviceId: r.deviceId, version: 0, dirtyAt: null };
    writeLink(link);
    const p = await doPull({ force: true });
    return p.ok ? { ok: true, adopted: p.adopted } : { ok: false, error: p.error, linked: true };
  }

  // Fetches the server's save. Newer on the server and nothing unsynced
  // here: take it (adopted). Newer on both sides: merge, take the result
  // and send it. Unsynced only here: send. canAdopt (nothing in progress)
  // is asked right before anything is written; force skips it (redeem).
  async function doPull({ canAdopt = () => true, force = false } = {}) {
    if (!link) return { ok: true, adopted: false };
    const r = await client.getState(auth());
    if (!r.ok) {
      // The record holds only purchases (made by a webhook before anyone
      // linked): our save is the first.
      if (r.error === "NO_STATE") {
        link.version = 0;
        if (!link.dirtyAt) link.dirtyAt = now();
        writeLink(link);
        const p = await doPush();
        return p.ok ? { ok: true, adopted: false } : p;
      }
      return failed(r);
    }
    if (r.version <= link.version) {
      if (link.dirtyAt) { const p = await doPush(); if (!p.ok) return p; }
      return { ok: true, adopted: false };
    }
    const read = await incoming(r);
    if (!read.ok) {
      log(`sync: server save ${read.reason}`);
      return { ok: false, error: read.reason };
    }
    if (!force && !canAdopt()) return { ok: true, adopted: false };
    const local = link.dirtyAt ? localData(link.dirtyAt) : null;
    if (local) {
      blob.apply(blob.merge(local, read.data), storage);
      link.version = r.version;
      writeLink(link);
      const p = await doPush();
      return p.ok ? { ok: true, adopted: true } : p;
    }
    blob.apply(read.data, storage);
    link.version = r.version;
    link.dirtyAt = null;
    writeLink(link);
    return { ok: true, adopted: true };
  }

  // Sends the local save when anything is unsynced. On a 409: merge with
  // the server's, write the result locally, send once more; a second
  // conflict takes the server's copy and drops the local one. A network
  // failure keeps dirtyAt: the next push tries again.
  async function doPush({ keepalive = false } = {}) {
    if (!link || !link.dirtyAt) return { ok: true };
    const r = await pushOnce({ keepalive });
    if (r.ok) return { ok: true };
    if (r.error !== "VERSION_CONFLICT") return failed(r);
    const read = await incoming(r.current);
    if (!read.ok) { log(`sync: server save ${read.reason}`); return { ok: false, error: read.reason }; }
    const local = localData(link.dirtyAt);
    if (local) blob.apply(blob.merge(local, read.data), storage);
    else blob.apply(read.data, storage);
    link.version = r.current.version;
    writeLink(link);
    const r2 = await pushOnce({ keepalive });
    if (r2.ok) return { ok: true };
    if (r2.error !== "VERSION_CONFLICT") return failed(r2);
    log("sync: conflict twice, taking the server's");
    const again = await incoming(r2.current);
    if (again.ok) blob.apply(again.data, storage);
    link.version = r2.current.version;
    link.dirtyAt = null;
    writeLink(link);
    return { ok: true, adopted: true };
  }

  // Active entitlement ids according to the mirror, or null when we do not
  // know. null never removes anything.
  async function doEntitlements() {
    if (!link) return null;
    const r = await client.entitlements(auth());
    if (!r.ok) { failed(r); return null; }
    const all = isObj(r.entitlements) ? r.entitlements : {};
    return Object.keys(all).filter((id) => all[id]?.active === true);
  }

  // Erase (04-api.md): removes everything on the server, forgets the link
  // and the player id. The caller clears the rest of its storage and
  // reloads.
  async function doErase() {
    if (!link) { playerId.clear(); seal?.clear(); return { ok: true }; }
    const r = await client.erase(auth());
    if (!r.ok && r.error !== "UNAUTHORIZED") return { ok: false, error: r.error };
    forget();
    playerId.clear();
    seal?.clear();
    return { ok: true };
  }

  return {
    linked: () => link !== null,

    // After every local save. The first time sets the timestamp; it stays
    // until the push has gone, so the save dates from its first change.
    markDirty() {
      if (!link) return;
      if (!link.dirtyAt) { link.dirtyAt = now(); writeLink(link); }
    },

    link: () => serial(doLink),
    issueCode: () => serial(doIssueCode),
    redeem: (code) => serial(() => doRedeem(code)),
    pull: (opts) => serial(() => doPull(opts)),
    push: (opts) => serial(() => doPush(opts)),
    entitlements: () => serial(doEntitlements),
    erase: () => serial(doErase),

    // Unlink only this device, locally. The server keeps the record.
    unlink: () => { forget(); return { ok: true }; },
  };
}
