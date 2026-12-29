'use strict';
/* ---------- police des villes ouvertes : commissariat, patrouilles, poursuite, semé ou arrêté ---------- */
const POL={l:[],on:false,t:0,perdu:0,pris:0,repos:12,vu:false,duree:5.5},PFEU=['#2a62ff','#ff2414'];
const polVille=()=>save.pol&&avecV()&&MAP.free&&MAP.free!='mx'&&!TU.on;
/* habillage : bandes, inscription et rampe lumineuse posées sur la berline du trafic */
function polVoiture(){const o=carMesh('#f3f5f7','car'),ny=MAP.free=='newyork',t=tex(1024,150,x=>{x.clearRect(0,0,1024,150);x.fillStyle='#17409f';x.fillRect(0,14,1024,ny?20:74);if(!ny){x.fillStyle='#d8262c';x.beginPath();x.moveTo(700,92);x.lineTo(1024,92);x.lineTo(1024,128);x.lineTo(660,128);x.fill()}else{x.fillRect(0,118,1024,12)}x.font='italic 900 84px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=ny?'#17409f':'#ffffff';x.fillText('POLICE',ny?512:330,ny?78:54,470)}),m=new T.MeshStandardMaterial({map:t,transparent:true,roughness:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(2.5,.37),m);p.position.set(s*.926,.62,.1);p.rotation.y=s*PI/2;o.add(p)}
 const b=new T.Mesh(new T.BoxGeometry(1.12,.05,.3),std({color:'#111315',roughness:.5}));b.position.set(0,1.51,.32);o.add(b);o.fe=[0,1].map(i=>{const f=new T.Mesh(new T.BoxGeometry(.5,.12,.26),new T.MeshBasicMaterial({color:0}));f.position.set(i?.28:-.28,1.59,.32);o.add(f);return f.material});o.ville=MAP.free;return o}
const polFeux=(o,on,k=0)=>{const q=floor(tt*7+k)%4;o.fe.forEach((m,i)=>{const a=on&&(i?q>1:q<2)&&(tt*28+k)%2<1.5;m.color.set(PFEU[i]).multiplyScalar(a?4.5:.28)})};
function polInit(){barFin();for(const c of POL.l)scene.remove(c.o);POL.l=[];POL.mo=null;charge('gs1250');for(let i=0;i<(TOUCH?2:3);i++){const o=polVoiture();o.visible=false;scene.add(o);POL.l.push({o,on:false,len:2.14,v:0,X:0,Z:0,H:0,ex:0,ez:0,pol:1})}POL.ville=MAP.free}
/* remise à zéro au départ d'une partie */
function polReset(){Object.assign(POL,{on:false,t:0,perdu:0,pris:0,repos:11,vu:false,n1:0,ch:0,et:0,cd:{},tb:14,hel:0,wh:0,feuR:-9});peintFin();barFin();if(POL.he)POL.he.visible=POL.he.co.visible=POL.he.ro.visible=false;for(const c of POL.l){c.on=false;c.o.visible=false}const e=$('pol');if(e)e.hidden=true}
/* ---------- commissariat : un quartier sur trente-six, le premier est à cent mètres du départ ---------- */
let comi=null;
const posteP=()=>[Math.round((Math.round(S.X/CEL)-1)/6)*6+1,Math.round((Math.round(S.Z/CEL)+1)/6)*6-1];
function posteFait(){if(comi){scene.remove(comi);comi.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Object.values(carG).some(c=>c.l==o.geometry))o.geometry.dispose()})}
 const g=comi=new T.Group(),ny=MAP.free=='newyork',m=new Mesher(),gl_=new Mesher(),mur=ny?'#b9b2a4':'#e6dcc6',vit='#22303c',nuit=TM!='jour';comi.ville=MAP.free;comi.tm=TM;
 m.box(0,.15,0,24,.9,40,'#8f8a80');m.box(0,1.05,0,23.4,9.4,39.4,mur);m.box(0,10.45,0,24.2,.5,40.2,'#d2cab8');m.box(0,10.95,0,22,.9,38,ny?'#6f6a62':'#59626c',.9,.94);m.box(0,3.95,0,23.7,.35,39.7,'#1c49b0');
 const fen=(x,y,z,w,h,a)=>{const k=mel(x*3+y,z*2)<.55&&nuit;for(const[M,d,W,H_,c]of[[m,.05,w+.28,h+.28,'#f4efe2'],[k?gl_:m,.1,w,h,k?'#ffd896':vit]]){M.at(x,0,z,a);M.quad([-W/2,y-(H_-h)/2,d],[W/2,y-(H_-h)/2,d],[W/2,y+h+(H_-h)/2,d],[-W/2,y+h+(H_-h)/2,d],c)}};
 for(const y of[1.7,4.9,7.7])for(let i=0;i<11;i++){const z=-17.5+i*3.5;if(y>2||abs(z)>4)fen(-11.7,y,z,1.5,1.9,-PI/2);fen(11.7,y,z,1.5,1.9,PI/2)}for(const y of[1.7,4.9,7.7])for(let i=0;i<6;i++)for(const s of[-1,1])fen(-8.75+i*3.5,y,s*19.7,1.5,1.9,s>0?0:PI);
 m.at(0,0,0,0);m.box(-13.4,.15,0,3.6,.35,7,'#a39d92');m.box(-12.9,.5,0,2.6,.35,6.4,'#b3ada1');m.box(-13,3.75,0,3.2,.4,7,'#1c49b0');for(const s of[-1,1]){m.cone(-14.3,.5,s*3,.17,3.3,'#e9e3d4',12,.15);m.cone(-16.2,.15,s*7,.05,7.2,'#c9ced2',8,.03);gl_.at(0,0,0,0);gl_.box(-14.5,2.6,s*4.1,.4,.6,.4,'#5a92ff')}
 m.box(-11.75,.85,0,.12,2.8,2.6,'#1a2630');const dr=ny?['#b3232e','#ffffff','#23356f']:['#23356f','#ffffff','#c8202c'];for(const s of[-1,1])for(let i=0;i<3;i++)ny?m.box(-16.2,6-i*.42+.4,s*7+.95,.03,.42,1.8,dr[i]):m.box(-16.2,6,s*7+.35+i*.6,.03,1.25,.6,dr[i]);
 m.box(-3,11.8,6,.12,6,.12,'#8d9498');m.box(-3,16.4,6,1.8,.06,.06,'#8d9498');
 for(let z=-27;z<=27;z+=3.4)m.box(-20.6,.153,z,5.2,.012,.12,'#f1efe8');
 const b=new T.Mesh(m.geo(0,0,2),vmat),l=new T.Mesh(gl_.geo(),glowMat);b.castShadow=b.receiveShadow=true;g.add(b,l);
 const sg=tex(1024,150,x=>{x.fillStyle='#1c49b0';x.fillRect(0,0,1024,150);x.fillStyle='#fff';x.font='800 118px Barlow Condensed,Arial Narrow,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ny?'POLICE STATION':'COMMISSARIAT DE POLICE',512,82,960)}),ms=new T.MeshBasicMaterial({map:sg,color:new T.Color(1.15,1.15,1.15)});for(const[x,z,a,w]of[[-14.63,0,-PI/2,6.6],[-11.95,-12,-PI/2,11],[0,20.0,0,14],[0,-20.0,PI,14]]){const p=new T.Mesh(new T.PlaneGeometry(w,w*.1465),ms);p.position.set(x,w<7?3.95:4.12,z);if(w<7)p.scale.set(.98,.62,1);p.rotation.y=a;g.add(p)}
 for(const z of[-8.5,-15.3,8.5]){const c=polVoiture();c.position.set(-20.6,.15,z);c.rotation.y=-PI/2;polFeux(c,false);g.add(c)}scene.add(g)}
/* choc contre le bâtiment et les voitures garées devant ; appelé par deplace */
function posteChoc(x,z,choc){const s=S,r=.45;for(const[a,b,c,d]of[[-12,12,-20,20],[-22.9,-18.3,-9.5,-7.5],[-22.9,-18.3,-16.3,-14.3],[-22.9,-18.3,7.5,9.5]]){const q=[x-a+r,b+r-x,z-c+r,d+r-z],m=min(...q);if(m<=0)continue;const i=q.indexOf(m),n=[[-1,0],[1,0],[0,-1],[0,1]][i];s.X+=n[0]*m;s.Z+=n[1]*m;return choc(n[0],n[1],a>-13?'Dans le commissariat':'Dans une voiture de police')}return 0}
/* ---------- conduite ---------- */
const rue=v=>(floor(v/CEL)+.5)*CEL,memeRue=(ax,az,bx,bz,m)=>{const h=MAP.half+m,x=rue(ax),z=rue(az);return abs(ax-x)<h&&abs(bx-x)<h||abs(az-z)<h&&abs(bz-z)<h};
const vuDe=c=>{if(POL.abri&&Math.hypot(c.X-S.X,c.Z-S.Z)>9)return false;const d=Math.hypot(c.X-S.X,c.Z-S.Z);return d<17||d<78&&memeRue(c.X,c.Z,S.X,S.Z,3.5)};
/* reprise de la ronde : la voiture se recale en douceur sur sa file */
function ronde(c){const d=((Math.round(c.H/(PI/2))%4)+4)%4,X=c.X,Z=c.Z;c.d=d;if(d%2){c.j=floor(Z/CEL);c.i=d==1?Math.ceil(X/CEL-.5)-1:floor(X/CEL-.5)+1;c.p=abs(X-(c.i+.5)*CEL)}else{c.i=floor(X/CEL);c.j=d==0?floor(Z/CEL-.5)+1:Math.ceil(Z/CEL-.5)-1;c.p=abs(Z-(c.j+.5)*CEL)}c.p=clamp(c.p,MAP.half,CEL-MAP.half);c.t=0;c.ch=false;poseV(c);c.ex=X-c.X;c.ez=Z-c.Z;c.X=X;c.Z=Z}
/* point visé et distance avant de tourner */
function viser(c){const h=MAP.half,X=c.X,Z=c.Z,cx=rue(X),cz=rue(Z),px=rue(S.X),pz=rue(S.Z),aV=abs(X-cx),aH=abs(Z-cz),V_=aV<h+1.5,H_=aH<h+1.5,pV=abs(S.X-px)<abs(S.Z-pz),l=7,d=Math.hypot(S.X-X,S.Z-Z);
 const vert=(z,fin)=>{const s=Math.sign(z-Z)||1,q=abs(z-Z);return fin?[cx+clamp(S.X-cx,-l,l),Z+s*min(q,14+c.v*.5),99]:[cx-s*2.2,Z+s*min(max(q,3),12+c.v*.5),q]},hori=(x,fin)=>{const s=Math.sign(x-X)||1,q=abs(x-X);return fin?[X+s*min(q,14+c.v*.5),cz+clamp(S.Z-cz,-l,l),99]:[X+s*min(max(q,3),12+c.v*.5),cz+s*2.2,q]};
 if(V_&&px==cx&&abs(S.X-cx)<h+6)return vert(S.Z,1);if(H_&&pz==cz&&abs(S.Z-cz)<h+6)return hori(S.X,1);if(d<16)return[S.X,S.Z,99];
 if(V_&&H_)return pV?(cx!=px?hori(px):vert(S.Z)):(cz!=pz?vert(pz):hori(S.X));
 if(V_){let z=pz;if(pV){const a=(floor(Z/CEL-.5)+.5)*CEL,b=a+CEL;z=abs(a-Z)+abs(a-S.Z)<abs(b-Z)+abs(b-S.Z)?a:b}return vert(z)}
 if(H_){let x=px;if(!pV){const a=(floor(X/CEL-.5)+.5)*CEL,b=a+CEL;x=abs(a-X)+abs(a-S.X)<abs(b-X)+abs(b-S.X)?a:b}return hori(x)}
 return aV<aH?[cx,Z,20]:[X,cz,20]}
function chasse(c,dt){const s=S,VM=min([16,19.5,23,27][save.level]||16,ST.vmax*.92)*(c.moto?1.12:1),d=Math.hypot(s.X-c.X,s.Z-c.Z);let[x,z,q]=viser(c),Hd=atan2(x-c.X,-(z-c.Z)),err=ecart(Hd-c.H),obj=vuDe(c)&&d<34?clamp(s.v+(d-5.2)*.9,0,VM):VM;
 obj=min(obj,sqrt(80+11*max(0,q-MAP.half)));const hx=sin(c.H),hz=-cos(c.H);
 for(const k of polVeh()){if(k==c)continue;const a=k.X-c.X,b=k.Z-c.Z,u=a*hx+b*hz,w=-a*hz+b*hx;if(u>0&&u<17&&abs(w)<2.1){const L=w>0?-1:1;err+=L*(1-u/20)*.42;if(u<c.len+k.len+1.2)obj=min(obj,k.v*.8+2)}if(abs(u)<c.len+k.len-.4&&abs(w)<1.75){const L=(w>0?-1:1)*(1.75-abs(w))*min(1,6*dt);c.X-=hz*L;c.Z+=hx*L}}
 if(d>9)obj=max(3.2,obj*clamp(1.12-abs(err)*.75,.22,1));c.v+=clamp(obj-c.v,-11*dt,(5.2+save.level+(c.moto?2:0))*dt);const wm=c.v>.6?min(2.3,15/max(c.v,4)):0,om=clamp(err*3.2,-wm,wm);c.om=om;c.H+=om*dt;c.X+=sin(c.H)*c.v*dt;c.Z-=cos(c.H)*c.v*dt;
 // jamais dans un immeuble ni sur les voitures garées
 const i=Math.round(c.X/CEL),j=Math.round(c.Z/CEL),B=CEL/2-MAP.half+.4,a=c.X-i*CEL,b=c.Z-j*CEL;if(abs(a)<B&&abs(b)<B){const ox=B-abs(a),oz=B-abs(b);ox<oz?c.X+=Math.sign(a)*min(ox,7*dt+ox*.2):c.Z+=Math.sign(b)*min(oz,7*dt+oz*.2)}}
const polTous=[];function polVeh(){polTous.length=0;for(const k of cars)if(k.on)polTous.push(k);for(const k of POL.l)if(k.on)polTous.push(k);return polTous}
function polPlace(c,i,j,d,ch){Object.assign(c,{i,j,d,p:MAP.half+rnd()*(CEL-2*MAP.half-12),t:0,v:ch?15:7,v0:8.5,ex:0,ez:0,ch:false});poseV(c);const D_=Math.hypot(c.X-S.X,c.Z-S.Z);if(D_<62||D_>230||D_<120&&memeRue(c.X,c.Z,S.X,S.Z,2)||cars.some(k=>k.on&&Math.hypot(k.X-c.X,k.Z-c.Z)<11))return 0;c.on=c.o.visible=true;c.ch=!!ch;return 1}
function polSpawn(ch){let n=0;const nb=ch?POL.et<2?1:POL.et<3?2:3:3,c=POL.l.find(c=>!c.on&&!c.fixe&&(c.moto?ch&&POL.et>=3:++n<=nb));if(!c)return;const f=ch?1.5:0,a=Math.round(S.X/CEL-.5+sin(S.H)*f)+floor(rnd()*5)-2,b=Math.round(S.Z/CEL-.5-cos(S.H)*f)+floor(rnd()*5)-2;polPlace(c,a,b,floor(rnd()*4),ch)}
const alerte=()=>{POL.on=true;POL.t=POL.perdu=POL.pris=0;POL.ch=max(1,POL.ch);POL.et=0;say('Police ! Sème-la ou cache-toi dans un parking couvert',2.4);buzz([80,60,80]);for(const c of POL.l)if(c.on&&Math.hypot(c.X-S.X,c.Z-S.Z)<150)c.ch=true};
/* un pas de simulation ; renvoie 1 si la partie s'arrête */
function police(dt,jeu){if(mode=='home'||!polVille()){for(const c of POL.l)if(c.on){c.on=false;c.o.visible=false}POL.on=false;return 0}if(POL.ville!=MAP.free)polInit();if(!POL.mo&&jeu)polMotos();helico(dt,jeu);const s=S,cy=cycle();let act=0,vu=false,pres=99,proche=false;
 for(const c of POL.l.slice()){if(!c.on)continue;if(!c.fixe)act++;const d=Math.hypot(c.X-s.X,c.Z-s.Z);if(!c.fixe&&d>CEL*(c.ch?3.4:2.9)){c.on=c.o.visible=false;continue}
  if(c.fixe);else if(c.ch&&jeu)chasse(c,dt);else if(c.ch){c.v+=clamp((d>7?min(9,d-6):0)-c.v,-12*dt,4*dt);const e=ecart(atan2(s.X-c.X,-(s.Z-c.Z))-c.H);if(c.v>.5)c.H+=clamp(e*2,-1.5,1.5)*dt;c.X+=sin(c.H)*c.v*dt;c.Z-=cos(c.H)*c.v*dt}
  else{const hx=sin(c.H),hz=-cos(c.H);let lib=99;for(const k of polVeh()){if(k==c)continue;const u=k.X-c.X,w=k.Z-c.Z,q=u*hx+w*hz;if(q>0&&q<16&&abs(-u*hz+w*hx)<1.7)lib=min(lib,q-c.len-k.len)}{const u=s.X-c.X,w=s.Z-c.Z,q=u*hx+w*hz;if(q>0&&q<14&&abs(-u*hz+w*hx)<1.6)lib=min(lib,q-3.2)}
   const st=CEL-MAP.half-5-c.len-c.p;if(st>-.6&&st<14&&cy[c.d%2]!='v')lib=min(lib,st);c.v+=clamp(min(c.p>CEL-MAP.half&&c.t?5:c.v0,max(0,(lib-1)*.9))-c.v,-9*dt,2.6*dt);c.p+=c.v*dt;const d0=c.d;poseV(c);c.ex*=1-min(1,1.6*dt);c.ez*=1-min(1,1.6*dt);
   // la ronde revient souvent vers le quartier du joueur
   if(c.p==MAP.half&&rnd()<.6){let b=0,bd=1e9;for(const t of[0,1,-1]){const q=(c.d+t+4)%4,[x,z]=nod(c.i+VDX[c.d]+VDX[q],c.j+VDZ[c.d]+VDZ[q]),e=Math.hypot(x-s.X,z-s.Z);if(e<bd){bd=e;b=t}}c.t=b}c.X+=c.ex;c.Z+=c.ez}
  if(!jeu)continue;const v_=vuDe(c);if(!POL.on&&v_&&d<58)proche=true;if(c.fixe){if(v_)vu=true}else if(c.ch){vu=vu||v_;pres=min(pres,d)}else if(POL.on&&d<70&&v_)c.ch=true;else if(!POL.on&&POL.repos<=0&&(d<13||d<36&&v_)){c.ch=true;alerte()}
  // contact
  const hx=sin(c.H),hz=-cos(c.H),bx=s.X+sin(s.H)*.55-c.X,bz=s.Z-cos(s.H)*.55-c.Z,la=bx*hx+bz*hz,lb=-bx*hz+bz*hx;if(abs(la)<c.len+.5&&abs(lb)<(c.lg||1.2)&&s.Y<1.4){const rx=sin(s.H)*s.v-hx*c.v,rz=-cos(s.H)*s.v-hz*c.v,av=cos(c.H-s.H);if(Math.hypot(rx,rz)>7.5){c.dir=av<-.5?-1:1;crash(c.fixe?'Dans le barrage':av<-.5?'Choc frontal avec la police':'Percuté par la police',c);return 1}
   const e=lb>0?1:-1,m=(c.lg||1.2)-abs(lb),k=c.len+.5-abs(la);if(k<m){const g=la>0?1:-1;s.X+=hx*g*k;s.Z+=hz*g*k;if(g>0)c.v=min(c.v,s.v*.8);else s.v=min(s.v,c.v*.8)}else{s.X+=-hz*e*m;s.Z+=hx*e*m;s.v*=.985}if(!(POL.cho>tt)){POL.cho=tt+.5;POL.ch=min(5.4,POL.ch+.25);shake=max(shake,.18);thud(.6)}}}
 if(!jeu)return 0;if(POL.on&&POL.et>=5&&POL.he&&POL.he.visible&&!POL.abri&&POL.hel>4)vu=true;brigade(dt,POL.on?vu:proche&&POL.repos<=0);if(!POL.on&&POL.ch>.5&&proche&&POL.repos<=0){for(const c of POL.l)if(c.on&&vuDe(c)&&!c.fixe)c.ch=true;POL.ch+=.9;alerte()}POL.repos-=dt;POL.vu=vu;
 if(!POL.on){if(act<(TOUCH?1:2)&&rnd()<dt*2.5)polSpawn();return 0}
 POL.t+=dt;if((POL.n1-=dt)<0&&act<min(POL.l.length,[1,1,2,3,4,5][POL.et])&&rnd()<.1){POL.n1=.4;polSpawn(1)}
 POL.duree=PDUR[max(0,POL.et-1)];POL.perdu=vu?max(0,POL.perdu-dt*2.2):POL.perdu+dt*(POL.abri?1.8:1);POL.pris=pres<7.2&&s.v<9&&!s.air?POL.pris+dt*(s.v<3?1:.28):max(0,POL.pris-dt*.8);
 if(POL.perdu>POL.duree){seme();return 0}
 if(POL.pris>2){arrete();return 1}return 0}
/* fin de partie sans chute : la moto s'arrête, la police reste à côté */
function arrete(){const s=S;s.score+=s.pot;s.pot=0;s.lost=0;mode='arret';tk.clear();s.over=0;s.crash={why:'Arrêté par la police',am:amende()};release();$('hud').classList.add('cr');$('pol').hidden=true;say('Arrêté !',2.2);thud(.8)}
function arretStep(dt){const s=S;s.over+=dt;s.thr=0;s.v*=1-min(1,3*dt);s.th*=1-min(1,5*dt);s.w=0;s.X+=sin(s.H)*s.v*dt;s.Z-=cos(s.H)*s.v*dt;trafic(dt,0);if(s.over>2.3&&$('end').hidden)finish()}
/* ---------- image, plan, bandeau ---------- */
function polDraw(){const v=MAP.free&&MAP.free!='mx'&&!inStudio();if(v&&save.pol){if(!comi||comi.ville!=MAP.free||comi.tm!=TM)posteFait();const[i,j]=posteP();comi.position.set(i*CEL,0,j*CEL);comi.visible=Math.hypot(i*CEL-S.X,j*CEL-S.Z)<CEL*3.2}else if(comi)comi.visible=false;
 POL.l.forEach((c,k)=>{c.o.visible=!!(c.on&&v);if(c.o.visible){if(c.moto){const p=clamp(-(c.om||0)*c.v*.075,-.6,.6);c.pen+=(p*-1-c.pen)*.12;c.o.met(c.X,sol(c.X,c.Z),c.Z,c.H,c.pen,0,c.v/60)}else{c.o.position.set(c.X,0,c.Z);c.o.rotation.set(0,-c.H,0)}polFeux(c.o,c.ch||c.fixe,k*1.3)}});
 const e=$('pol'),on=POL.on&&mode=='play';if(e.hidden==on)e.hidden=!on;if(on){const p=POL.pris>.25;$('polE').textContent='★'.repeat(max(1,POL.et))+'☆'.repeat(5-max(1,POL.et));$('polT').textContent=p?'Fonce !':POL.vu?'Repéré':POL.abri?'Caché':'Hors de vue';$('polB').style.transform=`scaleX(${clamp(p?POL.pris/2:POL.perdu/POL.duree,0,1)})`;e.classList.toggle('ar',p);e.style.setProperty('--pf',PFEU[floor(tt*3)%2])}}
function polPlan(x){{const a=Math.round(S.X/CEL),b=Math.round(S.Z/CEL);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(planque(a+i,b+j)){x.save();x.translate((a+i)*CEL,(b+j)*CEL);x.rotate(S.H);x.fillStyle='#22a565';x.fillRect(-14,-14,28,28);x.fillStyle='#fff';x.font='800 24px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('C',0,1);x.restore()}}if(POL.bar){x.fillStyle='#ff8a3c';x.beginPath();x.arc(POL.bar.X,POL.bar.Z,11,0,7);x.fill()}const[i,j]=posteP(),px=i*CEL,pz=j*CEL;if(!save.pol)return;x.fillStyle='#3f74ff';x.fillRect(px-13,pz-13,26,26);x.save();x.translate(px,pz);x.rotate(S.H);x.fillStyle='#fff';x.font='800 24px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('P',0,1);x.restore();for(const c of POL.l)if(c.on){x.fillStyle=c.ch?PFEU[floor(tt*5)%2]:'#6f9bff';x.beginPath();x.arc(c.X,c.Z,c.ch?9:7,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke()}}
/* sirène : deux tons à Paris, montée et descente à New York, dosée selon la distance */
function sirene(on,n){let e=eng.si;const act=on&&POL.on&&MAP.free;if(!e){if(!act)return;const o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),h=ac.createGain();o.type='square';o2.type='triangle';h.gain.value=.5;f.type='bandpass';f.frequency.value=950;f.Q.value=.7;g.gain.value=0;o.connect(h).connect(f);o2.connect(f);f.connect(g).connect(eng.out);o.start();o2.start();e=eng.si={o,o2,g}}
 let d=1e9;if(act)for(const c of POL.l)if(c.on&&c.ch)d=min(d,Math.hypot(c.X-S.X,c.Z-S.Z));e.g.gain.setTargetAtTime(d<400?.15/(1+(d/22)**1.6):0,n,.06);if(!act)return;const h=MAP.free=='newyork'?560+780*(.5-.5*cos(tt*(d<25?7:1.5))):floor(tt/.52)%2?580:435;for(const q of[e.o,e.o2])q.frequency.setTargetAtTime(h,n,MAP.free=='newyork'?.03:.006)}
