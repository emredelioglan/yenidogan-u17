// Önce ağ, olmazsa telefondaki kopya: güncel sürüm gelir, sahada internetsiz de açılır
const C='yd-1',F=['./','index.html','config.js','bulut.js','manifest.webmanifest','lig.json','logo.png','icon-180.png','icon-192.png','lib/firebase-app-compat.js','lib/firebase-auth-compat.js','lib/firebase-firestore-compat.js','lib/jspdf.umd.min.js',...['Barlow-Regular','Barlow-Medium','Barlow-SemiBold','BarlowCondensed-SemiBold','BarlowCondensed-Bold'].map(f=>'fonts/'+f+'.ttf')];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(r,{ignoreSearch:true});const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});
    if(!old)return net;return Promise.race([net,new Promise(k=>setTimeout(k,3000,old))]).catch(()=>old)})())});
