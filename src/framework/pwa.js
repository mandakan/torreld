/* The site as an app: a manifest, and a service worker that opens it with no
 * network (sw.js).
 *
 * Only where the site is served (share.js), over https or on localhost. A
 * page opened as a file asks for nothing, and neither does the preview
 * sandbox. The manifest link is added here and not in the shell for that
 * reason. Nothing is asked of any other host.
 */
(function(){
  var T = window.TORRELD;
  var l = window.location;
  if(!T.share.served || !("serviceWorker" in navigator)) return;
  if(l.protocol !== "https:" && l.hostname !== "localhost" && l.hostname !== "127.0.0.1") return;

  var link = document.createElement("link");
  link.rel = "manifest";
  link.href = "/manifest.webmanifest";
  document.head.appendChild(link);

  window.addEventListener("load", function(){
    try { navigator.serviceWorker.register("/sw.js").catch(function(){}); } catch(e){}
  });
})();
