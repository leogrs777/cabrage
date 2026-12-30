// Manettes : PS4, PS5, Xbox, Switch et autres. Conduite, menus, grande carte, vibrations, touches à régler.
const PAD={p:null,id:'',type:'xb',b:[],av:[],ax:[0,0,0,0],on:false,foc:null,fk:null,rep:0,dir:'',cap:null,capT:0,rest:null,lh:{},vt:0,th0:0,mo:'',r3:0,l3:0,son:0,carte:false,z:1,cx:0,cz:0,vu:{}};
const PADT={
 ps:{n:'PlayStation',b:['✕','○','□','△','L1','R1','L2','R2','SHARE','OPTIONS','L3','R3','↑','↓','←','→','PS','PAVÉ']},
 xb:{n:'Xbox',b:['A','B','X','Y','LB','RB','LT','RT','VUE','MENU','LS','RS','↑','↓','←','→','XBOX','PARTAGE']},
 sw:{n:'Switch',b:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3','↑','↓','←','→','HOME','CAPTURE']},
 au:{n:'Manette',b:['1','2','3','4','L1','R1','L2','R2','SELECT','START','L3','R3','↑','↓','←','→','HOME','18']}};
const padType=id=>/054c|dualse|dualsh|playstation|sony|^wireless controller/i.test(id)?'ps':/045e|xbox|xinput/i.test(id)?'xb':/057e|pro controller|joy-?con|nintendo/i.test(id)?'sw':'au';
const padNom=id=>/0ce6|0df2|dualsense/i.test(id)?'Manette PS5':/054c|dualshock|^wireless controller/i.test(id)?'Manette PS4':{ps:'Manette PlayStation',xb:'Manette Xbox',sw:'Manette Switch',au:'Manette'}[padType(id)];
/* actions : nom, bouton habituel ; les valeurs réglées par le joueur sont gardées pour chaque modèle de manette */
const PACT=[['g','Accélérer',7],['b','Freiner',6],['f0','Figure 1',0],['f1','Figure 2',1],['f2','Figure 3',2],['f3','Figure 4',3],['f4','Figure 5',14],['f5','Figure 6',15],['lb','Embrayage, ou rapport − en boîte manuelle',4],['rb','Regarder derrière, ou rapport + en boîte manuelle',5],['cam','Changer de caméra',11],['l3','Intercom, ou embrayage en boîte manuelle',10],['vis','Visière',12],['bas','Klaxon, ou anti-wheeling des motos très rapides',13],['map','Carte',17],['pau','Pause',9]];
const padMap=()=>(save.padM||{})[PAD.id]||{};
const padLis=(p,m)=>{if(m.t=='b'){const b=p.buttons[m.n];return b?(b.value||(b.pressed?1:0)):0}const v=p.axes[m.n];if(v==null)return 0;if(m.t=='h')return abs(v-m.v)<.08?1:0;return clamp((v-m.r)/(m.v-m.r),0,1)};
/* manette que le navigateur ne range pas lui-même : ordre brut des manettes Sony, sinon l'ordre habituel */
const BRUTS=[1,2,0,3,4,5,6,7,8,9,10,11,-1,-1,-1,-1,12,13];
function padBtn(p,i){if(p.mapping=='standard'||PAD.type!='ps')return p.buttons[i]?(p.buttons[i].value||(p.buttons[i].pressed?1:0)):0;
 if(i>=12&&i<=15){const h=p.axes[9];if(h!=null&&abs(h)<=1.05){const k=Math.round((h+1)*3.5);return[[7,0,1],[3,4,5],[5,6,7],[1,2,3]][i-12].includes(k)?1:0}return p.buttons[i+2]?.pressed&&p.buttons.length>15?1:0}
 const j=BRUTS[i];return p.buttons[j]?(p.buttons[j].value||(p.buttons[j].pressed?1:0)):0}
const padAx=(p,i)=>p.axes[p.mapping!='standard'&&PAD.type=='ps'&&i>1?[2,5][i-2]:i]||0;
const act_=k=>{const m=padMap()[k];if(m)return padLis(PAD.p,m);const d=PACT.find(a=>a[0]==k)[2];let v=PAD.v[d];if(k=='map')v=max(v,PAD.v[8]);return v};
const padT=i=>(PADT[PAD.type]||PADT.au).b[i]||String(i+1);
const padL=k=>{const m=padMap()[k];if(m)return m.t=='b'?(PAD.p?.mapping=='standard'?padT(m.n):'Bouton '+(m.n+1)):'Axe '+(m.n+1);return padT(PACT.find(a=>a[0]==k)[2])};
const glyphe=t=>`<i class="pgl${'✕○□△'.includes(t)&&t.length==1?' g'+'✕○□△'.indexOf(t):''}">${t}</i>`;
function padChoix(){let l=[];try{l=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected!==false&&(p.buttons.length>3||p.axes.length>1))}catch{}if(!l.length)return null;const act=l.find(p=>p.buttons.some(b=>b.pressed)&&p.index!=PAD.ix);if(act)return act;return l.find(p=>p.index==PAD.ix)||l[0]}
function padVu(p){PAD.ix=p.index;PAD.id=p.id;PAD.type=padType(p.id);PAD.rest=[...p.axes];PAD.av=[];toast(padNom(p.id)+' connectée',p.mapping=='standard'||PAD.type=='ps'?`${padT(7)} accélère, ${padT(6)} freine, ${padT(PAD.type=='ps'?17:8)} ouvre la carte`:'si une touche ne répond pas bien, règle-la dans Réglages, Manette');PAD.av=PAD.v.map(v=>v>.5);if(sheet=='manette')sheetUI()}
function padMode(o){if(PAD.on==o)return;PAD.on=o;document.body.classList.toggle('pad',o);if(o){if(sid!==null)release();PAD.fk=null}else{padOn=false;padFoc(null);if(mode=='play'){In.g=In.b=In.x=In.y=In.c=0;PIL.arr=0}}padFigs();padAide()}
function padFigs(){if($('trk').children.length&&typeof figBtns=='function')$('trk').innerHTML=figBtns()}
addEventListener('pointerdown',e=>{if(e.isTrusted&&PAD.on)padMode(false)},true);addEventListener('keydown',e=>{if(e.isTrusted&&PAD.on&&!/INPUT/.test(e.target.tagName||''))padMode(false)},true);
addEventListener('gamepaddisconnected',e=>{if(PAD.ix===e.gamepad.index){PAD.p=null;PAD.ix=-1;const j=mode=='play'&&PAD.on;padMode(false);if(j)pause();toast('Manette débranchée','la partie est en pause')}});
/* vibrations : forte, légère, durée */
function rumble(f,l,ms){if(!save.vib||!PAD.on||!PAD.p)return;const v=PAD.p.vibrationActuator;try{if(v?.playEffect)v.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:clamp(f,0,1),weakMagnitude:clamp(l,0,1)})?.catch?.(()=>{});else PAD.p.hapticActuators?.[0]?.pulse?.(max(f,l),ms)}catch{}}
function padVib(){const s=S,m=mode,t=performance.now();if(m!=PAD.mo){if(m=='crash')rumble(1,1,420);PAD.mo=m}if(m!='play')return;if(PAD.th0>.12&&s.th<=.005)rumble(clamp(.25+abs(s.w||0)*.25,.25,.9),.4,150);PAD.th0=s.th;if(s.gear!=PAD.ge){if(PAD.ge!=null)rumble(0,.35,50);PAD.ge=s.gear}
 if(t>PAD.vt){PAD.vt=t+110;let f=0,l=0;if(tk.has('drag')&&s.th>.9)l=.55;if(In.b>.6&&s.v>4)l=max(l,.22*In.b);if(In.g>.85&&s.thr>.8)l=max(l,.10);if(typeof rapide=='function'&&rapide()&&s.v>120){f=.18;l=max(l,.35)}if(f||l)rumble(f,l,130)}}
