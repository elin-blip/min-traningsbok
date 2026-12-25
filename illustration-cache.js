const cacheName='min-traningsbok-illustrations-v1';
const maxIllustrations=220;
const assetRoot=new URL('illustrationer/bilder/',self.registration.scope);

self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
// 2026-12-25 (Elin): every open copy of the app must run the latest version.
// Pages from before the automatic update check do not answer this message, so
// they are reloaded; newer pages answer and update themselves when it is safe.
const swVersion='2026-12-25';
function answers(client){
  return new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>resolve(false),3000);
    channel.port1.onmessage=()=>{clearTimeout(timer);resolve(true);};
    try{client.postMessage({type:'version-check',swVersion},[channel.port2]);}
    catch(e){clearTimeout(timer);resolve(false);}
  });
}
async function reloadOldPages(){
  const windows=await self.clients.matchAll({type:'window'});
  await Promise.all(windows.map(async client=>{
    if(!(await answers(client)))try{await client.navigate(client.url);}catch(e){}
  }));
}
// Not inside waitUntil: a reload waits for activation to finish, so waiting
// for the reloads there would block both.
self.addEventListener('activate',event=>{
  const claimed=self.clients.claim();
  event.waitUntil(claimed);
  claimed.then(()=>setTimeout(reloadOldPages,0));
});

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
