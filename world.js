'use strict';
/* Lieux, heure, météo et décor généré tronçon par tronçon. */
let MAP=MP(),TM=save.time;
const cx=s=>MAP.cur[0]*sin(s/MAP.cur[1])+MAP.cur[2]*sin(s/MAP.cur[3]+1);
const head=s=>atan(MAP.cur[0]/MAP.cur[1]*cos(s/MAP.cur[1])+MAP.cur[2]/MAP.cur[3]*cos(s/MAP.cur[3]+1));
const curv=s=>-MAP.cur[0]/MAP.cur[1]**2*sin(s/MAP.cur[1])-MAP.cur[2]/MAP.cur[3]**2*sin(s/MAP.cur[3]+1);
const bmp=()=>MAP.id=='cross'?.32:0,hgt=s=>MAP.hill*(sin(s/115)+.35*sin(s/47+2))+bmp()*sin(s/7.6),slope=s=>atan(MAP.hill*(cos(s/115)/115+.35*cos(s/47+2)/47)+bmp()*cos(s/7.6)/7.6);
const place=(s,l,o={})=>{const h=head(s);o.x=cx(s)+l*cos(h);o.z=-s+l*sin(h);o.y=hgt(s);o.h=h;return o};

/* ---------- ambiance : dp = direction du soleil, si = force, ex = exposition ---------- */
const PAL={jour:{top:'#1d4f9e',mid:'#5f9bd6',hor:'#c3d8e6',gr:'#6f6a5e',sun:'#fff1dc',si:3.1,sc:2.6,dp:[-.55,.72,-.42],ex:1,cl:.34,fog:'#b9cfde'},
 soir:{top:'#27477f',mid:'#7d8fb0',hor:'#f3b27a',gr:'#5f5146',sun:'#ffb877',si:3.4,sc:2.6,dp:[-.62,.3,-.72],ex:1.08,cl:.4,fog:'#d9b092'},
 nuit:{top:'#070c1c',mid:'#111b36',hor:'#2b3350',gr:'#0e1016',sun:'#a9c0ff',si:.5,sc:.16,dp:[-.5,.62,-.6],ex:1.45,cl:.3,fog:'#1b2338'}};
const hemi=new T.HemisphereLight(0xffffff,0xffffff,.05),sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:160});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=2.2;scene.add(hemi,sun,sun.target);scene.fog=new T.Fog(0xffffff,40,430);
const far=new T.Group();scene.add(far);
const seaMat=new T.MeshStandardMaterial({roughness:.13,metalness:0,envMapIntensity:1.1,...(()=>{const q=surf(256,7,(u,v)=>[fb(u,v,5,4,4)*.7+fb(v,u,11,3,2)*.3,255,255,255,1]);q.normalMap.repeat.set(110,110);return{normalMap:q.normalMap,normalScale:new T.Vector2(.55,.55)}})()});
seaMat.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='varying float vDp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvDp=-mvPosition.z;');s.fragmentShader='uniform float uT;varying float vDp;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`vec3 w1=texture2D(normalMap,vUv+vec2(uT*.010,uT*.006)).xyz*2.-1.;vec3 w2=texture2D(normalMap,vUv*.37-vec2(uT*.005,-uT*.004)).xyz*2.-1.;vec2 wv=(w1.xy+w2.xy)*normalScale.x*mix(1.,.25,smoothstep(60.,500.,vDp));normal=normalize((viewMatrix*vec4(normalize(vec3(wv.x,1.6,wv.y)),0.)).xyz);`)};
const landMat=new T.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.8}),plane=new T.Mesh(new T.PlaneGeometry(1800,1800),landMat);plane.rotation.x=-PI/2;plane.receiveShadow=false;far.add(plane);
let ring=null;
/* reliefs lointains, crête par crête, noyés dans la brume */
function skyline(){const P=PAL[TM],r=save.rain;if(ring){far.remove(ring);ring.geometry.dispose()}
 const m=new Mesher(),night=TM=='nuit',G={mer:'#50606a',mont:'#4a5d5c',auto:'#6d6a4c',cross:'#3f5a3c',ville:'#4c535e',parking:'#4c535e'}[MAP.id],mixH=t=>'#'+mixc(P.fog,night?'#0a0f1c':G,t).convertLinearToSRGB().getHexString();
 const ridge=(R,h,t,a0,a1,k,sharp)=>{const n=260;let l,c2=mixH(t*.35);for(let i=0;i<=n;i++){const u=i/n,a=lerp(a0,a1,u),f=fb(u*3,k*.37,8,6,k),f2=sharp?1-abs(f-.5)*3.2:f,edge=a1-a0<6?min(1,i/20,(n-i)/20):1,y=max(2,h*(.12+(sharp?.62*f2+.4*f:.95*f))*edge),q=[sin(a)*R,y,-cos(a)*R];if(l){const c=mixH(clamp(t+(l[1]-y)/h*2.2*.5,.02,.98));m.tri([l[0],-60,l[2]],[q[0],-60,q[2]],q,c2,c2,c);m.tri([l[0],-60,l[2]],q,l,c2,c,c)}l=q}};
 if(MAP.id=='mer'){ridge(860,150,.28,-.2,1.8,2);ridge(740,80,.5,-.1,1.8,5);for(const[x,z,k]of[[-210,-420,9],[-330,-380,12],[-150,-560,8],[-420,-200,10]]){m.at(x,-2,z,.5);m.box(0,0,0,k*1.1,1.3,2.5,'#e8e8e4');m.tri([-k*.1,2,0],[-k*.1,k*2,0],[k*.6,2,0],'#f4f4f0');m.tri([-k*.18,2,0],[-k*.18,k*1.7,0],[-k*.55,2,0],'#c23b3b')}}
 else if(MAP.id=='mont'){ridge(860,330,.3,-PI,PI,2,1);ridge(760,190,.5,-PI,PI,6,1);ridge(660,90,.72,-PI,PI,9)}
 else if(MAP.id=='auto'||MAP.id=='cross'){ridge(860,130,.3,-PI,PI,3);ridge(740,75,.5,-PI,PI,7);ridge(620,38,.75,-PI,PI,11)}
 else for(let i=0;i<120;i++){const a=i/120*2*PI,R=[760,660,560][i%3],w=22+rnd()*26,h=30+rnd()**2*(MAP.id=='ville'?210:110);m.at(sin(a)*R,-10,-cos(a)*R,-a);m.box(0,0,0,w,h,10,mixH([.3,.5,.7][i%3]));if(rnd()<.3)m.box(0,h,0,w*.5,h*.12,8,mixH([.3,.5,.7][i%3]));if(night)for(let j=0;j<12;j++)m.box((rnd()-.5)*w*.85,12+rnd()*(h-14),5.2,1.5,1.8,.2,pick(['#e8b56a','#ffdc9e','#a9b8d0']))}
 ring=new T.Mesh(m.geo(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));ring.renderOrder=-1;if(r)ring.material.color.setScalar(.6);far.add(ring)}