/* lecture à chaque image */
function pad(){const p=padChoix();PAD.p=p;if(!p){PAD.v=null;return}
 const v=PAD.v=[];for(let i=0;i<18;i++)v[i]=padBtn(p,i);if(p.id!=PAD.id||PAD.ix!=p.index)padVu(p);
 if(PAD.cap)return padCapte(p);
 const mt=(x,y)=>{const m=Math.hypot(x,y),z=.14;if(m<z)return[0,0];const k=min(1,(m-z)/(.95-z))/m;return[x*k,y*k]},[x,y]=mt(padAx(p,0),padAx(p,1)),[rx,ry]=mt(padAx(p,2),padAx(p,3)),A={};for(const a of PACT)A[a[0]]=act_(a[0]);
 const av=PAD.av,nb=i=>v[i]>.5&&!av[i],na=k=>A[k]>.5&&!PAD.lh[k];
 if(v.some(q=>q>.3)||x||y||rx||ry||A.g>.1||A.b>.1){if(!PAD.on)padMode(true);if(v.some(q=>q>.5)&&typeof audio=='function'){audio();if(ac&&ac.state=='suspended'&&!PAD.son){PAD.son=1;toast('Pour le son','touche l’écran ou clique une fois')}}}
 if(PAD.on){const dt=1/60;
  if(PAD.carte)padCarte(nb,na,x,y,rx,ry,v);
  else if(mode=='play')padJeu(A,na,x,y,rx,ry);
  else if(mode=='crash'||mode=='arret'&&$('end').hidden){if(nb(0)&&S.over>.8)S.passe=1}
  else if(mode=='revoir'){if(nb(1))$('revX').click();else if(nb(0)||nb(15))$('revN').click();else if(nb(2))$('revL').click();else if(nb(3))$('revC').click()}
  else if(mode=='photo'){PHO.y-=rx*.03+x*.03;PHO.p=clamp(PHO.p+(ry+y)*.02,-.25,1.2);const z=$('phoZ');if(v[7]>.1||v[6]>.1){PHO.f=clamp(PHO.f-(v[7]-v[6])*.6,14,80);z.value=PHO.f}if(nb(0))phoPrend();if(nb(1)||nb(9))phoFerme()}
  else padMenu(nb,x,y,rx,ry,v);
  padVib()}
 if(mode!='play'&&PAD.jeu){PAD.jeu=0;PIL.arr=0;klaxOff();orb.on=false}
 PAD.av=v.map(q=>q>.5);for(const k in A)PAD.lh[k]=A[k]>.5}
