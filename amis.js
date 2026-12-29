// Jouer à plusieurs : groupes publics ou privés, code et lien d'invitation, amis visibles sur la route, classement du groupe
const AMAX=8,ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',AMI={id:'',code:'',L:new Map(),S:null,res:null,t0:0,w:0,sc:0,tP:0,tM:0,tS:0,tU:0,pub:new Map(),lob:null,cherche:0,prive:1,sig:''};
if(!save.pseudo){save.pseudo='PILOTE '+(10+Math.floor(Math.random()*90));persist()}
const auHasard=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>ALPH[v%32]).join('');
/* Liaison : « envoie » parle à tout le groupe, « recu » reçoit les autres. Ici entre fenêtres du même ordinateur, pour les essais ; le service en ligne prendra la même forme. */
const LOCALE=/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&window.BroadcastChannel?{ouvre(c,recu){const b=new BroadcastChannel('eny-'+c);b.onmessage=e=>recu(e.data);return{envoie:m=>b.postMessage(m),ferme:()=>b.close()}},pret:async()=>({id:auHasard(10)})}:null,LIAISON=LOCALE&&!/[?&]enligne\b/.test(location.search)?LOCALE&&{pret:LOCALE.pret,ouvre:(F,c,r)=>LOCALE.ouvre(c,r)}:typeof ENLIGNE!='undefined'?ENLIGNE:null;
$('nav').classList.toggle('sans',!LIAISON);
/* tout ce qui arrive des autres est vérifié avant d'être utilisé */
const nb_=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d,nomP=v=>String(v??'').replace(/[^\p{L}\d ]/gu,'').slice(0,9)||'PILOTE',cou_=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'#2a2d31',estId=v=>typeof v=='string'&&/^[A-Z2-9]{10}$/.test(v),estCode=v=>/^[A-HJ-NP-Z2-9]{6}$/.test(v);
const enJeu=()=>mode!='home',chef=()=>{let c={i:AMI.id,h:AMI.t0};for(const a of AMI.L.values())if(a.h<c.h||a.h==c.h&&a.i<c.i)c=a;return c.i},jeSuisChef=()=>!!AMI.code&&!AMI.cherche&&chef()==AMI.id;
const mesCouleurs=()=>{const w=save.wear,q=BRANDS[w.eq=='auto'?BK().brand:w.eq],m=w.tenue=='doudoune'||w.tenue=='auto';return[m&&q?q.a:COL[w.suit]||'#1b6fc2',COL[w.pant]||'#15181c',COL[w.helm]||'#f4f4f4'].map(cou_)};
const dire=m=>{if(AMI.res)AMI.res.envoie({...m,i:AMI.id})};
const presente=()=>dire({k:'moi',h:AMI.t0,n:nomP(save.pseudo),b:owns('owned',save.bike)?save.bike:view,p:save.paint[save.bike]??0,o:save.num,c:mesCouleurs(),e:+enJeu(),w:AMI.w,s:AMI.sc,...(ccOn()?{r:ccMoi()}:{})});
const diffuse=()=>{if(jeSuisChef()&&AMI.S)dire({k:'salle',...AMI.S})};
function recu(m){if(!m||typeof m!='object'||!estId(m.i)||m.i==AMI.id)return;let a=AMI.L.get(m.i);
 if(m.k=='bye'){if(a)part(a);return}
 if(m.k=='moi'){const nv=!a;if(nv){if(AMI.L.size>=AMAX-1)return;a={i:m.i,q:[],o:null,cle:''};AMI.L.set(m.i,a)}
  const s0=a.n+a.b+a.e+a.h;a.vu=tt_();a.h=nb_(m.h,0,4e12,4e12);a.n=nomP(m.n);a.b=by(BIKES,m.b)?m.b:'yz125';a.p=PAINTS[m.p]?m.p|0:0;a.no=String(m.o??'').replace(/\D/g,'').slice(0,3)||'7';a.c=[0,1,2].map(k=>cou_(m.c?.[k]));a.e=m.e?1:0;a.w=nb_(m.w,0,1e5);a.s=nb_(m.s,0,1e9);a.cr=Array.isArray(m.r)&&m.r.length==6?m.r.map((v,k)=>nb_(v,k?0:-1,k?300:1e6)):null;
  if(nv){presente();diffuse();if(!AMI.cherche){toast(a.n,'a rejoint le groupe');chime([660,880])}}if(nv||s0!=a.n+a.b+a.e+a.h)majSalon();return}
 if(!a)return;
 if(m.k=='p'){a.vu=tt_();const q=a.q;q.push({t:tt_(),x:nb_(m.x,-1e6,1e6),y:nb_(m.y,-500,2000),z:nb_(m.z,-1e6,1e6),h:nb_(m.h,-1e4,1e4),l:nb_(m.l,-2,2),a:nb_(m.a,-1,7),v:nb_(m.v,0,150),s:nb_(m.s,0,1e7),r:nb_(m.r,-30,30)});if(q.length>12)q.shift();return}
 /* seul le chef choisit le lieu, lance la partie et retire quelqu'un */
 if(m.k=='salle'){if(chef()!=m.i||!by(MAPS,m.map)||!by(TIMES,m.time))return;const d=!AMI.S||AMI.S.go!=m.go,n={map:m.map,time:m.time,rain:!!m.rain,traf:m.traf?1:0,pub:m.pub?1:0,go:nb_(m.go,0,1e6),cc:m.cc?1:0,m:nb_(m.m,0,6)|0},ch=JSON.stringify(n)!=JSON.stringify(AMI.S),pr=!AMI.S;AMI.S=n;AMI.cherche=0;if(ch){applique();if(d&&!pr&&n.go){openSheet('');partir()}else majSalon()}return}
 if(m.k=='vire'&&m.q==AMI.id&&chef()==m.i){quitte();toast('Groupe quitté','le chef du groupe t’a retiré')}}
