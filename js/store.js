// Kalıcı ilerleme: önce bu cihaz (localStorage), izin varsa öğrencinin kendi özel alanı (db: data/users/<id>/main)
import {gun} from './util.js';
const AN='gyk-ilerleme-v1';
const bos=()=>({v:1,ep:0,ts:0,ad:'',hedef:20,ayar:{gezinme:false,hiz:1,sade:false},konu:{},kv:{},yn:{},sn:[],gun:{},son:null,acik:{}});
export let S=bos();export const durum={bulut:'bekliyor'};
const dinle=new Set();export const degisince=f=>{dinle.add(f);return()=>dinle.delete(f)};
const oku=()=>{try{const j=JSON.parse(localStorage.getItem(AN));if(j?.v)return{...bos(),...j}}catch{}return null};
export function birlestir(a,b){if((a.ep||0)!==(b.ep||0))return(a.ep||0)>(b.ep||0)?a:b;const y=(a.ts||0)>=(b.ts||0)?a:b,e=y===a?b:a,r={...e,...y};
 for(const k of['konu','kv','yn']){r[k]={...e[k]};for(const i in y[k])if(!r[k][i]||(y[k][i].ts||0)>=(r[k][i].ts||0))r[k][i]=y[k][i]}
 for(const i in r.konu){const p=e.konu?.[i],q=y.konu?.[i];if(!p||!q||p===q)continue;const n=r.konu[i]={...(r.konu[i]===p?q:p),...r.konu[i]};n.kapi={...p.kapi,...q.kapi};n.max=Math.max(p.max||0,q.max||0);if(p.bitti||q.bitti)n.bitti=p.bitti&&q.bitti?(p.bitti<q.bitti?p.bitti:q.bitti):p.bitti||q.bitti}
 r.acik={...e.acik,...y.acik};r.gun={...e.gun};for(const g in y.gun){const p=y.gun[g],q=r.gun[g];r.gun[g]=q?{sn:Math.max(p.sn||0,q.sn||0),n:Math.max(p.n||0,q.n||0),d:Math.max(p.d||0,q.d||0)}:p}
 const m=new Map();for(const s of[...e.sn,...y.sn])m.set(s.id,s);r.sn=[...m.values()].sort((p,q)=>p.ts-q.ts);return r}
let db,yol,zam,yaz=false,bek=false;
export function kaydet(){S.ts=Date.now();try{localStorage.setItem(AN,JSON.stringify(S));durum.yerel=true}catch{durum.yerel=false}clearTimeout(zam);zam=setTimeout(buluta,2500)}
async function buluta(){if(!db)return;if(yaz){bek=true;return}yaz=true;try{const s=await db.doc(yol).get();if(s.metadata?.fromCache)throw new Error('önbellek');if(s.exists)S=birlestir(S,JSON.parse(s.data().j));await db.doc(yol).set({j:JSON.stringify(S),ts:Date.now()});durum.bulut='acik'}catch(e){durum.bulut='hata';clearTimeout(zam);zam=setTimeout(buluta,20000)}yaz=false;dinle.forEach(f=>f('bulut'));if(bek){bek=false;kaydet()}}
export function baslat(){S=oku()||bos();
 (async()=>{try{const c=window.claude;if(!c?.use)throw 0;const[d,u]=await Promise.all([c.use('db'),c.use('user')]);const id=d&&u&&await u.id();if(!id)throw 0;const y=`data/users/${id}/main`;const s=await d.doc(y).get();if(s.metadata?.fromCache)throw 0;db=d;yol=y;if(s.exists)S=birlestir(S,JSON.parse(s.data().j));durum.bulut='acik';try{localStorage.setItem(AN,JSON.stringify(S))}catch{}if(S.ts)kaydet();dinle.forEach(f=>f('yuklendi'))}catch{durum.bulut='yok';dinle.forEach(f=>f('bulut'))}})();
 addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(zam);buluta()}})}
export function sifirla(){const ad=S.ad;S=bos();S.ep=Date.now();S.ad=ad;kaydet()}
export const bugun=()=>S.gun[gun()]??={sn:0,n:0,d:0};
/* Çalışma süresi: yalnız sayfa görünürken ve son 90 saniyede bir hareket varken sayılır */
let son=Date.now(),kir=0;for(const o of['pointerdown','keydown','scroll','pointermove'])addEventListener(o,()=>son=Date.now(),{passive:true,capture:true});
export const canli=()=>son=Date.now();
setInterval(()=>{if(!document.hidden&&Date.now()-son<9e4&&S.ad){bugun().sn+=5;if(++kir%6===0)kaydet()}},5000);
