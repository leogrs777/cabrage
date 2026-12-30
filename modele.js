'use strict';
/* Modèles sculptés dans Blender : décodage, moto, pilote articulé, casque. */
const u8=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
function geoOf(p){if(p.geo)return p.geo;const g=new T.BufferGeometry(),q=new Int16Array(u8(p.p).buffer),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=q[i]/16000;if(p.m=='oeil'||p.m=='iris')for(let i=0;i<q.length;i+=3)P[i]-=.0035;
 const I=u8(p.i).buffer,IX=p.n<65536?new Uint16Array(I):new Uint32Array(I);let a=Float32Array.from(u8(p.a),v=>v/255);
 // l'ombrage de contact des tissus est lissé entre voisins, celui des pièces cachées sous la visière est relevé
 if(p.j)for(let k=0;k<5;k++){const s=new Float32Array(p.n),n=new Float32Array(p.n);for(let i=0;i<IX.length;i+=3){const t=a[IX[i]]+a[IX[i+1]]+a[IX[i+2]];for(let j=0;j<3;j++){s[IX[i+j]]+=t;n[IX[i+j]]+=3}}a=a.map((v,i)=>n[i]?s[i]/n[i]:v)}
 const lo=p.g=='arai_pla'?.8:p.g=='arai_vis'?.6:p.g=='visage'?.5:0,c=new Float32Array(p.n*3);for(let i=0;i<p.n;i++){const v=.12+.88*max(lo,a[i])**1.25;c[i*3]=c[i*3+1]=c[i*3+2]=v}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(u8(p.r).buffer),3,true));g.setAttribute('color',new T.BufferAttribute(c,3));
 if(p.u){const u=new Uint16Array(u8(p.u).buffer);if(p.m=='selle_c')for(let i=0;i<p.n;i++)if(P[i*3+2]<0)u[i*2]=65535-u[i*2];g.setAttribute('uv',new T.BufferAttribute(u,2,true))}else g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.n*2),2));
 if(p.j){g.setAttribute('skinIndex',new T.BufferAttribute(u8(p.j),4));g.setAttribute('skinWeight',new T.BufferAttribute(u8(p.w),4,true))}
 g.setIndex(new T.BufferAttribute(IX,1));p.p=p.r=p.a=p.i=p.u=p.j=p.w=0;g.keep=1;return p.geo=g}
/* boue, neige ou sable qui s'accumulent par le bas */
const uCas={value:0},uKm={value:0},uMud={value:0},uMudC={value:C('#4a3322').clone()},MC=['#4a3322','#dfe6ee','#a8814f'].map(h=>C(h).clone());
const muddy=(m,off=0)=>{m.onBeforeCompile=s=>{s.uniforms.uMud=uMud;s.uniforms.uCas=off?{value:0}:uCas;s.uniforms.uKm=off?{value:0}:uKm;s.uniforms.uMudC=uMudC;s.vertexShader='varying vec3 vMd;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMd=position;');
 s.fragmentShader='uniform float uMud,uCas,uKm;uniform vec3 uMudC;varying vec3 vMd;float mh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float mn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat md=0.,rz=0.;if(uCas>.01){float zo=smoothstep(.60,.74,mn(vMd*7.5+3.)+uCas*.27)*step(roughness,.74),ly=vMd.y*760.-vMd.x*150.,net=1.-smoothstep(.35,1.1,fwidth(ly)),st=mn(vec3(vMd.x*7.+vMd.y*22.,ly,vMd.z*60.)),fr=mn(vMd*vec3(30.,55.,55.));float cl=step(.16,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));rz=zo*min(1.,uCas*2.)*(.80*mix(.10,smoothstep(.70,.82,st),net)*smoothstep(mix(.52,.42,cl),mix(.72,.66,cl),fr)+.05*cl*smoothstep(.6,.85,fr));diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.33))>.30?diffuseColor.rgb*.42+.05:vec3(mix(.15,.42,cl)),rz*.85);}if(uKm>.01){float bt=smoothstep(.20,.05,length((vMd.xy-vec2(.47,.17))*vec2(1.,.72)))*step(.07,abs(vMd.z))*step(roughness,.78),n1=mn(vMd*vec3(40.,85.,40.)),n2=mn(vec3(vMd.x*30.+vMd.y*60.,vMd.y*420.,vMd.z*30.));float us=uKm*bt*(.55*smoothstep(.35,.75,n1)+.45*smoothstep(.55,.8,n2));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55+.13,us*.75);rz=max(rz,us*.6);float po=uKm*smoothstep(.62,-.25,vMd.y)*(.35+.65*mn(vMd*14.))*.20;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.26,.21),po);rz=max(rz,po*1.6);}if(uMud>.01){float q=mn(vMd*22.)*.55+mn(vMd*60.)*.3+mn(vMd*150.)*.15;md=smoothstep(0.,.12,uMud*max(.12,1.3-1.05*(vMd.y+'+off.toFixed(2)+'))*.62-q+.12)*.94;diffuseColor.rgb=mix(diffuseColor.rgb,uMudC*(.55+.7*mn(vMd*90.)),md);}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.85,rz),.95,md);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-md;')};m.customProgramCacheKey=()=>'boue'+off;return m};
const mk=(d,o={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,color:C(d.col),roughness:d.rough,metalness:d.metal,envMapIntensity:d.metal>.5?1.15:.7,...o});return d.verre?m:muddy(m)};

/* ---------- YZ125 2026 ---------- */
const REAL={yz125:'yz125_2026',yz250:'yz125_2026',cr125:'cr125',kx125:'kx125',rm125:'rm125',cr250:'cr125',kx250:'kx125',rm250:'rm125'};
/* une marque = la mécanique commune de la YZ + ses pièces à elle + ses matières */
const ARG={jante:{col:'#c9cdd0',metal:.85,rough:.3},garde:{col:'#f3f4f4'},plaque:{col:'#f3f4f4'},cote:{col:'#f3f4f4'}},SANS={beta50:p=>p.g=='fourche'&&/^(bronze|garde|plaque)$/.test(p.m)},LOOK={
 cr500:{...ARG,bleu:{col:'#d8101a'},kit:{col:'#d8101a'},selle:{col:'#c8121c'},selle_c:{col:'#c8121c'},cadre:{col:'#b9bdc0',metal:.6,rough:.38},bronze:{col:'#c2c6c9',metal:.9,rough:.28},or:{col:'#aeb2b5'},chaine:{col:'#8d8f90'}},
 beta50:{bleu:{col:'#e4230f'},kit:{col:'#e4230f'},cote:{col:'#e4230f'},jante:{col:'#c9cdd0',metal:.85,rough:.3},selle:{col:'#17181a'},selle_c:{col:'#1b1c1f'},cadre:{col:'#1b1c1e',metal:.3,rough:.42},bronze:{col:'#8f9396'},or:{col:'#8f9396'},chaine:{col:'#6d6f70'}},
 cr125:{...ARG,bleu:{col:'#d6101a'},kit:{col:'#d6101a'},selle:{col:'#2b2d31'},selle_c:{col:'#c4121b'},chaine:{col:'#8d8f90'}},
 kx125:{...ARG,bleu:{col:'#43c800'},kit:{col:'#43c800'},selle:{col:'#202226'},selle_c:{col:'#1b1d20'},cadre:{col:'#a9adb0'},fonte:{col:'#77705f'}},
 yz450f:{cote:{col:'#f3f4f4'},garde:{col:'#f3f4f4'},plaque:{col:'#f3f4f4'},selle:{col:'#1b1d21'},selle_c:{col:'#0a1ea6'},jante:{col:'#1138c4',metal:.55,rough:.3},chaine:{col:'#8d8f90'}},
 crf450:{...ARG,bleu:{col:'#e0141a'},kit:{col:'#e0141a'},selle:{col:'#c0121a'},selle_c:{col:'#c0121a'},chaine:{col:'#8d8f90'}},
 kx450f:{...ARG,bleu:{col:'#43c800'},kit:{col:'#43c800'},garde:{col:'#17191b'},jante:{col:'#17181a',metal:.5,rough:.35},selle:{col:'#202226'},selle_c:{col:'#2f9a04'}},
 rmz450:{...ARG,bleu:{col:'#ffe000'},kit:{col:'#ffe000'},garde:{col:'#1a2220'},selle:{col:'#c4161c'},selle_c:{col:'#17181a'}},
 yz85:{kit:{col:'#0a22c8'},cote:{col:'#f3f4f4'},garde:{col:'#f3f4f4'},plaque:{col:'#f3f4f4'},cadre:{col:'#1d1f22',metal:.3,rough:.45},selle:{col:'#0a1ea6'},selle_c:{col:'#17181a'},chaine:{col:'#9a8648'}},
 yz65:{kit:{col:'#0a22c8'},cote:{col:'#f3f4f4'},garde:{col:'#f3f4f4'},plaque:{col:'#f3f4f4'},cadre:{col:'#1d1f22',metal:.3,rough:.45},selle:{col:'#0a1ea6'},selle_c:{col:'#17181a'},chaine:{col:'#9a8648'}},
 kx85:{...ARG,bleu:{col:'#5fc81e'},kit:{col:'#5fc81e'},garde:{col:'#17191b'},jante:{col:'#17181a',metal:.5,rough:.35},cadre:{col:'#33363a',metal:.35,rough:.45},selle:{col:'#5fc81e'},selle_c:{col:'#26282d'}},
 kx60:{...ARG,bleu:{col:'#5fd01c'},kit:{col:'#5fd01c'},garde:{col:'#c3c7ca',metal:.6},cadre:{col:'#52b818',metal:.1,rough:.4},selle:{col:'#17191c'},selle_c:{col:'#1d2024'},bronze:{col:'#c6cacd',metal:.9,rough:.3},pot:{col:'#2a2a2c'}},
 cr85:{...ARG,bleu:{col:'#d6101a'},kit:{col:'#d6101a'},cadre:{col:'#b4b8ba',metal:.6,rough:.4},selle:{col:'#2b2d31'},selle_c:{col:'#c4121b'}},
 rm85:{...ARG,bleu:{col:'#ffd800'},kit:{col:'#ffd800'},cadre:{col:'#3a4a63',metal:.35,rough:.42},selle:{col:'#1a3f9c'},selle_c:{col:'#1b1d21'},bronze:{col:'#c6cacd',metal:.9,rough:.3}},
 rm60:{...ARG,bleu:{col:'#ffd800'},kit:{col:'#ffd800'},garde:{col:'#c3c7ca',metal:.6},cadre:{col:'#8f979f',metal:.4,rough:.42},selle:{col:'#17191c'},selle_c:{col:'#1d2024'},bronze:{col:'#c6cacd',metal:.9,rough:.3},pot:{col:'#2a2a2c'}},
 rm125:{...ARG,bleu:{col:'#ffd800'},kit:{col:'#ffd800'},selle:{col:'#24262b'},selle_c:{col:'#1a3a86'},cadre:{col:'#3a4a63',metal:.35,rough:.42},fonte:{col:'#7d8082'}}};
/* petites cylindrées : k échelle, sy hauteur, j jantes et r roues (arrière, avant) en mètres réels */
const PET={yz85:{k:.87,sy:1.05,j:[.189,.227],r:[.262,.281]},kx85:{k:.87,sy:1.02,j:[.189,.227],r:[.262,.281]},cr85:{k:.87,sy:1.03,j:[.189,.227],r:[.264,.283]},rm85:{k:.87,sy:1.03,j:[.189,.227],r:[.262,.281]},yz65:{k:.79,sy:1.07,j:[.163,.189],r:[.233,.241]},kx60:{k:.74,sy:1.04,j:[.163,.189],r:[.233,.241]},rm60:{k:.74,sy:1.04,j:[.163,.189],r:[.233,.241]}};
/* la roue d'une 125 ramenée à un plus petit diamètre : moyeu et disque intacts, rayons raccourcis, pneu décalé */
function roue(p,J,R1,R0){geoOf(p);const g=p.geo.clone(),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),r=Math.hypot(x,y);if(r<.137)continue;const a=.2105,b=J-.042,q=r<a?.137+(r-.137)*(b-.137)/(a-.137):r<.2525?r-.2525+J:J+(r-.2525)*(R1-J)/(R0-.2525);P.setXY(i,x*q/r,y*q/r)}g.keep=1;return{...p,geo:g}}
const cc250=id=>by(BIKES,id).cc==250&&MODELS.moteur250;
const MIX={},modelOf=id=>{if(by(BIKES,id).route)return MODELS[REAL[id]];const n=REAL[id],y=MODELS.yz125_2026,o=PET[id],gros=cc250(id);if(MODELS[n]==y&&!gros)return y;if(MIX[id]&&MIX[id].gros==gros)return MIX[id];const m=MIX[id]={...MODELS[n],gros,WB:by(BIKES,id).wb/(o?o.k:1)};if(MODELS[n]==y){m.mats=y.mats;m.parts=[...y.parts.filter(p=>p.s!=2),...gros.parts];return m}m.mats={...y.mats,...m.mats};for(const k in LOOK[n])m.mats[k]={...m.mats[k],...LOOK[n][k]};for(const k of['cote','garde','plaque'])m.mats[k]={...m.mats[k],role:0};{const t4=by(BIKES,id).t4;const pr=n=='cr500'||n=='beta50';if(n=='beta50')m.mats.cote.role='a';m.parts=[...y.parts.filter(p=>(!p.s||p.s==2&&!t4&&!gros&&!pr)&&!(SANS[n]&&SANS[n](p))).map(p=>n=='beta50'&&p.g=='bras'&&p.m=='alu'?{...p,m:'cadre'}:p),...(gros?gros.parts:[]),...m.parts]}
 if(o){const R=o.r[0]/o.k,RF=o.r[1]/o.k;Object.assign(m,{k:o.k,sy:o.sy,R,RF,dy:RF-R-.007});m.parts=m.parts.map(p=>p.g=='arriere'?roue(p,o.j[0]/o.k,R,.332):p.g=='avant'?roue(p,o.j[1]/o.k,RF,.339):p)}return m};