const tt_=()=>performance.now()/1000;
function part(a){if(a.o){scene.remove(a.o);a.et&&(a.et.material.map.dispose(),a.et.material.dispose())}AMI.L.delete(a.i);libereMoule(a.cle);toast(a.n||'Un pilote','a quitté le groupe');if(jeSuisChef()&&!AMI.S)AMI.S=reglages_();diffuse();majSalon()}
function libereMoule(c){if(!c||[...AMI.L.values()].some(a=>a.cle==c))return;const F=FANT[c];if(F){for(const k of['corps','ar','av'])F[k].dispose();delete FANT[c]}}
const reglages_=()=>({map:save.map,time:save.time,rain:!!save.rain,traf:avecV()?1:0,pub:AMI.prive?0:1,go:0,cc:0,m:0});
/* le lieu du groupe est prêté le temps de la partie, puis chacun retrouve le sien */
function applique(){const s=AMI.S;if(!s)return;if(!save.avant)save.avant={map:save.map,time:save.time,rain:save.rain,traf:save.traf};Object.assign(save,{map:s.map,time:s.time,rain:s.rain,traf:s.traf});persist()}
function rends(){if(save.avant){Object.assign(save,save.avant);delete save.avant;persist()}}rends();
let ouvN=0;const horsReseau=e=>{console.warn('amis',e);toast('Connexion impossible','vérifie ton réseau et réessaie')};
async function ouvre(code,cree){quitte();const n=++ouvN;AMI.lien=0;AMI.id='';AMI.code=code;AMI.cherche=tt_()+20;AMI.S=null;majSalon();let F;try{F=await LIAISON.pret()}catch(e){if(n==ouvN){quitte();horsReseau(e)}return}if(n!=ouvN||AMI.code!=code)return;
 AMI.id=F.id;AMI.t0=Date.now();AMI.w=AMI.sc=0;AMI.cherche=cree?0:tt_()+7;AMI.res=LIAISON.ouvre(F,code,recu);AMI.res.h=h=>{AMI.t0=h};AMI.res.plein=()=>{quitte();toast('Groupe complet','il y a déjà '+AMAX+' pilotes')};if(cree){AMI.S=reglages_();applique()}ecoute(0);presente();diffuse();majSalon()}
