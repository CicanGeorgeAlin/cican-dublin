const CACHE="cican-dublin-root-v37";
const CACHE_PREFIX="cican-dublin-root-";
const SHELL=[
  "./",
  "./index.html",
  "./preview/app.html",
  "./preview/app/app.css",
  "./preview/app/app.js",
  "./preview/manifest.webmanifest",
  "./preview/assets/favicon.svg",
  "./preview/data/map-index.json.gz"
];
const SHELL_PATHS=new Set(SHELL.map(path=>new URL(path,self.registration.scope).pathname));
const ARCHIVE_DATA_PREFIX=new URL("./preview/data/",self.registration.scope).pathname;
const HOME_URL=new URL("./",self.registration.scope).toString();
const INDEX_URL=new URL("./index.html",self.registration.scope).toString();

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
      const isNavigation=request.mode==="navigate";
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
      if(isNavigation){
        try{
          const fresh=await fetch(request,{cache:"no-cache"});
          if(fresh.ok)await cache.put(request,fresh.clone());
          if(fresh.ok)return fresh;
          return (await cache.match(request))||(await cache.match(HOME_URL))||(await cache.match(INDEX_URL))||fresh;
        }catch(error){
          return (await cache.match(request))||(await cache.match(HOME_URL))||(await cache.match(INDEX_URL))||Response.error();
        }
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
