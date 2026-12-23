/* Share - the address of a program or a drill, and the button that sends it.
 *
 * On the site a program lives at /p/<program>/ and a drill at
 * /p/<program>/<drill>/ (build.py writes both), so a link carries its own
 * preview. A copy of the file somewhere else keeps ?pack=<id>, and its Share
 * button still sends the site's address.
 *
 * A button is <button data-share="<path>" data-share-title="...">. A phone
 * opens its own share sheet; a computer copies the link.
 */
(function(){
  var T = window.TORRELD;
  var SITE = "https://torreld.urdr.dev";
  var HOSTS = { "torreld.urdr.dev": true, "localhost": true, "127.0.0.1": true };

  /* True where the /p/ addresses exist. */
  var served = /^https?:$/.test(window.location.protocol) && !!HOSTS[window.location.hostname];

  function url(path){ return SITE + "/p/" + path + "/"; }

  function button(path, title){
    return '<button type="button" class="share" data-share="' + path + '" data-share-title="' + title +
      '" aria-label="Share ' + title + '">Share</button>';
  }

  var live = null;
  function say(btn, text){
    if(!live){
      live = document.createElement("div");
      live.className = "sr-only";
      live.setAttribute("role", "status");
      document.body.appendChild(live);
    }
    live.textContent = text;
    btn.textContent = text;
    clearTimeout(btn._back);
    btn._back = setTimeout(function(){ btn.textContent = "Share"; live.textContent = ""; }, 2500);
  }

  /* For a browser that refuses the clipboard, an old one or a sandbox. */
  function copyOld(text){
    var f = document.createElement("textarea"), ok = false, was = document.activeElement;
    f.value = text;
    f.setAttribute("readonly", "");
    f.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(f);
    f.select();
    try { ok = document.execCommand("copy"); } catch(e){}
    document.body.removeChild(f);
    if(was && was.focus) try { was.focus({ preventScroll: true }); } catch(e){}
    return ok;
  }
  function copyLink(btn, link){
    function done(){ say(btn, "Copied"); }
    function old(){ say(btn, copyOld(link) ? "Copied" : "Not copied"); }
    try { navigator.clipboard.writeText(link).then(done, old); } catch(e){ old(); }
  }

  function touch(){
    try { return window.matchMedia("(pointer: coarse)").matches; } catch(e){ return false; }
  }

  document.addEventListener("click", function(ev){
    var btn = ev.target.closest && ev.target.closest("[data-share]");
    if(!btn) return;
    var link = url(btn.getAttribute("data-share"));
    if(!navigator.share || !touch()){ copyLink(btn, link); return; }
    navigator.share({ title: btn.getAttribute("data-share-title") + " - TORRELD", url: link })
      .catch(function(e){
        /* Closing the sheet is an answer, not a fault. */
        if(!e || e.name !== "AbortError") copyLink(btn, link);
      });
  });

  T.share = { served: served, button: button };
})();
