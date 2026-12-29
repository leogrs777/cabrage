'use strict';
/* Intercom du casque : un bouton lance la musique pendant qu'on roule. Quatre morceaux écrits pour le jeu et joués par le synthé,
   plus les fichiers audio que le joueur choisit : ils restent sur son appareil, rien n'est envoyé. */
const MORC=[
 {n:'Nuit à Miami',bpm:104,s:'nuit',v:2.4},
 {n:'Bitume chaud',bpm:126,s:'house',v:2.2},
 {n:'Rupteur',bpm:142,s:'trap',v:1.05},
 {n:'Dernier virage',bpm:84,s:'lofi',v:2.7}];
const INT={i:save.piste|0,n:0,t:0,el:null,src:null,fich:[],gain:null,led:0};
const mi=(...a)=>a,esc=s=>String(s).slice(0,34).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),ACC={house:[mi(53,56,60,63),mi(51,55,58,62),mi(49,53,56,60),mi(51,55,58,63)],trap:[mi(50,53,57),mi(50,53,57),mi(46,50,53),mi(45,49,52)],lofi:[mi(50,53,57,60,64),mi(43,53,59,62,64),mi(48,52,55,59,62),mi(45,52,55,60,64)]};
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
 lofi(n,t){const s=n%16,m=floor(n/16),c=ACC.lofi[m%4],sw=s%2?.045:0;t+=sw;
  if(s==0||s==7||s==10)iKick(t,.34,110,.18);if(s==4||s==12)iBruit(t,1300,.14,.15,'bandpass');if(s%2==0)iBruit(t,6500,.04,.05);
  if(s==0||s==6)c.forEach((k,i)=>note(t+i*.012,hz(k),s?.9:1.5,.05,'triangle',1500));if(s==0||s==8||s==11)note(t,hz(c[0]-12),.42,.20,'sine',500);
  if(m%8>3&&[2,5,9,14].includes(s))note(t,hz(c[(s+m)%5]+12),.6,.045,'sine',2200);if(rnd()<.35)iBruit(t+rnd()*.1,3000,.008,.03)}};
const iRoule=()=>mode=='play'||mode=='crash',iPerso=()=>INT.i>=MORC.length&&INT.fich[INT.i-MORC.length];
/* remplace la boucle de fond : dans les menus c'est le réglage Musique, en roulant c'est le bouton intercom */
function music(){const r=iRoule(),on=!save.mute&&(r?save.int:mode!='pause'&&mode!='revoir'&&save.music),p=r&&on&&iPerso();
 if(INT.el){if(p){if(INT.el.paused&&!INT.att){INT.att=1;INT.el.play().catch(()=>{}).finally(()=>INT.att=0)}}else if(!INT.el.paused)INT.el.pause()}
 if(on){const G=r?p?.8:.3*(MORC[INT.i]||MORC[0]).v:.3;if(INT.G!=G){INT.G=G;eng.mus.gain.setTargetAtTime(G,ac.currentTime,.08)}}else INT.G=0;
 if(!on||p){eng.nt=ac.currentTime+.05;return}if(eng.nt<ac.currentTime-.3)eng.nt=ac.currentTime+.05;
 const M=r?MORC[INT.i]||MORC[0]:MORC[0];while(eng.nt<ac.currentTime+.18){const n=eng.n++;M.s=='nuit'?nuit(n,eng.nt):JOUE[M.s](n,eng.nt);eng.nt+=60/M.bpm/4}}
const iListe=()=>[...MORC.map(m=>m.n),...INT.fich.map(f=>f.name.replace(/\.[^.]+$/,''))],iNom=()=>iListe()[INT.i]||MORC[0].n;
function iCharge(){if(!INT.fich.length||INT.i<MORC.length||!ac)return;const f=INT.fich[INT.i-MORC.length];if(!f)return;
 if(!INT.el){INT.el=new Audio();INT.el.onended=()=>iSuivant();ac.createMediaElementSource(INT.el).connect(eng.mus)}
 if(INT.cur!=f){if(INT.url)URL.revokeObjectURL(INT.url);INT.cur=f;INT.el.src=INT.url=URL.createObjectURL(f)}}