/* en roulant */
function padJeu(A,na,x,y,rx,ry){const man=save.gear!='auto'&&!BK().elec&&!BK().scoot,ga=q=>q<.04?0:min(1,(q-.04)/.9);
 if(!PAD.jeu){PAD.jeu=1;PAD.att=A.f0>.5}PAD.att=PAD.att&&A.f0>.5;In.g=ga(A.g);In.b=ga(A.b);In.x=Math.sign(x)*abs(x)**1.35;In.y=(save.padI?-1:1)*Math.sign(y)*abs(y)**1.15;In.c=BK().elec||BK().scoot?0:(man?A.l3:A.lb)>.5?1:0;
 if(man){if(na('rb'))shift(1);if(na('lb'))shift(-1)}else{PIL.arr=A.rb>.5?1:0;if(BK().elec&&na('lb'))modeE();if(na('l3'))intercom()}
 if(na('cam'))$('bCam').onclick();if(na('vis'))visorToggle();
 if(typeof rapide=='function'&&rapide()){if(na('bas'))fusAntiB()}else if(na('bas'))klaxOn();else if(PAD.lh.bas&&A.bas<=.5)klaxOff();
 for(let i=0;i<6;i++)if(na('f'+i)&&!PAD.att){if(!i&&S.stall>0){kick();continue}const t=figOn()[i];if(t)doTrick(t.id)}
 if(rx||ry){orb.on=true;orb.y=clamp(orb.y-rx*.045,-3.1,3.1);orb.p=clamp(orb.p+ry*.018,-.4,1);PAD.orb=1}else if(PAD.orb){PAD.orb=0;orb.on=false;orb.t=.6}
 if(na('map'))carteOuvre();else if(na('pau')){pause();padAide()}}