/* kits d'origine : x de .38 à 1.18 m, z de .57 à 1.04 m */
function kitDe(id,base){const K=1280,cc=id.slice(2);id=REAL[id];return tex(2048,602,(x,W,H)=>{x.fillStyle=base;x.fillRect(0,0,W,H);
 for(const sd of[0,1]){const X=v=>sd?W-(v-.38)*K:(v-.38)*K,Y=z=>(1.04-z)*K,poly=(c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.fill()},
  t=(s,a,b,h,c,o={})=>{x.save();x.translate(X(a),Y(b));x.rotate((o.r||0)*(sd?1:-1));x.transform(1,0,o.k??-.3,1,0,0);x.textAlign='center';x.textBaseline='middle';x.font=`${o.w||900} ${h*K}px "Arial Black",Arial,sans-serif`;x.scale(o.s||1,1);if(o.b){x.lineWidth=h*K*.22;x.lineJoin='round';x.strokeStyle=o.b;x.strokeText(s,0,0)}x.fillStyle=c;x.fillText(s,0,0);x.restore()};
  const sz=(c,u)=>{const S=[[1,.42],[.25,1],[-1,.18],[.18,-.30],[-.30,-.55],[-1,-.12],[-1,-.42],[-.25,-1],[1,-.18],[-.18,.30],[.30,.55],[1,.12]];poly('#e0141c',...S.map(([a,b])=>[c[0]+(sd?-a:a)*u,c[1]+b*u]))},BK_='#0c0d0f',W_='#f6f7f8';
  // petites : tracé directement en pixels de la photo de profil
  const PH=(rx,ry,fx,wb,k,sy)=>{const s=wb/(fx-rx)/k;return{P:(c,...p)=>poly(c,...p.map(([a,b])=>[(a-rx)*s,.332+(ry-b)*s/sy])),T:(w,a,b,h,c,o)=>t(w,(a-rx)*s,.332+(ry-b)*s/sy,h*s,c,o),S:(a,b,u)=>sz([(a-rx)*s,.332+(ry-b)*s/sy],u*s)}};
  if(id=='yz85'){const q=PH(161,419,652,1.258,.87,1.05),G='#4a5162';
   q.P(G,[391,201],[414,197],[408,207],[384,207]);q.P(W_,[402,191],[507,198],[506,200],[400,193.5]);q.P(W_,[418,197],[505,201],[501,211],[414,206],[409,205]);
   q.T('YZ',463,203,14,base,{s:2.1,b:W_});q.T(cc,397,202.5,6,W_,{s:1.2});q.P(G,[416,213],[484,217],[482,221],[425,219]);q.P(W_,[396,215],[478,224],[474,232],[440,230],[416,225],[430,225]);q.T('YAMAHA',458,227,7,base,{k:0});q.P('#1d2233',[400,237],[462,240],[457,246],[424,245]);q.T('GYTR',447,242.5,4.5,'#aab',{k:0})}
  if(id=='yz65'){const q=PH(157,424,652,1.14,.79,1.07);
   q.P('#101216',[350,224],[400,205],[446,226],[446,242],[415,240],[352,236]);q.P(W_,[404,197],[432,191],[446,196],[472,196],[466,204],[440,199],[420,203]);q.P('#2b93e6',[440,203],[517,208],[492,222],[470,214]);q.P(W_,[418,206],[438,203],[466,213],[505,212],[519,209],[504,230],[490,238],[446,236],[446,226]);
   q.T('YZ',470,230,13,base,{s:1.7});q.T(cc,478,241,8,W_);q.P('#0b1230',[461,244],[492,241],[489,262],[470,259]);q.T('YAMAHA',474,249,5,W_,{k:0})}
  if(id=='kx85'){const q=PH(152,404,636,1.265,.87,1.02);
   q.P('#0f1110',[360,239],[397,230],[440,221],[512,225],[507,236],[492,262],[489,300],[470,302],[456,284],[442,262],[407,247]);q.P('#101312',[330,220],[377,197],[405,197],[420,199],[350,223]);q.T('Kawasaki',471,204.5,15,'#0f1110',{r:-.13,k:-.1,s:.95});
   q.P(W_,[452,227],[474,236],[487,251],[484,252],[470,240]);q.P('#2f49b8',[462,230],[491,240],[488,250],[474,239]);q.T('KX',480,229,8,W_,{s:1.3,r:-.12});q.T(cc,484,237,6,W_,{s:1.2,r:-.12})}
  if(id=='cr500'){const q=PH(222,653,985,1.489,1,1),B_='#0d0e10';
   q.P(B_,[650,322],[690,313],[722,323],[742,341],[778,351],[776,378],[694,362],[688,338],[652,333]);q.P(B_,[692,367],[769,381],[773,392],[767,406],[712,399]);q.P(B_,[696,403],[767,410],[759,429],[718,426]);q.P(B_,[719,432],[757,434],[747,455],[735,459]);
   q.T('HONDA',733,349,17,'#f2c21a',{r:-.15,k:0,s:1.05,b:'#0d0e10'});q.T('500R',741,372,11.5,W_,{r:-.15,k:0,s:1.1})}
  if(id=='beta50'){const q=PH(175,451,848,1.428,1,1),B_='#141517',O_='#f0603a';
   q.P(B_,[492,186],[545,179],[622,190],[628,206],[560,214],[500,201]);q.P(B_,[450,205],[520,206],[612,216],[694,196],[652,231],[598,240],[530,228]);q.P(O_,[640,212],[700,192],[722,206],[664,226],[655,232],[672,212]);q.P(B_,[612,250],[646,240],[634,292],[622,290]);q.P(W_,[655,250],[700,222],[672,232],[648,306]);q.P(O_,[430,203],[492,203],[490,206],[440,207]);
   q.T('RR',572,221,19,O_,{s:1.9,k:-.45});q.T('Beta',592,166,17,W_,{s:1.25,r:-.03})}
  if(id=='cr85'){const q=PH(109,297,522,1.248,.87,1.08),B_='#0c0d0f';
   q.P(B_,[314,100],[340,103],[372,113],[404,127],[431,131],[414,143],[392,143],[372,133],[350,124],[336,113]);q.P('#8d9298',[340,106],[372,117],[400,131],[424,133],[396,137],[372,128],[350,118]);q.P(B_,[228,150],[262,146],[318,150],[372,176],[355,173],[318,163],[270,154]);q.T('CR',372,122,17,'#fff',{b:B_,s:1.4,r:-.18});q.T(cc+'R',386,150,8,'#fff',{b:B_});q.T('HONDA',300,128,11,'#fff',{k:0,s:1.1,r:.28})}
  if(id=='rm85'){
   poly('#1b46ad',[.62,.872],[.80,.955],[.90,.985],[.97,.965],[.90,.845],[.80,.835]);poly('#fff',[.90,.985],[.945,.996],[1.0,.945],[.945,.845],[.90,.845],[.97,.955]);poly('#0f2c74',[.62,.868],[.80,.94],[.86,.90],[.78,.842]);
   sz([.875,.895],.040);t('RM'+cc,.985,.80,.020,'#15357f',{k:-.2});t('SUZUKI',1.0,.70,.017,'#121315',{k:0,r:1.45})}
  if(id=='kx60'){const q=PH(110,282,513,1.08,.74,1.13),B_='#0f1110';
   q.P(W_,[270,134],[300,108],[352,112],[356,124],[330,138],[285,141]);q.P(B_,[290,118],[312,100],[320,112],[338,102],[332,116],[354,110],[340,124],[356,128],[318,130],[304,138],[300,124]);q.T('KX',325,123,13,W_,{b:B_,s:1.25});q.T(cc,346,134,9,B_);q.T('Kawasaki',384,162,11,B_,{k:0,r:1.5,s:.9});q.P(B_,[366,190],[400,192],[400,196],[366,194])}
  if(id=='rm60'){const q=PH(110,282,513,1.08,.74,1.13),B_='#121315';
   q.P(W_,[266,134],[300,110],[356,116],[348,140],[280,141]);q.P(B_,[262,134],[298,107],[356,113],[356,116],[300,111],[270,134]);q.P('#8d9298',[290,124],[330,120],[326,128],[284,130]);q.T('SUZUKI',335,95,12,B_,{k:0,r:-.1,s:1.05});q.S(336,117,9);q.T('RM'+cc,300,134,8,B_);q.T('SUZUKI',384,162,10,B_,{k:0,r:1.5})}
  if(id=='yz450f'){
   poly(BK_,[.79,.944],[.835,.992],[.925,1.004],[.99,.970],[1.125,.908],[1.05,.900],[.93,.902],[.83,.914]);poly('#c8161e',[.80,.910],[.845,.916],[.875,.899],[.83,.893]);
   poly(W_,[.66,.873],[.80,.881],[1.0,.893],[1.13,.897],[1.105,.885],[.95,.877],[.80,.867]);poly(BK_,[.80,.861],[.95,.868],[1.09,.873],[1.072,.856],[.95,.854]);poly(W_,[.90,.846],[1.0,.850],[1.066,.848],[1.055,.836],[.98,.839]);
   t('YAMAHA',.905,.963,.0185,W_);t('YZ',.965,.919,.032,W_,{s:1.35});t('450F',1.0,.790,.026,W_,{b:'#0a1a7a',s:1.15})}
  if(id=='crf450'){
   poly(BK_,[.66,.892],[.76,.928],[.88,.912],[.985,.862],[1.05,.800],[1.01,.700],[.985,.690],[1.005,.785],[.95,.836],[.88,.872],[.78,.888]);
   poly(W_,[.74,.905],[.86,.900],[.965,.853],[1.03,.795],[1.0,.715],[1.012,.79],[.955,.842],[.87,.882]);poly('#8d9298',[.70,.893],[.78,.905],[.88,.889],[.95,.850],[.88,.879],[.78,.894]);
   t('CRF',.775,.952,.036,W_,{b:BK_,s:1.3,r:.22});t('450R',1.055,.832,.021,W_,{b:BK_,r:-.42});t('HONDA',.93,.955,.017,W_,{r:-.45,k:0})}
  if(id=='kx450f'){
   poly('#101312',[.50,.838],[.66,.862],[.80,.876],[.95,.905],[1.16,.874],[1.12,.80],[1.06,.725],[1.0,.63],[.94,.655],[.90,.73],[.87,.78],[.80,.805],[.66,.812],[.50,.825]);
   poly(W_,[.86,.812],[1.105,.808],[1.085,.790],[.885,.794]);poly('#43c800',[.90,.781],[1.075,.777],[1.055,.757],[.915,.763]);poly('#4a62e0',[.925,.750],[1.045,.746],[1.040,.738],[.93,.742]);poly(W_,[.94,.730],[1.03,.727],[1.02,.713],[.948,.717]);
   t('Kawasaki',.985,.853,.040,W_,{k:-.1,s:.92,r:.02});t('KX450F',.76,.844,.018,W_,{r:.10})}
  if(id=='rmz450'){
   poly('#121315',[.55,.82],[.55,.86],[.70,.915],[.835,.995],[.905,.945],[.985,.865],[.90,.835],[.82,.812],[.73,.828]);
   poly('#d4181e',[.835,.990],[.925,1.005],[1.03,.920],[.985,.893],[.905,.950]);for(let i=0;i<34;i++)poly('#ffb400',...[[0,0],[.005,0],[.005,.005],[0,.005]].map(([a,b])=>[.90+(i%9)*.011+a+(i%2)*.004,.968-floor(i/9)*.012-(i%9)*.006+b]));
   poly(W_,[.90,.948],[.915,.950],[1.02,.862],[.995,.860]);poly(W_,[.955,.925],[.965,.928],[1.05,.858],[1.03,.856]);poly(BK_,[.925,.947],[.945,.940],[1.035,.862],[1.018,.862]);
   sz([1.062,.862],.036);t('RM-Z',.835,.905,.024,W_,{r:.30,s:1.15});t('450',1.03,.745,.026,'#121315',{s:1.1})}
  if(id=='cr125'){
   poly('#8d9298',[.735,.905],[.80,.9235],[.90,.908],[1.0,.868],[1.075,.868],[1.155,.823],[1.115,.797],[1.05,.829],[.985,.826],[.945,.862],[.89,.872],[.82,.884]);
   poly('#0c0d0f',[.735,.915],[.80,.9385],[.905,.9205],[1.0,.8805],[1.085,.879],[1.166,.830],[1.127,.806],[1.055,.842],[.99,.839],[.95,.874],[.895,.885],[.82,.896]);
   t('CR',.985,.795,.036,'#fff',{b:'#0c0d0f',s:1.25});t(cc+'R',1.0,.7615,.0165,'#fff',{b:'#0c0d0f'})}
  if(id=='kx125'){
   poly('#0c0f0c',[.62,.80],[.74,.8155],[.83,.832],[.905,.876],[.93,.852],[1.0,.902],[1.015,.872],[1.12,.8775],[1.05,.845],[1.075,.822],[.985,.820],[.965,.782],[.90,.8055],[.86,.782],[.80,.7955]);
   poly('#f4f6f4',[.56,.802],[.70,.808],[.80,.8015],[.862,.787],[.905,.812],[.968,.789],[.978,.806],[.97,.768],[.905,.792],[.866,.769],[.80,.787],[.70,.797]);
   t('Kawasaki',.80,.8985,.031,'#0c0f0c',{r:.30,k:-.12,s:.95});t('KX',.962,.845,.047,'#fff',{b:'#0c0f0c',s:1.2});t(cc,.985,.735,.021,'#0c0f0c')}
  if(id=='rm125'){
   poly('#15357f',[.70,.795],[.765,.873],[.80,.846],[.872,.927],[.908,.895],[.955,.985],[1.02,.957],[1.075,.925],[1.05,.86],[1.02,.79],[.985,.715],[.96,.66],[.935,.705],[.945,.79],[.905,.762],[.885,.826],[.835,.783],[.80,.823]);
   poly('#fff',[.70,.795],[.765,.862],[.80,.834],[.872,.914],[.908,.882],[.955,.972],[.957,.955],[.913,.858],[.876,.893],[.803,.813],[.768,.843]);
   sz([.995,.862],.034);t('RM'+cc,.985,.782,.0185,'#ffd800',{r:0});t('SUZUKI',.735,.892,.024,'#15357f',{r:.38,k:-.1,s:.95})}}})}
