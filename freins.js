'use strict';
// Commandes réelles : une commande n'agit que si le pied ou la main qui la tient est à sa place.
/* moto : frein arrière au pied droit, sélecteur au pied gauche, embrayage à la main gauche, frein avant à la main droite.
   scooter, mobylette et électrique : frein arrière au levier gauche */
const MAIN_AR=b=>!!(b.scoot||b.elec),PRIXFM=3500,aFM=b=>!MAIN_AR(b)&&!!(atel(b).fmA&&atel(b).fm);
const SANS_PD=['stand','gen','gre','can','fla','high','side','sup','cer'],SANS_PG=['knee','un','stand','gen','gre','fla','high','sup','cer'],SANS_MG=['hand','dos','self','duo','cla','cro','cas','chr','cer','drag'],SANS_MD=['duo','cla','cro','cas','chr','cer'];
const loin=(L,s)=>L.some(k=>tk.has(k)||(wt[k+s]||0)>.14);
/* ce qui répond en ce moment : ar et av les deux freins, bv le sélecteur, em l'embrayage */
function commandes(b=BK()){const mg=!loin(SANS_MG,''),pd=!loin(SANS_PD,'>');return{mg,pd,ar:MAIN_AR(b)?mg:pd||aFM(b)&&mg,av:!loin(SANS_MD,'>'),bv:!loin(SANS_PG,'<'),em:mg}}
/* une figure donnée laisse-t-elle le frein arrière ? */
const figFrein=(t,b=BK())=>MAIN_AR(b)?!SANS_MG.includes(t.id):!SANS_PD.includes(t.id)||aFM(b)&&!SANS_MG.includes(t.id);
let dirT=0,CMD=null;const dit=(t,d=1.5)=>{if(dirT>0)return;dirT=2.6;say(t,d);buzz(30)};
/* avant chaque pas : renvoie la part de frein que le pilote peut vraiment demander */
function freinPas(dt,b){const s=S,m=BK(),c=CMD=commandes(m);dirT=max(0,dirT-dt);if(!c.em&&In.c)In.c=0;if(c.bv)s.bvD=0;
 const leve=s.th>.05,k=leve?+c.ar:(c.av?.7:0)+(c.ar?.3:0);
 if(b>.3&&s.v>.5&&!k)dit(MAIN_AR(m)?'Main gauche lâchée : pas de frein arrière':!c.pd&&!c.mg&&aFM(m)?'Ni pied ni main : pas de frein arrière':'Pied droit levé : pas de frein arrière');
 // le frein arrière chauffe quand on le traîne, et mord moins une fois brûlant
 const u=b*k,h0=s.fch||0;s.fch=clamp(h0+(u*s.v*(leve?.0062:.0022)-.045*(1+s.v/22)*h0)*dt,0,1.2);if(h0<.8&&s.fch>=.8)dit('Frein arrière brûlant : il mord moins',1.6);
 return u*freinEau(u,dt)*(1-.45*clamp((s.fch-.7)/.35,0,1))}
/* debout, on prend le vent ; allongé, moins */
const vent=()=>1+.42*(wt.stand+wt.fla)+.18*(wt.gen+wt.un+wt.knee)+.25*(wt.duo+wt.chr)-.16*wt.sup-.10*wt.cer;
/* équilibre : trop lent sans les mains, ou debout sur une selle mouillée */
function equilibre(dt){const s=S;
 /* roue posée, gaz demandés : il reprend le guidon, sinon les gaz resteraient coupés pour toujours */
 if(!s.air&&s.th<.05&&In.g>.3&&SM_.some(k=>tk.has(k))){if((s.repT=(s.repT||0)+dt)>(s.v<3?.35:1.2)){for(const k of SM_)tk.delete(k);s.repT=0}}else s.repT=0;
 if(s.air||s.th<.05){s.lenT=0;return}const nm=sansM();
 if(nm>.5&&s.v<5){s.phv+=sin(tt*5.1)*9*(1-s.v/5)*dt;if(s.v<1.8&&(s.lenT=(s.lenT||0)+dt)>.7){for(const k of SM_)tk.delete(k);dirT=0;dit('Trop lent sans les mains : reprends le guidon');s.lenT=0}}else s.lenT=0;
 const d=max(wt.stand,wt.fla,wt.gre,wt.un*.6);if(d>.5&&(save.rain||LOOSE())){s.phv+=(sin(tt*3.7)+.6*sin(tt*8.3))*2.6*d*dt;s.w+=sin(tt*6.1)*.35*d*dt}}
/* sélecteur : pied gauche levé, la boîte reste sur son rapport */
const boiteOk=d=>{if(mode!='play'||!tk.size&&!(CMD&&!CMD.bv)||save.level<(save.gear=='auto'?2:1))return true;if(commandes().bv)return true;if(!S.bvD&&(save.gear!='auto'||d>0)){S.bvD=1;dit('Pied gauche levé : pas de changement de vitesse')}return false};
/* bouton de frein barré quand il ne répond pas */
let nofV=-1;function freinVue(){const v=mode=='play'&&CMD&&(S.th>.05?!CMD.ar:!CMD.ar&&!CMD.av)?1:0;if(v==nofV)return;nofV=v;$('brk').classList.toggle('nof',!!v);$('cc').classList.toggle('nof',!!v)}
/* second petit levier monté sous l'embrayage */
function leverFM(b){const r=RIG;if(!r||!r.vif||!aFM(b))return;const l=r.vif.l.find(l=>l.s<0);if(!l)return;const m=std({color:'#d8242a',roughness:.28,metalness:.75}),o=new T.Mesh(l.o.geometry.clone(),m);o.scale.set(.92,.92,.80);o.position.copy(l.o.position);o.position.y-=.027;o.position.x-=.004;l.o.parent.add(o);r.own.push({map:{dispose(){}},dispose:()=>m.dispose()});r.vif.fm=o}
/* onglet de l'atelier */
function atFreins(){const b=BK(),a=atel(b);if(MAIN_AR(b))return`<p>Sur ${b.name}, le frein arrière est au levier gauche, comme sur le vrai. Tu peux donc faire toutes les figures des pieds et continuer à freiner. Dès que la main gauche lâche le guidon, il n’y a plus de frein arrière.</p>`;
 return`<p>Le frein arrière est au pied droit. Une figure qui lève ce pied t’en prive : il ne reste que les gaz et ton équilibre.</p><h3>Frein à main</h3><p>Un petit levier de plus, sous l’embrayage, commande le frein arrière. Tu freines même debout sur la selle, tant que la main gauche tient le guidon.</p>${a.fmA?seg('atfm',[[1,'Monté'],[0,'Démonté']],a.fm|0):btn('achfm',1,'Monter le frein à main · '+price(PRIXFM),'big'+(sous()<PRIXFM?' no':''))}<h3>Tes figures</h3>${figOn().map(t=>`<div class="li"><div><b>${t.name}</b></div><span>${figFrein(t,b)?'Freine':'Sans frein'}</span></div>`).join('')}`}
Object.assign(ACT,{atfm(v){posAt('fm',v)},achfm(){const a=atel(BK());if(a.fmA||!pay(PRIXFM))return;a.fmA=a.fm=1;setBike();clack();setTimeout(clack,200);toast('Frein à main monté','sous le levier d’embrayage')}});