/* menus : on passe d'un bouton à l'autre selon sa place à l'écran */
const padZone=()=>sheet?$('sheet'):!$('pause').hidden?$('pause'):!$('end').hidden?$('end'):$('home');
const padListe=()=>[...padZone().querySelectorAll('button,input,[role=button],a[href]')].filter(e=>!e.disabled&&e.id!='prv'&&e.id!='nxb'&&!e.closest('[hidden]')&&e.getClientRects().length&&getComputedStyle(e).visibility!='hidden');
const padCle=e=>e&&(e.id?'#'+e.id:e.dataset.a?e.dataset.a+'|'+e.dataset.v:'');
function padFoc(e){if(PAD.foc&&PAD.foc!=e)PAD.foc.classList.remove('pf');PAD.foc=e;if(!e)return;e.classList.add('pf');PAD.fk=padCle(e);const l=padListe();PAD.fi=l.indexOf(e);PAD.fz=padZone().id;e.scrollIntoView?.({block:'nearest',inline:'nearest'})}
function padVers(d){const l=padListe(),c=PAD.foc;if(!c||!l.includes(c))return padFoc(padDef(l));const B=BOX(c),cx=B.l+B.w/2,cy=B.t+B.h/2,h=d=='g'||d=='d',s=d=='d'||d=='b'?1:-1;let m=1e9,q=null;for(const e of l){if(e==c||e.contains(c)||c.contains(e))continue;const b=BOX(e),x=b.l+b.w/2,y=b.t+b.h/2;
  const av=h?(s>0?b.l-B.l-B.w:B.l-b.l-b.w):(s>0?b.t-B.t-B.h:B.t-b.t-b.h),ec=h?max(0,max(b.t-(B.t+B.h),B.t-(b.t+b.h))):max(0,max(b.l-(B.l+B.w),B.l-(b.l+b.w)));if(av<-6||h&&ec>max(B.h,b.h)*.6)continue;const k=av+ec*2.2+(h?abs(y-cy)*2:abs(x-cx)*.18);if(k<m){m=k;q=e}}
 if(q){padFoc(q);tone&&ac&&tone(900,1100,.03,.012)}}
const padDef=l=>l.find(e=>['bGo','bRes','bAgain'].includes(e.id))||l.find(e=>e.closest('#sb'))||l[0]||null;
function padMenu(nb,x,y,rx,ry,v){const l=padListe();if(!l.length)return;if(PAD.fz!=padZone().id)PAD.foc&&padFoc(null);if(!PAD.foc||!l.includes(PAD.foc)){const k=PAD.fz==padZone().id&&PAD.fk;PAD.foc?.classList.remove('pf');padFoc((k&&l.find(e=>padCle(e)==k))||(PAD.fz==padZone().id&&l[min(PAD.fi,l.length-1)])||padDef(l))}
 const t=performance.now(),d=v[12]>.5||y<-.55?'h':v[13]>.5||y>.55?'b':v[14]>.5||x<-.55?'g':v[15]>.5||x>.55?'d':'';const f=PAD.foc,rg=f?.type=='range';
 if(d!=PAD.dir){PAD.dir=d;PAD.rep=t+380;if(d)go_(d)}else if(d&&t>PAD.rep){PAD.rep=t+(rg?45:120);go_(d)}
 function go_(d){if(rg&&(d=='g'||d=='d')){f[d=='d'?'stepUp':'stepDown']();f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}))}else padVers(d)}
 if(ry)(sheet?$('sb'):padZone()).scrollTop+=ry*14;if(rx&&mode=='home'){orb.on=true;orb.y-=rx*.04;PAD.orb=1}else if(PAD.orb){PAD.orb=0;orb.on=false;orb.t=1.6}
 if(nb(0)&&PAD.foc){const e=PAD.foc;if(/^(text|tel|number|search)?$/.test(e.type||'x')&&e.tagName=='INPUT')e.focus();else e.click();return}
 if(nb(1)){if(document.activeElement?.tagName=='INPUT')document.activeElement.blur();else if(sheet)$('sx').click();else if(mode=='pause')resume();else if(!$('end').hidden)$('bHome').click();return}
 if(nb(9)){if(mode=='pause')resume();else if(mode=='home'&&!sheet)$('bSet').click();return}
 if(nb(4)||nb(5)){const s=nb(5)?1:-1;if(mode=='home'&&!sheet)$(s>0?'nxb':'prv').click();else if(sheet){const o=[...$('nav').querySelectorAll('[data-s]')].map(b=>b.dataset.s),i=o.indexOf(sheet);if(i>=0){PAD.fz='';openSheet(o[(i+s+o.length)%o.length])}}return}
 if(nb(3)&&mode=='home'&&!sheet)openSheet('garage');if(nb(2)&&mode=='home'&&!sheet)openSheet('pilote')}
