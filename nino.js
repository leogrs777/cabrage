'use strict';
/* Nino : un vrai pilote articulé à côté de toi. Il lève, redescend, change de hauteur et enchaîne ses propres figures. */
/* ses enchaînements : [figure, hauteur visée (part du point d'équilibre), durée] ; figure vide = il tient juste la roue */
const NPAT=[[['',.62,1.6],['knee',.80,2.4],['stand',.92,2.8],['knee',.70,1.6]],[['hand',.78,2.0],['dos',.90,2.0],['hand',.66,1.5]],[['un',.80,1.8],['gre',.86,2.2],['stand',.98,2.6],['',.55,1.4]],[['',.50,1.5],['',.95,2.2],['duo',1,2.2],['cro',1,2.4]],[['knee',.62,1.8],['can',.88,2.8],['',.60,1.2]],
 [['gen',.74,2.0],['gen',.98,1.6],['hand',.70,1.8]],[['stand',.80,2.0],['fla',.94,2.6],['',.58,1.4]],[['side',.86,3.0],['',.52,1.2],['',.96,2.0]],[['',.96,1.8],['',.45,1.3],['',.90,1.6],['',.40,1.1]],[['chr',1,2.4],['cla',1,1.8],['',.62,1.4]],[['high',.90,3.0],['',.66,1.2]],[['sup',.88,2.8],['',.60,1.4]]];
const NIN={f:null,fini:0},nOS=14;
/* une seule surface pour tout le pilote : chaque morceau garde les os qui le portent, le casque suit l'os de la tête */
function fondrePilote(pas,teinte){const cel=new Map(),P=[],N=[],K=[],J=[],Q=[],W=[],I=[],vu=new Set(),v=V(0,0,0),n=V(0,0,0),col=new T.Color(),nm=new T.Matrix3(),iv=new T.Matrix4(),m=new T.Matrix4();let sk=null;
 rider.updateMatrixWorld(true);iv.copy(headG.matrixWorld).invert();rider.traverse(o=>{if(!o.isMesh)return;for(let q=o;q&&q!=rider;q=q.parent)if(!q.visible)return;const mt=Array.isArray(o.material)?o.material[0]:o.material;if(mt.transparent&&mt.opacity<.6&&!mt.map||mt.blending==T.AdditiveBlending)return;
  const g=o.geometry,A=g.attributes,os=o.isSkinnedMesh;if(!os){let h=0;for(let q=o;q;q=q.parent)if(q==headG)h=1;if(!h)return;m.multiplyMatrices(iv,o.matrixWorld)}else{sk=sk||o.skeleton;m.copy(o.bindMatrix)}nm.getNormalMatrix(m);
  const ix=g.index?g.index.array:null,px=mt.map&&mt.map.image&&A.uv?pixels(mt.map):null,fl=mt.map&&mt.map.flipY,id=new Int32Array(A.position.count),c1=mt.color||C('#888888');
  for(let i=0;i<A.position.count;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(m);n.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();const a=abs(n.x),b=abs(n.y),c=abs(n.z),d=a>b&&a>c?n.x>0?0:1:b>c?n.y>0?2:3:n.z>0?4:5,k=(((Math.round(v.x/pas)+512)*1024+Math.round(v.y/pas)+512)*1024+Math.round(v.z/pas)+512)*6+d+(os?0:1e10);
   col.copy(c1);if(px){const u=A.uv.getX(i),w=A.uv.getY(i),U=min(127,floor((u-floor(u))*128)),Y=min(127,floor((fl?1-(w-floor(w)):w-floor(w))*128)),q=(Y*128+U)*4,al=px[q+3]/255,s=z=>(z/255)**2.2;col.r*=s(px[q])*al+(1-al)*.5;col.g*=s(px[q+1])*al+(1-al)*.5;col.b*=s(px[q+2])*al+(1-al)*.5}if(A.color&&mt.vertexColors){col.r*=A.color.getX(i);col.g*=A.color.getY(i);col.b*=A.color.getZ(i)}
   teinte&&teinte(mt.nomF,v,col,o);let j=cel.get(k);if(j===undefined){j=W.length;cel.set(k,j);W.push(0);P.push(0,0,0);N.push(0,0,0);K.push(0,0,0);if(os){J.push(A.skinIndex.getX(i),A.skinIndex.getY(i),A.skinIndex.getZ(i),A.skinIndex.getW(i));const w=[A.skinWeight.getX(i),A.skinWeight.getY(i),A.skinWeight.getZ(i),A.skinWeight.getW(i)],s=w[0]+w[1]+w[2]+w[3]||1;Q.push(...w.map(x=>x/s))}else{J.push(nOS,0,0,0);Q.push(1,0,0,0)}}
   id[i]=j;W[j]++;P[j*3]+=v.x;P[j*3+1]+=v.y;P[j*3+2]+=v.z;N[j*3]+=n.x;N[j*3+1]+=n.y;N[j*3+2]+=n.z;K[j*3]+=col.r;K[j*3+1]+=col.g;K[j*3+2]+=col.b}
  const t=ix?ix.length:A.position.count;for(let i=0;i<t;i+=3){const a=id[ix?ix[i]:i],b=id[ix?ix[i+1]:i+1],c=id[ix?ix[i+2]:i+2];if(a==b||b==c||a==c)continue;const q=a<b?a<c?[a,b,c]:[c,a,b]:b<c?[b,c,a]:[c,a,b],h=(q[0]*2097152+q[1])*32768+q[2]%32768;if(vu.has(h))continue;vu.add(h);I.push(...q)}});
 for(let j=0;j<W.length;j++){for(let q=0;q<3;q++){P[j*3+q]/=W[j];K[j*3+q]/=W[j]}const l=Math.hypot(N[j*3],N[j*3+1],N[j*3+2])||1;for(let q=0;q<3;q++)N[j*3+q]/=l}
 const g=new T.BufferGeometry();for(const[a,d,s]of[['position',P,3],['normal',N,3],['color',K,3],['skinWeight',Q,4]])g.setAttribute(a,new T.Float32BufferAttribute(d,s));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4));g.setIndex(I);return{g,sk}}
