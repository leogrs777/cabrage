// Quads : quatre roues, triangles avant qui suivent la route, roues avant qui braquent chacune sur leur pivot, pas d'inclinaison en virage
const QUA={yfz450r:{y:.535,p:.427},raptor:{y:.489,p:.381},banshee:{y:.461,p:.353}};
/* poids des pièces de train avant : 0 au châssis, 1 à la roue */
function poidsTrain(p,yp,yf){const g=geoOf(p);if(g.attributes.sus)return g;const P=g.attributes.position,n=P.count,w=new Float32Array(n);for(let i=0;i<n;i++){const y=P.getY(i)-yf;w[i]=clamp((abs(P.getZ(i))-.095)/(yp-.095),0,1)*clamp(1-(y-.10)/.29,0,1)}g.setAttribute('sus',new T.BufferAttribute(w,1));return g}
/* range un maillage de roue ou de fusée par côté */
function parCote(g0,s){const g=g0.clone(),I=g0.index.array,P=g0.attributes.position,t=[];for(let i=0;i<I.length;i+=3)if((P.getZ(I[i])+P.getZ(I[i+1])+P.getZ(I[i+2]))*s>0)t.push(I[i],I[i+1],I[i+2]);g.setIndex(t);g.keep=false;return g}
function monteQuad(b,D_,g,frontW,X0,R,mat,own){const q=QUA[b.id],yf=D_.RF-R,u={value:V(0,0,0)},Q={q,yf,u,piv:[],tour:[]};g.add(frontW);
 for(const s of[-1,1]){const p=new T.Group(),t=new T.Group();p.position.set(X0,yf,s*q.p);t.position.z=s*(q.y-q.p);t.userData.av=1;p.add(t);g.add(p);Q.piv.push(p);Q.tour.push(t)}
 for(const p of D_.parts){if(p.g=='triang'){const m=matFourche(mat(p.m,p.g),u);own.push({map:{dispose(){}},dispose:()=>m.dispose()});const o=new T.Mesh(poidsTrain(p,q.p,yf),m);o.castShadow=true;g.add(o)}
  else if(p.g=='avant'||p.g=='porte')for(const i of[0,1]){const s=i*2-1,o=new T.Mesh(parCote(geoOf(p),s),mat(p.m,p.g));o.castShadow=true;if(p.g=='avant'){o.position.z=-s*q.y;Q.tour[i].add(o)}else{o.position.set(-X0,-yf,-s*q.p);Q.piv[i].add(o)}}}
 return Q}
/* les marquages de pneus posés sur la roue commune passent sur la bonne roue */
function finQuad(Q,frontW){for(const o of[...frontW.children]){const i=o.position.z>0?1:0;o.position.z-=(i*2-1)*Q.q.y;Q.tour[i].add(o)}}
function quadMaj(){const Q=RIG.quad;if(!Q)return;const dy=RIG.frontW.position.y-Q.yf,a=RIG.fork.rotation.y;Q.u.value.set(0,dy,0);for(const i of[0,1]){const s=i*2-1;Q.piv[i].position.y=Q.yf+dy;Q.piv[i].rotation.y=clamp(a*(1+.12*s*Math.sign(a)),-.62,.62);Q.tour[i].rotation.z=RIG.frontW.rotation.z}}
