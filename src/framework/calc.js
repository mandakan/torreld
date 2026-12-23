/* Stage math's deep dive: a stage and a choice, set by the reader.
 *
 * The rules and the points are in calc-core.js, the levels in level-core.js,
 * and the lesson that leads here is stage.js. This file draws the view: the
 * stage, filled in from a level or typed; a choice, filled in from a scenario
 * or typed; what the choice does to the hit factor; the seconds every choice
 * may take on the stage; and the two charts with the tables behind them.
 *
 * Nothing is stored. What was entered lives in memory, so it is still there
 * after a look at a program and gone after a reload.
 *
 * switcher.js owns the address (?numbers=1) and the history entry; it calls
 * show() and leave(). The fields are drawn once and only the answers are
 * repainted, so typing never loses the caret.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore, V = T.levelCore, L_ = T.lesson;
  var n1 = L_.n1, line = L_.line, text = L_.text, table = L_.table, p = L_.p, h = L_.h;

  var CHANCES = [["100", "100%"], ["80", "80%"], ["60", "60%"]];

  var MAX = 120, WAIT = 1;      /* the stage and the wait of the lesson */
  var MAKEUPS = [["miss", "Miss"], ["d", "D"], ["c", "C"]];
  /* What the choice is, and what it takes at a level. */
  var SCENARIOS = [
    { id: "c-on",     name: "C, still on the target",   gain: "c",    cost: function(l){ return l.on; } },
    { id: "d-on",     name: "D, still on the target",   gain: "d",    cost: function(l){ return l.on; } },
    { id: "d-back",   name: "D, target left",           gain: "d",    cost: function(l){ return l.back; } },
    { id: "miss-back", name: "Miss, target left",       gain: "miss", cost: function(l){ return l.back; } },
    { id: "miss-run", name: "Miss, position left",      gain: "miss", cost: function(l){ return l.run; } },
    { id: "swing",    name: "Disappearing, no wait",    gain: "bonus", cost: function(l){ return l.pair; } },
    { id: "wait",     name: "Disappearing, 1 s wait",   gain: "bonus", cost: function(l){ return l.pair + WAIT; } }
  ];

  var active = false;
  /* The fields as typed, so a half-written number is not rewritten. `pace` and
     `scene` name what filled them in, or are null once they are typed in. */
  var s = { points: "", time: "", chance: "100", gain: "", cost: "", pace: "usual", scene: "miss-run" };

  function gain(id, pf){
    for(var i = 0; i < C.CHOICES.length; i++) if(C.CHOICES[i].id === id) return C.CHOICES[i].gain(pf);
    return 0;
  }
  function one(n){ return n.toFixed(1); }
  /* Fill the fields from what is picked. What was typed stays. */
  function fill(){
    var l = V.now;
    V.paces(l, MAX).forEach(function(x){
      if(x.id === s.pace){ s.points = String(x.points); s.time = String(x.time); }
    });
    SCENARIOS.forEach(function(x){
      if(x.id === s.scene){ s.gain = String(gain(x.gain, l.pf)); s.cost = String(n1(x.cost(l))); }
    });
  }

  function num(v){
    var n = parseFloat(String(v).replace(",", "."));
    return (isFinite(n) && n >= 0) ? n : NaN;
  }
  function sec(n){ return n.toFixed(2); }
  function pts(n){ return n + (n === 1 ? " point" : " points"); }
  function chance(){ return num(s.chance) / 100; }

  /* ----- The view ----- */
  function field(id, key, label){
    return '<div class="calc-field"><label for="' + id + '">' + label + '</label>' +
      '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" ' +
        'data-calc="' + key + '" value="' + s[key] + '"></div>';
  }
  function seg(name, key, opts){
    return '<div class="modeswitch" role="group" aria-label="' + name + '">' + opts.map(function(o){
      return '<button type="button" data-calc-set="' + key + '" data-v="' + o[0] + '" aria-pressed="' +
        (s[key] === o[0] ? "true" : "false") + '">' + o[1] + '</button>';
    }).join("") + '</div>';
  }
  function picks(attr, name, all, on){
    return '<div class="as-opt"><span class="as-opt-l">' + name + '</span><div class="st-places" role="group" aria-label="' + name + '">' +
      all.map(function(o){
        return '<button type="button" ' + attr + '="' + o.id + '" aria-pressed="' + (o.id === on) + '">' + o.name + '</button>';
      }).join("") + '</div></div>';
  }
  function render(){
    fill();
    document.getElementById("app").innerHTML = '<section class="assess calc"><div class="calc-grid">' +
      '<div class="calc-main">' +
        '<p class="as-count">Stage math</p>' +
        '<h1 class="as-h" id="calc-h">Deep dive</h1>' +
        '<p class="as-note">Pick a stage, or enter the points and the time.</p>' +
        L_.levels() +
        '<div class="as-opts">' + picks("data-calc-pace", "Stage", V.paces(V.now, MAX), s.pace) + '</div>' +
        '<div class="calc-fields">' +
          field("calcPoints", "points", "Points") +
          field("calcTime", "time", "Time (s)") +
        '</div>' +
        '<p class="calc-hf"><span class="calc-hf-v" id="calcHf"></span>' +
          '<span class="calc-hf-l">Hit factor</span>' +
          '<span class="calc-hf-pt" id="calcPoint"></span></p>' +
      '</div>' +
      '<div class="calc-side">' +
        '<h2 class="as-h">The choice</h2>' +
        '<div class="as-opts">' + picks("data-calc-scene", "Scenario", SCENARIOS, s.scene) + '</div>' +
        '<div class="calc-fields">' +
          field("calcGain", "gain", "Points gained") +
          field("calcCost", "cost", "Time it takes (s)") +
        '</div>' +
        '<div class="as-opts"><div class="as-opt"><span class="as-opt-l">Chance it hits</span>' +
          seg("Chance it hits", "chance", CHANCES) + '</div></div>' +
        '<p class="calc-verdict" id="calcVerdict" role="status"></p>' +
      '</div></div>' +
      '<h2 class="as-h" id="calc-rows-h">Take it if it takes less than</h2>' +
      '<ul class="as-rows calc-rows" id="calcRows" aria-labelledby="calc-rows-h"></ul>' +
      h("The same choice on other stages") +
      p("Find the hit factor at the bottom and go straight up. Each bar is a make-up in the time entered above, if it hits.") +
      '<figure class="st-fig"><figcaption>Which make-ups pay</figcaption>' +
        '<ul class="st-key"><li><span class="k-do"></span>Make it up</li><li><span class="k-leave"></span>Go on</li>' +
          '<li><span class="k-band"></span>Eight stages in ten at the level</li></ul>' +
        '<div id="calcChart"></div></figure>' +
      '<div id="calcLevels"></div>' +
      h("Two A on a disappearing target") +
      p("For each time, the highest hit factor at which they pay.") +
      '<figure class="st-fig"><figcaption>When the target pays</figcaption>' + bonusChart() + '</figure>' +
      bonusTable() +
      h("The points") +
      '<div class="st-pair">' + worthTable() + gainTable() + '</div>' +
      '<p class="as-leave"><a class="as-link" href="?calc=1" data-calc-open>Read how it works</a></p>' +
    '</section>';
    paint();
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
  var HF = 14;
  /* Read from the bottom up: find the stage's hit factor, go straight up, and
     each bar says whether that make-up pays there. */
  function makeupChart(stage, cost){
    var CH = 176, left = 44, right = W - 74, top = 24, row = 36, bar = 20, base = top + row * MAKEUPS.length;
    var x = scale(HF, left, right), now = Math.min(stage, HF);
    var lv = V.now, said = [];
    var out = '<rect class="ch-band" x="' + n1(x(lv.slow)) + '" y="' + top + '" width="' + n1(x(lv.fast) - x(lv.slow)) + '" height="' + (base - top) + '"/>';
    MAKEUPS.forEach(function(m, i){
      var at = C.paysUnder(gain(m[0], lv.pf), cost), stop = Math.min(at, HF), y = top + row * i + (row - bar) / 2;
      said.push(m[1] + " under " + one(at));
      function part(from, to, cls){
        return to - from < 0.05 ? "" : '<rect class="' + cls + '" x="' + n1(x(from)) + '" y="' + n1(y) + '" width="' + n1(x(to) - x(from)) + '" height="' + bar + '"/>';
      }
      out += part(0, stop, "ch-do") + part(stop, HF, "ch-leave") +
        text(left - 8, y + 14, m[1], "ch-label", "end") + text(right + 8, y + 14, "under " + one(at), "ch-val");
    });
    out += line(left, base, right, base, "ch-axis") +
      [0, 2, 4, 6, 8, 10, 12, 14].map(function(v){ return text(x(v), base + 15, v, "ch-tick", "middle"); }).join("") +
      text((left + right) / 2, base + 34, "Hit factor of the stage", "ch-name", "middle") +
      line(x(now), top - 6, x(now), base, "ch-now") +
      text(x(now), top - 11, "The stage, " + one(stage), "ch-label", now > 11 ? "end" : now < 2 ? "start" : "middle");
    return L_.svg("Which make-ups pay in " + one(cost) + " seconds, by the hit factor of the stage: " + said.join(", ") + ". The stage is at " + one(stage) + ".", W, CH, out);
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
      frame(x, y, [0, 1, 2, 3, 4], [0, 2, 4, 6, 8, 10, 12, 14], "Seconds the target takes", "Hit factor") +
      '<path class="ch-edge" d="M' + pts.join(" L") + '"/>' +
      text(x(0.85), y(3), "Shoot it", "ch-zone", "middle") + text(x(2.75), y(9), "Leave it", "ch-zone", "middle");
    [1, 2].forEach(function(c){
      var v = C.paysUnder(g, c);
      out += '<circle class="ch-dot" cx="' + n1(x(c)) + '" cy="' + n1(y(v)) + '" r="4.5"/>' + text(x(c) + 8, y(v) - 4, one(v), "ch-val");
    });
    return svg("The highest hit factor at which two A on a disappearing target pay, by the seconds it takes. The table below has the numbers.", out);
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
  function bonusTable(){
    var aa = gain("bonus", "minor"), mi = C.paper(["A", "C"], "minor"), ma = C.paper(["A", "C"], "major");
    return table("The target pays under hit factor", ["It takes", "2 A", "A, C minor", "A, C major"],
      [0.5, 1, 1.5, 2, 3].map(function(c){
        return [one(c) + "&nbsp;s", one(C.paysUnder(aa, c)), one(C.paysUnder(mi, c)), one(C.paysUnder(ma, c))];
      }));
  }
  function levelTable(){
    return table("Pays under hit factor, " + V.group(V.now.group).name, ["Level", "Stages", "C, still there", "D, still there", "Miss, position left"],
      V.levels(V.now.group).map(function(l){
        return [l.name, '<span class="st-range">' + one(l.slow) + "-" + one(l.fast) + '</span>', one(C.paysUnder(gain("c", l.pf), l.on)), one(C.paysUnder(gain("d", l.pf), l.on)), one(C.paysUnder(gain("miss", l.pf), l.run))];
      }));
  }

  /* ----- The answers ----- */
  function paint(){
    var p = num(s.points), t = num(s.time), ch = chance();
    var hf = C.hitFactor(p, t), ok = hf > 0;
    var hfEl = document.getElementById("calcHf");
    if(!hfEl) return;
    hfEl.textContent = ok ? sec(hf) : "-";
    document.getElementById("calcPoint").textContent =
      ok ? "1 point = " + sec(1 / hf) + " s" : "Enter points and time.";

    document.getElementById("calcRows").innerHTML = C.rows(p, t, V.now.pf, ch).map(function(r){
      return '<li class="as-row">' +
        '<span class="as-row-name">' + r.name + '</span>' +
        '<span class="as-row-par">' + (ok ? sec(r.under) + "&nbsp;s" : "-") + '</span>' +
        '<span class="as-row-cost">' + pts(r.gain) + (ch < 1 ? " at " + s.chance + "%" : "") + '</span>' +
      '</li>';
    }).join("");

    document.getElementById("calcLevels").innerHTML = levelTable();
    var chart = document.getElementById("calcChart"), took = num(s.cost);
    chart.innerHTML = ok && took > 0 ? makeupChart(hf, took) : '<p class="as-note">Enter the stage and the time the choice takes.</p>';

    var g = num(s.gain), c = num(s.cost), v = document.getElementById("calcVerdict");
    if(!ok || isNaN(g) || isNaN(c) || (g === 0 && c === 0)){
      v.className = "calc-verdict";
      v.textContent = ok ? "Enter the points and the time." : "";
      return;
    }
    var now = C.withChoice(p, t, g, c, ch);
    var a = sec(hf), b = sec(now);
    var take = now > hf && a !== b, leave = now < hf && a !== b;
    v.className = "calc-verdict" + (take ? " take" : leave ? " leave" : "");
    v.innerHTML = '<b>' + (take ? "Take it." : leave ? "Leave it." : "No difference.") + '</b> ' +
      'Hit factor ' + a + ' &rarr; ' + b + '.';
  }

  /* ----- Input ----- */
  function press(attr, v){
    Array.prototype.forEach.call(document.querySelectorAll("[" + attr + "]"), function(b){
      b.setAttribute("aria-pressed", b.getAttribute(attr) === v ? "true" : "false");
    });
  }
  function onInput(e){
    if(!active) return;
    var key = e.target && e.target.getAttribute && e.target.getAttribute("data-calc");
    if(!key) return;
    s[key] = e.target.value;
    if(key === "points" || key === "time"){ s.pace = null; press("data-calc-pace", null); }
    else { s.scene = null; press("data-calc-scene", null); }
    paint();
  }
  function onClick(e){
    if(!active || !e.target.closest) return;
    var b = e.target.closest("[data-calc-set], [data-calc-pace], [data-calc-scene], [data-level], [data-group]");
    if(!b) return;
    if(b.hasAttribute("data-calc-set")){
      s.chance = b.getAttribute("data-v");
      Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"), function(x){
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
    } else if(b.hasAttribute("data-calc-pace")) s.pace = b.getAttribute("data-calc-pace");
    else if(b.hasAttribute("data-calc-scene")) s.scene = b.getAttribute("data-calc-scene");
    else {
      L_.pickLevel(b);
      /* A level is asked for its stage. A power factor leaves a typed one alone. */
      if(b.hasAttribute("data-level") && !s.pace) s.pace = "usual";
    }
    fill();
    Array.prototype.forEach.call(document.querySelectorAll("[data-calc]"), function(x){
      var v = s[x.getAttribute("data-calc")];
      if(x.value !== v) x.value = v;
    });
    press("data-calc-pace", s.pace);
    press("data-calc-scene", s.scene);
    paint();
  }

  /* ----- For switcher.js ----- */
  function show(){
    if(T.timer && T.timer.leave) T.timer.leave();
    active = true;
    T.activeId = null;
    L_.chrome("Deep dive");
    render();
  }
  function leave(){
    active = false;
    document.body.classList.remove("is-calc");
  }

  document.addEventListener("input", onInput);
  document.addEventListener("click", onClick);

  T.calc = {
    show: show, leave: leave,
    isActive: function(){ return active; }
  };
})();
