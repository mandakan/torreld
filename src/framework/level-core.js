/* The four levels the lessons count with (stage.js, plan.js).
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.levelCore. A level's points,
 * times and seconds are written here and nowhere else. The level picked holds
 * in both lessons until the page is loaded again.
 *
 * A level is a shooter's mean share of the division's best hit factor on each
 * stage. Where its numbers come from:
 *
 * The match results: 107 Production Optics shooters in two Swedish level III
 * matches, August and September 2026. Six of them were over 80%.
 * - `points`, `time`: one stage of 16 rounds, from the median hit factor and
 *   seconds a round on medium courses.
 * - `slow`, `fast`: the hit factor of a shooter's second slowest and second
 *   fastest stage, median over the level. `slowTime` is the stage above at
 *   the slow hit factor.
 *
 * Greg Hamilton's table (Insights, 1990s), read at 40, 50, 68 and 90%:
 * - `on`, a third shot while still on the target: his time between two shots
 *   on one target, 0.80, 0.70, 0.52 and 0.30. Pro is raised to 0.4, since the
 *   third shot is decided on: 102 police officers took 0.46 to 0.56 s to start
 *   a shot they had to decide on, and 0.25 s to a plain signal (Force Science,
 *   2014, read second hand).
 * - `pair`, a swing to a target and two shots: his change of target (0.95,
 *   0.83, 0.62, 0.37) and the time between two shots.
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
 *   1.33, 1.03, 0.67).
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
    { id: "new",    name: "New",    share: "Under 40%", points: 58, time: 24,   slow: 1.6, fast: 3.1, slowTime: 36,
      on: 0.8,  back: 1.2,  run: 4.0, pair: 1.8, stop: 1.6, far: 1.0, moving: 0.8, standing: 3.6 },
    { id: "club",   name: "Club",   share: "40 to 60%", points: 66, time: 18.5, slow: 2.6, fast: 4.3, slowTime: 25,
      on: 0.7,  back: 1.1,  run: 3.8, pair: 1.5, stop: 1.5, far: 0.8, moving: 0.5, standing: 3.2 },
    { id: "strong", name: "Strong", share: "60 to 80%", points: 71, time: 14,   slow: 3.7, fast: 5.8, slowTime: 19,
      on: 0.5,  back: 0.9,  run: 3.5, pair: 1.1, stop: 1.4, far: 0.6, moving: 0.3, standing: 2.5 },
    { id: "pro",    name: "Pro",    share: "Over 80%",  points: 75, time: 11.5, slow: 5.0, fast: 7.5, slowTime: 15,
      on: 0.4,  back: 0.6,  run: 3.2, pair: 0.7, stop: 1.3, far: 0.4, moving: 0.2, standing: 1.6 }
  ];

  function level(id){
    for(var i = 0; i < LEVELS.length; i++) if(LEVELS[i].id === id) return LEVELS[i];
    return LEVELS[1];
  }
  function rate(l){ return l.points / l.time; }

  T.levelCore = { LEVELS: LEVELS, level: level, rate: rate, now: level("club") };
})();
