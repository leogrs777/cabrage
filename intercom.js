'use strict';
/* Intercom du casque : un bouton lance la musique pendant qu'on roule. Quatre morceaux écrits pour le jeu et joués par le synthé,
   plus les fichiers audio que le joueur choisit : ils restent sur son appareil, rien n'est envoyé. */
const MORC=[
 {n:'Nuit à Miami',bpm:104,s:'nuit',v:2.4},
 {n:'Bitume chaud',bpm:126,s:'house',v:2.2},
 {n:'Rupteur',bpm:142,s:'trap',v:1.05},
 {n:'Dernier virage',bpm:84,s:'lofi',v:2.7},
 {n:'La Corniche',bpm:118,s:'sud',v:1.9},
 {n:'Quartier nord',bpm:146,s:'sud2',v:1.35},
 {n:'Été au port',bpm:128,s:'sud3',v:1.8}];
const INT={i:save.piste|0,n:0,t:0,el:null,src:null,fich:[],gain:null,led:0};
const mi=(...a)=>a,esc=s=>String(s).slice(0,34).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),ACC={house:[mi(53,56,60,63),mi(51,55,58,62),mi(49,53,56,60),mi(51,55,58,63)],trap:[mi(50,53,57),mi(50,53,57),mi(46,50,53),mi(45,49,52)],sud:[mi(57,60,64),mi(53,57,60),mi(48,52,55),mi(55,59,62)],sud2:[mi(52,55,59),mi(48,52,55),mi(50,54,57),mi(47,50,54)],sud3:[mi(50,53,57),mi(46,50,53),mi(53,57,60),mi(48,52,55)],lofi:[mi(50,53,57,60,64),mi(43,53,59,62,64),mi(48,52,55,59,62),mi(45,52,55,60,64)]};
/* briques sonores */
function iKick(t,v=.42,f=130,d=.2){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(42,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(eng.mus);o.start(t);o.stop(t+d+.02)}
function iBruit(t,f,d,v,type='highpass'){const b=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();b.buffer=eng.nb;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);b.connect(q).connect(g).connect(eng.mus);b.start(t,rnd()*.5,d+.01)}
/* basse grave qui glisse d'une note à l'autre */
function iSub(t,m0,m1,d,v){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(hz(m0),t);o.frequency.setValueAtTime(hz(m0),t+d*.55);o.frequency.exponentialRampToValueAtTime(hz(m1),t+d*.8);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(eng.mus);o.start(t);o.stop(t+d+.02)}
const JOUE={
 house(n,t){const s=n%16,m=floor(n/16),c=ACC.house[m%4],plein=m%16>1,haut=m%16>7;
  if(s%4==0&&m%16!=15)iKick(t,.44);if(s%4==2)iBruit(t,7500,.07,.11);if(plein&&(s==4||s==12))iBruit(t,1500,.13,.16,'bandpass');
  if([2,3,6,10,11,14].includes(s))note(t,hz(c[0]-24+(s==11?12:0)),.16,.26,'sawtooth',520);
  if([0,3,6,10,13].includes(s))for(const k of c)note(t,hz(k+12),.20,.038,'sawtooth',haut?2600:1400);
  if(haut&&[0,2,5,8,10,13].includes(s))note(t,hz(c[(s*5+m)%4]+24),.18,.045,'square',3000)},
 trap(n,t){const s=n%32,m=floor(n/32),c=ACC.trap[m%4],bas=c[0]-24;
  if([0,10,20].includes(s)||m%4==3&&s==27)iKick(t,.46,150,.16);if(s==8||s==24){iBruit(t,1900,.17,.24,'bandpass');iBruit(t,5000,.10,.07)}
  if(m>1){if(s%2==0)iBruit(t,8200,.035,.085);if(m%2&&s>=28||s==14||s==15)iBruit(t,8200,.025,.06)}
  if(s==0)iSub(t,bas+12,bas+12,.75,.30);if(s==10)iSub(t,bas+12,bas+(m%2?15:10),.65,.30);if(s==20)iSub(t,bas+12,bas+(m%4==2?17:12),.85,.30);
  const mel=[0,-1,-1,2,-1,-1,1,-1,3,-1,-1,2,-1,1,-1,-1],k=mel[(s>>1)%16];if(s%2==0&&k>=0)note(t,hz(k==3?c[0]+27:c[k%3]+24),.42,.075,'triangle',2600);
  if(s==0)for(const q of c)note(t,hz(q),2.4,.026,'sawtooth',700)},
 /* été du sud : guitare pincée, caisse en trois trois deux, chant de synthé doux */
 sud(n,t){const s=n%16,m=floor(n/16),c=ACC.sud[m%4],plein=m%16>1;if(plein&&s%4==0)iKick(t,.40);if(plein&&[3,6,11,14].includes(s)){iBruit(t,1700,.10,.17,'bandpass');iBruit(t,5200,.05,.06)}if(plein&&s%2==1)iBruit(t,8000,.03,.05);
  const g=[0,2,1,2,0,2,1,2][(s>>1)%8];if(s%2==0||s==7||s==15)note(t,hz(c[g]+12),.34,.10,'triangle',3600),note(t,hz(c[g]+24),.12,.03,'square',2600);if([0,3,6,8,11,14].includes(s)&&plein)note(t,hz(c[0]-24+(s==14?7:0)),.20,.24,'sawtooth',420);
  if(m%16>7){const L=[[0,72],[3,71],[6,69],[8,69],[11,67],[14,64]],q=L.find(q=>q[0]==s);if(q)note(t,hz(q[1]+[0,-3,-5,-2][m%4]+(m%8>5?5:0)),.36,.085,'sine',3000)}},
 sud2(n,t){const s=n%32,m=floor(n/32),c=ACC.sud2[m%4];if([0,6,16,22].includes(s))iKick(t,.44,150,.17);if(s==8||s==24){iBruit(t,1800,.16,.23,'bandpass');iBruit(t,5200,.09,.07)}if(m>0&&(s%2==0||m%2&&s>27))iBruit(t,8300,.03,s%4?.06:.085);if(s==0||s==6||s==16||s==22)iSub(t,c[0]-12,c[0]-(s==22?5:12),.5,.28);
  const p=[0,1,2,1,0,1,2,1];if(s%4==0)note(t,hz(c[p[s>>2]]+24),.5,.075,'triangle',2400);if(s==0)for(const k of c)note(t,hz(k+12),2.2,.032,'triangle',1200);if(m%8>3&&[2,6,10,18,22,26,30].includes(s))note(t,hz([76,74,71,72,71,69,67][[2,6,10,18,22,26,30].indexOf(s)]-(m%4==3?1:0)),.30,.07,'sine',2800)},
 sud3(n,t){const s=n%16,m=floor(n/16),c=ACC.sud3[m%4],haut=m%16>7;if(s%4==0)iKick(t,.44);if(s%4==2)iBruit(t,7600,.06,.10);if(m>1&&(s==4||s==12)){iBruit(t,1500,.12,.17,'bandpass')}if([2,6,10,14].includes(s))for(const k of c)note(t,hz(k+12),.16,.045,'sawtooth',haut?2800:1700);if([0,3,6,8,11,14].includes(s))note(t,hz(c[0]-12-(c[0]>50?12:0)),.17,.24,'sawtooth',460);
  if(haut){const L={0:74,2:77,4:76,6:74,8:72,10:74,13:69},q=L[s];if(q)note(t,hz(q-(m%4==1?2:m%4==3?2:0)),.24,.07,'square',2200)}},
 lofi(n,t){const s=n%16,m=floor(n/16),c=ACC.lofi[m%4],sw=s%2?.045:0;t+=sw;
  if(s==0||s==7||s==10)iKick(t,.34,110,.18);if(s==4||s==12)iBruit(t,1300,.14,.15,'bandpass');if(s%2==0)iBruit(t,6500,.04,.05);
  if(s==0||s==6)c.forEach((k,i)=>note(t+i*.012,hz(k),s?.9:1.5,.05,'triangle',1500));if(s==0||s==8||s==11)note(t,hz(c[0]-12),.42,.20,'sine',500);
  if(m%8>3&&[2,5,9,14].includes(s))note(t,hz(c[(s+m)%5]+12),.6,.045,'sine',2200);if(rnd()<.35)iBruit(t+rnd()*.1,3000,.008,.03)}};