function quitte(){if(!AMI.code)return;ouvN++;AMI.lob?.retire?.();if(AMI.res){dire({k:'bye'});AMI.res.ferme()}AMI.res=null;AMI.code='';for(const a of[...AMI.L.values()]){if(a.o)scene.remove(a.o);AMI.L.delete(a.i);libereMoule(a.cle)}AMI.S=null;AMI.cherche=0;rends();$('amis').hidden=true;if(mode!='home')home();majSalon()}
/* la liste des groupes publics */
let ecN=0;function ecoute(on){if(!LIAISON)return;if(on&&!AMI.lob&&!ecN){ecN=1;LIAISON.pret().then(F=>{ecN=0;if(AMI.lob||AMI.code&&!(AMI.S&&AMI.S.pub))return;AMI.lob=LIAISON.ouvre(F,'public',m=>{if(!m||!estCode(m.c)||!MAPS.some(q=>q.id==m.map))return;const g={c:m.c,n:nomP(m.n),nb:nb_(m.nb,1,AMAX,1)|0,map:m.map,e:m.e?1:0,t:tt_()},o=AMI.pub.get(m.c);if(AMI.pub.size>40&&!o)return;AMI.pub.set(m.c,g);if(!o||o.nb!=g.nb||o.e!=g.e||o.map!=g.map)majSalon()})}).catch(()=>{ecN=0})}else if(!on&&AMI.lob&&!(AMI.S&&AMI.S.pub)){AMI.lob.ferme();AMI.lob=null;AMI.pub.clear()}}
function majSalon(){$('nav').classList.toggle('grp',!!AMI.code);if(sheet=='amis'&&!(document.activeElement&&document.activeElement.id=='gcode'))sheetUI()}
function partir(){if(mode!='home'){release();mode='home'}play();amiPlace()}
/* départ en ligne, côte à côte */
function amiPlace(){if(!AMI.code)return;const n=[AMI.id,...AMI.L.keys()].sort().indexOf(AMI.id),d=((n%4)-1.5)*1.25,e=floor(n/4)*3;if(MAP.free){S.X+=cos(S.H)*d-sin(S.H)*e;S.Z+=sin(S.H)*d+cos(S.H)*e}else{S.lat+=d*.7;S.s-=e}}
/* revenir près d'un ami */
function amiRejoint(){const l=[...AMI.L.values()].filter(a=>a.e&&a.q.length);if(!l.length)return;const d=a=>Math.hypot(a.q[a.q.length-1].x-P.x,a.q[a.q.length-1].z-P.z),a=l.sort((p,q)=>d(p)-d(q))[0],q=a.q[a.q.length-1];if(mode=='pause')resume();S.th=S.w=S.v=0;S.pot=S.wt=0;if(MAP.free){S.X=q.x-sin(q.h)*4;S.Z=q.z+cos(q.h)*4;S.H=q.h}else{S.s=max(5,q.s-5);S.lat=q.r}snap=true;P.px=undefined;world(S.s,1);say('Te voilà avec '+a.n,1.6)}
/* le nom au-dessus de la moto */
function etiqAmi(n){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='italic 800 40px "Barlow Condensed",Arial Narrow,Arial';const w=min(240,x.measureText(n).width+34);x.fillStyle='rgba(4,6,8,.9)';x.beginPath();x.moveTo(128-w/2+14,6);x.arcTo(128+w/2,6,128+w/2,58,14);x.arcTo(128+w/2,58,128-w/2,58,14);x.arcTo(128-w/2,58,128-w/2,6,14);x.arcTo(128-w/2,6,128+w/2,6,14);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(n,128,33);const m=new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,toneMapped:false});m.fog=false;const s=new T.Sprite(m);s.renderOrder=20;return s}
function habille(a){const cle='ami'+[a.b,a.p,a.no,...a.c].join('_');if(a.o&&a.cle==cle&&a.nn==a.n)return;if(!REAL[a.b]){charge(a.b);return}const sp_=save.paint[a.b],sn=save.num;let F;try{save.paint[a.b]=a.p;save.num=a.no;F=moule(cle,a.b,habit(...a.c),TOUCH?.045:.03)}finally{sp_===undefined?delete save.paint[a.b]:save.paint[a.b]=sp_;save.num=sn}if(!F)return;if(a.o){scene.remove(a.o);a.et.material.map.dispose();a.et.material.dispose()}const v=a.cle;a.cle=cle;a.nn=a.n;if(v!=cle)libereMoule(v);a.o=motard(F);a.et=etiqAmi(a.n);a.o.add(a.et)}
const tourne=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
/* à chaque image : envoyer ma position dix fois par seconde, placer les autres avec un léger retard pour qu'ils glissent sans à-coups */
function amiTic(dt){concTic(dt);if(!AMI.code){if(AMI.lob&&(AMI.tU-=dt)<0){AMI.tU=2;let c=0;for(const[k,g]of AMI.pub)if(tt_()-g.t>7){AMI.pub.delete(k);c=1}if(c)majSalon()}return}
 const t=tt_();if(AMI.cherche&&t>AMI.cherche){const seul=!AMI.L.size;if(seul&&AMI.lien&&AMI.res){AMI.cherche=0;AMI.S={...reglages_(),pub:0};applique();diffuse();majSalon();toast('Personne pour l’instant','tes amis entreront avec le code '+AMI.code);return}quitte();toast(seul?'Groupe introuvable':'Groupe indisponible',seul?'vérifie le code, ou demande un nouveau lien':'réessaie dans un instant');return}
 if(mode=='play'||mode=='crash'){AMI.w=max(AMI.w,R.wheel);AMI.sc=max(AMI.sc,Math.round(S.score))}
 if(AMI.res&&(AMI.tM-=dt)<0){AMI.tM=2;presente();diffuse();for(const a of[...AMI.L.values()])if(t-a.vu>9)part(a);if(jeSuisChef()&&AMI.S.pub){if(!AMI.lob)ecoute(1);AMI.lob?.envoie({c:AMI.code,n:nomP(save.pseudo),nb:AMI.L.size+1,map:AMI.S.map,e:AMI.S.go?1:0})}}
 if(enJeu()&&(AMI.tP-=dt)<0){AMI.tP=.1;const r=v=>Math.round(v*1000)/1000;dire({k:'p',x:r(P.x),y:r(P.y),z:r(P.z),h:r(P.h),l:r(mode=='crash'?1.35:roll.rotation.x),a:r(mode=='crash'?0:S.th),v:r(mode=='play'?S.v:0),s:r(S.s),r:r(S.lat)})}
 let mo=0;for(const a of AMI.L.values()){const vu=enJeu()&&mode!='revoir'&&a.e&&a.q.length>0&&t-a.q[a.q.length-1].t<4;if(vu&&!mo&&(!a.o||a.cle!='ami'+[a.b,a.p,a.no,...a.c].join('_')||a.nn!=a.n)){mo=1;habille(a)}if(!a.o)continue;a.o.visible=vu;if(!vu)continue;
  const q=a.q,T_=t-.22;let i=q.length-1;while(i>0&&q[i-1].t>T_)i--;const B=q[i],A=q[max(0,i-1)];let x,y,z,h,l,th,k;if(T_>=B.t||A==B){k=min(.35,max(0,T_-B.t));x=B.x+sin(B.h)*B.v*k;z=B.z-cos(B.h)*B.v*k;y=B.y;h=B.h;l=B.l;th=B.a}else{k=clamp((T_-A.t)/max(.001,B.t-A.t),0,1);if(Math.hypot(B.x-A.x,B.z-A.z)>30)k=1;x=lerp(A.x,B.x,k);y=lerp(A.y,B.y,k);z=lerp(A.z,B.z,k);h=tourne(A.h,B.h,k);l=lerp(A.l,B.l,k);th=lerp(A.a,B.a,k)}
  a.px=x;a.pz=z;const d=Math.hypot(x-cam.position.x,z-cam.position.z);a.o.met(x,y,z,h,l,th,B.v*dt);const e=max(1.1,d*.15);a.et.scale.set(e,e/4,1);a.et.position.set(0,2.05+e*.12,0);a.et.visible=d<600}
 if((AMI.tS-=dt)<0){AMI.tS=.5;amiHud()}}
