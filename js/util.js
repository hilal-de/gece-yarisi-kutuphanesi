// Ortak yardımcılar: kaçış, seçiciler, tarih, karıştırma, kaynak etiketi, kütüphane verisi
export const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const el=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
export const gun=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const gunEkle=(g,n)=>{const[y,a,b]=g.split('-').map(Number);return gun(new Date(y,a-1,b+n))};
export const gunFark=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
export const tarih=g=>{const[y,a,b]=g.split('-').map(Number);return new Date(y,a-1,b).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})};
export const kisaTarih=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
export const karistir=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}return b};
export const yuzde=(a,b)=>b?Math.round(100*a/b):0;
export const sade=s=>String(s).replace(/[−–]/g,'-').toLocaleLowerCase('tr').replace(/[̂]/g,'').replace(/â/g,'a').replace(/î/g,'i').replace(/[^\p{L}\d%°.,/+*-]+/gu,' ').replace(/[.,]+(?=\s|$)/g,'').replace(/\s+/g,' ').trim();
export const kat=s=>sade(s).replace(/ı/g,'i').replace(/i̇/g,'i');
export function uzaklik(a,b){const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const q=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]!==b[j-1]));p=q}}return m[b.length]}

/* ---- İçerik ---- */
export const K={dizin:null,kitap:{},konu:{},soru:{}};
export async function dizinYukle(){K.dizin=await(await fetch('content/dizin.json')).json();K.ko=Object.fromEntries(K.dizin.konular.map(k=>[k.id,k]));K.ki=Object.fromEntries(K.dizin.kitaplar.map(k=>[k.id,k]));}
export async function kitapYukle(id){if(K.kitap[id])return K.kitap[id];const r=await fetch(`content/${id}.json`);if(!r.ok)throw new Error('Kitap açılamadı');const j=await r.json();for(const t of j){K.konu[t.id]=t;for(const q of[...t.q,...(t.etkq?[t.etkq]:[])]){q.k=t.id;K.soru[q.id]=q}}return K.kitap[id]=j}
export const konuYukle=async id=>{await kitapYukle(K.ko[id].kitap);return K.konu[id]};
export const hepsi=async f=>{await Promise.all(K.dizin.kitaplar.filter(f||(()=>1)).map(k=>kitapYukle(k.id)))};

/* ---- Görseller paketler hâlinde gelir; <img data-im="f/bt7-034-1"> ekrana yaklaşınca doldurulur ---- */
const PK={},UR={};const paket=y=>PK[y]??=fetch(y).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete PK[y];throw e});
async function adres(id){if(UR[id])return UR[id];const[t,n]=id.split('/');const y=t==='f'?`img/f-${K.dizin.fig[n][4]}.json`:`img/s-${n.slice(0,-4)}-${Math.floor((+n.slice(-3)-1)/12)}.json`;const b=atob((await paket(y))[n]),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return UR[id]=URL.createObjectURL(new Blob([a],{type:'image/webp'}))}
export async function gorselKoy(i,id){i.dataset.im=id;i.dataset.ok=1;try{const u=await adres(id);if(i.dataset.im===id)i.src=u}catch{delete i.dataset.ok;if(!i.dataset.den){i.dataset.den=1;setTimeout(()=>gorselKoy(i,id),2500)}else i.alt='Görsel yüklenemedi. Bağlantını kontrol et. '+i.alt}}
const yak=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){yak.unobserve(x.target);gorselKoy(x.target,x.target.dataset.im)}}),{rootMargin:'500px'});
new MutationObserver(()=>document.querySelectorAll('img[data-im]:not([data-ok])').forEach(i=>{i.dataset.ok=1;yak.observe(i)})).observe(document.documentElement,{childList:true,subtree:true});

