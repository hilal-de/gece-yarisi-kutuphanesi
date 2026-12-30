// Kurulabilir sürüm: çevrimdışı kayıt ve "ana ekrana ekle" yardımı
(function(){
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
 var kurulu=matchMedia('(display-mode: standalone)').matches||navigator.standalone,k=document.getElementById('ekle'),b=document.getElementById('ekle-b'),y=document.getElementById('ekle-y'),istek=null;
 if(!k||kurulu)return;k.hidden=false;
 addEventListener('beforeinstallprompt',function(e){e.preventDefault();istek=e});
 addEventListener('appinstalled',function(){k.hidden=true});
 var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 b.onclick=function(){if(istek){istek.prompt();istek=null;return}
  y.textContent=ios?'Sayfayı Safari’de aç. Paylaş düğmesine (yukarı oklu kare) bas, “Ana Ekrana Ekle”yi seç, sonra “Ekle”ye bas. Paylaş düğmesini göremiyorsan önce ••• düğmesine bas.':'Tarayıcının menüsünü (⋮) aç, “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç.';y.hidden=false;y.scrollIntoView({block:'nearest'})};
})();