const iRoule=()=>mode=='play'||mode=='crash',iPerso=()=>INT.i>=MORC.length&&INT.fich[INT.i-MORC.length];
/* musique de fond du joueur : un fichier de son appareil, en boucle, au menu comme en roulant ; l'intercom passe devant quand il est allumé */
const FON={f:null,el:null,g:null,u:'',G:-1,att:0},FONV=[.22,.42,.75];
const fonBase=()=>new Promise((ok,ko)=>{const r=indexedDB.open('eny-fond',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function fonLis(){try{const d=await fonBase(),q=d.transaction('f').objectStore('f').get('fond');const f=await new Promise((ok,ko)=>{q.onsuccess=()=>ok(q.result);q.onerror=ko});if(f&&!FON.f)FON.f=f}catch{}}
async function fonMet(f){if(!f)return;if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name))return toast('Aucun fichier audio reconnu');audio();FON.f=f;save.music=true;persist();vol();if(sheet=='reglages')sheetUI();toast('Musique de fond',f.name.replace(/\.[^.]+$/,'').slice(0,34));try{const d=await fonBase(),t=d.transaction('f','readwrite');t.objectStore('f').put(f,'fond');await new Promise((ok,ko)=>{t.oncomplete=ok;t.onerror=t.onabort=ko})}catch{toast('Musique gardée jusqu’à la fermeture du jeu')}}
async function fonVide(){FON.f=null;if(FON.el)FON.el.pause();try{const d=await fonBase();d.transaction('f','readwrite').objectStore('f').delete('fond')}catch{}}
function fonJoue(r){const o=!!(FON.f&&ac&&save.music&&!save.mute&&mode!='revoir'&&!(r&&save.int));
 if(!o){if(FON.el&&!FON.el.paused)FON.el.pause();FON.G=-1;return false}
 if(!FON.el){FON.el=new Audio();FON.el.loop=true;FON.g=ac.createGain();FON.g.gain.value=0;ac.createMediaElementSource(FON.el).connect(FON.g).connect(ac.destination);FON.el.onerror=()=>{if(!FON.f)return;fonVide();toast('Ce fichier ne se lit pas','essaie un MP3 ou un M4A');if(sheet=='reglages')sheetUI()}}
 if(FON.cur!=FON.f){if(FON.u)URL.revokeObjectURL(FON.u);FON.cur=FON.f;FON.el.src=FON.u=URL.createObjectURL(FON.f)}
 if(FON.el.paused&&!FON.att&&!document.hidden){FON.att=1;FON.el.play().catch(()=>{}).finally(()=>setTimeout(()=>FON.att=0,300))}
 const G=FONV[save.fonv??1]*(mode=='pause'||mode=='photo'?.45:1);if(FON.G!=G){FON.G=G;FON.g.gain.setTargetAtTime(G,ac.currentTime,.12)}return true}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(FON.el)FON.el.pause();if(ac)muzStop(.05)}});