/* ---------- grande carte : pavé tactile, touche M, ou un doigt sur le petit plan ---------- */
const CARTE=document.createElement('div');CARTE.id='carte';CARTE.hidden=true;CARTE.innerHTML='<canvas></canvas><header><b></b><span></span></header><button class="ic" aria-label="Fermer"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><p></p>';$('stage').append(CARTE);
CARTE.querySelector('button').onclick=()=>carteFerme();
function carteOuvre(){if(mode!='play'||PAD.carte)return;release();klaxOff();PIL.arr=0;mode='pause';PAD.carte=true;PAD.cx=S.X||0;PAD.cz=S.Z||0;PAD.z=MAP.free?MAP.free=='mx'?1:.42:1;CARTE.hidden=false;$('hud').hidden=true;carteDes()}
function carteFerme(){if(!PAD.carte)return;PAD.carte=false;CARTE.hidden=true;$('hud').hidden=false;resume()}
function padCarte(nb,na,x,y,rx,ry,v){if(na('map')||nb(1)||nb(9))return carteFerme();if(nb(0)){PAD.cx=S.X;PAD.cz=S.Z;carteDes()}const a=x+rx,b=y+ry,z=v[7]-v[6];if(a||b||abs(z)>.1){PAD.cx+=a*9/PAD.z;PAD.cz+=b*9/PAD.z;PAD.z=clamp(PAD.z*(1+z*.03),.14,2.5);carteDes()}}
const COUL={parc:'#2f6b43',place:'#5f6a70',park:'#454d54',police:'#26406f',planque:'#1f4a38',bat:'#2b343a',port:'#1f5f7a',station:'#4a4038',butte:'#7a6a4a'};
function carteDes(){const c=CARTE.querySelector('canvas'),k=min(2,devicePixelRatio||1);c.width=VW*k;c.height=VH*k;const x=c.getContext('2d');x.scale(k,k);x.fillStyle='#0c1114';x.fillRect(0,0,VW,VH);const f=MAP.free,z=PAD.z,LG=[];
 const pin=(X,Z,l,co,t)=>{x.save();x.translate(VW/2+(X-PAD.cx)*z,VH/2+(Z-PAD.cz)*z);x.fillStyle=co;x.beginPath();x.arc(0,0,11,0,7);x.fill();x.fillStyle='#14171a';x.font='900 14px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(l,0,1);x.restore();if(t&&!LG.some(q=>q[2]==t))LG.push([l,co,t])};
 const moi=(X,Y,h)=>{x.save();x.translate(X,Y);x.rotate(h);x.fillStyle='#ff5a1f';x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.moveTo(0,-14);x.lineTo(10,11);x.lineTo(0,5);x.lineTo(-10,11);x.closePath();x.fill();x.stroke();x.restore()};
 if(f){x.save();x.translate(VW/2,VH/2);x.scale(z,z);x.translate(-PAD.cx,-PAD.cz);if(f=='mx')MX.plan(x);else{const w=CEL-15,a0=floor((PAD.cx-VW/2/z)/CEL),a1=Math.ceil((PAD.cx+VW/2/z)/CEL),b0=floor((PAD.cz-VH/2/z)/CEL),b1=Math.ceil((PAD.cz+VH/2/z)/CEL);for(let i=a0;i<=a1;i++)for(let j=b0;j<=b1;j++){x.fillStyle=COUL[typeDe(i,j)]||COUL.bat;x.fillRect(i*CEL-w/2,j*CEL-w/2,w,w)}x.restore();x.save();
   for(let i=a0;i<=a1;i++)for(let j=b0;j<=b1;j++){const t=typeDe(i,j);if(t=='police')pin(i*CEL,j*CEL,'P','#6f9bff','Police');else if(t=='station')pin(i*CEL,j*CEL,'E','#ff9a4a','Station');else if(t=='planque'&&z>.3)pin(i*CEL,j*CEL,'C','#35c77c','Cachette')}}
  x.restore();if(f!='mx'){try{if(VIE.spot)pin(VIE.spot.X,(VIE.spot.z0+VIE.spot.z1)/2,'S',VCO.S,'Spot de figures');for(const q in VIE.mk)if(VIE.mk[q])pin(VIE.mk[q].X,VIE.mk[q].Z,q,VCO[q],{L:'Livraison',R:'Course',P:'Photo',T:'Taxi',C:'Course'}[q]||'Activité '+q);for(const p of TRE.l)if(p.o.visible)pin(p.x,p.z,'★','#ffc53a','Trésor')}catch{}if(S.cible)pin(S.cible[0],S.cible[1],'!','#35e08a','Objectif')}
  for(const a of AMI.L.values())if(a.o&&a.o.visible)pin(a.px,a.pz,'●','#ff5fc0','Ami');moi(VW/2+(S.X-PAD.cx)*z,VH/2+(S.Z-PAD.cz)*z,S.H||0)}
 else{/* route : les trois prochains kilomètres, vus de dessus et ramenés à l'écran */const L=3000,q=[],p={};let a=1e9,b=-1e9,c0=1e9,d0=-1e9;for(let s=S.s-300;s<=S.s+L;s+=25){place(max(0,s),0,p);q.push([p.x,p.z,s]);a=min(a,p.x);b=max(b,p.x);c0=min(c0,p.z);d0=max(d0,p.z)}const e=min((VW-120)/max(b-a,1),(VH-150)/max(d0-c0,1)),X=u=>VW/2+(u-(a+b)/2)*e,Y=u=>VH/2+20+(u-(c0+d0)/2)*e;x.lineJoin=x.lineCap='round';for(const[w,co]of[[16,'#39434a'],[11,'#8d979d']]){x.lineWidth=w;x.strokeStyle=co;x.beginPath();for(const u of q)x.lineTo(X(u[0]),Y(u[1]));x.stroke()}x.fillStyle='#fff';x.font='700 15px Barlow Condensed,sans-serif';for(let i=1;i<=3;i++){const u=q[min(q.length-1,Math.round((300+i*1000)/25))];x.fillText('+ '+i+' km',X(u[0])+14,Y(u[1])+5)}const m=q[12],n=q[14];moi(X(m[0]),Y(m[1]),atan2(n[0]-m[0],-(n[1]-m[1])))}
 CARTE.querySelector('b').textContent=MAP.n||MAP.name||'Carte';CARTE.querySelector('span').innerHTML=LG.map(l=>`<i style="background:${l[1]}">${l[0]}</i>${l[2]}`).join('');
 CARTE.querySelector('p').innerHTML=PAD.on?`${f?`Stick : se déplacer   ${glyphe(padT(6))}${glyphe(padT(7))} zoom   ${glyphe(padT(0))} revenir sur moi   `:''}${glyphe(padT(1))} fermer`:f?'Glisse pour te déplacer, deux doigts ou la molette pour zoomer':''}
{const c=CARTE.querySelector('canvas'),P_=new Map();let e0=0;c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch{}P_.set(e.pointerId,XY(e));e0=0});c.addEventListener('pointermove',e=>{const o=P_.get(e.pointerId);if(!o||!MAP.free)return;const n=XY(e);P_.set(e.pointerId,n);if(P_.size==1){PAD.cx-=(n[0]-o[0])/PAD.z;PAD.cz-=(n[1]-o[1])/PAD.z}else{const[a,b]=[...P_.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(e0)PAD.z=clamp(PAD.z*d/e0,.14,2.5);e0=d}carteDes()});for(const n of['pointerup','pointercancel'])c.addEventListener(n,e=>{P_.delete(e.pointerId);e0=0});c.addEventListener('wheel',e=>{e.preventDefault();PAD.z=clamp(PAD.z*(e.deltaY>0?.9:1.1),.14,2.5);carteDes()},{passive:false})}
pln.style.pointerEvents='auto';pln.addEventListener('pointerdown',e=>{e.stopPropagation();carteOuvre()});
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName||''))return;if(PAD.carte&&['KeyM','Escape','KeyP'].includes(e.code)){e.stopImmediatePropagation();carteFerme()}else if(!e.repeat&&e.code=='KeyM'&&mode=='play')carteOuvre()},true);
/* ---------- réglage des touches ---------- */
function padCapte(p){const m=PAD.cap,t=performance.now();if(t<PAD.capT)return;if(PAD.capR==null){if(p.buttons.some(b=>b.pressed))return;PAD.capR=[...p.axes];return}
 let r=null;const i=p.buttons.findIndex(b=>b.pressed||b.value>.6);if(i>=0)r={t:'b',n:i};else for(let a=0;a<p.axes.length;a++){const v=p.axes[a],o=PAD.capR[a];if(abs(o)>1.05&&abs(v-o)>.1){r={t:'h',n:a,v};break}if(abs(v-o)>.6){if(abs(v)<.95)return;r={t:'a',n:a,r:o,v:Math.sign(v)};break}}
 if(r){const M=save.padM=save.padM||{},q=M[PAD.id]=M[PAD.id]||{};q[m]=r;persist();PAD.cap=null;PAD.av=PAD.v.map(()=>true);for(const a of PACT)PAD.lh[a[0]]=true;PAD.vide=1;sheetUI();toast(PACT.find(a=>a[0]==m)[1],'touche enregistrée')}
 else if(t>PAD.capT+6000){PAD.cap=null;sheetUI()}}
