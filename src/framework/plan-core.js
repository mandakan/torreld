/* Plan a stage: what each plan in the lesson comes to, for four levels.
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.planCore.
 *
 * One stage: eight paper targets, two hits on each, minor, and three
 * positions, P1 to P3. T4 can be shot from P1 (far, partly covered) or P2,
 * and T5 from P2 or P3. A plan with both elsewhere runs past P2. The points
 * of a hit come from calc-core.js; everything else about a level is here and
 * nowhere else.
 *
 * Where a level's numbers come from:
 * - `points` and `time` (the first plan, 16 rounds): the median hit factor and
 *   seconds a round on medium courses, 107 Production Optics shooters in two
 *   Swedish level III matches, August and September 2026. A level is the
 *   shooter's mean share of the division's best hit factor on each stage:
 *   under 40% (14 shooters), 40 to 60 (51), 60 to 80 (36), over 80 (6).
 * - `standing`: one shot, reload, one shot, less a change of target. Greg
 *   Hamilton's table (Insights, 1990s) at 40, 50, 68 and 90%.
 * - `stop`: 1.0 s of running (0.7 s measured for a turn in college students,
 *   0.9 to 1.3 s worked out for a stop in an 8 m run) plus the gun coming up
 *   for the first shot, less a change of target, from the same table.
 * - `far`: 0.3 s for a very good shooter, more for the others in step with the
 *   table's time between two shots. An estimate.
 * - `moving`: what a reload slows the run, and what is left of a slow reload
 *   when the run is over. An estimate.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore;

  var TARGETS = 8;
  var ROUNDS = TARGETS * C.HITS;
  var LEVELS = [
    { id: "new",    name: "New",    share: "Under 40%",  points: 58, time: 24,   stop: 1.6, far: 1.0, moving: 0.8, standing: 3.6 },
    { id: "club",   name: "Club",   share: "40 to 60%",  points: 66, time: 18.5, stop: 1.5, far: 0.8, moving: 0.5, standing: 3.2 },
    { id: "strong", name: "Strong", share: "60 to 80%",  points: 71, time: 14,   stop: 1.4, far: 0.6, moving: 0.3, standing: 2.5 },
    { id: "pro",    name: "Pro",    share: "Over 80%",   points: 75, time: 11.5, stop: 1.3, far: 0.4, moving: 0.2, standing: 1.6 }
  ];

  var FAR = C.paper(["A", "A"], "minor") - C.paper(["A", "C"], "minor");   /* a C from P1 */
  var MISS = C.paper(["A", "C"], "minor") - C.paper(["A", "M"], "minor");  /* a miss instead of the C */

  function level(id){
    for(var i = 0; i < LEVELS.length; i++) if(LEVELS[i].id === id) return LEVELS[i];
    return LEVELS[1];
  }
  function rate(l){ return C.hitFactor(l.points, l.time); }

  /* `t4`: "P1" or "P2". `t5`: "P2" or "P3". */
  function plan(l, t4, t5){
    var stops = t4 === "P2" || t5 === "P2";
    var points = l.points - (t4 === "P1" ? FAR : 0);
    var time = l.time + (t4 === "P1" ? l.far : 0) - (stops ? 0 : l.stop);
    return { points: points, time: time, hf: C.hitFactor(points, time), stops: stops };
  }
  function farCost(l){ return FAR + l.far * rate(l); }       /* points T4 costs more from P1 */
  function stopCost(l){ return l.stop * rate(l); }           /* points a stop in P2 costs */
  function gain(l){ return stopCost(l) - farCost(l); }       /* points running past P2 gives */

  T.planCore = {
    TARGETS: TARGETS, ROUNDS: ROUNDS, LEVELS: LEVELS, FAR: FAR, MISS: MISS,
    level: level, rate: rate, plan: plan, farCost: farCost, stopCost: stopCost, gain: gain,
    /* One miss in this many takes all that running past P2 gives. */
    missIn: function(l){ return gain(l) > 0 ? MISS / gain(l) : 0; },
    /* One empty gun in this many stages, and the two reloads cost the same. */
    dryIn: function(l){ return l.standing / l.moving; }
  };
})();
