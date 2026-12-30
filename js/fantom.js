// Basitleştirilmiş matematiksel gövde modeli. x+: hastanın solu, y+: ön, z+: baş (cm). Gerçek hasta görüntüsü değildir.
export const DOKU={hava:['Hava','Gantri açıklığındaki hava: −1000 HU, siyah.'],yag:['Deri altı yağ','Yaklaşık −100 HU. Organların arasındaki yağ doğal kontrast sağlar.'],kas:['Kas ve yumuşak doku','Yaklaşık +50 HU.'],akciger:['Akciğer','Hava dolu olduğu için yaklaşık −850 HU; mediasten penceresinde simsiyah.'],karaciger:['Karaciğer','Hastanın sağında, diyaframın altında; yaklaşık +60 HU.'],dalak:['Dalak','Hastanın solunda ve arkada; yaklaşık +50 HU.'],mide:['Mide','Solda; içinde sıvı, önde hava bulunabilir.'],kalp:['Kalp','Mediastende, orta hattın soluna taşar; yaklaşık +45 HU.'],aort:['Aort','Omurganın önünde ve solunda iner; kontrastsız yaklaşık +40 HU.'],trakea:['Trakea','Orta hatta, içi hava dolu tüp.'],vertebra:['Omurga gövdesi','Orta hatta ve arkada; kemik olduğu için parlak.'],disk:['Omurlar arası disk','İki omur gövdesinin arasında; kemikten koyu.'],kanal:['Omurilik kanalı','Omur gövdesinin hemen arkasında.'],sternum:['Göğüs kemiği','Önde, orta hatta.'],kaburga:['Kaburga','Göğüs duvarını saran kemik yaylar.'],bobrek:['Böbrek','Omurganın iki yanında, arkada.']};
const E=(x,y,z,c,r)=>((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2<1,S=(x,y,a,b,r,q=r)=>((x-a)/r)**2+((y-b)/q)**2<1;
export const Z=[-22,20];
export function hu(x,y,z){const o=z>14?1-(z-14)*.045:1;const g=(x/(16*o))**2+(y/(10.5*o))**2;if(g>1)return[-1000,'hava'];let h=-100,n='yag';const k=(x/(14.8*o))**2+(y/(9.3*o))**2;if(k<1){h=50;n='kas'}
 if(z<-7&&(x/13)**2+((y-.5)/7.6)**2<1&&!(S(x,y,0,-6,5.5,3.5))){h=-95;n='yag'}
 if(z>-8&&k<1&&k>.84&&Math.sin((z-y*.55+Math.abs(x)*.15)*2.1)>.25){h=420;n='kaburga'}
 for(const s of[-1,1])if(E(x,y,z,[s*7.2,.3,5],[5.7,7.1,12.5])){h=-850;n='akciger'}
 if(E(x,y,z,[2.1,2.6,-.5],[5.6,4.7,5.6])){h=45;n='kalp'}else if(z>4&&z<15&&S(x,y,0,.8,3,4.2)){h=30;n='kas'}
 if(E(x,y,z,[-5.8,.6,-9],[8.2,7,6.6])){h=60;n='karaciger'}if(E(x,y,z,[9.2,-3.6,-10],[3,3.8,5])){h=50;n='dalak'}
 if(E(x,y,z,[5.6,3.2,-10.5],[4.4,3.4,4.6])){h=y>4.6?-900:20;n='mide'}
 for(const s of[-1,1])if(E(x,y,z,[s*6.2,-4.6,-16.5],[2.6,2.4,5])){h=E(x,y,z,[s*5.2,-4.4,-16.5],[1.1,.9,2.6])?-60:35;n='bobrek'}
 if(z<9&&S(x,y,1.9,-3.4,1.25)){h=40;n='aort'}if(z>4&&S(x,y,0,-.4,.95)){h=-1000;n='trakea'}
 if(S(x,y,0,-5.9,2.1,1.75)){const d=((z%3.4)+3.4)%3.4<.6;h=d?85:S(x,y,0,-5.9,1.75,1.4)?230:480;n=d?'disk':'vertebra'}
 if(S(x,y,0,-8.1,1.35)&&y<-7.3){h=480;n='vertebra'}if(S(x,y,0,-8.1,.85)){h=25;n='kanal'}if(Math.abs(x)<.35&&y<-8.9&&y>-9.9){h=420;n='vertebra'}
 if(z>-3&&z<12&&Math.abs(x)<1.6&&y>8.1&&y<9.1){h=300;n='sternum'}return[h,n]}
export const PL={aks:{ad:'Aksiyal',w:36,h:24,al:[Z[0],Z[1]],p:(u,v,k)=>[u,v,k],not:'Ayaktan başa doğru bakış: hastanın sağı, görüntünün solunda.'},kor:{ad:'Koronal',w:36,h:42,al:[-10,10],p:(u,v,k)=>[u,k,v-1],not:'Önden bakış: hastanın sağı, görüntünün solunda.'},sag:{ad:'Sagittal',w:24,h:42,al:[-15,15],p:(u,v,k)=>[k,-u,v-1],not:'Yandan bakış: ön taraf solda.'}};
export const PEN={yumusak:['Mediasten / yumuşak doku',350,40],akciger:['Akciğer',1500,-600],kemik:['Kemik',2000,350]};
export const gri=(h,W,L)=>Math.max(0,Math.min(255,255*(h-(L-W/2))/W));
export function ciz(cv,pl,k,W=350,L=40,ops={}){const P=PL[pl],d=ops.d||.16,w=cv.width=Math.round(P.w/d),h=cv.height=Math.round(P.h/d),c=cv.getContext('2d'),im=c.createImageData(w,h);const kal=ops.kal||0,m=kal?5:1;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)*d-P.w/2,v=P.h/2-(j+.5)*d;let s=0;for(let q=0;q<m;q++){s+=hu(...P.p(u,v,k+(m>1?(q/(m-1)-.5)*kal:0)))[0]}s/=m;if(ops.nois)s+=(Math.random()+Math.random()+Math.random()-1.5)*2*ops.nois;const g=gri(s,W,L),o=(j*w+i)*4;im.data[o]=im.data[o+1]=im.data[o+2]=g;im.data[o+3]=255}c.putImageData(im,0,0)}
export const yapi=(pl,k,fx,fy)=>{const P=PL[pl];return hu(...P.p(fx*P.w-P.w/2,P.h/2-fy*P.h,k))[1]};
