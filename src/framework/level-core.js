/* The four levels the lessons count with (stage.js, plan.js).
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.levelCore. A level's points,
 * times and seconds are written here and nowhere else. The level picked holds
 * in both lessons until the page is loaded again, and so does the group: minor,
 * Open major or Standard major.
 *
 * A level is a shooter's mean share of the division's best hit factor on each
 * stage. Where its numbers come from, in
 * short; the method, the figures and the scripts are in docs/levels/:
 *
 * The match results: 7848 stage results of 402 shooters in Production,
 * Production Optics and Optics at eight level III matches in Sweden, Norway and
 * Denmark, June 2025 to September 2026. At each match 36 to 48 were drawn, half
 * of them from those at three or more of the matches and half at random. All of
 * the three divisions were added at the strongest match, and all of Production
 * Optics at one other.
 * - The best at a match are not equally good everywhere. Shooters who were at
 *   several matches tie them together: log(hit factor) = shooter + stage, by
 *   medians. The best in a division then differ by up to 30%, and each share is
 *   counted against the strongest match. Under 40%: 82 (a shooter in two
 *   divisions counts twice), 40 to 60: 221, 60 to 75: 90, over 75: 23.
 * - `points`, `time`: one stage of 16 rounds. `time` is 16 times the median
 *   seconds a round on stages of 13 to 24 rounds, and `points` is that time at
 *   the median hit factor.
 * - `slow`, `fast`: the hit factors a shooter's middle eight stages in ten lie
 *   between, median over the level. `slowTime` is the stage above at `slow`.
 * - The three divisions agree within about 15% at each level, and so do the
 *   strongest match alone and the other seven, but for their stages: those of
 *   the strongest match were slower.
 *
 * Major: 3023 results of 125 shooters in Open major and 1459 of 59 in Standard
 * major, everyone in the two at the same matches.
 * - `points` and `time` in GROUPS are factors on the minor numbers: each result
 *   against the median in the three minor divisions on the same stage, from
 *   shooters within 5 points of the same share. Set straight against each other
 *   the groups would differ by their stages too. `slow` and `fast` move with
 *   the hit factor.
 * - A level with fewer than five shooters has the factors of the level beside it.
 * - The seconds for each shot are the same in all groups. That is a
 *   simplification: we found nobody who has timed them by division.
 *
 * Greg Hamilton's table (Insights, 1990s), read at 40, 50, 65 and 80%, where
 * the middle shooter of each level is (35, 50, 66 and 79):
 * - `on`, a third shot while still on the target: his time between two shots
 *   on one target, 0.80, 0.70, 0.55 and 0.40.
 * - `pair`, a swing to a target and two shots: his change of target (0.95,
 *   0.83, 0.66, 0.49) and the time between two shots.
 * - `standing`: one shot, reload, one shot, less a change of target.
 *
 * Partly estimates:
 * - `stop`: 1.0 s of running (0.7 s measured for a turn in college students,
 *   0.9 to 1.3 s worked out for a stop in an 8 m run) plus the gun coming up
 *   for the first shot, less a change of target, from the same table.
 * - `back`, a shot at a target already left: one more change of target, and
 *   about a quarter of a second for the longer swing and finding the hit.
 * - `run`, a shot from a position already left, a step or two away: two turns
 *   at 0.7 s, 1.1 s for 4 m, and the table's first shot from low ready (1.50,
 *   1.33, 1.08, 0.83).
 *
 * Estimates:
 * - `far`: 0.3 s for a very good shooter, more for the others in step with the
 *   table's time between two shots.
 * - `moving`: what a reload slows the run, and what is left of a slow reload
 *   when the run is over.
 */
