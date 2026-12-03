// Versioned application-shell precache. Production build injects bundled Vite assets.
const CACHE_NAME='taskflow-final-v1';
const APP_SHELL=['/','/index.html','/offline.html','/manifest.webmanifest','/icon.svg','/icon-192.png','/icon-512.png',/* BUILD_ASSETS */];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(APP_SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  try {const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response;}
  catch {return await cache.match(req)|| (req.mode==='navigate'?await cache.match('/offline.html'):Response.error());}
 })());
});
