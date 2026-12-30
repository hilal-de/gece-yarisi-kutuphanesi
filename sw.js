// Çevrimdışı çalışma: uygulama kabuğu kurulumda, görseller ilk açıldıklarında saklanır.
// Aynı adreste başka uygulamalar da olabilir; yalnız 'gyk-' ile başlayan kayıtlara dokunulur.
const KABUK='gyk-kabuk-ce77250ad1',GOR='gyk-gorsel-182862644f',YAZI='gyk-yazi-1',L=["./", "manifest.webmanifest", "simge-180.png", "simge-192.png", "simge-512.png", "simge-maske.png", "web.js", "content/dizin.json", "content/k1.json", "content/k2.json", "content/k3.json", "content/k4.json", "content/k5.json", "content/m1.json", "content/m2.json", "content/m3.json", "content/n1.json", "content/n2.json", "content/n3.json", "content/n4.json", "content/t1.json", "content/t2.json", "content/t3.json", "content/t4.json", "content/t5.json", "css/app.css", "js/ai.js", "js/app.js", "js/cizim.js", "js/fantom.js", "js/gelisim.js", "js/lab.js", "js/lesson.js", "js/ogretmen.js", "js/quiz.js", "js/sahne.js", "js/sinav.js", "js/srs.js", "js/store.js", "js/util.js", "js/widgets.js", "lib/OrbitControls.js", "lib/three.module.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(KABUK).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gyk-')&&![KABUK,GOR,YAZI].includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const sakla=async(ad,r)=>{const c=await caches.open(ad),v=await c.match(r);if(v)return v;const y=await fetch(r);if(y.ok||y.type==='opaque')c.put(r,y.clone()).catch(()=>{});return y};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(sakla(YAZI,r));
 if(!r.url.startsWith(self.registration.scope))return;
 if(r.mode==='navigate')return e.respondWith(caches.open(KABUK).then(c=>c.match('./')).then(v=>v||fetch(r)));
 if(u.pathname.includes('/img/'))return e.respondWith(sakla(GOR,r));
 e.respondWith(caches.open(KABUK).then(c=>c.match(r,{ignoreSearch:true})).then(v=>v||fetch(r)))});
