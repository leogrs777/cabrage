'use strict';
// Très grande vitesse : le dragster et le mode 1 000 km/h de la Varg. Bouton anti-wheeling, parachute de freinage, route qui suit, parties hors classement
save.fus=save.fus||{own:0,on:0,anti:1};
const FUSV=1e6,FUS={ch:0,o:null,vm:0,mu:0},dragS=()=>BK().id=='dragster',epreuve=()=>CRS.on||CAR.on>=0||FUI.on||SEM.on,
 aFus=()=>!!(save.fus.own||save.free),turboV=()=>BK().id=='varg'&&!!save.fus.on&&aFus()&&!epreuve(),rapide=()=>dragS()||turboV(),antiOn=()=>rapide()&&!!save.fus.anti;
/* chiffres du mode : la poussée au sol s'ajoute à l'air qui plaque la moto, sinon elle patinerait sans avancer */
function fusStats(b,s){if(b.id!='dragster'&&!(b.id=='varg'&&turboV()))return s;const a=!!save.fus.anti;s.fus=1;s.anti=a;s.help+=a?0:.8;s.damp*=a?1:1.25;
 if(b.id=='varg'){s.vmax=1000/3.6;s.cx=.055;s.P=4.7e6;s.FT=s.m*9.81*3;s.kwh=1e5;s.la=a?2.3:.8;s.mu=2.6;s.brake=2;s.gain=.4}else{s.la=a?3.4:1.0;s.mu=3.8;s.brake=2.2}return s}
const fusAir=()=>ST.fus?ST.cx*S.v*S.v:0,fusPousse=()=>ST.m*9.81*ST.la*(S.th>.03?clamp(1.05-(S.th-ST.bal)*1.2,.5,1.15):1)+fusAir();
const FUSP=[[300/3.6,'300 km/h'],[500/3.6,'500 km/h'],[800/3.6,'800 km/h'],[1000/3.6,'1 000 km/h'],[1225/3.6,'Mur du son franchi !'],[1495/3.6,'1 500 km/h, à fond !']];
/* à chaque pas : parachute, paliers de vitesse, moto tenue droite */
function fusPas(dt){const s=S,f=FUS;if(rapide())s.tri=1;if(!ST.fus){f.ch=max(0,f.ch-2*dt);return}
 const t=s.brk>.3&&(s.v>55||f.ch>.05&&s.v>14)&&!s.air?1:0;if(t&&!f.t){noise(500,.35,.5);say('Parachute !',1)}f.t=t;f.ch=clamp(f.ch+(t?2.2:-1.6)*dt,0,1);
 if(f.ch>0&&s.brk>.05){s.v=max(0,s.v-f.ch*(7+30*min(1,s.v/300))*dt);shake=max(shake,.05*f.ch)}
 if(s.v>50){s.blq=0;s.sly*=1-min(1,5*dt);s.ser=0}
 while(f.mu<FUSP.length&&s.v>=FUSP[f.mu][0]){const m=FUSP[f.mu++];say(m[1],1.5);if(m[1][0]=='M'){boom();shake=.35;buzz([40,30,80]);puff(V(P.x,P.y+.6,P.z),V(0,1,0),14,'water',3)}else chime([660,990])}
 f.vm=max(f.vm,s.v)}
/* anti-wheeling : la roue avant reste au sol */
function fusAnti(s,dt){if(!ST.anti||s.air||mode!='play'||TU.on)return false;if(s.th<=0){s.th=0;s.w=0;return true}s.w=min(s.w,0)-9*dt;return false}
function fusBarre(){if(!RIG||!RIG.g)return;const v=!!ST.anti;if(FUS.g==RIG.g&&FUS.bv==v)return;FUS.g=RIG.g;FUS.bv=v;RIG.g.traverse(o=>{if(o.userData&&o.userData.pg=='barre')o.visible=v})}
/* parachute en toile, au bout de ses suspentes */
function fusToile(){const n=16,m=6,p=[],c=[],id=[],A=C('#ff4a0c'),B=C('#f4f4f0');for(let i=0;i<n;i++)for(let k=0;k<2;k++)for(let j=0;j<=m;j++){const a=(i+k)/n*2*PI,t=j/m*1.35+.10,r=sin(t)*1.25*(1-.03*(j==m)),q=i%2?A:B;p.push(cos(t)*.95,cos(a)*r,sin(a)*r);c.push(q.r,q.g,q.b)}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=(i*2)*(m+1)+j,b=a+m+1;id.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals();
 const G=new T.Group(),o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8}));o.scale.x=-1;o.castShadow=true;G.add(o);const l=[];for(let i=0;i<n;i++){const a=i/n*2*PI;l.push(-cos(1.45)*.95,cos(a)*1.24,sin(a)*1.24,6.6,0,0)}const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(l,3));G.add(new T.LineSegments(lg,new T.LineBasicMaterial({color:0x22252a})));G.visible=false;scene.add(G);return G}