const pm=new T.PMREMGenerator(gl);let er=null,envW=null,envS=null;
function ambience(){const P=PAL[TM],r=save.rain,n=TM=='nuit',g=n?'#0c111c':'#767f88',k=r?.8:0,q=h=>mixc(h,g,k);uWet.value=r?1:0;
 skyU.top.value.copy(q(P.top));skyU.mid.value.copy(q(P.mid));skyU.hor.value.copy(q(P.hor));skyU.gr.value.copy(C(P.gr));skyU.sc.value.copy(C(P.sun)).multiplyScalar(P.sc*(r?.12:1));skyU.sd.value.set(...P.dp).normalize();skyU.cl.value=r?.85:P.cl;skyU.st.value=n&&!r?1:0;
 skyC.update(gl,skyS);const old=er;er=pm.fromCubemap(skyRT.texture);old?.dispose();envW=er.texture;
 const F=r?mixc(P.fog,g,.7):C(P.fog);scene.fog.color.copy(F);scene.fog.near=r?15:35;scene.fog.far=r?280:470;
 const E=n?.95:0;for(const f of['f0','f1','f2','f3'])MT[f].emissiveIntensity=TM=='soir'?.35:E;MT.shop.emissiveIntensity=TM=='soir'?.45:n?1:r?.35:0;
 plane.material=MAP.id=='mer'?seaMat:landMat;seaMat.color.copy(C(n?'#04101c':'#0d3a47'));landMat.color.copy(C({mont:'#4c5f38',auto:'#7d7446',cross:'#51652f',ville:'#5d5f62',parking:'#5a5c5f',mer:'#fff'}[MAP.id]));
 haloMat.color.setScalar(n?1.1:r?.4:0);haloMat.visible=n||r;glowMat.color.setScalar(n?3:TM=='soir'?1.6:.9);rain.visible=r;skyline();stage(true)}

/* ---------- studio du garage : sol sombre poli, grandes sources douces ---------- */
const studio=new T.Group();studio.visible=false;scene.add(studio);
{const fl=surf(256,2,(u,v)=>{const b=fb(u,v,6,5,2),t=vn(u*120,v*120,120,1);const s=58+b*30+t*6;return[b*.5+t*.2,s,s,s*1.04,.34+.3*b]});for(const k in fl)fl[k].repeat.set(6,6);
 const f=new T.Mesh(new T.CircleGeometry(14,64),new T.MeshStandardMaterial({...fl,color:0x3d4248,normalScale:new T.Vector2(.25,.25),roughness:.95,metalness:.1,envMapIntensity:.55}));f.rotation.x=-PI/2;f.receiveShadow=true;studio.add(f);
 const w=new T.Mesh(grid(64,24,(u,v)=>{const a=u*2*PI,t=v*PI/2,r=11+3*sin(t);return[cos(a)*r,v<.3?0+v*4:1.2+(v-.3)*11,sin(a)*r]}),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false}));const p=w.geometry.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),k=.012+.10*Math.exp(-((y-1.8)**2)/5);c.set([k,k*1.06,k*1.18],i*3)}w.geometry.setAttribute('color',new T.BufferAttribute(c,3));studio.add(w);
 const tb=new T.MeshBasicMaterial({color:new T.Color(5,5.2,5.6),fog:false});for(const[x,z,a]of[[-4,-6.5,.35],[0,-8.6,0],[4,-6.5,-.35],[-6.5,4,1.2],[6.5,4,-1.2]]){const m=new T.Mesh(new T.BoxGeometry(2.6,.05,.09),tb);m.position.set(x,3.5,z);m.rotation.y=a;studio.add(m)}
 const st=new T.Mesh(new T.CylinderGeometry(1.55,1.6,.05,72),new T.MeshStandardMaterial({color:0x101214,roughness:.3,metalness:.5}));st.position.y=.0;st.receiveShadow=true;studio.add(st);const rg=new T.Mesh(new T.TorusGeometry(1.58,.012,8,96),new T.MeshBasicMaterial({color:new T.Color(3,3,3),fog:false}));rg.rotation.x=PI/2;rg.position.y=.025;studio.add(rg);studio.ring=rg;
 const es=new T.Scene(),bx_=(x,y,z,w,h,d,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(i,i*1.02,i*1.06)}));m.position.set(x,y,z);es.add(m)};es.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({color:new T.Color(.05,.052,.06),side:T.BackSide})));bx_(0,7,0,9,.1,2.2,9);bx_(-7,3,3,.1,4,3,5);bx_(7,3,-2,.1,4,2,6);bx_(0,2.5,-8,8,1,.1,3);bx_(0,-3,0,16,.1,16,.07);envS=pm.fromScene(es,.03,.1,50).texture}
let onStage=null;const inStudio=()=>mode=='home'&&sheet!='lieux';
/* bascule entre le garage et le monde */
function stage(force){const s=inStudio();if(s==onStage&&!force)return;onStage=s;const P=PAL[TM],r=save.rain;studio.visible=s;far.visible=!s;for(const o of chunks.values())o.visible=!s;scene.environment=s?envS:envW;scene.background=s?C('#050607'):skyRT.texture;
 if(s){sun.color.copy(C('#fff4e6'));sun.intensity=1.7;sun.shadow.radius=4;EXPO.value=1.12;hemi.intensity=0;scene.fog.near=1e4;scene.fog.far=2e4}else{sun.color.copy(C(P.sun));sun.intensity=P.si*(r?.22:1);sun.shadow.radius=2.2;EXPO.value=P.ex*(r?1.15:1);hemi.color.copy(C(P.mid));hemi.groundColor.copy(C(P.gr));hemi.intensity=TM=='nuit'?.4:.3;scene.fog.near=r?15:35;scene.fog.far=r?280:470}rain.visible=r&&!s;snap=true}