/* textes de la selle et des protections de fourche */
const bandeau=(txt,base,ink,w,h,sz,rot)=>tex(w,h,(x,W,H)=>{x.fillStyle=base;x.fillRect(0,0,W,H);x.save();x.translate(W/2,H/2);if(rot)x.rotate(rot);x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.font=`900 ${sz}px "Arial Black",Arial,sans-serif`;x.fillText(txt,0,0);x.restore()});
/* kit déco d'origine, tracé en mètres d'après la photo officielle ; moitié gauche du dessin = côté droit de la moto */
function kitYZ(base,cc=125){const K=1706;return tex(2048,700,(x,W,H)=>{x.fillStyle=base;x.fillRect(0,0,W,H);
 for(const sd of[0,1]){const X=v=>sd?W-(v-.55)*K:(v-.55)*K,Y=z=>(1-z)*K,poly=(c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.fill()};
  const NV='#0b1230',GR='#3a4256',WH='#f4f6f8',CY='#2b93e6';
  poly('#07090c',[.838,.927],[.853,.905],[.885,.901],[.938,.9045],[.925,.912],[.868,.930]);
  // grande griffe et lettres YZ
  poly(CY,[.70,.8535],[.80,.8605],[.90,.8655],[1.0,.8725],[1.128,.8785],[1.0,.8755],[.90,.8695],[.80,.8655]);
  poly(WH,[.617,.853],[.72,.8605],[.80,.8655],[.862,.8705],[.90,.8705],[.985,.8775],[1.03,.879],[1.126,.8795],[1.083,.9005],[1.055,.9085],[1.034,.9015],[.96,.9035],[.835,.9015],[.846,.894],[.792,.8915],[.774,.8825],[.703,.8735],[.752,.8748],[.70,.866]);
  poly(GR,[.834,.9025],[.879,.9025],[.873,.8915],[.894,.8915],[.912,.9025],[.955,.9025],[.916,.8805],[.889,.8785],[.870,.8675],[.818,.8655],[.846,.8795],[.840,.8815]);
  poly(GR,[.972,.904],[1.040,.904],[1.026,.896],[.962,.8815],[1.004,.8805],[.988,.8725],[.903,.8695],[.918,.878],[.976,.8925],[.958,.8935]);
  poly(WH,[.866,.8985],[.872,.8985],[.866,.8885],[.898,.8885],[.918,.8995],[.930,.8995],[.905,.8855],[.884,.8845]);
  // bas de l'ouïe
  poly(NV,[.862,.7715],[.900,.790],[.947,.8170],[1.050,.8150],[1.046,.796],[1.030,.783],[1.003,.765],[.990,.752],[.952,.7475],[.915,.757]);
  poly(WH,[.853,.7690],[.900,.7752],[.935,.7830],[.953,.7905],[.959,.7865],[1.046,.7905],[1.022,.7755],[.996,.7605],[1.009,.7755],[.957,.7728],[.950,.7755]);
  poly(WH,[.905,.7478],[.937,.7485],[.951,.7538],[.959,.7495],[.970,.7432],[.945,.7447]);
  poly(CY,[.979,.7495],[1.004,.7600],[.984,.7360],[.974,.7110],[.975,.7330]);
  x.textAlign='center';x.textBaseline='middle';const t=(s,a,b,h,c,sk=-.35)=>{x.save();x.translate(X(a),Y(b));x.transform(1,0,sk,1,0,0);x.fillStyle=c;x.font=`800 ${h*K}px "Arial Black",Arial,sans-serif`;x.fillText(s,0,0);x.restore()};
  t(cc,1.012,.8045,.0165,CY,-.5);t('GYTR',.938,.7315,.0098,NV);t('YAMALUBE',.937,.7135,.0072,NV)}})}
/* décos des motos de route, relevées sur les photos de profil : B = zone couverte [x0,x1,z0,z1] en mètres, moitié droite puis moitié gauche */
const YAMR=(x,cx,cy,R,c,f)=>{x.strokeStyle=c;x.fillStyle=f;x.lineWidth=R*.11;x.beginPath();x.arc(cx,cy,R*.93,0,7);x.fill();x.stroke();x.fillStyle=c;for(let i=0;i<3;i++){x.save();x.translate(cx,cy);x.rotate(i*2*PI/3);x.beginPath();x.moveTo(-R*.09,R*.12);x.lineTo(-R*.09,-R*.42);x.lineTo(-R*.24,-R*.50);x.lineTo(-R*.17,-R*.74);x.lineTo(0,-R*.62);x.lineTo(R*.17,-R*.74);x.lineTo(R*.24,-R*.50);x.lineTo(R*.09,-R*.42);x.lineTo(R*.09,R*.12);x.fill();x.restore()}};
const BMWR=(x,cx,cy,R)=>{x.fillStyle='#0c0d0f';x.beginPath();x.arc(cx,cy,R,0,7);x.fill();x.strokeStyle='#c9ced2';x.lineWidth=2.5;x.stroke();for(let i=0;i<4;i++){x.fillStyle=i%2?'#ffffff':'#2f86e0';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R*.62,PI+i*PI/2,PI+(i+1)*PI/2);x.fill()}x.fillStyle='#fff';x.font=`800 ${R*.36}px Arial`;x.textAlign='center';x.textBaseline='middle';[['B',-.72],['M',0],['W',.72]].forEach(([l,a])=>{x.save();x.translate(cx+sin(a)*R*.81,cy-cos(a)*R*.81);x.rotate(a);x.fillText(l,0,1);x.restore()})};
const DECO={smcr(P,t,o,b){P('#1d3357',[0.289,0.856],[0.414,0.855],[0.489,0.822],[0.409,0.864],[0.579,0.839],[0.679,0.830],[0.729,0.840],[0.834,0.901],[1.039,0.853],[1.169,0.848],[1.319,0.823],[1.199,0.744],[1.144,0.704],[1.097,0.603],[1.004,0.602],[1.001,0.720],[0.899,0.739],[0.759,0.740],[0.584,0.727],[0.531,0.772],[0.477,0.804],[0.391,0.803],[0.359,0.823]);P('#0b0d10',[0.707,0.812],[0.799,0.825],[0.879,0.821],[1.029,0.808],[0.971,0.800],[1.021,0.739],[0.939,0.738],[0.859,0.771]);const c=paintOf(BK())?colorsOf(BK()).a:'#ff6410';P(c,[0.731,0.825],[0.849,0.871],[0.929,0.852],[1.034,0.813],[0.759,0.822]);P(c,[0.964,0.802],[1.099,0.783],[1.179,0.756],[1.054,0.768],[1.079,0.739],[1.029,0.741]);P(c,[0.504,0.808],[0.639,0.812],[0.719,0.795],[0.539,0.788]);t('690',0.349,0.839,.034,'#1d3357',1,.35,.10);t('SMC R',0.369,0.805,.017,'#f4f5f6',1,.35,.10);t('READY TO RACE',1.119,0.749,.008,'#f4f5f6',1,.2,.05);t('KTM',1.074,0.668,.034,c,1.1,.25,.0)},
 mt07(P,t,o,b){const c=paintOf(BK())?'#f2f4f6':'#37c6f2';P(c,[1.0013,.809],[1.0206,.8138],[1.0749,.7257],[1.1292,.716],[1.1316,.7076],[1.063,.7124]);t('MT-07',1.052,.772,.021,c,1,.2,.96);o(YAMR,.972,.823,.019,'#d9dde1',b)},
 raptor(P,t,o,b){const w=lum(b)>.5?'#15181b':'#ffffff',c=paintOf(BK())?w:'#38a8f4';P(c,[.44,.700],[.62,.735],[.80,.815],[.78,.770],[.64,.705],[.50,.672]);t('RAPTOR',.655,.795,.046,w,.92,.30,-.30);t('700R',.115,.770,.042,w,1,.30,.30);P(c,[-.02,.730],[.10,.690],[.24,.660],[.24,.648],[.10,.672],[-.02,.712]);t('YAMAHA',1.165,.795,.026,w,1.1,.25,.42)},
 banshee(P,t,o,b){t('BANSHEE',-.055,.245,.078,lum(b)>.5?'#15181b':'#ffffff',.92,.12,.02)},
 stunt(P,t,o){t('STUNT',.365,.565,.030,'#15181b',1.0,.30,.20);t('MBK',.065,.668,.024,'#2f6fd0',1.1,.2,.42)},
 booster(P,t,o){t('BOOSTER',.217,.543,.042,'#15181b',1.0,.30,.22);t('BOOSTER',.214,.546,.042,'#ffffff',1.0,.30,.22);t('MBK',.520,.262,.026,'#15181b',1.35,.12,.05)},
 zip(P,t,o){t('Zip',.17,.560,.058,'#1b6fae',1.1,.32,.02);t('50',.285,.545,.026,'#7d868c',1,.32,.02);t('PIAGGIO',.955,.700,.017,'#1b3f7a',1,0,-1.05)},
 surron(P,t,o,_b,sd){P('#9cc6ec',[.500,.545],[.560,.640],[.625,.690],[.700,.715],[.770,.780],[.790,.700],[.775,.610],[.700,.560],[.600,.530],[.515,.520]);
  P('#f3e7cf',[.560,.545],[.600,.625],[.640,.600],[.690,.655],[.720,.620],[.780,.680],[.775,.610],[.700,.565],[.600,.535]);for(let i=0;i<46;i++){const a=.51+.27*((i*.618)%1),b=.55+(a-.5)*.62+.05*sin(i*7.3),q=.006+.007*abs(sin(i*3.1));P('#1c3f86',[a,b],[a+q,b+q*.6],[a+q*.6,b-q],[a-q*.5,b-q*.7])}
  [...(sd?'NORRUS':'SURRON')].forEach((l,i)=>t(l,.577+i*.040,.572+i*.0175,.066,'#d8262c',.80,.10,-.40));P('#0c0d0f',[.600,.857],[.600,.905],[.722,.905],[.722,.857]);t('Light Bee',.664,.881,.017,'#f2f4f5',1,.35,-.10)},
 xt500(P,t,o,b){const E=1/588.7,q=(...L)=>L.map(([a,b])=>[((a+1508.6)/3-230)*E,(738-(b+512)/3)*E]),c=paintOf(BK()),R=c?(lum(b)>.4?'#15181b':'#f2f4f6'):'#d42a24',N='#15181d',B=c?b:'#efece3';
  P(N,...[...Array(40)].map((_,i)=>{const a=i/40*2*PI;return[.418+cos(a)*.135,.5656+sin(a)*.115]}));t('ENDURO',.418,.580,.026,'#f2efe6',1.05,0,-.22);t('XT',.418,.548,.026,'#f2efe6',1.05,0,-.22);
  P(N,...q([193,430],[208,343],[250,306],[420,255],[600,203],[780,173],[882,176],[921,210],[908,258],[832,333],[772,381],[500,403]));P(B,...q([201,421],[216,347],[254,313],[422,262],[602,211],[782,181],[878,184],[912,212],[900,254],[826,327],[768,373],[500,395]));
  P(R,...q([207,414],[222,350],[257,319],[424,268],[558,229],[500,388]));P(R,...q([783,188],[876,190],[906,214],[894,251],[822,321],[765,366],[714,374]));P(N,...q([572,222],[775,189],[705,376],[506,390]));P('#2a3344',...q([587,195],[605,165],[722,133],[740,112],[808,110],[790,158],[620,188]));
  const w=(x,y)=>q([x,y])[0];t('500',...w(636,297),.040,'#fff',1.25,0,-.18);t('YAMAHA',...w(610,364),.021,'#fff',1.05,.03,0)},
 z900(){},
 yfz450r(P,t,o,b){const p=paintOf(BK()),w=lum(b)>.5?'#15181b':'#ffffff',n=lum(b)>.5?'#ffffff':'#10163c',c=p?w:'#2fa9e8';P(w,[.635,.862],[.700,.905],[.965,.905],[1.045,.872],[.945,.848]);P(n,[.600,.846],[.940,.836],[.985,.822],[.800,.824],[.690,.838]);P(c,[.600,.852],[.990,.842],[.985,.836],[.640,.846]);P(w,[.880,.812],[1.030,.832],[.985,.798]);
  t('YFZ',.835,.876,.060,n,1.30,.30,-.03);t('450R',.905,.829,.022,c,1.35,.30,-.02);t('YAMAHA',1.125,.862,.026,w,1.1,.20,.45)},
 dt50(P,t,o,b){const E=1/437,w=(a,b)=>[(a-297)*E,(708-b)*E],q=(...L)=>L.map(l=>w(...l)),p=paintOf(BK()),W=lum(b)>.5?'#15181b':'#f4f6f8',N=lum(b)>.5?'#f4f6f8':'#0d1016',C=p?W:'#f0641c';P(W,...q([597,347],[628,312],[635,309],[604,348]));P(W,...q([610,349],[640,309],[652,306],[616,350]));P(N,...q([628,322],[640,313],[668,376],[655,372]));P(N,...q([652,326],[700,336],[722,372],[712,402],[690,396],[668,366]));P(W,...q([704,332],[772,356],[742,378],[728,376]));P(C,...q([690,317],[700,317],[784,353],[772,356]));t('DT',...w(684,350),.082,C,1.05,.1,.80);t('50R',...w(704,390),.026,W,1.2,.1,.80);o(YAMR,...w(737,360),.024,'#10131a',W)},
 m103(P,t,o,b){const E=.002079,w=(a,b)=>[E*(-.9976*(a-735)+.069*(b-493)),.274+E*(-.069*(a-735)-.9976*(b-493))],q=(...L)=>L.map(l=>w(...l)),p=paintOf(BK()),W=lum(b)>.5?'#15181b':'#ffffff',J=p?W:'#f7c21a',O=p?W:'#ee5a1c',N=lum(b)<.03?'#3a3f45':'#121417';
  P(J,...q([353,304],[368,298],[420,353],[445,388],[437,395],[415,395],[373,340]));if(!p)P(O,...q([353,304],[361,301],[405,354],[437,395],[415,395],[373,340]));P(p?b:'#c8161a',...q([353,304],[357,303],[392,350],[425,395],[415,395],[373,340]));
  t('103',...w(389,338),.046,p?b:'#1a2f8c',.95,.10,-.88);t('SP',...w(424,379),.036,p?b:'#ffffff',.95,.25,-.88);
  P(N,...q([426,415],[520,412],[675,405],[676,424],[610,432],[520,438],[440,440]));P(J,...q([600,409],[612,408],[572,470],[560,470]));P(O,...q([612,408],[624,407],[584,470],[572,470]));t('PEUGEOT',...w(515,426),.024,'#ffffff',1.15,0,-.05)},
 tmax(P,t,o,b){const p=paintOf(BK()),w=lum(b)>.16?'#101214':'#f2f4f6';o(YAMR,1.459,.6436,.021,p?w:'#e4e8ea',p?b:'#101214');t('TMAX',.046,.742,.033,w,1.35,.35,-.55)},
 xadv(){},
 varg(P,t,o,b){const w=lum(b)>.5?'#15181b':'#f4f5f6';t('VARG',1.018,0.9034,.030,w,1.35,.45,-.05);t('STARK',0.2129,0.8403,.026,w,1.3,.2,-.30)},
 grom(P,t,o,b){const E=1/568.3,w=(x,y)=>[(x-344)*E,(722-y)*E],k=paintOf(BK())?(lum(b)>.4?'#15181b':'#f2f4f6'):'#1a3f9e';t('GR',...w(858,341),.044,k,1.7,0,-.25);t('OM',...w(868,364),.044,k,1.9,0,-.25);t('HONDA',...w(838,382),.014,k,1.3,0,-.1);P(k,w(868,372),w(903,372),w(897,380),w(866,380))},
 h2(P,t,o,b){const c=paintOf(BK()),k=c?(lum(b)>.4?'#15181b':'#f2f4f6'):'#101214',E=1/567.7,q=(...L)=>L.map(([a,b])=>[(a-250)*E,(702-b)*E]);
  if(!c)P(k,...q([545,215],[602,214],[655,178],[680,170],[720,196],[700,214],[728,228],[735,262],[560,300],[540,262]));if(!c)P(k,...q([735,180],[790,176],[900,196],[840,270],[800,250],[760,238]));
  t('Kawasaki',.858,.934,.024,c?k:'#3c4146',1.05,.30,-.12);const w=c?k:'#2a2e33';t('Ninja',1.195,.690,.060,w,.95,.42,-.30);t('H2',1.262,.655,.024,w,1.4,.25,-.18)},
 panigale(P,t,o,b){const w=paintOf(BK())?(lum(b)>.5?'#15181b':'#f2f4f6'):'#15181b';t('DUCATI',.860,.925,.020,w,1.15,.10,.04);t('PANIGALE V4 S',1.310,.668,.016,w,1.1,.20,-.10);t('DUCATI',1.02,.245,.052,'#ffffff',1.1,.12,.30)},
 r1(P,t,o,b){
  if(!paintOf(BK())){const G='#262b42';P(G,[1.160,.757],[1.30,.782],[1.385,.795],[1.44,.735],[1.50,.70],[1.44,.700],[1.40,.683],[1.33,.62],[1.22,.52],[1.107,.40],[1.08,.318],[1.09,.12],[.94,.12],[.94,.146],[1.01,.24],[.957,.345],[.91,.22],[.53,.24],[.53,.292],[.598,.312],[.736,.368],[.80,.325],[.87,.369],[.895,.435],[1.045,.505],[1.09,.58],[1.152,.70]);
   P('#1a1e30',[1.09,.58],[1.045,.505],[.895,.435],[.88,.40],[1.02,.45],[1.107,.41],[1.22,.52],[1.33,.62],[1.24,.60])}
  const c=paintOf(BK())?(lum(b)>.5?'#15181b':'#f2f4f6'):'#5b8df0',w='#f2f4f6';P(c,[1.108,.662],[1.150,.690],[1.300,.700],[1.402,.690],[1.355,.655],[1.270,.628],[1.200,.640]);P(c,[.800,.664],[.850,.676],[1.020,.688],[1.080,.688],[1.050,.672],[.900,.662]);
  t('R1',1.268,.663,.052,w,1.15,.40,.02);t('YAMAHA',.930,.735,.036,w,1.15,.25,.14);t('YZF-R1',1.02,.170,.014,w,1,.2,0)},
 s1000rr(P,t,o){const q=(a,b)=>{const x=a-463,y=863-b;return[.0012871*x+.0000864*y*-1+.0000000,.318+.0000864*x+.0012871*y]},G=(c,...l)=>P(c,...l.map(p=>q(...p))),C='#2f86e0',B='#1d2f8f',R='#e2432f';
  G(C,[1010,645],[1105,632],[1150,632],[1205,692],[1150,712],[1100,692]);G(B,[1150,632],[1235,628],[1288,680],[1205,686]);G(R,[1235,628],[1300,622],[1352,678],[1288,680]);
  G(C,[1300,738],[1345,722],[1382,826],[1330,820]);G(B,[1345,722],[1402,700],[1442,790],[1382,826]);G(R,[1402,700],[1440,688],[1492,756],[1442,790]);
  G(C,[960,540],[1030,540],[1000,640],[960,640]);G(B,[1030,540],[1078,540],[1048,625],[1006,625]);G(R,[1078,540],[1118,540],[1088,625],[1048,625]);
  G(B,[1490,340],[1530,385],[1585,560],[1560,570],[1548,540],[1572,480]);G(R,[1530,385],[1560,415],[1618,570],[1585,572]);
  t('RR',...q(1595,600),.0,B,1);t('S 1000 RR',...q(1432,645),.026,'#15171a',1,.25,.03);o(BMWR,...q(1523,642),.028)},
 tenere(P,t,o,b){P('#07101f',[1.060,.955],[1.185,.935],[1.265,.900],[1.235,.870],[1.10,.905],[1.045,.930]);P('#3c55ee',[.92,.912],[1.02,.925],[1.075,.985],[1.095,1.045],[1.108,1.045],[1.092,.985],[1.045,.918],[1.01,.905]);
  P('#38b6f0',[1.030,.962],[1.105,.955],[1.092,.938],[1.075,.940],[1.055,.895],[1.035,.900],[1.055,.942],[1.022,.945]);t('ENERE',1.158,.905,.036,'#f4f6f8',1,.02,.16);t('700',1.128,.872,.034,'#f4f6f8',1,.02,.16);P('#38b6f0',[1.058,.888],[1.098,.884],[1.075,.845],[1.055,.850],[1.074,.872],[1.052,.874]);
  o(YAMR,1.165,1.030,.027,'#e9edf1',b)},
 tracer(P,t,o,b){P('#1b3cc0',[.845,.945],[.935,.965],[1.055,.880],[1.095,.800],[1.02,.845],[.93,.900],[.875,.925]);P('#0c1012',[.845,.945],[.875,.925],[.93,.900],[1.02,.845],[1.09,.805],[1.02,.835],[.925,.890],[.865,.918]);t('TRACER',.985,.908,.027,'#f2f4f6',1,.25,.52);t('700',1.045,.862,.019,'#8fa2c8',1,.25,.52);o(YAMR,1.175,.925,.027,'#d9dde1',b)},
 gs1250(P,t,o){t('GS',.765,.900,.135,'#cfd4d8',1.25,.25,-.10);P('#1c4fa8',[.76,1.052],[.90,1.035],[1.03,1.008],[1.20,1.006],[1.27,1.000],[1.20,.985],[1.08,.968],[.98,.985],[.86,1.015]);t('R 1250 GS',.92,1.008,.034,'#f4f6f8',1,.35,.13)}};
