/* Stage math: what a choice on a stage is worth.
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.calcCore.
 *
 * A stage is scored as points divided by time, the hit factor. Something
 * extra (a make-up shot, a target that may be left) raises the hit factor
 * when the points it gains, divided by the seconds it costs, beat the hit
 * factor the stage has without it:
 *
 *   (P + g) / (T + c) > P / T   is the same as   g / c > P / T
 *
 * So a choice that gains g points is worth taking while it costs less than
 * g / hitFactor seconds. A shot that does not always hit gains its points
 * times the chance that it does.
 *
 * The values are the IPSC Handgun Competition Rules' (January 2026 edition):
 * the zones in Appendix B2, the best two hits 9.5.1, the hit factor 9.2.1.1,
 * a miss 9.4.4, a procedural 10.1.2, a target not shot at 10.2.7, and no
 * penalty on a disappearing target 9.9.2. This table is the one place they
 * are written.
 */
(function(){
  var T = window.TORRELD;

  var ZONES = { minor: { A: 5, C: 3, D: 1 }, major: { A: 5, C: 4, D: 2 } };
  var MISS = 10;          /* penalty for each hit a target is short of */
  var PROCEDURAL = 10;    /* a target that must be shot and was not shot at */
  var HITS = 2;           /* hits that count on a paper target */
  var STEEL = 5;

  function zones(pf){ return ZONES[pf] || ZONES.minor; }

  function hitFactor(points, time){
    return (points > 0 && time > 0) ? points / time : 0;
  }

  /* One paper target's score from the shots fired at it: "A", "C", "D", or
     "M" for a shot that missed. The best two hits count, and each hit short
     of two is a miss. */
  function paper(shots, pf){
    var z = zones(pf);
    var vals = shots.filter(function(s){ return z[s] !== undefined; })
                    .map(function(s){ return z[s]; })
                    .sort(function(a, b){ return b - a; })
                    .slice(0, HITS);
    var sum = vals.reduce(function(a, b){ return a + b; }, 0);
    return sum - MISS * (HITS - vals.length);
  }

  /* Points gained by firing `more` at a target that has `have`. */
  function gained(have, more, pf){
    return paper(have.concat(more), pf) - paper(have, pf);
  }

  /* What each choice gains, when the shots land as planned. */
  var CHOICES = [
    { id: "c",     name: "C to A",
      gain: function(pf){ return gained(["A", "C"], ["A"], pf); } },
    { id: "d",     name: "D to A",
      gain: function(pf){ return gained(["A", "D"], ["A"], pf); } },
    { id: "miss",  name: "Miss, paper or steel",
      gain: function(pf){ return gained(["A", "M"], ["A"], pf); } },
    { id: "bonus", name: "Bonus target, 2 A",
      gain: function(pf){ return zones(pf).A * HITS; } },
    { id: "left",  name: "Target you must shoot, 2 A",
      gain: function(pf){ return zones(pf).A * HITS + MISS * HITS + PROCEDURAL; } }
  ];

  /* Seconds a choice may cost before it lowers the hit factor. */
  function worthUnder(gain, hf, chance){
    if(!(hf > 0)) return 0;
    return gain * (chance === undefined ? 1 : chance) / hf;
  }

  /* A choice worth `worth` seconds that takes `cost`: "yes", "no", or "even"
     when they are as good as the same. Both as printed, in tenths, so that the
     answer agrees with the numbers beside it. */
  function answer(worth, cost){
    var d = tenth(worth) - tenth(cost);
    return Math.abs(d) < Math.max(0.05, 0.06 * cost) ? "even" : d > 0 ? "yes" : "no";
  }
  function tenth(n){ return Math.round(n * 10) / 10; }

  /* The hit factor a choice pays under: the same limit, with the time known.
     A stage run above it loses by the choice. */
  function paysUnder(gain, cost, chance){
    if(!(cost > 0)) return 0;
    return gain * (chance === undefined ? 1 : chance) / cost;
  }

  /* The hit factor with the choice taken. */
  function withChoice(points, time, gain, cost, chance){
    return hitFactor(points + gain * (chance === undefined ? 1 : chance), time + cost);
  }

  /* One row a choice: { id, name, gain, under }. */
  function rows(points, time, pf, chance){
    var hf = hitFactor(points, time);
    return CHOICES.map(function(c){
      var g = c.gain(pf);
      return { id: c.id, name: c.name, gain: g, under: worthUnder(g, hf, chance) };
    });
  }

  T.calcCore = {
    ZONES: ZONES, MISS: MISS, HITS: HITS, PROCEDURAL: PROCEDURAL, STEEL: STEEL, CHOICES: CHOICES,
    hitFactor: hitFactor, answer: answer, paper: paper, gained: gained,
    worthUnder: worthUnder, paysUnder: paysUnder, withChoice: withChoice, rows: rows
  };
})();
