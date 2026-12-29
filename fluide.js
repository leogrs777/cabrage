// Qualité d'image : quatre niveaux, choix automatique, définition qui s'ajuste en roulant, mode batterie à 30 images
const QN=['Économe','Fluide','Beau','Maximum'],QL=[{g:0,d:1,o:1024,tr:.55,ge:.4,s:0},{g:0,d:1.35,o:1024,tr:.8,ge:.65,s:0},{g:1,d:1.6,o:1536,tr:1,ge:1,s:2},{g:1,d:2,o:2048,tr:1,ge:1,s:4}];
const QU={n:2,k:1,m:0,N:0,bad:0,ok:0,plaf:1,cap:0,essai:0,ips:0,at:0,li:0};
const quAuto=()=>save.qual=='auto'||save.qual===undefined,quDevine=()=>{const c=navigator.hardwareConcurrency||4,m=navigator.deviceMemory||(TOUCH?4:8);return TOUCH?m<=3||c<=4?1:2:c<=4?2:3};
const quDpr=()=>{const w=min(devicePixelRatio||1,QL[QU.n].d);return max(.7,w*QU.k)};
/* change la définition sans secouer la caméra */
function quTaille(){const s=snap;dpr=quDpr();size();snap=s}
function quNiveau(n,k=1){QU.n=clamp(n,0,3);QU.k=k;const q=QL[QU.n];GQ=q.g;save.gfx=q.g;const o=min(q.o,TOUCH?1536:2048);if(sun.shadow.mapSize.x!=o){sun.shadow.mapSize.set(o,o);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}quTaille()}
function quInit(){QU.plaf=1;QU.cap=QU.bad=QU.ok=QU.m=QU.N=0;quNiveau(quAuto()?save.qn??quDevine():+save.qual)}
/* une mesure par seconde environ : trop lent, on baisse la définition puis le niveau ; longtemps à l'aise, on remonte */
function quMesure(raw){if(raw>.25||document.hidden){QU.m=QU.N=0;return}QU.m+=raw;QU.N++;if(QU.m<1)return;const t=QU.m/QU.N;QU.m=QU.N=0;QU.ips=1/t;if(save.fps)$('fps').textContent=`${Math.round(QU.ips)} images/s, ${QN[QU.n]}, ${gl.domElement.width} × ${gl.domElement.height}`;
 if(mode!='play'||!quAuto())return;const vise=save.eco30||QU.cap?1/30:1/60;if(QU.at>0){QU.at--;return}
 if(t>vise*1.17){QU.ok=0;if(++QU.bad<2)return;QU.bad=0;
  // bloqué net à 30 malgré deux baisses : c'est le téléphone qui se limite (économie d'énergie), pas le jeu qui peine
  if(!QU.essai)QU.dep=[QU.n,QU.k,t];if(QU.essai>=2&&!QU.cap&&abs(t-1/30)<.0012&&abs(QU.dep[2]-1/30)<.0012){QU.cap=1;QU.essai=0;quNiveau(QU.dep[0],QU.dep[1]);QU.at=2;return}
  QU.essai++;QU.at=1;if(QU.k>.72){QU.k=max(.7,QU.k-.15);QU.plaf=QU.k;quTaille()}else if(QU.n>0){quNiveau(QU.n-1,1);QU.plaf=1;save.qn=QU.n;QU.at=2}return}
 QU.bad=0;if(++QU.ok>5)QU.essai=0;if(QU.ok>14&&QU.k<min(1,QU.plaf+.15)){QU.ok=0;QU.k=min(1,QU.k+.08);QU.at=1;quTaille()}}
/* mode batterie : une image sur deux, en gardant un rythme régulier */
function quPasse(t){if(!save.eco30)return false;if(t-QU.li<1000/30-3)return true;QU.li=t;return false}
/* prépare tous les effets avant le départ, pour qu'aucun ne fasse sursauter l'image la première fois */
let quFait='';function quPrepare(){const c=MAP.id+GQ+save.bike+(RT?1:0);if(quFait==c)return;quFait=c;try{const t=gl.toneMapping;gl.toneMapping=RT?T.NoToneMapping:T.ACESFilmicToneMapping;gl.setRenderTarget(RT?RT.m:null);gl.compile(scene,cam);gl.setRenderTarget(null);gl.toneMapping=t}catch(e){}}
const quUI=()=>`<h3>Qualité d'image</h3>${seg('qual',[['auto','Auto'],...QN.map((n,i)=>[i,n])],quAuto()?'auto':save.qual)}<p>${quAuto()?`Auto s'adapte à ton appareil, ici : ${QN[QU.n]}.`:'Auto est conseillé si le jeu saccade.'}</p><div class="li"><div><b>Économie de batterie</b><small>30 images par seconde, le téléphone chauffe moins</small></div>${seg('eco30',[[1,'Oui'],[0,'Non']],+!!save.eco30)}</div><div class="li"><div><b>Compteur d'images</b><small>montre si le jeu est fluide</small></div>${seg('fps',[[1,'Affiché'],[0,'Masqué']],+!!save.fps)}</div>`;
