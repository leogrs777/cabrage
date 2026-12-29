// Pilote vivant : visage et regard, plis des vêtements, tenue de cross de marque, gestes et enchaînements en douceur
const PIL={yaw:0,yT:0,sal:0,salT:0,poi:0,poiT:0,pG:0,pD:0,cli:1.5,ferme:0,oeil:[],pau:[],sc:0,rep:0,arr:0};
/* ---------- plis : creusés là où le tissu se casse vraiment (hanche, genou, cheville, coude, taille) ---------- */
const bosse=(x,c,l)=>Math.exp(-(((x-c)/l)**2)),pli=(x,w)=>{const q=x+w,f=q-Math.floor(q);return 1-abs(f*2-1)**1.7};
const PLIP=surf(TOUCH?512:1024,4.2,(u,v)=>{const L=u>=.5?1:0,s=(u-L*.5)*1.12,t=v,a=2*PI*s,w=fb(u,v,6,9,4),w2=fb(u+.37,v*.6,11,7,3),g=vn(u*400,v*400,400,3)*.012;
 const der=.5-.5*cos(a-2*PI*.25),dev=1-der,h=(pli(t*9,w*1.6+.18*sin(a))*.55*bosse(t,.03,.10)+pli(t*13+.16*sin(a),w*1.5)*.62*der*bosse(t,.52,.10)+pli(t*7,w*2.2+.25*sin(a+1))*.30*bosse(t,.30,.16)+pli(t*15,w*1.7+.2*cos(a))*.72*bosse(t,.93,.10)+pli(t*8,w2*2.6)*.24*bosse(t,.75,.12)),
  so=dev*bosse(t,.435,.035)*(.5+.5*cos(t*2*PI*88))*.20,co=-.42*(Math.exp(-(((s-.405)/.0045)**2))+Math.exp(-(((s-.592)/.0045)**2)))*(t>.03&&t<.97?1:0);
 return[.35+h*.42+so+co*.5+g+(fb(u,v,40,40,2)-.5)*.02,255,255,255,1]}).normalMap;
const PLIM=surf(TOUCH?512:1024,3.8,(u,v)=>{const g=vn(u*420,v*420,420,5)*.012,w=fb(u,v,7,7,4);let h;if(u<.71){const s=u*1.6,z=v*.70-.13,a=2*PI*s,fl=abs(sin(a-PI/2))**2;
   h=pli(z*17,w*1.8+.35*sin(2*a))*.75*bosse(z,-.02,.075)+pli(z*9+s*5,w*1.9)*.34*(1-fl*.4)*bosse(z,.17,.10)+pli(z*10-s*6,w*2.1)*.42*bosse(z,.40,.06)*abs(sin(a))+pli(s*22,w*2)*.16*bosse(z,.10,.12)}
  else{const t=(v>.5?v-.52:v)/.48,a=(u-.72)*2*PI*4;h=pli(t*11,w*1.8+.2*sin(a))*.60*bosse(t,.52,.13)+pli(t*8,w*2+.3*sin(a))*.45*bosse(t,.08,.10)+pli(t*7+u*6,w*2.2)*.24*bosse(t,.30,.14)+pli(t*18,w*1.5)*.55*bosse(t,.93,.07)}
 return[.35+h*.42+g,255,255,255,1]}).normalMap;