const classe=()=>[{n:nomP(save.pseudo),w:AMI.w,s:AMI.sc,moi:1},...AMI.L.values()].sort((a,b)=>b.w-a.w||b.s-a.s),sec=v=>v.toFixed(1).replace('.',',')+' s';
function amiHud(){const e=$('amis'),on=!!AMI.code&&enJeu()&&$('pol').hidden;if(e.hidden==on)e.hidden=!on;if(!on)return;const l=classe(),k=l.findIndex(a=>a.moi),v=l.length>3&&k>2?[0,1,k]:[0,1,2].filter(i=>l[i]);const h=ccOn()?ccHud():v.map(i=>`<div${l[i].moi?' class="moi"':''}><i>${i+1}</i><span>${l[i].n}</span><b>${sec(l[i].w)}</b></div>`).join('');if(h!=AMI.sig)e.innerHTML=AMI.sig=h}
/* les amis sur le plan, ramenés au bord quand ils sont loin */
function amiPlan(x){for(const a of AMI.L.values()){if(!a.o||!a.o.visible)continue;const dx=a.px-S.X,dz=a.pz-S.Z,d=Math.hypot(dx,dz),k=min(1,150/max(d,1));x.save();x.translate(S.X+dx*k,S.Z+dz*k);x.rotate(S.H);x.fillStyle='#fff';x.beginPath();x.arc(0,0,14,0,7);x.fill();x.fillStyle='#d6249f';x.beginPath();x.arc(0,0,10.5,0,7);x.fill();x.restore()}}
/* ---------- le salon ---------- */
const lienGroupe=()=>location.origin+location.pathname+'?groupe='+AMI.code;
SHEETS.amis=()=>{if(!AMI.code){ecoute(1);const g=[...AMI.pub.values()];return`<div class="li"><div><b>Ton nom</b><small>ce que tes amis verront</small></div><input id="psd" maxlength="9" value="${nomP(save.pseudo)}" aria-label="Ton nom"></div>
 <h3>Créer un groupe</h3>${seg('gpriv',[[1,'Privé'],[0,'Public']],AMI.prive)}<p>${AMI.prive?'Seuls ceux qui ont ton code ou ton lien peuvent entrer.':'Ton groupe apparaît dans la liste, tout le monde peut entrer.'}</p>${btn('gcree',1,'Créer le groupe','big')}
 <h3>Rejoindre avec un code</h3><div class="li"><input id="gcode" maxlength="6" placeholder="CODE" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Code du groupe">${btn('gjoin',1,'Rejoindre')}</div>
 <h3>Groupes publics</h3>${g.length?g.map(o=>`<div class="li"><div><b>Groupe de ${o.n}</b><small>${by(MAPS,o.map).name}, ${o.nb} sur ${AMAX}${o.e?', partie en cours':''}</small></div>${o.nb<AMAX?btn('gva',o.c,'Entrer'):'<span>Complet</span>'}</div>`).join(''):'<p>Aucun groupe public pour l’instant.</p>'}`}
 if(AMI.cherche)return'<div class="myst"><b>Connexion au groupe…</b></div>';
 const c=chef(),moi=c==AMI.id,s=AMI.S,l=[{i:AMI.id,n:nomP(save.pseudo),b:save.bike,e:0,w:AMI.w,moi:1},...AMI.L.values()];
 return`<div class="code"><small>Code du groupe ${s.pub?'public':'privé'}</small><b>${AMI.code}</b>${btn('ginv',1,'Inviter')}</div>
 ${moi?btn('go_',1,s.go?'Relancer pour tous':'Lancer la partie','big'):s.go?btn('grej',1,'Rejoindre la partie','big'):'<p>Le chef du groupe va lancer la partie.</p>'}
 <h3>Pilotes, ${l.length} sur ${AMAX}</h3>${l.map(a=>`<div class="li"><div><b>${a.n}${a.moi?' (toi)':''}</b><small>${a.i==c?'chef du groupe, ':''}${by(BIKES,a.b).name}${a.e?', en piste':''}${a.w?', meilleur wheeling '+sec(a.w):''}</small></div>${moi&&!a.moi?btn('gvire',a.i,'Retirer'):''}</div>`).join('')}
 ${moi?`<h3>Partie</h3>${seg('gcc',[[0,'Roulage libre'],[1,'Concours']],s.cc)}${s.cc?'<p>Cinq manches de 30 secondes. Le plus long wheeling de chaque manche marque 5 points, puis 3, 2 et 1. Une chute annule l’essai en cours.</p>':''}<h3>Réglages du groupe</h3><div class="seg lx">${MAPS.filter(m=>owns('maps',m.id)||m.free).map(m=>`<button data-a="gmap" data-v="${m.id}" aria-pressed="${m.id==s.map}">${m.name}</button>`).join('')}</div>${seg('gtime',TIMES.map(t=>[t.id,t.name]),s.time)}${seg('gtraf',[[1,'Avec voitures'],[0,'Sans voitures']],s.traf)}${seg('gpub',[[0,'Privé'],[1,'Public']],s.pub)}`:`<p>${by(MAPS,s.map).name}, ${by(TIMES,s.time).name.toLowerCase()}, ${s.traf?'avec':'sans'} voitures${s.cc?', concours en 5 manches':''}.</p>`}
 ${s.traf?'<p>Chacun a ses propres voitures : elles ne sont pas les mêmes d’un écran à l’autre.</p>':''}${btn('gquit',1,'Quitter le groupe')}`};
