// Unit tests for src/framework/guess-core.js: which statements are asked and
// how the answers rank. Also that every pack on the page can be asked about.
// Run: node --test tests/guess-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const window = { TORRELD: {} };
vm.runInNewContext(readFileSync(new URL('../src/framework/guess-core.js', import.meta.url), 'utf8'),
  { window, Date, Math, JSON, Array, Object, isFinite });
const G = window.TORRELD.guessCore;
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

const PACKS = [
  { id: 'plan', kind: 'protocol', symptom: 'Plan.', matchOnly: true },
  { id: 'grip', kind: 'supplement', symptom: 'Grip.' },
  { id: 'reloads', kind: 'fundamental', order: 40, symptom: 'Reload.' },
  { id: 'start-here', kind: 'fundamental', order: 0, symptom: 'New.' },
  { id: 'press', kind: 'fundamental', order: 10, symptom: 'Press.' },
  { id: 'draw', kind: 'fundamental', order: 20, symptom: 'Draw.' },
  { id: 'silent', kind: 'overlay' },
];
const entry = (answers, o = {}) => ({ at: 1, fresh: false, matches: true, answers, ...o });
const ids = (list) => list.map((x) => x.pack);

test('statements are the packs\' own lines, the more basic skill first', () => {
  same(G.statements(PACKS, true), [
    { pack: 'press', says: 'Press.' }, { pack: 'draw', says: 'Draw.' }, { pack: 'reloads', says: 'Reload.' },
    { pack: 'plan', says: 'Plan.' }, { pack: 'grip', says: 'Grip.' }]);
});

test('the starter pack and a pack with no line are never asked about', () => {
  const asked = ids(G.statements(PACKS, true));
  assert.equal(asked.includes('start-here'), false);
  assert.equal(asked.includes('silent'), false);
});

test('a match-only statement is asked only of a shooter who shoots matches', () => {
  assert.equal(ids(G.statements(PACKS, false)).includes('plan'), false);
  assert.equal(ids(G.statements(PACKS, true)).includes('plan'), true);
});

test('often goes before sometimes, and at most three are named', () => {
  same(ids(G.ranked(PACKS, entry({ press: 1, draw: 2, reloads: 1, grip: 2 }))), ['draw', 'grip', 'press']);
});

test('a tie goes to the more basic skill', () => {
  same(ids(G.ranked(PACKS, entry({ grip: 1, plan: 1, reloads: 1, press: 1 }))), ['press', 'reloads', 'plan']);
});

test('new to dry fire puts the starter pack first, and it stands alone with nothing marked', () => {
  const list = G.ranked(PACKS, entry({ draw: 2, press: 1, grip: 1 }, { fresh: true }));
  same(ids(list), ['start-here', 'draw', 'press']);
  assert.equal(list[0].start, true);
  same(ids(G.ranked(PACKS, entry({}, { fresh: true }))), ['start-here']);
});

test('nothing marked and not new names nothing', () => {
  same(G.ranked(PACKS, entry({})), []);
  same(G.ranked(PACKS, null), []);
});

test('an answer about a match-only pack does not count once the shooter says no matches', () => {
  same(ids(G.ranked(PACKS, entry({ plan: 2, press: 1 }, { matches: false }))), ['press']);
});

test('an answer about a pack that is gone names nothing', () => {
  same(ids(G.ranked(PACKS, entry({ gone: 2, draw: 1 }))), ['draw']);
});

test('clean keeps a well formed entry and drops the rest', () => {
  same(G.clean({ at: 5, fresh: 1, matches: 0, answers: { b: 2, a: 1, c: 0, d: 3, e: 'x' }, extra: 1 }),
    { at: 5, v: 1, fresh: true, matches: false, answers: { a: 1, b: 2 } });
  assert.equal(G.clean(null), null);
  assert.equal(G.clean({ answers: {} }), null);
  assert.equal(G.clean([1]), null);
});

test('the later of two entries wins in either order, and one beats none', () => {
  const a = entry({ draw: 2 }, { at: 10 }), b = entry({ press: 1 }, { at: 20 });
  same(G.later(a, b), G.clean(b));
  same(G.later(b, a), G.clean(b));
  same(G.later(a, null), G.clean(a));
  assert.equal(G.later(null, undefined), null);
  const c = entry({ draw: 1 }, { at: 10 });
  same(G.later(a, c), G.later(c, a));
});

// The real packs: every program is within reach of the questions.
const packs = [];
const dir = new URL('../src/packs/', import.meta.url);
for (const f of readdirSync(dir).filter((x) => x.endsWith('.js')).sort()) {
  vm.runInNewContext(readFileSync(new URL(f, dir), 'utf8'), { registerPack: (p) => packs.push(p) });
}

test('every pack but the starter has a statement, and the starter exists', () => {
  const asked = ids(G.statements(packs, true));
  assert.ok(packs.some((p) => p.id === G.START_PACK));
  same(packs.map((p) => p.id).filter((id) => id !== G.START_PACK && !asked.includes(id)), []);
});

test('a shooter who shoots no matches is still asked about the base skills', () => {
  const asked = ids(G.statements(packs, false));
  for (const id of ['trigger-control', 'draw', 'transitions', 'reloads']) assert.ok(asked.includes(id), id);
});
