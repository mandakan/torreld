// Unit tests for src/framework/log.js: week counts and the week streak.
// Run: node --test tests/log.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../src/framework/log.js', import.meta.url), 'utf8');

function fresh(stored) {
  const mem = new Map(stored ? [['torreld.log.v1', JSON.stringify(stored)]] : []);
  const storage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v) };
  const window = { TORRELD: { storage: () => storage } };
  vm.runInNewContext(src, { window, Date, Math, JSON, Array });
  return { log: window.TORRELD.log, mem };
}
// Local time: Wednesday 2026-12-16 is in the week that starts Monday 12-14.
const day = (y, m, d, h = 12) => new Date(y, m - 1, d, h).getTime();

test('a week counts only its own sessions, Monday to Sunday', () => {
  const { log } = fresh();
  log.record('a', 0, day(2026, 12, 13, 23)); // Sunday, the week before
  log.record('a', 1, day(2026, 12, 14, 0));  // Monday 00:00
  log.record('a', 2, day(2026, 12, 20, 23)); // Sunday
  assert.equal(log.weekCount(day(2026, 12, 16)), 2);
  assert.equal(log.weekCount(day(2026, 12, 21)), 0);
});

test('no streak before a week reaches three sessions', () => {
  const { log } = fresh();
  log.record('a', 0, day(2026, 12, 14));
  log.record('a', 1, day(2026, 12, 15));
  assert.equal(log.streak(day(2026, 12, 16)), 0);
  log.record('a', 2, day(2026, 12, 16));
  assert.equal(log.streak(day(2026, 12, 16)), 1);
});

test('a week under way does not break the streak, a missed week does', () => {
  const { log } = fresh();
  for (const d of [1, 2, 3]) log.record('a', d, day(2026, 12, d));       // week of Nov 30
  for (const d of [7, 8, 9, 10]) log.record('a', d, day(2026, 12, d));   // week of Dec 7
  assert.equal(log.streak(day(2026, 12, 15)), 2);  // new week, nothing run yet
  log.record('a', 0, day(2026, 12, 15));
  assert.equal(log.streak(day(2026, 12, 16)), 2);  // one run, still under way
  assert.equal(log.streak(day(2026, 12, 22)), 0);  // week of Dec 14 missed
});

test('the streak holds across a daylight-saving change', () => {
  const { log } = fresh();
  for (const d of [23, 24, 25]) log.record('a', 0, day(2026, 3, d));        // before the change
  for (const d of [30, 31]) log.record('a', 0, day(2026, 3, d));
  log.record('a', 0, day(2026, 4, 1));
  assert.equal(log.streak(day(2026, 4, 2)), 2);
});

test('sessions done per pack are distinct, and the log is stored and read back', () => {
  const { log, mem } = fresh();
  log.record('draw', 0, day(2026, 12, 14));
  log.record('draw', 0, day(2026, 12, 15));
  log.record('draw', 3, day(2026, 12, 15));
  log.record('reloads', 1, day(2026, 12, 15));
  assert.deepEqual(Object.keys(log.sessionsDone('draw')).sort(), ['0', '3']);
  const again = fresh(JSON.parse(mem.get('torreld.log.v1'))).log;
  assert.equal(again.total(), 4);
  const ids = JSON.parse(mem.get('torreld.log.v1')).done.map((e) => e.id);
  assert.equal(new Set(ids).size, 4);
});

test('a damaged store is ignored', () => {
  assert.equal(fresh({ done: [{ pack: 1 }, null, 'x'] }).log.total(), 0);
  assert.equal(fresh({ nope: true }).log.total(), 0);
});