const fonUI=()=>`<div class="li"><div><b>Musique de fond</b><small>${FON.f?'la tienne, au menu et en roulant':'celles du jeu, au garage et en roulant'}</small></div>${seg('music',[[1,'Oui'],[0,'Non']],+save.music)}</div><div class="li"><div><b>${FON.f?esc(FON.f.name.replace(/\.[^.]+$/,'')):'Mettre ta musique'}</b><small>un fichier audio de ton appareil, joué en boucle. Il reste chez toi</small></div><label class="fic">${FON.f?'Changer':'Choisir'}<input id="fonF" type="file" accept="audio/*"></label></div><div class="li"><div><b>Volume de la musique</b></div>${seg('fonv',[[0,'Bas'],[1,'Moyen'],[2,'Fort']],save.fonv??1)}</div>${FON.f?`<div class="li"><div><b>Reprendre la musique du jeu</b></div>${btn('fonx',1,'Retirer','no')}</div>`:''}`;
/* musiques du jeu (dossier musique) : une liste par ambiance, fondu entre deux morceaux. f absent = morceau pas encore fourni, il est sauté */
const MUZ={eny:{n:'En Y'},corniche:{n:'Corniche',f:'corniche.m4a?v=1'},visiere:{n:'Visière fumée',f:'visiere-fumee.m4a?v=1'},plein:{n:'Dernier plein',f:'dernier-plein.m4a?v=1'}},
 MUL={garage:['eny','plein'],jour:['corniche','eny'],nuit:['visiere','eny'],chasse:['visiere']},MZ={k:'',s:null,g:null,t0:0,ch:'',pos:{},buf:{},cha:-1e9,rate:{}};
