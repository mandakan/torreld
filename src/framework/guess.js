/* The guess: its view and its stored answers.
 *
 * The rules (which statements, how they rank) are in guess-core.js. This
 * file draws the view into #hero and #app and keeps the latest answers.
 *
 * Store (one versioned key, the latest answers only):
 *   torreld.guess.v1 -> { at, v:1, fresh, matches, answers:{ <pack id>: 1|2 } }
 *
 * The view is the questions or the answer. Answers under way live in memory:
 * leaving before "See the guess" stores nothing.
 *
 * switcher.js owns the address (?guess=1) and the history entry; it calls
 * show() and leave().
 */
(function(){
  var T = window.TORRELD;
  var G = T.guessCore;

  var STORAGE_KEY = "torreld.guess.v1";
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var HOW = [[0, "Rarely"], [1, "Sometimes"], [2, "Often"]];

  var saved = null;       /* the stored entry, or null */
  var active = false;     /* the view is on screen */
  var mode = "result";    /* "form" | "result" */
  var draft = null;       /* { fresh, matches, answers } while the questions are up */

  /* ----- The stored answers ----- */
  function load(){
    saved = null;
    var s = T.storage && T.storage();
    if(!s) return;
    try { saved = G.clean(JSON.parse(s.getItem(STORAGE_KEY) || "null")); } catch(e){ saved = null; }
  }
  function persist(){
    var s = T.storage && T.storage();
    if(s){ try { s.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch(e){} }
    if(T.guess && T.guess.onChange) T.guess.onChange();
  }
  function picks(){ return G.ranked(T.packs, saved); }

  /* ----- Words ----- */
  function day(ms){ var d = new Date(ms); return d.getDate() + " " + MONTHS[d.getMonth()]; }
  function packName(id){
    for(var i = 0; i < T.packs.length; i++) if(T.packs[i].id === id) return T.packs[i].name;
    return id;
  }
  function names(list){ return list.map(function(p){ return packName(p.pack); }).join(", "); }

  /* ----- The landing: the last guess, when no test has been run ----- */
  function heroHtml(){
    var list = picks();
    if(!list.length) return "";
    var first = list[0].pack;
    return '<div class="hero-leak" role="group" aria-labelledby="hero-leak-h">' +
      '<p class="hero-leak-h" id="hero-leak-h">Your guess</p>' +
      '<p class="hero-leak-v">' + names(list) + '</p>' +
      '<p class="hero-leak-acts">' +
        '<a class="as-open" href="?pack=' + first + '" data-pack="' + first + '">Open ' + packName(first) + '</a>' +
        '<a class="as-link" href="?test=1" data-test-open>Test it</a>' +
        '<a class="as-link" href="?guess=1" data-guess-open>See the guess</a></p>' +
      '<p class="hero-leak-when">Answered ' + day(saved.at) + '. Not measured.</p>' +
    '</div>';
  }
  /* The link to this view from the landing's test result. */
  function linkHtml(){
    return '<a class="as-link" href="?guess=1" data-guess-open>' +
      (picks().length ? "See the guess" : "Guess it") + '</a>';
  }

  /* ----- The view ----- */
  function hero(){
    document.getElementById("hero").innerHTML =
      '<div class="wrap"><p class="eyebrow">The guess</p>' +
      '<h1>Guess your<br><span class="dim">fault.</span></h1>' +
      '<p class="lede">Say how often each thing happens. The answer is three programs, most likely first.</p></div>';
  }
  function noHero(){ document.getElementById("hero").innerHTML = ""; }
  function chrome(){
    document.body.classList.add("is-landing", "is-test");
    document.title = "The guess - TORRELD";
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
  /* A new page of this view: from the top, moving in like any view. */
  function turn(){
    try { window.scrollTo({ top: 0, behavior: "instant" }); } catch(e){ window.scrollTo(0, 0); }
    T.enterView("in");
  }

  /* The questions */
  function seg(label, attr, opts, value){
    return '<div class="modeswitch" role="group" aria-label="' + label + '">' + opts.map(function(o){
      return '<button type="button" ' + attr + '="' + o[0] + '" aria-pressed="' +
        (o[0] === value ? "true" : "false") + '">' + o[1] + '</button>';
    }).join("") + '</div>';
  }
  function listHtml(){
    return G.statements(T.packs, draft.matches).map(function(s){
      var id = "gs-s-" + s.pack;
      return '<li class="gs-item"><p class="gs-says" id="' + id + '">' + s.says + '</p>' +
        '<div class="modeswitch gs-how" role="group" aria-labelledby="' + id + '">' + HOW.map(function(h){
          return '<button type="button" data-gans="' + s.pack + ':' + h[0] + '" aria-pressed="' +
            ((draft.answers[s.pack] || 0) === h[0] ? "true" : "false") + '">' + h[1] + '</button>';
        }).join("") + '</div></li>';
    }).join("");
  }
  function renderForm(){
    mode = "form";
    draft = saved
      ? { fresh: saved.fresh, matches: saved.matches, answers: JSON.parse(JSON.stringify(saved.answers)) }
      : { fresh: false, matches: true, answers: {} };
    hero();
    app(
      '<h2 class="as-h gs-first" id="as-h">You</h2>' +
      '<div class="as-opts">' +
        '<div class="as-opt"><span class="as-opt-l">Dry fire</span>' +
          seg("Dry fire", "data-gset", [["fresh", "New to it"], ["trained", "Done it"]], draft.fresh ? "fresh" : "trained") + '</div>' +
        '<div class="as-opt"><span class="as-opt-l">Matches</span>' +
          seg("Matches", "data-gset", [["matches", "I shoot them"], ["nomatches", "I don't"]], draft.matches ? "matches" : "nomatches") + '</div>' +
      '</div>' +
      '<h2 class="as-h">How often?</h2>' +
      '<ul class="gs-list" id="gsList">' + listHtml() + '</ul>' +
      '<div class="as-acts"><button type="button" class="btn-go" data-gact="done">See the guess</button></div>'
    );
  }

  /* The answer */
  function whyText(p){
    if(p.start) return "You are new to dry fire.";
    return '<b>' + (p.n === 2 ? "Often" : "Sometimes") + '</b> ' + p.says;
  }
  function renderResult(){
    mode = "result";
    draft = null;
    if(!saved){ renderForm(); return; }
    var list = picks();
    noHero();
    if(!list.length){
      app(
        '<p class="as-count">Answered ' + day(saved.at) + '</p>' +
        '<h1 class="as-h" id="as-h">Nothing marked</h1>' +
        '<p class="as-why">No statement happens to you more than rarely. The test measures what you cannot see.</p>' +
        '<div class="as-acts"><a class="btn-go as-go" href="?test=1" data-test-open>Test it</a></div>' +
        '<p class="gs-more"><button type="button" class="as-again" data-gact="again">Answer again</button></p>'
      );
      return;
    }
    var first = list[0].pack;
    app(
      '<p class="as-count">Answered ' + day(saved.at) + '</p>' +
      '<h1 class="as-h" id="as-h">A guess: ' + packName(first) + '</h1>' +
      '<ol class="gs-picks" aria-label="Programs, most likely first">' + list.map(function(p){
        return '<li class="gs-pick"><a class="gs-pick-name" href="?pack=' + p.pack + '" data-pack="' + p.pack + '">' +
          packName(p.pack) + '</a><span class="gs-pick-why">' + whyText(p) + '</span></li>';
      }).join("") + '</ol>' +
      '<div class="as-acts"><a class="btn-go as-go" href="?pack=' + first + '" data-pack="' + first + '">Open ' + packName(first) + '</a></div>' +
      '<p class="as-note gs-note">Your own answers, nothing measured. The test measures, and its result goes first on the front page.</p>' +
      '<p class="gs-more"><a class="as-link" href="?test=1" data-test-open>Test it</a>' +
        '<button type="button" class="as-again" data-gact="again">Answer again</button></p>'
    );
  }

  /* ----- Clicks ----- */
  function press(t){
    Array.prototype.forEach.call(t.parentNode.querySelectorAll("button"), function(b){
      b.setAttribute("aria-pressed", b === t ? "true" : "false");
    });
  }
  function onClick(e){
    if(!active) return;
    var t = e.target.closest ? e.target.closest("[data-gact], [data-gset], [data-gans]") : null;
    if(!t) return;
    var set = t.getAttribute("data-gset"), ans = t.getAttribute("data-gans"), act = t.getAttribute("data-gact");
    if(set && draft){
      if(set === "fresh" || set === "trained") draft.fresh = set === "fresh";
      else {
        /* The list changes with this answer; what was said is kept. */
        draft.matches = set === "matches";
        var list = document.getElementById("gsList");
        if(list) list.innerHTML = listHtml();
      }
      press(t);
    }
    else if(ans && draft){
      var cut = ans.lastIndexOf(":"), n = parseInt(ans.slice(cut + 1), 10);
      if(n > 0) draft.answers[ans.slice(0, cut)] = n; else delete draft.answers[ans.slice(0, cut)];
      press(t);
    }
    else if(act === "done" && draft){
      /* Only what was on screen counts. */
      var kept = {};
      G.statements(T.packs, draft.matches).forEach(function(s){
        if(draft.answers[s.pack]) kept[s.pack] = draft.answers[s.pack];
      });
      saved = G.clean({ at: Date.now(), fresh: draft.fresh, matches: draft.matches, answers: kept });
      persist();
      renderResult();
      focusOn("#as-h");
      turn();
    }
    else if(act === "again"){ renderForm(); focusOn("#as-h"); turn(); }
  }

  /* ----- For switcher.js ----- */
  function show(){
    if(T.timer && T.timer.leave) T.timer.leave();
    active = true;
    T.activeId = null;
    chrome();
    if(saved) renderResult(); else renderForm();
  }
  function leave(){
    if(!active) return;
    active = false;
    draft = null;
    document.body.classList.remove("is-test");
  }
  /* Another device's answers arrived: read again, repaint an answer on screen. */
  function reload(){
    load();
    if(active && mode === "result") renderResult();
  }

  load();
  document.addEventListener("click", onClick);

  T.guess = {
    show: show, leave: leave, reload: reload,
    isActive: function(){ return active; },
    latest: function(){ return saved; },
    heroHtml: heroHtml, linkHtml: linkHtml,
    onChange: null
  };
})();