const kitRoute=(id,base,B)=>tex(3072,floor(1536*(B[3]-B[2])/(B[1]-B[0])),(x,W,H)=>{const K=1536/(B[1]-B[0]);x.fillStyle=base;x.fillRect(0,0,W,H);for(const sd of[0,1]){x.save();x.beginPath();x.rect(sd*W/2,0,W/2,H);x.clip();const X=v=>sd?W-(v-B[0])*K:(v-B[0])*K,Y=z=>(B[3]-z)*K,P=(c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.fill()},
 t=(s,a,b,h,c,k=1,sk=.35,r=0)=>{x.save();x.translate(X(a),Y(b));x.rotate(sd?-r:r);x.transform(1,0,sd?sk:-sk,1,0,0);x.textAlign='center';x.textBaseline='middle';x.font=`900 ${h*K}px "Arial Black",Arial,sans-serif`;x.scale(k,1);x.fillStyle=c;x.fillText(s,0,0);x.restore()};
 if(!perso({id})?.uni)DECO[id]?.(P,t,(f,a,b,R,...q)=>f(x,X(a),Y(b),R*K,...q),base,sd);x.restore()}});
/* image du tableau de bord : compte-tours, rapport, vitesse */
/* poste de pilotage des motos de cross : mousse de guidon à la marque, cocottes, bocal, molette d'embrayage, coupe-contact, compteur d'heures */
/* relevé sur photos : mousse, té supérieur, bouchons de fourche, poignées. rond = guidon à barre transversale et mousse ronde */
const PST={beta:{bg:'#121316',tx:'BETA',ink:'#ffffff',bord:'#e4230f',te:'#1d1f22',cap:'#c9ccce',vis:'#e4230f'},yamaha:{bg:'#1238d8',tx:'YAMAHA',ink:'#ffffff',bord:'#0d0e10',te:'#1b1d20',cap:'#8f9294',vis:'#2b93e6',h:1},
 honda:{bg:'#111214',tx:'RENTHAL',ink:'#ffffff',bord:'#c9141f',te:'#1d1f22',cap:'#b08d4a',vis:'#c3c5c5'},
 kawasaki:{bg:'#101113',tx:'RENTHAL',ink:'#f4f6f4',bord:'#2aa83a',te:'#9da2a6',cap:'#9da2a6',vis:'#2fae36',gr:'#33373a'},
 suzuki:{bg:'#101113',tx:'RENTHAL',ink:'#f6d61e',bord:'#1c3f9e',te:'#8b9094',cap:'#b8924a',vis:'#2358c8'}},
PSR={yamaha:{bg:'#1238d8',tx:'YAMAHA',ink:'#ffffff'},honda:{bg:'#d21f2b',tx:'HONDA',ink:'#ffffff',te:'#a4a9ad',cap:'#a4a9ad',vis:'#1a1c1f'},kawasaki:{bg:'#2aa83a',tx:'KAWASAKI',ink:'#101113'},suzuki:{bg:'#f4d21c',tx:'SUZUKI',ink:'#17359b'}};
const posteDe=b=>{const rond=b.cc<100||b.cc<300&&b.brand!='yamaha';return{...PST[b.brand]||PST.yamaha,...(rond?PSR[b.brand]:{}),rond,h:b.brand=='yamaha'&&!rond}};
function poste(F,b,own){const N_=std({color:'#15171a',roughness:.5}),A_=std({color:'#6f767c',roughness:.38,metalness:.85}),R_=std({color:'#c3202a',roughness:.4}),M_=std({color:'#2a2e32',roughness:.42,metalness:.6}),q=(x,y,z)=>[x,z-.332,-y],box=(m,w,h,d,p,ry=0,rz=0,r=.004)=>{const s=new T.Shape(),a=w/2-r,c=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-c);s.lineTo(w/2,c);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,c);s.lineTo(-w/2,-c);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);const G=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r*.0,bevelThickness:r,bevelSegments:2,curveSegments:5});G.translate(0,0,-d/2+r);const o=new T.Mesh(G,m);o.position.set(...p);o.rotation.set(0,ry,rz);o.castShadow=true;F.add(o);return o},cy=(m,r,h,p,ax='y',k=18)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,k),m);o.position.set(...p);if(ax=='z')o.rotation.x=PI/2;if(ax=='x')o.rotation.z=PI/2;F.add(o);return o};
 const Q_=posteDe(b),mp=std({color:'#ffffff',roughness:.75});mp.map=tex(1024,256,(x,W,H)=>{x.fillStyle=Q_.bg;x.fillRect(0,0,W,H);if(!Q_.rond){x.fillStyle=Q_.bord;x.beginPath();x.moveTo(0,0);x.lineTo(150,0);x.lineTo(90,H);x.lineTo(0,H);x.fill();x.beginPath();x.moveTo(W,0);x.lineTo(W-150,0);x.lineTo(W-90,H);x.lineTo(W,H);x.fill()}x.textAlign='center';x.textBaseline='middle';x.fillStyle=Q_.ink;const t=(z,y)=>{x.font=`italic 900 ${z}px "Arial Black",Arial,sans-serif`;x.fillText(Q_.tx,W/2,y,740)};if(Q_.rond){for(const y of[0,H/3,H*2/3,H]){x.save();x.translate(W/2,y);x.scale(3.4,1);x.font='italic 900 38px "Arial Black",Arial,sans-serif';x.fillText(Q_.tx,0,1,235);x.restore()}}else t(150,H/2+8)});own.push(mp);
 if(Q_.rond){const c=new T.Mesh(new T.CylinderGeometry(.0298,.0298,.200,28,1,true),[mp]);mp.map.wrapS=mp.map.wrapT=T.RepeatWrapping;mp.map.center.set(.5,.5);mp.map.rotation=PI/2;c.geometry.clearGroups();c.material=mp;c.position.set(...q(.965,0,1.193));c.rotation.x=PI/2;c.rotation.z=0;F.add(c);for(const s of[-1,1]){cy(N_,.0292,.004,q(.965,s*.101,1.193),'z',28);cy(A_,.0066,.09,q(.963,s*.146,1.193),'z',12)}}
 else{box(N_,.062,.050,.225,q(.964,0,1.194),0,.25,.014);const t=new T.Mesh(new T.PlaneGeometry(.212,.044),mp),h=new T.Group();h.position.set(...q(.9565,0,1.2193));h.rotation.set(0,0,.25);t.rotation.set(-PI/2,0,-PI/2,'XYZ');h.add(t);F.add(h)}
 // té supérieur à la couleur d'origine, écrou de colonne, bouchons de fourche réglables, vis de bridage
 {const g=new T.Group();g.position.set(...q(1.0307,0,1.1035));g.rotation.z=.4594;F.add(g);const te=std({color:Q_.te,roughness:.46,metalness:.7}),ca=std({color:Q_.cap,roughness:.32,metalness:.85}),vi=std({color:Q_.vis,roughness:.3,metalness:.6}),ps=(m,r,h,x,y,z,k=26,r2=r)=>{const o=new T.Mesh(new T.CylinderGeometry(r2,r,h,k),m);o.position.set(x,y,z);g.add(o);return o};
  const sh=new T.Shape(),pt=[[-.020,-.142],[.026,-.146],[.036,-.105],[.030,-.066],[.004,-.052],[-.004,0],[.004,.052],[.030,.066],[.036,.105],[.026,.146],[-.020,.142],[-.046,.105],[-.054,.050],[-.060,0],[-.054,-.050],[-.046,-.105]];sh.moveTo(...pt[0]);sh.splineThru(pt.slice(1).concat([pt[0]]).map(p=>new T.Vector2(...p)));for(const s of[-1,1]){const h=new T.Path();h.absarc(-.004,s*.105,.0275,0,2*PI,true);sh.holes.push(h);const e=new T.Path();e.absellipse(-.032,s*.050,.011,.016,0,2*PI,true);sh.holes.push(e)}
  const G=new T.ExtrudeGeometry(sh,{depth:.006,bevelEnabled:true,bevelSize:.0016,bevelThickness:.0016,bevelSegments:2,curveSegments:14});G.rotateX(-PI/2);const p=new T.Mesh(G,te);p.position.y=.002;p.castShadow=true;g.add(p);
  for(const s of[-1,1]){ps(ca,.0262,.012,-.004,.014,s*.105,30,.0250);ps(N_,.0170,.003,-.004,.0212,s*.105,24);ps(vi,.0115,.009,-.004,.0255,s*.105,6);ps(A_,.0030,.003,-.004,.0310,s*.105,8);for(const x of[-.030,.024])ps(A_,.0046,.005,x,.0115,s*.134,6)}
  ps(A_,.0165,.012,-.034,.016,0,6);ps(ca,.0105,.004,-.034,.0235,0,18)}
 // frein avant : corps, bocal, couvercle vissé ; embrayage : cocotte, molette et soufflet
 box(M_,.040,.030,.084,q(.948,-.215,1.2285),.12,.1,.005);box(N_,.043,.008,.088,q(.9475,-.215,1.2475),.12,.1,.003);for(const i of[-1,1])cy(A_,.0036,.003,q(.948+i*.003,-.215+i*.031,1.2525));cy(A_,.0055,.020,q(.950,-.166,1.228),'z');
 box(M_,.034,.026,.060,q(.938,.226,1.217),-.3,0,.005);cy(R_,.0115,.010,q(.952,.186,1.222),'z',14);cy(N_,.0072,.034,q(.958,.166,1.223),'z');
 // coupe-contact et bouton, colliers, compteur d'heures sur le té
 box(N_,.030,.034,.018,q(.905,.272,1.2115),0,0,.006);cy(R_,.0062,.010,q(.887,.272,1.219),'x');box(N_,.030,.036,.016,q(.913,-.243,1.2105),0,0,.006);cy(R_,.0052,.008,q(.896,-.243,1.220),'x');
 if(Q_.h){box(N_,.034,.014,.046,q(.990,-.085,1.176),0,.35,.004);const e=box(std({color:'#9fb0a4',roughness:.3}),.018,.002,.030,q(.9875,-.085,1.1838),0,.35,.0008);}
 for(const s of[-1,1])for(const i of[-1,1])cy(A_,.0048,.005,q(.995+i*.013,s*.05,1.1655));
 // petit compteur électronique devant la mousse
 const tm=std({color:'#ffffff',roughness:.25});tm.map=own.tb=dalle('cross');tm.emissive=C('#ffffff');tm.emissiveMap=tm.map;tm.emissiveIntensity=.35;own.push(tm);const u=new T.Group();u.position.set(...q(1.010,0,1.234));u.rotation.z=.62;F.add(u);const bx=(w,h,d,y,m)=>{const o=box(m,w,h,d,[0,y,0],0,0,.005);u.add(o)};bx(.060,.016,.094,-.009,N_);bx(.054,.004,.088,.001,N_);const e_=new T.Mesh(new T.PlaneGeometry(.080,.048),tm);e_.rotation.set(-PI/2,0,-PI/2);e_.position.y=.0036;u.add(e_);for(const s of[-1,1])cy(N_,.0045,.030,q(1.004,s*.03,1.215),'y',10)}
