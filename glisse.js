// Dérapages : l'adhérence du pneu arrière se partage entre pousser, freiner et tourner
// s.sly = angle entre la moto et sa trajectoire (positif : l'avant pointe à droite) ; s.slr sa vitesse ; s.piv = pivot sur place ; s.blq = roue arrière bloquée
const muSol=()=>SOL().mu*ST.mu*(save.rain?.72:1)*(LOOSE()&&MP().surf!='neige'?.86:1)*metMu()*muPneu();
/* part d'adhérence déjà prise par le virage, 0 à 1 */
const latUse=()=>{const s=S,om=MAP.free?s.om||0:9.81*Math.tan(s.ph)/max(s.v,7)*.9;return clamp(abs(s.v*om)/(muSol()*9.81),0,.95)};
/* adhérence restante pour accélérer, en newtons */
const gripAr=()=>{const s=S,l=latUse();return fusAir()+muSol()*ST.m*9.81*sqrt(1-l*l)*(s.burn?.3:1)*(1-.72*(s.piv||0))};
function glisse(dt,bot){const s=S,lv=save.level,mu=muSol(),dur=!LOOSE(),lat=latUse(),sol_=s.th<.05&&!s.air;if(bot){s.sly=s.slr=s.piv=s.blq=0;return}
 // pivot sur place : guidon braqué, gaz ouverts, sans tirer vers l'arrière
 const veut=sol_&&s.v<3.4&&abs(s.st)>.38&&s.thr>.5&&s.lean<.35&&!(s.stall>0)&&s.cut<=0&&!TU.on?1:0;s.piv=(s.piv||0)+clamp(veut-(s.piv||0),-3.5*dt,5*dt);
 // roue arrière bloquée au frein
 const ser=sol_&&s.v>1.6&&s.brk>.78-(save.rain||!dur?.12:0)&&s.thr<.3&&!s.burn?1:0;s.blq=(s.blq||0)+clamp(ser-(s.blq||0),-7*dt,6*dt);
 const pat=clamp(s.slip/(3.5+s.v*.28),0,1)*(s.air?0:1),dir=clamp(s.ph*1.7+s.st*.45,-1,1),cr_=clamp(1-s.th*3,0,1);
 let but=0;if(!s.air){but=dir*pat*(dur?.62:.85)*(1+.6*lat);if(s.blq>.05){s.ser=(s.ser||0)+dt;but+=s.blq*(clamp(dir*1.5,-1,1)*.62+.13*sin(s.ser*2.6+(s.d||0)*.05))*clamp(s.v/6,0,1)*(1+min(.5,s.ser*.35))}else s.ser=0;but*=cr_}
 const cap_=[.50,.68,.92,1.08][lv];but=clamp(but,-cap_,cap_);const raide=abs(but)>abs(s.sly)?15:22*clamp(.25+s.v/6,.25,1),amo=[9,7.6,6.4,5.6][lv];
 s.slr=(s.slr||0)+((but-s.sly)*raide-s.slr*amo)*dt;s.sly=clamp(s.sly+s.slr*dt,-1.5,1.5);
 // burn : l'avant est tenu, le pneu arrière patine sur place et l'arrière balaie autour de la roue avant ; guidon droit, il serpente un peu
 const bn=s.burn&&sol_?1:0;s.pq=(s.pq||0)+clamp(max(s.piv,bn)-(s.pq||0),-2.2*dt,6*dt);
 if(s.piv>.02||bn){const w=Math.sign(s.st)*s.piv*(1.0+1.9*s.thr*abs(s.st))*(dur?1:1.2)+bn*(1-s.piv)*.32*sin(tt*2.3)*s.thr;s.pw=(s.pw||0)+(w-(s.pw||0))*min(1,6*dt);const mn=(4+13*s.thr)*max(s.piv,bn);if(s.slip<mn)s.slip+=(mn-s.slip)*min(1,7*dt);
  const n=RIG.WB,d=s.pw*dt;if(MAP.free){const a=[sin(s.H),-cos(s.H)];s.H+=d;s.X+=n*(a[0]-sin(s.H));s.Z+=n*(a[1]+cos(s.H))}else{const a=(s.tour||0)+s.sly+(s.yaw||0),b=a+d;s.tour=ecart((s.tour||0)+d);s.s+=n*(cos(a)-cos(b));s.lat+=n*(sin(a)-sin(b))}}else s.pw=0;
 // sur une route tracée, la moto se remet dans l'axe en repartant
 if(!MAP.free&&s.tour&&s.piv<.3)s.tour*=1-min(1,(.8+s.v*.9)*dt);else if(MAP.free)s.tour=0;
 // la glisse use de la vitesse
 const g=abs(sin(s.sly));if(!s.air&&g>.04)s.v=max(0,s.v-g*mu*(dur?4.2:3)*dt);
 // points de glisse
 if(g>.24&&s.v>4&&!s.air&&s.th<.05){s.gl=(s.gl||0)+dt;s.glp=(s.glp||0)+s.v*g*22*L.pts*dt}else if(s.gl){if(s.gl>.7){const p=Math.round(s.glp);s.score+=p;say('Glisse + '+nf(p),1);chime([740,980])}s.gl=s.glp=0}
 if(g>.3&&s.v>5)buzz(6);
 // trop loin : on perd l'arrière. Trop de frein sur l'angle : l'avant se dérobe
 if(!TU.on&&!s.air&&s.v>6){if(abs(s.sly)>[9,1.22,1.0,.90][lv])return crash(s.sly*s.slr>0?'Arrière perdu':'Glissade');if(lv>1&&s.brk>.9&&lat>.62&&sol_){s.avt=(s.avt||0)+dt;if(s.avt>(lv>2?.35:.6))return crash('Avant perdu au freinage')}else s.avt=0}}