function muzListe(){if(mode=='home')return MUL.garage;const t=performance.now();if(MAP.free&&POL.on||VIE.act&&VIE.act.t=='rival')MZ.cha=t;return t-MZ.cha<6000?MUL.chasse:TM=='nuit'?MUL.nuit:MUL.jour}
function muzStop(f=.5){if(!MZ.s)return;const{s,g,k}=MZ,t=ac.currentTime;MZ.pos[k]=(t-MZ.t0)%s.buffer.duration;s.onended=null;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+f);s.stop(t+f+.05);MZ.s=MZ.g=null;MZ.k=''}
/* morceau décodé à la demande ; seul celui qui joue reste en mémoire */
async function muzCharge(k){if(MZ.ch||performance.now()<(MZ.rate[k]||0))return;MZ.ch=k;try{const q=await fetch('musique/'+MUZ[k].f);if(!q.ok)throw 0;const b=await ac.decodeAudioData(await q.arrayBuffer());MZ.buf={[k]:b}}catch{MZ.rate[k]=performance.now()+20000}MZ.ch=''}
function muzJoue(r){const o=!FON.f&&ac&&ac.state=='running'&&save.music&&!save.mute&&mode!='revoir'&&!document.hidden&&!(mode!='home'&&save.int);if(!o){muzStop(.15);return false}
 const L=muzListe().filter(k=>MUZ[k].f);if(!L.length){muzStop();return false}
 if(!L.includes(MZ.k)){const k=L.includes(MZ.nx)?MZ.nx:L[0];if(MZ.s){muzStop(.8)}const b=MZ.buf[k];if(!b){muzCharge(k);return true}
  const s=ac.createBufferSource(),g=ac.createGain(),p=MZ.pos[k]||0;s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g).connect(ac.destination);s.start(0,p);Object.assign(MZ,{s,g,k,t0:ac.currentTime-p,G:-1,nx:''})}
 /* fin du morceau : au suivant de la liste, ou en boucle s'il est seul */
 if(ac.currentTime-MZ.t0>=MZ.s.buffer.duration-.06){if(L.length>1){const k=MZ.k;MZ.nx=L[(L.indexOf(k)+1)%L.length];muzStop(.05);MZ.pos[k]=0;return true}MZ.t0+=MZ.s.buffer.duration}
 const G=FONV[save.fonv??1]*(mode=='pause'||mode=='photo'?.4:mode=='home'?1:.8);if(MZ.G!=G){MZ.G=G;MZ.g.gain.setTargetAtTime(G,ac.currentTime,.25)}return true}
/* remplace la boucle de fond : dans les menus c'est le réglage Musique, en roulant c'est le bouton intercom */
function music(){const r=iRoule(),fo=fonJoue(r)||muzJoue(r),on=!fo&&!save.mute&&r&&!!save.int,p=r&&on&&iPerso();
 if(INT.el){if(p){if(INT.el.paused&&!INT.att){INT.att=1;INT.el.play().catch(()=>{}).finally(()=>INT.att=0)}}else if(!INT.el.paused)INT.el.pause()}
 if(on){const G=r?p?.8:.3*(MORC[INT.i]||MORC[0]).v:.3;if(INT.G!=G){INT.G=G;eng.mus.gain.setTargetAtTime(G,ac.currentTime,.08)}}else INT.G=0;
 if(!on||p){eng.nt=ac.currentTime+.05;return}if(eng.nt<ac.currentTime-.3)eng.nt=ac.currentTime+.05;
 const M=r?MORC[INT.i]||MORC[0]:MORC[0];while(eng.nt<ac.currentTime+.18){const n=eng.n++;M.s=='nuit'?nuit(n,eng.nt):JOUE[M.s](n,eng.nt);eng.nt+=60/M.bpm/4}}
const iListe=()=>[...MORC.map(m=>m.n),...INT.fich.map(f=>f.name.replace(/\.[^.]+$/,''))],iNom=()=>iListe()[INT.i]||MORC[0].n;
function iCharge(){if(!INT.fich.length||INT.i<MORC.length||!ac)return;const f=INT.fich[INT.i-MORC.length];if(!f)return;
 if(!INT.el){INT.el=new Audio();INT.el.onended=()=>iSuivant();ac.createMediaElementSource(INT.el).connect(eng.mus)}
 if(INT.cur!=f){if(INT.url)URL.revokeObjectURL(INT.url);INT.cur=f;INT.el.src=INT.url=URL.createObjectURL(f)}}
