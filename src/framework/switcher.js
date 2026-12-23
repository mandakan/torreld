/* Pack switcher - boot, view routing, history and lightweight persistence.
 *
 * Views:
 *   - Landing picker (no active pack): the home view. See renderer.renderLanding.
 *   - Pack view (?pack=<id> active).
 *   - The test (?test=1), drawn by assess.js. Leaving it drops a test under way.
 *   - Stage math (?calc=1), drawn by stage.js, and its deep dive
 *     (?numbers=1), drawn by calc.js.
 *   - Plan a stage (?plan=1), drawn by plan.js.
 *   - The guess (?guess=1), drawn by guess.js. Leaving the questions stores nothing.
 *
 * On the site a pack's address is /p/<id>/ (share.js); ?pack=<id> still opens
 * it, and the address is rewritten. Elsewhere the file knows only ?pack=<id>.
 *
 * Boot decision:
 *   1. A valid pack in the URL      -> that pack (deep links, shared links).
 *   2. bare URL + a remembered pack -> the landing entry, with the pack pushed
 *                                      on top of it, so Back reaches the list.
 *   3. otherwise                    -> landing picker.
 *
 * History (each entry's state: {v:"landing"|"pack"|"test"|"guess", pack, fromLanding, sheet, y}):
 *   - Opening a pack from the landing or a "Next:" link pushes an entry.
 *   - The brand link is Up: back to the landing entry below when there is
 *     one, otherwise a new landing entry. It never replaces.
 *   - Section tabs scroll and replace the hash: they add no entries. Other
 *     in-page anchors keep the browser default (Back returns to the place).
 *   - On a phone the open timer sheet is an entry of its own (timer.js).
 *   - popstate renders the view the URL names, restoring that entry's scroll,
 *     and lets the timer open or close the sheet to match. Scroll restoring
 *     is manual: a step that only closes the sheet does not move the page,
 *     and Back from a link inside the page returns to where it was followed.
 *     A reload returns to where the page was (saved as the reader scrolls).
 * Every history call is guarded; without history the page still works, it
 * only loses Back between views.
 *
 * Persistence with no server and no storage guarantee:
 *   - Active pack rides the URL via ?pack=<id>.
 *   - With no pack active the top level shows one of three tabs: Train (the
 *     bare address), Programs (?tab=programs) and Match (?tab=match). From
 *     Train a tab is a new entry, so Back returns to Train; between the other
 *     two the entry is replaced, so Back never walks through tabs.
 */
