'use strict';
/* Passager : un deuxième vrai pilote assis derrière, accroché à la taille. Il pèse, il recule le centre de gravité et il bouge avec du retard. */
save.pas=save.pas|0;
const PAS={g:null,cle:'',p:0,v:0,la:0,lv:0,cr:0,t:0,nx:4,env:0,dit:0},PASKG=62,pasOn=()=>!!save.pas&&!CRS.on&&!!REAL[save.bike]&&!!RIG&&!RIG.quad;
/* moto chargée : plus lourde, moins vive, et elle bascule plus tôt */
const statsJeu=()=>{const s=stats();if(!pasOn())return s;const m0=s.m,b=BK();s.m+=PASKG;s.bal-=.075*clamp(190/s.m,.5,1.15);s.g*=1-.10*clamp(150/m0,.5,1.1);s.steer*=.90;if(s.la)s.la*=.93;s.brake*=lerp(.86,.95,clamp((s.kg-90)/150,0,1));return s};
let pasM=null;
function pasMat(){if(pasM)return pasM;const c=(n,col)=>{const m=RM[n].clone();m.skinning=true;m.map=null;m.color.copy(C(col));m.needsUpdate=true;return m};pasM={doudoune:c('doudoune','#2b2f36'),pantalon:c('pantalon','#1c2230'),coque:null};return pasM}
function pasFait(){const cle=[save.bike,save.wear.style,save.wear.tai,save.wear.car].join();if(PAS.g&&PAS.cle==cle)return;PAS.cle=cle;if(PAS.g){PAS.g.parent&&PAS.g.parent.remove(PAS.g)}
 const R0=RIG,w0={...wt},s0={thr:S.thr,brk:S.brk,ph:S.ph,th:S.th,v:S.v},c0={...CO},f0=footD,p0={...PIL},rp=rider.position.clone(),rs=rider.scale.clone(),hh=headG.visible,g=new T.Group(),q=new T.Group();
 try{for(const k in wt)wt[k]=0;footD=0;Object.assign(S,{thr:0,brk:0,ph:0,th:0,v:8});Object.assign(CO,{x:0,y:0,a:0,deb:0,T:.95,W:.95});Object.assign(PIL,{yaw:.0,sal:0,poi:0,pG:0,pD:0});
  const h=R0.hip,k=clamp(R0.k||1,.7,1.2);RIG=Object.assign({},R0,{vif:null,route:0,quad:false,hip:V(h.x-.325*k,h.y+.055,0),seat:V(R0.seat.x-.325*k,R0.seat.y+.07,0),peg:V(R0.peg.x-.24*k,R0.peg.y+.10,.235),grip:V(h.x+.05,h.y+.18,.15)});pose(.72,0,0,0,0);
  const bo=[],inv=[],M=pasMat();let sk=null;
  for(const o of rider.children){if(!o.isSkinnedMesh||(TEN_.fp||[]).includes(o))continue;if((SKM.maillot||[]).includes(o))continue;const dou=(SKM.doudoune||[]).includes(o),pan=(SKM.pantalon||[]).includes(o);if(!dou&&!o.visible)continue;
   if(!sk){for(const b of o.skeleton.bones){const n=new T.Bone();n.matrixAutoUpdate=false;n.matrix.copy(b.matrix);g.add(n);bo.push(n)}sk=new T.Skeleton(bo,o.skeleton.boneInverses.map(m=>m.clone()))}
   const mat=o.material==RM.doudoune||o.material==RM.doudoune.skinned?M.doudoune:o.material==RM.pantalon||o.material==RM.pantalon.skinned?M.pantalon:o.material,n=new T.SkinnedMesh(o.geometry,mat);n.castShadow=true;n.frustumCulled=false;n.bind(sk,o.bindMatrix);g.add(n)}
  // la tête : mêmes pièces, casque noir satiné, sans stickers
  headG.visible=true;const t=headG.clone(true);if(!M.coque){M.coque=RM.coque.clone();M.coque.map=null;M.coque.color.copy(C('#17191d'));M.coque.roughness=.34;M.coque.needsUpdate=true}
  {const src=[],dst=[];headG.traverse(o=>src.push(o));t.traverse(o=>dst.push(o));src.forEach((o,i)=>{if(HP.arai_stk.includes(o))dst[i].visible=false;if(o.material==RM.coque||o.material==RM.casque)dst[i].material=M.coque})}
  const to=new T.Group();to.position.copy(torso.position);to.rotation.copy(torso.rotation);to.add(t);g.add(to);PAS.tete=t;PAS.tz=t.rotation.z;
  q.position.copy(rider.position);g.scale.copy(rider.scale);q.add(g);q.traverse(o=>{if(o.isMesh)o.userData.pr=1});PAS.g=q;PAS.y0=q.position.y;
 }finally{RIG=R0;Object.assign(wt,w0);Object.assign(S,s0);Object.assign(CO,c0);Object.assign(PIL,p0);footD=f0;rider.position.copy(rp);rider.scale.copy(rs);headG.visible=hh}pitch.add(PAS.g)}
/* un pas de simulation : il part en arrière à l'accélération, en avant au freinage, et gigote de temps en temps */
function pasPas(dt){const p=PAS,s=S;if(!pasOn()){p.p=p.v=p.la=p.env=0;return 0}
 const but=clamp((s.ax||0)*.016+s.w*.10+s.th*.10,-.20,.26)+p.env;p.v+=((but-p.p)*46-p.v*7.5)*dt;p.p=clamp(p.p+p.v*dt,-.28,.34);
 p.lv+=((-(s.ph||0)*.35+(p.cote||0)-p.la)*30-p.lv*7)*dt;p.la=clamp(p.la+p.lv*dt,-.4,.4);
 if((p.nx-=dt)<0){p.nx=3.5+rnd()*5;const r=rnd();if(s.th>.3&&r<.75){p.env=r<.4?.13:-.12;p.cote=(rnd()-.5)*.3;if(!(p.dit>tt)){p.dit=tt+7;say(p.env>0?'Ton passager se penche en arrière !':'Ton passager se colle à toi',1.3,1)}}else p.env=p.cote=0}else if(p.nx<2.4)p.env*=1-min(1,3*dt),p.cote=(p.cote||0)*(1-min(1,3*dt));
 return s.th>.02?p.p*2.6:0}
function pasDraw(){const on=pasOn()&&mode!='crash'&&(!!MODELS.pilote);if(!on||ANI.pil||mode=='home'&&ANI.tourne){if(PAS.g)PAS.g.visible=false;return}pasFait();if(PAS.g.parent!=pitch)pitch.add(PAS.g);const g=PAS.g,home=mode=='home',fpv=save.cam==2&&!home&&mode!='revoir'&&mode!='photo';g.visible=!fpv&&rider.visible;
 const p=home?0:PAS.p;g.rotation.set(home?0:PAS.la*.6,0,p*.75-S.th*.20);g.position.y=PAS.y0+(home?0:(CO.y||0)*1.2);PAS.tete.rotation.z=PAS.tz-p*.6-S.th*.35;PAS.tete.rotation.y=home?.35:.28*sin(tt*.7)}