/* les rayons, trop fins pour survivre à la simplification, sont redessinés en lamelles */
function rayons(g,r){const P=[...g.attributes.position.array],N=[...g.attributes.normal.array],K=[...g.attributes.color.array],I=[...g.index.array];for(let i=0;i<32;i++){const a=i/32*PI*2,s=i%2?1:-1,b=a+(i%4<2?.42:-.42),n0=P.length/3,h=.0021,x0=cos(b)*.028,y0=sin(b)*.028,x1=cos(a)*r,y1=sin(a)*r,l=Math.hypot(x1-x0,y1-y0),u=-(y1-y0)/l*h,w=(x1-x0)/l*h;P.push(x0+u,y0+w,s*.034,x0-u,y0-w,s*.034,x1+u,y1+w,s*.004,x1-u,y1-w,s*.004);for(let q=0;q<4;q++){N.push(0,0,s);K.push(.55,.56,.58)}I.push(n0,n0+1,n0+2,n0+1,n0+3,n0+2)}
 const o=new T.BufferGeometry();for(const[a,d]of[['position',P],['normal',N],['color',K]])o.setAttribute(a,new T.Float32BufferAttribute(d,3));o.setIndex(I);o.computeBoundingSphere();return o}
/* fabrique la moto fondue et le pilote articulé, une seule fois */
function ninoFait(k){const p=POTES[k];if(!REAL[p.id]||!MODELS.pilote)return null;const R0=RIG,hv=headG.visible,rv=rider.visible,p0=rider.parent,q0=rider.quaternion.clone(),r0=rider.position.clone(),t0=habit(...p.t);
 for(const n in RM){RM[n].nomF=n;if(RM[n].skinned)RM[n].skinned.nomF=n}
 try{RIG=buildBike(by(BIKES,p.id));const G=new T.Group(),B=[[],[],[]];G.add(RIG.g);G.updateMatrixWorld(true);const inv=[new T.Matrix4(),RIG.rearW.matrixWorld.clone().invert(),RIG.frontW.matrixWorld.clone().invert()];const roue=x=>{for(let q=x;q;q=q.parent){if(q==RIG.rearW)return 1;if(q==RIG.frontW||q.userData.av)return 2}return 0};
  G.traverse(x=>{if(!x.isMesh||x.isInstancedMesh||x==RIG.sus?.ch||!x.geometry.attributes.normal)return;for(let q=x;q;q=q.parent)if(!q.visible)return;const m=Array.isArray(x.material)?x.material[0]:x.material;if(m.transparent&&m.opacity<.6&&!m.map||m.blending==T.AdditiveBlending)return;const r=roue(x);B[r].push({o:x,m:new T.Matrix4().multiplyMatrices(inv[r],x.matrixWorld)})});
  const pr=TOUCH?.036:.024,rR=RIG.R,fw=RIG.frontW.getWorldPosition(V(0,0,0)),F={corps:fondre(B[0],TOUCH?.036:.022),ar:rayons(fondre(B[1],pr),rR*.76),av:rayons(fondre(B[2],pr),fw.y+rR>0?(fw.y+rR)*.78:.26),WB:RIG.WB,R:RIG.R,xf:fw.x,yf:fw.y,sel:RIG.seat.clone()},rig=Object.assign({},RIG,{g:null,own:null,vif:null,prof:profilSelle(RIG)});for(const m of RIG.own){m.map&&m.map.dispose();m.dispose()}RIG.g.traverse(x=>{if(x.geometry&&!x.geometry.keep)x.geometry.dispose()});RIG=R0;
  headG.visible=true;rider.visible=true;const{g,sk}=fondrePilote(TOUCH?.026:.018,t0);if(!sk)return null;const mt=fMat.clone();mt.skinning=true;const os=[],gr=new T.Group();for(let i=0;i<=nOS;i++){const b=new T.Bone();b.matrixAutoUpdate=false;os.push(b);gr.add(b)}
  const me=new T.SkinnedMesh(g,mt);me.castShadow=true;me.frustumCulled=false;me.bind(new T.Skeleton(os,[...sk.boneInverses.map(m=>m.clone()),new T.Matrix4()]),new T.Matrix4());gr.add(me);
  const o=motard(F);o.p.add(gr);const w={};for(const q in wt)w[q]=0;
  return{bal:stats(by(BIKES,p.id)).bal,gr,os,src:sk.bones,rig,wt:w,qG:new T.Quaternion(),qD:new T.Quaternion(),f:'',ft:9,th:0,w:0,x:.6,t:0,pat:null,i:0,rep:2,seul:9,k,o,n:0,sal:0}}
 catch(e){console.warn('nino',e);return null}
 finally{RIG=R0;rider.visible=rv;headG.visible=hv;p0&&p0.add(rider);rider.quaternion.copy(q0);rider.position.copy(r0)}}
