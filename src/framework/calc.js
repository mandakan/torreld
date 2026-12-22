/* Stage math: its view.
 *
 * The rules and the points are in calc-core.js. This file draws the view
 * into #hero and #app: what the shooter expects on the stage, the time each
 * choice may cost, one choice of their own, and how it is counted.
 *
 * Nothing is stored. What was entered lives in memory, so it is still there
 * after a look at a program and gone after a reload.
 *
 * switcher.js owns the address (?calc=1) and the history entry; it calls
 * show() and leave(). The fields are drawn once and only the answers are
 * repainted, so typing never loses the caret.
 */
(function(){
  var T = window.TORRELD;
  var C = T.calcCore;

  var RULES_URL = "https://www.ipsc.org/";
  var CHANCES = [["100", "100%"], ["80", "80%"], ["60", "60%"]];

  var active = false;
  /* The fields as typed, so a half-written number is not rewritten. */
  var s = { points: "100", time: "20", pf: "minor", chance: "100", gain: "10", cost: "1.5" };

  function num(v){
    var n = parseFloat(String(v).replace(",", "."));
    return (isFinite(n) && n >= 0) ? n : NaN;
  }
  function sec(n){ return n.toFixed(2); }
  function pts(n){ return n + (n === 1 ? " point" : " points"); }
  function chance(){ return num(s.chance) / 100; }

  /* ----- The landing: the way in ----- */
  function heroHtml(){
    return '<div class="hero-find hero-calc" role="group" aria-labelledby="hero-calc-h">' +
      '<p class="hero-leak-h" id="hero-calc-h">At a match</p>' +
      '<p class="hero-test"><a class="calc-open" href="?calc=1" data-calc-open>Stage math</a>' +
        '<span class="hero-test-hint">What a make-up or a bonus target may cost.</span></p>' +
    '</div>';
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
  function theory(){
    var z = C.ZONES;
    return '<h2 class="as-h" id="calc-how">How it counts</h2>' +
      '<p class="calc-p">A stage is scored as points divided by time: the hit factor. 100&nbsp;points in 20&nbsp;s is 5.00.</p>' +
      '<p class="calc-p">Something extra raises the hit factor when it earns points faster than the stage does. ' +
        'At 5.00 a point is worth 0.20&nbsp;s, so 2&nbsp;points must cost less than 0.40&nbsp;s.</p>' +
      '<p class="calc-p">The same make-up pays on a slow stage and costs on a fast one. ' +
        'Decide in the walk-through which hits you make up on this stage.</p>' +
      '<p class="calc-p">Count the chance. A shot that hits 8&nbsp;times in 10 is worth 8&nbsp;tenths of its points. ' +
        'Make up a shot you called. Firing again at a hit you did not see spends the time and gains nothing.</p>' +
      '<h3 class="as-h3 calc-h3">The points</h3>' +
      '<ul class="calc-list">' +
        '<li><b>C to A.</b> ' + (z.minor.A - z.minor.C) + ' minor, ' + (z.major.A - z.major.C) +
          ' major. The best two hits on a paper target count.</li>' +
        '<li><b>D to A.</b> ' + (z.minor.A - z.minor.D) + ' minor, ' + (z.major.A - z.major.D) + ' major.</li>' +
        '<li><b>Miss.</b> ' + (z.minor.A + C.MISS) + ': the A, and the ' + C.MISS + ' the miss took.</li>' +
        '<li><b>Bonus target.</b> A disappearing target has no penalty when left. Two A on it gain ' +
          (z.minor.A * 2) + '.</li>' +
        '<li><b>Target you must shoot.</b> Left, it costs two misses and a procedural, ' +
          (C.MISS * 2 + C.PROCEDURAL) + '. Two A on it gain ' + (z.minor.A * 2 + C.MISS * 2 + C.PROCEDURAL) + '.</li>' +
      '</ul>' +
      '<p class="as-note">Not counted: a no-shoot beside the target. A hit on it costs 10.</p>' +
      '<p class="as-note">Points from the <a href="' + RULES_URL + '" target="_blank" rel="noopener noreferrer">' +
        'IPSC Handgun Competition Rules</a>, January 2026 edition.</p>';
  }
  function render(){
    document.getElementById("app").innerHTML = '<section class="assess calc"><div class="calc-grid">' +
      '<div class="calc-main">' +
        '<h1 class="as-h" id="calc-h">Stage math</h1>' +
        '<p class="as-note">Enter what you expect on this stage.</p>' +
        '<div class="calc-fields">' +
          field("calcPoints", "points", "Points") +
          field("calcTime", "time", "Time (s)") +
        '</div>' +
        '<div class="as-opts">' +
          '<div class="as-opt"><span class="as-opt-l">Power factor</span>' +
            seg("Power factor", "pf", [["minor", "Minor"], ["major", "Major"]]) + '</div>' +
          '<div class="as-opt"><span class="as-opt-l">Chance it hits</span>' +
            seg("Chance it hits", "chance", CHANCES) + '</div>' +
        '</div>' +
        '<p class="calc-hf"><span class="calc-hf-v" id="calcHf"></span>' +
          '<span class="calc-hf-l">Hit factor</span>' +
          '<span class="calc-hf-pt" id="calcPoint"></span></p>' +
        '<h2 class="as-h" id="calc-rows-h">Take it if it costs less than</h2>' +
        '<ul class="as-rows calc-rows" id="calcRows" aria-labelledby="calc-rows-h"></ul>' +
        '<h2 class="as-h">One choice</h2>' +
        '<div class="calc-fields">' +
          field("calcGain", "gain", "Points gained") +
          field("calcCost", "cost", "Time it costs (s)") +
        '</div>' +
        '<p class="calc-verdict" id="calcVerdict" role="status"></p>' +
      '</div>' +
      '<div class="calc-side">' + theory() + '</div>' +
    '</div></section>';
    paint();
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

    document.getElementById("calcRows").innerHTML = C.rows(p, t, s.pf, ch).map(function(r){
      return '<li class="as-row">' +
        '<span class="as-row-name">' + r.name + '</span>' +
        '<span class="as-row-par">' + (ok ? sec(r.under) + "&nbsp;s" : "-") + '</span>' +
        '<span class="as-row-cost">' + pts(r.gain) + (ch < 1 ? " at " + s.chance + "%" : "") + '</span>' +
      '</li>';
    }).join("");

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
  function onInput(e){
    if(!active) return;
    var key = e.target && e.target.getAttribute && e.target.getAttribute("data-calc");
    if(!key) return;
    s[key] = e.target.value;
    paint();
  }
  function onClick(e){
    if(!active) return;
    var b = e.target.closest ? e.target.closest("[data-calc-set]") : null;
    if(!b) return;
    s[b.getAttribute("data-calc-set")] = b.getAttribute("data-v");
    Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"), function(x){
      x.setAttribute("aria-pressed", x === b ? "true" : "false");
    });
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

  T.calc = {
    show: show, leave: leave, heroHtml: heroHtml,
    isActive: function(){ return active; }
  };
})();
