/* Timer engine - par + circuit modes + sheet UX.
 *
 * Public surface (attached to TORRELD on init):
 *   TORRELD.timer.init()              - wires DOM (called once at boot)
 *   TORRELD.timer.arm(spec)           - armed by a drill button click
 *   TORRELD.timer.rep(opts)           - one par rep for the test view (assess.js)
 *
 * State machine: idle -> waiting -> running -> (rest ->) ... -> done
 * All pending timeouts/rAF are tracked and cleared together in clearTimers().
 *
 * Mobile UX: the console is a compact bar by default. The grip (the sheet's
 * header), the compact bar's label area, the scrim, and the ESC key all
 * toggle the expanded sheet, and the grip and the bar can be dragged. Arming
 * a drill leaves the sheet closed, so the drill can be read; Start in the bar
 * opens it. On a phone each opening of the sheet is a
 * history entry, so the system Back closes it (see the history notes in
 * switcher.js).
 *
 * Audio: WebAudio. Two profiles toggled at runtime:
 *   - "match"   (default): piercing, sustained, IPSC-range-timer-style buzzer.
 *                          Saw + square fundamental layered with odd-harmonic
 *                          sines, soft-clipped, flat envelope. Loud - mimics
 *                          a CED7000/PACT at a match.
 *   - "quiet" : gentle triangle tones with exponential decay. The original
 *                          low-distraction profile for living-room practice.
 * The preference persists via the `?sound=quiet` URL param (default = match).
 * AudioContext is created/resumed on the first Start click - a browser gesture
 * requirement, not a bug. First beep of a session may lag slightly while
 * audio wakes.
 */
