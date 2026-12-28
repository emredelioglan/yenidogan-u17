// Uygulamanın db ve downloads arayüzünü Firebase ve tarayıcı üzerinden sağlar.
{
const $=i=>document.getElementById(i),msg=t=>$('gm').textContent=t;
let ready;const signed=new Promise(r=>ready=r);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
if(!window.FB){msg('Kurulum sürüyor, kayıt bağlantısı henüz eklenmedi.');$('gb').disabled=true}
else{
  firebase.initializeApp(FB);const auth=firebase.auth(),fs=firebase.firestore();
  if(window.FB_EMU){auth.useEmulator('http://127.0.0.1:9099');fs.useEmulator('127.0.0.1',8080)}
  fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
  // Sahada bağlantı yoksa kayıt telefonda bekler; sunucu yanıtı için ekranı kilitleme
  const sent=p=>new Promise((ok,no)=>{const t=setTimeout(ok,navigator.onLine?4000:0);p.then(()=>{clearTimeout(t);ok()},e=>{clearTimeout(t);no(e)})});
  const ref=r=>({get:()=>r.get(),set:d=>sent(r.set(d)),update:d=>sent(r.set(d,{merge:true})),delete:()=>sent(r.delete()),onSnapshot:(n,e)=>r.onSnapshot({includeMetadataChanges:true},n,e)});
  const qry=c=>({orderBy:(...a)=>qry(c.orderBy(...a)),limit:n=>qry(c.limit(n)),onSnapshot:(n,e)=>c.onSnapshot({includeMetadataChanges:true},n,e)});
  const db={doc:p=>ref(fs.doc(p)),collection:p=>qry(fs.collection(p))};
  auth.onAuthStateChanged(u=>{$('giris').hidden=!!u;if(u)ready(db)});
  $('gf').onsubmit=async e=>{e.preventDefault();$('gb').disabled=true;msg('');
    try{await auth.signInWithEmailAndPassword($('ge').value.trim(),$('gp').value);$('gp').value=''}
    catch(e){msg({'auth/network-request-failed':'İnternet bağlantısı yok','auth/too-many-requests':'Çok fazla deneme yapıldı, biraz sonra tekrar deneyin'}[e.code]||'E-posta veya şifre hatalı')}
    $('gb').disabled=false};
  document.addEventListener('click',e=>{if(e.target.id==='cikis')auth.signOut().then(()=>location.reload())});
}
// Dosya hazır olunca ayrı bir dokunuşla iPhone paylaşım ekranını aç
const save=({filename,data})=>new Promise((ok,no)=>{const f=new File([data],filename,{type:data.type||'application/pdf'}),d=$('pay'),u=URL.createObjectURL(f),share=navigator.canShare?.({files:[f]});
  d.innerHTML='<h2>Dosya hazır</h2><p style="margin:12px 0"></p><div class="row">'+(share?'<button class="p" id="ps">Paylaş</button>':'')+'<a class="btn" id="pd">İndir</a><button id="pk">Kapat</button></div>';
  d.querySelector('p').textContent=filename;Object.assign($('pd'),{href:u,download:filename});let done=false;
  if(share)$('ps').onclick=()=>navigator.share({files:[f]}).then(()=>{done=true;d.close()},()=>{});
  $('pd').onclick=()=>{done=true;setTimeout(()=>d.close(),300)};$('pk').onclick=()=>d.close();
  d.onclose=()=>{setTimeout(()=>URL.revokeObjectURL(u),60000);done?ok({status:'saved'}):no({code:'declined'})};d.showModal()});
window.claude={use:async n=>n==='db'?(window.FB?signed:null):n==='downloads'?{save}:null};
}