TITLES.manette='Manette';
SHEETS.manette=()=>{const c=!!PAD.p,L=[[padT(7),'Accélérer'],[padT(6),'Freiner'],['Stick G','Pencher, lever et reposer'],['Stick D','Tourner la caméra']];return`<p>${c?padNom(PAD.id)+' connectée. Touche une ligne, puis appuie sur le bouton à lui donner.':'Aucune manette pour l’instant. Connecte ta manette PS4, PS5, Xbox ou autre en Bluetooth ou par câble, puis appuie sur un de ses boutons.'}</p><div class="li"><div><b>Lever la moto</b><small>stick gauche</small></div>${seg('padi',[[0,'Vers toi'],[1,'Vers l’avant']],+!!save.padI)}</div><div class="li"><div><b>Vibrations</b></div>${seg('vib',[[1,'Oui'],[0,'Non']],+save.vib)}</div><h3>Touches</h3>${PACT.map(([k,n])=>`<div class="li"><div><b>${n}</b>${k[0]=='f'?`<small>${figOn()[k[1]]?.name||'libre, à remplir dans Figures'}</small>`:''}</div>${PAD.cap==k?'<button class="b" data-a="padc" data-v="">Appuie…</button>':c?`<button class="b no" data-a="padc" data-v="${k}">${padL(k)}${k=='map'&&!padMap().map?' ou '+padT(8):''}</button>`:`<b>${padL(k)}</b>`}</div>`).join('')}<div class="li"><div><b>Dans les menus</b><small>${padT(0)} valider, ${padT(1)} retour, ${padT(4)} et ${padT(5)} moto ou onglet suivant</small></div></div>${c?btn('padr',1,'Remettre les touches d’origine'):''}`};
ACT.padc=v=>{PAD.cap=v||null;PAD.capR=null;PAD.capT=performance.now()+150};ACT.padr=()=>{if(save.padM)delete save.padM[PAD.id];toast('Touches d’origine','remises en place')};ACT.padi=v=>{save.padI=+v};
{const o=SHEETS.reglages;SHEETS.reglages=function(){return`<div class="li"><div><b>Manette</b><small>${PAD.p?padNom(PAD.id)+' connectée':'PS4, PS5, Xbox et autres'}</small></div>${btn('ouvre','manette','Touches')}</div>`+o.call(SHEETS)}}
/* rappel des touches sur l'écran de pause */
const PADA=document.createElement('div');PADA.id='padA';$('pause').firstElementChild.append(PADA);
function padAide(){const man=save.gear!='auto'&&!BK().elec&&!BK().scoot,r=typeof rapide=='function'&&rapide();PADA.innerHTML=[['g','Gaz'],['b','Frein'],['lb',man?'Rapport −':BK().elec?'Mode':'Embrayage'],['rb',man?'Rapport +':'Derrière'],['l3',man?'Embrayage':'Intercom'],['cam','Caméra'],['vis','Visière'],['bas',r?'Anti-wheeling':'Klaxon'],['map','Carte']].map(([k,n])=>`<span>${glyphe(k=='map'&&PAD.type!='ps'&&!padMap().map?padT(8):padL(k))}${n}</span>`).join('')}
{const s=document.createElement('style');s.textContent=`.pf{outline:3px solid #fff!important;outline-offset:2px;box-shadow:0 0 0 6px #0007,0 0 22px #fff8!important}
.pgl{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;padding:0 6px;margin:0 6px 0 0;border-radius:13px;background:#14171ad9;border:1.5px solid #fff8;color:#fff;font:800 14px/1 var(--f);font-style:normal;box-sizing:border-box}.pgl.g0{color:#8fb6ff}.pgl.g1{color:#ff8f8f}.pgl.g2{color:#ff9fe0}.pgl.g3{color:#7fe3b4}
.pad #gas,.pad #brk,.pad #clu,.pad #stick,.pad #cc,.pad #man{display:none!important}
#padA{display:none;flex-wrap:wrap;gap:8px 16px;margin-top:14px;font-size:16px}.pad #padA{display:flex}#padA span{display:flex;align-items:center;white-space:nowrap}
#carte{position:absolute;inset:0;z-index:30;background:#0c1114}#carte[hidden]{display:none}#carte canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#carte header{position:absolute;left:0;top:0;right:0;padding:14px 80px 18px max(18px,env(safe-area-inset-left));background:linear-gradient(#0c1114f0 60%,#0c111400);pointer-events:none;text-shadow:0 1px 6px #000}#carte header b{display:block;font:italic 800 30px/1 var(--f);margin-bottom:8px}#carte header span{font-size:15px}#carte header i{display:inline-flex;width:18px;height:18px;border-radius:9px;align-items:center;justify-content:center;font:900 11px Arial;color:#14171a;margin:0 5px 0 10px}#carte header i:first-child{margin-left:0}#carte button{position:absolute;right:max(16px,env(safe-area-inset-right));top:14px}#carte p{position:absolute;left:0;right:0;bottom:0;margin:0;padding:22px 0 12px;background:linear-gradient(#0c111400,#0c1114f0 45%);text-align:center;font-size:15px;color:#fff;text-shadow:0 1px 6px #000;pointer-events:none}`;document.head.append(s)}