function buildReal(b){const D_=modelOf(b.id),kx=D_.WB/1.443,pi=paintOf(b),c=colorsOf(b),own=[],M_={},lin=h=>h;
 const g=new T.Group(),tilt=new T.Group(),fork=new T.Group(),F=new T.Group(),rearW=new T.Group(),frontW=new T.Group(),G_=D_.geo,an=G_?G_.an:.4594,px=G_?G_.px:1.0237,py=G_?G_.py:.709,X0=G_?D_.WB:1.443;tilt.position.set(px,py,0);tilt.rotation.z=an;g.add(tilt);tilt.add(fork);{const m=new T.Matrix4().makeRotationZ(an).setPosition(px,py,0).invert();m.multiply(new T.Matrix4().makeTranslation(D_.WB-X0,0,0));m.decompose(F.position,F.quaternion,F.scale)}fork.add(F);g.add(rearW);F.add(frontW);const R=D_.R||.332,K=D_.k||1,sy=D_.sy||1,dy=D_.dy||0;frontW.position.set(X0,D_.RF-R,0);let QD=null;
 const A=pi?c.a:null,mat=(nm,gr)=>{const z=zoneAt(nm,gr),n=nm,ck=z=='p'||z=='r'?nm+'@'+z:nm,uni=perso(b)?.uni;if(M_[ck])return M_[ck];const d=D_.mats[n],o={};let m;
  if(n=='kit_rr'){m=mk(d,{color:0xffffff,map:kitRoute(b.id,A||d.col,D_.uvb||[.64,1.60,.40,.80])});own.push(m)}
  else if(n=='ecran_tb'){m=mk(d,{color:0xffffff,map:own.tb=dalle(b.id),emissive:0xffffff});m.emissiveMap=m.map;m.emissiveIntensity=b.id=='tracer'||b.id=='surron'||b.id=='smcr'||b.scoot||b.quad||b.id=='xt500'||b.id=='grom'||b.id=='yfz450r'||b.id=='dt50'||b.id=='m103'||b.id=='xadv'?.42:.8;own.push(m)}
  else if(n=='bulle')m=new T.MeshPhysicalMaterial({color:0xdfe8ef,roughness:.04,metalness:0,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.6});
  else if(n=='phare'){m=mk(d);m.emissive=C('#dcecff');m.emissiveIntensity=1.6;own.pha=m}
  else if(n=='feu_ar'){m=mk(d);m.emissive=C('#ff1414');m.emissiveIntensity=1.1;own.feu=m}
  else if(n=='kit'){m=mk(d,{color:0xffffff,map:uni?tex(64,64,x=>{x.fillStyle=A||d.col;x.fillRect(0,0,64,64)}):REAL[b.id]=='yz125_2026'?kitYZ(A||d.col,b.cc):kitDe(b.id,A||d.col)});own.push(m)}
  else if(n=='plaque'){m=mk(d,{color:0xffffff,map:tex(256,256,(x,W,H)=>{x.fillStyle=A||d.col;x.fillRect(0,0,W,H);x.save();x.translate(W*.5,H*.5);x.rotate(-PI/2);x.textAlign='center';x.textBaseline='middle';x.fillStyle=lum(A||d.col)>.35?'#101316':'#fff';x.font=`italic 800 118px ${FN}`;x.scale(1,.95);x.fillText(save.num||'',0,4);x.restore()})});own.push(m)}
  else if(n=='selle_c'&&['cr125','crf450','cr85','cr500'].includes(REAL[b.id])){m=mk(d,{color:0xffffff,map:bandeau(b.id=='cr500'?'CR':'HONDA',A?shade(A):d.col,b.t4||b.id=='cr500'?'#ffffff':'#101113',1024,128,60)});own.push(m)}
  else if(n=='garde'&&REAL[b.id]=='rm125'){m=mk(d,{color:0xffffff,map:bandeau('SUZUKI',d.col,'#101113',1024,256,120)});own.push(m)}
  else m=mk(A&&d.role?{...d,col:d.role=='a2'?shade(A):A}:A&&n=='jante'?{...d,col:c.rim&&c.rim!='#c9ced2'?A:A}:d);
  if(n=='selle'||n=='selle_c'){m.normalMap=CLN;m.normalScale.set(.35,.35)}return M_[ck]=habiller(m,b,z,!z&&(d.role||/^(kit|kit_rr|garde|plaque)$/.test(n)))};
 let pg_=null;const poiG=()=>{if(!pg_){pg_=matFourche(mk({...D_.mats.gomme,col:posteDe(b).gr}),sus.u);own.push({map:{dispose(){}},dispose:()=>pg_.dispose()})}return pg_};
 const sus=monteSusp(REAL[b.id],D_,g,F,rearW,frontW,X0,b.quad?0:an,D_.WB/X0,sy),MF={},matF=n=>{if(MF[n])return MF[n];const m=MF[n]=matFourche(mat(n),sus.u);own.push({map:{dispose(){}},dispose:()=>m.dispose()});return m};
 if(b.quad)QD=monteQuad(b,D_,g,frontW,X0,R,mat,own);
 for(const p of D_.parts){if(QD&&/^(avant|porte|triang)$/.test(p.g))continue;const fr=p.g=='fourche',fo=fr&&!QD,o=new T.Mesh(fo?poidsFourche(p,X0,D_.RF-R,an):geoOf(p),fo&&p.m!='ecran_tb'?(p.m=='gomme'&&!G_&&posteDe(b).gr?poiG():matF(p.m)):mat(p.m,p.g)),lib=/^(pot|air)[01]$/.test(p.g),pc=p.g=='chassis'||p.g=='bras'||lib||p.g=='ressort';if(lib)o.visible=(ups(b)[p.g[0]=='p'?6:7]>0)==(p.g[3]=='1');o.castShadow=p.m!='bulle';o.userData.pm=p.m;o.userData.pg=p.g;if(pc)o.scale.x=D_.WB/X0;if(pc||fr){o.scale.y=sy;if(fo)o.position.y=dy}if(p.g=='bras'||lib)o.position.set(-sus.P[0],-sus.P[1],0);if(p.g=='ressort')o.position.set(-sus.A[0],-sus.A[1],0);(p.g=='arriere'?rearW:p.g=='avant'?frontW:fr?F:p.g=='bras'||lib?sus.bras:p.g=='ressort'?sus.ax:g).add(o)}
 if(!G_){const Y=new T.Group();Y.scale.y=sy;Y.position.y=dy;F.add(Y);poste(Y,b,own)}
 try{details(b,D_,g,F,rearW,frontW)}catch(e){console.warn('details',e)}if(QD)finQuad(QD,frontW);let vif=null;try{vif=monteVif(D_,X0,g)}catch(e){console.warn('poste',e)}try{nez(b,g,own);optiques(g,b)}catch(e){console.warn('optiques',e)}try{silencieux(b,g,own);sorties(b,g,own);roues(b,rearW,frontW)}catch(e){console.warn('pieces',e)}
 // l'arrière du garde-boue est la seule chose qui frotte
 const tl=G_?G_.tail:REAL[b.id]=='yz125_2026'?[-.329,.604]:[-.329*kx,.644*sy],tr=Math.hypot(...tl)*K,ta=atan2(tl[1],tl[0]);
 g.scale.setScalar(K);const v=(x,y,z)=>V(x*K,y*K,z*K);
 if(G_){let fp=null;for(const p of D_.parts)if(p.m=='feu_ar'){const G=geoOf(p);G.computeBoundingBox();fp=G.boundingBox.getCenter(V(0,0,0));if(D_.WB!=X0)fp.x*=D_.WB/X0}return{vif,quad:QD,feuAr:own.feu,phaAv:own.pha,feuP:fp,mir:poseMiroirs(b,F,g,R),sus,g,fork,rearW,frontW,R,WB:D_.WB,grip:v(...G_.grip),peg:v(...G_.peg),hip:v(...G_.hip,0),seat:v(...G_.seat,0),tr,ta,scrape:min(1.46,PI+asin(R/tr)-ta),k:1,own,piv:G_.px+G_.py*Math.tan(an)*0,real:1,route:1,ex:v(...G_.ex),seatY:G_.seat[1]}}
 return{vif,sus,g,fork,rearW,frontW,R:R*K,WB:D_.WB*K,grip:v(.893+D_.WB-1.443,.8793*sy+dy,.352),peg:v(.5,.150*sy,.168),hip:v(.345,.700*sy,0),seat:v(.24,.60*sy,0),tr,ta,scrape:min(1.46,PI+asin(R*K/tr)-ta),k:K,own,piv:1.055*K,real:1,ex:v(-.02,.47*sy,.135),seatY:.60*sy*K}}
const lum=h=>{const c=C(h);return .21*c.r+.72*c.g+.07*c.b},shade=h=>'#'+new T.Color(h).multiplyScalar(.82).getHexString();

/* ---------- pilote : une peau continue pilotée par quatorze os. Origine à la hanche ---------- */
const rider=new T.Group(),torso=new T.Group(),headG=new T.Group();rider.add(torso);torso.add(headG);
const CLN=surf(256,3.2,(u,v)=>{const w=fb(u,v,3,3,4),k=1-abs(fb(u+w*.25,v,4,4,8)-.5)*2;return[k*k*.8+vn(u*128,v*128,128,1)*.05,255,255,255,1]},'cln').normalMap;CLN.repeat.set(3,3);
/* nylon matelassé : coutures des boudins, fronces de chaque côté, grain fin. u, v = repère de la texture de la doudoune */
const coutT=n=>n*.066/.70,coutM=n=>{const a=n*.06;return a<=.30?.55*a/.30:.55+.45*(a-.30)/.25};
const NYL=surf(1024,5,(u,v)=>{let d,L;if(u<.71){const q=v*.70/.066;d=abs(q-Math.round(q))*.066}else{const t=(v>.5?v-.52:v)/.48,a=t<.55?t/.55*.30:.30+(t-.55)/.45*.25,q=a/.06;d=abs(q-Math.round(q))*.06}
 const e=Math.exp(-d/.011),w=fb(u,v*.25,90,12,3),g=fb(u,v,14,14,4);return[.55+(w-.5)*.62*e-.30*Math.exp(-d/.0022)+(g-.5)*.34*(1-e)+vn(u*512,v*512,512,7)*.012,255,255,255,1]},'nyl').normalMap;
