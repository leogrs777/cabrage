'use strict';
// Réalisme : température du pneu arrière et du moteur, freins mouillés, vent dans le casque, souffle des véhicules croisés
const CHA={pn:.35,mo:.5,fw:0,id:'',ap:-1,am:-1,dl:0,vm:.02};
/* moteurs refroidis par air : ni radiateur ni ventilateur */
const AIR_=['xt500','stunt','booster','zip','m103','grom'];
/* sur sol dur, un pneu froid accroche moins, un pneu brûlant devient gras */
const muPneu=()=>{if(LOOSE()||mode=='home'||ST.fus)return 1;const k=[0,.05,.10,.15][save.level],t=CHA.pn;return 1-k*clamp((.62-t)/.42,0,1)-k*.8*clamp((t-1.08)/.2,0,1)};
/* moteur trop chaud : il perd un peu de force */
const forceCh=()=>mode=='home'||ST.fus?1:1-[0,.04,.10,.16][save.level]*clamp((CHA.mo-1.02)/.2,0,1);
/* disques mouillés : le premier instant de freinage mord moins, puis ils sèchent */
function freinEau(u,dt){const c=CHA;if(!save.rain||FLOC()){c.fw=max(0,c.fw-dt*.5);return 1}c.fw=clamp(c.fw+(u>.08?-2.6*u:.22)*dt,0,1);return 1-[0,.15,.28,.40][save.level]*c.fw}
/* vent dans le casque, seulement en vue pilote */
const ventCasque=()=>mode=='play'&&save.cam==2?lerp(.6,1.9,visA):1;
const avise=(t,c)=>{if(CHA.dl>0||TU.on)return;CHA.dl=5;say(t,1.8);if(c)buzz(25)};
function realPas(dt){fusPas(dt);const c=CHA,s=S,b=BK();if(ST.fus){c.mo=min(c.mo,.9);c.pn=.8;c.id=b.id;return}c.dl=max(0,c.dl-dt);if(c.id!=b.id){c.id=b.id;c.pn=.35;c.mo=.5;c.ap=c.am=-1;c.fw=0}
 const sol=!s.air,eau=save.rain?1.8:1;
 // pneu : il chauffe en roulant, surtout quand il patine ou glisse ; la pluie le refroidit
 c.pn=clamp(c.pn+(sol?.0012*min(25,s.v)+.008*min(15,s.slip)+.0035*s.v*abs(s.sly)+.003*(s.blq||0)*s.v:0)*dt/(save.rain?1.5:1)-.018*eau*(1+.03*s.v)*(c.pn-.15)*dt,.15,1.35);
 // moteur : la charge le chauffe, l'air de la route le refroidit ; cabrée, le radiateur prend moins d'air
 const air=AIR_.includes(b.id)||b.elec,cab=clamp(s.th/.8,0,1);c.ve=!air&&(b.route||b.scoot)&&(c.mo>.95||c.ve&&c.mo>.85)?1:0;
 c.mo=clamp(c.mo+.5*((s.stall>0?0:.012+.07*s.thr*min(1,s.rpm))-(.012+.0024*s.v*clamp(40/ST.vmax,1,2.6)*(1-.25*cab)+.03*c.ve)*eau**.5*c.mo)*dt,.1,1.3);
 if(!LOOSE()){const e=c.pn<.5?0:c.pn>1.1?2:c.pn>.65&&c.pn<1.02?1:c.ap;if(e!=c.ap){if(c.ap>=0&&s.d>5&&save.level)e==1&&c.ap==0?avise('Pneu arrière chaud : il accroche mieux'):e==2&&avise('Pneu arrière brûlant : il glisse',1);c.ap=e}}
 const m=c.mo>1.04?1:c.mo<.9?0:c.am;if(m!=c.am){if(m==1&&save.level)avise(b.elec?'Moteur électrique trop chaud : laisse-le souffler':'Moteur trop chaud : roule un peu pour le refroidir',1);c.am=m}
 if(c.mo>1.12&&!b.elec&&!air&&rnd()<dt*9)puff(V(P.x+sin(P.h)*.45,P.y+.75,P.z-cos(P.h)*.45),V(0,1.1,0),1,'smoke',.8);
 // souffle d'un véhicule qu'on croise ou qu'on double
 if(s.v>6&&save.level){const cn=cos(s.H||0),sn=sin(s.H||0);for(const q of cars){if(!q.on){q.lo=0;continue}let av,la,vr;if(MAP.free){const x=q.X-s.X,z=q.Z-s.Z;la=x*cn+z*sn;av=x*sn-z*cn;vr=s.v-abs(q.v||0)*cos((q.H||0)-(s.H||0))}else{la=q.lat-s.lat;av=q.s-s.s;vr=s.v-abs(q.v||0)*q.dir}
   if(q.lo>0&&av<=0&&av>-6&&abs(la)<5&&vr>7){const f=min(1.5,vr/32*(q.truck?1.9:1)*2.2/max(1.6,abs(la)));s.phv-=Math.sign(la||1)*f*.75;noise(q.truck?420:750,.28,min(.4,.2*f));buzz(8)}q.lo=av}}
 // visière ouverte et vite : le vent secoue la tête
 if(save.cam==2&&visA>.5&&s.v>24)shake=max(shake,.022*min(1,(s.v-24)/16))}
/* ventilateur du radiateur, et vent */
function sonReal(on,n){let v=eng.vr;if(!v){if(!CHA.ve)return;v=eng.vr=ventile('bandpass',920,3.2)}v.g.gain.setTargetAtTime(on&&CHA.ve?.10*(1-.6*clamp(S.v/20,0,1)):0,n,.5)}
