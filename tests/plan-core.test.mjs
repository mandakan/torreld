// Unit tests for src/framework/plan-core.js: what each plan in the lesson comes to.
// Run: node --test tests/plan-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = { TORRELD: {} };
for (const f of ['calc-core.js', 'level-core.js', 'plan-core.js']) {
  vm.runInNewContext(readFileSync(new URL(`../src/framework/${f}`, import.meta.url), 'utf8'), { window, Math, Array, Object });
}
const P = window.TORRELD.planCore;
const GROUPS = ['minor', 'open', 'standard'].map((g) => [...P.levels(g)]);
const ALL = GROUPS.flat();

test('a better level is faster at everything and scores more', () => {
  for (const L of GROUPS) for (let i = 1; i < L.length; i++) {
    assert.ok(P.rate(L[i]) > P.rate(L[i - 1]) && L[i].points > L[i - 1].points);
    for (const k of ['time', 'stop', 'far', 'moving', 'standing']) assert.ok(L[i][k] < L[i - 1][k], `${L[i].id} ${k}`);
  }
  assert.ok(ALL.every((l) => l.points <= P.ROUNDS * 5));
});

test('T4 from P1 loses at every level while P2 is a stop anyway', () => {
  for (const l of ALL) {
    const far = P.plan(l, 'P1', 'P2');
    assert.ok(far.stops && far.hf < P.plan(l, 'P2', 'P2').hf, `${l.group} ${l.id}`);
  }
});

test('running past P2 loses for the new shooter in minor, gives next to nothing in major, and gives more the better the level', () => {
  assert.ok(P.gain(GROUPS[0][0]) < 0);
  for (const L of GROUPS) assert.ok(P.gain(L[0]) < 0.6);
  for (const L of GROUPS) for (let i = 1; i < L.length; i++) assert.ok(P.gain(L[i]) > P.gain(L[i - 1]));
  for (const L of GROUPS) assert.ok(P.gain(L[1]) > 0 && P.gain(L[1]) < 2);
});

test('the points the text counts with agree with the hit factors', () => {
  for (const l of ALL) {
    const past = P.plan(l, 'P1', 'P3'), stop = P.plan(l, 'P2', 'P2');
    assert.ok(!past.stops);
    assert.equal(past.hf > stop.hf, P.gain(l) > 0, `${l.group} ${l.id}`);
    assert.ok(P.miss(l) / 2 > P.gain(l), `${l.id}: a miss every other time should turn the plan`);
    assert.ok(P.dryIn(l) > 4 && P.dryIn(l) < 10.5);
  }
});

test('an unknown level is Club', () => assert.equal(P.level('x').id, 'club'));