(function(){
  var T = window.TORRELD;


  function isPack(id){
    return !!id && T.packs.some(function(x){ return x.id === id; });
  }

  function urlPack(){
    try {
      var u = new URL(window.location.href);
      var p = u.searchParams.get("pack");
      if(isPack(p)) return p;
      var m = T.share.served && /^\/p\/([a-z0-9-]+)\/?$/.exec(u.pathname);
      return m && isPack(m[1]) ? m[1] : null;
    } catch(e){ return null; }
  }

  /* The top-level tab the address names: "train" unless ?tab= says otherwise. */
  function urlTab(){
    try {
      var t = new URL(window.location.href).searchParams.get("tab");
      return t === "programs" || t === "match" ? t : "train";
    } catch(e){ return "train"; }
  }

  function urlTest(){
    try { return !!T.assess && new URL(window.location.href).searchParams.get("test") === "1"; }
    catch(e){ return false; }
  }
  function urlGuess(){
    try { return !!T.guess && !urlTest() && new URL(window.location.href).searchParams.get("guess") === "1"; }
    catch(e){ return false; }
  }
  function urlCalc(){
    try { return !!T.stage && !urlTest() && !urlGuess() && new URL(window.location.href).searchParams.get("calc") === "1"; }
    catch(e){ return false; }
  }
  function urlNumbers(){
    try { return !!T.calc && !urlTest() && !urlGuess() && !urlCalc() && new URL(window.location.href).searchParams.get("numbers") === "1"; }
    catch(e){ return false; }
  }
  function urlPlan(){
    try { return !!T.plan && !urlTest() && !urlGuess() && !urlCalc() && !urlNumbers() && new URL(window.location.href).searchParams.get("plan") === "1"; }
    catch(e){ return false; }
  }
  /* What is on screen, and what the address names: "@test", "@guess",
     "@calc", "@numbers", "@plan", a pack id or null. */
  var TEST = "@test", GUESS = "@guess", CALC = "@calc", NUMBERS = "@numbers", PLAN = "@plan";
  var VIEWS = {};
  VIEWS[TEST] = { v: "test", param: "test", mod: function(){ return T.assess; } };
  VIEWS[GUESS] = { v: "guess", param: "guess", mod: function(){ return T.guess; } };
  VIEWS[CALC] = { v: "calc", param: "calc", mod: function(){ return T.stage; } };
  VIEWS[NUMBERS] = { v: "numbers", param: "numbers", mod: function(){ return T.calc; } };
  VIEWS[PLAN] = { v: "plan", param: "plan", mod: function(){ return T.plan; } };
  function shown(){
    if(T.assess && T.assess.isActive()) return TEST;
    if(T.guess && T.guess.isActive()) return GUESS;
    if(T.stage && T.stage.isActive()) return CALC;
    if(T.calc && T.calc.isActive()) return NUMBERS;
    if(T.plan && T.plan.isActive()) return PLAN;
    return T.activeId || null;
  }
  function named(){ return urlTest() ? TEST : urlGuess() ? GUESS : urlCalc() ? CALC : urlNumbers() ? NUMBERS : urlPlan() ? PLAN : urlPack(); }

  /* The URL for a view: /p/<id>/ on the site and ?pack=<id> elsewhere, ?test=1, ?guess=1, ?calc=1,
     ?numbers=1, ?plan=1 or none, other params kept, no hash. With no view,
     `tab` names the top-level tab (?tab=programs, ?tab=match, none for Train). */
  function viewUrl(id, tab){
    try {
      var u = new URL(window.location.href);
      u.searchParams.delete("test");
      u.searchParams.delete("guess");
      u.searchParams.delete("calc");
      u.searchParams.delete("numbers");
      u.searchParams.delete("plan");
      u.searchParams.delete("tab");
      if(!id && (tab === "programs" || tab === "match")) u.searchParams.set("tab", tab);
      if(VIEWS[id]){ u.searchParams.delete("pack"); u.searchParams.set(VIEWS[id].param, "1"); }
      else if(id && !T.share.served) u.searchParams.set("pack", id);
      else u.searchParams.delete("pack");
      if(T.share.served) u.pathname = id && !VIEWS[id] ? "/p/" + id + "/" : "/";
      u.hash = "";
      return u.toString();
    } catch(e){ return null; }
  }

  function hState(){
    try { return history.state || {}; } catch(e){ return {}; }
  }
  function hReplace(st, url){
    try { history.replaceState(st, "", url || window.location.href); return true; } catch(e){ return false; }
  }
  function hPush(st, url){
    try { history.pushState(st, "", url); return true; } catch(e){ return false; }
  }
  function copy(st){
    var o = {}, k;
    for(k in st){ if(Object.prototype.hasOwnProperty.call(st, k)) o[k] = st[k]; }
    return o;
  }
  function viewState(id, fromLanding){
    if(VIEWS[id]){
      return { v: VIEWS[id].v, pack: null, fromLanding: !!fromLanding, sheet: false, y: 0 };
    }
    return { v: id ? "pack" : "landing", pack: id || null, fromLanding: !!fromLanding, sheet: false, y: 0 };
  }
  /* Keep this entry's scroll so Back can put the reader where they were. */
  function saveY(){
    var st = copy(hState());
    st.y = Math.round(window.scrollY || window.pageYOffset || 0);
    hReplace(st);
  }

  /* Jump without the page's smooth scrolling. */
  function jumpTo(y){
    var html = document.documentElement, was = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    try { window.scrollTo({ top: y || 0, left: 0, behavior: "instant" }); }
    catch(e){ window.scrollTo(0, y || 0); }
    html.style.scrollBehavior = was;
  }

  /* The arriving view moves into place: "in" for deeper, "back" for up or
     Back. It never fades: the page under it is dark, so a fade is a blink. A
     tab beside a tab ("") does not move. */
  function enter(dir){
    ["hero", "app"].forEach(function(id){
      var el = document.getElementById(id);
      if(!el) return;
      el.removeAttribute("data-enter");
      if(!dir) return;
      void el.offsetWidth;
      el.setAttribute("data-enter", dir);
      if(el._enterBound) return;
      el._enterBound = true;
      el.addEventListener("animationend", function(e){
        if(e.target === el) el.removeAttribute("data-enter");
      });
    });
  }

  /* The test, the guess and the lessons share the page with nothing else. */
  function leaveViews(){
    if(T.assess) T.assess.leave();
    if(T.guess) T.guess.leave();
    if(T.stage) T.stage.leave();
    if(T.calc) T.calc.leave();
    if(T.plan) T.plan.leave();
  }
  function showPack(id){
    leaveViews();
    T.render(id);
  }
  function showLanding(){
    leaveViews();
    T.renderLanding(urlTab());
  }
  function showView(key){
    leaveViews();
    VIEWS[key].mod().show();
  }
  function show(key){
    if(VIEWS[key]) showView(key);
    else if(key) showPack(key);
    else showLanding();
  }

  /* A view change from a control: push a new entry. */
  function openPack(id){
    if(!isPack(id)) return;
    var fromLanding = !shown();
    if(T.timer.leave) T.timer.leave();
    saveY();
    var url = viewUrl(id);
    if(!url || !hPush(viewState(id, fromLanding), url)) hReplace(viewState(id, false), url);
    showPack(id);
    jumpTo(0);
    enter("in");
  }

  /* The test or the guess, from the landing, a pack or each other: push a
     new entry. */
  function openView(key){
    if(!VIEWS[key].mod()) return;
    var fromLanding = !shown();
    if(T.timer.leave) T.timer.leave();
    saveY();
    var url = viewUrl(key);
    if(!url || !hPush(viewState(key, fromLanding), url)) hReplace(viewState(key, false), url);
    showView(key);
    jumpTo(0);
    enter("in");
  }
  function openTest(){ openView(TEST); }
  function openGuess(){ openView(GUESS); }
  function openCalc(){ openView(CALC); }

  /* Up: back to the landing entry under this view, or a new landing entry. */
  function goHome(){
    if(hState().v && hState().v !== "landing" && hState().fromLanding && !hState().sheet){
      try { history.back(); return; } catch(e){}
    }
    if(T.timer.leave) T.timer.leave();
    saveY();
    var url = viewUrl(null);
    if(!url || !hPush(viewState(null), url)) hReplace(viewState(null), url);
    showLanding();
    jumpTo(0);
    enter("back");
  }

  /* A top-level tab, from the bar or the top bar. From Train it is a new
     entry; back to Train returns to that entry; between Programs and Match
     the entry is replaced. The tab on screen scrolls to its top. */
  function goTop(tab){
    if(shown()) return;
    if(tab !== "programs" && tab !== "match") tab = "train";
    if(tab === T.tab){ jumpTo(0); return; }
    var st = hState();
    if(tab === "train" && st.fromTrain){
      try { history.back(); return; } catch(e){}
    }
    var next = viewState(null);
    next.tab = tab;
    var url = viewUrl(null, tab);
    if(T.tab === "train"){
      saveY();
      next.fromTrain = true;
      if(!url || !hPush(next, url)){ next.fromTrain = false; hReplace(next, url); }
    } else {
      next.fromTrain = tab !== "train" && !!st.fromTrain;
      hReplace(next, url);
    }
    T.renderLanding(tab);
    jumpTo(0);
    enter("");
  }

  function onPop(e){
    var st = (e && e.state) || {};
    var key = named();
    if(key !== shown()){
      if(T.timer.leave) T.timer.leave();
      show(key);
      jumpTo(st.y || 0);
      enter(key ? "in" : "back");
      if(T.timer.onPop) T.timer.onPop(st);
      lastHash = window.location.hash || "";
      return;
    }
    if(!key && urlTab() !== T.tab){
      T.renderLanding(urlTab());
      jumpTo(st.y || 0);
      enter("");
      return;
    }
    /* The same view. A step that opens or closes the sheet keeps the address
       and leaves the page where it is. A step between places in the page
       changes the hash: put the reader back where they left from, or at the
       place the address now names. */
    if(T.timer.onPop) T.timer.onPop(st);
    var hash = window.location.hash || "";
    if(hash === lastHash) return;
    lastHash = hash;
    if(typeof st.y === "number" && !hash) jumpTo(st.y);
    else toHash();
  }

  /* The hash of the entry on screen, to tell a step inside the page from one
     that only opens or closes the timer sheet. */
  var lastHash = "";
  function toHash(){
    var id = (window.location.hash || "").slice(1), el = null;
    try { el = id ? document.getElementById(decodeURIComponent(id)) : null; } catch(e){}
    if(!el) return;
    var html = document.documentElement, was = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    el.scrollIntoView({ block: "start" });
    html.style.scrollBehavior = was;
  }

  /* Section tabs: scroll to the section and replace the hash. Keyboard
     activation moves focus there too, as a followed link would. */
  function goTab(a, ev){
    var id = (a.getAttribute("href") || "").slice(1);
    var el = id && document.getElementById(id);
    if(!el) return;
    ev.preventDefault();
    el.scrollIntoView({ block: "start" });
    try {
      var u = new URL(window.location.href);
      u.hash = id;
      hReplace(hState(), u.toString());
      /* Known from here on, or the step that closes the timer sheet reads as
         a step to this section and moves the page. */
      lastHash = "#" + id;
    } catch(er){}
    if(ev.detail === 0){
      if(!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      try { el.focus({ preventScroll: true }); } catch(er){ el.focus(); }
    }
  }

  function bindTopbar(){
    var bar = document.querySelector(".topbar");
    if(!bar || bar._navBound) return;
    bar._navBound = true;
    bar.addEventListener("click", function(ev){
      if(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var home = ev.target.closest && ev.target.closest(".brand-home");
      if(home){ ev.preventDefault(); goHome(); return; }
      var tab = ev.target.closest && ev.target.closest("#topnav a:not([data-tab])");
      if(tab) goTab(tab, ev);
    });
  }

  /* Pack links in the page (landing cards, the "Next:" link after a pack's
     last session) are <a href="?pack=id">; intercept for in-page nav while
     leaving open-in-new-tab (modified clicks) to the browser. */
  function bindLanding(){
    var app = document.getElementById("app");
    if(!app || app._pickBound) return;
    app._pickBound = true;
    app.addEventListener("click", function(ev){
      var a = ev.target.closest && ev.target.closest('a[href^="?pack="]');
      if(!a) return;
      if(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var id = a.getAttribute("data-pack") || a.getAttribute("href").slice(6);
      if(!isPack(id)) return;
      ev.preventDefault();
      openPack(id);
      /* A link to one drill: on to its card, with the address naming it. */
      var at = a.getAttribute("data-at");
      if(at && document.getElementById(at)){
        hReplace(hState(), (viewUrl(id) || "") + "#" + at);
        lastHash = "#" + at;
        /* Find the place with the page at rest, then let it move in. */
        enter("");
        arrived();
        toHash();
        enter("in");
        landed(document.getElementById(at));
      }
    });
    /* A link to a place in the page ("Source:", a drill in a session): note
       where the reader is, so Back returns there. The browser follows it. */
    app.addEventListener("click", function(ev){
      var a = ev.target.closest && ev.target.closest('a[href^="#"]');
      if(a) saveY();
    });
  }

  /* The links to the test and to the guess, wherever they are, and the pack
     link beside them in the hero, which bindLanding (on #app) does not see. */
  function bindHero(){
    var hero = document.getElementById("hero");
    if(!hero || hero._navBound) return;
    hero._navBound = true;
    document.addEventListener("click", function(ev){
      if(ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var top = ev.target.closest && ev.target.closest("a[data-tab]");
      if(top){ ev.preventDefault(); goTop(top.getAttribute("data-tab")); return; }
      var t = ev.target.closest && ev.target.closest("[data-test-open]");
      if(t && T.assess){ ev.preventDefault(); openTest(); return; }
      var g = ev.target.closest && ev.target.closest("[data-guess-open]");
      if(g && T.guess){ ev.preventDefault(); openGuess(); return; }
      var c = ev.target.closest && ev.target.closest("[data-calc-open]");
      if(c && T.stage){ ev.preventDefault(); openCalc(); return; }
      var n = ev.target.closest && ev.target.closest("[data-numbers-open]");
      if(n && T.calc){ ev.preventDefault(); openView(NUMBERS); return; }
      var l = ev.target.closest && ev.target.closest("[data-plan-open]");
      if(l && T.plan){ ev.preventDefault(); openView(PLAN); return; }
      var a = ev.target.closest && ev.target.closest('#hero a[data-pack]');
      if(a && isPack(a.getAttribute("data-pack"))){ ev.preventDefault(); openPack(a.getAttribute("data-pack")); }
    });
  }

  /* The card a link inside the app led to flashes, as :target does for a link
     from outside: a replaced address sets no :target. */
  function landed(card){
    card.classList.add("landed");
    card.addEventListener("animationend", function done(e){
      if(e.target !== card) return;
      card.classList.remove("landed");
      card.removeEventListener("animationend", done);
    });
  }

  /* A link to one drill lands past the safety steps: the card points to them. */
  function arrived(){
    var id = window.location.hash || "";
    if(id.indexOf("#drill-") !== 0 || !document.getElementById("safety-h")) return;
    var card = document.getElementById(id.slice(1)), p = document.createElement("p");
    if(!card) return;
    p.className = "card-safety";
    p.innerHTML = '<a href="#safety-h">Read the safety steps first</a>';
    card.insertBefore(p, card.firstChild);
  }

  function boot(){
    if(!T.packs.length){
      document.getElementById("app").innerHTML =
        '<section><p class="intro">No exercise packs registered.</p></section>';
      return;
    }
    bindTopbar();
    bindLanding();
    bindHero();
    window.addEventListener("popstate", onPop);
    /* Scroll on Back and Forward is this file's: the browser's own
       restoring moved the page when a step only closed the timer sheet. */
    try { history.scrollRestoration = "manual"; } catch(e){}
    lastHash = window.location.hash || "";
    window.addEventListener("hashchange", function(){ lastHash = window.location.hash || ""; });
    /* Each entry keeps its place as the reader scrolls, for a reload and for
       Back (a state written while the page unloads is not kept everywhere). */
    var yTimer = 0;
    window.addEventListener("scroll", function(){
      clearTimeout(yTimer);
      yTimer = setTimeout(saveY, 400);
    }, { passive: true });

    var st = hState();
    var id = urlPack();
    if(urlTest()){
      /* A reload in the test: the view again, with no test under way. */
      hReplace(st.v === "test" ? copy(st) : viewState(TEST, false), viewUrl(TEST) || undefined);
      T.renderLanding();                 /* the test is shown once the timer is wired, below */
    } else if(urlGuess()){
      hReplace(st.v === "guess" ? copy(st) : viewState(GUESS, false), viewUrl(GUESS) || undefined);
      T.renderLanding();
    } else if(urlCalc()){
      hReplace(st.v === "calc" ? copy(st) : viewState(CALC, false), viewUrl(CALC) || undefined);
      T.renderLanding();
    } else if(urlNumbers()){
      hReplace(st.v === "numbers" ? copy(st) : viewState(NUMBERS, false), viewUrl(NUMBERS) || undefined);
      T.renderLanding();
    } else if(urlPlan()){
      hReplace(st.v === "plan" ? copy(st) : viewState(PLAN, false), viewUrl(PLAN) || undefined);
      T.renderLanding();
    } else if(id){
      /* Shared link or reload: keep a state this entry already has. */
      var keep = (st.v === "pack" && st.pack === id) ? copy(st) : viewState(id, false);
      keep.sheet = false;
      var at = viewUrl(id);
      hReplace(keep, at ? at + (window.location.hash || "") : undefined);
      showPack(id);
      arrived();
    } else {
      /* The top level: the tab the address names. A reload keeps its entry. */
      var top = st.v === "landing" ? copy(st) : viewState(null);
      top.tab = urlTab();
      top.sheet = false;
      if(top.tab === "train") top.fromTrain = false;
      hReplace(top, viewUrl(null, top.tab) || undefined);
      T.renderLanding(top.tab);
    }

    T.timer.init();
    if(urlTest()) showView(TEST);
    else if(urlGuess()) showView(GUESS);
    else if(urlCalc()) showView(CALC);
    else if(urlNumbers()) showView(NUMBERS);
    else if(urlPlan()) showView(PLAN);
    /* A reload: back to where the page was, unless the address names a place. */
    if(typeof st.y === "number" && st.y > 0 && st.v === hState().v && !window.location.hash) jumpTo(st.y);
  }

  T.openPack = openPack;
  T.openTest = openTest;
  T.openGuess = openGuess;
  T.openCalc = openCalc;
  T.goHome = goHome;
  T.enterView = enter;
  /* A link code is read before boot: boot rewrites this entry's address. */
  T.boot = function(){
    try {
      var code = T.sync ? T.sync.takeCode() : null;
      boot();
      if(T.sync) T.sync.init(code);
      if(T.tv) T.tv.init();
    } finally {
      /* The view stands: show it. Its styles settle first, so nothing set up
         on the way starts a transition. */
      void document.body.offsetWidth;
      document.body.classList.remove("booting");
    }
  };
})();