(function(){
  var T = window.TORRELD;

  /* ----- Audio ----- */
  var ac = null;
  var audioMode = "match";   /* "match" | "quiet" */
  var sndMatchBtn = null, sndQuietBtn = null;

  function audio(){
    if(!ac){
      var C = window.AudioContext || window.webkitAudioContext;
      if(C) ac = new C();
    }
    if(ac && ac.state === "suspended") ac.resume();
  }

  /* Quiet profile - single triangle tone, fast attack, exponential decay.
     Low-distraction; appropriate for shared spaces. */
  function quietTone(freq, durMs, gainPeak){
    if(!ac) return;
    var t = ac.currentTime,
        o = ac.createOscillator(),
        g = ac.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ac.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gainPeak || 0.5, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durMs/1000);
    o.start(t);
    o.stop(t + durMs/1000 + 0.03);
  }

  /* Match profile - piercing, sustained buzzer to mimic an IPSC range
     timer at a match. A sawtooth + square fundamental layered with odd-
     harmonic sines gives a square-wave-like timbre with strong energy in
     the 2-5 kHz band where the ear is most sensitive. A WaveShaper applies
     tanh soft-clipping to keep peaks from destroying the device DAC. The
     envelope holds flat for almost the full duration, then snaps off -
     that's what makes a range-timer beep feel like an alarm, not a tone. */
  function matchBeep(freq, durMs){
    if(!ac) return;
    var t = ac.currentTime,
        d = durMs / 1000,
        master = ac.createGain(),
        shaper = ac.createWaveShaper();

    /* tanh-shaped soft clip - rounds peaks instead of digital clipping. */
    var n = 1024, curve = new Float32Array(n);
    for(var i = 0; i < n; i++){
      var x = (i * 2 / n) - 1;
      curve[i] = Math.tanh(x * 2.4);
    }
    shaper.curve = curve;
    shaper.oversample = "2x";

    master.gain.setValueAtTime(0.0001, t);
    master.gain.linearRampToValueAtTime(0.9, t + 0.008);
    master.gain.setValueAtTime(0.9, t + Math.max(0, d - 0.02));
    master.gain.linearRampToValueAtTime(0.0001, t + d);

    master.connect(shaper);
    shaper.connect(ac.destination);

    /* Layered oscillators feed the master gain → shaper → out. */
    var voices = [
      { type: "sawtooth", freq: freq,       gain: 0.40 },
      { type: "square",   freq: freq,       gain: 0.25 },
      { type: "sine",     freq: freq * 3,   gain: 0.18 },
      { type: "sine",     freq: freq * 5,   gain: 0.10 }
    ];
    voices.forEach(function(v){
      var o = ac.createOscillator(),
          g = ac.createGain();
      o.type = v.type;
      o.frequency.value = v.freq;
      g.gain.value = v.gain;
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + d + 0.05);
    });
  }

  var startBeep = function(){
    if(audioMode === "match") matchBeep(2700, 400);
    else                       quietTone(880, 130, 0.55);
  };
  var parBeep = function(){
    if(audioMode === "match") matchBeep(1500, 260);
    else                       quietTone(1318, 200, 0.6);
  };

  function writeSoundUrl(){
    try {
      var u = new URL(window.location.href);
      if(audioMode === "match") u.searchParams.delete("sound");
      else                       u.searchParams.set("sound", audioMode);
      history.replaceState(history.state, "", u.toString());
    } catch(e) {}
  }
  function readSoundUrl(){
    try {
      var u = new URL(window.location.href);
      var v = u.searchParams.get("sound");
      if(v === "quiet" || v === "match") return v;
    } catch(e) {}
    return "match";
  }
  function setAudioMode(m){
    audioMode = (m === "quiet") ? "quiet" : "match";
    if(sndMatchBtn) sndMatchBtn.setAttribute("aria-pressed", audioMode === "match" ? "true" : "false");
    if(sndQuietBtn) sndQuietBtn.setAttribute("aria-pressed", audioMode === "quiet" ? "true" : "false");
    writeSoundUrl();
  }
  /* Demo the new profile when the user toggles, so they can hear it
     immediately without firing a full rep. Only after a user gesture
     (this click) - which also satisfies the AudioContext requirement. */
  function previewBeep(){
    audio();
    startBeep();
  }

  /* ----- DOM refs (resolved in init) ----- */
  var $ = function(id){ return document.getElementById(id); };
  var consoleEl, scrim, grip, barInfo, bar,
      readout, readoutMini,
      armedLabel, armedLabelFull,
      statusEl, liveEl, fPar, fDmin, fDmax, fReps, fRest,
      goBtn, goMini,
      mPar, mCyc;
  var judge, judgeMade, judgeTight, parMeta, parMetaText, parReset, progResetAll;
  var gripAct, setToggle, settingsEl, progConfirm, progYes, progNo;
  /* sndMatchBtn / sndQuietBtn are declared above in the Audio section. */

  /* ----- State ----- */
  var mode = "par",
      state = "idle",
      currentRep = 0,
      totalReps = 1,
      runEndTs = 0,
      restEndTs = 0,
      tWait = null, tPar = null, tRest = null, raf = null;
  var armedKey = null, armedDefaultPar = 1.5, armedFloor = null, armedLabelText = "";
  function r2(x){ return Math.round(x * 100) / 100; }

  function num(el, def){ var v = parseFloat(el.value); return isNaN(v) ? def : v; }

  /* ----- Sync helpers (keep bar + panel in lockstep) ----- */
  function setReadoutText(txt){
    readout.textContent = txt;
    if(readoutMini) readoutMini.textContent = txt;
  }
  function setReadoutClass(c){
    readout.className = "readout" + (c ? (" " + c) : "");
    if(readoutMini) readoutMini.className = "bar-readout" + (c ? (" " + c) : "");
  }
  function setStatus(txt, live){
    statusEl.innerHTML = '<span class="dot"></span>' + txt;
    statusEl.classList.toggle("live", !!live);
    /* Speak the state. statusEl sits in the panel, which is inert while the
       sheet is collapsed, so the announcement goes through its own region. */
    if(liveEl) liveEl.textContent = statusEl.textContent;
  }
  function setGo(text, stop){
    goBtn.textContent = text;
    goBtn.classList.toggle("stop", !!stop);
    if(goMini){
      goMini.textContent = text;
      goMini.classList.toggle("stop", !!stop);
      goMini.setAttribute("aria-label", (stop ? "Stop timer" : "Start timer"));
    }
  }
  function setLabel(txt){
    if(armedLabel) armedLabel.textContent = txt;
    if(armedLabelFull) armedLabelFull.textContent = txt;
  }

  /* ----- Sheet expand / collapse ----- */
  /* Below 860px the open console is a sheet over the page: the page behind it
     goes inert, focus moves into the sheet, and closing puts focus back where
     it was. At desktop widths the console is a dock beside the content and
     none of this applies. */
  var returnFocus = null;
  var BEHIND = [".topbar", "#hero", "#app", ".colophon"];
  function isSheet(){
    return !(window.matchMedia && window.matchMedia("(min-width:860px)").matches);
  }
  function isOpen(){ return consoleEl.getAttribute("aria-expanded") === "true"; }
  function setBehindInert(on){
    BEHIND.forEach(function(sel){
      var el = document.querySelector(sel);
      if(!el) return;
      if(on) el.setAttribute("inert", ""); else el.removeAttribute("inert");
    });
  }
  var SHIELD_MS = 400, shieldUntil = 0, shieldTimer = 0;
  function shield(){
    shieldUntil = performance.now() + SHIELD_MS;
    if(!scrim) return;
    scrim.classList.add("leaving");
    clearTimeout(shieldTimer);
    shieldTimer = setTimeout(function(){ scrim.classList.remove("leaving"); }, SHIELD_MS);
  }
  function focusQuiet(el){
    if(!el || !el.focus) return;
    try { el.focus({ preventScroll: true }); } catch(e){ el.focus(); }
  }

  /* History for the phone sheet. Opening pushes an entry on the same URL
     ({sheet:true}); closing by any route other than Back steps off it again,
     so the system Back always closes an open sheet first. Every call is
     guarded: with no usable history the sheet still opens and closes. */
  function hState(){
    try { return history.state || {}; } catch(e){ return {}; }
  }
  function withSheet(on){
    var s = hState(), o = {}, k;
    for(k in s){ if(Object.prototype.hasOwnProperty.call(s, k)) o[k] = s[k]; }
    o.sheet = on;
    return o;
  }
  function pushSheet(){
    if(hState().sheet) return;
    try { history.pushState(withSheet(true), "", window.location.href); } catch(e){}
  }
  var backPending = false, backTimer = 0, afterBack = [];
  function sheetStepDone(){
    clearTimeout(backTimer);
    backPending = false;
    var run = afterBack; afterBack = [];
    run.forEach(function(fn){ fn(); });
  }
  /* Run fn once the sheet's own history step has landed; at once if none is
     on its way. */
  function afterSheet(fn){
    if(backPending) afterBack.push(fn); else fn();
  }
  function leaveSheetEntry(){
    if(!hState().sheet) return;
    try {
      history.back();
      /* The step lands later. Until it has, a scroll started now can be cut
         short by it: afterSheet() holds such work. The timer is only for a
         step that never reports back. */
      backPending = true;
      clearTimeout(backTimer);
      backTimer = setTimeout(sheetStepDone, 600);
    } catch(e){
      try { history.replaceState(withSheet(false), "", window.location.href); } catch(e2){}
    }
  }

  /* opts.fromPop: closing because Back already left the entry.
     opts.silent: no focus return (the page under it is being replaced). */
  function setExpanded(expand, opts){
    opts = opts || {};
    var v = !!expand;
    var was = isOpen();
    var sheet = isSheet();
    /* A tap moves the sheet the way a drag does: measure before the change,
       slide from there after it. A drag has already shown the movement. */
    var slide = sheet && v !== was && !reduced() && !consoleEl.classList.contains("settle");
    var topBefore = slide ? consoleEl.getBoundingClientRect().top : 0;
    if(v !== was) endSizing();
    if(v && !was && sheet){
      var a = document.activeElement;
      returnFocus = (a && a !== document.body) ? a : null;
    }
    consoleEl.setAttribute("aria-expanded", v ? "true" : "false");
    if(grip) grip.setAttribute("aria-expanded", v ? "true" : "false");
    if(gripAct) gripAct.textContent = v ? "Collapse timer" : "Expand timer";
    if(barInfo){
      barInfo.setAttribute("aria-expanded", v ? "true" : "false");
    }
    if(scrim){
      scrim.classList.toggle("active", v);
      scrim.setAttribute("aria-hidden", v ? "false" : "true");
    }
    if(v){
      consoleEl.querySelector(".console-panel").removeAttribute("inert");
      document.body.classList.add("console-open");
    } else {
      consoleEl.querySelector(".console-panel").setAttribute("inert", "");
      document.body.classList.remove("console-open");
      closeProgConfirm(false);
    }
    /* Desktop reserves body padding for the dock; the collapsed slim bar is
       shorter than the open panel. */
    document.body.classList.toggle("console-collapsed", !v);

    setBehindInert(v && sheet);
    if(v && !was && sheet) pushSheet();
    if(!v && was && sheet && !opts.fromPop) leaveSheetEntry();
    if(v && sheet){
      var first = (judge && !judge.hidden) ? judgeMade : goBtn;
      if(!consoleEl.contains(document.activeElement) || document.activeElement === barInfo || document.activeElement === goMini){
        focusQuiet(first);
      }
    } else if(!v && was && sheet && !opts.silent){
      var back = (returnFocus && document.contains(returnFocus) && !returnFocus.closest("[inert]")) ? returnFocus : barInfo;
      focusQuiet(back);
    }
    if(!v && was) returnFocus = null;
    syncConsoleH();
    if(slide) slideSheet(v, topBefore);
  }

  /* The top edge starts where it was and travels to where it rests. Closing
     keeps the panel laid out until the sheet is down. */
  var slideTimer = 0;
  function slideSheet(open, topBefore){
    clearTimeout(slideTimer);
    consoleEl.classList.remove("snapping", "closing");
    setY(0);
    var restTop = consoleEl.getBoundingClientRect().top, to = 0;
    if(!open){
      consoleEl.classList.add("closing");
      to = restTop - consoleEl.getBoundingClientRect().top;
    }
    var from = topBefore - consoleEl.getBoundingClientRect().top;
    if(Math.abs(to - from) < 1){ consoleEl.classList.remove("closing"); return; }
    setY(from);
    void consoleEl.offsetWidth;
    consoleEl.classList.add("snapping");
    setY(to);
    slideTimer = setTimeout(function(){
      consoleEl.classList.add("settle");
      consoleEl.classList.remove("snapping", "closing");
      setY(0);
      void consoleEl.offsetWidth;
      setTimeout(function(){ consoleEl.classList.remove("settle"); }, 30);
    }, surfaceMs() + 20);
  }
  function surfaceMs(){
    var raw = "";
    try { raw = getComputedStyle(document.documentElement).getPropertyValue("--dur-surface"); } catch(e){}
    var n = parseFloat(raw);
    return n > 0 ? n : 240;
  }
  function toggleExpanded(){
    setExpanded(!isOpen());
  }

  /* Called by switcher.js on popstate: the sheet is open exactly when the
     entry says so. Forward into an old sheet entry does not reopen it. */
  /* True when the step opened or closed the sheet. */
  function onPop(st){
    if(backPending) sheetStepDone();
    if(!isSheet()) return false;
    var want = !!(st && st.sheet);
    if(!want && isOpen()){ setExpanded(false, { fromPop: true }); return true; }
    if(want && !isOpen()){
      try { history.replaceState(withSheet(false), "", window.location.href); } catch(e){}
      return true;
    }
    return false;
  }

  /* Leaving the pack: the timer stops, the session ends, the sheet closes
     without touching history (the caller is already navigating). */
  function leave(){
    stopAll();
    hideJudge();
    setSession(null);
    if(isSheet() && isOpen()) setExpanded(false, { fromPop: true, silent: true });
  }

  /* Desktop: the body padding follows the dock's real height (it grows with
     the session button and the result prompt). Phones keep the CSS value. */
  function syncConsoleH(){
    if(!consoleEl) return;
    var root = document.documentElement;
    if(isSheet()){ root.style.removeProperty("--console-h"); return; }
    root.style.setProperty("--console-h", consoleEl.offsetHeight + "px");
  }

  /* ----- Edit timer disclosure (phones; always open on desktop) ----- */
  function setSettings(open){
    if(!setToggle || !settingsEl) return;
    var size = isSheet() && isOpen() && !reduced();
    var from = size ? consoleEl.offsetHeight : 0;
    endSizing();
    setToggle.setAttribute("aria-expanded", open ? "true" : "false");
    settingsEl.classList.toggle("open", !!open);
    if(!open) closeProgConfirm(false);
    if(size) sizeSheet(from);
  }
  /* The sheet's top edge travels to its new height. */
  var sizeTimer = 0;
  function sizeSheet(from){
    var to = consoleEl.offsetHeight;
    if(Math.abs(to - from) < 1) return;
    consoleEl.style.height = from + "px";
    void consoleEl.offsetWidth;
    consoleEl.classList.add("sizing");
    consoleEl.style.height = to + "px";
    sizeTimer = setTimeout(endSizing, surfaceMs() + 20);
  }
  function endSizing(){
    clearTimeout(sizeTimer);
    consoleEl.classList.remove("sizing");
    consoleEl.style.height = "";
  }

  /* Reset progression asks once, in place. */
  function openProgConfirm(){
    if(!progConfirm) return;
    progResetAll.hidden = true;
    progConfirm.hidden = false;
    focusQuiet(progNo);
  }
  function closeProgConfirm(refocus){
    if(!progConfirm || progConfirm.hidden) return;
    var had = progConfirm.contains(document.activeElement);
    progConfirm.hidden = true;
    progResetAll.hidden = false;
    if(refocus || had) focusQuiet(progResetAll);
  }

  /* ----- Sheet drag (phones) -----
     The grip (the open sheet's header) and the collapsed bar follow the
     finger. Under 8 px a press is a tap and the click toggles as before. A
     fling at 0.5 px/ms or more goes its way; a slow release toggles past 25%
     of the travel or 80 px, whichever is less, and otherwise snaps back. The
     button tap stays the single-pointer way to do the same (WCAG 2.5.7). */
  var SLOP = 8, FLING = 0.5;
  var drag = null, swallowClick = false, closedH = 94;
  function dragZone(t){
    if(!t || !t.closest) return false;
    if(t.closest("#goMini")) return false;
    return !!t.closest("#consoleGrip, #consoleBar");
  }
  function setY(y){
    consoleEl.style.transform = y ? "translateY(" + y + "px)" : "";
  }
  function reduced(){
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function onDown(e){
    if(drag || !isSheet() || !dragZone(e.target)) return;
    if(e.pointerType === "mouse" && e.button !== 0) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, open: isOpen(),
             samples: [{ t: e.timeStamp, y: e.clientY }] };
  }
  function beginDrag(e){
    drag.on = true;
    clearTimeout(slideTimer);
    endSizing();
    consoleEl.classList.remove("snapping", "closing");
    setY(0);
    try { consoleEl.setPointerCapture(drag.id); } catch(er){}
    if(!drag.open) closedH = consoleEl.offsetHeight;
    consoleEl.classList.add("dragging");
    drag.travel = Math.max(1, consoleEl.offsetHeight - closedH);
    if(scrim) scrim.classList.add("dragging");
  }
  function offsetFor(dy){
    /* 0 = open, travel = closed. */
    var y = (drag.open ? 0 : drag.travel) + dy;
    if(y < 0) y = -Math.min(24, -y * 0.3);
    if(y > drag.travel) y = drag.travel;
    return y;
  }
  function paint(y){
    setY(y);
    if(scrim) scrim.style.opacity = String(Math.max(0, Math.min(1, 1 - y / drag.travel)));
  }
  function onMove(e){
    if(!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if(!drag.on){
      if(Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      if(Math.abs(dx) > Math.abs(dy)){ drag = null; return; }
      beginDrag(e);
    }
    if(e.cancelable) e.preventDefault();
    drag.samples.push({ t: e.timeStamp, y: e.clientY });
    while(drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 100) drag.samples.shift();
    paint(offsetFor(dy));
  }
  function finishDrag(toOpen){
    var d = drag;
    drag = null;
    function done(){
      /* Settle without the panel's own open/close transition: the drag has
         already shown the movement. */
      consoleEl.classList.add("settle");
      consoleEl.classList.remove("dragging", "snapping");
      setY(0);
      if(scrim){ scrim.classList.remove("dragging"); scrim.style.opacity = ""; }
      if(toOpen !== d.open) setExpanded(toOpen);
      void consoleEl.offsetWidth;
      setTimeout(function(){ consoleEl.classList.remove("settle"); }, 30);
    }
    var target = toOpen ? 0 : d.travel;
    if(reduced()){ done(); return; }
    var cur = consoleEl.style.transform ? parseFloat(consoleEl.style.transform.replace(/[^0-9.\-]/g, "")) || 0 : 0;
    var ms = Math.max(120, Math.round(surfaceMs() * Math.abs(target - cur) / d.travel));
    consoleEl.classList.add("snapping");
    consoleEl.style.transitionDuration = ms + "ms";
    if(scrim){ scrim.classList.remove("dragging"); scrim.style.transitionDuration = ms + "ms"; }
    void consoleEl.offsetWidth;
    drag = d;
    paint(target);
    drag = null;
    setTimeout(function(){
      consoleEl.style.transitionDuration = "";
      if(scrim) scrim.style.transitionDuration = "";
      done();
    }, ms + 20);
  }
  function onUp(e){
    if(!drag || e.pointerId !== drag.id) return;
    if(!drag.on){ drag = null; return; }
    swallowClick = true;
    setTimeout(function(){ swallowClick = false; }, 400);
    if(e.type === "pointercancel"){ finishDrag(drag.open); return; }
    var dy = e.clientY - drag.y0;
    var s = drag.samples, first = s[0], v = 0;
    if(e.timeStamp - first.t > 0) v = (e.clientY - first.y) / (e.timeStamp - first.t);
    var need = Math.min(0.25 * drag.travel, 80);
    var toOpen;
    if(Math.abs(v) >= FLING) toOpen = v < 0;
    else if(drag.open) toOpen = !(dy > need);
    else toOpen = (-dy > need);
    finishDrag(toOpen);
  }
  function bindDrag(){
    if(!window.PointerEvent) return;
    consoleEl.addEventListener("pointerdown", onDown);
    consoleEl.addEventListener("pointermove", onMove);
    consoleEl.addEventListener("pointerup", onUp);
    consoleEl.addEventListener("pointercancel", onUp);
    /* A drag ends with a click on the grip or bar: swallow it. */
    consoleEl.addEventListener("click", function(e){
      if(swallowClick){ swallowClick = false; e.stopPropagation(); e.preventDefault(); }
    }, true);
  }

  /* ----- Timer engine ----- */
  function setMode(m){
    mode = m;
    mPar.setAttribute("aria-pressed", m === "par");
    mCyc.setAttribute("aria-pressed", m === "circuit");
    var c = (m === "circuit");
    fReps.disabled = !c;
    fRest.disabled = !c;
    if(!c){ fReps.value = 1; fRest.value = 0; }
    if(state !== "idle") stopAll();
    showReady();
  }
  function showReady(){
    setReadoutClass("");
    setReadoutText(num(fPar, 1.5).toFixed(2));
    setStatus("Ready", false);
    setGo("Start", false);
  }
  function clearTimers(){
    if(tWait){ clearTimeout(tWait); tWait = null; }
    if(tPar){ clearTimeout(tPar); tPar = null; }
    if(tRest){ clearTimeout(tRest); tRest = null; }
    if(raf){ cancelAnimationFrame(raf); raf = null; }
  }
  function stopAll(){ clearTimers(); state = "idle"; keepAwake(false); showReady(); }

  /* A phone that locks its screen stops the timer, and a set runs for minutes
     with no touch. The browser drops the lock when the page is hidden, so it is
     asked for again on return. Without support the timer runs as before. */
  var wantAwake = false, wake = null;
  function keepAwake(on){
    wantAwake = on;
    if(!on){ if(wake){ wake.release().catch(function(){}); wake = null; } return; }
    if(wake || !navigator.wakeLock) return;
    navigator.wakeLock.request("screen").then(function(w){
      if(!wantAwake || wake){ w.release().catch(function(){}); return; }
      wake = w;
      w.addEventListener("release", function(){ if(wake === w) wake = null; });
    }).catch(function(){});
  }
  document.addEventListener("visibilitychange", function(){
    if(document.visibilityState === "visible" && wantAwake) keepAwake(true);
  });

  function loop(){
    var now = performance.now();
    if(state === "running"){
      setReadoutText(Math.max(0, (runEndTs - now)/1000).toFixed(2));
    } else if(state === "rest"){
      setReadoutText(Math.max(0, (restEndTs - now)/1000).toFixed(1));
    }
    raf = requestAnimationFrame(loop);
  }
  function beginRep(){
    state = "waiting";
    setReadoutClass("");
    setReadoutText(num(fPar, 1.5).toFixed(2));
    setStatus("Stand by &middot; rep " + currentRep + "/" + totalReps, true);
    var dmin = num(fDmin, 1.5), dmax = num(fDmax, 3.5);
    if(dmax < dmin){ var t = dmin; dmin = dmax; dmax = t; }
    tWait = setTimeout(onGo, (dmin + Math.random() * (dmax - dmin)) * 1000);
  }
  function onGo(){
    startBeep();
    state = "running";
    setReadoutClass("go");
    setStatus("Go", true);
    var parMs = num(fPar, 1.5) * 1000;
    runEndTs = performance.now() + parMs;
    tPar = setTimeout(onPar, parMs);
  }
  function onPar(){
    parBeep();
    setReadoutClass("par");
    setReadoutText(num(fPar, 1.5).toFixed(2));
    if(mode === "circuit" && currentRep < totalReps){
      state = "rest";
      setReadoutClass("rest");
      setStatus("Rest", true);
      var restMs = num(fRest, 0) * 1000;
      restEndTs = performance.now() + restMs;
      tRest = setTimeout(function(){ currentRep++; beginRep(); }, restMs);
    } else {
      state = "done";
      keepAwake(false);
      setStatus("Done", false);
      setGo("Start", false);
      if(raf){ cancelAnimationFrame(raf); raf = null; }
      if(armedKey){ showJudge(); setExpanded(true); }
    }
  }
  function start(){
    hideJudge();
    audio();
    clearTimers();
    totalReps = (mode === "circuit") ? Math.max(1, Math.round(num(fReps, 1))) : 1;
    currentRep = 1;
    setGo("Stop", true);
    keepAwake(true);
    raf = requestAnimationFrame(loop);
    beginRep();
  }
  function startOrStop(){
    if(state === "idle" || state === "done") start(); else stopAll();
  }

  /* ----- Adaptive par UI helpers ----- */
  function drillKey(label){ return (T.activeId || "?") + "::" + label; }

  function showJudge(){ if(judge) judge.hidden = false; syncConsoleH(); }
  function hideJudge(){ if(judge) judge.hidden = true; syncConsoleH(); }

  function updateParMeta(){
    if(!parMeta) return;
    if(!armedKey){ parMeta.hidden = true; if(parReset) parReset.hidden = true; return; }
    var cur = T.progress.getPar(armedKey, armedDefaultPar);
    var streak = T.progress.getStreak(armedKey);
    var target = T.progress.streakTarget || 3;
    var adapted = r2(cur) !== r2(armedDefaultPar);
    var txt = (adapted
        ? "Par " + cur.toFixed(2) + " (from " + parseFloat(armedDefaultPar).toFixed(2) + ")"
        : "Par " + parseFloat(armedDefaultPar).toFixed(2))
      + " &middot; " + streak + "/" + target + " clean";
    parMetaText.innerHTML = txt;
    parMeta.hidden = false;
    if(parReset){
      var had = parReset === document.activeElement;
      parReset.hidden = !adapted;
      if(had && !adapted) focusQuiet(fPar);
    }
  }

  function flashMeta(){
    if(!parMeta) return;
    parMeta.classList.remove("flash");
    void parMeta.offsetWidth;
    parMeta.classList.add("flash");
  }

  function onMadeIt(){
    if(!armedKey){ hideJudge(); return; }
    var res = T.progress.recordMadeIt(armedKey, armedDefaultPar, armedFloor);
    if(res.tightened){
      fPar.value = res.par.toFixed(2);
      if(state === "idle" || state === "done") showReady();
      flashMeta();
      if(T.updateCardNow) T.updateCardNow(armedLabelText, res.par, armedDefaultPar);
    }
    updateParMeta();
    hideJudge();
  }

  function onTooTight(){
    if(!armedKey){ hideJudge(); return; }
    T.progress.recordTooTight(armedKey, armedDefaultPar);
    updateParMeta();
    hideJudge();
  }

  function onParReset(){
    if(!armedKey) return;
    T.progress.reset(armedKey);
    fPar.value = parseFloat(armedDefaultPar).toFixed(2);
    if(state === "idle" || state === "done") showReady();
    if(T.updateCardNow) T.updateCardNow(armedLabelText, armedDefaultPar, armedDefaultPar);
    updateParMeta();
  }

  function onResetAll(){
    closeProgConfirm(true);
    T.progress.resetAll();
    if(armedKey){
      fPar.value = parseFloat(armedDefaultPar).toFixed(2);
      if(state === "idle" || state === "done") showReady();
    }
    if(T.refreshAllCardNow) T.refreshAllCardNow();
    updateParMeta();
  }

  function onParEdit(){
    if(!armedKey) return;
    var v = num(fPar, armedDefaultPar);
    T.progress.setPar(armedKey, v);
    if(T.updateCardNow) T.updateCardNow(armedLabelText, v, armedDefaultPar);
    updateParMeta();
  }

  /* ----- Session strip (driven by the renderer's session runner) -----
     info: { text, short, next, onNext } or null to clear. */
  var sessOnNext = null;
  function setSession(info){
    var sess = $("sess"), pill = $("barPill"), head = $("sessText");
    if(!sess) return;
    if(!info){
      sessOnNext = null;
      var hadFocus = sess.contains(document.activeElement);
      sess.hidden = true;
      if(pill) pill.textContent = "Drill";
      if(head) head.textContent = "Drill";
      if(hadFocus) focusQuiet(goBtn);
      syncConsoleH();
      return;
    }
    if(head) head.innerHTML = info.text;
    $("sessNext").textContent = info.next;
    sessOnNext = info.onNext;
    sess.hidden = false;
    if(pill) pill.textContent = "Drill " + info.short;
    syncConsoleH();
  }

  /* A session has ended: on a phone the sheet closes so the plan and its
     marks are in view again, and the result is spoken. */
  function sessionEnded(text){
    if(isSheet()) setExpanded(false);
    if(liveEl) liveEl.textContent = text;
  }

  /* ----- Arming a drill (called from renderer) ----- */
  function arm(spec){
    setMode(spec.mode);
    armedLabelText = spec.label;
    armedKey = drillKey(spec.label);
    armedDefaultPar = parseFloat(spec.par);
    armedFloor = (spec.floor != null && spec.floor !== "") ? parseFloat(spec.floor) : null;
    fPar.value = parseFloat(T.progress.getPar(armedKey, spec.par)).toFixed(2);
    fDmin.value = spec.dmin;
    fDmax.value = spec.dmax;
    if(spec.mode === "circuit"){
      fReps.value = spec.reps;
      fRest.value = spec.rest;
    }
    setLabel(spec.label);
    stopAll();
    consoleEl.classList.remove("flash");
    void consoleEl.offsetWidth;
    consoleEl.classList.add("flash");
    /* On a phone the armed drill shows in the bar and the page stays in
       view, so the drill can be read; the sheet opens when the set starts.
       Armed from inside the sheet (Next drill), the sheet closes for the
       same reason. The desktop dock covers nothing and opens. */
    if(isSheet()){ if(isOpen()) setExpanded(false, { silent: true }); }
    else setExpanded(true);
    hideJudge();
    updateParMeta();
    if(liveEl) liveEl.textContent = "Armed: " + spec.label;
  }

  /* ----- Init ----- */
  function init(){
    consoleEl = $("console");
    scrim     = $("scrim");
    grip      = $("consoleGrip");
    barInfo   = $("consoleBarInfo");
    bar       = $("consoleBar");

    readout       = $("readout");
    readoutMini   = $("readoutMini");
    armedLabel    = $("armedLabel");
    armedLabelFull= $("armedLabelFull");
    statusEl      = $("status");
    liveEl        = $("timerLive");

    fPar  = $("fPar");  fDmin = $("fDmin"); fDmax = $("fDmax");
    fReps = $("fReps"); fRest = $("fRest");
    goBtn = $("go");    goMini = $("goMini");
    mPar  = $("mPar");  mCyc = $("mCyc");
    judge        = $("judge");
    judgeMade    = $("judgeMade");
    judgeTight   = $("judgeTight");
    parMeta      = $("parMeta");
    parMetaText  = $("parMetaText");
    parReset     = $("parReset");
    progResetAll = $("progResetAll");
    sndMatchBtn = $("sndMatch");
    sndQuietBtn = $("sndQuiet");
    gripAct     = $("gripAct");
    setToggle   = $("setToggle");
    settingsEl  = $("settings");
    progConfirm = $("progConfirm");
    progYes     = $("progYes");
    progNo      = $("progNo");

    /* Mode toggle */
    mPar.addEventListener("click", function(){ setMode("par"); });
    mCyc.addEventListener("click", function(){ setMode("circuit"); });

    /* Sound profile toggle. Reflect initial state from URL, then on each
       click switch + preview the new beep so the choice is audible. */
    setAudioMode(readSoundUrl());
    if(sndMatchBtn) sndMatchBtn.addEventListener("click", function(){
      var changed = audioMode !== "match";
      setAudioMode("match");
      if(changed) previewBeep();
    });
    if(sndQuietBtn) sndQuietBtn.addEventListener("click", function(){
      var changed = audioMode !== "quiet";
      setAudioMode("quiet");
      if(changed) previewBeep();
    });

    /* Start/Stop - both buttons trigger the same action */
    goBtn.addEventListener("click", startOrStop);
    if(goMini){
      goMini.addEventListener("click", function(e){
        e.stopPropagation();        /* prevent bubbling to bar-info toggle */
        var starting = (state === "idle" || state === "done");
        startOrStop();
        /* Started from the bar: the sheet opens, so the readout can be seen
           from where the shooter stands and the result prompt has a place. */
        if(starting && isSheet() && !isOpen()) setExpanded(true);
      });
    }
    if(judgeMade)    judgeMade.addEventListener("click", onMadeIt);
    if(judgeTight)   judgeTight.addEventListener("click", onTooTight);
    if(parReset)     parReset.addEventListener("click", onParReset);
    if(progResetAll) progResetAll.addEventListener("click", openProgConfirm);
    if(progYes)      progYes.addEventListener("click", onResetAll);
    if(progNo)       progNo.addEventListener("click", function(){ closeProgConfirm(true); });
    if(setToggle)    setToggle.addEventListener("click", function(){
      setSettings(setToggle.getAttribute("aria-expanded") !== "true");
      focusQuiet(setToggle);
    });
    if($("sessNext")) $("sessNext").addEventListener("click", function(){
      if(sessOnNext) sessOnNext();
    });
    fPar.addEventListener("change", onParEdit);

    /* Live update of the Ready readout when Par is edited */
    fPar.addEventListener("input", function(){
      if(state === "idle" || state === "done") showReady();
    });

    /* Sheet toggles */
    if(grip)    grip.addEventListener("click", toggleExpanded);
    if(barInfo) barInfo.addEventListener("click", toggleExpanded);
    if(scrim)   scrim.addEventListener("click", function(){ shield(); setExpanded(false); });
    /* A tap that closes the sheet must not also reach the page under it. For
       a moment after the scrim is tapped it still takes touches, and a click
       that lands on the page anyway is dropped. */
    document.addEventListener("click", function(e){
      if(performance.now() > shieldUntil) return;
      if(consoleEl.contains(e.target) || e.target === scrim) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    /* ESC to dismiss the sheet when expanded. */
    document.addEventListener("keydown", function(e){
      if(e.key !== "Escape") return;
      if(isSheet() && isOpen()) setExpanded(false);
    });

    /* Desktop is a non-modal dock that starts open, so its controls are live
       from load (this also clears the panel's boot-time `inert`). Mobile keeps
       the compact-bar default. Re-apply the per-side default whenever the
       viewport crosses the desktop breakpoint. */
    var desktopMQ = window.matchMedia("(min-width:860px)");
    function applyConsoleDefault(mq){ setExpanded(mq.matches, { fromPop: true }); }
    applyConsoleDefault(desktopMQ);
    if(desktopMQ.addEventListener){
      desktopMQ.addEventListener("change", applyConsoleDefault);
    } else if(desktopMQ.addListener){
      desktopMQ.addListener(applyConsoleDefault);
    }

    bindDrag();
    window.addEventListener("resize", syncConsoleH);
    if(window.ResizeObserver){
      try { new ResizeObserver(syncConsoleH).observe(consoleEl); } catch(e){}
    }
    showReady();
    syncConsoleH();
  }

  /* One par rep for a view with its own display (the test): the random
     delay, the start beep, the par beep. o: { par, dmin, dmax, onGo,
     onTick(secondsLeft), onPar }. Returns a function that cancels it. Call
     from a click, so the sound may start. */
  function rep(o){
    var t1 = 0, t2 = 0, frame = 0, end = 0;
    audio();
    function tick(){
      if(o.onTick) o.onTick(Math.max(0, (end - performance.now()) / 1000));
      frame = requestAnimationFrame(tick);
    }
    t1 = setTimeout(function(){
      startBeep();
      end = performance.now() + o.par * 1000;
      if(o.onGo) o.onGo();
      frame = requestAnimationFrame(tick);
      t2 = setTimeout(function(){
        cancelAnimationFrame(frame);
        parBeep();
        if(o.onPar) o.onPar();
      }, o.par * 1000);
    }, (o.dmin + Math.random() * (o.dmax - o.dmin)) * 1000);
    return function(){ clearTimeout(t1); clearTimeout(t2); cancelAnimationFrame(frame); };
  }

  T.timer = { init: init, arm: arm, setSession: setSession, sessionEnded: sessionEnded,
              onPop: onPop, leave: leave, rep: rep, afterSheet: afterSheet,
              /* A set is running: sync does not swap the stores under it. */
              busy: function(){ return state !== "idle" && state !== "done"; } };
})();