// en première personne, le torse est caché (l'ombre au sol reste entière), les bras restent
const uFP={value:0};function sansTorse(m){if(m.uFP)return;m.uFP=1;m.side=T.DoubleSide;m.shadowSide=T.BackSide;const old=m.onBeforeCompile,k=String(old)+'fp';m.onBeforeCompile=function(s,r){old&&old.call(this,s,r);s.uniforms.uFP=uFP;s.vertexShader='varying float vTo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTo=0.;for(int i=0;i<4;i++)if(skinIndex[i]<1.5)vTo+=skinWeight[i];');s.fragmentShader='uniform float uFP;varying float vTo;\n'+s.fragmentShader.replace(/void main\(\)\s*\{/,'void main(){if(uFP>.1&&vTo>uFP)discard;').replace('#include <tonemapping_fragment>','if(uFP>.1&&!gl_FrontFacing)gl_FragColor.rgb=vec3(.006,.007,.009);\n#include <tonemapping_fragment>')};m.customProgramCacheKey=()=>k}
const SKM={},RM={},BONES={},BI={},HP={};let visG,visA=0,platA=[],visTop;
const jv=k=>{const a=MODELS.pilote.J[k];return V(a[0],a[1],a[2])};
/* repère d'un membre : axe, puis côté du pli */
const mX=V(0,0,0),mY=V(0,0,0),mZ=V(0,0,0),boneM=(m,a,b,pole)=>{mX.subVectors(b,a).normalize();mY.copy(pole).addScaledVector(mX,-mX.dot(pole)).normalize();mZ.crossVectors(mX,mY);return m.makeBasis(mX,mY,mZ).setPosition(a)};
const poleOf=(o,a,e,b)=>{o.subVectors(b,a);const t=va.copy(e).sub(a).dot(o)/o.lengthSq();return o.multiplyScalar(-t).add(e).sub(a)};
const va=V(0,0,0),vb=V(0,0,0),ve=V(0,0,0),vd=V(0,0,0),goal=V(0,0,0),pol=V(0,0,0);
{const D_=MODELS.pilote,bones=D_.os.map(n=>{const o=new T.Bone();o.name=n;o.matrixAutoUpdate=false;rider.add(o);return BONES[n]=o});
 for(const o of bones)BI[o.name]=new T.Matrix4();
 BI.torse.makeRotationZ(-D_.lean);BI.bassin.makeRotationZ(-D_.lean*.5);
 for(const k of'GD'){const e=jv('cou'+k),a=jv('ep'+k),w=jv('poi'+k),h=jv('ha'+k),n=jv('gen'+k),c=jv('che'+k);poleOf(pol,a,e,w);boneM(BI['bras'+k],a,e,pol);boneM(BI['avant'+k],e,w,pol);poleOf(pol,h,n,c);boneM(BI['cuisse'+k],h,n,pol);boneM(BI['tibia'+k],n,c,pol);BI['main'+k].setPosition(jv('main'+k));BI['pied'+k].setPosition(c)}
 for(const o of bones)o.matrix.copy(BI[o.name]);const inv=bones.map(o=>BI[o.name].clone().invert()),sk=new T.Skeleton(bones,inv),I=new T.Matrix4();
 for(const n in D_.mats){const d=D_.mats[n];RM[n]=mk(d);muddy(RM[n],n.startsWith('arai')||n=='coque'||n=='casque'||n=='peau'?1.05:.62)}
 for(const n of['maillot','doudoune','pantalon','gant'])RM[n].skinning=true;RM.doudoune.envMapIntensity=.62;RM.doudoune.roughness=.56;RM.doudoune.normalMap=NYL;RM.doudoune.normalScale.set(.8,.8);for(const n of['cagoule','gant']){RM[n].normalMap=CLN;RM[n].normalScale.set(.5,.5)}RM.maillot.envMapIntensity=RM.pantalon.envMapIntensity=.45;
 headG.position.set(D_.tete[0],D_.tete[1],0);visG=new T.Group();
 for(const p of D_.parts){const g=geoOf(p);let m=RM[p.m];if(g.attributes.skinIndex){const k=p.m+'_s';m=RM[k]||(m.skinning?m:(RM[k]=m.clone()));m.skinning=true;RM[p.m].skinned=m;if(p.g=='doudoune'||p.g=='maillot')sansTorse(m);const o=new T.SkinnedMesh(g,m);o.castShadow=true;o.frustumCulled=false;o.bind(sk,I);rider.add(o);(SKM[p.g]||(SKM[p.g]=[])).push(o)}
  else{const o=new T.Mesh(g,m);o.castShadow=true;(HP[p.g]||(HP[p.g]=[])).push(o);
   if(p.g=='arai_vis')visG.add(o);else headG.add(o)}}
 // platines : une copie par côté, chacune tourne sur son centre
 for(const o of[...(HP.arai_pla||[])]){headG.remove(o);const g=o.geometry,ix=g.index.array,ps=g.attributes.position;for(const s of[-1,1]){const t=[];for(let i=0;i<ix.length;i+=3)if(ps.getZ(ix[i])*s>0)t.push(ix[i],ix[i+1],ix[i+2]);const q=g.clone();q.setIndex(t);const c=V(0,0,0);let n=0;for(const i of t){c.x+=ps.getX(i);c.y+=ps.getY(i);c.z+=ps.getZ(i);n++}c.multiplyScalar(1/n);{const P=q.attributes.position;for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)-c.x,P.getY(i)-c.y,P.getZ(i)-c.z)}const h=new T.Mesh(q,o.material);h.position.copy(c);h.castShadow=true;h.position.y-=.050;visG.add(h);platA.push(h);HP.arai_pla.push(h)}HP.arai_pla.splice(HP.arai_pla.indexOf(o),1)}
 const e=RM.ecran_arai;e.transparent=true;e.opacity=.72;e.side=T.DoubleSide;e.depthWrite=false;e.envMapIntensity=1.6;e.vertexColors=false;HP.arai_vis.forEach(o=>{if(o.material==e)o.renderOrder=3});
 visG.position.set(0,.050,0);for(const o of HP.arai_vis)o.position.set(0,-.050,0);headG.add(visG);RM.voyant.emissive=C('#2f7bff');RM.voyant.emissiveIntensity=2.5;autocoll()}
/* stickers du casque : front « Arai Helmet », nuque et platines, posés en projection sur la coque */
var STK;function autocoll(){const mk_=()=>{const c=document.createElement('canvas');c.width=512;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.28,metalness:0,envMapIntensity:.8,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})};
 STK={a:mk_(),b:mk_()};HP.arai_stk=[];
 // n : direction de face, u : droite du sticker vu de l'extérieur, larg/haut en mètres
 const pose_=(src,ctr,n,w,h,rot,m,par,offs=.0011)=>{const up0=abs(n.y)>.9?V(1,0,0):V(0,1,0),r=V(0,0,0).crossVectors(up0,n).normalize(),u=V(0,0,0).crossVectors(n,r);if(rot){const c=cos(rot),s=sin(rot),r2=r.clone().multiplyScalar(c).addScaledVector(u,s);u.multiplyScalar(c).addScaledVector(r,-s);r.copy(r2)}
  const P=src.attributes.position,N=src.attributes.normal,ix=src.index.array,pos=[],nor=[],uv=[],id=[],mp=new Map(),q=V(0,0,0),nn=V(0,0,0);
  for(let i=0;i<ix.length;i+=3){let ok=false,back=false;for(let k=0;k<3;k++){nn.fromBufferAttribute(N,ix[i+k]).normalize();if(nn.dot(n)<.15)back=true;}if(back)continue;let x0=9,x1=-9,y0=9,y1=-9,zz=9;for(let k=0;k<3;k++){q.fromBufferAttribute(P,ix[i+k]).sub(ctr);const x=q.dot(r)/w,y=q.dot(u)/h;x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);zz=min(zz,q.dot(n))}if(x0>.5||x1<-.5||y0>.5||y1<-.5||zz<-.05)continue;
   for(let k=0;k<3;k++){const j=ix[i+k];if(!mp.has(j)){mp.set(j,pos.length/3);q.fromBufferAttribute(P,j);nn.fromBufferAttribute(N,j).normalize();const e=q.clone().sub(ctr);uv.push(e.dot(r)/w+.5,e.dot(u)/h+.5);q.addScaledVector(nn,offs);pos.push(q.x,q.y,q.z);nor.push(nn.x,nn.y,nn.z)}id.push(mp.get(j))}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);const o=new T.Mesh(g,m);o.renderOrder=2;par.add(o);HP.arai_stk.push(o);return o};
 const coq=HP.arai.find(o=>o.material==RM.coque).geometry,tm=new T.Mesh(coq,new T.MeshBasicMaterial({side:T.DoubleSide})),rc=new T.Raycaster(),hit=(o,d)=>{rc.set(o.clone().addScaledVector(d,.6),d.clone().negate());const h=rc.intersectObject(tm)[0];return h?h.point:o.clone().addScaledVector(d,.15)},O=V(0,.02,0);
 {const d=V(cos(.72),sin(.72),0);pose_(coq,hit(O,d),d,.118,.059,0,STK.a,headG)}
 {const d=V(-cos(.16),sin(.16),0);pose_(coq,hit(O,d),d,.088,.088,0,STK.b,headG)}
 for(const p of platA){const s=p.position.z<0?-1:1;const g=p.geometry;pose_(g,V(-.004,-.004,0),V(0,0,s),.074,.074,s*-.62,STK.b,p)}}
let stkK='';function colle(id){if(id==stkK)return;stkK=id;if(id=='non')return;const im=new Image();im.onload=()=>{if(stkK!=id)return;for(const[m,y,h]of[[STK.a,0,256],[STK.b,256,512]]){const c=m.map.image;c.height=h;c.getContext('2d').drawImage(im,0,y,512,h,0,0,512,h);m.map.dispose();m.map.needsUpdate=true}};im.src='stickers/'+id+'.webp'}
function ik(a,b,l1,l2,bend,o=ve){vd.subVectors(b,a);let d=vd.length()||.001;const x=clamp((d*d+l1*l1-l2*l2)/(2*d),0,min(d,l1*.9995));vd.multiplyScalar(1/d);const h=sqrt(max(1e-5,l1*l1-x*x));bend.addScaledVector(vd,-bend.dot(vd)).normalize();pol.copy(bend);return o.copy(a).addScaledVector(vd,x).addScaledVector(bend,h)}
let RIG,wt={stand:0,knee:0,hand:0,duo:0,self:0,mill:0,high:0,side:0,sup:0,drag:0},footD=0,hipS=V(0,0,0);const mR=new T.Matrix4(),eu=new T.Euler(),be=V(0,0,0);
/* back : -1 (avant) à 1 (arrière) ; th : angle de la moto ; sr : angle du guidon ; ln : regard et déhanché dans les virages */
const tw_=new T.Matrix4();
function pose(back,th,t,sr=0,ln=0){const wt=doux(),k=RIG,s=wt.stand,kn=wt.knee*(1-s),du=wt.duo,c=back*.5+.5,sy=k.seat.y,pk=k.k,HT=CO.T,IH=1/HT,cw=CO.W;ln*=CO.ln;rider.scale.setScalar(HT);
 let hx=lerp(k.hip.x-.19*max(0,back)*pk+.07*max(0,-back),k.seat.x-.04-.10*c+.76*sin(th*.55),s),hy=lerp(k.hip.y+.045-.03*back,sy+.12+lerp(.78,.72,c)*HT*cos(th*.55),s)-.12*wt.drag,hz=-.16*wt.drag+ln*.05;const hi=wt.high,am=wt.side,su=wt.sup,lib=1-min(1,hi+am+su);
 if(hi){hx=lerp(hx,k.grip.x-.36,hi);hy=lerp(hy,max(sy+.15,k.grip.y-.20),hi)}if(am){hx=lerp(hx,k.seat.x+.02,am);hy=lerp(hy,sy+.13,am);hz-=.06*am}if(su){hx=lerp(hx,k.seat.x-.30,su);hy=lerp(hy,sy+.20,su)}
 
 if(kn){hx=lerp(hx,k.seat.x+.02-.05*back,kn);hy=lerp(hy,min(sy+.36,k.peg.y+.79),kn);hz+=.085*kn}
 hx+=CO.x-.05*CO.deb;hy+=CO.y+.15*CO.deb+(HT-1)*.12;
 rider.position.set(hx,hy,hz);
 let a=-lerp(.80,.14,c)-th*.26-(1-pk)*.5;a=lerp(a,-.62-th*.2,s);a=lerp(a,-.45-th*.35,kn);a=lerp(a,-.02-th*.3,hi);a=lerp(a,-.35-th*.3,am);a=lerp(a,-1.32,su);a=lerp(a,-.1,max(wt.hand,wt.self)*.35*(1-s)*(1-kn)*lib);if(k.route)a-=.10*(1-s)*(1-kn)+.42*clamp((S.v-28)/35,0,1)*clamp(1-S.th*3,0,1)*(mode=='play'?1:0)*(1-s)*(1-kn)*(1-du);a+=CO.a-.26*CO.deb;const br=sin(t*2.1)*.008*(S.v<1?1.8:1),a0=a,X0=rider.position.x,Y0=rider.position.y;
 // le buste s'incline, puis le bassin avance, jusqu'à ce que les mains tiennent le guidon : l'épaule ne quitte jamais le corps
 const gx=k.grip.x-.075+k.grip.z*sin(abs(sr)),gy=k.grip.y+.02,zz=(k.grip.z-.185)**2,al=-1.05-.42*max(s,su);for(let i=0;i<60;i++){const sx=rider.position.x+HT*(.03*cos(a)-.455*sin(a)),sy=rider.position.y+HT*(.03*sin(a)+.455*cos(a));if((gx-sx)**2+(gy-sy)**2+zz<.297*HT*HT)break;if(a>al)a-=.03;else{rider.position.x+=.012;if(s)rider.position.y-=.004*s}}
 // sans les mains : le buste se redresse à la verticale et cherche l'équilibre
 if(du){const w=clamp(-th*.93-.05+(ST.bal-S.th)*-.5+sin(t*1.7)*.05,-1.35,.1);a=lerp(a,w,du);rider.position.x=lerp(rider.position.x,X0,du);rider.position.y=lerp(rider.position.y,Y0,du)}
 torso.rotation.set(-.55*wt.drag+ln*.16-.10*kn+.10*am+(du?sin(t*1.3)*.05*du:0),-PIL.yaw*.20,a+br);torso.updateMatrix();headG.rotation.set(-ln*.12,clamp(-ln*.45-PIL.yaw*.72,-1.3,1.3),clamp(-a-th*.80-.04,-.75,.80));
 {const N=MODELS.pilote.nuque,K=MODELS.pilote.crane;headG.position.set(K[0],K[1],0).applyEuler(headG.rotation);headG.position.x+=N[0];headG.position.y+=N[1]}
 BONES.torse.matrix.copy(torso.matrix).scale(be.set(1+(cw-1)*1.1,1,1+(cw-1)*.75));BONES.bassin.matrix.makeRotationFromEuler(eu.set(-.25*wt.drag+ln*.06-.12*kn,.75*am,a*lerp(.42,.95,su))).scale(be.set(1+(cw-1)*1.1,1,1+(cw-1)*.8));
 for(const q of[-1,1]){const n=q<0?'G':'D';va.set(.03,.455,q*.185).applyMatrix4(torso.matrix);
  vb.copy(k.grip);vb.z*=q;const pv=k.piv||1.055;vb.x+=vb.z*sin(sr);vb.z=vb.z*cos(sr);vb.sub(rider.position).multiplyScalar(IH);let off=0,rz=0,rx=0;
  if(q<0){off=max(wt.hand,wt.drag,wt.self,wt.mill);if(wt.self){goal.set(.44,.62+sin(t*1.9)*.03,-.40);goal.x+=.25*sin(-a);vb.lerp(goal,wt.self)}if(wt.mill){const u=t*6.5;goal.set(.05+cos(u)*.50,.47-sin(u)*.50,-.36);vb.lerp(goal,wt.mill)}goal.set(-.12+sin(t*5)*.06,.98,-.42);vb.lerp(goal,wt.hand);const wx=-.62,wy=-k.R+.05,ct=cos(-th),st=sin(-th);goal.set(wx*ct-wy*st,wx*st+wy*ct,-.52).sub(rider.position).multiplyScalar(IH);vb.lerp(goal,wt.drag);rz=lerp(0,-1.1,off);if(wt.self)rz=lerp(rz,.9,wt.self)}
  if(q<0&&!du){const w=max(PIL.sal,PIL.poi);if(w>.004){if(PIL.sal>=PIL.poi)goal.set(.10,-.30+.03*sin(t*9),-.38);else goal.set(.10,.40+.05*sin(t*11),-.20);goal.add(va);vb.lerp(goal,w);vb.z-=sin(PI*w)*.06;off=max(off,w);rz=lerp(rz,PIL.sal>=PIL.poi?-1.2:1.2,w)}}
  if(du){ // bras écartés, à l'horizontale du monde, qui corrigent l'équilibre
   const w=sin(t*2.3+q)*.07+S.w*.25,x_=.05-w*.4,y_=.02+q*S.ph*.3+w;goal.set(x_*cos(th)+y_*sin(th),-x_*sin(th)+y_*cos(th),q*.50).add(va);vb.lerp(goal,du);off=max(off,du);rz=lerp(rz,-th*.9,du);rx=-q*.25*du}
  mR.makeRotationFromEuler(eu.set(rx,sr*(1-du),rz+(1-off)*(-a-.52)*.25));if(q>0){tw_.makeRotationFromEuler(eu.set(0,0,(k.quad?.05:-.12+.95*S.thr)*(1-du)));mR.multiply(tw_)}if(k.vif&&k.vif.lv>.01){tw_.makeRotationFromEuler(eu.set(0,0,k.vif.lv*(q<0?PV.eG*(1-off):PV.eD+.12)*(1-du)));mR.multiply(tw_)}goal.set(-.078,.022,q*.004).applyMatrix4(mR).add(vb);
  const L=va.distanceTo(goal);if(L>.572){ // bras trop court : la main reste sur la poignée, l'épaule avance
   be.subVectors(goal,va).multiplyScalar((L-.572)/L);if(off>.5){goal.sub(be);vb.sub(be)}else va.add(be)}
  const e=ik(va,goal,.30,.275,be.set(-.22,-.62-.25*th,q*.85)).clone();boneM(BONES['bras'+n].matrix,va,e,pol).scale(be.set(1,cw,cw));boneM(BONES['avant'+n].matrix,e,goal,pol).scale(be.set(1,1+(cw-1)*.7,1+(cw-1)*.7));BONES['main'+n].matrix.copy(mR).setPosition(vb);if(q<0){if(wt.self>.05||telM){tw_.makeRotationFromEuler(eu.set(0,-PI/2-.5,-.2)).setPosition(vb.x+.05,vb.y+.09,vb.z+.02);telephone(wt.self,tw_)}}}
 for(const q of[-1,1]){const n=q<0?'G':'D';va.set(0,-.02,q*.09);vb.copy(k.peg);vb.z*=q;goal.set(k.seat.x+(q<0?.13:-.03),sy+.115,q*.085);vb.lerp(goal,s);vb.y+=sin(PI*s)*.10;vb.z+=q*sin(PI*s)*.08;let fr=0;be.set(1,.45,q*.30);
  // genou gauche posé sur la selle, tibia vers l'arrière ; le pied droit reste sur le frein
  if(q<0&&kn){goal.set(rider.position.x-.17,sy+.13,-.10);vb.lerp(goal,kn);vb.y+=sin(PI*kn)*.05;vb.z-=sin(PI*kn)*.12;fr=-1.75*kn;be.lerp(goal.set(1,-.55,-.10),kn)}if(q>0&&kn){vb.x+=.02*kn;fr+=-.10*kn}
  vb.sub(rider.position).multiplyScalar(IH);
  if(hi){goal.set(k.grip.x+.20,k.grip.y+.03,q*.17).sub(rider.position).multiplyScalar(IH);vb.lerp(goal,hi);vb.y+=sin(PI*hi)*.16;fr=lerp(fr,.75,hi);be.lerp(goal.set(.3,1,q*.25),hi)}
  if(am){goal.set(k.peg.x+(q<0?.02:.20),k.peg.y+(q<0?.02:.13),q<0?-.30:-.33).sub(rider.position).multiplyScalar(IH);vb.lerp(goal,am);if(q>0)vb.y+=sin(PI*am)*.45;be.lerp(goal.set(1,.7,-.55),am)}
  if(su){{const u=max(0,th-.42)*.95;goal.set(-.80*cos(u),-.02+.80*sin(u)+.03*sin(t*2+q),q*.13)}vb.lerp(goal,su);vb.y+=sin(PI*su)*.12;vb.z+=q*sin(PI*su)*.18;fr=lerp(fr,-1.35,su);be.lerp(goal.set(.1,-1,q*.2),su)}
  if(q<0&&footD>.01){goal.set(.36,-k.R+.105,-.40).sub(rider.position).multiplyScalar(IH);vb.lerp(goal,footD);fr=-.12*footD}
  {const w=q<0?PIL.pG:PIL.pD;if(w>.004){goal.set(.62,-k.R+.24,q*.40).sub(rider.position).multiplyScalar(IH);vb.lerp(goal,w);fr=lerp(fr,.35,w)}}
  const L=va.distanceTo(vb);if(L>.846)vb.sub(va).multiplyScalar(.846/L).add(va);
  const pole=be.clone(),e=ik(va,vb,.43,.42,pole).clone();boneM(BONES['cuisse'+n].matrix,va,e,pol).scale(be.set(1,cw,cw));boneM(BONES['tibia'+n].matrix,e,vb,pol).scale(be.set(1,1+(cw-1)*.6,1+(cw-1)*.6));BONES['pied'+n].matrix.makeRotationFromEuler(eu.set(0,0,fr)).setPosition(vb)}
 for(const n in BONES)BONES[n].matrixWorldNeedsUpdate=true}
