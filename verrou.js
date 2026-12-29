// Motos à débloquer : silhouette noire et floue, cadenas, nom caché ; tout se révèle à l'achat. Et le mode sans voitures.
const bloquee=id=>!owns('owned',id||save.bike),nomDe=b=>bloquee(b.id)?'???':b.name;
const SILM=new T.MeshBasicMaterial({color:0x040506,side:T.DoubleSide}),SILV=new T.MeshBasicMaterial({visible:false});
/* on ne garde que la forme : ni couleur, ni logo, ni écran */
function voile(g){g.traverse(o=>{if(!o.isMesh)return;const m=Array.isArray(o.material)?o.material[0]:o.material;o.material=m&&m.transparent&&m.opacity<.4?SILV:SILM;o.castShadow=true;o.receiveShadow=false})}
const CAD='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="an" d="M7.5 11V7.6a4.5 4.5 0 0 1 9 0V11"/><rect x="4.5" y="10.6" width="15" height="10.4" rx="2.6"/><path class="tr" d="M12 14.4v2.8"/></svg>';
let revT_=0;const vR=V(0,0,0),vC=[];
/* le cadenas et le flou suivent la moto à l'écran */
function verrou(dt){const e=$('ver'),on=mode=='home'&&inStudio()&&sheet!='pilote'&&bloquee()&&!!RIG;if(revT_>0)revT_-=dt;e.classList.toggle('ouvre',revT_>0);const vu=on||revT_>0;if(e.hidden==vu)e.hidden=!vu;if(!vu)return;
 let x0=9,x1=-9,y0=9,y1=-9;for(const x of[-RIG.R,RIG.WB+RIG.R])for(const y of[0,1.18*(RIG.k||1)])for(const z of[-.25,.25]){vR.set(x,y-RIG.R,z);pitch.localToWorld(vR);vR.project(cam);x0=min(x0,vR.x);x1=max(x1,vR.x);y0=min(y0,vR.y);y1=max(y1,vR.y)}
 const s=e.style;s.left=((x0+x1)/4+.5)*VW+'px';s.top=(.5-(y0+y1)/4)*VH+'px';s.width=(x1-x0)/2*VW*1.16+'px';s.height=(y1-y0)/2*VH*1.24+'px'}
/* achat : le cadenas s'ouvre, la lumière claque, la moto apparaît */
function revele(b){bikeKey='';setBike();revT_=1.5;const f=$('ecl');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');chime([523,659,784,1047]);clack();buzz(60);toast(BRANDS[b.brand].name+' '+b.name,'débloquée, elle est à toi')}
/* voitures : circulation et voitures garées */
const avecV=()=>save.traf!==0;
function voitures(v){save.traf=+v;persist();if(!avecV())for(const c of cars){c.on=false;c.o.visible=false}if(!inStudio()||mode!='home')setWorld(S.s);majV()}
const majV=()=>{$('bTraf').textContent=avecV()?'Enlever les voitures':'Remettre les voitures';$('bTraf').hidden=MAP.free=='mx'||!(MAP.free||MAP.lanes.length||MAP.id=='parking')};
$('bTraf').onclick=()=>{voitures(avecV()?0:1);draw(.001)};
