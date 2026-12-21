// Unit tests for src/framework/sync-blob.js (how two devices' saves are
// joined) and for progress.js stamping what it writes.
// Run: node --test tests/sync-blob.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (f) => readFileSync(new URL(`../src/framework/${f}`, import.meta.url), 'utf8');
function fresh(stored = {}) {
  const mem = new Map(Object.entries(stored).map(([k, v]) => [k, JSON.stringify(v)]));
  const storage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const window = { TORRELD: {}, localStorage: storage };
  const ctx = { window, Date, Math, JSON, Array, Object, TextEncoder, TextDecoder, Uint8Array, btoa, atob, isNaN, isFinite, parseFloat };
  vm.runInNewContext(read('progress.js'), ctx);
  vm.runInNewContext(read('sync-blob.js'), ctx);
  return { T: window.TORRELD, storage, mem };
}
const B = fresh().T.syncBlob;
const e = (id, at, pack = 'draw') => ({ id, pack, session: 0, at });
const save = (log, par, savedAt = '2026-12-21T10:00:00.000Z') => ({ savedAt, log, par });
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

test('the log is the union on id, in time order', () => {
  const m = B.merge(save([e('a', 3), e('b', 1)], {}), save([e('b', 1), e('c', 2)], {}));
  same(m.log.map((x) => x.id), ['b', 'c', 'a']);
});

test('the later par change wins, whichever side it is on', () => {
  const early = { 'draw::X': { par: 1.6, streak: 0, at: 100 } }, late = { 'draw::X': { par: 1.4, streak: 2, at: 200 } };
  assert.equal(B.merge(save([], early), save([], late)).par['draw::X'].par, 1.4);
  assert.equal(B.merge(save([], late), save([], early)).par['draw::X'].par, 1.4);
});

test('a reset beats an older par and loses to a newer one', () => {
  const reset = { 'draw::X': { at: 200 } };
  assert.equal('par' in B.merge(save([], reset), save([], { 'draw::X': { par: 1.4, streak: 0, at: 100 } })).par['draw::X'], false);
  assert.equal(B.merge(save([], reset), save([], { 'draw::X': { par: 1.3, streak: 0, at: 300 } })).par['draw::X'].par, 1.3);
});

test('an entry written before stamps loses to one with a stamp', () => {
  const m = B.merge(save([], { 'draw::X': { par: 2.0, streak: 0 } }), save([], { 'draw::X': { par: 1.5, streak: 1, at: 1 } }));
  assert.equal(m.par['draw::X'].par, 1.5);
});

test('joining is the same in either order, and again', () => {
  const a = save([e('a', 3)], { k1: { par: 1.2, streak: 0, at: 5 }, k2: { par: 2, streak: 1, at: 9 }, tie: { par: 1.1, streak: 0, at: 7 } }, '2026-12-21T09:00:00.000Z');
  const b = save([e('b', 1)], { k1: { par: 1.1, streak: 0, at: 6 }, k3: { at: 4 }, tie: { par: 1.3, streak: 0, at: 7 } });
  const ab = B.merge(a, b), ba = B.merge(b, a);
  same(ab, ba);
  same(B.merge(ab, b), ab);
  same(B.merge(ab, ab), ab);
});

test('a save survives encode, read and apply', () => {
  const { T, storage } = fresh({ 'torreld.log.v1': { done: [e('a', 3)] }, 'torreld.progress.v1': { 'draw::X': { par: 1.4, streak: 1, at: 9 } } });
  const blob = T.syncBlob.encode(storage, { now: () => '2026-12-21T10:00:00.000Z' });
  const r = T.syncBlob.read(blob);
  assert.equal(r.ok, true);
  const other = fresh();
  other.T.syncBlob.apply(r.data, other.storage);
  same(JSON.parse(other.mem.get('torreld.log.v1')), { done: [e('a', 3)] });
  same(JSON.parse(other.mem.get('torreld.progress.v1')), { 'draw::X': { par: 1.4, streak: 1, at: 9 } });
});

test('nothing to sync encodes to null; a later schema is refused, never written over', () => {
  const { T, storage } = fresh();
  assert.equal(T.syncBlob.encode(storage, {}), null);
  assert.equal(T.syncBlob.read(T.syncBlob.empty()).ok, true);
  assert.equal(T.syncBlob.read({ schemaVersion: 2, payload: 'x' }).reason, 'newer');
  assert.equal(T.syncBlob.read({ schemaVersion: 1, payload: '!!' }).reason, 'invalid');
});

test('progress stamps every change and keeps a reset as an entry', () => {
  const { T, mem } = fresh();
  const t0 = Date.now();
  T.progress.recordMadeIt('draw::X', 1.5, 0.6);
  let s = JSON.parse(mem.get('torreld.progress.v1'));
  assert.ok(s['draw::X'].at >= t0);
  T.progress.reset('draw::X');
  s = JSON.parse(mem.get('torreld.progress.v1'));
  assert.equal('par' in s['draw::X'], false);
  assert.ok(s['draw::X'].at >= t0);
  assert.equal(T.progress.getPar('draw::X', 1.5), 1.5);
  T.progress.setPar('draw::Y', 2);
  T.progress.resetAll();
  s = JSON.parse(mem.get('torreld.progress.v1'));
  assert.deepEqual(Object.keys(s).sort(), ['draw::X', 'draw::Y']);
  assert.equal(T.progress.getPar('draw::Y', 2.5), 2.5);
  T.progress.recordTooTight('draw::X', 1.5);
  assert.equal(JSON.parse(mem.get('torreld.progress.v1'))['draw::X'].par, 1.5);
});
