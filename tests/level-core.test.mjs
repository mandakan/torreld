// Unit tests for src/framework/level-core.js: what Stage math says about the four levels.
// Run: node --test tests/level-core.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = { TORRELD: {} };
for (const f of ['calc-core.js', 'level-core.js']) {
  vm.runInNewContext(readFileSync(new URL(`../src/framework/${f}`, import.meta.url), 'utf8'), { window, Math, Array, Object });
}
const C = window.TORRELD.calcCore, V = window.TORRELD.levelCore;
const FIG = JSON.parse(readFileSync(new URL('../docs/levels/figures.json', import.meta.url), 'utf8'));
const GROUPS = [...V.GROUPS], MINOR = [...V.levels('minor')];
const ALL = GROUPS.flatMap((g) => [...g.levels]);
const gain = (l, id) => C.CHOICES.find((c) => c.id === id).gain(l.pf);
const under = (l, id, sec) => C.paysUnder(gain(l, id), sec);
const at = (l) => `${l.group} ${l.id}`;
const r1 = (n) => Math.round(n * 10) / 10;
const close = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by + 1e-9, `${what}: ${a}, worked out ${b}`);

test('minor points, time and range are the figures of docs/levels', () => {
  for (const l of MINOR) {
    const f = FIG.groups.minor.levels[l.id], time = r1(16 * f.seconds_a_round);
    assert.equal(l.time, time, at(l));
    assert.equal(l.points, Math.round(f.hit_factor * time), at(l));
    assert.equal(l.slow, f.slow, at(l));
    assert.equal(l.fast, f.fast, at(l));
  }
});

test('the major factors are those of docs/levels, and a level with too few has its neighbour\'s', () => {
  for (const g of GROUPS.filter((x) => x.points)) {
    const lv = FIG.groups[g.id].levels, few = [...g.levels].filter((l) => typeof lv[l.id] === 'string').map((l) => l.id);
    assert.deepEqual([...g.few], few, g.id);
    [...g.levels].forEach((l, i) => {
      const from = l.few ? (l.id === 'new' ? 'club' : 'strong') : l.id;
      assert.equal(g.points[i], lv[from].against_minor.points, at(l));
      assert.equal(g.time[i], lv[from].against_minor.time, at(l));
    });
  }
});

test('the figures hold totals only: no level under five shooters, no name and no id', () => {
  const known = /^(matches|groups|minor|open|standard|levels|new|club|strong|pro|shooters|results|middle_share|hit_factor|seconds_a_round|points_share|slow|fast|hits_percent|A|C|D|M|against_minor|time|points)$/;
  (function walk(o) {
    for (const [k, v] of Object.entries(o)) {
      assert.match(k, known);
      if (typeof v === 'string') assert.match(v, /^(no shooters|fewer than 5 shooters)$/);
      if (k === 'shooters') assert.ok(v >= 5);
      if (v && typeof v === 'object') walk(v);
    }
  })(FIG);
});

test('the counts on the pages are those of docs/levels', () => {
  const text = readFileSync(new URL('../src/framework/lesson.js', import.meta.url), 'utf8');
  const g = FIG.groups;
  assert.ok(text.includes(`${g.minor.shooters} shooters in Production`));
  assert.ok(text.includes(`${g.open.shooters} in Open major and ${g.standard.shooters} in Standard major`));
  assert.ok(text.includes(`${g.minor.levels.pro.shooters} shooters in minor were over 75%, ${g.open.levels.pro.shooters} in Open major and none in Standard major`));
  assert.equal(g.standard.levels.pro, 'no shooters');
});

test('the seconds follow from the table by the formulas in docs/levels', () => {
  const line = (a, b, p) => a + (b - a) * (p - 40) / 30;             /* the table's 40% and 70% */
  const col = (a, b, c) => [a, line(a, b, 50), line(a, b, 65), c];   /* and its 80% */
  const split = col(0.8, 0.5, 0.4), change = col(0.95, 0.6, 0.49), ready = col(1.5, 1, 0.83), reload = col(4.5, 3, 2.5);
  MINOR.forEach((l, i) => {
    for (const [k, v] of Object.entries({
      on: split[i], pair: change[i] + split[i], standing: reload[i] - change[i],
      back: change[i] + 0.25, run: 1.4 + 1.1 + ready[i], stop: 1 + ready[i] - change[i],
    })) close(l[k], v, 0.0501, `${l.id} ${k}`);
  });
  for (const l of ALL) for (const k of ['on', 'back', 'run', 'pair', 'stop', 'far', 'moving', 'standing']) assert.equal(l[k], MINOR.find((m) => m.id === l.id)[k]);
});

test('a better level is quicker at every shot', () => {
  for (let i = 1; i < 4; i++) for (const k of ['on', 'back', 'run', 'pair']) assert.ok(MINOR[i][k] < MINOR[i - 1][k], `${MINOR[i].id} ${k}`);
  for (const l of MINOR) assert.ok(l.on < l.back && l.back < l.run, l.id);
});

