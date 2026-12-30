// Concours de wheeling entre amis : cinq manches de trente secondes, tout le monde en même temps, le plus long wheeling marque le plus de points
const CCR={m:0,go:-1,t:0,best:0,cur:0,r:[0,0,0,0,0],k:-1,fin:0,sig:''},CCN=5,CCAV=4,CCD=30,CCP=7,CCPT=[5,3,2,1,1,1,1,1];
const ccOn=()=>!!(AMI.code&&AMI.S&&AMI.S.cc==1&&AMI.S.m>0),ccMoi=()=>[CCR.go,...CCR.r.map(v=>Math.round(v*10))];
/* tout le monde calcule les mêmes points à partir des mêmes temps */
function ccClasse(){const L=[{n:nomP(save.pseudo),moi:1,i:AMI.id,r:CCR.r.map(v=>Math.round(v*10)/10)},...[...AMI.L.values()].map(a=>({n:a.n,i:a.i,r:a.cr&&a.cr[0]==CCR.go?a.cr.slice(1).map(v=>v/10):[0,0,0,0,0]}))];for(const a of L)a.pt=0;
 for(let m=0;m<CCN;m++){if(m+1>CCR.m||m+1==CCR.m&&CCR.t<CCAV+CCD)continue;for(const a of L)if(a.r[m]>0)a.pt+=CCPT[L.filter(b=>b.r[m]>a.r[m]).length]||0}
 for(const a of L){a.mx=max(...a.r);a.mm=a.r[clamp(CCR.m,1,CCN)-1]}return L.sort((a,b)=>b.pt-a.pt||b.mx-a.mx||(a.i<b.i?-1:1))}
function ccFinManche(){if(CCR.m<1||CCR.m>CCN||CCR.fin)return;CCR.fin=1;CCR.best=max(CCR.best,CCR.cur);CCR.cur=0;CCR.r[CCR.m-1]=CCR.best;presente()}
function concTic(dt){const c=CCR,h_=tt_(),dv=c.essai?dt:h_-(c.h??h_);c.h=h_;/* horloge réelle : un téléphone lent ne prend pas de retard sur les autres */if(!ccOn()){if(c.m){c.m=0;c.go=-1;$('crs').hidden=true}return}
 if(!enJeu())return;const S_=AMI.S;if(S_.go!=c.go){c.go=S_.go;c.m=0;c.r=[0,0,0,0,0]}
 if(S_.m!=c.m){ccFinManche();c.m=S_.m;c.t=0;c.best=c.cur=0;c.k=-1;c.fin=0;c.dit=0;$('crs').hidden=true;if(c.m>CCN){ccPodium();return}}
 if(c.m>CCN)return;c.t+=dv;const e=c.t-CCAV;
 if(e<0){const n=Math.ceil(-e);if(n!=c.k){c.k=n;if(n<=3){say(String(n),.8);chime([520])}else say('Manche '+c.m+' sur '+CCN,1.1)}}
 else if(e<CCD){if(c.k!=0){c.k=0;say('Lève !',1);chime([1040])}if(mode=='play'){const w=S.wt||0;if(w>0)c.cur=min(w,e);else if(c.cur){c.best=max(c.best,c.cur);c.cur=0;c.r[c.m-1]=c.best}}else if(mode=='crash')c.cur=0;const q=Math.ceil(CCD-e);if(q<=3&&q!=c.dit){c.dit=q;chime([700])}}
 else{ccFinManche();if(c.k!=-2&&e>CCD+1.2){c.k=-2;const g=ccClasse().sort((a,b)=>b.mm-a.mm)[0];g.mm>0?say((g.moi?'Tu gagnes':g.n+' gagne')+' la manche, '+sec(g.mm),3):say('Personne n’a levé',2)}
  if(jeSuisChef()&&e>CCD+CCP){S_.m++;diffuse()}}
 // une chute coûte l'essai en cours, pas la manche
 if(mode=='crash'&&S.over>1.5){play();amiPlace()}}
function ccPodium(){const L=ccClasse(),k=L.findIndex(a=>a.moi),g=L.length>1?[600,350,200][k]||80:0;if(g){save.coins+=g;S.coins+=g;persist()}chime(k?[440,330]:[523,660,784,1047]);const ch=jeSuisChef();
 $('crs').innerHTML=`<h2>${L.length>1?k?L[0].n+' gagne le concours':'Tu gagnes le concours !':'Concours terminé'}</h2><dl>${L.map((a,i)=>`<div><dt>${i+1}. ${a.n}${a.moi?' (toi)':''}</dt><dd>${a.pt} pts</dd></div><div><dt>meilleur wheeling</dt><dd>${sec(a.mx)}</dd></div>`).join('')}</dl><p>${g?'+ '+nf(g)+' pièces':'Invite des amis pour marquer des pièces.'}</p><div class="two">${ch?'<button class="go" id="ccR">Revanche</button>':'<span>Le chef du groupe peut relancer.</span>'}<button class="alt" id="ccQ">Fermer</button></div>`;
 $('crs').hidden=false;$('ccQ').onclick=()=>{$('crs').hidden=true};if(ch)$('ccR').onclick=()=>ACT.go_()}
/* la ligne du haut et le classement de côté */
const ccLigne=()=>{const c=CCR,e=c.t-CCAV;return c.m>CCN?'':`Manche ${c.m} / ${CCN}<b>${e<0?'prêt':e<CCD?Math.ceil(CCD-e)+' s':'fin'}</b> ${sec(max(c.best,c.cur))}`};
function ccHud(){const l=ccClasse(),k=l.findIndex(a=>a.moi),v=l.length>4&&k>3?[0,1,2,k]:[0,1,2,3].filter(i=>l[i]);return v.map(i=>`<div${l[i].moi?' class="moi"':''}><i>${i+1}</i><span>${l[i].n}</span><b>${l[i].pt} pts</b></div>`).join('')}
