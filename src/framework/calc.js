/* Stage math's calculator: the shooter's own numbers.
 *
 * The rules and the points are in calc-core.js, and the reading that leads
 * here is stage.js. This file draws the view into #hero and #app: what the
 * shooter expects on the stage, the time each choice may cost, and one
 * choice of their own.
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
  var C = T.calcCore;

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

  /* ----- The view ----- */
  function chrome(){
    document.body.classList.add("is-landing", "is-calc");
    document.title = "Your numbers - TORRELD";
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
  function render(){
    document.getElementById("app").innerHTML = '<section class="assess calc"><div class="calc-grid">' +
      '<div class="calc-main">' +
        '<p class="as-count">Stage math</p>' +
        '<h1 class="as-h" id="calc-h">Your numbers</h1>' +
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
      '</div>' +
      '<div class="calc-side">' +
        '<h2 class="as-h">One choice</h2>' +
        '<div class="calc-fields">' +
          field("calcGain", "gain", "Points gained") +
          field("calcCost", "cost", "Time it costs (s)") +
        '</div>' +
        '<p class="calc-verdict" id="calcVerdict" role="status"></p>' +
        '<p class="as-leave"><a class="as-link" href="?calc=1" data-calc-open>Read the rules of thumb</a></p>' +
      '</div>' +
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
    show: show, leave: leave,
    isActive: function(){ return active; }
  };
})();
