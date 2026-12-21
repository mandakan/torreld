/* TV: a remote's arrows move the focus, and a running timer fills the screen.
 *
 * On when the browser says it is a TV, or after a visit with ?tv=1 (kept in
 * storage; ?tv=0 turns it off, also on a TV). Off everywhere else: on a
 * desktop the arrow keys scroll, as they always have.
 *
 *   - Arrows move the focus to the nearest control in that direction. With
 *     none there, Up and Down scroll the page so the text can be read.
 *   - The top bar and the timer dock are zones of their own: arming a drill
 *     puts the focus on Start, Up leaves the dock for the drill, Down from
 *     the end of the page enters it, Up from the top of the page enters the
 *     bar.
 *   - OK is Enter and needs nothing: every control is a real button or link.
 *   - Back (the remote's key, or Escape) stops a running timer, else closes
 *     an open dialog, else goes back in history.
 *   - While the timer runs, the readout, the status and the drill's name are
 *     shown across the whole screen, to be read from the other side of the
 *     room. OK or Back stops it.
 */
(function(){
  var T = window.TORRELD;
  var KEY = "torreld.tv";
  var TV_UA = /\b(TV|SmartTV|SMART-TV|Tizen|Web0S|WebOS|NetCast|BRAVIA|AFT[A-Z]+|CrKey|GoogleTV|HbbTV|Viera|AppleTV)\b/i;
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
  var BACK_KEYS = { 10009: true, 461: true };   /* Tizen, webOS */

  var on = false, big, bigName, bigRead, bigStatus;

  function decide(){
    var s = T.storage && T.storage(), flag = null;
    try { flag = new URLSearchParams(window.location.search).get("tv"); } catch(e){}
    if(flag === "1" || flag === "0"){
      try { if(s) s.setItem(KEY, flag); } catch(e){}
      return flag === "1";
    }
    var saved = null;
    try { saved = s ? s.getItem(KEY) : null; } catch(e){}
    if(saved === "1" || saved === "0") return saved === "1";
    return TV_UA.test(navigator.userAgent || "");
  }

  function visible(el){
    if(el.closest("[inert]") || el.closest("[hidden]")) return false;
    /* A closed row keeps its links laid out in some engines. */
    var shut = el.closest("details:not([open])");
    if(shut && !(el.tagName === "SUMMARY" && el.parentNode === shut)) return false;
    if(el.checkVisibility && !el.checkVisibility()) return false;
    var r = el.getBoundingClientRect();
    if(r.width < 1 || r.height < 1) return false;
    var cs = window.getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none";
  }
  function scope(){
    return document.querySelector("dialog[open]") || document;
  }
  function candidates(){
    return Array.prototype.filter.call(scope().querySelectorAll(FOCUSABLE), visible);
  }

  /* Distance from `from` to `to` going `dir`, or -1 when `to` is not that
     way. A control in line with the current one beats a nearer one off to
     the side. */
  function distance(from, to, dir){
    var fx = from.left + from.width / 2, fy = from.top + from.height / 2;
    var tx = to.left + to.width / 2, ty = to.top + to.height / 2;
    var along, across, inLine;
    if(dir === "up" || dir === "down"){
      along = dir === "down" ? ty - fy : fy - ty;
      if((dir === "down" ? to.top - from.bottom : from.top - to.bottom) < -4 || along <= 0) return -1;
      inLine = to.left < from.right && to.right > from.left;
      across = Math.abs(tx - fx);
    } else {
      along = dir === "right" ? tx - fx : fx - tx;
      if((dir === "right" ? to.left - from.right : from.left - to.right) < -4 || along <= 0) return -1;
      inLine = to.top < from.bottom && to.bottom > from.top;
      across = Math.abs(ty - fy);
    }
    return along + (inLine ? 0 : across * 3);
  }

  function viewH(){ return window.innerHeight; }

  function reveal(el){
    var r = el.getBoundingClientRect();
    var top = pageTop() + 8, bottom = pageBottom() - 12;
    if(document.querySelector("dialog[open]")){ top = 0; bottom = viewH(); }
    if(r.top < top || r.bottom > bottom){
      /* Centre it in what the bar and the dock leave of the screen. */
      window.scrollBy({ top: (r.top + r.bottom) / 2 - (top + bottom) / 2, behavior: "instant" });
    }
  }

  /* The top bar and the timer dock are fixed over the page, so the three are
     separate zones and arrows stay inside one. Up from the top of the page
     enters the bar, Down from its end enters the dock, and leaving either
     returns to where the page was left. */
  var lastPage = null;
  function dock(){ return document.getElementById("console"); }
  function bar(){ return document.querySelector(".topbar"); }
  function zoneOf(el){
    var d = dock(), t = bar();
    if(d && d.contains(el)) return "dock";
    if(t && t.contains(el)) return "top";
    return "page";
  }
  function pageTop(){
    var r = bar() ? bar().getBoundingClientRect() : null;
    return r && r.height > 0 && r.top < 4 ? r.bottom : 0;
  }
  function pageBottom(){
    var r = dock() ? dock().getBoundingClientRect() : null;
    return r && r.height > 0 ? r.top : viewH();
  }
  function atEnd(){
    return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  }
  function focusOn(el){
    el.focus({ preventScroll: true });
    if(document.activeElement !== el) return false;
    if(zoneOf(el) === "page"){ lastPage = el; reveal(el); }
    return true;
  }
  function nearest(from, list, dir, skip){
    var best = null, bestD = Infinity;
    list.forEach(function(el){
      if(el === skip) return;
      var d = distance(from, el.getBoundingClientRect(), dir);
      if(d >= 0 && d < bestD){ bestD = d; best = el; }
    });
    return best;
  }
  /* A line across the viewport to start from when nothing on screen has the focus. */
  function edge(y){
    return { left: 0, right: window.innerWidth, width: window.innerWidth, top: y, bottom: y, height: 0 };
  }
  function onScreen(r){ return r.bottom > pageTop() && r.top < pageBottom(); }
  /* Back into the page: where it was left if that is still on screen, else
     the control nearest the edge we come in from. */
  function intoPage(all, dir){
    var page = all.filter(function(el){ return zoneOf(el) === "page"; });
    if(lastPage && document.contains(lastPage) && visible(lastPage) && onScreen(lastPage.getBoundingClientRect())) return focusOn(lastPage);
    var best = nearest(edge(dir === "down" ? pageTop() : pageBottom()), page, dir, null);
    if(best && onScreen(best.getBoundingClientRect())) return focusOn(best);
    if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
    return false;                                         /* nothing on screen: scroll */
  }

  function move(dir){
    var all = candidates();
    var cur = document.activeElement;
    var has = !!(cur && cur !== document.body && visible(cur) && scope().contains(cur));

    if(scope() !== document){                              /* a dialog: no zones */
      var inDlg = nearest(has ? cur.getBoundingClientRect() : edge(0), all, has ? dir : "down", has ? cur : null);
      return inDlg ? focusOn(inDlg) : true;
    }

    var zone = has ? zoneOf(cur) : "page";
    var list = all.filter(function(el){ return zoneOf(el) === zone; });

    if(zone !== "page"){
      var inZone = nearest(cur.getBoundingClientRect(), list, dir, cur);
      if(inZone) return focusOn(inZone);
      if(zone === "dock" && dir === "up") return intoPage(all, "up");
      if(zone === "top" && dir === "down") return intoPage(all, "down");
      return true;                                         /* the zone's edge: stay */
    }

    /* The page. A focused control scrolled off screen counts as the edge. */
    var from, vertical = dir === "up" || dir === "down";
    if(has && onScreen(cur.getBoundingClientRect())) from = cur.getBoundingClientRect();
    else {
      if(!vertical) dir = "down", vertical = true;
      from = edge(dir === "down" ? pageTop() : pageBottom());
      cur = null;
    }
    var best = nearest(from, list, dir, cur);
    /* Far off screen: read on a step first, do not leap past the text. */
    if(best && vertical){
      var br = best.getBoundingClientRect(), h = viewH();
      if(br.top > h * 1.3 || br.bottom < -h * 0.3) best = null;
    }
    if(best) return focusOn(best);
    if(dir === "down" && atEnd()){
      var go = document.getElementById("go");
      var inD = all.filter(function(el){ return zoneOf(el) === "dock"; });
      if(go && inD.indexOf(go) > -1) return focusOn(go);
      if(inD.length) return focusOn(inD[0]);
    }
    if(dir === "up" && window.scrollY <= 0){
      var inT = all.filter(function(el){ return zoneOf(el) === "top"; });
      if(inT.length) return focusOn(inT[0]);
    }
    return false;
  }

  function running(){
    var go = document.getElementById("go");
    return !!(go && go.classList.contains("stop"));
  }
  function stop(){
    var go = document.getElementById("go");
    if(go && running()) go.click();
  }

  var DIRS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", 38: "up", 40: "down", 37: "left", 39: "right" };

  function onKey(e){
    if(e.altKey || e.ctrlKey || e.metaKey) return;
    var isBack = BACK_KEYS[e.keyCode] || e.key === "GoBack" || e.key === "BrowserBack" || e.key === "Escape";
    if(isBack){
      if(running()){ e.preventDefault(); stop(); return; }
      if(e.key === "Escape") return;               /* dialogs and the sheet handle it */
      var dlg = document.querySelector("dialog[open]");
      e.preventDefault();
      if(dlg) dlg.close(); else window.history.back();
      return;
    }
    if(running()){
      if(e.key === "Enter" || e.keyCode === 13){
        if(document.activeElement && document.activeElement.id === "go") return;   /* its own click */
        e.preventDefault(); stop();
      }
      return;
    }
    var dir = DIRS[e.key] || DIRS[e.keyCode];
    if(!dir) return;
    /* In a number field too: a remote moves between fields, it does not
       spin a value or walk a caret. */
    if(move(dir)){ e.preventDefault(); return; }
    if(e.target && e.target.tagName === "INPUT") e.preventDefault();
    if(dir === "up" || dir === "down"){
      e.preventDefault();
      window.scrollBy({ top: (dir === "down" ? 1 : -1) * window.innerHeight * 0.4, behavior: "instant" });
    }
  }

  /* The big timer mirrors the real one; it has no state of its own. */
  function mirror(){
    var show = running();
    big.hidden = !show;
    document.body.classList.toggle("tv-running", show);
    if(!show) return;
    var r = document.getElementById("readout"), s = document.getElementById("status");
    var n = document.getElementById("armedLabel");
    bigRead.textContent = r ? r.textContent : "";
    bigRead.className = "tv-read" + (r ? r.className.replace(/^readout/, "") : "");
    bigStatus.textContent = s ? s.textContent.replace(/\s+/g, " ").trim() : "";
    bigStatus.className = "tv-status" + (s && s.classList.contains("live") ? " live" : "");
    bigName.textContent = n ? n.textContent : "";
  }

  /* A TV is read from three metres. Scale the page as if the screen were
     1280 px wide: 1.5 on a 1080p set. The big timer undoes it and sizes
     itself from the screen. */
  function size(){
    var z = Math.round(Math.max(1, Math.min(2.5, window.innerWidth / 1280)) * 100) / 100;
    document.documentElement.style.zoom = String(z);
    document.documentElement.style.setProperty("--tv-zoom", String(z));
  }

  function init(){
    on = decide();
    if(!on) return;
    document.documentElement.classList.add("tv");
    size();
    window.addEventListener("resize", size);

    big = document.createElement("div");
    big.className = "tv-big";
    big.hidden = true;
    big.setAttribute("aria-hidden", "true");      /* the timer's live region speaks */
    big.innerHTML = '<div class="tv-name"></div><div class="tv-read"></div>' +
      '<div class="tv-status"></div><div class="tv-hint">OK or Back stops</div>';
    document.body.appendChild(big);
    bigName = big.querySelector(".tv-name");
    bigRead = big.querySelector(".tv-read");
    bigStatus = big.querySelector(".tv-status");

    var watch = new MutationObserver(mirror);
    ["go", "readout", "status"].forEach(function(id){
      var el = document.getElementById(id);
      if(el) watch.observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
    });

    document.addEventListener("keydown", onKey, true);

    /* Arming a drill is followed by Start: put the focus there. */
    document.addEventListener("click", function(e){
      var t = e.target && e.target.closest ? e.target.closest(".arm button, .day-run") : null;
      if(!t) return;
      lastPage = t;
      window.setTimeout(function(){
        var go = document.getElementById("go");
        if(go && visible(go)) go.focus({ preventScroll: true });
      }, 0);
    });
  }

  T.tv = { init: init, isOn: function(){ return on; } };
})();
