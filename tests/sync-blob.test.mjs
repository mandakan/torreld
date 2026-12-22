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
  vm.runInNewContext(read('assess-core.js'), ctx);
  vm.runInNewContext(read('guess-core.js'), ctx);
  vm.runInNewContext(read('sync-blob.js'), ctx);
  return { T: window.TORRELD, storage, mem };
}
const B = fresh().T.syncBlob;
const e = (id, at, pack = 'draw') => ({ id, pack, session: 0, at });
const save = (log, par, savedAt = '2026-12-21T10:00:00.000Z', tests = [], guess = null) => ({ savedAt, log, par, tests, guess });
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
  assert.equal(T.syncBlob.read({ schemaVersion: 4, payload: 'x' }).reason, 'newer');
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

const t = (id, at, par = 0.5) => ({ id, at, v: 1, short: true, results: { press: { par, over: false } } });

test('tests join by id, oldest first, in either order', () => {
  const a = save([], {}, undefined, [t('x', 5), t('y', 1)]), b = save([], {}, undefined, [t('y', 1), t('z', 3)]);
  same(B.merge(a, b).tests.map((x) => x.id), ['y', 'z', 'x']);
  same(B.merge(a, b), B.merge(b, a));
});

test('a schema 1 save still reads, with no tests', () => {
  const payload = btoa(JSON.stringify({ savedAt: '2026-12-21T10:00:00.000Z', log: [e('a', 3)], par: {} }));
  const r = B.read({ schemaVersion: 1, payload });
  assert.equal(r.ok, true);
  same(r.data.tests, []);
  assert.equal(r.data.log.length, 1);
});

test('a save with a test is past schema 1, and a schema 1 reader refuses it', () => {
  const { T, storage } = fresh({ 'torreld.tests.v1': { done: [t('x', 5)] } });
  const blob = T.syncBlob.encode(storage, {});
  assert.ok(blob.schemaVersion >= 2);
  // The rule the released schema 1 page applies: a later schema is never read.
  const v1Reads = (b) => b.schemaVersion <= 1;
  assert.equal(v1Reads(blob), false);
  const other = fresh();
  other.T.syncBlob.apply(T.syncBlob.read(blob).data, other.storage);
  same(JSON.parse(other.mem.get('torreld.tests.v1')).done.map((x) => x.id), ['x']);
});

test('a malformed test is dropped, a good one kept', () => {
  const m = B.merge(save([], {}, undefined, [{ id: 'bad', at: 1 }, { at: 2, results: {} }, t('ok', 3)]), save([], {}));
  same(m.tests.map((x) => x.id), ['ok']);
});

const g = (at, answers = { draw: 2 }) => ({ at, v: 1, fresh: false, matches: true, answers });

test('the guess answered last wins, in either order', () => {
  const a = save([], {}, undefined, [], g(10)), b = save([], {}, undefined, [], g(20, { reloads: 1 }));
  same(B.merge(a, b).guess, g(20, { reloads: 1 }));
  same(B.merge(a, b), B.merge(b, a));
  same(B.merge(a, save([], {})).guess, g(10));
  assert.equal(B.merge(save([], {}), save([], {})).guess, null);
});

test('a schema 2 save still reads, with no guess', () => {
  const payload = btoa(JSON.stringify({ savedAt: '2026-12-21T10:00:00.000Z', log: [], par: {}, tests: [t('x', 5)] }));
  const r = B.read({ schemaVersion: 2, payload });
  assert.equal(r.ok, true);
  assert.equal(r.data.guess, null);
  assert.equal(r.data.tests.length, 1);
});

test('a guess alone is worth syncing, is schema 3, and a schema 2 reader refuses it', () => {
  const { T, storage } = fresh({ 'torreld.guess.v1': g(7) });
  const blob = T.syncBlob.encode(storage, {});
  assert.equal(blob.schemaVersion, 3);
  // The rule the released schema 2 page applies: a later schema is never read.
  assert.equal(blob.schemaVersion <= 2, false);
  const other = fresh();
  other.T.syncBlob.apply(T.syncBlob.read(blob).data, other.storage);
  same(JSON.parse(other.mem.get('torreld.guess.v1')), g(7));
});

test('a save with no guess leaves this device\'s guess key alone', () => {
  const other = fresh();
  other.T.syncBlob.apply(save([], {}), other.storage);
  assert.equal(other.mem.has('torreld.guess.v1'), false);
});
