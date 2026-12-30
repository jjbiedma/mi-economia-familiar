const CACHE="mef-v5-1";
const ASSETS=["./","./index.html","./styles.css?v=5","./config.js?v=5","./app.js?v=5","./manifest.json","./icon-180.png","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("mef-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  event.respondWith((async()=>{
    try{
      const response=await fetch(request);
      if(response.ok){
        const cache=await caches.open(CACHE);
        await cache.put(request,response.clone());
      }
      return response;
    }catch(error){
      const cache=await caches.open(CACHE);
      const saved=await cache.match(request);
      if(saved)return saved;
      if(request.mode==="navigate")return await cache.match("./index.html")||Response.error();
      return Response.error();
    }
  })());
});
