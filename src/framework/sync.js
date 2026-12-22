/* Sync between devices (docs/superpowers/specs/2026-12-21-sync-design.md).
 *
 * Wires the vendored gelopard-sync engine to Torreld's storage and owns the
 * Sync sheet. Exposed as TORRELD.sync.
 *
 * The rule this file keeps: no request leaves the page until the shooter
 * presses "Show a code" or "Link". An unlinked device sends nothing; the
 * engine's pull and push return at once without a link.
 *
 * Offered only where it can work: an https page (or localhost, which talks
 * to staging), writable storage and Web Crypto. Opened as a file there is no
 * Sync button.
 */
(function(){
  var T = window.TORRELD;
  var V = (T.vendor && T.vendor.sync) || null;

  var HOSTS = {
    "torreld.urdr.dev": "https://sync.gelopard.com",
    "localhost": "https://sync-staging.gelopard.com"
  };
  var PUSH_AFTER_MS = 3000;

  var engine = null, seal = null, pid = null, storage = null;
  var dlg, body, statusEl, pushTimer = 0, lastSync = 0, returnTo = null;

  function base(){
    var l = window.location;
    if(l.protocol !== "https:" && l.hostname !== "localhost") return null;
    return HOSTS[l.hostname] || null;
  }
  function available(){
    return !!(V && base() && T.storage && T.storage() && T.syncBlob &&
      window.crypto && window.crypto.subtle && typeof window.fetch === "function" &&
      typeof HTMLDialogElement === "function");
  }

  function make(){
    if(engine || !available()) return engine;
    storage = T.storage();
    seal = V.createSeal({ storage: storage, key: "torreld.seal" });
    pid = V.createPlayerIdStore({ storage: storage, key: "torreld.player" });
    engine = V.createSync({
      client: V.createSyncClient({ baseUrl: base(), gameId: "torreld", fetch: window.fetch.bind(window) }),
      storage: storage,
      key: "torreld.sync",
      playerId: pid,
      blob: T.syncBlob,
      seal: seal
    });
    return engine;
  }
  function linked(){ return !!(make() && engine.linked()); }

  /* What is on this device now, as the blob rules read it. */
  function localData(){
    var b = T.syncBlob.encode(storage, {});
    var r = b ? T.syncBlob.read(b) : null;
    return (r && r.ok) ? r.data : null;
  }

  /* The stores read storage once at load: read again, then repaint what
     shows them. A pack page picks the new values up when a drill is armed. */
  function taken(){
    if(T.progress.reload) T.progress.reload();
    if(T.log.reload) T.log.reload();
    if(T.assess) T.assess.reload();
    if(T.guess) T.guess.reload();
    if(onLanding() && !(dlg && dlg.open)) T.renderLanding();
  }

  /* The landing is on screen (the test and the guess have no active pack either). */
  function onLanding(){
    return !T.activeId && !!T.renderLanding && !(T.assess && T.assess.isActive()) &&
      !(T.guess && T.guess.isActive());
  }

  /* No set and no test under way: the stores may be swapped. */
  function idle(){
    return !(T.timer && T.timer.busy && T.timer.busy()) && !(T.assess && T.assess.running());
  }

  function done(r){
    if(r && r.ok) lastSync = Date.now();
    if(r && r.adopted) taken();
    return r;
  }
  function pull(){
    if(!linked()) return Promise.resolve({ ok: true });
    return engine.pull({ canAdopt: idle }).then(done);
  }
  function push(opts){
    if(!linked()) return Promise.resolve({ ok: true });
    return engine.push(opts).then(done);
  }
  function changed(){
    if(!linked()) return;
    engine.markDirty();
    clearTimeout(pushTimer);
    pushTimer = setTimeout(push, PUSH_AFTER_MS);
  }

  /* ----- The sheet ----- */

  var ERRORS = {
    network: "No connection. Try again.",
    timeout: "No connection. Try again.",
    INVALID_CODE: "That code is wrong or has expired. Show a new one.",
    RATE_LIMITED: "Too many tries. Wait a minute.",
    TOO_MANY_DEVICES: "This save has its limit of devices. Unlink one.",
    STATE_TOO_LARGE: "The log is too large to sync.",
    REGISTRATION_CLOSED: "Sync is closed for new devices right now.",
    locked: "This device has another key. Link it again.",
    newer: "Reload Torreld on this device, then try again."
  };
  function say(msg){ if(statusEl) statusEl.textContent = msg || ""; }
  function sayError(r){ say(ERRORS[r && r.error] || "Sync did not answer. Try again."); }

  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function hhmm(ms){
    var d = new Date(ms);
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  function foot(){
    return '<p class="sync-foot">Stored encrypted at sync.gelopard.com, in the EU. ' +
      'Erased after 12 months without use.</p>';
  }
  function busy(on){
    Array.prototype.forEach.call(body.querySelectorAll("button, input"), function(el){ el.disabled = !!on; });
  }
  function paint(html, focusSel){
    body.innerHTML = html;
    var el = focusSel && body.querySelector(focusSel);
    if(el) try { el.focus(); } catch(e){}
  }

  function viewHome(msg){
    if(linked()){
      paint(
        '<p class="sync-lede">Linked.' + (lastSync ? " Synced " + hhmm(lastSync) + "." : "") + '</p>' +
        '<div class="sync-acts">' +
          '<button type="button" class="sync-btn primary" data-act="code">Add a device</button>' +
          '<button type="button" class="sync-btn" data-act="unlink">Unlink this device</button>' +
          '<button type="button" class="sync-btn" data-act="erase">Erase everything stored</button>' +
        '</div>' + foot(), '[data-act="code"]');
    } else {
      paint(
        '<p class="sync-lede">Same log and par times on your devices.</p>' +
        '<div class="sync-acts">' +
          '<button type="button" class="sync-btn primary" data-act="code">Show a code</button>' +
          '<button type="button" class="sync-btn" data-act="enter">Enter a code</button>' +
        '</div>' + foot(), '[data-act="code"]');
    }
    say(msg || "");
  }

  function viewCode(code, expiresAt){
    var url = V.linkUrl(window.location.origin + window.location.pathname, code);
    var until = Date.parse(expiresAt);
    paint(
      '<p class="sync-lede">Scan this with the other device, or open the link there.</p>' +
      '<div class="sync-qr">' + V.qrSvg(url, { label: "Link code as a QR code" }) + '</div>' +
      '<p class="sync-code" id="syncCode">' + esc(code) + '</p>' +
      (isNaN(until) ? "" : '<p class="sync-note">Works until ' + hhmm(until) + ', once.</p>') +
      '<div class="sync-acts">' +
        '<button type="button" class="sync-btn primary" data-act="copy" data-url="' + esc(url) + '">Copy link</button>' +
        '<button type="button" class="sync-btn" data-act="home">Done</button>' +
      '</div>', '[data-act="copy"]');
    say("");
  }

  function viewEnter(code){
    paint(
      '<label class="sync-label" for="syncIn">Code from the other device</label>' +
      '<input class="sync-in" id="syncIn" type="text" autocomplete="off" autocapitalize="characters" ' +
        'autocorrect="off" spellcheck="false" value="' + esc(code || "") + '">' +
      '<p class="sync-note">This device\'s log is joined with the other\'s. Nothing is removed.</p>' +
      '<div class="sync-acts">' +
        '<button type="button" class="sync-btn primary" data-act="link">Link</button>' +
        '<button type="button" class="sync-btn" data-act="home">Cancel</button>' +
      '</div>', code ? '[data-act="link"]' : "#syncIn");
    say("");
  }

  function viewErase(){
    paint(
      '<p class="sync-lede">Erase the stored save for every linked device? ' +
        'What is on each device stays there.</p>' +
      '<div class="sync-acts">' +
        '<button type="button" class="sync-btn danger" data-act="erase-yes">Erase</button>' +
        '<button type="button" class="sync-btn" data-act="home">Cancel</button>' +
      '</div>', '[data-act="home"]');
    say("");
  }

  function showCode(){
    busy(true); say("Getting a code...");
    make().issueCode().then(function(r){
      if(!r.ok){ viewHome(); sayError(r); return; }
      lastSync = Date.now();
      viewCode(r.code, r.expiresAt);
    });
  }

  /* The engine takes the other device's save as it is. Torreld joins: what
     was here before is merged back in and sent, so linking removes nothing. */
  function link(){
    var input = body.querySelector("#syncIn");
    var code = input ? input.value : "";
    if(!seal.split(code)){ say("That code is not complete. Check it, or scan the QR code."); return; }
    var before = localData();
    busy(true); say("Linking...");
    engine.redeem(code).then(function(r){
      if(!r.ok && !r.linked){ busy(false); sayError(r); return; }
      var after = localData();
      if(before && r.ok){
        T.syncBlob.apply(after ? T.syncBlob.merge(before, after) : before, storage);
        engine.markDirty();
      }
      taken();
      return push().then(function(){ viewHome(r.ok ? "Linked." : ""); if(!r.ok) sayError(r); refreshButton(); });
    });
  }

  /* The record at the service keeps this device's old id and key; a device
     that links again starts a new record with new ones. */
  function unlink(){
    engine.unlink();
    pid.clear();
    seal.clear();
    viewHome("Unlinked. This device keeps its log.");
    refreshButton();
  }

  function erase(){
    busy(true); say("Erasing...");
    engine.erase().then(function(r){
      if(!r.ok){ viewHome(); sayError(r); return; }
      viewHome("Erased.");
      refreshButton();
    });
  }

  function copy(btn){
    var url = btn.getAttribute("data-url");
    var ok = function(){ say("Link copied."); };
    var no = function(){ say("Copy the code above by hand."); };
    try { navigator.clipboard.writeText(url).then(ok, no); } catch(e){ no(); }
  }

  function onClick(e){
    var b = e.target.closest ? e.target.closest("[data-act]") : null;
    if(!b || b.disabled) return;
    var act = b.getAttribute("data-act");
    if(act === "code") showCode();
    else if(act === "enter") viewEnter("");
    else if(act === "link") link();
    else if(act === "unlink") unlink();
    else if(act === "erase") viewErase();
    else if(act === "erase-yes") erase();
    else if(act === "copy") copy(b);
    else if(act === "home") viewHome();
    else if(act === "close") close();
  }

  function open(code){
    if(!available() || !dlg) return;
    make();
    returnTo = document.activeElement;
    if(!dlg.open) dlg.showModal();
    if(code && !linked()) viewEnter(code); else viewHome();
  }
  function close(){ if(dlg && dlg.open) dlg.close(); }

  /* The landing page's button says whether this device is linked. */
  function buttonHtml(){
    if(!available()) return "";
    return '<button type="button" class="hero-sync" data-sync-open>' +
      (linked() ? "Sync &middot; on" : "Sync") + '</button>';
  }
  function refreshButton(){
    var b = document.querySelector("[data-sync-open]");
    if(b) b.innerHTML = linked() ? "Sync &middot; on" : "Sync";
  }

  function takeCode(){
    return available() ? V.takeLinkCode() : null;
  }

  function init(code){
    if(!available()) return;
    dlg = document.getElementById("syncDlg");
    body = document.getElementById("syncBody");
    statusEl = document.getElementById("syncStatus");
    if(!dlg || !body) return;
    make();

    dlg.addEventListener("click", function(e){
      if(e.target === dlg) close(); else onClick(e);
    });
    dlg.addEventListener("keydown", function(e){
      if(e.key === "Enter" && e.target && e.target.id === "syncIn"){ e.preventDefault(); link(); }
    });
    dlg.addEventListener("close", function(){
      if(onLanding()) T.renderLanding();
      var back = document.querySelector("[data-sync-open]") || returnTo;
      if(back && back.focus) try { back.focus(); } catch(e){}
    });
    document.addEventListener("click", function(e){
      if(e.target.closest && e.target.closest("[data-sync-open]")) open("");
    });

    T.progress.onChange = changed;
    T.log.onChange = changed;
    if(T.assess) T.assess.onChange = changed;
    if(T.guess) T.guess.onChange = changed;
    document.addEventListener("visibilitychange", function(){
      if(document.visibilityState === "hidden"){ clearTimeout(pushTimer); push({ keepalive: true }); }
      else pull();
    });

    /* A link from another device: the code is taken out of the address and
       shown in the sheet. The shooter presses Link; it never links itself. */
    if(code) open(code);
    else pull();
  }

  T.sync = { init: init, takeCode: takeCode, available: available, linked: linked, open: open, buttonHtml: buttonHtml };
})();
