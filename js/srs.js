// Aralıklı tekrar: birim soru değil KAVRAMDIR; her gelişte kavramın başka bir sorusu sorulur.
import {S,kaydet,bugun} from './store.js';import {gun,gunEkle,gunFark,karistir,K} from './util.js';
export const ARALIK=[0,1,3,7,14,30];
export const aralik=(s,e)=>{const f=e<1?e:e>1.26?e:1;return s<=0?0:Math.min(60,Math.max(1,Math.round(ARALIK[Math.min(5,s)]*(s>=2?f:1)*(s>5?1.4:1))))};
/* sonuc: 1 ilk denemede doğru, .5 ipucuyla ya da tahminle, 0 yanlış */
export function isle(q,sonuc,{cevap='',dogru='',sinav=false}={}){const a=q.k+':'+q.c,b=gun(),v=S.kv[a]||{s:0,e:1,d:b,n:0,y:0,w:0};
 const erken=v.n&&v.d>b,w={...v,n:v.n+1,ts:Date.now(),ls:b,q:[q.id,...(v.q||[]).filter(x=>x!==q.id)].slice(0,6)};
 if(sonuc===1){w.y++;w.e=Math.min(1.4,+(v.e+.05).toFixed(2));if(!erken||!v.n)w.s=Math.min(6,v.s+1)}else if(sonuc===.5){w.y++;w.s=Math.max(1,v.s)}else{w.w++;w.e=Math.max(.7,+(v.e-.2).toFixed(2));w.s=Math.max(1,Math.min(2,v.s-2))}
 w.d=(sonuc===1&&erken)?v.d:gunEkle(b,sonuc===1?aralik(w.s,w.e):sonuc===.5?Math.max(1,Math.round(aralik(w.s,w.e)/2)):1);
 if(sonuc===.5&&erken&&v.d<w.d)w.d=v.d;const eskiY=S.yn[q.id];S.kv[a]=w;const g=bugun();g.n++;if(sonuc)g.d++;
 const y=S.yn[q.id];if(!sonuc)S.yn[q.id]={k:q.k,c:q.c,cv:cevap,dg:dogru,ts:Date.now(),n:(y?.n||0)+1,coz:0,neden:y?.neden||''};else if(y&&!y.coz&&sonuc===1)S.yn[q.id]={...y,coz:Date.now(),ts:Date.now()};
 kaydet();return()=>{if(S.kv[a]===w){if(v.n||v.ts)S.kv[a]={...v,ts:Date.now()};else delete S.kv[a]}if(eskiY)S.yn[q.id]=eskiY;else delete S.yn[q.id];const b2=bugun();b2.n--;if(sonuc)b2.d--}}
export const bekleyen=(g=gun())=>Object.entries(S.kv).filter(([a,v])=>v.d<=g&&K.ko[a.split(':')[0]]).sort((x,y)=>(x[1].e-y[1].e)||(x[1].d<y[1].d?-1:1)).map(x=>x[0]);
/* Aynı kavramın en uzun süredir sorulmayan, mümkünse başka türdeki sorusu */
export function varyant(a){const[k,c]=a.split(':'),t=K.konu[k];if(!t)return null;const g=S.kv[a]?.q||[],l=karistir(t.q.filter(q=>q.c===c));const st=S.kv[a]?.s||0,yen=l.filter(q=>!g.includes(q.id));const son=t.q.find(q=>q.id===g[0]);
 return yen.sort((p,q)=>(p.t===son?.t)-(q.t===son?.t)||Math.abs(p.l-(st<2?1:st<4?2:3))-Math.abs(q.l-(st<2?1:st<4?2:3)))[0]||l.sort((p,q)=>g.indexOf(q.id)-g.indexOf(p.id))[0]}
export const hatirlama=v=>{if(!v?.n)return 0;const a=Math.max(1,aralik(v.s,v.e));return Math.pow(.9,gunFark(v.ls||gun(),gun())/a)*(v.y/(v.y+v.w*.6))};
export function konuGuc(id){const t=K.ko[id],l=Object.keys(t.cn).map(c=>S.kv[id+':'+c]).filter(Boolean);if(!l.length)return null;const y=l.reduce((a,v)=>a+v.y,0),n=l.reduce((a,v)=>a+v.n,0);if(!n)return null;return{oran:y/n,n,hat:l.reduce((a,v)=>a+hatirlama(v),0)/l.length}}
export const bitti=id=>!!S.konu[id]?.bitti;
export const kitapKonu=b=>K.dizin.konular.filter(k=>k.kitap===b);
export const kitapOran=b=>{const l=kitapKonu(b);return l.filter(k=>bitti(k.id)).length/l.length};
export const siradaki=()=>{if(!K.dizin)return;const s=S.son&&!bitti(S.son.k)&&K.ko[S.son.k];if(s)return s;const kol=s=>K.dizin.konular.find(k=>!bitti(k.id)&&K.ki[k.kitap].kol===s);return kol('BT')||kol('MR')};