test('the stage counted with is between the slow and the fast one, and slowTime is the slow one', () => {
  for (const l of ALL) {
    assert.ok(l.slow < V.rate(l) && V.rate(l) < l.fast, at(l));
    assert.ok(Math.abs(l.points / l.slowTime - l.slow) < 0.07, at(l));
  }
});

test('a D made up while still there: always pays in minor, turns on the fastest stages in major', () => {
  for (const l of ALL) {
    const lost = l.on * l.fast - gain(l, 'd');
    if (l.pf === 'minor') assert.ok(lost < 0, at(l));
    else assert.ok(lost < 1 && under(l, 'd', l.on) > l.slow + 0.5, at(l));
  }
  assert.ok(ALL.some((l) => l.pf === 'major' && l.on * l.fast > 3.5));
});

test('a C pays on the slower stages at most in minor, and on none in major', () => {
  for (const l of ALL) {
    if (l.pf === 'minor') assert.ok(under(l, 'c', l.on) > l.slow * 0.9 && under(l, 'c', l.on) < l.fast, at(l));
    else assert.ok(under(l, 'c', l.on) < l.slow, at(l));
  }
});

test('running back for a miss pays on all of New\'s stages, on hardly any of Pro\'s, and under 4 is about the limit', () => {
  for (const l of ALL) {
    const lim = under(l, 'miss', l.run);
    if (l.id === 'new') assert.ok(lim > l.fast, at(l));
    if (l.id === 'pro') assert.ok(lim < l.slow + 0.5, at(l));
    assert.ok(lim > 3.7 && lim < 5, at(l));
  }
});

test('a second of waiting for a disappearing target wins for New and loses for Pro; with no wait it pays for all', () => {
  const net = (l, wait) => gain(l, 'bonus') - (l.pair + wait) * V.rate(l);
  for (const l of ALL) {
    if (l.id === 'new') assert.ok(net(l, 1) > 1, at(l));
    if (l.id === 'pro') assert.ok(net(l, 1) < -0.5, at(l));
    assert.ok(net(l, 0) > 3.5, at(l));
  }
});

test('an unknown level is Club, an unknown group minor, and that is where the lessons start', () => {
  assert.equal(V.level('x').id, 'club');
  assert.equal(V.level('pro', 'x').group, 'minor');
  assert.equal(V.now.id + V.now.group, 'clubminor');
});

test('the 120 point stage in the text is the same shooter: same hit factors, and even tens', () => {
  for (const l of ALL) {
    const b = V.stage(l, 120);
    assert.equal(b.max, 120);
    close(b.points / b.time, V.rate(l), 0.05, `${at(l)} rate`);
    close(b.points / b.slowTime, l.slow, 0.07, `${at(l)} slow`);
    assert.ok(b.points < b.max);
  }
});

// The rules of thumb in stage.js, against the seconds the page prints.
test('the short version holds at every level', () => {
  for (const l of ALL) {
    const hf = V.paces(l, 120)[1].hf;
    const says = (points, cost) => window.TORRELD.calcCore.answer(points / hf, cost);
    const swift = l.id === 'strong' || l.id === 'pro';
    assert.equal(says(gain(l, 'miss'), l.back), 'yes', at(l));
    const back = says(gain(l, 'miss'), l.run);
    if (l.id === 'new') assert.equal(back, 'yes', at(l));
    if (l.id === 'club') assert.ok(15 / hf - l.run > -0.1 && 15 / hf - l.run < 0.5, at(l));
    if (swift) assert.equal(back, 'no', at(l));
    assert.notEqual(says(gain(l, 'd'), l.on), 'no', at(l));
    if (l.pf === 'minor' || !swift) assert.equal(says(gain(l, 'd'), l.on), 'yes', at(l));
    assert.equal(says(gain(l, 'd'), l.back) === 'yes', l.id === 'new' && l.group !== 'open', at(l));
    assert.notEqual(says(gain(l, 'c'), l.on), 'yes', at(l));
    assert.equal(says(gain(l, 'bonus'), l.pair), 'yes', at(l));
    if (l.id === 'new') assert.equal(says(gain(l, 'bonus'), l.pair + 1), 'yes', at(l));
    if (swift) assert.notEqual(says(gain(l, 'bonus'), l.pair + 1), 'yes', at(l));
  }
});

test('a slow, a usual and a fast stage have the level\'s own hit factors', () => {
  for (const l of ALL) {
    const [slow, usual, fast] = V.paces(l, 120);
    close(slow.hf, l.slow, 0.1, at(l)); close(usual.hf, V.rate(l), 0.1, at(l)); close(fast.hf, l.fast, 0.1, at(l));
  }
});