function fusDraw(){fusBarre();const k=FUS.ch,on=k>.02&&(mode=='play'||mode=='pause');if(!on){if(FUS.o)FUS.o.visible=false;return}const o=FUS.o||(FUS.o=fusToile()),h=P.h+(S.yaw||0),d=6.8+.4;o.visible=true;const e=lerp(.12,1,k*k)*(1+.03*sin(tt*31));
 o.position.set(P.x-sin(h)*d,P.y+.95+.10*sin(tt*7),P.z+cos(h)*d);o.rotation.set(0,PI/2-h,.03*sin(tt*9));o.scale.set(1,e,e)}
/* boutons en jeu */
function fusBtn(){const b=$('bAnt'),r=rapide();b.hidden=!r;if(r){b.textContent=save.fus.anti?'ANTI OUI':'ANTI NON';b.setAttribute('aria-pressed',!!save.fus.anti)}if(BK().elec)$('bMod').textContent=turboV()?'1000':save.eco?'ÉCO':'SPORT'}
function fusAntiB(){if(!rapide())return;if(S.th>.03&&!save.fus.anti&&mode=='play')return say('Repose d’abord la roue',1.2);save.fus.anti=save.fus.anti?0:1;persist();ST=statsJeu();fusBtn();if(mode=='play'){say(save.fus.anti?'Anti-wheeling activé':'Anti-wheeling coupé : elle peut lever',1.8);chime(save.fus.anti?[660,880]:[880,660])}}
/* la Varg passe d'ÉCO à SPORT, puis à 1000 une fois le mode acheté */
function fusMode(){if(BK().id!='varg'||!aFus()||epreuve())return false;const on=turboV();if(on&&S.v>ST.vmax*.12){say('Ralentis d’abord pour quitter le mode 1000',1.5);return true}if(!on&&save.eco){save.eco=false}else if(on){save.fus.on=0;save.eco=true}else save.fus.on=1;persist();ST=statsJeu();fusBtn();say(turboV()?'Mode 1 000 km/h':save.eco?'Mode Éco':'Mode Sport',1.4);chime(turboV()?[660,990,1320]:[660,880]);return true}
$('bAnt').onpointerdown=fusAntiB;
/* garage */
const fusUI=b=>{const pis=save.map=='sel'?'':btn('fuspis',1,'Rouler sur le lac salé, tout droit et sans voitures','big gris'),an='<h3>Anti-wheeling</h3>'+seg('fusanti',[[1,'Activé'],[0,'Coupé']],+!!save.fus.anti)+'<p>Activé, la roue avant reste au sol et toute la puissance passe. Coupé, la poussée est limitée et la moto peut lever. Tu peux aussi changer en roulant, avec le bouton ANTI.</p>',hc='<p>Ces parties ne comptent ni pour le classement, ni pour les records, ni pour les défis.</p>';
 if(b.id=='dragster')return an+'<p>Au-dessus de 200 km/h, le frein ouvre un parachute.</p>'+hc+pis;if(b.id!='varg')return'';
 return'<h3>Mode 1 000 km/h</h3>'+(aFus()?seg('fuson',[[0,'Varg normale'],[1,'1 000 km/h']],+!!save.fus.on)+(save.fus.on?an+hc+pis:'<p>La Varg garde ses vraies performances tant que le mode est coupé.</p>'):`<div class="li"><div><b>Débloquer le mode</b><small>à activer ou couper quand tu veux, la Varg normale ne change pas</small></div>${btn('fusbuy',1,price(FUSV),sous()<FUSV?'no':'')}</div>`)};
Object.assign(ACT,{fusanti(v){save.fus.anti=+v;ST=statsJeu();fusBtn()},fuson(v){save.fus.on=+v;ST=statsJeu();fusBtn()},fusbuy(){if(!aFus()&&pay(FUSV)){save.fus.own=save.fus.on=1;ST=statsJeu();toast('Mode 1 000 km/h débloqué','sur ta Varg')}},fuspis(){ACT.map('sel');toast('Lac salé','tout droit, sans limite')}});
/* une épreuve ne se court pas en dragster */
const horsEpr=()=>dragS()?(toast('Dragster interdit ici','choisis une autre moto pour cette épreuve'),1):0;