/* ---- Kaynak etiketi: her bilgi, geldiği sayfayı açar ---- */
export function kaynak(s,ref){let src=s,r=String(ref??'');if(r.includes(':'))[src,r]=r.split(':');const k=K.dizin.kaynaklar[src];
 return `<span class="kay">${k.kisa}, ${k.tur} ${r.split(/,\s*/).map(p=>{const n=parseInt(p);return n?`<button type="button" data-kay="${src}:${n}" aria-label="${k.kisa} ${k.tur} ${esc(p)}, kaynak sayfayı aç">${esc(p)}</button>`:esc(p)}).join(', ')}</span>`}
export function pencere(html,cls=''){const eski=document.activeElement;const d=el(`<dialog class="${cls}"><button class="kapat" type="button" aria-label="Kapat">✕</button><div class="dic">${html}</div></dialog>`);document.body.append(d);d.showModal();$('.kapat',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();eski?.focus?.()});return d}
export function sayfaAc(ref){let[src,n]=ref.split(':');n=+n;const k=K.dizin.kaynaklar[src];const d=pencere(`<h2>Kaynak sayfa</h2><p class="kucuk"></p><div class="syf"><img alt=""></div><div class="sira"><button class="dg ince" data-y="-1">Önceki sayfa</button><button class="dg ince" data-y="1">Sonraki sayfa</button></div>`,'genis');
 const ciz=()=>{const i=$('img',d);i.removeAttribute('src');gorselKoy(i,`s/${src}-${String(n).padStart(3,'0')}`);i.alt=`${k.kisa}, ${k.tur} ${n}`;$('.kucuk',d).textContent=`${k.ad} · ${k.tur} ${n} / ${k.n} · ${k.yazar}`;$$('[data-y]',d).forEach(b=>b.disabled=(n+ +b.dataset.y<1||n+ +b.dataset.y>k.n))};
 d.addEventListener('click',e=>{const y=e.target.dataset?.y;if(y){n+=+y;ciz()}else if(e.target.tagName==='IMG')e.target.classList.toggle('buyuk')});ciz()}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-kay]');if(b)sayfaAc(b.dataset.kay);const g=e.target.closest?.('[data-buyut]');if(g){const d=pencere(`<h2>${esc(g.dataset.ad||'Görsel')}</h2><p class="kucuk">Yakınlaştırmak için görsele dokun.</p><div class="syf"><img data-im="${g.dataset.buyut}" alt="${esc(g.dataset.ad||'')}"></div>`,'genis');$('.syf img',d).onclick=x=>x.target.classList.toggle('buyuk')}});
/* Yeni açılan içeriğin başını, sabit üst çubukların hemen altına getirir */
export const odak=n=>requestAnimationFrame(()=>{if(!n?.isConnected)return;const t=n.getBoundingClientRect().top,sb=n.closest('.soru')?.querySelector('.kilitli'),ust=(innerWidth<821?($('.adim-ac')?124:74):76)+(innerWidth<821&&sb&&!sb.contains(n)?sb.offsetHeight+8:0);if(t<ust-2||t>innerHeight*.45)scrollBy({top:t-ust-6,behavior:'smooth'})});
let bt;export function bildir(m,ms=3800){let b=$('#bildir');b.textContent=m;b.classList.add('ac');clearTimeout(bt);bt=setTimeout(()=>b.classList.remove('ac'),ms)}
export const svg={ana:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',kitap:'M5 4h5a2 2 0 012 2v14a2 2 0 00-2-2H5zM19 4h-5a2 2 0 00-2 2v14a2 2 0 012-2h5z',tekrar:'M5 12a7 7 0 0112-5l2 2M19 4v5h-5M19 12a7 7 0 01-12 5l-2-2M5 20v-5h5',sinav:'M7 3h8l4 4v14H7zM10 11h6M10 15h6M10 7h2',ogretmen:'M12 4L2 9l10 5 10-5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.500M22 9v6',dur:'M7 7h10v10H7z',ayar:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',tik:'M5 13l4 4L19 7'};
export const ik=n=>`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="${svg[n]}"/></svg>`;
