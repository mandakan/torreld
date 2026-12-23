/* Plan a stage: what each plan in the lesson comes to.
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.planCore.
 *
 * One stage: eight paper targets, two hits on each, minor, and three
 * positions, P1 to P3. T4 can be shot from P1 (far, partly covered) or P2,
 * and T5 from P2 or P3. A plan with both elsewhere runs past P2.
 *
 * The points come from calc-core.js. The seconds are Torreld's own estimates
 * for this stage, the page says so, and they are written here and nowhere
 * else. A stop: slowing down, standing still and getting going again.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore;

  var TARGETS = 8, TIME = 16;
  var ROUNDS = TARGETS * C.HITS;
  var EST = {
    stop: 1.5,        /* a stop in P2, against running past it */
    far: 0.4,         /* two shots at T4 from P1, against from P2 */
    moving: 0.3,      /* a reload on the run */
    standing: 2       /* a reload standing still, the gun empty */
  };

  var two = C.paper(["A", "A"], "minor");
  var FAR = two - C.paper(["A", "C"], "minor");                          /* a C from P1 */
  var MISS = C.paper(["A", "C"], "minor") - C.paper(["A", "M"], "minor");  /* a miss instead of the C */
  var RATE = C.hitFactor(TARGETS * two, TIME);                           /* points a second, the first plan */

  /* `t4`: "P1" or "P2". `t5`: "P2" or "P3". */
  function plan(t4, t5){
    var stops = t4 === "P2" || t5 === "P2";
    var points = TARGETS * two - (t4 === "P1" ? FAR : 0);
    var time = TIME + (t4 === "P1" ? EST.far : 0) - (stops ? 0 : EST.stop);
    return { points: points, time: time, hf: C.hitFactor(points, time), stops: stops };
  }

  var farCost = FAR + EST.far * RATE;       /* points T4 costs more from P1 */
  var stopCost = EST.stop * RATE;           /* points a stop in P2 costs */

  T.planCore = {
    TARGETS: TARGETS, ROUNDS: ROUNDS, EST: EST, FAR: FAR, MISS: MISS, RATE: RATE,
    plan: plan, farCost: farCost, stopCost: stopCost, gain: stopCost - farCost,
    /* How often the gun may run empty before the reload on the run is cheaper. */
    dryShare: EST.moving / EST.standing
  };
})();