function iPiste(i){const n=iListe().length;INT.i=(i%n+n)%n;save.piste=INT.i;persist();if(eng){eng.n=0;eng.nt=ac.currentTime+.12}iCharge();iVue()}
const iSuivant=()=>iPiste(INT.i+1);
function intercom(v){audio();save.int=v??!save.int;persist();if(INT.i>=iListe().length)INT.i=0;iCharge();chime(save.int?[880,1175,1568]:[1175,784]);if(save.int&&eng){eng.n=0;eng.nt=ac.currentTime+.45}vol();iVue()}
function iVue(){$('bInt').classList.toggle('on',!!save.int);$('intP').hidden=!save.int;$('intN').textContent=iNom()}
/* morceaux du joueur : gardés dans le navigateur pour la prochaine fois */
const iBase=()=>new Promise((ok,ko)=>{const r=indexedDB.open('eny-musique',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
async function iLis(){try{const d=await iBase(),q=d.transaction('f').objectStore('f').getAll();INT.fich=await new Promise((ok,ko)=>{q.onsuccess=()=>ok(q.result);q.onerror=ko});iVue()}catch{}}
async function iAjoute(L){const F=[...L].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)).slice(0,20-INT.fich.length);if(!F.length){toast(INT.fich.length>=20?'20 morceaux au maximum':'Aucun fichier audio reconnu');return}
 const i=iListe().length;INT.fich.push(...F);audio();save.int=true;iPiste(i);openSheet('musique');toast(F.length>1?F.length+' morceaux ajoutés':'Morceau ajouté');try{const d=await iBase(),o=d.transaction('f','readwrite').objectStore('f');for(const f of F)o.add(f)}catch{toast('Morceaux gardés jusqu’à la fermeture du jeu')}}
async function iVide(){INT.fich=[];if(INT.el)INT.el.pause();INT.cur=null;iPiste(0);openSheet('musique');try{const d=await iBase();d.transaction('f','readwrite').objectStore('f').clear()}catch{}}
$('bInt').onclick=()=>intercom();$('intP').onclick=()=>iSuivant();
addEventListener('keydown',e=>{if(e.repeat||mode!='play'||/INPUT|TEXTAREA/.test(e.target.tagName||''))return;if(e.code=='KeyJ')intercom();else if(e.code=='KeyL'&&save.int)iSuivant()});
TITLES.musique='Intercom';
SHEETS.musique=()=>`<div class="li"><div><b>Musique en roulant</b><small>${TOUCH?'le bouton casque, en haut de l’écran':'touche J, puis L pour le morceau suivant'}</small></div>${seg('inton',[[1,'Oui'],[0,'Non']],+!!save.int)}</div>${iListe().map((n,i)=>`<div class="li"><div><b>${esc(n)}</b><small>${i<MORC.length?'écrit pour le jeu':'à toi'}</small></div>${btn('intp',i,i==INT.i?'Choisi':'Choisir',i==INT.i?'':'no')}</div>`).join('')}<div class="li"><div><b>Ta musique</b><small>elle reste sur ton appareil, tes amis ne l’entendent pas</small></div><label class="fic">Ajouter<input id="intF" type="file" accept="audio/*" multiple></label></div>${INT.fich.length?`<div class="li"><div><b>Retirer mes morceaux</b></div>${btn('intv',1,'Retirer','no')}</div>`:''}`;
Object.assign(ACT,{intou(){openSheet('musique')},inton(v){intercom(!!+v)},intp(v){iPiste(+v)},intv(){iVide()}});
$('sb').addEventListener('change',e=>{if(e.target.id=='intF')iAjoute(e.target.files)});
iVue();iLis();