/* pluie : des traits qui suivent la caméra */
const NR=700,rp=new Float32Array(NR*6),rq=[...Array(NR)].map(()=>[(rnd()-.5)*26,rnd()*13,(rnd()-.5)*30]),rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));
const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xb9c8d6,transparent:true,opacity:.28,fog:false}));rain.frustumCulled=false;scene.add(rain);
function rainStep(dt,v,f){if(!rain.visible)return;for(let i=0;i<NR;i++){const q=rq[i];q[1]-=17*dt;q[0]-=f.x*v*dt*.6;q[2]-=f.z*v*dt*.6;if(q[1]<-3)q[1]+=13;if(q[0]>13)q[0]-=26;if(q[0]<-13)q[0]+=26;if(q[2]>15)q[2]-=30;if(q[2]<-15)q[2]+=30;
  const j=i*6,X=cam.position.x+q[0],Y=cam.position.y+q[1],Z=cam.position.z+q[2];rp[j]=X;rp[j+1]=Y;rp[j+2]=Z;rp[j+3]=X+f.x*v*.016;rp[j+4]=Y+.42;rp[j+5]=Z+f.z*v*.016}rg.attributes.position.needsUpdate=true}

/* ---------- véhicules : carrosseries lissées, réunies en un seul maillage. uv = (rugosité, métal) ---------- */
const carMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:1,envMapIntensity:1.15});carMat.defines={USE_UV:''};
carMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=max(.04,vUv.x);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vUv.y;')};
const carG={};
/* normales à arêtes vives : on ne lisse que les facettes presque alignées */
function crease(P,lim=.72){const n=P.length/9,F=[],M=new Map(),N=new Float32Array(P.length),key=i=>Math.round(P[i]*500)+'_'+Math.round(P[i+1]*500)+'_'+Math.round(P[i+2]*500);for(let t=0;t<n;t++){const o=t*9,a=V(P[o+3]-P[o],P[o+4]-P[o+1],P[o+5]-P[o+2]),b=V(P[o+6]-P[o],P[o+7]-P[o+1],P[o+8]-P[o+2]),c=a.cross(b);F.push([c,c.clone().normalize()]);for(let k=0;k<3;k++){const q=key(o+k*3);M.has(q)?M.get(q).push(t):M.set(q,[t])}}
 for(let t=0;t<n;t++)for(let k=0;k<3;k++){const o=t*9+k*3,s=V(0,0,0);for(const u of M.get(key(o)))if(F[u][1].dot(F[t][1])>lim)s.add(F[u][0]);s.normalize();if(!s.lengthSq())s.copy(F[t][1]);if(!s.lengthSq())s.y=1;N[o]=s.x;N[o+1]=s.y;N[o+2]=s.z}return N}
function carGeo(type){if(carG[type])return carG[type];lofQ=2;const g=new T.Group(),paint=std({color:'#ffffff',roughness:.22,metalness:.18}),glass=std({color:'#0b1013',roughness:.05,metalness:.3}),blk=std({color:'#111315',roughness:.7}),rub=std({color:'#0c0d0e',roughness:.9}),chr=std({color:'#b9bec2',roughness:.25,metalness:.95}),wht=std({color:'#dfe0dc',roughness:.5}),tr=type=='truck',van=type=='van',L=tr?4.6:van?2.4:2.14;
 const wh=(x,r,z)=>{for(const s of[-1,1]){cyl(g,rub,r,.23,x,r,s*z,'z',r,20);cyl(g,chr,r*.66,.235,x,r,s*z,'z',r*.6,16);cyl(g,blk,r*.56,.238,x,r,s*z,'z',r*.56,14);for(let i=0;i<5;i++)bx(g,chr,r*1.24,.035,.02,x,r,s*(z+.118),i/5*PI);if(!tr)cyl(g,blk,r*1.17,.03,x,r+.015,s*(z+.105),'z',r*1.17,18)}};
 if(tr){loft(g,wht,[[-4.6,2.25,0,0],[-4.59,2.25,1.24,1.3,14],[1.9,2.25,1.24,1.3,14],[1.91,2.25,0,0]],24);loft(g,paint,[[2.15,1.55,0,0],[2.16,1.6,1.16,1.05,9],[3.5,1.6,1.16,1.1,9],[4.35,1.4,1.13,.95,7],[4.55,1.05,1.08,.55,6],[4.6,1,0,0]],24);loft(g,glass,[[3.6,2.05,0,0],[3.62,2.05,1.17,.36,7],[4.2,2.0,1.14,.4,7],[4.42,1.9,1.05,.34,6],[4.44,1.9,0,0]],20);bx(g,blk,8.8,.25,1.0,0,.72,0);bx(g,blk,.3,.35,2.2,4.5,.5,0);for(const x of[3.45,-2.4,-3.5])wh(x,.48,1.0);bx(g,wht,.04,2.46,2.34,-4.6,2.25,0);bx(g,blk,.05,2.3,.03,-4.61,2.25,0);for(const s of[-1,1])bx(g,blk,3.4,.5,.06,-.4,.65,s*1.1)}
 else{const k=van?1:0;
  loft(g,paint,van?[[-2.4,.95,0,0],[-2.39,.95,.82,.6,7],[-2.2,1.12,.92,.85,8],[-.5,1.14,.93,.88,8],[.7,1.1,.93,.84,7],[1.35,.86,.92,.52,6],[2.1,.72,.88,.38,5],[2.38,.62,.74,.24,4],[2.4,.62,0,0]]:[[-2.14,.66,0,0],[-2.12,.67,.66,.2,4],[-2.02,.67,.83,.3,5],[-1.45,.64,.905,.355,6],[-.6,.6,.915,.36,6],[.6,.59,.915,.345,6],[1.35,.58,.9,.32,5.5],[1.85,.55,.83,.265,4.5],[2.08,.51,.68,.19,4],[2.14,.5,0,0]],20);
  if(van){bx(g,glass,.03,.42,1.25,-2.39,1.42,0);loft(g,glass,[[.55,1.5,0,0],[.6,1.5,.88,.3,6],[1.05,1.38,.87,.28,6],[1.55,1.16,.8,.1,5],[1.6,1.15,0,0]],20);for(const s of[-1,1])bx(g,glass,1.0,.4,.02,-.1,1.55,s*.925)}
  else{loft(g,glass,[[-1.86,.93,0,0],[-1.8,.95,.66,.05,4],[-1.3,1.12,.735,.24,4.5],[-.6,1.17,.75,.29,5],[.15,1.16,.75,.28,5],[.75,1.05,.735,.17,4.5],[1.12,.9,.7,.04,4],[1.15,.9,0,0]],16);loft(g,paint,[[-1.12,1.36,0,0],[-1.05,1.375,.56,.03,4],[-.55,1.44,.635,.042,4],[-.05,1.445,.64,.04,4],[.24,1.41,.6,.025,4],[.27,1.4,0,0]],18);
   for(const s of[-1,1]){tube(g,paint,[[1.02,.9,s*.735,.024],[.62,1.18,s*.69,.026],[.2,1.4,s*.6,.03]],7,3);tube(g,paint,[[-1.62,.96,s*.74,.045],[-1.3,1.2,s*.7,.05],[-1.0,1.37,s*.58,.04]],7,3);bx(g,blk,.07,.5,.02,-.32,1.12,s*.752,.06)}}
  for(const s of[-1,1]){loft(g,paint,[[van?1.1:.62,.98,0,0],[van?1.12:.64,.98,.09,.06,4],[van?1.28:.79,.97,.08,.05,4],[van?1.3:.81,.97,0,0]],12,s*1.02);bx(g,chr,.16,.022,.02,-.45,.8,s*.925);bx(g,blk,2.3,.1,.02,0,.3,s*.9);tube(g,blk,[[.42,.86,s*.918,.004],[.42,.35,s*.91,.004]],4,2);tube(g,blk,[[-.62,.86,s*.918,.004],[-.62,.4,s*.91,.004]],4,2)}
  bx(g,blk,.06,.15,1.1,L-.04,.42,0);bx(g,blk,.08,.16,1.3,-L+.05,.36,0);bx(g,wht,.02,.11,.5,L+.005,.42,0);bx(g,wht,.02,.11,.5,-L-.0,.62,0);wh(1.36,.325,.79);wh(-1.34,.325,.79)}
 lofQ=5;g.updateMatrixWorld(true);const P=[],N=[],U=[],K=[],turn=new T.Matrix4().makeRotationY(PI/2);g.traverse(o=>{if(!o.isMesh)return;const q=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(turn.clone().multiply(o.matrixWorld)),n=q.attributes.position.count,c=o.material.color;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);for(let i=0;i<n;i++){U.push(o.material.roughness,o.material.metalness);K.push(c.r,c.g,c.b)}o.geometry.dispose();q.dispose()});
 const G=new T.BufferGeometry();for(const[k,v,s]of[['position',P,3],['normal',type=='car'?N:crease(P),3],['uv',U,2],['color',K,3]])G.setAttribute(k,new T.Float32BufferAttribute(v,s));
 // phares et feux : l'avant est vers -z
 const l=new Mesher(),fy=tr?.95:van?.72:.62,fx=tr?.86:.6;for(const s of[-1,1]){l.box(s*fx,fy-.06,-L+(tr?.0:van?.1:.09),.34,.12,.1,'#fff3d6');l.box(s*(fx+.06),(tr?.9:van?1.1:.74),L-(tr?.0:.07),tr?.2:.3,tr?.2:.12,.08,'#ff1a1a')}
 return carG[type]={G,l:l.geo(),L}}