function iPiste(i){const n=iListe().length;INT.i=(i%n+n)%n;save.piste=INT.i;persist();if(eng){eng.n=0;eng.nt=ac.currentTime+.12}iCharge();iVue()}
/* une fois dans ses propres morceaux, on tourne dedans, l'un après l'autre */
const iSuivant=()=>{const n=iListe().length;iPiste(INT.i>=MORC.length&&INT.i+1>=n?MORC.length:INT.i+1)};
function intercom(v){audio();save.int=v??!save.int;persist();if(INT.i>=iListe().length)INT.i=0;iCharge();chime(save.int?[880,1175,1568]:[1175,784]);if(save.int&&eng){eng.n=0;eng.nt=ac.currentTime+.45}vol();iVue()}
function iVue(){$('bInt').classList.toggle('on',!!save.int);$('intP').hidden=!save.int;$('intN').textContent=iNom()}
/* morceaux du joueur : gardés dans le navigateur pour la prochaine fois */
const iBase=()=>new Promise((ok,ko)=>{const r=indexedDB.open('eny-musique',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function iLis(){try{const d=await iBase(),q=d.transaction('f').objectStore('f').getAll();INT.fich=await new Promise((ok,ko)=>{q.onsuccess=()=>ok(q.result);q.onerror=ko});iVue()}catch{}}
async function iAjoute(L){const F=[...L].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)).slice(0,40-INT.fich.length);if(!F.length){toast(INT.fich.length>=40?'40 morceaux au maximum':'Aucun fichier audio reconnu');return}
 const i=iListe().length;INT.fich.push(...F);audio();save.int=true;iPiste(i);openSheet('musique');toast(F.length>1?F.length+' morceaux ajoutés':'Morceau ajouté');try{const d=await iBase(),o=d.transaction('f','readwrite').objectStore('f');for(const f of F)o.add(f)}catch{toast('Morceaux gardés jusqu’à la fermeture du jeu')}}
async function iVide(){INT.fich=[];if(INT.el)INT.el.pause();INT.cur=null;iPiste(0);openSheet('musique');try{const d=await iBase();d.transaction('f','readwrite').objectStore('f').clear()}catch{}}
$('bInt').onclick=()=>intercom();$('intP').onclick=()=>iSuivant();
addEventListener('keydown',e=>{if(e.repeat||mode!='play'||/INPUT|TEXTAREA/.test(e.target.tagName||''))return;if(e.code=='KeyJ')intercom();else if(e.code=='KeyL'&&save.int)iSuivant()});
TITLES.musique='Intercom';
SHEETS.musique=()=>`<div class="li"><div><b>Musique en roulant</b><small>${TOUCH?'le bouton casque, en haut de l’écran':'touche J, puis L pour le morceau suivant'}</small></div>${seg('inton',[[1,'Oui'],[0,'Non']],+!!save.int)}</div>${iListe().map((n,i)=>`<div class="li"><div><b>${esc(n)}</b><small>${i<MORC.length?'écrit pour le jeu':'à toi'}</small></div>${btn('intp',i,i==INT.i?'Choisi':'Choisir',i==INT.i?'':'no')}</div>`).join('')}<div class="li"><div><b>Ta playlist${INT.fich.length?' : '+INT.fich.length+(INT.fich.length>1?' morceaux':' morceau'):''}</b><small>choisis jusqu’à 40 fichiers d’un coup, ils s’enchaînent. Ils restent sur ton appareil</small></div><label class="fic">Ajouter<input id="intF" type="file" accept="audio/*" multiple></label></div>${INT.fich.length?`<div class="li"><div><b>Retirer mes morceaux</b></div>${btn('intv',1,'Retirer','no')}</div>`:''}`;
Object.assign(ACT,{intou(){openSheet('musique')},inton(v){intercom(!!+v)},intp(v){iPiste(+v)},intv(){iVide()}});
$('sb').addEventListener('change',e=>{if(e.target.id=='intF')iAjoute(e.target.files);else if(e.target.id=='fonF')fonMet(e.target.files[0])});Object.assign(ACT,{fonv(v){save.fonv=+v},fonx(){fonVide()}});fonLis();
if(!save.zik){save.zik=1;save.music=true;persist()}/* les musiques du jeu sont arrivées : allumées une fois, réglage libre ensuite */
iVue();iLis();