for(const[n,t]of[['pantalon',PLIP],['maillot',PLIM]])for(const m of[RM[n],RM[n]&&RM[n].skinned,RM[n+'_s']])if(m){m.normalMap=t;m.normalScale.set(1,1);m.needsUpdate=true}
/* ---------- yeux ---------- */
{const o=(HP.visage||[]).find(o=>o.material==RM.oeil),ir=(HP.visage||[]).find(o=>o.material==RM.iris);if(o){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,r=(b.max.x-b.min.x)/2,cx=(b.max.x+b.min.x)/2,cy=(b.max.y+b.min.y)/2,cz=b.max.z-r;if(ir){headG.remove(ir);HP.visage.splice(HP.visage.indexOf(ir),1)}
 const ti=tex(16,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#050403');g.addColorStop(.40,'#050403');g.addColorStop(.45,'#6b4526');g.addColorStop(.78,'#4a2d17');g.addColorStop(.92,'#1d1009');g.addColorStop(1,'#e9e6e2');x.fillStyle=g;x.fillRect(0,0,16,64)}),mi=std({color:'#fff',roughness:.08});mi.map=ti;RM.oeil.roughness=.12;RM.oeil.vertexColors=false;RM.oeil.color.copy(C('#dfdcd7'));RM.oeil.needsUpdate=true;
 const Gi=new T.SphereGeometry(r*1.012,22,8,0,PI*2,0,.50).rotateZ(-PI/2),Gp=new T.SphereGeometry(r*1.10,22,10,0,PI*2,0,PI/2),Gc=new T.SphereGeometry(r*1.115,22,3,0,PI*2,PI/2-.10,.10),mp=std({color:'#a9744f',roughness:.6}),mc=std({color:'#15100d',roughness:.9});mp.side=mc.side=T.DoubleSide;
 for(const s of[-1,1]){const E=new T.Group();E.position.set(cx,cy,s*cz);const i=new T.Mesh(Gi,mi);E.add(i);const h=new T.Group(),l=new T.Mesh(Gp,mp),c=new T.Mesh(Gc,mc);h.add(l,c);const d=new T.Mesh(Gp,mp);d.rotation.x=PI;d.rotation.z=-.40;d.rotation.order='ZXY';E.add(h,d);h.rotation.z=.30;
  const S_=new T.Group();for(let k=0;k<11;k++){const q=k/10,b_=new T.Mesh(new T.BoxGeometry(.0022,.0040*(1-.55*q),.0042),mc);b_.position.set(.0135-.010*q*q,.0180+.0026*sin(q*PI*.85),s*(-.0135+.029*q));b_.rotation.x=s*(.5-q*.9);S_.add(b_)}E.add(S_);
  headG.add(E);HP.visage.push(E);PIL.oeil.push(i);PIL.pau.push(h)}}}
/* ---------- maillot et pantalon de cross de la marque ---------- */
const EQX={yamaha:{a:'#0d38c4',b:'#0a0d16',c:'#ffffff',l:'#35b3ff',s:['MONSTER','GYTR']},honda:{a:'#d2121d',b:'#ffffff',c:'#ffffff',l:'#16306e',s:['HRC','SHOWA']},kawasaki:{a:'#3fbf00',b:'#0c0e10',c:'#ffffff',l:'#0c0e10',s:['RACING','KX']},suzuki:{a:'#ffd400',b:'#10339a',c:'#10339a',l:'#e2231a',s:['ECSTAR','RM']}};
function crossEquipe(id){const q=EQX[id]||{...EQUIPE[id],s:[EQUIPE[id].s,'EN Y']},n=EQUIPE[id].t,F='"Arial Black",Arial,sans-serif',W1=640,yT=z=>1024-(z+.13)/.70*1024,dk=lum(q.b)>.5?q.l:q.b;
 const W_=(x,s,X,Y,h,c,wm,bord)=>{x.save();x.textAlign='center';x.textBaseline='middle';x.font=`italic 900 ${h}px ${F}`;const k=min(1,wm/x.measureText(s).width);x.translate(X,Y);x.scale(k,1);if(bord){x.lineJoin='round';x.lineWidth=h*.16;x.strokeStyle=bord;x.strokeText(s,0,0)}x.fillStyle=c;x.fillText(s,0,0);x.restore()},poly=(x,c,p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
 const grain=(x,X,Y,W,H,c)=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.strokeStyle=c;x.lineWidth=5;for(let i=-H;i<W;i+=17){x.beginPath();x.moveTo(X+i,Y+H);x.lineTo(X+i+H*.6,Y);x.stroke()}x.restore()};
 for(const k of['maillot','pantalon'])RM[k].map?.dispose();
 RM.maillot.map=tex(1024,1024,x=>{x.fillStyle=q.a;x.fillRect(0,0,1024,1024);x.save();x.beginPath();x.rect(0,0,717,1024);x.clip();for(const o of[-W1,0,W1]){
   const g=x.createLinearGradient(0,yT(.34),0,yT(-.13));g.addColorStop(0,dk+'00');g.addColorStop(1,dk+'ff');x.fillStyle=g;x.fillRect(o,yT(.34),W1,yT(-.13)-yT(.34));grain(x,o,yT(.22),W1,yT(-.13)-yT(.22),'rgba(0,0,0,.14)');
   for(const s of[0,.5,1]){const X=o+s*W1;poly(x,q.b,[[X-26,yT(.44)],[X+26,yT(.44)],[X+92,yT(.10)],[X+58,yT(-.13)],[X-58,yT(-.13)],[X-92,yT(.10)]]);poly(x,q.l,[[X+26,yT(.40)],[X+38,yT(.40)],[X+104,yT(.10)],[X+92,yT(.10)]]);poly(x,q.l,[[X-26,yT(.40)],[X-38,yT(.40)],[X-104,yT(.10)],[X-92,yT(.10)]])}
   for(const s of[.25,.75]){const X=o+s*W1;poly(x,q.c,[[X-120,yT(.445)],[X,yT(.395)],[X+120,yT(.445)],[X+120,yT(.432)],[X,yT(.380)],[X-120,yT(.432)]]);poly(x,dk,[[X-60,yT(-.13)],[X-14,yT(.075)],[X+14,yT(.075)],[X+60,yT(-.13)]])}
   const B=o+.25*W1,A=o+.75*W1,e=lum(q.a)>.4?'#0b0d12':'#0b0d12';W_(x,n,B,yT(.345),64,q.c,226,lum(q.a)>.4?null:e);W_(x,save.num||'7',B,yT(.215),158,q.c,190,lum(q.c)>.5?e:'#ffffff');if(save.pseudo)W_(x,save.pseudo.toUpperCase(),B,yT(.105),36,'#ffffff',170,e);
   W_(x,n,A,yT(.285),66,q.c,188,lum(q.a)>.4?null:e);W_(x,q.s[0],A,yT(.215),34,lum(dk)>.4?'#101316':'#ffffff',150);W_(x,q.s[1],A,yT(.02),30,'#ffffff',90);x.fillStyle='#0b0d12';x.fillRect(o,yT(.492),W1,16)}x.restore();
  for(const y0 of[1024,492]){const Y=t=>y0-t*492;x.save();x.beginPath();x.rect(727,y0-492,297,492);x.clip();x.fillStyle=q.a;x.fillRect(727,y0-492,297,492);for(const o of[-256,0,256]){const X=865+o;poly(x,q.b,[[X-128,Y(.40)],[X,Y(.27)],[X+128,Y(.40)],[X+128,Y(1)],[X-128,Y(1)]]);poly(x,q.l,[[X-128,Y(.375)],[X,Y(.245)],[X+128,Y(.375)],[X+128,Y(.345)],[X,Y(.215)],[X-128,Y(.345)]]);grain(x,X-128,Y(1),256,120,'rgba(128,128,128,.16)');
    x.save();x.translate(X,Y(.62));x.rotate(y0==492?-PI/2:PI/2);if(y0==492)x.scale(1,-1);W_(x,n,0,0,46,lum(q.b)>.5?q.a:'#ffffff',190);x.restore()}x.fillStyle='#0b0d12';x.fillRect(727,Y(1),297,20);x.restore()}});
 RM.pantalon.map=tex(1024,1024,x=>{const P0=lum(q.b)>.5?q.l:q.b,Y=t=>1024-t*1024;x.fillStyle=P0;x.fillRect(0,0,1024,1024);for(const L of[0,512])for(const o of[-457,0,457]){x.save();x.beginPath();x.rect(L,0,512,1024);x.clip();const X=s=>L+o+s*457,p=(c,...r)=>poly(x,c,r.map(([a,b])=>[X(a),Y(b)]));
   p(q.a,[.36,.03],[.64,.03],[.66,.40],[.58,.56],[.44,.52],[.34,.36]);p(q.l,[.34,.36],[.44,.52],[.58,.56],[.575,.58],[.43,.54],[.325,.375]);p(q.a,[.40,.62],[.56,.66],[.58,.96],[.42,.96]);grain(x,X(.36),Y(.56),X(.66)-X(.36),Y(.30)-Y(.56),'rgba(0,0,0,.13)');
   p('#0a0b0d',[-.13,.86],[.13,.86],[.13,.40],[-.13,.40]);p('#0a0b0d',[.87,.86],[1.13,.86],[1.13,.40],[.87,.40]);p('#0a0b0d',[.66,.47],[.84,.47],[.87,.62],[.82,.78],[.68,.78],[.63,.62]);
   x.strokeStyle='#ffffff16';x.lineWidth=3;for(let i=0;i<9;i++){x.beginPath();x.moveTo(X(.67),Y(.49+i*.012));x.lineTo(X(.83),Y(.49+i*.012));x.stroke()}
   for(const[t,h,s]of[[.27,76,n],[.80,44,q.s[1]]]){x.save();x.translate(X(.5),Y(t));x.rotate(PI/2*(L?-1:1));if(L)x.scale(1,-1);W_(x,s,0,0,h,q.c,t<.5?300:120,lum(q.a)>.4?null:'#0b0d12');x.restore()}x.restore()}});
 for(const n_ of['maillot','pantalon'])for(const m of[RM[n_],RM[n_].skinned,RM[n_+'_s']])if(m){m.map=RM[n_].map;m.color.setRGB(1,1,1);m.needsUpdate=true}}
/* ---------- gestes ---------- */
const adou_=x=>x*x*x*(x*(x*6-15)+10),WTL={};function doux(){for(const k in wt)WTL[k]=adou_(clamp(wt[k],0,1));return WTL}
const saluer=()=>{if(mode=='play'&&!tk.size)PIL.salT=1.15};
function pilote(dt){if(!(dt>0))return;dt=min(dt,.05);const p=PIL,s=S,jeu=mode=='play',app=(a,b,k)=>a+(b-a)*(1-Math.exp(-k*dt)),libre=jeu&&!tk.size&&wt.duo<.05&&wt.hand<.05&&wt.drag<.05;
 // clignement
 if((p.cli-=dt)<0){p.ferme=.15;p.cli=1.6+rnd()*4}p.ferme=max(0,p.ferme-dt);const pf=p.ferme>0?sin(p.ferme/.15*PI):0;for(const h of p.pau)h.rotation.z=lerp(.30,-.52,pf);
 // regard : à l'arrêt il observe, poursuivi il se retourne, sinon il regarde la sortie du virage
 p.rep=s.v<.4&&s.th<.05?p.rep+dt:0;let y=0;if(jeu){if(p.arr)y=2.0;else if(typeof POL!='undefined'&&POL.on&&s.th<.15&&s.v>5&&tt%6.5<.95)y=floor(tt/6.5)%2?1.7:-1.7;else if(p.rep>2.4){const a=p.rep%7;y=a<1.6?-1.05:a<2.2?0:a<3.9?1.0:0}}else if(mode=='home')y=.35*sin(tt*.5);
 p.yaw=app(p.yaw,y,s.v<.4?3.2:7);const g=clamp(s.st*.38+(y-p.yaw)*.5,-.5,.5),gx=.03*sin(tt*1.7)+.02*sin(tt*4.1);for(const i of p.oeil)i.rotation.set(0,-g+gx,.02*sin(tt*1.1));
 // salut aux autres motards, poing levé après un gros wheeling
 if(libre&&VIE.rv&&VIE.rv.o&&VIE.rv.o.visible&&VIE.rv!=p.vu&&Math.hypot(VIE.rv.X-s.X,VIE.rv.Z-s.Z)<16&&s.v>2){p.vu=VIE.rv;saluer()}
 if(jeu&&s.score-p.sc>900&&s.th<.05&&libre)p.poiT=1.3;p.sc=s.score;p.salT=max(0,p.salT-dt);p.poiT=max(0,p.poiT-dt);const ok=libre&&s.brk<.5&&s.th<.25&&!s.air;p.sal=app(p.sal,ok&&p.salT>0?1:0,7);p.poi=app(p.poi,ok&&p.poiT>0&&!p.salT?1:0,8);
 // cross sur terre : la jambe intérieure sort dans les virages appuyés
 const c=jeu&&!BK().route&&!BK().elec&&LOOSE()&&!s.air&&s.th<.08&&s.v>3.5&&s.v<24&&!tk.size?clamp((abs(s.ph)-.16)*7,0,1)*(s.thr<.95||abs(s.sly)>.1?1:.6):0,d=s.ph>0;p.pD=app(p.pD,d?c:0,8);p.pG=app(p.pG,d?0:c,8)}
/* regarder derrière : touche B, ou appui long sur le bouton caméra */
addEventListener('keydown',e=>{if(e.repeat||mode!='play')return;if(e.code=='KeyB')PIL.arr=1;if(e.code=='KeyG')saluer()});addEventListener('keyup',e=>{if(e.code=='KeyB')PIL.arr=0});addEventListener('blur',()=>PIL.arr=0);
{const b=$('bCam');let t=0,lg=0;if(b){b.addEventListener('pointerdown',()=>{lg=0;t=setTimeout(()=>{if(mode=='play'){lg=1;PIL.arr=1}},260)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>{clearTimeout(t);PIL.arr=0});b.addEventListener('click',e=>{if(lg){lg=0;e.stopImmediatePropagation();e.preventDefault()}},true)}}
