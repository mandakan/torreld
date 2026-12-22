/* The test: its view, its stored list, and its use of the timer.
 *
 * The rules (ladder, scoring, targets) are in assess-core.js. This file
 * draws the view into #hero and #app, runs one par rep at a time through
 * TORRELD.timer.rep, and keeps finished tests.
 *
 * Store (one versioned key, a list that only grows):
 *   torreld.tests.v1 -> { done: [ { id, at, v:1, short, results:{ press:{par, over}, ... } } ] }
 *
 * The view is one of: set-up, a test's card, a rep under way, the par found
 * (between tests), the result. A run lives in memory only: leaving in the
 * middle drops it, and nothing partial is stored.
 *
 * switcher.js owns the address (?test=1) and the history entry; it calls
 * show() and leave().
 */
(function(){
  var T = window.TORRELD;
  var A = T.assessCore;

  var STORAGE_KEY = "torreld.tests.v1";
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* What the shooter is told for each test. The line on what clean means is
     the same for all of them. */
  var CARDS = {
    press: {
      steps: ["Aim at the mark, finger on the trigger, slack out.",
              "On the beep, press."],
      delay: [1.5, 3.5]
    },
    ready: {
      steps: ["Hold the gun low at the ready, finger off the trigger.",
              "On the beep, bring the sights to the mark and press."],
      delay: [2, 4]
    },
    draw: {
      steps: ["Holster the gun. Hands at your sides.",
              "On the beep, draw, bring the sights to the mark and press."],
      delay: [3, 5]
    },
    transition: {
      steps: ["Put a second mark 1 m to the side of the first.",
              "Aim at the first mark, finger on the trigger.",
              "On the beep, move to the second mark and press."],
      delay: [2, 4]
    },
    reload: {
      steps: ["Empty magazine in the gun, another on the belt. Aim at the mark.",
              "On the beep, change the magazine, come back to the mark and press.",
              "Finger off the trigger while the magazine is out."],
      delay: [5, 7]
    }
  };
  /* How the result's one sentence names an element. */
  var SUBJECT = { press: "The press", presentation: "The presentation", holster: "The holster",
                  transition: "A transition", reload: "A reload" };
  var CLEAN = "Clean: the sights were on the mark and still at the click, and the click came before the second beep.";

  var done = [];          /* finished tests, oldest first */
  var active = false;     /* the test view is on screen */
  var run = null;         /* { plan, i, ladder, results, short, holster, phase, cancel, notice } */
  var setup = { holster: true, short: false };
  var mode = "result";    /* "result" | "setup" | "run" */

  /* ----- The stored list ----- */
  function load(){
    done = [];
    var s = T.storage && T.storage();
    if(!s) return;
    try {
      var obj = JSON.parse(s.getItem(STORAGE_KEY) || "null");
      done = A.cleanTests(obj && obj.done);
    } catch(e){ done = []; }
  }
  function persist(){
    var s = T.storage && T.storage();
    if(s){ try { s.setItem(STORAGE_KEY, JSON.stringify({ done: done })); } catch(e){} }
    if(T.assess && T.assess.onChange) T.assess.onChange();
  }
  function latest(){ return done.length ? done[done.length - 1] : null; }
  function before(){ return done.length > 1 ? done[done.length - 2] : null; }

  /* ----- Words ----- */
  function day(ms){ var d = new Date(ms); return d.getDate() + " " + MONTHS[d.getMonth()]; }
  function sec(n){ return n.toFixed(2); }
  function leakText(n){ return n.toFixed(1) + " s a stage"; }
  function packName(id){
    for(var i = 0; i < T.packs.length; i++) if(T.packs[i].id === id) return T.packs[i].name;
    return id;
  }
  function testOf(elementId){
    for(var i = 0; i < A.ELEMENTS.length; i++) if(A.ELEMENTS[i].id === elementId) return A.testById(A.ELEMENTS[i].of);
    return null;
  }
  /* The headline for a test's pick: "Transitions: 2.4 s a stage". */
  function pickLine(p, results){
    if(p.none) return "No leak found";
    if(p.over) return packName(p.pack) + ": no clean rung";
    return packName(p.pack) + ": " + leakText(p.leak);
  }
  function pickWhy(p, results){
    if(p.none) return "Every cost is at its target or under. Movement is what the test does not cover.";
    var t = testOf(p.id);
    if(p.over) return t.name + " never held four clean reps, up to a par of " + sec(results[t.id].par) + ".";
    return SUBJECT[p.id] + " costs you " + sec(p.cost) + " s against a target of " + sec(p.target) +
      ", and a stage has " + p.times + (p.times === 1 ? "." : " of them.");
  }

  /* ----- The landing: the two ways in, the last guess, or the last result ----- */
  function heroHtml(){
    var t = latest();
    if(!t){
      var guess = T.guess ? T.guess.heroHtml() : "";
      if(guess) return guess;
      return '<div class="hero-find" role="group" aria-labelledby="hero-find-h">' +
        '<p class="hero-leak-h" id="hero-find-h">Find your fault</p>' +
        '<p class="hero-test"><a class="as-open" href="?test=1" data-test-open>Test it</a>' +
          '<span class="hero-test-hint">Dry fire, 5 or 15 minutes.</span></p>' +
        (T.guess ? '<p class="hero-test"><a class="as-open alt" href="?guess=1" data-guess-open>Guess it</a>' +
          '<span class="hero-test-hint">Questions, 1 minute, no gun.</span></p>' : "") +
      '</div>';
    }
    var p = A.pick(t.results);
    return '<div class="hero-leak" role="group" aria-labelledby="hero-leak-h">' +
      '<p class="hero-leak-h" id="hero-leak-h">Your largest leak</p>' +
      '<p class="hero-leak-v">' + pickLine(p, t.results) + '</p>' +
      '<p class="hero-leak-acts">' +
        '<a class="as-open" href="?pack=' + p.pack + '" data-pack="' + p.pack + '">Open ' + packName(p.pack) + '</a>' +
        '<a class="as-link" href="?test=1" data-test-open>See the test</a>' +
        (T.guess ? T.guess.linkHtml() : "") + '</p>' +
      '<p class="hero-leak-when">Tested ' + day(t.at) + '. Test again from ' + day(A.retestAt(t.at)) + '.</p>' +
    '</div>';
  }

  /* ----- The view ----- */
  function hero(lede){
    document.getElementById("hero").innerHTML =
      '<div class="wrap"><p class="eyebrow">The test</p>' +
      '<h1>Find your<br><span class="dim">fault.</span></h1>' +
      (lede ? '<p class="lede">' + lede + '</p>' : "") + '</div>';
  }
  /* Past set-up the view starts at its own heading: the rep must fit a phone. */
  function noHero(){ document.getElementById("hero").innerHTML = ""; }
  function chrome(){
    document.body.classList.add("is-landing", "is-test");
    document.title = "The test - TORRELD";
    document.getElementById("brand").innerHTML =
      '<a class="brand-home" href="./" aria-label="TORRELD, all programs">' +
        '<span class="brand-chevron" aria-hidden="true">&#8249;</span>' +
        '<span class="brand-word"><b>TORR</b>ELD</span></a>';
    document.getElementById("topnav").innerHTML = "";
  }
  function app(html){
    document.getElementById("app").innerHTML = '<section class="assess">' + html + '</section>';
  }
  function focusOn(sel){
    var el = document.querySelector(sel);
    if(!el) return;
    if(!el.hasAttribute("tabindex") && !/^(BUTTON|A|INPUT)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
    try { el.focus({ preventScroll: true }); } catch(e){ el.focus(); }
  }

  /* Set-up */
  function seg(name, opts, value){
    return '<div class="modeswitch" role="group" aria-label="' + name + '">' + opts.map(function(o){
      return '<button type="button" data-set="' + o[0] + '" aria-pressed="' + (o[0] === value ? "true" : "false") + '">' + o[1] + '</button>';
    }).join("") + '</div>';
  }
  function renderSetup(){
    mode = "setup";
    hero("Five short tests find the fastest par you hold clean in each. The result names one program.");
    app(
      (T.safetyHtml ? T.safetyHtml() : "") +
      '<h2 class="as-h" id="as-h">Set up</h2>' +
      '<ol class="as-steps">' +
        '<li>Put a small mark at eye height, 3 to 5 m away, in your safe direction.</li>' +
        '<li>Turn the sound up. Each rep is two beeps: go, and the par.</li>' +
        '<li>After each rep, say if it was clean. The next one starts by itself.</li>' +
      '</ol>' +
      '<div class="as-opts">' +
        '<div class="as-opt"><span class="as-opt-l" id="as-holster-l">Holster</span>' +
          seg("Holster", [["holster", "Yes"], ["noholster", "No"]], setup.holster ? "holster" : "noholster") + '</div>' +
        '<div class="as-opt"><span class="as-opt-l">Length</span>' +
          seg("Length", [["full", "Full, 15 min"], ["short", "Short, 5 min"]], setup.short ? "short" : "full") + '</div>' +
      '</div>' +
      '<p class="as-note" id="as-plan">' + planText() + '</p>' +
      '<div class="as-acts"><button type="button" class="btn-go" data-act="begin">Start</button></div>'
    );
  }
  function planText(){
    var ids = A.plan(setup);
    var names = ids.map(function(id){ return A.testById(id).name; }).join(", ");
    return ids.length + " tests: " + names + "." +
      (!setup.short && !setup.holster ? " Draw is skipped without a holster." : "");
  }

  /* A test's card, and the rep display under it */
  function cur(){ return A.testById(run.plan[run.i]); }
  function renderCard(){
    var t = cur(), c = CARDS[t.id];
    noHero();
    app(
      '<p class="as-count">Test ' + (run.i + 1) + ' of ' + run.plan.length + '</p>' +
      '<h1 class="as-h" id="as-h">' + t.name + '</h1>' +
      '<ol class="as-steps">' + c.steps.map(function(s){ return '<li>' + s + '</li>'; }).join("") + '</ol>' +
      '<p class="as-note">' + CLEAN + '</p>' +
      '<div class="as-rep">' +
        '<div class="readout" id="asRead" aria-hidden="true">' + sec(run.ladder.par) + '</div>' +
        '<div class="status" id="asStatus" role="status"><span class="dot"></span><span id="asStatusT">Ready</span></div>' +
        '<p class="as-rung" id="asRung"></p>' +
        '<div class="judge-btns as-judge" id="asJudge" hidden>' +
          '<button type="button" class="judge-made" data-act="clean" aria-disabled="true">Clean</button>' +
          '<button type="button" class="judge-tight" data-act="miss" aria-disabled="true">Not clean</button>' +
        '</div>' +
        '<div class="as-acts" id="asStart"><button type="button" class="btn-go" data-act="go">Start</button></div>' +
      '</div>' +
      '<p class="as-leave"><button type="button" class="as-link" data-act="quit">Stop the test</button></p>'
    );
    paintRung();
  }
  function paintRung(){
    var el = document.getElementById("asRung");
    if(!el || !run) return;
    el.innerHTML = (run.notice ? '<b>' + run.notice + '</b> ' : "") +
      'Par ' + sec(run.ladder.par) + ' &middot; rep ' + A.repInRung(run.ladder) + ' of ' + A.RUNG_REPS;
  }
  function setStatus(text, live){
    var s = document.getElementById("asStatus"), t = document.getElementById("asStatusT");
    if(t) t.textContent = text;
    if(s) s.classList.toggle("live", !!live);
  }
  function setRead(text, cls){
    var r = document.getElementById("asRead");
    if(!r) return;
    r.textContent = text;
    r.className = "readout" + (cls ? " " + cls : "");
  }
  function judgeOn(on){
    var j = document.getElementById("asJudge");
    if(!j) return;
    Array.prototype.forEach.call(j.querySelectorAll("button"), function(b){
      b.setAttribute("aria-disabled", on ? "false" : "true");
    });
  }

  function startRep(){
    var t = cur(), c = CARDS[t.id], par = run.ladder.par;
    run.phase = "rep";
    judgeOn(false);
    setRead(sec(par), "");
    setStatus("Stand by", true);
    paintRung();
    run.cancel = T.timer.rep({
      par: par, dmin: c.delay[0], dmax: c.delay[1],
      onGo: function(){ setRead(sec(par), "go"); setStatus("Go", true); },
      onTick: function(left){ setRead(sec(left), "go"); },
      onPar: function(){
        run.cancel = null;
        run.phase = "judge";
        setRead(sec(par), "par");
        setStatus("Clean?", false);
        judgeOn(true);
      }
    });
  }
  function begin(){
    var start = document.getElementById("asStart"), j = document.getElementById("asJudge");
    if(start) start.hidden = true;
    if(j) j.hidden = false;
    focusOn('#asJudge [data-act="clean"]');
    startRep();
  }
  function judged(wasClean){
    if(!run || run.phase !== "judge") return;
    var l = run.ladder, was = l.par;
    A.rep(l, wasClean);
    if(l.done){
      run.results[l.test] = l.result;
      renderBetween();
      return;
    }
    run.notice = l.rung === "pass" ? "Held " + sec(was) + "."
               : l.rung === "fail" ? "Not at " + sec(was) + "."
               : "";
    startRep();
  }

  /* The par found, before the next test */
  function renderBetween(){
    var t = cur(), r = run.results[t.id], last = run.i === run.plan.length - 1;
    run.phase = "between";
    var next = last ? null : A.testById(run.plan[run.i + 1]);
    noHero();
    app(
      '<p class="as-count">Test ' + (run.i + 1) + ' of ' + run.plan.length + '</p>' +
      '<h1 class="as-h" id="as-h">' + t.name + '</h1>' +
      '<p class="as-found">' + (r.over
        ? 'No clean rung, up to <b>' + sec(r.par) + '</b>'
        : 'Clean at <b>' + sec(r.par) + '</b>') + '</p>' +
      '<div class="as-acts"><button type="button" class="btn-go" data-act="next">' +
        (last ? "See the result" : "Next: " + next.name) + '</button></div>' +
      '<p class="as-leave"><button type="button" class="as-link" data-act="quit">Stop the test</button></p>'
    );
    focusOn('[data-act="next"]');
    say(t.name + (r.over ? ": no clean rung up to " : ": clean at ") + sec(r.par));
  }
  function next(){
    if(!run) return;
    if(run.i === run.plan.length - 1){ finish(); return; }
    run.i++;
    run.ladder = A.ladder(run.plan[run.i]);
    run.notice = "";
    run.phase = "card";
    renderCard();
    focusOn("#as-h");
    scrollTop();
  }
  function finish(){
    var at = Date.now();
    done.push({ id: at.toString(36) + "-" + Math.random().toString(36).slice(2, 8),
                at: at, v: 1, short: !!run.short, results: run.results });
    done = A.cleanTests(done);
    run = null;
    persist();
    renderResult();
    focusOn("#as-h");
    scrollTop();
  }

  /* The result */
  function bar(row){
    /* The bar's full width is twice the target: the target sits in the middle. */
    var pct = Math.max(2, Math.min(100, Math.round(row.cost / (row.target * 2) * 100)));
    return '<span class="as-bar" aria-hidden="true"><span class="as-bar-fill' + (row.leak > 0 || row.over ? " leak" : "") +
      '" style="width:' + pct + '%"></span><span class="as-bar-target"></span></span>';
  }
  function rowHtml(row, t, prev){
    var test = testOf(row.id), r = t.results[test.id];
    var d = prev ? A.change(t.results, prev.results, row.id) : null;
    var delta = d === null ? "" :
      '<span class="as-delta' + (d < 0 ? " better" : d > 0 ? " worse" : "") + '">' +
        (d === 0 ? "same as last time" : (d < 0 ? sec(-d) + " s faster" : sec(d) + " s slower") + " than last time") + '</span>';
    return '<li class="as-row">' +
      '<span class="as-row-name">' + test.name + '</span>' +
      '<span class="as-row-par">' + (r.over ? "over " : "") + sec(r.par) + '</span>' +
      '<span class="as-row-cost">' + (row.id === "press" ? "" : row.name.toLowerCase() + " ") + sec(row.cost) +
        ' s, target ' + sec(row.target) + '</span>' +
      '<span class="as-row-leak' + (row.leak > 0 || row.over ? " leak" : "") + '">' +
        (row.over ? "no clean rung" : row.leak > 0 ? leakText(row.leak) : "no leak") + '</span>' +
      bar(row) +
      delta + '</li>';
  }
  function renderResult(){
    mode = "result";
    var t = latest(), prev = before();
    if(!t){ renderSetup(); return; }
    var p = A.pick(t.results), rows = A.rows(t.results);
    var skipped = [];
    if(!t.results.draw && !t.short) skipped.push("Draw was not tested: no holster.");
    if(t.short) skipped.push("The short test says nothing about the holster or the reload.");
    var hist = done.length > 1 ? '<div class="as-hist"><h3 class="as-h3">Earlier tests</h3><ul>' +
      done.slice(0, -1).reverse().map(function(o){
        return '<li><span class="as-hist-d">' + day(o.at) + '</span> ' + pickLine(A.pick(o.results), o.results) + '</li>';
      }).join("") + '</ul></div>' : "";
    noHero();
    app(
      '<div class="as-result">' +
        '<div class="as-main">' +
          '<p class="as-count">Tested ' + day(t.at) + '</p>' +
          '<h1 class="as-h" id="as-h">' + pickLine(p, t.results) + '</h1>' +
          '<p class="as-why">' + pickWhy(p, t.results) + '</p>' +
          '<div class="as-acts"><a class="btn-go as-go" href="?pack=' + p.pack + '" data-pack="' + p.pack + '">Open ' + packName(p.pack) + '</a></div>' +
          '<ul class="as-rows" aria-label="Each test">' +
            rows.map(function(r){ return rowHtml(r, t, prev); }).join("") + '</ul>' +
          (skipped.length ? '<p class="as-note">' + skipped.join(" ") + '</p>' : "") +
          '<p class="as-note">You judged the reps, and the targets are Torreld\'s own estimates. ' +
            'Your change between two tests does not depend on them.</p>' +
        '</div>' +
        '<div class="as-side">' + hist +
          '<p class="as-note">Test again from ' + day(A.retestAt(t.at)) + '.</p>' +
          '<button type="button" class="as-again" data-act="again">Test again</button>' +
        '</div>' +
      '</div>'
    );
  }

  function say(text){
    var live = document.getElementById("timerLive");
    if(live) live.textContent = text;
  }
  function scrollTop(){
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch(e){ window.scrollTo(0, 0); }
  }

  /* ----- Clicks ----- */
  function onClick(e){
    if(!active) return;
    var t = e.target.closest ? e.target.closest("[data-act], [data-set]") : null;
    if(!t) return;
    var set = t.getAttribute("data-set");
    if(set){
      if(set === "holster" || set === "noholster") setup.holster = set === "holster";
      else setup.short = set === "short";
      Array.prototype.forEach.call(t.parentNode.querySelectorAll("button"), function(b){
        b.setAttribute("aria-pressed", b === t ? "true" : "false");
      });
      var p = document.getElementById("as-plan");
      if(p) p.textContent = planText();
      return;
    }
    var act = t.getAttribute("data-act");
    if(t.getAttribute("aria-disabled") === "true") return;
    if(act === "begin"){
      var plan = A.plan(setup);
      run = { plan: plan, i: 0, ladder: A.ladder(plan[0]), results: {}, short: setup.short,
              holster: setup.holster, phase: "card", cancel: null, notice: "" };
      mode = "run";
      renderCard();
      focusOn("#as-h");
      scrollTop();
    }
    else if(act === "go") begin();
    else if(act === "clean") judged(true);
    else if(act === "miss") judged(false);
    else if(act === "next") next();
    else if(act === "again"){ renderSetup(); focusOn("#as-h"); scrollTop(); }
    else if(act === "quit"){ if(T.goHome) T.goHome(); }
  }

  /* ----- For switcher.js ----- */
  function show(){
    if(T.timer && T.timer.leave) T.timer.leave();
    drop();
    active = true;
    T.activeId = null;
    chrome();
    if(latest()) renderResult(); else renderSetup();
  }
  function drop(){
    if(run && run.cancel) run.cancel();
    run = null;
  }
  function leave(){
    drop();
    active = false;
    document.body.classList.remove("is-test");
  }
  /* Another device's tests arrived: read again, repaint a result on screen. */
  function reload(){
    load();
    if(active && mode === "result" && !run) renderResult();
  }

  function init(){
    document.addEventListener("click", onClick);
  }

  load();
  init();

  T.assess = {
    show: show, leave: leave, reload: reload,
    isActive: function(){ return active; },
    running: function(){ return !!run; },
    latest: latest, heroHtml: heroHtml,
    onChange: null
  };
})();