/* préparé au menu, pour ne rien figer en roulant */
function ninoPrep(dt){if(NIN.f||NIN.rate||NIN.fini||!MAP.free&&!MP().free||!dansBande().includes(0))return;NIN.at=(NIN.at||0)+dt;if(NIN.at<2.5)return;const id=POTES[0].id;if(!REAL[id]){if(!NIN.ch){NIN.ch=1;charge(id)}return}NIN.fini=1;pote(0)}
/* ce qu'il décide : appelé avec la vitesse réelle ; renvoie son angle */
function ninoPense(n,dt,v,toi){const bal=n.bal,roule=v>3.2&&mode=='play';n.seul-=dt;
 if(!roule){n.pat=null;n.rep=max(n.rep,.6)}
 else if(n.pat){if((n.t-=dt)<0){if(++n.i>=n.pat.length){n.pat=null;n.rep=toi?.5+rnd()*1.6:5+rnd()*7}else ninoPas(n)}}
 else if((n.rep-=dt)<0&&(toi||n.seul<0)){let q;do q=floor(rnd()*NPAT.length);while(q==n.der);n.der=q;n.pat=NPAT[q];n.i=0;n.seul=9+rnd()*8;ninoPas(n)}
 const vise=n.pat?bal*n.x*(1+.045*sin(tt*1.9)+.03*sin(tt*3.7+1)):0,a=(vise-n.th)*(vise>n.th?11:9)-n.w*(n.pat?5.2:4.6);n.w=clamp(n.w+a*dt,-2.2,2.6);n.th+=n.w*dt;if(n.th<=0){n.th=0;n.w=max(0,n.w)}
 const f=n.pat&&n.th>.16?n.f0:'';if(f!=n.f){n.f=f;n.ft=0}n.ft+=dt;const L=LONG_.includes(n.f)||LONG_.some(k=>n.wt[k]>0)?.66:1;
 for(const t of TRICKS){const on=n.f==t.id?1:0,go=(k,d,r)=>{if(t.s==2||n.ft>d)n.wt[k]+=clamp(on-n.wt[k],-r*dt,r*dt)};if(t.s==2){go(t.id,0,1.9);go(t.id+'>',0,1.7)}else{go(t.id+'<',0,2.1*L);go(t.id,.07,1.55*L);go(t.id+'>',.24,2.1*L)}}
 return n.th}
