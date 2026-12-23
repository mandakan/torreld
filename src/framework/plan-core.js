/* Plan a stage: what each plan in the lesson comes to, for four levels.
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.planCore.
 *
 * One stage: eight paper targets, two hits on each, and three
 * positions, P1 to P3. T4 can be shot from P1 (far, partly covered) or P2,
 * and T5 from P2 or P3. A plan with both elsewhere runs past P2. The points
 * of a hit come from calc-core.js; everything about a level, its power
 * factor too, and where it comes from, is in level-core.js.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore, V = T.levelCore;
  var rate = V.rate;

  var TARGETS = 8;
  var ROUNDS = TARGETS * C.HITS;
  function far(l){ return C.paper(["A", "A"], l.pf) - C.paper(["A", "C"], l.pf); }    /* a C from P1 */
  function miss(l){ return C.paper(["A", "C"], l.pf) - C.paper(["A", "M"], l.pf); }   /* a miss instead of the C */

  /* `t4`: "P1" or "P2". `t5`: "P2" or "P3". */
  function plan(l, t4, t5){
    var stops = t4 === "P2" || t5 === "P2";
    var points = l.points - (t4 === "P1" ? far(l) : 0);
    var time = l.time + (t4 === "P1" ? l.far : 0) - (stops ? 0 : l.stop);
    return { points: points, time: time, hf: C.hitFactor(points, time), stops: stops };
  }
  function farCost(l){ return far(l) + l.far * rate(l); }       /* points T4 costs more from P1 */
  function stopCost(l){ return l.stop * rate(l); }           /* points a stop in P2 costs */
  function gain(l){ return stopCost(l) - farCost(l); }       /* points running past P2 gives */

  T.planCore = {
    TARGETS: TARGETS, ROUNDS: ROUNDS, far: far, miss: miss,
    levels: V.levels, level: V.level, rate: rate, plan: plan, farCost: farCost, stopCost: stopCost, gain: gain,
    /* One miss in this many takes all that running past P2 gives. */
    missIn: function(l){ return gain(l) > 0 ? miss(l) / gain(l) : 0; },
    /* One empty gun in this many stages, and the two reloads cost the same. */
    dryIn: function(l){ return l.standing / l.moving; }
  };
})();
