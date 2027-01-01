'use strict';
/* Rendu, fabrique de géométrie, motos, pilote, véhicules. */
if(!window.THREE){$('sub').textContent="Le moteur 3D n'a pas pu se charger. Vérifie ta connexion puis recharge la page.";throw Error('three absent')}
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
let gl;
try{gl=new T.WebGLRenderer({canvas:$('cv'),antialias:save.gfx==0,powerPreference:TOUCH?'default':'high-performance'})}
catch(e){$('sub').textContent="Ce navigateur ne peut pas afficher la 3D. Essaie avec Safari ou Chrome à jour.";throw e}
gl.outputEncoding=T.sRGBEncoding;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const cc={},C=h=>cc[h]||(cc[h]=new T.Color(h).convertSRGBToLinear()),mixc=(a,b,t)=>C(a).clone().lerp(C(b),t);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.12,1500);

/* Mesher : tout un tronçon de décor tient en trois maillages (matière, lumière, halos) */
class Mesher{
 constructor(){this.p=[];this.n=[];this.c=[];this.t=[];this.at(0,0,0,0)}
 at(x,y,z,a){this.o=[x,y,z,cos(a),sin(a)];return this}
 tri(a,b,c,h,h2=h,h3=h){const o=this.o,q=[a,b,c].map(v=>[v[0]*o[3]+v[2]*o[4]+o[0],v[1]+o[1],-v[0]*o[4]+v[2]*o[3]+o[2]]);
  const [A,B,E]=q,ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=E[0]-A[0],vy=E[1]-A[1],vz=E[2]-A[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
  q.forEach((v,i)=>{const k=C(i==0?h:i==1?h2:h3);this.p.push(v[0],v[1],v[2]);this.n.push(nx/l,ny/l,nz/l);this.c.push(k.r,k.g,k.b);this.t.push(9e9,0)})}
 quadUV(a,b,c,d,h,u0,v0,u1,v1){const k=this.t.length;this.quad(a,b,c,d,h);[u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1].forEach((v,i)=>this.t[k+i]=v)}
 quad(a,b,c,d,h){this.tri(a,b,c,h);this.tri(a,c,d,h)}
 box(x,y,z,w,h,d,col,tw=1,td=1,top=col,dz=0){
  const a=w/2,b=d/2,e=a*tw,f=b*td,Y=y+h,p=[[x-a,y,z-b],[x+a,y,z-b],[x+a,y,z+b],[x-a,y,z+b],[x-e,Y,z-f+dz],[x+e,Y,z-f+dz],[x+e,Y,z+f+dz],[x-e,Y,z+f+dz]];
  this.quad(p[1],p[0],p[4],p[5],col);this.quad(p[2],p[1],p[5],p[6],col);this.quad(p[3],p[2],p[6],p[7],col);this.quad(p[0],p[3],p[7],p[4],col);this.quad(p[7],p[6],p[5],p[4],top);/* balcons, corniches, tablier de pont : vus d'en dessous, ils ont un dessous */if(y>1.5&&min(w,d)>.2)this.quad(p[0],p[1],p[2],p[3],col)}
 cone(x,y,z,r,h,col,n=7,r2=0){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,P=(t,R,Y)=>[x+cos(t)*R,Y,z+sin(t)*R];r2?this.quad(P(a,r,y),P(b,r,y),P(b,r2,y+h),P(a,r2,y+h),col):this.tri(P(a,r,y),P(b,r,y),[x,y+h,z],col)}}
 wheel(x,y,z,r,w,col,hub){const N=14;for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,P=(X,t,R)=>[X,y+sin(t)*R,z+cos(t)*R];
  this.quad(P(x-w/2,a,r),P(x+w/2,a,r),P(x+w/2,b,r),P(x-w/2,b,r),col);
  for(const s of[-1,1]){const X=x+s*w/2;this.tri([X,y,z],P(X,a,r),P(X,b,r),col);if(i%2)this.tri([X+s*.012,y,z],P(X+s*.012,a,r*.62),P(X+s*.012,b,r*.62),hub)}}}
 halo(x,y,z,rx,rz,col){const N=14;for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI;this.tri([x,y,z],[x+cos(a)*rx,y,z+sin(a)*rz],[x+cos(b)*rx,y,z+sin(b)*rz],col,'#000000','#000000')}}
 /* projection à plat des textures, continue d'un tronçon à l'autre */
 geo(X=0,Z=0,k=1){const g=new T.BufferGeometry(),p=this.p,n=this.n,t=this.t,m=v=>((v%(k*64))+k*64)%(k*64)/k;for(let i=0,j=0;i<p.length;i+=9,j+=6){if(t[j]<8e9)continue;const ax=abs(n[i]),ay=abs(n[i+1]),az=abs(n[i+2]),ox=m(X),oz=m(Z);for(let q=0;q<3;q++){const x=p[i+q*3]/k+ox,y=p[i+q*3+1]/k,z=p[i+q*3+2]/k+oz;t[j+q*2]=ay>.6?x:ax>az?z:x;t[j+q*2+1]=ay>.6?z:y}}
 for(const[a,v,s]of[['position',p,3],['normal',n,3],['color',this.c,3],['uv',t,2]])g.setAttribute(a,new T.Float32BufferAttribute(v,s));g.computeBoundingSphere();return g}}

/* matières simples ; les autres sont dans tex.js */
const vmat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55,metalness:0}),markMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),foamMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.5,roughness:1}),clothMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9}),steelMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.45,metalness:.6}),glowMat0=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.2,metalness:.1});
const glowMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),haloMat=new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,polygonOffset:true,polygonOffsetFactor:-2});

/* ---------- outils moto : x vers l'avant, y vers le haut, z vers la droite, origine sur l'axe arrière ---------- */
const add=(g,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
const UP=V(0,1,0),tmp=V(0,0,0),tm2=V(0,0,0);
function limb(g,r,m,r2=r){const o=add(g,new T.CylinderGeometry(r2,r,1,12),m),j=add(g,new T.SphereGeometry(r2,12,9),m);o.set=(a,b)=>{tmp.subVectors(b,a);const l=tmp.length()||1e-4;o.position.copy(a).addScaledVector(tmp,.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(UP,tmp.multiplyScalar(1/l));j.position.copy(b);return o};return o}
const rod=(g,r,m,a,b,r2)=>limb(g,r,m,r2).set(V(...a),V(...b));
const BLK='#1b2126';