const CARC=['#e9e9e6','#1a1c1f','#6d7276','#8c1c1c','#1f3f66','#b9bdc0','#3b4a3c','#c4a24a'];
function carMesh(col,type){const c=carGeo(type),o=new T.Group(),b=new T.InstancedMesh(c.G,carMat,1);b.setMatrixAt(0,new T.Matrix4());b.setColorAt(0,C(col));b.frustumCulled=false;b.castShadow=true;b.receiveShadow=true;const L=c.L;o.add(b,new T.Mesh(c.l,glowMat));
 const h=new Mesher();h.halo(0,.05,-L-4.5,1.9,5,'#8a7c50');h.halo(0,.05,L+.8,1.1,1.1,'#5a0c14');o.halo=new T.Mesh(h.geo(),haloMat);o.add(o.halo);const sh=new T.Mesh(new T.PlaneGeometry(2.5,L*2.35),new T.MeshBasicMaterial({map:cshT,transparent:true,depthWrite:false,opacity:.75}));sh.rotation.x=-PI/2;sh.position.y=.05;sh.renderOrder=1;o.add(sh);o.visible=false;o.len=L;scene.add(o);return o}
const cshT=tex(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'#000000cc');g.addColorStop(.4,'#00000070');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(0,0,128,128)});

/* ---------- un tronçon de 60 m ---------- */
const CL=60,chunks=new Map();
const hash=i=>{const x=sin(i*127.1+3.3)*43758.5453;return x-floor(x)};
const gateLat=n=>(hash(n)-.5)*9; // parking : une porte tous les 40 m
const TINT=['#f0c9a0','#e8b48c','#f3e2c4','#dfa288','#f1d59b','#e9d9c9','#c9d6d4','#d98d72'],TINTC=['#c9c2b6','#b5b8ba','#d8cfc0','#a8a49c','#c4b49e','#e2ddd2'];
function chunk(i){
 let cur=[0,0,0,1,0];const ms={},K=n=>{const m=ms[n]||(ms[n]=new Mesher());m.o=cur;return m},pl={},s0=i*CL,X=cx(s0),Z=-s0,N=15,half=MAP.half,ID=MAP.id,m=()=>K('paint');
 const P=(s,l,y)=>{const q=place(s,l);return[q.x-X,q.y+y,q.z-Z]},zero=()=>cur=[0,0,0,1,0];
 const strip=(mat,a,b,y,y2=y,col='#ffffff',n=N)=>{zero();const k=K(mat);for(let j=0;j<n;j++){const s=s0+j*CL/n,t=s+CL/n;k.quad(P(s,a,y),P(s,b,y2),P(t,b,y2),P(t,a,y),typeof col=='function'?col(j):col)}};
 const mark=(s,t,a,b,col='#d9d6cc',Y=.02)=>{zero();K('mark').quad(P(s,a,Y),P(s,b,Y),P(t,b,Y),P(t,a,Y),col)};
 const put=(s,l,y=0,r=0)=>{const q=place(s,l),a=-q.h+r;cur=[q.x-X,q.y+y,q.z-Z,cos(a),sin(a)]};
 const plant=(k,s,l,y,sc,sy=sc)=>{const q=place(s,l);(pl[k]||(pl[k]=[])).push([q.x-X,q.y+y,q.z-Z,sc,sy,rnd()*6.28,.75+rnd()*.4])};
 const car=(s,l,r)=>{const q=place(s,l),k='car'+pick(['','','van']);(pl[k]||(pl[k]=[])).push([q.x-X,q.y,q.z-Z,1,1,-q.h+r,pick(CARC)])};
 const lamp=(s,l,H=6.8,arm=1.9)=>{const d=l>0?-1:1;put(s,l,.12);const k=K('steel');k.cone(0,0,0,.13,.5,'#3a4043',8,.1);k.cone(0,.5,0,.075,H-.5,'#4a5155',8,.05);for(let j=0;j<4;j++){const a=j/4,b=(j+1)/4,Y=t=>H+.45*sin(t*PI/2);k.quad([d*a*arm,Y(a),-.035],[d*b*arm,Y(b),-.035],[d*b*arm,Y(b),.035],[d*a*arm,Y(a),.035],'#4a5155')}k.box(d*(arm+.2),H+.38,0,.75,.1,.26,'#3a4043',.8,.7);K('glow').box(d*(arm+.2),H+.35,0,.5,.035,.18,TM=='jour'?'#8a8d8f':'#ffdca0');const q=place(s,l);K('halo').halo(d*(arm+.8),.0,0,5,6,'#6a5230')};
 const curb=(h=.14)=>{for(const e of[-1,1]){strip('walk',e*half,e*half,0,h,'#b9b6ae');strip('walk',e*half,e*(half+.28),h,h,'#cfccc3');strip('mark',e*(half-.55),e*(half-.02),.012,.012,'#4a4b4c')}};
 const patches=n=>{for(let k=0;k<n;k++){const s=s0+rnd()*50,l=-half+1+rnd()*(half*2-3.4);zero();const w=1+rnd()*1.2,L=1.5+rnd()*5;K('road').quad(P(s,l,.008),P(s,l+w,.008),P(s+L,l+w,.008),P(s+L,l,.008),pick(['#b4b4b8','#8f9094','#a2a3a6']))}for(let k=0;k<2;k++){put(s0+rnd()*58,-half+1+rnd()*(half*2-2),.012);const M=K('steel');for(let j=0;j<16;j++){const a=j/8*PI,b=(j+1)/8*PI;M.tri([0,0,0],[cos(a)*.33,0,sin(a)*.33],[cos(b)*.33,0,sin(b)*.33],'#55585a')}}};
 const dash=(l,on=3,gap=7.5,w=.065)=>{for(let s=s0;s<s0+CL;s+=gap)mark(s,s+on,l-w,l+w)},line=(l,col='#d9d6cc',w=.06)=>{for(let k=0;k<N;k++)mark(s0+k*4,s0+k*4+4,l-w,l+w,col)};
 const zebra=s=>{for(let l=-half+.7;l<half-.4;l+=1.05)mark(s,s+3.6,l,l+.52)};
 /* immeuble : rez-de-chaussée commerçant, étages texturés, corniche, balcons en vrai volume */
 const house=(side,s,l0,dep,len,fl,style,tint)=>{put(s,side*(l0+dep/2),0,side<0?PI:0);const h=3.6+fl*3,w=len/2,d=dep/2,B=Math.round(len/3),bd=Math.round(dep/3),f=K(style),u0=floor(rnd()*4)/4,v0=floor(rnd()*4)/4,U=B/4,V_=fl/4;
  f.quadUV([-d,3.6,-w],[-d,3.6,w],[-d,h,w],[-d,h,-w],tint,u0,v0,u0+U,v0+V_);for(const q of[-1,1])f.quadUV([-d,3.6,q*w],[d,3.6,q*w],[d,h,q*w],[-d,h,q*w],tint,u0,v0,u0+bd/4,v0+V_);
  const sh=floor(rnd()*8)/8;K('shop').quadUV([-d,0,-w],[-d,0,w],[-d,3.6,w],[-d,3.6,-w],'#ffffff',sh,0,sh+max(1,Math.round(len/5))/8,1);
  const W=K('wall');for(const q of[-1,1])W.quad([-d,0,q*w],[d,0,q*w],[d,3.6,q*w],[-d,3.6,q*w],tint);W.box(-d-.1,3.45,0,.24,.24,len+.1,'#dedad0');W.box(0,h,0,dep+.5,.28,len+.3,'#dcd7cc');W.box(0,h+.28,0,dep+.2,.5,len+.06,tint);W.quad([-d,h+.3,-w],[d,h+.3,-w],[d,h+.3,w],[-d,h+.3,w],'#8a857c');
  if(rnd()<.6)W.box(rnd()*2-1,h+.3,rnd()*len*.4-len*.2,2,1.7,2.4,'#b8b2a6');
  if(style!='f1'&&style!='f3'){const S=K('steel');for(let y=0;y<fl;y++)for(let b=0;b<B;b++)if(hash(i*7+y*3+b*13+s)<.36){const z=-w+len/B*(b+.5),Y=3.6+y*3+.42;W.box(-d-.48,Y,z,.96,.13,2.3,'#d6d1c5');S.box(-d-.93,Y+1.0,z,.045,.045,2.3,'#24282b');for(const q of[-1,1])S.box(-d-.48,Y+1.0,z+q*1.13,.94,.045,.04,'#24282b');for(let k=0;k<15;k++)S.box(-d-.93,Y+.13,z-1.12+k*.16,.018,.88,.018,'#24282b')}}
  if(rnd()<.6){const c=pick(['#8e2f2a','#2f5a52','#d8cfb8','#34506e']),n=8,A=K('cloth');for(let k=0;k<n;k++){const a=-w+.3+k*(len-.6)/n,b=a+(len-.6)/n,cc=k%2?c:'#e6e0d2';A.quad([-d,3.35,a],[-d,3.35,b],[-d-1.35,2.72,b],[-d-1.35,2.72,a],cc);A.quad([-d-1.35,2.72,a],[-d-1.35,2.72,b],[-d-1.35,2.5,b],[-d-1.35,2.5,a],cc)}}};
 const row=(side,l0,dep,fls,styles,tints)=>{for(let s=s0+.1;s<s0+CL-8;){const L=pick([9,12,12,15]);if(s+L>s0+CL)break;if(rnd()<.94)house(side,s+L/2,l0+rnd()*.7,dep,L-.02,fls(),pick(styles),pick(tints));s+=L}};
 const bench=(s,l,r)=>{put(s,l,.14,r);const w=K('wood'),t=K('steel');for(let k=0;k<4;k++)w.box(-.2+k*.13,.42,0,.11,.035,1.8,'#c79a6a');for(let k=0;k<3;k++)w.box(.3+k*.02,.56+k*.14,0,.035,.11,1.8,'#c79a6a');for(const z of[-.7,.7]){t.box(0,0,z,.5,.42,.05,'#2a2e30',.8,1);t.box(.31,.4,z,.05,.5,.05,'#2a2e30')}};
 const rail=(l,y=0)=>{const S='steel';strip(S,l,l+.04,y+.52,y+.6,'#b6bcc0');strip(S,l+.04,l,y+.6,y+.68,'#9ba2a6');strip(S,l,l+.04,y+.68,y+.76,'#b6bcc0');strip(S,l+.04,l+.04,y+.76,y+.82,'#d0d5d8');for(let k=0;k<15;k++){put(s0+k*4,l+.12,y);K(S).box(0,-.1,0,.1,.88,.12,'#8d9498')}};
 if(ID!='cross')strip('road',-half,half,0);
 if(ID=='mer'){curb();strip('walk',half+.28,13.6,.14);strip('walk',13.6,150,.13,.13,'#c9c0b2');strip('walk',-13.4,-half-.28,.14,.14,'#e6d8c2');strip('walk',-13.75,-13.4,.95,.95,'#d8cdb9');strip('wall',-13.4,-13.4,.14,.95,'#d8cdb9');strip('wall',-13.75,-13.75,.95,-1.6,'#c2b59d');strip('sand',-24,-13.75,-1.55,-1.15);strip('sand',-33,-24,-2.12,-1.55,'#b39d7c');strip('foam',-31.6,-30.4,-1.95,-1.95,'#e8f0f0');
  dash(-3.5);dash(3.5);line(-.14,'#c9a63a');line(.14,'#c9a63a');patches(3);if(i%5==3)zebra(s0+30);
  row(1,13.8,11,()=>1+floor(rnd()*4.6),['f0','f0','f3'],TINT);
  for(let k=0;k<4;k++){const s=s0+7+k*15;plant('palm',s,-10.4,.1,.85+rnd()*.35);if(k%2){plant('palm',s+6,9.1,.1,.7+rnd()*.25)}else{lamp(s+6,8.4);bench(s+4.5,-12.4,PI)}if(k%2)for(let j=0;j<3;j++)plant('bush',s+3+j,-12.6,.1,.6+rnd()*.3)}
  for(let k=0;k<4;k++){const c=pick(['#b8493a','#d9d2c0','#2f6c78','#c9983c']);put(s0+k*15+rnd()*12,-18-rnd()*6,-1.4);const A=K('cloth'),W=K('wood');W.box(0,0,0,.06,2.4,.06,'#d9c8a8');for(let j=0;j<12;j++){const a=j*PI/6,b=a+PI/6;A.tri([0,2.75,0],[cos(a)*1.5,2.2,sin(a)*1.5],[cos(b)*1.5,2.2,sin(b)*1.5],j%2?'#e6e0d2':c)}W.box(1.7,.22,.3,.65,.07,1.9,'#d8d2c4');W.box(1.7,.22,1.2,.65,.35,.06,'#d8d2c4');A.box(1.7,.29,.2,.6,.03,1.6,c)}}
 else if(ID=='ville'){curb(.16);for(const e of[-1,1]){strip('walk',e*(half+.28),e*(half+4.2),.16);strip('walk',e*(half+4.2),e*110,.15,.15,'#9a9a98')}
  dash(0,3,7.5,.07);line(-4.1);line(4.1);patches(5);
  for(const e of[-1,1])row(e,half+4,12,()=>rnd()<.3?8+floor(rnd()*7):3+floor(rnd()*4),['f1','f2','f3','f3'],TINTC);
  const cross=i%3==1;if(cross){zebra(s0+30);for(const e of[-1,1]){put(s0+34.5,e*(half+.6),.16);const k=K('steel');k.cone(0,0,0,.08,3.5,'#2b3033',8,.06);k.box(0,2.5,.04,.34,1.02,.26,'#121416');K('glow').box(0,2.62,.18,.18,.18,.02,'#1fd36a');k.box(0,3.2,.18,.18,.18,.02,'#3d1214')}}
  for(let s=s0+3;s<s0+56;s+=6)for(const e of[-1,1])if(rnd()<.6&&!(cross&&abs(s-s0-32)<6))car(s,e*5.35,e>0?0:PI);
  for(let k=0;k<4;k++){const s=s0+4+k*15;for(const e of[-1,1]){put(s,e*(half+1.3),.16);K('dirt').box(0,0,0,1.3,.03,1.3,'#7a6a58');K('steel').box(0,0,0,1.4,.02,1.4,'#4a4f52');plant('tree2',s,e*(half+1.3),.1,.85+rnd()*.35)}lamp(s+7,k%2?half+.8:-half-.8);if(k%2)bench(s+3,half+3.2,0);put(s+10,-half-3.3,.16);K('steel').cone(0,0,0,.24,.85,'#2f4a40',10,.27)}}
 else if(ID=='auto'){strip('dirt',half,half+2.4,0,-.05,'#c9bfa4');strip('grass',half+2.4,half+30,-.05,-.4);strip('grass',half+30,190,-.4,2,'#c9c49a',6);strip('walk',-half-1.4,-half,0,0,'#b0b0ac');strip('road',-half*3-1.4,-half-1.4,0);strip('grass',-half*3-30,-half*3-1.4,-.4,-.05);strip('grass',-190,-half*3-30,2,-.4,'#c9c49a',6);
  line(-6.2);line(6.2);dash(-1.85,4,11);dash(1.85,4,11);patches(3);{const o=-half*2-1.4;dash(o-1.85,4,11);dash(o+1.85,4,11);line(o+6.2);line(o-6.2)}
  strip('wall',-half-.98,-half-.86,0,.85,'#bdbdb8');strip('wall',-half-.42,-half-.54,0,.85,'#bdbdb8');strip('wall',-half-.86,-half-.54,.85,.85,'#c9c9c4');rail(half+.75);
  for(let k=0;k<2;k++)lamp(s0+10+k*30,half+1.6,9,3.4);
  for(let k=0;k<10;k++){plant(pick(['tree','tree2','pine']),s0+rnd()*60,half+8+rnd()*50,-.5,.8+rnd()*.6);plant(pick(['tree','tree2']),s0+rnd()*60,-half*3-7-rnd()*45,-.5,.8+rnd()*.6);plant('bush',s0+rnd()*60,half+3.5+rnd()*8,-.15,.6+rnd()*.7)}for(let k=0;k<70;k++)plant('tuft',s0+rnd()*60,half+1.6+rnd()**1.6*14,-.12,.35+rnd()*.5,.25+rnd()*.45);
  if(i%6==2){for(const l of[-half-.7,half+1.2]){put(s0+30,l);K('steel').box(0,0,0,.36,7.4,.36,'#9aa1a5')}put(s0+30,.25);const k=K('steel');k.box(0,7,0,half*2+2.3,.3,.3,'#9aa1a5');k.box(0,8.1,0,half*2+2.3,.2,.2,'#9aa1a5');const g=K('paint');for(const x of[-3.9,3.4]){g.box(x,6.1,.25,5.4,2.4,.1,'#e8e8e4');g.box(x,6.17,.3,5.26,2.26,.07,'#12509a');g.box(x-.6,7.5,.33,2.8,.26,.05,'#e8e8e4');g.box(x-.9,6.9,.33,2.2,.26,.05,'#e8e8e4');g.tri([x+1.5,7,.39],[x+2.2,7,.39],[x+1.85,7.7,.39],'#e8e8e4')}}
  if(i%7==5){const c='#b4afa4',W=K('wall');put(s0+30,-half-.7);W.box(-half,5.6,0,half*4+14,1.5,9,c);W.box(-half,7.1,4.3,half*4+14,.8,.2,'#cbc6ba');W.box(-half,7.1,-4.3,half*4+14,.8,.2,'#cbc6ba');W.box(0,0,0,.9,5.6,7,c);W.box(half*2+4,-.5,0,2,6.2,9,c)}
  if(i%4==0){put(s0+40,half+22);const g=K('paint');g.cone(0,-1,0,.9,38,'#dfe2e2',14,.45);g.box(0,36.7,0,1.3,1.3,3,'#dfe2e2');for(let j=0;j<3;j++){const a=j*2*PI/3+rnd();g.tri([0,37.3,1.7],[cos(a)*15,37.3+sin(a)*15,1.7],[cos(a+.09)*9,37.3+sin(a+.09)*9,1.7],'#e6e9e9')}}}
 else if(ID=='mont'){const hh=j=>5+3*hash(j),h0=hh(i);strip('dirt',half,half+1,0,0,'#b8ac98');zero();{const R_=K('rock'),G=12,V2=(s,k)=>{const n=fb(s/60*2+50,k*.31,8,4,3);return P(s,half+1+k*.62+n*1.5*(k?1:0)+(k>=G?.4:0),k/G*6.4*(k?1:0)+(k?n*1.2-.4:-.1))};for(let j=0;j<24;j++)for(let k=0;k<G;k++){const s=s0+j*2.5,t=s+2.5;R_.quad(V2(s,k),V2(s,k+1),V2(t,k+1),V2(t,k),'#ffffff')}}
  strip('grass',half+8.4,half+22,6,12.5);strip('grass',half+22,190,12.5,60,'#c5cbb0',6);
  strip('dirt',-half-1.6,-half,0,0,'#b8ac98');strip('rock',-half-10,-half-1.6,-7,0);strip('grass',-half-60,-half-10,-26,-7);strip('grass',-190,-half-60,-46,-26,'#c5cbb0',6);
  line(0);line(half-.3);line(-half+.3);patches(4);rail(-half-.75);for(let k=0;k<5;k++){put(s0+k*12,-half-.62);K('glow').box(.02,.6,0,.02,.09,.1,TM=='nuit'?'#ff7a3a':'#b8491c')}
  for(let k=0;k<13;k++){const l=half+10+rnd()*12;plant(rnd()<.75?'pine':'tree',s0+rnd()*60,l,lerp(6,12.5,(l-half-8.4)/13.6)-.4,.7+rnd()*.7)}for(let k=0;k<14;k++){const l=14+rnd()*46;plant('pine',s0+rnd()*60,-half-l,lerp(-7,-26,(l-10)/50)-.5,.9+rnd()*.7)}
  for(let k=0;k<8;k++)plant('bush',s0+rnd()*60,half+8.6+rnd()*3,6,.6+rnd()*.7);for(let k=0;k<50;k++)plant('tuft',s0+rnd()*60,(rnd()<.6?half+.7+rnd()*.7:-half-.9-rnd()*.8),-.06,.25+rnd()*.35,.18+rnd()*.3);
  for(let k=0;k<7;k++){put(s0+rnd()*60,half+1+rnd()*.7,-.1,rnd()*3);K('rock').box(0,0,0,.4+rnd()*.7,.25+rnd()*.5,.4+rnd()*.8,'#e8e4dc',.6,.6)}
  if(i%2){put(s0+20,half+.8,0);K('steel').cone(0,0,0,.04,1.7,'#9aa1a5',8,.04);const g=K('paint');g.tri([-.5,1.5,.06],[.5,1.5,.06],[0,2.4,.06],'#c0202c');g.tri([-.34,1.58,.075],[.34,1.58,.075],[0,2.2,.075],'#eeeeea')}lamp(s0+45,half+.7,5.5,1.4)}
 else if(ID=='cross'){const n=16,pf=k=>{const l=-half+k/n*half*2,a=abs(l);return[l,-.05*Math.exp(-((a-1.15)**2)/.09)+.05*Math.exp(-(a**2)/.12)+(a>half-1?.06*(a-half+1):0)]};for(let k=0;k<n;k++){const[a,y]=pf(k),[b,y2]=pf(k+1),q=abs((a+b)/2);strip('dirt',a,b,y,y2,abs(q-1.15)<.35?'#c2b4a4':q>half-1.2?'#e2d8c0':'#ffffff',20)}
  for(const e of[-1,1]){const[a,b]=[e*half,e*(half+1.8)];strip('grass',min(a,b),max(a,b),e>0?.06:.24,e>0?.24:.06,'#e6dcb4');strip('grass',e>0?half+1.8:-half-16,e>0?half+16:-half-1.8,e>0?.24:1.5,e>0?1.5:.24);strip('grass',e>0?half+16:-190,e>0?190:-half-16,e>0?1.5:6,e>0?6:1.5,'#cfd0a8',6)}
  for(let k=0;k<30;k++){const e=k%2?1:-1,l=half+3.4+rnd()**1.4*48;plant(pick(['tree','tree2','pine','pine']),s0+rnd()*60,e*l,(l<half+16?lerp(.24,1.5,(l-half-1.8)/14.2):1.6)-.15,.75+rnd()*.65)}
  for(let k=0;k<200;k++){const e=k%2?1:-1,d=rnd()**1.7*9;plant('tuft',s0+rnd()*60,e*(half-.1+d),.02+min(.24,d*.13),.3+rnd()*.5,.2+rnd()*.5)}for(let k=0;k<12;k++)plant('bush',s0+rnd()*60,(k%2?1:-1)*(half+2.4+rnd()*8),.25,.5+rnd()*.7);
  for(let k=0;k<9;k++){put(s0+rnd()*60,(k%2?1:-1)*(half+.2+rnd()),-.05,rnd()*3);K('rock').box(0,0,0,.2+rnd()*.45,.12+rnd()*.28,.2+rnd()*.45,'#dcd8cc',.6,.6)}
  if(i%3==0)for(const e of[-1,1]){for(let k=0;k<20;k++){put(s0+k*3,e*(half+1.7),.1);K('wood').cone(0,0,0,.06,1.15,'#a89478',7,.055)}for(const y of[.55,.95])strip('wood',e*(half+1.7)-.02,e*(half+1.7)+.02,y+.1,y+.2,'#b09a7c')}}
 else{strip('road',-150,-half,-.02,-.02,'#dcdce0');strip('road',half,150,-.02,-.02,'#dcdce0');line(half-.2,'#c9a63a');line(-half+.2,'#c9a63a');patches(7);
  for(const e of[-1,1]){for(let s=s0;s<s0+CL;s+=3)mark(s,s+.12,min(e*13,e*18.5),max(e*13,e*18.5));for(let s=s0+1.5;s<s0+58;s+=3)if(hash(s*e)<.4)car(s,e*15.7,PI/2*e);lamp(s0+15,e*11.4,7.5,2);lamp(s0+45,e*11.4,7.5,2);strip('walk',min(e*21,e*24.5),max(e*21,e*24.5),.14,.14);strip('grass',min(e*21.3,e*24.2),max(e*21.3,e*24.2),.17,.17);for(let k=0;k<5;k++)plant('tree2',s0+6+k*12,e*22.7,.1,.85+rnd()*.35)}
  if(i%4==1){put(s0+30,58,0,0);const W=K('wall');W.box(0,0,0,44,10,52,'#c9c9c6');K('paint').box(-22.2,6.4,0,.4,2.4,46,'#a3262c');K('shop').quadUV([-22.1,.1,-24],[-22.1,.1,24],[-22.1,4.2,24],[-22.1,4.2,-24],'#ffffff',0,0,1.4,1)}
  else for(const e of[-1,1])if(hash(i*3+e)<.75)house(e,s0+30,46,14,24,4+floor(hash(i+e*9)*8),e>0?'f1':'f2',pick(TINTC));
  for(let n=Math.ceil(s0/40);n*40<s0+CL;n++){const l=gateLat(n);for(const e of[-1.5,1.5]){put(n*40,l+e);const g=K('paint');g.box(0,0,0,.4,.035,.4,'#1a1b1c');g.cone(0,.035,0,.15,.72,'#e0481a',16,.03);g.cone(0,.3,0,.108,.14,'#e8e8e4',16,.082)}mark(n*40-.08,n*40+.08,l-1.3,l+1.3,'#c9a63a')}}
 const o=new T.Group();o.position.set(X,0,Z);for(const k in ms){if(!ms[k].p.length||(k=='halo'&&!haloMat.visible))continue;const G=ms[k].geo(X,Z,matDef[k]||1),q=new T.Mesh(G,{paint:vmat,mark:markMat,foam:foamMat,cloth:clothMat,steel:steelMat,glow:glowMat,halo:haloMat}[k]||MT[k]);q.receiveShadow=k!='glow'&&k!='halo';q.userData.cs=!['road','mark','walk','grass','sand','dirt','glow','halo','foam'].includes(k);o.add(q)}
 const M=new T.Matrix4(),Q=new T.Quaternion(),c_=new T.Color();for(const k in pl){const l=pl[k],cr=k.startsWith('car'),g=cr?carGeo(k.slice(3)||'car'):0,I=new T.InstancedMesh(cr?g.G:PLANT[k],cr?carMat:folM,l.length);l.forEach((a,j)=>{Q.setFromAxisAngle(UP,a[5]);M.compose(tmp.set(a[0],a[1],a[2]),Q,tm2.set(a[3],a[4],a[3]));I.setMatrixAt(j,M);I.setColorAt(j,cr?C(a[6]):c_.setRGB(a[6]*(.95+rnd()*.15),a[6],a[6]*.92))});I.userData.cs=k!='tuft';I.userData.tf=k=='tuft';I.receiveShadow=true;if(!cr)I.customDepthMaterial=folD;I.frustumCulled=false;o.add(I);if(cr){const L=new T.InstancedMesh(g.l,glowMat0,l.length);L.instanceMatrix=I.instanceMatrix;L.frustumCulled=false;o.add(L)}}
 o.visible=!inStudio();scene.add(o);return o}
