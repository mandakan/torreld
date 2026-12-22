/* Stage math: when a make-up pays, and when a disappearing target does.
 *
 * The rules of thumb first, then why, with two charts. The points, the limits
 * and the estimated times are in calc-core.js; every number on the page that
 * can be computed from them is. The calculator is a view of its own (calc.js).
 *
 * Chart one compares points with points: what a make-up gains (flat lines)
 * and what its time costs at each hit factor (the rising line). A gain is
 * green and solid while it pays, grey and dashed after. Chart two turns the
 * same rule round for a target that may be left. Each chart has a table with
 * its numbers.
 *
 * switcher.js owns the address (?calc=1) and the history entry; it calls
 * show() and leave(). Nothing is stored.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore;

  var RULES_URL = "https://www.ipsc.org/";
  var active = false;
  var s = { pf: "minor", cost: C.COSTS.on };

  var PLACES = [["on", "Still on the target"], ["target", "Back to the target"], ["position", "Back to the position"]];
  var MAKEUPS = [["miss", "Miss"], ["d", "D"], ["c", "C"]];

  function gain(id, pf){
    for(var i = 0; i < C.CHOICES.length; i++) if(C.CHOICES[i].id === id) return C.CHOICES[i].gain(pf);
    return 0;
  }
  function one(n){ return n.toFixed(1); }
  function two(n){ return n.toFixed(2); }

  /* ----- The landing: the way in ----- */
  function heroHtml(){
    return '<div class="hero-find hero-calc" role="group" aria-labelledby="hero-calc-h">' +
      '<p class="hero-leak-h" id="hero-calc-h">At a match</p>' +
      '<p class="hero-test"><a class="calc-open" href="?calc=1" data-calc-open>Stage math</a>' +
        '<span class="hero-test-hint">When a make-up or a disappearing target pays.</span></p>' +
    '</div>';
  }

  /* ----- Charts ----- */
  var W = 340, H = 248, L = 26, R = 62, TOP = 26, B = 36;
  function scale(max, from, to){ return function(v){ return from + (to - from) * v / max; }; }
  function n1(n){ return Math.round(n * 10) / 10; }
  function line(x1, y1, x2, y2, cls){
    return '<line class="' + cls + '" x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '"/>';
  }
  function text(x, y, t, cls, anchor){
    return '<text class="' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '" text-anchor="' + (anchor || "start") + '">' + t + '</text>';
  }
  function frame(x, y, xs, ys, xName, yName){
    return ys.map(function(v){
        return line(L, y(v), W - R, y(v), v ? "ch-grid" : "ch-axis") + text(L - 6, y(v) + 4, v, "ch-tick", "end");
      }).join("") +
      xs.map(function(v){ return text(x(v), H - B + 15, v, "ch-tick", "middle"); }).join("") +
      text((L + W - R) / 2, H - 4, xName, "ch-name", "middle") +
      text(0, 10, yName, "ch-name");
  }
  function svg(label, inner){
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '">' + inner + '</svg>';
  }

  var HF = 14, PTS = 16;
  function makeupChart(){
    var x = scale(HF, L, W - R), y = scale(PTS, H - B, TOP);
    var out = frame(x, y, [0, 2, 4, 6, 8, 10, 12, 14], [0, 4, 8, 12, 16], "Hit factor", "Points");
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
  function table(caption, heads, rows){
    return '<table class="st-table"><caption>' + caption + '</caption><thead><tr>' +
      heads.map(function(h){ return '<th scope="col">' + h + '</th>'; }).join("") + '</tr></thead><tbody>' +
      rows.map(function(r){
        return '<tr><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function(c){ return '<td>' + c + '</td>'; }).join("") + '</tr>';
      }).join("") + '</tbody></table>';
  }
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
      [C.COSTS.bonus, 1, 1.5, 2, 3].map(function(c){
        return [one(c) + "&nbsp;s", one(C.paysUnder(aa, c)), one(C.paysUnder(mi, c)), one(C.paysUnder(ma, c))];
      }));
  }

  /* ----- The view ----- */
  function chrome(){
    document.body.classList.add("is-landing", "is-calc");
    document.title = "Stage math - TORRELD";
    document.getElementById("brand").innerHTML =
      '<a class="brand-home" href="./" aria-label="TORRELD, all programs">' +
        '<span class="brand-chevron" aria-hidden="true">&#8249;</span>' +
        '<span class="brand-word"><b>TORR</b>ELD</span></a>';
    document.getElementById("topnav").innerHTML = "";
    document.getElementById("hero").innerHTML = "";
  }
  function rule(what, act, when, cls){
    return '<li class="st-rule ' + cls + '"><span class="st-rule-w">' + what + '</span>' +
      '<span class="st-rule-a">' + act + '</span><span class="st-rule-d">' + when + '</span></li>';
  }
  function p(t){ return '<p class="calc-p">' + t + '</p>'; }
  function render(){
    var on = C.COSTS.on, d = gain("d", "minor"), c = gain("c", "minor");
    var bonus = gain("bonus", "minor");
    document.getElementById("app").innerHTML = '<section class="assess calc st">' +
      '<h1 class="as-h" id="st-h">Stage math</h1>' +
      '<h2 class="as-h st-first">When to make up a shot</h2>' +
      '<ul class="st-rules">' +
        rule("Miss", "Make it up", "Before you leave the position.", "yes") +
        rule("D", "Make it up", "If you see it while still on the target.", "yes") +
        rule("C", "Leave it", "It gains " + c + "&nbsp;points at most.", "no") +
        rule("Not seen", "Leave it", "A shot on a guess costs the time and seldom gains.", "no") +
      '</ul>' +

      '<h2 class="as-h">Why</h2>' +
      p("A stage is scored as points divided by time: the hit factor. 100&nbsp;points in 20&nbsp;s is 5.00.") +
      p("The best two hits on a paper target count. An extra A replaces the worst hit, and the gain is the difference.") +
      '<div class="st-pair">' + worthTable() + gainTable() + '</div>' +
      p("The shot also costs time, and time costs points: seconds times your hit factor. At 5.00, " + one(on) + "&nbsp;s costs " +
        one(on * 5) + "&nbsp;points. A D gives back " + d + ": make it up. A C gives back " + c + ": too close to matter.") +
      p("At 10.00 the same shot costs " + one(on * 10) + "&nbsp;points, and making up a C loses.") +

      '<h2 class="as-h" id="st-pay">Where it stops paying</h2>' +
      '<div class="as-opts">' +
        '<div class="as-opt"><span class="as-opt-l">Power factor</span>' +
          '<div class="modeswitch" role="group" aria-label="Power factor">' +
            [["minor", "Minor"], ["major", "Major"]].map(function(o){
              return '<button type="button" data-st-pf="' + o[0] + '" aria-pressed="' + (s.pf === o[0]) + '">' + o[1] + '</button>';
            }).join("") + '</div></div>' +
        '<div class="as-opt st-cost"><label class="as-opt-l" for="stCost">Time the make-up costs</label>' +
          '<div class="st-slide"><input id="stCost" type="range" min="0.1" max="3" step="0.1" value="' + s.cost + '">' +
            '<output id="stCostV" for="stCost"></output></div>' +
          '<div class="st-places" role="group" aria-label="Where you are">' + PLACES.map(function(o){
              return '<button type="button" data-st-place="' + o[0] + '" aria-pressed="false">' + o[1] + '</button>';
            }).join("") + '</div></div>' +
      '</div>' +
      '<figure class="st-fig"><figcaption>Points gained and points lost</figcaption>' +
        '<ul class="st-key"><li><span class="k-pays"></span>Gain, pays</li><li><span class="k-not"></span>Gain, does not pay</li>' +
          '<li><span class="k-cost"></span>Cost of the time</li></ul>' +
        '<div id="stChart"></div></figure>' +
      '<div id="stLimits"></div>' +
      p("Find your hit factor in the results of your last match, on a stage like this one.") +
      '<p class="as-note">The three times are Torreld\'s estimates, and they count on an A. To measure yours on the range: fire two at a target, ' +
        'a third when you see the second hit, and read the last split.</p>' +

      '<h2 class="as-h" id="st-bonus">Disappearing targets</h2>' +
      p("Left alone, a target that disappears costs no penalty. Shooting it can still cost time.") +
      '<ul class="calc-list">' +
        '<li><b>Shoot something else while it moves.</b> Then it costs the swing and two shots, about ' + one(C.COSTS.bonus) +
          '&nbsp;s, and pays on almost every stage.</li>' +
        '<li><b>Do not stand and wait on a fast stage.</b> Each second costs your hit factor in points.</li>' +
        '<li><b>Time it in the walk-through.</b> The seconds it takes to show are the same for everyone.</li>' +
        '<li><b>Activate it before your last shot.</b> If you do not, the penalties count.</li>' +
      '</ul>' +
      '<figure class="st-fig"><figcaption>Two A on a disappearing target</figcaption>' + bonusChart() + '</figure>' +
      bonusTable() +
      p("A hard one is a worse bet than it looks. On 100&nbsp;points in 20&nbsp;s, two A in 1.5&nbsp;s lift 5.00 to " +
        two(C.withChoice(100, 20, bonus, 1.5)) + ". Two misses drop it to " + two(C.withChoice(100, 20, 0, 1.5)) + ".") +
      p("Without a hit factor: a target that adds 6% to your points may take 6% more time.") +

      '<h2 class="as-h">Your numbers</h2>' +
      p("Enter a stage and see what each choice may cost.") +
      '<div class="as-acts"><a class="btn-go as-go" href="?numbers=1" data-numbers-open>Open the calculator</a></div>' +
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
    press("data-st-place", function(v){ return Math.abs(C.COSTS[v] - s.cost) < 0.01; });
  }
  function press(attr, on){
    Array.prototype.forEach.call(document.querySelectorAll("[" + attr + "]"), function(b){
      b.setAttribute("aria-pressed", on(b.getAttribute(attr)) ? "true" : "false");
    });
  }

  function onInput(e){
    if(!active || !e.target || e.target.id !== "stCost") return;
    s.cost = parseFloat(e.target.value);
    paint();
  }
  function onClick(e){
    if(!active || !e.target.closest) return;
    var b = e.target.closest("[data-st-pf], [data-st-place]");
    if(!b) return;
    if(b.hasAttribute("data-st-pf")) s.pf = b.getAttribute("data-st-pf");
    else {
      s.cost = C.COSTS[b.getAttribute("data-st-place")];
      document.getElementById("stCost").value = s.cost;
    }
    paint();
  }

  /* ----- For switcher.js ----- */
  function show(){
    if(T.timer && T.timer.leave) T.timer.leave();
    active = true;
    T.activeId = null;
    chrome();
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