TITLES.amis='À plusieurs';
const chg_=o=>{if(!jeSuisChef())return;Object.assign(AMI.S,o);applique();diffuse()};
Object.assign(ACT,{gpriv(v){AMI.prive=+v},gcree(){ouvre(auHasard(6),1)},gva(v){if(estCode(v))ouvre(v)},gjoin(){const v=$('gcode').value.toUpperCase().replace(/[^A-Z2-9]/g,'');$('gcode').blur();estCode(v)?(ouvre(v),AMI.lien=1):toast('Code incomplet','il a 6 lettres ou chiffres')},
 ginv(){const u=lienGroupe(),d={title:'En Y',text:'Viens rouler avec moi sur En Y, code '+AMI.code,url:u};if(TOUCH&&navigator.share)navigator.share(d).catch(()=>{});else(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('Lien copié','envoie-le à tes amis')).catch(()=>toast('Code '+AMI.code,'donne-le à tes amis'))},
 gmap(v){if(by(MAPS,v))chg_({map:v})},gtime(v){chg_({time:v})},gtraf(v){chg_({traf:+v})},gcc(v){chg_({cc:+v?1:0,m:0})},gpub(v){AMI.prive=+v?0:1;chg_({pub:+v});if(!+v&&AMI.lob){AMI.lob.ferme();AMI.lob=null}},gvire(v){if(jeSuisChef()&&AMI.L.has(v)){dire({k:'vire',q:v});part(AMI.L.get(v))}},
 go_(){if(!jeSuisChef())return;AMI.S.go++;AMI.S.m=AMI.S.cc?1:0;diffuse();setTimeout(()=>{openSheet('');libere();partir()},0)},grej(){setTimeout(()=>{openSheet('');libere();partir()},0)},gquit(){quitte()}});
$('bAmi').onclick=()=>{amiRejoint()};
addEventListener('pagehide',()=>dire({k:'bye'}));
{const m=/[?#&]groupe=([A-Za-z2-9]{6})\b/.exec(location.href);if(m&&LIAISON&&estCode(m[1].toUpperCase()))setTimeout(()=>{history.replaceState(null,'',location.pathname);openSheet('amis');ouvre(m[1].toUpperCase());AMI.lien=1},600)}
