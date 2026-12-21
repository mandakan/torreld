/* Pack switcher - boot, view routing, history and lightweight persistence.
 *
 * Views:
 *   - Landing picker (no active pack): the home view. See renderer.renderLanding.
 *   - Pack view (?pack=<id> active).
 *
 * Boot decision:
 *   1. ?pack=<valid id> in the URL  -> that pack (deep links, share stubs).
 *   2. bare URL + a remembered pack -> the landing entry, with the pack pushed
 *                                      on top of it, so Back reaches the list.
 *   3. otherwise                    -> landing picker.
 *
 * History (each entry's state: {v:"landing"|"pack", pack, fromLanding, sheet, y}):
 *   - Opening a pack from the landing or a "Next:" link pushes an entry.
 *   - The brand link is Up: back to the landing entry below when there is
 *     one, otherwise a new landing entry. It never replaces.
 *   - Section tabs scroll and replace the hash: they add no entries. Other
 *     in-page anchors keep the browser default (Back returns to the place).
 *   - On a phone the open timer sheet is an entry of its own (timer.js).
 *   - popstate renders the view the URL names, restoring that entry's scroll,
 *     and lets the timer open or close the sheet to match.
 * Every history call is guarded; without history the page still works, it
 * only loses Back between views.
 *
 * Persistence with no server and no storage guarantee:
 *   - Active pack rides the URL via ?pack=<id>.
 *   - The last-entered pack is mirrored to feature-detected localStorage
 *     (torreld.lastPack.v1) through the shared T.storage() probe, so a bare
 *     cold visit can resume it. When storage is blocked (sandbox preview) the
 *     mirror is skipped and every bare visit shows the landing.
 */
(function(){
  var T = window.TORRELD;

  var LAST_KEY = "torreld.lastPack.v1";

  function isPack(id){
    return !!id && T.packs.some(function(x){ return x.id === id; });
  }

  function urlPack(){
    try {
      var u = new URL(window.location.href);
      var p = u.searchParams.get("pack");
      return isPack(p) ? p : null;
    } catch(e){ return null; }
  }

  function readLast(){
    var s = T.storage && T.storage();
    if(!s) return null;
    try { return s.getItem(LAST_KEY); } catch(e){ return null; }
  }

  function writeLast(id){
    var s = T.storage && T.storage();
    if(!s) return;
    try { s.setItem(LAST_KEY, id); } catch(e){}
  }

  /* The URL for a view: ?pack=<id> or none, other params kept, no hash. */
  function viewUrl(id){
    try {
      var u = new URL(window.location.href);
      if(id) u.searchParams.set("pack", id);
      else u.searchParams.delete("pack");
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

  /* The arriving view moves in: "in" for deeper, "back" for up or Back. */
  function enter(dir){
    ["hero", "app"].forEach(function(id){
      var el = document.getElementById(id);
      if(!el) return;
      el.removeAttribute("data-enter");
      void el.offsetWidth;
      el.setAttribute("data-enter", dir);
    });
  }

  function showPack(id){
    writeLast(id);
    T.render(id);
  }

  /* A view change from a control: push a new entry. */
  function openPack(id){
    if(!isPack(id)) return;
    var fromLanding = !T.activeId;
    if(T.timer.leave) T.timer.leave();
    saveY();
    var url = viewUrl(id);
    if(!url || !hPush(viewState(id, fromLanding), url)) hReplace(viewState(id, false), url);
    showPack(id);
    jumpTo(0);
    enter("in");
  }

  /* Up: back to the landing entry under this pack, or a new landing entry. */
  function goHome(){
    if(hState().v === "pack" && hState().fromLanding && !hState().sheet){
      try { history.back(); return; } catch(e){}
    }
    if(T.timer.leave) T.timer.leave();
    saveY();
    var url = viewUrl(null);
    if(!url || !hPush(viewState(null), url)) hReplace(viewState(null), url);
    T.renderLanding();
    jumpTo(0);
    enter("back");
  }

  function onPop(e){
    var st = (e && e.state) || {};
    var id = urlPack();
    if((id || null) !== (T.activeId || null)){
      if(T.timer.leave) T.timer.leave();
      if(id) showPack(id); else T.renderLanding();
      jumpTo(st.y || 0);
      enter(id ? "in" : "back");
    }
    if(T.timer.onPop) T.timer.onPop(st);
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
      var tab = ev.target.closest && ev.target.closest("#topnav a");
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
    });
  }

  function boot(){
    if(!T.packs.length){
      document.getElementById("app").innerHTML =
        '<section><p class="intro">No exercise packs registered.</p></section>';
      return;
    }
    bindTopbar();
    bindLanding();
    window.addEventListener("popstate", onPop);

    var st = hState();
    var id = urlPack();
    if(id){
      /* Shared link or reload: keep a state this entry already has. */
      var keep = (st.v === "pack" && st.pack === id) ? copy(st) : viewState(id, false);
      keep.sheet = false;
      hReplace(keep);
      showPack(id);
    } else {
      var last = readLast();
      hReplace(viewState(null), viewUrl(null) || undefined);
      if(isPack(last) && !(st.v === "landing")){
        T.renderLanding();
        var url = viewUrl(last);
        if(url && hPush(viewState(last, true), url)) showPack(last);
        else { hReplace(viewState(last, false), url); showPack(last); }
      } else {
        T.renderLanding();
      }
    }

    T.timer.init();
  }

  T.openPack = openPack;
  T.goHome = goHome;
  /* A link code is read before boot: boot rewrites this entry's address. */
  T.boot = function(){
    var code = T.sync ? T.sync.takeCode() : null;
    boot();
    if(T.sync) T.sync.init(code);
    if(T.tv) T.tv.init();
  };
})();