function ninoPas(n){const s=n.pat[n.i];n.f0=s[0];n.x=s[1]*(.94+rnd()*.12);n.t=s[2]*(.8+rnd()*.5)}
/* sa pose : même squelette que toi, calculé juste avant le tien, puis tout est remis en place */
const NS_={};function ninoPose(){const n=NIN.f;if(!n||!n.o.visible||mode=='home'||!MODELS.pilote)return;const R0=RIG,b0=ST.bal,s0={thr:S.thr,brk:S.brk,ph:S.ph,th:S.th,v:S.v,w:S.w},c0={...CO},f0=footD,y0=PIL.yaw,s1=PIL.sal,p1=PIL.poi,g0=PIL.pG,d0=PIL.pD,v0=PIL.vis||0,qa=qM.G.clone(),qb=qM.D.clone(),qt=qM.t,ug=uDg.value.clone(),rp=rider.position.clone(),rs=rider.scale.clone();
 try{for(const k in wt){NS_[k]=wt[k];wt[k]=n.wt[k]}RIG=n.rig;ST.bal=n.bal;footD=n.v<.8&&n.th<.05?1:0;Object.assign(S,{thr:n.w>.2?.6:.25,brk:0,ph:n.pen||0,th:n.th,v:max(1.2,n.v||0),w:n.w});Object.assign(CO,{x:0,y:0,a:0,deb:0,T:1,W:1});Object.assign(PIL,{yaw:n.reg||0,sal:0,poi:0,pG:0,pD:0,vis:0});qM.G.copy(n.qG);qM.D.copy(n.qD);
  pose(clamp(n.w*.25+(n.th>.3?.15:0),-.4,.5),n.th,tt+3.1,0,clamp((n.pen||0)*1.6,-1,1));n.qG.copy(qM.G);n.qD.copy(qM.D);n.src.forEach((b,i)=>n.os[i].matrix.copy(b.matrix));headG.updateMatrix();torso.updateMatrix();n.os[nOS].matrix.multiplyMatrices(torso.matrix,headG.matrix);for(const b of n.os)b.matrixWorldNeedsUpdate=true;n.gr.position.copy(rider.position);n.gr.scale.copy(rider.scale)}
 finally{for(const k in wt)wt[k]=NS_[k];RIG=R0;ST.bal=b0;footD=f0;Object.assign(S,s0);Object.assign(CO,c0);Object.assign(PIL,{yaw:y0,sal:s1,poi:p1,pG:g0,pD:d0,vis:v0});qM.G.copy(qa);qM.D.copy(qb);qM.t=qt;uDg.value.copy(ug);rider.position.copy(rp);rider.scale.copy(rs)}}
/* la visière : la main gauche monte, la prend et la tourne, puis revient au guidon */
const VISM={t:9,but:0};
function visGeste(dt){const m=VISM;if(m.t<1.05){m.t+=dt;const a=clamp(m.t/.34,0,1),z=clamp((m.t-.72)/.33,0,1);PIL.vis=adou_(a)*(1-adou_(z));if(m.t>.32&&!m.fait){m.fait=1;save.vis=m.but;persist();noise(save.vis?1800:1200,.05,.3)}}else PIL.vis=0}
/* teinte vue de l'intérieur : couleur du verre, part de nuit comprise, pour que la route reste lisible */
const VFILM={fume:[12,14,19,.36],clair:[205,222,232,.05],irid:[14,52,150,.30],or:[196,112,8,.26],rougei:[158,20,36,.28],miroir:[40,47,56,.40]};let vfK='';
function visFilm(fpv){const e=$('film');if(!e)return;const on=fpv&&save.wear.style=='rail'&&visA<.995;if(e.hidden==on)e.hidden=!on;if(!on)return;const c=VFILM[save.wear.ecr]||VFILM.fume,n=TM=='nuit'?.45:1,k=save.wear.ecr+n;if(k!=vfK){vfK=k;const r=(a,q=1)=>`rgba(${c.slice(0,3).map(x=>Math.round(min(255,x*q)))},${(a*n).toFixed(3)})`,i=['irid','or','rougei','miroir'].includes(save.wear.ecr);e.style.background=i?`linear-gradient(180deg,${r(c[3]*1.5,1.5)} 0%,${r(c[3])} 26%,${r(c[3])} 74%,${r(c[3]*1.35,1.3)} 100%)`:r(c[3])}
 const a=visA*visA*(3-2*visA);e.style.transform=`translate3d(0,${(-104*a).toFixed(2)}%,0)`}