/* visière : tourne autour de l'axe des platines, qui suivent */
function visorStep(dt){const g=save.vis?1:0;visA+=(g-visA)*min(1,7*dt);if(abs(g-visA)<.002)visA=g;const e=visA*visA*(3-2*visA);visG.rotation.z=e*1.08;}

/* ---------- tenues d'équipe : doudoune et bas assortis à la marque ---------- */
const EQUIPE={peugeot:{a:'#c8161a',b:'#15171b',c:'#ffffff',l:'#ffffff',p:'#15171b',t:'PEUGEOT',s:'103 SP'},ducati:{a:'#d10f18',b:'#15171b',c:'#ffffff',l:'#ffffff',p:'#15171b',t:'DUCATI',s:'CORSE'},beta:{a:'#d8200f',b:'#1b49b8',c:'#ffffff',l:'#1b49b8',p:'#15171b',t:'BETA',s:'RACING'},yamaha:{a:'#0a2fb0',b:'#0b0d12',c:'#ffffff',l:'#38a0f0',p:'#0a2a9c',t:'YAMAHA',s:'RACING'},honda:{a:'#cc101c',b:'#f4f4f2',c:'#ffffff',l:'#17316f',p:'#17191d',t:'HONDA',s:'HRC'},kawasaki:{a:'#121417',b:'#43c800',c:'#ffffff',l:'#43c800',p:'#121417',t:'KAWASAKI',s:'RACING TEAM'},suzuki:{a:'#123a9a',b:'#ffd800',c:'#ffffff',l:'#ffd800',p:'#123a9a',t:'SUZUKI',s:'RACING'},stark:{a:'#17191c',b:'#d8201c',c:'#ffffff',l:'#ffffff',p:'#17191c',t:'STARK',s:'VARG'},surron:{a:'#e9edf0',b:'#15171a',c:'#d8262c',l:'#d8262c',p:'#15171a',t:'SUR-RON',s:'ELECTRIC'},bmw:{a:'#f1f2f4',b:'#17191d',c:'#15171a',l:'#1c3fd0',p:'#17191d',t:'BMW',s:'MOTORRAD'},ktm:{a:'#ff6410',b:'#17294a',c:'#ffffff',l:'#ff6410',p:'#15181b',t:'KTM',s:'READY TO RACE'},mbk:{a:'#15181b',b:'#f1f3f4',c:'#ffffff',l:'#2f6fd0',p:'#15181b',t:'MBK',s:'STUNT TEAM'},piaggio:{a:'#1f7ab8',b:'#0f1c26',c:'#ffffff',l:'#8fd0f0',p:'#14181c',t:'PIAGGIO',s:'ZIP'}};
const EQ=()=>{const e=save.wear.eq;return EQUIPE[e]?e:BK().brand};
function tenueEquipe(id){const q=EQUIPE[id],F=`"Arial Black",Arial,sans-serif`,ink=c=>lum(c)>.35?'#101316':'#fff',W1=640,yT=z=>1024-(z+.13)/.70*1024;
 const T_=(x,s,X,Y,h,c,wmax,it=1)=>{x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.font=`${it?'italic ':''}900 ${h}px ${F}`;const m=x.measureText(s).width,k=min(1,wmax/m);x.save();x.translate(X,Y);x.scale(k,1);x.fillText(s,0,0);x.restore()};
 RM.doudoune.map=tex(1024,1024,x=>{x.fillStyle=q.a;x.fillRect(0,0,1024,1024);x.save();x.beginPath();x.rect(0,0,717,1024);x.clip();
  for(const o of[-W1,0,W1]){const B=.25*W1+o,A=.75*W1+o;
   // empiècement d'épaules, liseré, flancs, ourlet
   x.fillStyle=q.b;x.fillRect(o,0,W1,yT(.375));x.fillStyle=q.l;x.fillRect(o,yT(.375),W1,9);
   x.fillStyle=q.b=='#f4f4f2'?q.l:q.b;for(const s of[0,.5]){x.beginPath();x.moveTo(s*W1+o-30,yT(.36));x.lineTo(s*W1+o+30,yT(.36));x.lineTo(s*W1+o+54,yT(-.13));x.lineTo(s*W1+o-54,yT(-.13));x.fill()}
   x.fillStyle='#0b0d12';x.fillRect(o,yT(-.095),W1,60);
   // dos
   T_(x,q.t,B,yT(.262),84,q.c,212);T_(x,q.s,B,yT(.195),34,q.l=='#17316f'?q.c:q.l,180);T_(x,save.num||'7',B,yT(.085),104,q.c,150);if(save.pseudo)T_(x,save.pseudo.toUpperCase(),B,yT(.425),34,ink(q.b),170,0);
   // devant : fermeture, logo poitrine
   x.fillStyle='#0b0d12';x.fillRect(A-7,0,14,1024);x.fillStyle='#8d9298';for(let y=0;y<1024;y+=7)x.fillRect(A-2,y,4,3);T_(x,q.t,A+68,yT(.310),34,q.c,96);T_(x,q.s,A-68,yT(.310),24,q.c,84)}
  x.restore();
  for(const y0 of[1024,492]){const Y=t=>y0-t*492;x.save();x.beginPath();x.rect(727,y0-492,297,492);x.clip();x.fillStyle=q.a;x.fillRect(727,y0-492,297,492);x.fillStyle=q.b;x.fillRect(727,Y(.13),297,Y(0)-Y(.13));x.fillStyle=q.l;x.fillRect(727,Y(.145),297,8);x.fillStyle='#0b0d12';x.fillRect(727,Y(1),297,26);
   for(const o of[-256,0,256]){const X=737+(y0==492?168:140)+o;x.save();x.translate(X,Y(.29));x.rotate(y0==492?-PI/2:PI/2);if(y0==492)x.scale(1,-1);T_(x,q.t,0,0,52,q.c,200);x.restore()}x.restore()}
  // coutures : creux ombré et fil
  const cou=(X,W,y)=>{const g=x.createLinearGradient(0,y-17,0,y+17);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X,y-17,W,34);x.strokeStyle='rgba(255,255,255,.20)';x.lineWidth=1.6;x.setLineDash([6,4]);x.beginPath();x.moveTo(X,y);x.lineTo(X+W,y);x.stroke();x.setLineDash([])};
  for(let n=1;n<10;n++)cou(0,717,1024-coutT(n)*1024);for(const y0 of[1024,492])for(let n=1;n<9;n++)cou(727,297,y0-coutM(n)*492)});
 RM.pantalon.map=tex(1024,1024,x=>{x.fillStyle=q.p;x.fillRect(0,0,1024,1024);const Y=t=>1024-t*1024;for(const L of[0,512])for(const o of[-457,0,457]){x.save();x.beginPath();x.rect(L,0,512,1024);x.clip();const X=s=>L+o+s*457,P=(c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.fill()};
   P('#0b0d12',[.66,.47],[.84,.47],[.87,.62],[.82,.78],[.68,.78],[.63,.62]);P('#0b0d12',[-.10,.86],[.10,.86],[.10,.44],[-.10,.44]);P('#0b0d12',[.90,.86],[1.10,.86],[1.10,.44],[.90,.44]);
   P(q.l,[.395,.02],[.42,.02],[.42,.98],[.395,.98]);P(q.l,[.58,.02],[.605,.02],[.605,.98],[.58,.98]);
   x.save();x.translate(X(.5),Y(.36));x.rotate(PI/2*(L?-1:1));if(L)x.scale(1,-1);T_(x,q.t,0,0,72,q.c,330);x.restore();x.restore()}})}
/* gants : coupe et marquages du gant officiel Honda d'Alpinestars, déclinés aux couleurs de chaque marque */
const GANTS={ducati:{a:'#d10f18',n:'#0a0b0d',k:'#15171b',c:'#ffffff',t:'DUCATI',s:'CORSE',l:'#ffffff'},beta:{a:'#15171b',n:'#0a0b0d',k:'#e4230f',c:'#ffffff',t:'BETA',s:'RACING',l:'#ffffff'},yamaha:{a:'#0f45c8',n:'#0c0e13',k:'#0b0d12',c:'#ffffff',t:'YAMAHA',s:'RACING',l:'#ffffff'},honda:{a:'#15171b',n:'#0a0b0d',k:'#e8372c',c:'#e8372c',t:'HONDA',s:'ASTARS',l:'#ffffff'},kawasaki:{a:'#15171b',n:'#0a0b0d',k:'#43c800',c:'#43c800',t:'KAWASAKI',s:'RACING',l:'#ffffff'},suzuki:{a:'#133c9e',n:'#0c0e13',k:'#ffd800',c:'#ffd800',t:'SUZUKI',s:'RACING',l:'#ffffff'},stark:{a:'#15171b',n:'#0a0b0d',k:'#d8201c',c:'#ffffff',t:'STARK',s:'VARG',l:'#ffffff'},surron:{a:'#15171b',n:'#0a0b0d',k:'#d8262c',c:'#ffffff',t:'SUR-RON',s:'ELECTRIC',l:'#ffffff'},bmw:{a:'#15171b',n:'#0a0b0d',k:'#2f86e0',c:'#ffffff',t:'BMW',s:'MOTORRAD',l:'#ffffff'},ktm:{a:'#ff6410',n:'#14233f',k:'#ffffff',c:'#ffffff',t:'KTM',s:'RACING',l:'#ffffff'},mbk:{a:'#15171b',n:'#0a0b0d',k:'#2f6fd0',c:'#ffffff',t:'MBK',s:'STUNT',l:'#ffffff'},peugeot:{a:'#15171b',n:'#0a0b0d',k:'#c8161a',c:'#ffffff',t:'PEUGEOT',s:'103 SP',l:'#ffffff'},piaggio:{a:'#15171b',n:'#0a0b0d',k:'#1f7ab8',c:'#ffffff',t:'PIAGGIO',s:'ZIP',l:'#ffffff'}};let gk='';
const gantTex=q=>tex(1024,1024,x=>{const Y=t=>1024*(1-(.08+(t+.045)/.215*.92)),X=(L,y)=>L+(.5-y/.125)*512;x.fillStyle=q.a;x.fillRect(0,0,1024,1024);
 for(const L of[0,512]){x.save();x.beginPath();x.rect(L,0,512,1024);x.clip();const sd=L?-1:1;
  // tissu côtelé
  for(let y=0;y<950;y+=5){x.fillStyle=y%10?'rgba(0,0,0,.16)':'rgba(255,255,255,.045)';x.fillRect(L,y,512,2)}
  // entre-doigts et pouce en noir
  x.fillStyle=q.n;for(let i=0;i<5;i++){const y=(-.034+(i-.5)*.0225)*sd,a=X(L,y+.0023),w=X(L,y-.0023)-a;x.beginPath();x.moveTo(a,0);x.lineTo(a+w,0);x.lineTo(a+w,Y(.082));x.lineTo(a+w/2,Y(.070));x.lineTo(a,Y(.082));x.fill()}
  const xa=X(L,-.043*sd),e=L?L+512:L;x.fillRect(min(xa,X(L,-.0625*sd)),Y(.115),abs(xa-X(L,-.0625*sd)),Y(-.01)-Y(.115));
  // poignet et surpiqûres
  x.fillStyle=q.n;x.fillRect(L,Y(-.012),512,1024);x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=2;x.setLineDash([7,5]);for(const t of[-.010,.074]){x.beginPath();x.moveTo(X(L,.045),Y(t));x.quadraticCurveTo(X(L,0),Y(t+.006),X(L,-.045),Y(t));x.stroke()}x.setLineDash([]);
  const T_=(s,t,h,c,wm,it)=>{x.textAlign='center';x.textBaseline='middle';x.font=`${it?'italic ':''}900 ${h}px "Arial Black",Arial,sans-serif`;const m=x.measureText(s).width,k=min(1.25,wm/m);x.save();x.translate(X(L,.003*sd),Y(t));x.scale(k,1);x.fillStyle=c;x.fillText(s,0,0);x.restore()};
  if(q.t){x.fillStyle=q.n;x.beginPath();x.moveTo(X(L,.040),Y(.068));x.lineTo(X(L,-.036),Y(.071));x.lineTo(X(L,-.036),Y(.053));x.lineTo(X(L,.040),Y(.050));x.fill();T_(q.s,.0605,58,q.l,230,1);T_(q.t,.0385,84,q.c,300);x.fillStyle=q.c;x.fillRect(X(L,.036),Y(.022),X(L,-.036)-X(L,.036),8)}
  x.restore()}
 x.fillStyle='#101215';x.fillRect(0,962,1024,62)});