const drop=(k,o)=>{scene.remove(o);o.children.forEach(c=>{if(c.isInstancedMesh)c.dispose();else c.geometry.dispose()});chunks.delete(k)};
function world(s,all){const a=floor(s/CL)-1,b=a+(save.rain?6:GQ?8:6);for(const[k,o]of chunks)if(k<a||k>b)drop(k,o);
 for(let i=a;i<=b;i++)if(!chunks.has(i)){chunks.set(i,chunk(i));if(!all)break}
 for(const[k,o]of chunks){o.visible=!inStudio()&&k*CL+CL>s-34;const nr=k*CL<s+34&&k*CL+CL>s-28,tf=k*CL<s+95;if(o.nr!=nr||o.tf!=tf){o.nr=nr;o.tf=tf;for(const c of o.children){c.castShadow=nr&&!!c.userData.cs;if(c.userData.tf)c.visible=tf}}}}
let built='';
/* applique lieu, heure et météo ; ne reconstruit que si quelque chose a changé */
function setWorld(s){const k=save.map+save.time+save.rain;if(k!=built){built=k;MAP=MP();TM=save.time;for(const[i,o]of[...chunks])drop(i,o);ambience();for(const c of cars)c.o.halo.visible=haloMat.visible}world(s,true)}

/* ---------- trafic ---------- */
const cars=[...Array(16)].map((_,i)=>{const type=i%8==7?'truck':i%4==2?'van':'car',o=carMesh(CARC[i%8==7?1+i%3:i%8],type);return{o,on:false,len:o.len,truck:type=='truck'}});
