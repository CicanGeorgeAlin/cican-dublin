const CACHE="cican-dublin-app-v78";
const CACHE_PREFIX="cican-dublin-app-";
const SHELL=["./app.html","./app/app.css","./app/app.js","./manifest.webmanifest","./data/map-index.json.gz","./assets/favicon.svg"];
const SHELL_PATHS=new Set(SHELL.map(path=>new URL(path,self.registration.scope).pathname));
const ARCHIVE_DATA_PREFIX=new URL("./data/",self.registration.scope).pathname;

self.addEventListener("install",event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(SHELL))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(
        keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE)
          .map(key=>caches.delete(key))
      ))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  const url=new URL(request.url);
  const isArchiveData=url.pathname.startsWith(ARCHIVE_DATA_PREFIX)&&/\.json\.gz$/i.test(url.pathname);
  if(request.method!=="GET"||url.origin!==self.location.origin||(!SHELL_PATHS.has(url.pathname)&&!isArchiveData))return;
  event.respondWith(
    caches.open(CACHE).then(async cache=>{
      if(isArchiveData){
        const cached=await cache.match(request);
        if(cached){
          event.waitUntil(fetch(request,{cache:"no-cache"}).then(fresh=>{
            if(fresh.ok)return cache.put(request,fresh.clone());
          }).catch(()=>{}));
          return cached;
        }
        try{
          const fresh=await fetch(request,{cache:"no-cache"});
          if(fresh.ok)await cache.put(request,fresh.clone());
          return fresh;
        }catch(error){return Response.error();}
      }
      const cached=await cache.match(request);
      if(cached)return cached;
      try{
        const fresh=await fetch(request);
        if(fresh.ok)await cache.put(request,fresh.clone());
        return fresh;
      }catch(error){return Response.error();}
    })
  );
});
