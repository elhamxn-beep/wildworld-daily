/* WildWorld Daily offline service worker (2026-12-05).
   Caches the page shell + same-origin assets so the site opens without
   internet once visited. Ad scripts (third-party) are never cached. */
var CACHE='ww-v1';
var CORE=['./','index.html','assets/logo.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE)}).catch(function(){}));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}));
  self.clients.claim();
});
self.addEventListener('fetch',function(e){
  var url=new URL(e.request.url);
  if(url.origin!==self.location.origin||e.request.method!=='GET')return;
  if(e.request.mode==='navigate'||url.pathname.endsWith('.html')){
    e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(CACHE).then(function(cache){cache.put(e.request,c)});return r}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('index.html')})}));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(m){
    if(m)return m;
    return fetch(e.request).then(function(r){
      if(r&&r.ok){var c=r.clone();caches.open(CACHE).then(function(cache){cache.put(e.request,c)})}
      return r;
    }).catch(function(){return m});
  }));
});
