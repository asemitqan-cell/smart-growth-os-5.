const CACHE="el-warsha-v5";
const CORE=[
 "./","./index.html","./manifest.webmanifest",
 "./assets/icon.svg","./assets/logo-hanging.svg",
 "./assets/hero-lab.svg","./assets/intro-scene.webp"
];
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await Promise.allSettled(CORE.map(url=>cache.add(url)));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith("el-warsha-")&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==="navigate"){
  event.respondWith((async()=>{
   try{
    const response=await fetch(request);
    if(response.ok){const cache=await caches.open(CACHE);cache.put("./index.html",response.clone());}
    return response;
   }catch(error){return (await caches.match(request))||(await caches.match("./index.html"));}
  })());
  return;
 }
 event.respondWith((async()=>{
  const cached=await caches.match(request);
  if(cached)return cached;
  try{
   const response=await fetch(request);
   if(response.ok){const cache=await caches.open(CACHE);cache.put(request,response.clone());}
   return response;
  }catch(error){return new Response("",{status:503,statusText:"Offline"});}
 })());
});