/* ---------- textures de la tenue et du casque ---------- */
const DARK=c=>['blanc','jaune','orange'].includes(c)?'#14171b':'#ffffff',VTINT={fume:['#14181c',.74,.35],clair:['#dfe9ee',.16,.05],irid:['#1d56ff',.80,.95],or:['#e0861c',.80,.95],rougei:['#e01f3a',.80,.95],miroir:['#cfd6dc',.90,1]};const SPT=['r1','h2','panigale','s1000rr'],tenu=()=>{const t=save.wear.tenue,b=BK();return t!='auto'?t:SPT.includes(b.id)?'piste':b.quad?'quad':b.route||b.elec?'doudoune':'cross'},dou_=()=>tenu()=='doudoune';let dk='';
function dress(){const w=save.wear,c1=COL[w.suit],c2=DARK(w.suit),pn=COL[w.pant]||COL.noir,h1=COL[w.helm],h2=colorsOf(BK()).a,rail=w.style=='rail',key=[w.suit,w.kit,w.pant,w.helm,w.deco,w.fin,h2,save.num,save.pseudo,tenu(),EQ()].join(),set=(n,c)=>{for(const m of[RM[n],RM[n]?.skinned,RM[n+'_s']])m&&m.color.copy(C(c))};
 for(const k in HP)for(const o of HP[k])o.visible=k=='visage'||(k=='casque'?!rail:k=='arai_com'?rail&&w.com!='non':k=='arai_stk'?rail&&w.stk!='non':rail);colle(w.stk);
 const dou=dou_();tenueSuite();for(const o of SKM.doudoune||[])o.visible=dou;for(const o of SKM.maillot||[])o.visible=!dou;
 const t=VTINT[w.ecr]||VTINT.fume,e=RM.ecran_arai;e.color.copy(C(t[0]));e.opacity=t[1];e.metalness=t[2];e.roughness=t[2]>.5?.08:.03;e.color.multiplyScalar(1);
 RM.lent=RM.ecran;RM.ecran.color.copy(C(VTINT[w.ecr]?t[0]:'#0a0d12'));RM.ecran.metalness=t[2];set('accent',h2);set('sangle',COL[w.gog]);{const m=w.gnt!='uni';set('gant','#ffffff');set('gant2',m?GANTS[EQ()].k:lum(COL[w.glv])>.4?'#15181b':h2);const k=m?EQ():w.glv;if(k!=gk){gk=k;RM.gant.map?.dispose();RM.gant.map=gantTex(m?GANTS[k]:{a:COL[k],n:'#121417',k:h2,c:lum(COL[k])>.4?'#15181b':'#ffffff',t:'',s:''});RM.gant.needsUpdate=true}}
 const mt=w.fin=='mat';for(const n of['coque','casque']){RM[n].roughness=mt?.52:.16;RM[n].envMapIntensity=mt?.5:.85}
 if(key==dk)return;dk=key;for(const n of['maillot','doudoune','pantalon','coque'])RM[n].map?.dispose();
 const W1=640,cl=x=>{x.setTransform(1,0,0,1,0,0)};
 RM.maillot.map=tex(1024,1024,(x)=>{x.fillStyle=c1;x.fillRect(0,0,1024,1024);const yT=z=>1024-(z+.13)/.70*1024;
  x.save();x.beginPath();x.rect(0,0,717,1024);x.clip();
  for(const o of[-W1,0,W1]){x.setTransform(1,0,0,1,o,0);
   if(w.kit!='uni'){x.fillStyle='#0000002e';for(const s of[0,.5])x.fillRect(s*W1-46,yT(.30),92,yT(-.13)-yT(.30))}
   if(w.kit=='bandes')for(const s of[.25,.75]){const X=s*W1;x.fillStyle=c2;x.beginPath();x.moveTo(X-150,yT(.10));x.lineTo(X+150,yT(.23));x.lineTo(X+150,yT(.20));x.lineTo(X-150,yT(.055));x.fill();x.globalAlpha=.55;x.beginPath();x.moveTo(X-150,yT(.045));x.lineTo(X+150,yT(.185));x.lineTo(X+150,yT(.17));x.lineTo(X-150,yT(.02));x.fill();x.globalAlpha=1;x.fillStyle='#0b0d10';x.beginPath();x.moveTo(X-150,yT(.015));x.lineTo(X+150,yT(.155));x.lineTo(X+150,yT(-.13));x.lineTo(X-150,yT(-.13));x.fill()}
   if(w.kit=='eclair')for(const s of[.25,.75]){const X=s*W1;x.fillStyle=c2;x.beginPath();[[-150,.16],[-50,.22],[-62,.13],[40,.2],[24,.1],[150,.18],[150,.10],[10,.02],[26,.11],[-78,.04],[-62,.14],[-150,.08]].forEach(([a,b],i)=>i?x.lineTo(X+a,yT(b)):x.moveTo(X+a,yT(b)));x.fill()}
   if(w.kit=='damier')for(let i=0;i<20;i++)for(let j=0;j<4;j++)if((i+j)%2){x.fillStyle=c2;x.fillRect(i*32,yT(.16)+j*32,32,32)}
   x.fillStyle=c2;x.globalAlpha=.9;x.fillRect(0,yT(.475),W1,7);x.globalAlpha=1;x.textAlign='center';x.textBaseline='middle';
   x.font=`800 128px ${FN}`;x.lineWidth=10;x.strokeStyle=c2=='#ffffff'?'#0b0d10':'#fff';x.lineJoin='round';x.strokeText(save.num||'7',.25*W1,yT(.285));x.fillText(save.num||'7',.25*W1,yT(.285));x.font=`800 44px ${FN}`;x.fillText((save.pseudo||'').toUpperCase(),.25*W1,yT(.385));
   x.font=`italic 800 58px ${FN}`;x.fillText('EN Y',.75*W1,yT(.335));x.font=`800 30px ${FN}`;x.fillText(save.num||'7',.75*W1+88,yT(.41))}
  x.restore();cl(x);
  for(const y0 of[1024,492]){const Y=t=>y0-t*492;x.save();x.beginPath();x.rect(727,y0-492,297,492);x.clip();for(const o of[-256,0,256]){const X=737+128+o;if(w.kit!='uni'){x.fillStyle='#0b0d10';x.beginPath();x.moveTo(X-128,Y(.62));x.lineTo(X,Y(.52));x.lineTo(X+128,Y(.62));x.lineTo(X+128,Y(1));x.lineTo(X-128,Y(1));x.fill();x.fillStyle=c2;x.beginPath();x.moveTo(X-128,Y(.59));x.lineTo(X,Y(.49));x.lineTo(X+128,Y(.59));x.lineTo(X+128,Y(.56));x.lineTo(X,Y(.46));x.lineTo(X-128,Y(.56));x.fill()}
    x.save();x.translate(X,Y(.78));x.rotate(y0==492?-PI/2:PI/2);if(y0==492)x.scale(1,-1);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font=`italic 800 40px ${FN}`;x.fillText('EN Y',0,0);x.restore()}x.restore()}});
 const p2=lum(pn)>.4?'#14171b':'#ffffff';
 RM.pantalon.map=tex(1024,1024,(x)=>{x.fillStyle=pn;x.fillRect(0,0,1024,1024);const Y=t=>1024-t*1024;for(const L of[0,512])for(const o of[-457,0,457]){x.save();x.beginPath();x.rect(L,0,512,1024);x.clip();const X=s=>L+o+s*457;
   // cuir à l'intérieur et au genou, bande de côté
   x.fillStyle='#0a0b0d';x.fillRect(X(-.13),Y(.86),X(.13)-X(-.13),Y(.40)-Y(.86));x.fillRect(X(.87),Y(.86),X(1.13)-X(.87),Y(.40)-Y(.86));x.beginPath();x.moveTo(X(.66),Y(.47));x.lineTo(X(.84),Y(.47));x.lineTo(X(.87),Y(.62));x.lineTo(X(.82),Y(.80));x.lineTo(X(.68),Y(.80));x.lineTo(X(.63),Y(.62));x.fill();
   x.strokeStyle='#ffffff18';x.lineWidth=3;for(let i=0;i<9;i++){x.beginPath();x.moveTo(X(.67),Y(.49+i*.012));x.lineTo(X(.83),Y(.49+i*.012));x.stroke()}
   if(w.kit!='uni'){x.fillStyle=c1;x.beginPath();x.moveTo(X(.40),Y(.10));x.lineTo(X(.60),Y(.16));x.lineTo(X(.585),Y(.52));x.lineTo(X(.50),Y(.62));x.lineTo(X(.42),Y(.50));x.fill();x.fillStyle=p2;x.beginPath();x.moveTo(X(.615),Y(.17));x.lineTo(X(.635),Y(.18));x.lineTo(X(.61),Y(.53));x.lineTo(X(.51),Y(.655));x.lineTo(X(.505),Y(.63));x.lineTo(X(.597),Y(.52));x.fill()}
   x.save();x.translate(X(.5),Y(.335));x.rotate(PI/2*(L?-1:1));if(L)x.scale(1,-1);x.textAlign='center';x.textBaseline='middle';x.fillStyle=w.kit!='uni'?c2:p2;x.font=`italic 800 62px ${FN}`;x.fillText('EN Y',0,0);x.restore();x.restore()}});
 const hm=tex(1024,512,(x,W,H)=>{x.fillStyle=h1;x.fillRect(0,0,W,H);x.fillStyle=h2;const Q=914; // tour complet
  if(w.deco=='course')for(const o of[0,Q]){x.fillRect(o-34,0,68,H);x.fillRect(o+Q/2-34,0,68,H);x.fillStyle=lum(h1)>.4?'#101316':'#fff';x.fillRect(o-46,0,6,H);x.fillRect(o+40,0,6,H);x.fillRect(o+Q/2-46,0,6,H);x.fillRect(o+Q/2+40,0,6,H);x.fillStyle=h2}
  if(w.deco=='flamme')for(let i=0;i<16;i++){const u=i*Q/14;x.beginPath();x.moveTo(u,H);x.quadraticCurveTo(u-14,300,u+44,130+(i%3)*50);x.quadraticCurveTo(u+38,320,u+78,H);x.fill()}
  if(w.deco=='etoile')for(let n=0;n<24;n++){const X=n*Q/20,Y=n%2?150:290;x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?13:32;x.lineTo(X+sin(a)*r,Y-cos(a)*r)}x.fill()}});
 if(dou)tenueEquipe(EQ());else if(tenu()=='piste')pisteEquipe(EQ());else if(w.kit=='equipe')crossEquipe(EQ());
 RM.coque.map=RM.casque.map=hm;for(const n of['maillot','doudoune','pantalon','coque','casque']){RM[n].color.set(0xffffff);RM[n].needsUpdate=true}}

function visorToggle(){save.vis=save.vis?0:1;persist();noise(save.vis?1800:1200,.05,.3)}

/* les 450 arrivent après l'accueil, pour que le jeu s'ouvre aussi vite qu'avant */
/* une moto pèse 1 à 2 Mo : on ne charge que celle qu'on conduit ou qu'on regarde */
const DEM={};function charge(id){const b=by(BIKES,id),L=[...document.getElementById('plus').content.querySelectorAll('script')];for(const n of[id,b.cc==250&&'moteur250']){if(!n||DEM[n])continue;const o=L.find(o=>o.getAttribute('src').startsWith('mod_'+n+'.js'));if(!o)continue;DEM[n]=1;const s=document.createElement('script');s.src=o.getAttribute('src');s.onerror=()=>{delete DEM[n]};s.onload=()=>{DEM[n]=2;if(n!='moteur250')REAL[n]=n;if(save.bike==n||n=='moteur250'&&BK().cc==250){bikeKey='';if(mode!='play')setBike()}attente();avance_()};document.head.append(s)}attente()}
const attente=()=>{const a=!REAL[save.bike]&&DEM[save.bike]==1;$('chg').hidden=!a;if(a)$('chgN').textContent=bloquee()?'moto mystère':BK().name};
/* à l'accueil, on prépare à l'avance les motos possédées et les voisines dans la liste, une par une */
function avance_(){clearTimeout(avance_.t);if(navigator.connection&&navigator.connection.saveData)return;avance_.t=setTimeout(()=>{if(mode!='home')return avance_();if(Object.values(DEM).includes(1))return;const i=BIKES.findIndex(b=>b.id==save.bike),n=BIKES.length,q=[1,-1,2,-2].map(d=>BIKES[(i+d+n)%n].id).concat(save.owned).find(id=>!REAL[id]&&!DEM[id]&&by(BIKES,id));if(q)charge(q)},900)}
