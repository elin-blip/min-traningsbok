const cacheName='min-traningsbok-illustrations-v1';
const maxIllustrations=220;
const assetRoot=new URL('illustrationer/bilder/',self.registration.scope);

self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));

async function getIllustration(request){
  let cache;
  try{
    cache=await caches.open(cacheName);
    const cached=await cache.match(request);
    if(cached)return {response:cached};
  }catch(e){}
  return {response:await fetch(request),cache};
}

async function storeIllustration(request,{response,cache}){
  if(!cache||!response.ok)return;
  await cache.put(request,response.clone());
  const keys=await cache.keys();
  for(const key of keys.slice(0,Math.max(0,keys.length-maxIllustrations))){
    await cache.delete(key);
  }
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||request.destination!=='image')return;
  const url=new URL(request.url);
  if(url.origin!==assetRoot.origin||!url.pathname.startsWith(assetRoot.pathname)||url.search)return;
  const name=url.pathname.slice(assetRoot.pathname.length);
  if(!/^[a-f0-9]{20}\.(webp|jpg|png)$/.test(name))return;

  const result=getIllustration(request);
  event.waitUntil(result.then(item=>storeIllustration(request,item)).catch(()=>{}));
  event.respondWith(result.then(item=>item.response));
});
