/* Stage math: a lesson. Is a shot worth its time on this stage?
 *
 * It starts in a situation with a choice (SCENES), and what the choice gave
 * is shown once it is made. One thing changes from scene to scene: the hit,
 * then the stage. Chart one then shows every stage at once, a target that may
 * be left is the same question again, and the rules of thumb come last. No
 * choice is called right or wrong. The writing rule for a lesson is in
 * CLAUDE.md, "Copy".
 *
 * The points and the limits are in calc-core.js, and what the reader's level
 * scores and how long a shot takes it in level-core.js. Every
 * number that can be computed from them is. Chart one: what a make-up gains
 * (flat lines) and what its time costs at each hit factor (the rising line).
 * A gain is green and solid while it pays, grey and dashed after. Chart two
 * turns the same rule round. Each chart has a table with its numbers.
 *
 * The pieces it shares with plan.js are in lesson.js.
 *
 * switcher.js owns the address (?calc=1) and the history entry; it calls
 * show() and leave(). The choices live in memory; nothing is stored.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore, V = T.levelCore, L_ = T.lesson;
  var n1 = L_.n1, line = L_.line, text = L_.text, table = L_.table, p = L_.p, h = L_.h, rule = L_.rule;

  var RULES_URL = "https://www.ipsc.org/";
  var OFFICERS_URL = "https://www.police1.com/use-of-force/articles/can-cops-really-avoid-extra-shots-a-realistic-research-review-eiYK9TNmPftcWwZy";
  var WAIT = 1;                   /* seconds to stand and wait for the target in the last scene */
  var active = false;
  var lv = V.now;                 /* the level the numbers are for */
  /* `place`: where the make-up is fired from, or null when the slider was moved. */
  var s = { pf: "minor", place: "on", cost: lv.on, picked: {} };

  var PLACES = [["on", "Still on the target"], ["back", "Back to the target"], ["run", "Back to the position"]];
  var MAKEUPS = [["miss", "Miss"], ["d", "D"], ["c", "C"]];

  function gain(id, pf){
    for(var i = 0; i < C.CHOICES.length; i++) if(C.CHOICES[i].id === id) return C.CHOICES[i].gain(pf);
    return 0;
  }
  function one(n){ return n.toFixed(1); }

  /* ----- The landing: the way in ----- */
  function heroHtml(){
    return '<div class="hero-find hero-calc" role="group" aria-labelledby="hero-calc-h">' +
      '<p class="hero-leak-h" id="hero-calc-h">At a match</p>' +
      '<p class="hero-test"><a class="calc-open" href="?calc=1" data-calc-open>Stage math</a>' +
        '<span class="hero-test-hint">When a make-up or a disappearing target pays.</span></p>' +
      (T.plan ? T.plan.linkHtml() : "") +
    '</div>';
  }

  /* ----- Charts ----- */
  var W = 340, H = 248, L = 26, R = 62, TOP = 26, B = 36;
  function svg(label, inner){ return L_.svg(label, W, H, inner); }
  function scale(max, from, to){ return function(v){ return from + (to - from) * v / max; }; }
  function frame(x, y, xs, ys, xName, yName){
    return ys.map(function(v){
        return line(L, y(v), W - R, y(v), v ? "ch-grid" : "ch-axis") + text(L - 6, y(v) + 4, v, "ch-tick", "end");
      }).join("") +
      xs.map(function(v){ return text(x(v), H - B + 15, v, "ch-tick", "middle"); }).join("") +
      text((L + W - R) / 2, H - 4, xName, "ch-name", "middle") +
      text(0, 10, yName, "ch-name");
  }
  var HF = 14, PTS = 16;
  function makeupChart(){
    var x = scale(HF, L, W - R), y = scale(PTS, H - B, TOP);
    var out = '<rect class="ch-band" x="' + n1(x(lv.slow)) + '" y="' + TOP + '" width="' + n1(x(lv.fast) - x(lv.slow)) + '" height="' + (H - B - TOP) + '"/>' +
      frame(x, y, [0, 2, 4, 6, 8, 10, 12, 14], [0, 4, 8, 12, 16], "Hit factor", "Points");
    var marks = "";
    MAKEUPS.forEach(function(m){
      var g = gain(m[0], s.pf), at = C.paysUnder(g, s.cost), stop = Math.min(at, HF);
      out += line(x(0), y(g), x(stop), y(g), "ch-pays");
      if(at < HF){
        out += line(x(stop), y(g), x(HF), y(g), "ch-not");
        var near = x(at) < L + 34;      /* no room to the left of the dot */
        marks += '<circle class="ch-dot" cx="' + n1(x(at)) + '" cy="' + n1(y(g)) + '" r="4.5"/>' +
          text(x(at) + (near ? 8 : -7), y(g) + (near ? 14 : -7), one(at), "ch-val", near ? "start" : "end");
      }
      out += text(W - R + 8, y(g) + 4, m[1] + " +" + g, "ch-label");
    });
    var end = Math.min(HF, PTS / s.cost);
    out += line(x(0), y(0), x(end), y(end * s.cost), "ch-cost");
    return svg("Points a make-up gains against the points its time costs, by hit factor. The table below has the limits.", out + marks);
  }

  var SEC = 4;
  function bonusChart(){
    var g = gain("bonus", "minor");
    var x = scale(SEC, L, W - R), y = scale(HF, H - B, TOP);
    var pts = [], first = g / HF;
    for(var i = 0; i <= 40; i++){
      var c = first + (SEC - first) * i / 40;
      pts.push(n1(x(c)) + "," + n1(y(C.paysUnder(g, c))));
    }
    var area = "M" + n1(x(0)) + "," + n1(y(0)) + " L" + n1(x(0)) + "," + n1(y(HF)) + " L" + pts.join(" L") +
      " L" + n1(x(SEC)) + "," + n1(y(0)) + " Z";
    var out = '<path class="ch-area" d="' + area + '"/>' +
      frame(x, y, [0, 1, 2, 3, 4], [0, 2, 4, 6, 8, 10, 12, 14], "Seconds the target costs", "Hit factor") +
      '<path class="ch-edge" d="M' + pts.join(" L") + '"/>' +
      text(x(0.85), y(3), "Shoot it", "ch-zone", "middle") + text(x(2.75), y(9), "Leave it", "ch-zone", "middle");
    [1, 2].forEach(function(c){
      var v = C.paysUnder(g, c);
      out += '<circle class="ch-dot" cx="' + n1(x(c)) + '" cy="' + n1(y(v)) + '" r="4.5"/>' + text(x(c) + 8, y(v) - 4, one(v), "ch-val");
    });
    return svg("The highest hit factor at which two A on a disappearing target pay, by the seconds it costs. The table below has the numbers.", out);
  }

  /* ----- Tables ----- */
  function worthTable(){
    var z = C.ZONES;
    return table("What a hit is worth", ["Hit", "Minor", "Major"],
      ["A", "C", "D"].map(function(k){ return [k, z.minor[k], z.major[k]]; }).concat([["Miss", "-" + C.MISS, "-" + C.MISS]]));
  }
  function gainTable(){
    return table("What a make-up gains", ["To an A from", "Minor", "Major"],
      [["c", "C"], ["d", "D"], ["miss", "Miss"]].map(function(m){ return [m[1], "+" + gain(m[0], "minor"), "+" + gain(m[0], "major")]; }));
  }
  function limitTable(){
    return table("A make-up in " + one(s.cost) + "&nbsp;s pays under", ["From", "Hit factor"],
      MAKEUPS.map(function(m){ return [m[1], one(C.paysUnder(gain(m[0], s.pf), s.cost))]; }));
  }
  function bonusTable(){
    var aa = gain("bonus", "minor"), mi = C.paper(["A", "C"], "minor"), ma = C.paper(["A", "C"], "major");
    return table("The target pays under hit factor", ["It costs", "2 A", "A, C minor", "A, C major"],
      [0.5, 1, 1.5, 2, 3].map(function(c){
        return [one(c) + "&nbsp;s", one(C.paysUnder(aa, c)), one(C.paysUnder(mi, c)), one(C.paysUnder(ma, c))];
      }));
  }

  /* ----- The view ----- */
  /* The hits on a target and their sum. `out` is a hit the third replaced. */
  function hits(list, sum){
    return '<p class="st-hits">' + list.map(function(x){
        var z = x.charAt(0), out = x.charAt(1) === "-", third = x.charAt(1) === "+";
        return '<span class="st-hit' + (out ? " out" : third ? " third" : "") + '"><b>' + z + '</b> ' + C.ZONES.minor[z] +
          (out ? '<span class="sr-only"> replaced</span>' : "") + '</span>';
      }).join("") + '<span class="st-sum">' + sum + '&nbsp;points</span></p>';
  }

  function scene(o){
    o.yesLabel = o.yesLabel || "Fire";
    o.noLabel = "Go on";
    return L_.scene(s.picked, o);
  }

  function pts(n){ return Math.round(n * 10) / 10 + "&nbsp;points"; }
  function even(n){ return Math.abs(n) < 0.15; }
  function cost(sec, hf){ return Math.round(sec * hf * 10) / 10; }     /* what the time is worth, as printed */

  function scenes(){
    var on = lv.on, hf = V.rate(lv), slow = lv.points / lv.slowTime;
    var c = gain("c", "minor"), d = gain("d", "minor");
    var ad = C.paper(["A", "D"], "minor"), ac = C.paper(["A", "C"], "minor"), aa = C.paper(["A", "A"], "minor");
    var lost = cost(on, hf) - c, left = c - cost(on, slow);
    return h("An A and a D") +
      scene({ id: "d",
        ask: p("The stage is " + lv.points + "&nbsp;points in " + one(lv.time) + "&nbsp;s. You see your two hits on a target, an A and a D, and you are still on it. Fire a third?") +
          hits(["A", "D"], ad),
        yes: hits(["A", "D-", "A+"], aa) + p("The third is an A and replaces the D. The shot took " + one(on) + "&nbsp;s."),
        no: p("You keep " + ad + "&nbsp;points and " + one(on) + "&nbsp;s. A third shot in the A would have made it " + aa + "."),
        then: p("What else could " + one(on) + "&nbsp;s have given you? " + lv.points + "&nbsp;points in " + one(lv.time) + "&nbsp;s is " + one(hf) +
            "&nbsp;points a second, the hit factor. In " + one(on) + "&nbsp;s that is " + pts(cost(on, hf)) + ".") +
          p("The third shot gives " + d + ".") }) +

      h("An A and a C") +
      scene({ id: "c",
        ask: p("The same stage. This time you see an A and a C. A third?") + hits(["A", "C"], ac),
        yes: hits(["A", "C-", "A+"], aa) + p("The target goes from " + ac + "&nbsp;points to " + aa + "."),
        no: p("You keep " + ac + "&nbsp;points and " + one(on) + "&nbsp;s."),
        then: p("The shot costs " + pts(cost(on, hf)) + " here, as before, and an A gives back " + c + ". " +
            (even(lost) ? "That comes out even." : "The third shot loses " + pts(lost) + ".")) +
          p("That is with an A. A second C gives nothing.") }) +

      h("The same hits, a slow stage") +
      scene({ id: "slow",
        ask: p("A stage with long runs: " + lv.points + "&nbsp;points in " + lv.slowTime + "&nbsp;s. An A and a C again. A third?") + hits(["A", "C"], ac),
        yes: hits(["A", "C-", "A+"], aa) + p("Two points more, as on the stage before."),
        no: p("You keep " + ac + "&nbsp;points and " + one(on) + "&nbsp;s."),
        then: p("This stage gives " + one(slow) + "&nbsp;points a second, and " + one(on) + "&nbsp;s of it is worth " + one(cost(on, slow)) +
            ". The hits did not change. The price of the time did.") +
          p(even(left) ? "The C comes out even here, on one of the slowest stages you meet." : "The C wins " + pts(left) + " here, on one of the slowest stages you meet.") });
  }

  function range(l){ return one(l.slow) + " to " + one(l.fast); }
  function levelTable(){
    return table("Pays under hit factor, minor", ["Level", "Your stages", "C, still there", "D, still there", "Miss, run back"],
      V.LEVELS.map(function(l){
        return [l.name, '<span class="st-range">' + one(l.slow) + "-" + one(l.fast) + '</span>', one(C.paysUnder(gain("c", "minor"), l.on)), one(C.paysUnder(gain("d", "minor"), l.on)), one(C.paysUnder(gain("miss", "minor"), l.run))];
      }));
  }

  function lines(){
    var d = gain("d", "minor");
    return h("Where the answer turns", "st-pay") +
      p("The two stages above are two places on the chart below, at " + one(V.rate(lv)) + " and " + one(lv.points / lv.slowTime) + ". The flat lines are what a make-up gives. " +
        "The rising line is what its time costs, and where they meet the answer turns.") +
      p("Most of your stages are in the shaded part, hit factor " + range(lv) + ".") +
      p("A miss lies far above: it costs " + C.MISS + " and you have no A for it, so making it up gives " + gain("miss", "minor") + ".") +
      '<div class="as-opts">' +
        '<div class="as-opt"><span class="as-opt-l">Power factor</span>' +
          '<div class="modeswitch" role="group" aria-label="Power factor">' +
            [["minor", "Minor"], ["major", "Major"]].map(function(o){
              return '<button type="button" data-st-pf="' + o[0] + '" aria-pressed="' + (s.pf === o[0]) + '">' + o[1] + '</button>';
            }).join("") + '</div></div>' +
        '<div class="as-opt st-cost"><label class="as-opt-l" for="stCost">Time the make-up costs</label>' +
          '<div class="st-slide"><input id="stCost" type="range" min="0.1" max="4" step="0.1" value="' + s.cost + '">' +
            '<output id="stCostV" for="stCost"></output></div>' +
          '<div class="st-places" role="group" aria-label="Where you are">' + PLACES.map(function(o){
              return '<button type="button" data-st-place="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>';
            }).join("") + '</div></div>' +
      '</div>' +
      '<figure class="st-fig"><figcaption>Points gained and points lost</figcaption>' +
        '<ul class="st-key"><li><span class="k-pays"></span>Gain, pays</li><li><span class="k-not"></span>Gain, does not pay</li>' +
          '<li><span class="k-cost"></span>Cost of the time</li><li><span class="k-band"></span>Your stages</li></ul>' +
        '<div id="stChart"></div></figure>' +
      '<div id="stLimits"></div>' +
      p("Say you have already swung to the next target when you understand that the last hit was a D. Going back costs more than staying did. " +
        "The D that paid up to " + one(C.paysUnder(d, lv.on)) + " now pays up to " + one(C.paysUnder(d, lv.back)) + ", and this stage is at " + one(V.rate(lv)) + ".") +
      p("In major a C and a D are worth more from the start, which leaves less to win back.") +
      '<div class="st-pair">' + worthTable() + gainTable() + '</div>' +
      levelTable() +
      p("The D pays on every stage in the table, at every level. The C does so only on the slower ones. " +
        "Running back for a miss pays on a New shooter's stages and on none of a Pro's.") +
      p("Which hit factor is yours? Look in the results of your last match for a stage like this one.");
  }

  function leaveOne(){
    var bonus = gain("bonus", "minor"), A = C.ZONES.minor.A, hf = V.rate(lv);
    var ac = C.paper(["A", "C"], "minor"), all = lv.pair + WAIT, price = cost(all, hf);
    function net(l){ return bonus - cost(l.pair + WAIT, V.rate(l)); }
    return h("A target you may leave", "st-bonus") +
      scene({ id: "bonus", yesLabel: "Shoot it",
        ask: p("The first stage again. A target swings out and disappears, and there is no penalty for leaving it. " +
          "You would have to stand and wait a second. With the wait and two shots it takes " + one(all) + "&nbsp;s. Do you shoot it?"),
        yes: p("Two A give " + bonus + "&nbsp;points."),
        no: p("You lose no points and keep " + one(all) + "&nbsp;s."),
        then: p("In " + one(all) + "&nbsp;s this stage gives " + pts(price) + ". " +
            (bonus > price
              ? "Two A on the target beat that with " + bonus + ". An A and a C give " + ac + ", which " + (ac > price ? "is enough too" : "is too little") + "."
              : "Two A on the target give " + bonus + ", so the wait costs more than it gives.") +
            " One A and a miss give " + A + ".") }) +
      p("What if you activate it first and shoot another target while it swings? The wait is gone. " +
        "The swing over and two shots take about " + one(lv.pair) + "&nbsp;s, and the stage gives " + pts(cost(lv.pair, hf)) + " in that time.") +
      p("The chart shows, for each time, the highest hit factor at which two A pay.") +
      '<figure class="st-fig"><figcaption>Two A on a disappearing target</figcaption>' + bonusChart() + '</figure>' +
      bonusTable() +
      p("The time the target needs is the same for everyone and can be counted in the walk-through. The hit factor is not the same. " +
        "With the second of waiting, two A win " + pts(net(V.LEVELS[0])) + " for New and lose " + pts(-net(V.LEVELS[3])) + " for Pro.") +
      p("Activate the target before your last shot even if you leave it. Otherwise the penalties count.");
  }

  function short(){
    return h("The short version", "st-short") +
      '<ul class="st-rules">' +
        rule("Miss", "Make it up", "Before you leave the position. After that, only if the stage is under hit factor 4.", "yes") +
        rule("D", "Make it up", "If you are still on the target.", "yes") +
        rule("C", "Leave it", "Unless the stage is slow and you are sure of the A.", "no") +
        rule("Not seen", "Leave it", "You do not know what the shot would replace.", "no") +
        rule("Disappears", "Shoot it", "If you can shoot another target while it moves. If you must wait, divide " + gain("bonus", "minor") +
          " by the seconds: that is the hit factor where it stops paying.", "yes") +
      '</ul>';
  }

  function times(){
    var a = L_.link;
    return h("Where the times come from", "st-times") +
      table("Seconds at four levels", ["Level", "Still there", "Target left", "Position left", "Swing, two shots"],
        V.LEVELS.map(function(l){ return [l.name, one(l.on), one(l.back), one(l.run), one(l.pair)]; })) +
      p("<b>The stages:</b> " + L_.MATCHES) +
      p("<b>Still there, and the swing with two shots:</b> " + a(L_.TABLE_URL, "a table by the instructor Greg Hamilton") +
        " from the 1990s. It has 0.3&nbsp;s between two shots for Pro. We count 0.4, since a third shot has to be decided on.") +
      p("Police officers in a test took about half a second to start a shot " + a(OFFICERS_URL, "they had to decide on") + ", and half of that to a plain signal.") +
      p("<b>Target left, position left:</b> our own estimates, put together from the same table and the time a turn takes in a short run. We found no one who has timed them.") +
      p("To measure your third shot on the range: fire two at a target, a third when you see the second hit, and read the last split.");
  }

  function body(){ return scenes() + lines() + leaveOne() + short(); }

  function render(){
    lv = V.now;
    if(s.place) s.cost = lv[s.place];
    document.getElementById("app").innerHTML = '<section class="assess calc st">' +
      '<h1 class="as-h" id="st-h">Stage math</h1>' +
      p("You see where your shots went. Shoot again, or go on?") +
      '<p class="st-skip"><a href="#st-short">Go to the short version</a></p>' +
      L_.levels() + '<div id="stBody">' + body() + '</div>' +
      h("Your numbers") +
      p("Enter a stage and see what each choice may cost.") +
      '<div class="as-acts"><a class="btn-go as-go" href="?numbers=1" data-numbers-open>Open the calculator</a></div>' +
      times() +
      '<p class="as-note st-src">Not counted: a no-shoot beside the target. A hit on it costs 10. Points from the <a href="' + RULES_URL +
        '" target="_blank" rel="noopener noreferrer">IPSC Handgun Competition Rules</a>, January 2026 edition.</p>' +
    '</section>';
    paint();
  }

  function paint(){
    var el = document.getElementById("stChart");
    if(!el) return;
    el.innerHTML = makeupChart();
    document.getElementById("stLimits").innerHTML = limitTable();
    document.getElementById("stCostV").textContent = one(s.cost) + " s";
    document.getElementById("stCost").setAttribute("aria-valuetext", one(s.cost) + " seconds");
    press("data-st-pf", function(v){ return v === s.pf; });
    press("data-st-place", function(v){ return v === s.place; });
  }
  function press(attr, on){
    Array.prototype.forEach.call(document.querySelectorAll("[" + attr + "]"), function(b){
      b.setAttribute("aria-pressed", on(b.getAttribute(attr)) ? "true" : "false");
    });
  }

  function onInput(e){
    if(!active || !e.target || e.target.id !== "stCost") return;
    s.cost = parseFloat(e.target.value);
    s.place = null;
    paint();
  }
  function onClick(e){
    if(!active || !e.target.closest) return;
    var b = e.target.closest("[data-st-pf], [data-st-place], [data-st-pick], [data-level]");
    if(!b) return;
    if(b.hasAttribute("data-st-pick")){ L_.pick(s.picked, b); return; }
    if(b.hasAttribute("data-level")){
      lv = L_.pickLevel(b);
      if(s.place) s.cost = lv[s.place];
      document.getElementById("stBody").innerHTML = body();
      paint();
      return;
    }
    if(b.hasAttribute("data-st-pf")) s.pf = b.getAttribute("data-st-pf");
    else {
      s.place = b.getAttribute("data-st-place");
      s.cost = lv[s.place];
      document.getElementById("stCost").value = s.cost;
    }
    paint();
  }

  /* ----- For switcher.js ----- */
  function show(){
    if(T.timer && T.timer.leave) T.timer.leave();
    active = true;
    T.activeId = null;
    L_.chrome("Stage math");
    render();
  }
  function leave(){
    active = false;
    document.body.classList.remove("is-calc");
  }

  document.addEventListener("input", onInput);
  document.addEventListener("click", onClick);

  T.stage = {
    show: show, leave: leave, heroHtml: heroHtml,
    isActive: function(){ return active; }
  };
})();
