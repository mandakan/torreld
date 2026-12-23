// Unit tests for src/framework/plan-core.js: what each plan in the lesson comes to.
// Run: node --test tests/plan-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = { TORRELD: {} };
for (const f of ['calc-core.js', 'plan-core.js']) {
  vm.runInNewContext(readFileSync(new URL(`../src/framework/${f}`, import.meta.url), 'utf8'), { window, Math, Array, Object });
}
const P = window.TORRELD.planCore;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('the first plan: every target from where it is easiest', () => {
  const a = P.plan('P2', 'P2');
  assert.equal(a.points, 80);
  near(a.time, 16);
  near(a.hf, 5);
  assert.equal(P.ROUNDS, 16);
});

test('T4 from P1 loses while P2 is a stop anyway, and wins when it is not', () => {
  const stop = P.plan('P2', 'P2'), far = P.plan('P1', 'P2'), past = P.plan('P1', 'P3');
  assert.ok(far.stops && !past.stops);
  assert.ok(far.hf < stop.hf);
  assert.ok(past.hf > stop.hf);
});

test('the points the text counts with agree with the hit factors', () => {
  near(P.farCost, 4);
  near(P.stopCost, 7.5);
  near(P.gain, 3.5);
  assert.equal(P.MISS, 13);
  assert.ok(P.MISS / 4 < P.gain && P.MISS / 4 > P.gain * 0.9);   // one miss in four takes nearly all of it
  assert.ok(P.MISS / 2 > P.gain);                                // every other time takes more
});

test('running dry one time in seven is about where the two reloads are even', () => {
  assert.equal(Math.round(1 / P.dryShare), 7);
});
