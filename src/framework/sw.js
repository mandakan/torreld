/* TORRELD's service worker: the site opens with no network.
 *
 * Served as /sw.js by the site only; build.py copies this file to dist/. The
 * page registers it in pwa.js. A page opened as a file has none and needs none.
 *
 * - A page is asked for from the network first, so a deploy shows at once, and
 *   each answer is kept. With no answer in WAIT ms, or no network, the kept one
 *   is shown. The front page, the manifest and the icons are kept from the start.
 * - Every program's address serves the same app, so an address never opened
 *   gets the kept front page, and a drill's address goes to its program.
 * - Only this site's own pages, icons and manifest pass through here. The share
 *   images and every other host are left alone.
 */
var CACHE = "torreld-v1";
var WAIT = 3000;
var ASSET = /^\/(manifest\.webmanifest|icon-\d+\.png|apple-touch-icon\.png|favicon\.(png|svg))$/;
var OWN = ["/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/favicon.svg"];
var DRILL = /^\/p\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/;

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(cache){
    /* The front page must be kept. The manifest and the icons are kept if they are there. */
    return cache.add(new Request("/", { cache: "reload" })).then(function(){
      return Promise.all(OWN.map(function(path){ return cache.add(path).catch(function(){}); }));
    });
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(names){
    return Promise.all(names.filter(function(n){ return n !== CACHE && n.indexOf("torreld-") === 0; })
      .map(function(n){ return caches.delete(n); }));
  }).then(function(){ return self.clients.claim(); }));
});

/* The kept answer for an address, or what stands in for it. */
function kept(cache, url, page){
  return cache.match(url.origin + url.pathname).then(function(res){
    if(res || !page) return res;
    var m = DRILL.exec(url.pathname);
    if(m) return Response.redirect("/p/" + m[1] + "/" + url.search + "#drill-" + m[2]);
    return cache.match(url.origin + "/");
  });
}

function answer(e, url, page){
  return caches.open(CACHE).then(function(cache){
    var net = fetch(e.request).then(function(res){
      if(res.ok && res.type === "basic") return cache.put(url.origin + url.pathname, res.clone()).then(function(){ return res; });
      return res;
    });
    e.waitUntil(net.catch(function(){}));
    var old = function(){ return kept(cache, url, page).then(function(res){ return res || Response.error(); }); };
    if(!page) return net.catch(old);
    return new Promise(function(resolve){
      var slow = setTimeout(function(){
        kept(cache, url, page).then(function(res){ if(res) resolve(res); });
      }, WAIT);
      net.then(function(res){ clearTimeout(slow); resolve(res); },
               function(){ clearTimeout(slow); resolve(old()); });
    });
  });
}

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url = new URL(req.url);
  if(url.origin !== self.location.origin) return;
  var page = req.mode === "navigate";
  if(!page && !ASSET.test(url.pathname)) return;
  e.respondWith(answer(e, url, page));
});