(function(){
  var T = window.TORRELD;

  var LEVELS = [
    { id: "new",    name: "New",    share: "Under 40%", points: 60, time: 24.2, slow: 1.5, fast: 3.5, slowTime: 39,
      on: 0.8,  back: 1.2,  run: 4.0, pair: 1.8, stop: 1.6, far: 1.0, moving: 0.8, standing: 3.6 },
    { id: "club",   name: "Club",   share: "40 to 60%", points: 67, time: 17.8, slow: 2.7, fast: 4.7, slowTime: 25,
      on: 0.7,  back: 1.1,  run: 3.8, pair: 1.5, stop: 1.5, far: 0.8, moving: 0.5, standing: 3.2 },
    { id: "strong", name: "Strong", share: "60 to 75%", points: 71, time: 14.6, slow: 3.5, fast: 5.9, slowTime: 20,
      on: 0.6,  back: 0.9,  run: 3.6, pair: 1.2, stop: 1.4, far: 0.6, moving: 0.3, standing: 2.6 },
    { id: "pro",    name: "Pro",    share: "Over 75%",  points: 72, time: 12.3, slow: 4.3, fast: 6.7, slowTime: 16.5,
      on: 0.4,  back: 0.7,  run: 3.3, pair: 0.9, stop: 1.3, far: 0.5, moving: 0.2, standing: 2.0 }
  ];

  /* `points`, `time`: factors on the minor numbers, by level. `few`: levels with
     fewer than five shooters, or none. */
  var GROUPS = [
    { id: "minor",    name: "Minor",          pf: "minor", few: [] },
    { id: "open",     name: "Open major",     pf: "major", few: ["new"],
      points: [1.02, 1.02, 1.01, 1.04], time: [0.98, 0.98, 0.96, 0.92] },
    { id: "standard", name: "Standard major", pf: "major", few: ["new", "pro"],
      points: [1.02, 1.02, 1.02, 1.02], time: [1.07, 1.07, 1.06, 1.06] }
  ];

  function r1(n){ return Math.round(n * 10) / 10; }
  /* The four levels in one group: the minor ones, with points, times and range moved. */
  GROUPS.forEach(function(g){
    g.levels = LEVELS.map(function(l, i){
      var o = {}, k;
      for(k in l) o[k] = l[k];
      o.pf = g.pf; o.group = g.id; o.few = g.few.indexOf(l.id) > -1;
      if(!g.points) return o;
      var hf = g.points[i] / g.time[i];
      o.points = Math.round(l.points * g.points[i]);
      o.time = r1(l.time * g.time[i]);
      o.slow = r1(l.slow * hf);
      o.fast = r1(l.fast * hf);
      o.slowTime = r1(o.points / o.slow);
      return o;
    });
  });

  function group(id){
    for(var i = 0; i < GROUPS.length; i++) if(GROUPS[i].id === id) return GROUPS[i];
    return GROUPS[0];
  }
  function levels(groupId){ return group(groupId).levels; }
  function level(id, groupId){
    var all = levels(groupId);
    for(var i = 0; i < all.length; i++) if(all[i].id === id) return all[i];
    return all[1];
  }
  function rate(l){ return l.points / l.time; }
  /* The same shooter on a stage worth `max` points: a level's own numbers are
     for ROUNDS rounds, 5 points each. */
  var ROUNDS = 16;
  function stage(l, max){
    var k = max / (ROUNDS * 5);
    return { max: max, points: Math.round(l.points * k), time: r1(l.time * k), slowTime: r1(l.slowTime * k) };
  }

  /* A slow, a usual and a fast stage worth `max` points, each with its hit
     factor as printed. The lessons count with that one. */
  function paces(l, max){
    var b = stage(l, max);
    return [["slow", "Slow", b.slowTime], ["usual", "Usual", b.time], ["fast", "Fast", r1(b.points / l.fast)]].map(function(x){
      return { id: x[0], name: x[1], points: b.points, time: x[2], hf: r1(b.points / x[2]) };
    });
  }

  T.levelCore = { GROUPS: GROUPS, group: group, levels: levels, level: level, rate: rate, stage: stage, paces: paces, now: level("club") };
})();
