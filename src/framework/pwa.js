/* The site as an app: a manifest, a service worker that opens it with no
 * network (sw.js), and the Install button on the landing.
 *
 * Only where the site is served (share.js), over https or on localhost. A
 * page opened as a file asks for nothing, and neither does the preview
 * sandbox. The manifest link is added here and not in the shell for that
 * reason. Nothing is asked of any other host.
 *
 * Install shows only where it can do something: where the browser has offered
 * the install (beforeinstallprompt, Chromium), and on an iPhone or iPad, where
 * the button can only say where Add to Home Screen is. It is gone once the
 * site runs as an app.
 */
(function(){
  var T = window.TORRELD;
  var l = window.location;
  var on = T.share.served && ("serviceWorker" in navigator) &&
    (l.protocol === "https:" || l.hostname === "localhost" || l.hostname === "127.0.0.1");
  var offer = null;      /* the browser's own install prompt, kept until Install is pressed */
  var how = false;       /* the iPhone instruction is showing */

  function asApp(){
    return navigator.standalone === true ||
      !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  }
  function apple(){
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function inner(){
    if(!on || asApp() || !(offer || apple())) return "";
    return '<button type="button" class="hero-sync" data-install>Install</button>' +
      (how ? '<span class="hero-install-how">Tap Share, then Add to Home Screen.</span>' : "");
  }
  /* The landing's place for the button. It is filled again when the browser
     offers the install, which may be after the page is drawn. */
  function slotHtml(){
    return on ? '<span class="hero-install" data-install-slot aria-live="polite">' + inner() + '</span>' : "";
  }
  function refresh(){
    var slot = document.querySelector("[data-install-slot]");
    if(!slot) return;
    var had = document.activeElement && document.activeElement.hasAttribute("data-install");
    slot.innerHTML = inner();
    var b = slot.querySelector("[data-install]");
    if(had && b) b.focus();
  }

  T.pwa = { slotHtml: slotHtml };
  if(!on) return;

  var link = document.createElement("link");
  link.rel = "manifest";
  link.href = "/manifest.webmanifest";
  document.head.appendChild(link);

  window.addEventListener("load", function(){
    try { navigator.serviceWorker.register("/sw.js").catch(function(){}); } catch(e){}
  });
  window.addEventListener("beforeinstallprompt", function(e){
    e.preventDefault();
    offer = e;
    refresh();
  });
  window.addEventListener("appinstalled", function(){ offer = null; how = false; refresh(); });

  document.addEventListener("click", function(e){
    if(!e.target.closest || !e.target.closest("[data-install]")) return;
    if(!offer){ how = true; refresh(); return; }
    var asked = offer;
    offer = null;            /* a prompt can be shown once */
    try {
      asked.prompt();
      Promise.resolve(asked.userChoice).then(refresh, refresh);
    } catch(err){ refresh(); }
  });
})();
