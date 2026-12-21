/* The test: five ladders, and what their results say.
 *
 * Pure, no DOM, no storage. Exposed as TORRELD.assessCore. Design:
 * docs/superpowers/specs/2026-12-21-fault-test-design.md.
 *
 * A ladder finds the fastest par the shooter holds clean in one test. Each
 * test adds one element to another, so a subtraction says what that element
 * costs. A cost above its target, times how often the element comes up in a
 * stage, is a leak in seconds a stage. The largest leak names the program.
 *
 * The targets and the stage below are Torreld's own starting estimates. They
 * decide which leak is called largest and nothing else, and this table is
 * the one place to correct them.
 */
(function(){
  var T = window.TORRELD;

  var RUNG_REPS = 5;       /* a rung is at most this many reps */
  var PASS_AT = 4;         /* clean reps that pass a rung */
  var FAIL_AT = 2;         /* reps not clean that fail it */
  var SLOWER_RUNGS = 3;    /* rungs tried slower when the first fails */
  var RETEST_DAYS = 28;

  var TESTS = [
    { id: "press",      name: "Press",      first: 0.70, step: 0.05, floor: 0.30, pack: "trigger-control" },
    { id: "ready",      name: "Ready-up",   first: 1.50, step: 0.10, floor: 0.60, pack: "draw" },
    { id: "draw",       name: "Draw",       first: 2.00, step: 0.10, floor: 0.80, pack: "draw", holster: true },
    { id: "transition", name: "Transition", first: 1.20, step: 0.10, floor: 0.50, pack: "transitions" },
    { id: "reload",     name: "Reload",     first: 3.50, step: 0.10, floor: 1.50, pack: "reloads" }
  ];
  var SHORT = ["press", "ready", "transition"];

  /* cost = par of `of` minus par of `less` (or the par itself). */
  var ELEMENTS = [
    { id: "press",        name: "Press",        of: "press",      less: null,    target: 0.40, times: 1,  pack: "trigger-control" },
    { id: "presentation", name: "Presentation", of: "ready",      less: "press", target: 0.40, times: 4,  pack: "draw" },
    { id: "holster",      name: "Holster",      of: "draw",       less: "ready", target: 0.20, times: 1,  pack: "draw" },
    { id: "transition",   name: "Transition",   of: "transition", less: "press", target: 0.20, times: 12, pack: "transitions" },
    { id: "reload",       name: "Reload",       of: "reload",     less: "press", target: 1.60, times: 2,  pack: "reloads" }
  ];
  var NO_LEAK_PACK = "movement";   /* what the test does not cover */

  function r2(n){ return Math.round(n * 100) / 100; }
  function testById(id){
    for(var i = 0; i < TESTS.length; i++) if(TESTS[i].id === id) return TESTS[i];
    return null;
  }

  /* The tests of one run, in order. */
  function plan(opts){
    opts = opts || {};
    return TESTS.filter(function(t){
      if(opts.short && SHORT.indexOf(t.id) < 0) return false;
      if(t.holster && !opts.holster) return false;
      return true;
    }).map(function(t){ return t.id; });
  }

  /* ----- The ladder ----- */
  function ladder(testId){
    var t = testById(testId);
    return { test: testId, par: t.first, clean: 0, miss: 0, passed: null,
             slower: 0, reps: 0, done: false, result: null };
  }

  /* One judged rep. Changes and returns the ladder; `rung` says what the rep
     settled: null (rung goes on), "pass" or "fail". */
  function rep(l, wasClean){
    if(l.done) return l;
    var t = testById(l.test);
    l.reps++;
    if(wasClean) l.clean++; else l.miss++;
    l.rung = null;
    if(l.clean >= PASS_AT){
      l.rung = "pass";
      l.passed = l.par;
      if(l.slower > 0 || l.par <= t.floor + 1e-9) return finish(l, l.par, false);
      l.par = Math.max(t.floor, r2(l.par - t.step));
      l.clean = 0; l.miss = 0;
    } else if(l.miss >= FAIL_AT){
      l.rung = "fail";
      if(l.passed !== null) return finish(l, l.passed, false);
      if(l.slower >= SLOWER_RUNGS) return finish(l, l.par, true);
      l.slower++;
      l.par = r2(l.par + t.step);
      l.clean = 0; l.miss = 0;
    }
    return l;
  }
  function finish(l, par, over){
    l.done = true;
    l.result = { par: r2(par), over: !!over };
    return l;
  }
  /* "Rep 3 of 5" for the rep about to be run. */
  function repInRung(l){ return l.clean + l.miss + 1; }

  /* ----- Reading the result ----- */
  function has(results, id){
    var r = results && results[id];
    return !!(r && typeof r.par === "number" && isFinite(r.par));
  }

  /* One row per element the run can speak about:
     { id, name, pack, cost, target, times, leak, over }.
     `over` marks an element whose own test never passed a rung: its cost is
     a lower bound. */
  function rows(results){
    var out = [];
    ELEMENTS.forEach(function(e){
      if(!has(results, e.of) || (e.less && !has(results, e.less))) return;
      var cost = r2(results[e.of].par - (e.less ? results[e.less].par : 0));
      var leak = r2(Math.max(0, cost - e.target) * e.times);
      out.push({ id: e.id, name: e.name, pack: e.pack, cost: cost, target: e.target,
                 times: e.times, leak: leak, over: !!results[e.of].over });
    });
    return out;
  }

  /* The row that names the program, or { none:true, pack } with no leak.
     A test that never passed points at its program before anything else.
     A tie goes to the element that comes up more often in a stage. */
  function pick(results){
    var all = rows(results);
    var over = all.filter(function(r){ return r.over; });
    var pool = over.length ? over : all.filter(function(r){ return r.leak > 0; });
    if(!pool.length) return { none: true, pack: NO_LEAK_PACK };
    var best = pool[0];
    pool.forEach(function(r){
      if(r.leak > best.leak || (r.leak === best.leak && r.times > best.times)) best = r;
    });
    return best;
  }

  /* Change in an element's cost since an earlier test: negative is faster.
     null when either test cannot speak about it. */
  function change(now, before, elementId){
    function find(res){
      var list = rows(res);
      for(var i = 0; i < list.length; i++) if(list[i].id === elementId) return list[i];
      return null;
    }
    var a = find(now), b = before ? find(before) : null;
    return (a && b) ? r2(a.cost - b.cost) : null;
  }

  /* ----- The stored list ----- */
  /* Keeps what is well formed, one entry an id, oldest first. */
  function cleanTests(list){
    var out = [], seen = {};
    (Array.isArray(list) ? list : []).forEach(function(e){
      if(!e || typeof e !== "object" || typeof e.at !== "number" || !isFinite(e.at)) return;
      if(typeof e.id !== "string" || !e.id || seen[e.id]) return;
      if(!e.results || typeof e.results !== "object") return;
      var res = {}, n = 0;
      TESTS.forEach(function(t){
        var r = e.results[t.id];
        if(!r || typeof r.par !== "number" || !isFinite(r.par)) return;
        res[t.id] = { par: r2(r.par), over: !!r.over };
        n++;
      });
      if(!n) return;
      seen[e.id] = true;
      out.push({ id: e.id, at: e.at, v: 1, short: !!e.short, results: res });
    });
    out.sort(function(a, b){ return a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
    return out;
  }

  function retestAt(at){
    var d = new Date(at);
    d.setDate(d.getDate() + RETEST_DAYS);
    return d.getTime();
  }

  T.assessCore = {
    TESTS: TESTS, ELEMENTS: ELEMENTS, SHORT: SHORT,
    RUNG_REPS: RUNG_REPS, PASS_AT: PASS_AT, FAIL_AT: FAIL_AT,
    testById: testById, plan: plan,
    ladder: ladder, rep: rep, repInRung: repInRung,
    rows: rows, pick: pick, change: change,
    cleanTests: cleanTests, retestAt: retestAt
  };
})();
