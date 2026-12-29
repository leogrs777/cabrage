// Station enneigée : chaînes montées toutes seules sur les pneus, maillon par maillon, et leur cliquetis
const CHN={rig:null,on:false,L:[],n:0,mat:null,geo:null};
/* relève le pneu tel qu'il est modelé : rayon maximal selon la largeur, une roue à la fois (les quads en ont deux par essieu) */
function profilPneu(W){W.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(W.matrixWorld).invert(),m=new T.Matrix4(),p=new T.Vector3(),P=[];let R=0;
 W.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry.attributes.position)return;m.multiplyMatrices(inv,o.matrixWorld);const a=o.geometry.attributes.position,s=max(1,floor(a.count/9000));for(let i=0;i<a.count;i+=s){p.fromBufferAttribute(a,i).applyMatrix4(m);const r=Math.hypot(p.x,p.y);if(r>.1){P.push(r,p.z);R=max(R,r)}}});
 if(R<.12)return[];const Z=[];for(let i=0;i<P.length;i+=2)if(P[i]>R*.8)Z.push(P[i+1]);Z.sort((a,b)=>a-b);const G=[];let d=Z[0];for(let i=1;i<=Z.length;i++)if(i==Z.length||Z[i]-Z[i-1]>.15){G.push([d,Z[i-1]]);d=Z[i]}
 return G.filter(g=>g[1]-g[0]>.03).map(([a,b])=>{const c=(a+b)/2,h=(b-a)/2,N=12,t=new Float32Array(N+1);for(let i=0;i<P.length;i+=2){const z=(P[i+1]-c)/h;if(abs(z)>1.02)continue;const k=Math.round((clamp(z,-1,1)+1)/2*N);t[k]=max(t[k],P[i])}for(let k=1;k<=N;k++)if(!t[k])t[k]=t[k-1];for(let k=N-1;k>=0;k--)if(!t[k])t[k]=t[k+1];return{c,h,R,r:z=>{const x=clamp((z+1)/2*N,0,N),i=min(N-1,floor(x));return lerp(t[i],t[i+1],x-i)}}})}
function monteChaine(W){const l=TOUCH?.027:.021,pts=[];
 for(const q of profilPneu(W)){const bas=q.R-min(.052,q.R*.17),n=max(10,Math.round(q.R*2*PI/.17)),V3=(a,r,z)=>new T.Vector3(cos(a)*r,sin(a)*r,q.c+z),suit=(f,L)=>{const k=max(2,Math.round(L/l));for(let i=0;i<k;i++)pts.push([f((i+.5)/k),f((i+1)/k).sub(f(i/k)).normalize(),i&1])};
  for(const s of[-1,1])suit(t=>V3(t*2*PI,bas,s*(q.h+.005)),2*PI*bas);
  // croisillons en losange, d'un flanc à l'autre, posés sur la bande de roulement
  for(let i=0;i<n*2;i++){const a0=i*PI/n,s=i%2?1:-1;suit(t=>{const e=(t*2-1)*s,b=max(0,(abs(e)-.78)/.22);return V3(a0+t*PI/n,lerp(max(bas,q.r(e*.96))+.007,bas,b*b),clamp(e*1.1,-1,1)*(q.h+.005))},2*q.h+.08)}}
 if(!pts.length)return null;CHN.geo||=new T.TorusGeometry(.0072,.0024,TOUCH?4:6,TOUCH?7:10).scale(1.55,1,1);CHN.mat||=new T.MeshStandardMaterial({color:C('#aeb4ba').clone(),metalness:.95,roughness:.34,envMapIntensity:1.2});
 const I=new T.InstancedMesh(CHN.geo,CHN.mat,pts.length),M=new T.Matrix4(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3();
 pts.forEach(([p,d,k],i)=>{x.copy(d);y.set(p.x,p.y,0).normalize();z.crossVectors(x,y).normalize();y.crossVectors(z,x);if(k)M.makeBasis(x,z,y.negate());else M.makeBasis(x,y,z);M.setPosition(p);I.setMatrixAt(i,M)});I.frustumCulled=false;I.castShadow=false;return I}
/* appelé à chaque image : pose ou retire les chaînes quand la moto ou le lieu change */
function chaines(dt){const on=MP().surf=='neige';if(CHN.rig!=RIG||CHN.on!=on){for(const o of CHN.L)o.parent&&o.parent.remove(o);CHN.L=[];CHN.rig=RIG;CHN.on=on;if(on&&RIG)for(const W of[RIG.quad?.tour||RIG.frontW,RIG.rearW].flat()){const o=monteChaine(W);if(o){W.add(o);CHN.L.push(o)}}}
 if(!on||mode!='play'||!eng||save.mute||S.v<1)return;CHN.n+=min(S.v+S.slip,14)*dt/.17;if(CHN.n>1){CHN.n%=1;noise(3600+rnd()*1500,.014,.018+.02*min(1,S.v/14))}}
