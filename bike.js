'use strict';
/* Motos et pilote : surfaces lissées, matières physiques, décalques dessinés. Repère moto : x avant, y haut, z droite, origine axe arrière. */
const std=(o)=>new T.MeshStandardMaterial({side:T.DoubleSide,envMapIntensity:o.metalness>.5?1.1:.55,...o,color:o.color?C(o.color):0xffffff}),sm={},
 SM=(k,h,r,m)=>sm[k+h]||(sm[k+h]=std({color:h,roughness:r,metalness:m})),
 PLA=h=>SM('p',h,.34,0),ALU=(h='#c9ced2')=>SM('a',h,.36,.92),STE=(h='#9aa0a4')=>SM('s',h,.3,1),BLA=SM('b','#15181b',.62,.1),RUB=SM('r','#17191b',.92,0),CAS=h=>SM('c',h,.58,.7);
const grid=(nu,nv,f)=>{const p=[],t=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);t.push(i/nu,j/nv);if(i<nu&&j<nv){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();return g};
/* ferme la couture d'une surface de révolution */
const seam=(g,nu,nv)=>{const n=g.attributes.normal;for(let i=0;i<=nu;i++){const a=i*(nv+1),b=a+nv;tmp.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,tmp.x,tmp.y,tmp.z);n.setXYZ(b,tmp.x,tmp.y,tmp.z)}return g};
const spl=a=>{const n=a[0].length,at=(i,k)=>a[clamp(i,0,a.length-1)][k];return u=>{const x=u*(a.length-1),i=min(a.length-2,floor(x)),t=x-i,r=[];for(let k=0;k<n;k++){const p0=at(i-1,k),p1=at(i,k),p2=at(i+1,k),p3=at(i+2,k);r.push(p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0))))}return r}};
const pw=(v,e)=>Math.sign(v)*abs(v)**e;
/* volume le long de x : sections [x, y, demi-largeur, demi-hauteur, carré] */
function loft(g,m,sec,n=18,z=0){sec=sec.map((q,i)=>q.length>4?q:[...q,(sec[i+1]||[])[4]||(sec[i-1]||[])[4]||2]);const f=spl(sec),nu=(sec.length-1)*lofQ,N=n+4,G=seam(grid(N*0+nu+2,n,(u,v)=>{const U=clamp((u*(nu+2)-1)/nu,0,1),e=u==0||u==1?0:1,[x,y,w,h,p=2]=f(U),a=-v*2*PI;return[x,y+pw(sin(a),2/p)*h*e,z+pw(cos(a),2/p)*w*e]}),nu+2,n);return add(g,G,m)}
/* tôle cintrée en travers : lignes [x, y, demi-largeur, retombée] */
const sheet_=(g,m,rows,nv=10)=>{const f=spl(rows);return add(g,grid((rows.length-1)*6,nv,(u,v)=>{const[x,y,w,d]=f(u),q=v*2-1;return[x,y-d*abs(q)**2.6,w*q]}),m)};
/* panneau entre deux lignes 3D, bombé, posé des deux côtés */
const panel=(g,m,a,b,bu=.02,s=[1,-1])=>{const A=spl(a),B=spl(b);for(const z of s)add(g,grid(20,8,(u,v)=>{const p=A(u),q=B(u);return[lerp(p[0],q[0],v),lerp(p[1],q[1],v),z*(lerp(p[2],q[2],v)+bu*sin(PI*v)*(.35+.65*sin(PI*u)))]}),m)};
/* tube : points [x,y,z,rayon] */
function tube(g,m,pts,n=12,k=7){if(lofQ<5)k=min(k,2);const f=spl(pts),nu=(pts.length-1)*k,P=[],Fr=[];let nn=V(0,0,1);for(let i=0;i<=nu;i++)P.push(f(i/nu));for(let i=0;i<=nu;i++){const a=P[max(0,i-1)],b=P[min(nu,i+1)],t=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();nn=nn.clone().addScaledVector(t,-nn.dot(t));if(nn.lengthSq()<1e-4)nn.set(t.y,-t.x,0);nn.normalize();Fr.push([nn.clone(),t.clone().cross(nn)])}
 return add(g,seam(grid(nu,n,(u,v)=>{const i=Math.round(u*nu),p=P[i],[a,b]=Fr[i],c=cos(v*2*PI)*p[3],s=sin(v*2*PI)*p[3];return[p[0]+a.x*c+b.x*s,p[1]+a.y*c+b.y*s,p[2]+a.z*c+b.z*s]}),nu,n),m)}
const cyl=(g,m,r,h,x,y,z,ax='z',r2=r,n=20)=>{const o=add(g,new T.CylinderGeometry(r2,r,h,n),m,x,y,z);if(ax=='z')o.rotation.x=PI/2;if(ax=='x')o.rotation.z=PI/2;return o};
const bx=(g,m,w,h,d,x,y,z,rz=0)=>{const o=add(g,new T.BoxGeometry(w,h,d),m,x,y,z);o.rotation.z=rz;return o};
const bolt=(g,x,y,z,r=.007)=>cyl(g,STE('#d6dadc'),r,.01,x,y,z,'z',r,6);
/* fusionne tout ce qui partage une matière : peu d'appels de dessin */
function bake(g,atlas){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map(),rm=[];g.traverse(o=>{if(o.isMesh)rm.push(o)});
 for(const o of rm){let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(inv.clone().multiply(o.matrixWorld));if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q);o.geometry.dispose()}
 while(g.children.length)g.remove(g.children[0]);
 for(const[m,l]of by){const n=l.reduce((a,q)=>a+q.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let k=0;for(const q of l){P.set(q.attributes.position.array,k*3);N.set(q.attributes.normal.array,k*3);q.attributes.uv&&U.set(q.attributes.uv.array,k*2);k+=q.attributes.position.count;q.dispose()}
  if(m.userData.atlas)for(let i=0;i<n;i+=3){const R=P[i*3+2]+P[i*3+5]+P[i*3+8]>=0;for(let j=i;j<i+3;j++){U[j*2]=clamp((P[j*3]+.7)/1.95,.003,.997)*.5+(R?.5:0);U[j*2+1]=clamp((P[j*3+1]-.1)/.7,0,1)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('uv',new T.BufferAttribute(U,2));const o=new T.Mesh(G,m);o.castShadow=true;g.add(o)}}
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
const FN='"Barlow Condensed","Arial Narrow",Impact,sans-serif';

/* décoration des plastiques, dessinée dans le repère de la moto (deux moitiés : gauche, droite) */
function livery(b){const c=colorsOf(b);return tex(2048,736,(x)=>{const W=1024,H=736,X=v=>(v+.7)/1.95*W,Y=v=>H-(v-.1)/.7*H,k=W/1.95;
 for(const s of[0,1]){x.save();x.beginPath();x.rect(s*W,0,W,H);x.clip();x.translate(s*W,0);
  const poly=(col,...p)=>{x.fillStyle=col;x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](X(q[0]),Y(q[1])));x.fill()};
  const txt=(t,px,py,h,col,r=0,al='center',st)=>{x.save();x.translate(X(px),Y(py));x.rotate(-r*(1));if(!s)x.scale(-1,1);x.transform(1,0,-.18,1,0,0);x.font=`italic 800 ${h*k*1.35}px ${FN}`;x.textAlign=al;x.textBaseline='middle';if(st){x.lineWidth=h*k*.16;x.strokeStyle=st;x.lineJoin='round';x.strokeText(t,0,0)}x.fillStyle=col;x.fillText(t,0,0);x.restore()};
  x.fillStyle=c.a;x.fillRect(0,0,W,H);const nm=BRANDS[b.brand].name.toUpperCase(),md=b.name.replace(/[RF]$/,''),dk_='#121416';
  const curve=(col,...p)=>{x.fillStyle=col;x.beginPath();x.moveTo(X(p[0][0]),Y(p[0][1]));for(let i=1;i<p.length;i+=2)x.quadraticCurveTo(X(p[i][0]),Y(p[i][1]),X(p[i+1][0]),Y(p[i+1][1]));x.fill()};
  poly('#efefec',[-.36,.63],[.4,.6],[.36,.2],[-.36,.2]);
  if(b.brand=='yamaha'){curve(c.b,[.42,.5],[.75,.66],[1.2,.64],[1.2,.58],[1.2,.55],[.86,.55],[.6,.36]);curve(dk_,[.44,.49],[.72,.6],[1.2,.55],[1.2,.55],[1.2,.535],[.8,.57],[.52,.42]);curve(c.b,[.66,.36],[.86,.42],[1.12,.38],[1.12,.38],[1.1,.33],[.88,.36],[.74,.28]);txt(nm,.88,.585,.055,c.c,.06);txt(md,.885,.45,.075,'#ffffff',.06,'center',dk_)}
  else if(b.brand=='honda'){curve(c.b,[.44,.54],[.7,.5],[1.24,.52],[1.24,.5],[1.24,.25],[.9,.2],[.62,.44]);curve(dk_,[.44,.53],[.8,.47],[1.24,.5],[1.24,.5],[1.24,.46],[.9,.44],[.6,.47]);curve(c.a,[.8,.3],[1,.38],[1.2,.36],[1.2,.36],[1.2,.2],[1,.2],[.8,.3]);txt(nm,.9,.6,.07,'#ffffff',.04);txt(md,.9,.41,.065,c.b=='#ffffff'?dk_:'#ffffff',.04)}
  else if(b.brand=='kawasaki'){poly(dk_,[.44,.6],[.62,.5],[.8,.52],[.94,.47],[1.18,.5],[1.18,.2],[.84,.18],[.56,.38]);poly(c.a,[.62,.4],[.82,.44],[1.0,.38],[1.18,.42],[1.18,.36],[.98,.33],[.82,.36],[.68,.3]);poly('#ffffff',[.6,.505],[.8,.527],[.94,.477],[1.18,.507],[1.18,.5],[.94,.467],[.8,.515]);txt(nm,.87,.6,.052,'#ffffff',.05,'center',dk_);txt(md,.86,.265,.07,'#ffffff',.08)}
  else{curve(c.b,[.44,.52],[.66,.5],[.86,.42],[1.0,.3],[1.24,.32],[1.24,.18],[.8,.16],[.5,.34],[.44,.46]);curve('#ffffff',[.44,.535],[.7,.52],[.88,.435],[1.02,.32],[1.24,.34],[1.24,.32],[1.0,.29],[.84,.42],[.44,.52]);poly('#d8202a',[.7,.62],[.76,.655],[.8,.64],[.75,.61],[.8,.58],[.74,.545],[.7,.56],[.75,.59]);txt(nm,.96,.6,.058,dk_,.04);txt(md,.8,.36,.068,'#ffffff',.18)}
  poly(c.a,[-.4,.64],[-.27,.64],[-.2,.42],[-.3,.42]);poly(c.a,[.29,.62],[.44,.62],[.38,.2],[.25,.2]);poly(dk_,[.27,.62],[.29,.62],[.25,.2],[.235,.2]);txt(save.num||'7',.03,.45,(save.num||'7').length>2?.1:.145,'#111417');
  // usure : fines rayures, poussière en bas
  const q=rnds(9+s);for(let i=0;i<170;i++){x.strokeStyle=q()<.6?'#ffffff16':'#00000014';x.lineWidth=.6+q();const X0=q()*W,Y0=q()*H,a=q()*.8-.6,l=10+q()*50;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X0+cos(a)*l,Y0+sin(a)*l);x.stroke()}
  x.restore()}})}
function plateTex(b,front){const c=colorsOf(b);return tex(256,288,(x,w,h)=>{x.fillStyle='#f5f5f2';x.fillRect(0,0,w,h);x.fillStyle=c.a;x.fillRect(0,0,w,46);x.beginPath();x.moveTo(0,h);x.lineTo(0,h-70);x.lineTo(70,h);x.moveTo(w,h);x.lineTo(w,h-70);x.lineTo(w-70,h);x.fill();x.textAlign='center';x.textBaseline='middle';x.fillStyle=c.a=='#ffd400'||c.a=='#f4f4f1'?'#111':'#fff';x.font=`italic 800 38px ${FN}`;x.fillText(BRANDS[b.brand].name.toUpperCase(),w/2,25);x.fillStyle='#101316';x.font=`800 ${(save.num||'7').length>2?120:170}px ${FN}`;x.fillText(save.num||'7',w/2,h*.58)})}

/* roue à rayons, pneu à crampons */
function wheel2(R,fat,rimC,front){const w=new T.Group(),Rr=R-fat*2.05,rim=ALU(rimC);
 add(w,new T.TorusGeometry(R-fat-.006,fat,14,48),RUB);
 const n=front?40:36,kb=new T.BoxGeometry(.02,.026,fat*.62);for(let i=0;i<n;i++)for(const[q,a]of i%2?[[-.5,.0],[.5,.0]]:[[0,0],[-1.05,.5],[1.05,.5]]){const t=i/n*2*PI,r=R-.004-abs(q)**2*fat*.42,o=add(w,kb.clone(),RUB,cos(t)*r,sin(t)*r,q*fat*.86);o.rotation.set(0,0,t+PI/2);o.rotateX(q>0?-a:a)}
 const L=[[-.5,.0],[-.46,-.012],[-.2,-.016],[0,-.02],[.2,-.016],[.46,-.012],[.5,0],[.46,.012],[0,.004],[-.46,.012],[-.5,0]];add(w,new T.LatheGeometry(L.map(([a,b])=>new T.Vector2(Rr+b,a*fat*1.5)),48),rim).rotation.x=PI/2;
 for(let i=0;i<32;i++){const a=i/32*2*PI,s=i%2?1:-1,b=a+(i%4<2?.42:-.42);const p=V(cos(a)*.036,sin(a)*.036,s*.042),q=V(cos(b)*(Rr-.014),sin(b)*(Rr-.014),s*.006),l=p.distanceTo(q),o=add(w,new T.CylinderGeometry(.0022,.0022,l,4),STE('#d9dee0'));o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(UP,q.sub(p).normalize())}
 cyl(w,ALU('#aeb5ba'),.026,.1,0,0,0);for(const z of[-1,1])cyl(w,ALU('#aeb5ba'),.043,.012,0,0,z*.044);
 const z=front?-.068:.07,Rd=front?.127:.115;add(w,new T.RingGeometry(Rd*.77,Rd,48,1),STE('#c4c8ca'),0,0,z);for(let i=0;i<5;i++){const a=i/5*2*PI;rod(w,.006,STE('#8b9094'),[cos(a)*.03,sin(a)*.03,z],[cos(a+.35)*Rd*.8,sin(a+.35)*Rd*.8,z])}
 for(let i=0;i<30;i++){const a=i/30*2*PI;cyl(w,BLA,.0045,.004,cos(a)*Rd*(i%2?.85:.93),sin(a)*Rd*(i%2?.85:.93),z,'z',.0045,6)}
 if(!front){add(w,new T.RingGeometry(.082,.112,48,1),ALU('#b9bfc4'),0,0,-.07);for(let i=0;i<48;i++){const a=i/48*2*PI;bx(w,ALU('#b9bfc4'),.007,.007,.004,cos(a)*.114,sin(a)*.114,-.07,a)}for(let i=0;i<6;i++){const a=i/6*2*PI;rod(w,.007,ALU('#b9bfc4'),[cos(a)*.035,sin(a)*.035,-.068],[cos(a)*.09,sin(a)*.09,-.07])}}
 bake(w);return w}

/* a, b : haut et bas des ouïes ; c, d : plaque latérale ; t : garde-boue arrière ; f : garde-boue avant */
const SHAPE={
 yamaha:{a:[[.46,.585,.095],[.66,.655,.118],[.92,.665,.17],[1.1,.63,.2],[1.17,.565,.2]],b:[[.5,.5,.115],[.62,.43,.14],[.76,.33,.165],[.9,.235,.175],[1.0,.255,.18]],u:.022,c:[[-.36,.6,.09],[-.1,.59,.125],[.14,.585,.13],[.4,.58,.105]],d:[[-.29,.5,.125],[-.1,.36,.165],[.12,.285,.17],[.31,.27,.135]],t:[[.3,.56,.08,.07],[.05,.585,.105,.085],[-.2,.6,.112,.085],[-.42,.625,.1,.065],[-.57,.645,.075,.035],[-.63,.65,.045,.012]],f:[[.98,.44,.045,.03],[1.1,.47,.075,.045],[1.26,.485,.088,.05],[1.48,.475,.083,.045],[1.68,.425,.066,.03],[1.8,.375,.035,.012]]},
 honda:{a:[[.44,.58,.095],[.66,.65,.12],[.9,.67,.17],[1.08,.655,.205],[1.2,.6,.21]],b:[[.47,.52,.11],[.64,.46,.145],[.82,.38,.18],[.98,.27,.195],[1.1,.33,.205]],u:.026,c:[[-.34,.595,.09],[-.1,.59,.125],[.14,.585,.13],[.38,.575,.105]],d:[[-.3,.53,.115],[-.12,.4,.16],[.1,.3,.17],[.33,.3,.135]],t:[[.3,.56,.08,.07],[.05,.585,.108,.09],[-.2,.598,.115,.085],[-.42,.612,.1,.06],[-.58,.625,.075,.03],[-.66,.63,.04,.01]],f:[[.98,.45,.045,.03],[1.1,.478,.08,.05],[1.28,.49,.09,.052],[1.5,.475,.082,.042],[1.7,.42,.06,.028],[1.83,.36,.03,.01]]},
 kawasaki:{a:[[.46,.59,.095],[.64,.66,.118],[.9,.675,.17],[1.09,.65,.2],[1.13,.6,.2]],b:[[.48,.5,.115],[.58,.4,.145],[.72,.29,.165],[.86,.2,.17],[1.02,.32,.19]],u:.014,c:[[-.38,.605,.085],[-.1,.595,.12],[.14,.585,.13],[.41,.58,.105]],d:[[-.26,.47,.13],[-.06,.34,.165],[.14,.27,.165],[.29,.25,.13]],t:[[.3,.56,.08,.07],[.05,.59,.1,.085],[-.2,.612,.108,.085],[-.42,.645,.098,.065],[-.56,.672,.08,.035],[-.62,.68,.055,.012]],f:[[.98,.44,.05,.03],[1.1,.47,.078,.045],[1.26,.488,.09,.05],[1.48,.482,.084,.045],[1.68,.44,.07,.03],[1.78,.4,.045,.014]]},
 suzuki:{a:[[.45,.58,.1],[.64,.655,.125],[.88,.685,.175],[1.09,.66,.21],[1.19,.58,.21]],b:[[.5,.49,.12],[.64,.4,.15],[.78,.31,.175],[.93,.25,.185],[1.09,.29,.195]],u:.034,c:[[-.35,.6,.09],[-.1,.592,.125],[.14,.585,.13],[.4,.58,.105]],d:[[-.31,.49,.12],[-.14,.35,.165],[.08,.27,.172],[.32,.26,.135]],t:[[.3,.56,.08,.07],[.05,.585,.108,.09],[-.2,.605,.114,.088],[-.42,.64,.1,.066],[-.55,.668,.078,.038],[-.61,.685,.05,.014]],f:[[.98,.44,.045,.03],[1.1,.47,.078,.048],[1.26,.488,.092,.055],[1.48,.48,.086,.05],[1.66,.435,.07,.034],[1.77,.39,.04,.014]]}};
function buildBike(b){
 const g=new T.Group(),c=colorsOf(b),t4=b.t4,al=b.frame=='alu',k=b.wb/1.46,R=.335,WB=1.46,by=b.brand,small=b.cc<100,SP=SHAPE[by];
 const LV_=std({map:livery(b),roughness:.33});LV_.userData.atlas=1;const PA=PLA(c.a),PB=PLA(c.b=='#1a3f9c'||c.b=='#16191b'?'#16191b':c.b),K=BLA,M=ALU(),fr=al?ALU('#c3c9cd'):SM('f',c.f,.38,.25);
 const S0=new T.Group();g.add(S0);
 const rearW=wheel2(R,.052,c.rim,false);g.add(rearW);
 // direction : incliné comme le vrai, tourne autour de l'axe de colonne
 const tilt=new T.Group(),fork=new T.Group(),F=new T.Group();tilt.position.set(1.055,.7,0);tilt.rotation.z=.47;g.add(tilt);tilt.add(fork);{const m=new T.Matrix4().makeRotationZ(.47).setPosition(1.055,.7,0).invert();m.decompose(F.position,F.quaternion,F.scale)}fork.add(F);const FF=new T.Group();F.add(FF);
 const frontW=wheel2(.345,.041,c.rim,true);frontW.position.set(WB,.01,0);F.add(frontW);
 // fourche inversée
 const fd=[-.445,.8955],fo=l=>[WB-.035+fd[0]*l,.01+fd[1]*l],fk=by=='honda'||(by=='kawasaki'&&b.cc>=125)?'#c9a24a':by=='suzuki'?'#b9bec2':'#aab0b5';
 for(const z of[-1,1]){const Z=z*.1,p=(l,r)=>[...fo(l),Z,r];tube(FF,STE('#dfe3e5'),[p(.02,.0235),p(.2,.0235),p(.42,.0235)],14,2);tube(FF,ALU(fk),[p(.36,.026),p(.39,.03),p(.6,.0305),p(.86,.0275)],16,3);tube(FF,K,[p(.352,.027),p(.372,.0315),p(.378,.0315)],14,2);tube(FF,ALU(z<0?'#c9302c':'#c9302c'),[p(.86,.016),p(.872,.016)],10,1);
  const[ax,ay]=fo(.0);bx(FF,M,.075,.085,.045,ax+.018,ay+.005,Z,.47);cyl(FF,STE(),.014,.03,WB,.01,z*.127);
  // protège-fourreau
  const f1=spl([[...fo(.0),.03],[...fo(.18),.036],[...fo(.36),.034],[...fo(.4),.02]]);add(FF,grid(16,8,(u,v)=>{const q=f1(u),a=(v-.5)*2.7;return[q[0]+cos(a)*q[2]+.004,q[1]+sin(.47)*cos(a)*q[2]*.5,Z+sin(a)*q[2]*1.05]}),PB)}
 cyl(FF,STE(),.011,.25,WB,.01,0);bx(FF,CAS('#b7a262'),.055,.075,.032,WB-.09,.09,-.078,.5);tube(FF,K,[[WB-.09,.12,-.09,.005],[1.33,.3,-.125,.005],[1.2,.6,-.12,.005],[1.02,.8,-.19,.005],[.95,.872,-.23,.005]],6,5);
 for(const l of[.56,.8]){const[x,y]=fo(l);const o=add(FF,new T.BoxGeometry(.105,.034,.27),l>.7?ALU('#a6adb2'):M,x-.02,y,0);o.rotation.z=.47;for(const z of[-1,1]){const q=cyl(FF,l>.7?ALU('#a6adb2'):M,.039,.036,x,y,z*.1,'y');q.rotation.z=.47;bolt(FF,x-.04,y+.012,z*.14)}}
 // guidon avec barre et mousse
 const G=[.915,.868,.36],bar=[[G[0]-.022,G[1]-.012,.405,.0112],[G[0],G[1],.31,.0112],[.965,.862,.205,.0112],[1.0,.79,.11,.0112],[1.008,.775,.05,.0112],[1.008,.775,0,.0112]];
 tube(FF,ALU(by=='yamaha'||by=='honda'?'#3a3f44':'#b4a06a'),[...bar,...bar.slice(0,-1).reverse().map(p=>[p[0],p[1],-p[2],p[3]])],10,5);
 tube(FF,STE('#8f9599'),[[.978,.846,.17,.007],[.978,.846,0,.007],[.978,.846,-.17,.007]],8,2);loft(FF,PLA(c.a),[[.95,.85,.0,.0,4],[.955,.85,.088,.022,5],[1.006,.85,.088,.022,5],[1.013,.85,0,0,4]],20);
 for(const z of[-1,1]){bx(FF,ALU('#a6adb2'),.045,.05,.03,1.008,.757,z*.05);
  tube(FF,RUB,[[G[0]-.024,G[1]-.0125,z*.412,.013],[G[0]-.022,G[1]-.012,z*.408,.0185],[G[0]-.018,G[1]-.01,z*.405,.0165],[G[0],G[1],z*.31,.0165],[G[0]+.002,G[1]+.001,z*.298,.021],[G[0]+.003,G[1]+.001,z*.294,.021]],14,3);for(let i=0;i<9;i++)add(FF,new T.TorusGeometry(.0168,.0016,5,14),RUB,G[0]-.017+i*.0017,G[1]-.0095+i*.001,z*(.4-i*.0105));
  // levier et son support
  bx(FF,M,.045,.026,.035,G[0]+.045,G[1]+.002,z*.262);tube(FF,ALU('#d4d9dc'),[[G[0]+.058,G[1]-.002,z*.255,.007],[G[0]+.078,G[1]-.006,z*.3,.0062],[G[0]+.074,G[1]-.012,z*.35,.0058],[G[0]+.06,G[1]-.016,z*.392,.006],[G[0]+.055,G[1]-.017,z*.4,.0085]],8,5)}
 loft(FF,CAS('#24282c'),[[G[0]-.01,G[1]+.03,0,0],[G[0]-.008,G[1]+.031,.03,.013,4],[G[0]+.05,G[1]+.03,.028,.013,4],[G[0]+.052,G[1]+.03,0,0]],14,.235); // maître-cylindre
 cyl(FF,CAS('#24282c'),.027,.035,G[0]+.004,G[1]+.001,.283);tube(FF,K,[[G[0]+.02,G[1]-.0,.27,.005],[1.06,.84,.18,.005],[1.12,.72,.09,.005],[1.0,.55,.06,.005]],6,5);tube(FF,K,[[G[0]+.06,G[1],-.255,.005],[1.08,.86,-.16,.005],[1.12,.72,-.09,.005],[.98,.5,-.07,.005]],6,5);bx(FF,SM('p','#c81d1d',.4,0),.014,.014,.02,G[0]+.012,G[1]+.02,-.27);
 // plaque frontale et garde-boue avant
 const PT=std({map:plateTex(b),roughness:.4}),pl=spl([[1.078,.885,.075,.02],[1.118,.8,.108,.035],[1.158,.68,.1,.04],[1.178,.6,.055,.03]]);add(FF,grid(14,10,(u,v)=>{const[x,y,w,d]=pl(u),q=v*2-1;return[x-d*q*q,y,-w*q]}),PT).geometry.attributes.uv.array.forEach((_,i,a)=>{if(i%2==0){const u=a[i],v=a[i+1];a[i]=v;a[i+1]=1-u}});
 add(FF,grid(14,10,(u,v)=>{const[x,y,w,d]=pl(u),q=v*2-1;return[x-.007-d*q*q,y,-w*q]}),K);
 sheet_(FF,PA,SP.f,14);
 bake(FF);
 // cadre
 for(const z of[-1,1]){if(al){tube(S0,fr,[[1.03,.68,z*.045,.036],[.9,.57,z*.105,.036],[.66,.4,z*.125,.034],[.43,.24,z*.115,.036],[.38,.06,z*.095,.034]],8,6).scale.set(1,1,1);panel(S0,fr,[[.44,.3,.13],[.7,.46,.142],[.98,.66,.09]],[[.41,.2,.13],[.72,.37,.142],[1.0,.57,.085]],.01,[z])}
  else{tube(S0,fr,[[1.02,.68,z*.03,.017],[.78,.56,z*.07,.016],[.46,.44,z*.09,.016],[.37,.24,z*.095,.018],[.38,.03,z*.09,.018]],10,6);tube(S0,fr,[[1.02,.58,z*.02,.016],[.8,.46,z*.06,.013],[.5,.4,z*.09,.013]],8,4)}
  tube(S0,fr,[[1.0,.55,z*.02,.018],[.93,.3,z*.05,.017],[.86,.0,z*.075,.016],[.74,-.09,z*.085,.015],[.5,-.085,z*.09,.015],[.38,.0,z*.09,.016]],10,6);
  tube(S0,al?M:fr,[[.42,.5,z*.08,.011],[.1,.52,z*.085,.011],[-.22,.55,z*.07,.01]],8,4);tube(S0,al?M:fr,[[.4,.26,z*.09,.01],[.1,.42,z*.09,.01],[-.16,.535,z*.075,.01]],8,4)}
 cyl(S0,fr,.036,.17,1.03,.62,0,'y').rotation.z=.47;
 // bras oscillant, chaîne, amortisseur
 for(const z of[-1,1]){loft(S0,M,[[-.075,0,0,.01],[-.07,0,.013,.026,5],[.0,.0,.014,.034,5],[.16,.035,.016,.034,5],[.34,.065,.02,.045,5],[.41,.07,.022,.035,4],[.42,.07,0,0]],14,z*.108);cyl(S0,STE(),.016,.024,0,0,z*.13);bx(S0,ALU('#9ea5aa'),.05,.04,.012,-.03,0,z*.122)}
 bx(S0,M,.09,.06,.2,.3,.06,0,.2);const ch=[];for(const[x0,y0,x1,y1]of[[0,.115,.47,.1],[.47,.035,0,-.115]])for(let i=0;i<26;i++)bx(S0,STE('#8d8468'),.0155,.011,.009,lerp(x0,x1,i/26),lerp(y0,y1,i/26)-(y1<0?sin(i/26*PI)*.012:0),-.07,atan2(y1-y0,x1-x0));cyl(S0,STE(),.035,.012,.48,.068,-.07);
 bx(S0,K,.13,.05,.03,.1,-.085,-.07);bx(S0,CAS('#b7a262'),.075,.05,.035,.09,.075,.078);
 tube(S0,ALU('#c3a24d'),[[.42,.5,0,.024],[.36,.3,0,.024]],14,2);{const p=[];for(let i=0;i<=54;i++){const u=i/54,a=u*8*2*PI;p.push([lerp(.41,.325,u)+cos(a)*.034,lerp(.44,.12,u),sin(a)*.036,.0058])}tube(S0,SM('p',c.s,.4,.1),p,7,2)}cyl(S0,CAS('#b0905a'),.02,.13,.48,.43,.06,'y').rotation.z=.5;
 // moteur
 const cs=CAS(by=='kawasaki'||by=='honda'?'#6f6a5c':'#8b9196'),cs2=CAS(by=='kawasaki'?'#7d7461':'#9aa1a6'),e=small?.86:1,ty=.03;
 loft(S0,cs,[[.42,ty+.03,0,0],[.425,ty+.03,.07,.07,4],[.5,ty+.04,.09,.115,3.2],[.62,ty+.02,.095,.12,3.2],[.74,ty,.088,.1,3],[.8,ty+.0,.06,.06,3],[.805,ty,0,0]],22);
 const cover=(x,y,r,z,w,m)=>{cyl(S0,m,r,w,x,y,z,'z',r*.93,28);for(let i=0;i<6;i++){const a=i/6*2*PI+.3;bolt(S0,x+cos(a)*r*.88,y+sin(a)*r*.88,z+Math.sign(z)*w*.5,.006)}};
 cover(.55,.055,.088,.1,.045,cs2);cover(.7,.01,.05,.095,.035,cs2);cover(.7,.02,.066,-.095,.035,cs2);cover(.5,.07,.045,-.09,.03,K);
 const cy=[.69,.1],hd=t4?.44:.39;{const u=[-.1,.995];tube(S0,cs2,[[.69,.1,0,.075*e],[.68,.2,0,.074*e]],20,2);bx(S0,cs2,.13*e,hd-.2,.13*e,.672,(hd+.17)/2,0,.1);for(let i=0;i<(t4?2:5);i++)bx(S0,cs2,.142*e,.006,.142*e,.68-i*.004,.2+i*.032,0,.1);
  if(t4){bx(S0,cs2,.17,.09,.15,.655,hd+.005,0,.1);loft(S0,SM('c',by=='kawasaki'||by=='yamaha'?'#25292c':'#7b2a24',.5,.5),[[.56,hd+.07,0,0],[.565,hd+.07,.075,.022,4],[.73,hd+.055,.075,.022,4],[.74,hd+.055,0,0]],16)}
  else{cyl(S0,cs2,.066*e,.035,.655,hd,0,'y').rotation.z=.1;cyl(S0,K,.012,.05,.65,hd+.035,0,'y');tube(S0,RUB,[[.648,hd+.055,0,.007],[.6,hd+.09,.01,.004],[.52,.42,.02,.004]],6,4);bx(S0,cs,.05,.07,.07,.76,.3,0,.1)}}
 tube(S0,RUB,[[.62,.24,0,.03],[.56,.27,0,.03]],12,2);bx(S0,CAS('#b9bdc0'),.07,.1,.07,.52,.29,0,.12);tube(S0,RUB,[[.49,.3,0,.032],[.4,.36,0,.036],[.3,.38,0,.05]],12,3);
 for(const z of[-1,1])tube(S0,RUB,[[.66,hd+.02,z*.04,.011],[.76,hd+.08,z*.08,.011],[.86,.5,z*.11,.011]],8,4);
 // pédales, kick, repose-pieds
 for(const z of[-1,1]){rod(S0,.011,STE('#777d82'),[.395,-.045,z*.1],[.385,-.045,z*.14]);bx(S0,STE('#8c9296'),.05,.012,.095,.385,-.04,z*.185);for(let i=0;i<7;i++)for(const q of[-1,1])bx(S0,STE('#a5abb0'),.006,.012,.004,.385+q*.022,-.03,z*(.145+i*.0135))}
 tube(S0,STE('#a5abb0'),[[.46,.07,.13,.009],[.43,.2,.16,.009],[.4,.3,.15,.01]],8,3);bx(S0,STE('#8c9296'),.022,.022,.05,.4,.305,.165);tube(S0,STE('#a5abb0'),[[.42,-.05,.12,.007],[.53,-.03,.14,.007],[.6,-.02,.145,.009]],8,3);tube(S0,STE('#a5abb0'),[[.49,.0,-.12,.007],[.58,.0,-.14,.007],[.59,.005,-.165,.01]],8,3);
 bx(S0,K,.36,.012,.17,.62,-.115,0);
 // échappement
 const pipe=STE(by=='suzuki'?'#6f665a':'#a9a294');
 if(!t4){const q=small?.86:1;tube(S0,pipe,[[.74,.3,0,.024*q],[.86,.3,.02,.027*q],[.95,.2,.05,.036*q],[.95,.07,.075,.047*q],[.87,.0,.11,.058*q],[.75,.07,.15,.061*q],[.65,.2,.165,.056*q],[.54,.33,.155,.044*q],[.42,.4,.135,.024*q],[.28,.42,.1,.018],[.12,.42,.095,.016]],18,7);
  tube(S0,ALU('#cfd4d7'),[[.14,.42,.095,.02],[.12,.421,.096,.035],[-.05,.445,.1,.037],[-.36,.505,.115,.037],[-.375,.508,.115,.028]],18,5);tube(S0,K,[[-.37,.506,.115,.013],[-.42,.52,.115,.012]],10,2)}
 else{const ti=STE('#a08d78');tube(S0,ti,[[.74,.36,.03,.022],[.86,.34,.05,.022],[.9,.22,.085,.023],[.82,.12,.13,.023],[.66,.15,.15,.023],[.5,.26,.145,.024],[.32,.36,.13,.025],[.2,.4,.13,.026]],14,7);tube(S0,ALU('#c5cace'),[[.24,.395,.11,.026],[.21,.4,.108,.045],[-.02,.435,.115,.05],[-.34,.49,.125,.052],[-.38,.498,.125,.032]],18,5);tube(S0,K,[[-.37,.496,.125,.02],[-.42,.505,.125,.018]],10,2)}
 // radiateurs
 for(const z of[-1,1]){bx(S0,K,.04,.26,.085,.9,.44,z*.125,.2);for(let i=0;i<9;i++)bx(S0,SM('p','#0d0f10',.7,0),.05,.006,.092,.905-i*.0052+.02,.33+i*.027,z*.125,.2)}
 // plastiques et selle
 
 loft(S0,LV_,[[.42,.55,0,0],[.44,.55,.07,.05,3],[.6,.58,.1,.075,2.8],[.78,.6,.115,.08,2.8],[.93,.61,.1,.06,2.6],[1.0,.61,.05,.03,2.4],[1.01,.61,0,0]],24);cyl(S0,ALU('#c5cace'),.032,.03,.83,.69,0,'y');tube(S0,RUB,[[.83,.7,0,.006],[.9,.75,.01,.004],[.98,.77,0,.004]],6,3);
 panel(S0,LV_,SP.a,SP.b,SP.u);
 panel(S0,LV_,SP.c,SP.d,.018);
 sheet_(S0,PA,SP.t,14);
 loft(S0,SM('r','#1a1c1e',.85,0),[[-.24,.6,0,0],[-.235,.602,.07,.022,3],[-.05,.605,.09,.034,2.8],[.16,.6,.088,.04,2.8],[.36,.605,.08,.042,2.8],[.54,.64,.068,.04,2.6],[.68,.675,.055,.026,2.4],[.74,.69,.03,.01,2.4],[.745,.69,0,0]],20);
 bake(S0);
 g.scale.setScalar(k);const s=v=>V(v[0]*k,v[1]*k,v[2]*k),tl=[-.62,.615],tr=Math.hypot(...tl)*k,ta=atan2(tl[1],tl[0]);
 return{g,fork,rearW,frontW,R:R*k,WB:WB*k,grip:s([G[0]-.008,G[1]-.004,.352]),peg:s([.385,-.03,.17]),hip:V(.2*k,.73*k+.02,0),seat:s([.05,.64,0]),tr,ta,scrape:PI+asin(R*k/tr)-ta,k,own:[LV_,PT],piv:1.055*k}}

/* ---------- pilote : origine à la hanche ---------- */
const rider=new T.Group(),torso=new T.Group(),headG=new T.Group();rider.add(torso);
const CLN=surf(256,3.2,(u,v)=>{const w=fb(u,v,3,3,4),k=1-abs(fb(u+w*.25,v,4,4,8)-.5)*2;return[k*k*.8+vn(u*128,v*128,128,1)*.05,255,255,255,1]}).normalMap;CLN.repeat.set(1.6,1.6);
const cloth=(h,r=.85)=>std({color:h,roughness:r,normalMap:CLN,normalScale:new T.Vector2(.75,.75)}),SUIT=cloth('#ffffff'),SLV=cloth('#1657d0'),HELM=std({roughness:.18,metalness:.05}),GOG=std({color:'#20282d',roughness:.12,metalness:.6}),GLV=cloth('#20282d',.7),PANT=cloth('#1c2126'),ACC=std({color:'#f0284a',roughness:.4}),BOOT=std({color:'#e9e9e6',roughness:.45}),SOLE=std({color:'#15181b',roughness:.9});
let peak=new T.Group(),chin=new T.Group();
{// torse : sections montées le long de y
 const f=spl([[0,-.06,.1,.12],[.005,.02,.115,.15],[.01,.14,.115,.15],[.015,.28,.128,.178],[.015,.4,.128,.2],[.02,.47,.105,.185],[.035,.525,.07,.11],[.045,.56,.055,.06]]);add(torso,seam(grid(30,24,(u,v)=>{const[x,y,d,w]=f(u),a=v*2*PI;return[x-cos(a)*d*(cos(a)>0?.95:1),y,-sin(a)*w]}),30,24),SUIT);
 add(torso,new T.CylinderGeometry(.052,.06,.1,14),PANT,.05,.575,0);for(const z of[-1,1]){const s=add(torso,new T.SphereGeometry(.075,16,12),SLV,.015,.44,z*.185);s.scale.set(1,1,.9)}
 headG.position.set(.07,.69,0);torso.add(headG);const h=headG;
 // casque : coque ouverte devant
 const sh=add(h,grid(34,26,(u,v)=>{const a=(u-.5)*2*PI,p=v*PI*.86,r=.149*(1+.05*cos(a)*sin(p));let x=-cos(a)*sin(p)*r*1.1,y=cos(p)*r*1.04,z=sin(a)*sin(p)*r*.94;const fr=clamp((x-.055)/.05,0,1)*clamp((.075-y)/.03,0,1)*clamp((y+.1)/.02,0,1);return[x-fr*.05,y,z]}),HELM);
 const vis=add(h,grid(14,8,(u,v)=>{const a=(u-.5)*2.1,y=lerp(-.05,.058,v),r=.146-.35*(y-.004)**2;return[cos(a)*r*1.03,y,sin(a)*r*.9]}),GOG);for(const s of[-1,1])tube(h,ACC,[-1,-.6,0,.6,1].map(q=>[cos(q*1.05)*.151,s*.055+.004-abs(q)**3*s*.012,sin(q*1.05)*.135,.009]),8,5);
 const st=add(h,grid(24,2,(u,v)=>{const a=1.0+u*(2*PI-2.0);return[cos(a)*.166,lerp(-.018,.024,v),sin(a)*.1435]}),ACC);
 panel(chin,HELM,[[.07,-.055,.125],[.14,-.06,.1],[.195,-.075,.05],[.205,-.078,0]],[[.05,-.135,.105],[.13,-.145,.085],[.18,-.135,.045],[.19,-.133,0]],.008);bx(chin,SOLE,.012,.028,.06,.2,-.105,0);h.add(chin);
 const pk=spl([[-.03,.138,.1,.05],[.06,.15,.108,.04],[.17,.168,.1,.024],[.29,.178,.07,.012],[.305,.178,.055,.01]]);add(peak,grid(16,10,(u,v)=>{const[x,y,w,d]=pk(u),q=v*2-1;return[x,y-d*q*q,w*q]}),HELM).geometry.attributes.uv.array.fill(.02);h.add(peak);
 const hp=add(rider,new T.SphereGeometry(.15,18,14),PANT);hp.scale.set(1,.85,1.12)}
const hand=z=>{const h=new T.Group();loft(h,GLV,[[-.052,.012,0,0],[-.05,.012,.03,.014,3],[-.025,.017,.042,.02,3],[.0,.024,.045,.016,3],[.012,.022,.04,.008,3],[.014,.022,0,0]],14);for(let i=0;i<4;i++){const q=(i-1.5)*.021;tube(h,GLV,[[.004,.026,q,.0105],[.03,.016,q,.0112],[.034,-.008,q,.0108],[.016,-.024,q,.01],[-.004,-.022,q,.009]],8,3);bx(h,ACC,.018,.005,.013,.012,.036,q)}tube(h,GLV,[[-.03,.008,-z*.035,.013],[-.014,-.012,-z*.052,.012],[.008,-.02,-z*.045,.011]],8,3);tube(h,GLV,[[-.045,.012,0,.028],[-.075,.012,0,.03]],12,2);bake(h);rider.add(h);return h};
const boot=()=>{const b=new T.Group();loft(b,BOOT,[[-.1,-.03,0,0],[-.098,-.03,.034,.04,3],[-.05,-.02,.042,.055,3],[.03,-.035,.046,.045,3],[.12,-.05,.045,.03,3],[.165,-.055,.03,.022,3],[.172,-.055,0,0]],14);loft(b,SOLE,[[-.105,-.078,0,0],[-.1,-.078,.036,.012,4],[.03,-.082,.048,.012,4],[.13,-.08,.046,.012,4],[.175,-.076,0,0]],12);bake(b);rider.add(b);return b};
const arms=[-1,1].map(z=>({z,u:limb(rider,.058,SLV,.05),f:limb(rider,.05,SLV,.034),h:hand(z)}));
/* membres modelés : profil tourné au lieu d'un simple cylindre */
const shape=(o,...p)=>{o.geometry=new T.LatheGeometry([[0,-.5],...p,[0,.5]].map(([r,y])=>new T.Vector2(r,y)),18)};for(const a of arms){shape(a.u,[.05,-.5],[.074,-.42],[.071,-.2],[.063,.1],[.056,.36],[.05,.5]);shape(a.f,[.046,-.5],[.056,-.36],[.053,-.1],[.042,.28],[.036,.46],[.03,.5])}
const legs=[-1,1].map(z=>({z,u:limb(rider,.09,PANT,.068),f:limb(rider,.066,PANT,.055),b:limb(rider,.052,BOOT,.066),h:boot(),kn:add(rider,new T.SphereGeometry(.069,14,10),PANT)}));
for(const l of legs){shape(l.u,[.08,-.5],[.104,-.38],[.1,-.12],[.083,.24],[.072,.46],[.06,.5]);shape(l.f,[.066,-.5],[.074,-.32],[.066,0],[.056,.4],[.05,.5]);shape(l.b,[.05,-.5],[.07,-.46],[.073,-.2],[.061,.2],[.062,.46],[.05,.5])}
const va=V(0,0,0),vb=V(0,0,0),ve=V(0,0,0),vd=V(0,0,0),goal=V(0,0,0);
function ik(u,f,a,b,l1,l2,bend){vd.subVectors(b,a);const d=vd.length()||.001,x=clamp((d*d+l1*l1-l2*l2)/(2*d),0,d);vd.multiplyScalar(1/d);const h=sqrt(max(.0005,l1*l1-x*x));bend.addScaledVector(vd,-bend.dot(vd)).normalize();ve.copy(a).addScaledVector(vd,x).addScaledVector(bend,h);u.set(a,ve);f.set(ve,b);return ve}
let RIG,wt={stand:0,hand:0,leg:0,drag:0};
/* back : -1 (avant) à 1 (arrière) ; th : angle de la moto ; sr : angle du guidon */
function pose(back,th,t,sr=0){const k=RIG,s=wt.stand,c=back*.5+.5;
 const hx=lerp(k.hip.x-.2*max(0,back)*k.k+.05*max(0,-back),k.seat.x-.02,s),hy=lerp(k.hip.y+.05-.03*back,k.seat.y+.42,s)-.12*wt.drag;
 rider.position.set(hx,hy,-.16*wt.drag+.05*wt.leg);
 let a=-lerp(.72,.04,c)-th*.32-(1-k.k)*.5;a=lerp(a,-1.12,s);a=lerp(a,-.1,wt.hand*.35);torso.rotation.set(-.55*wt.drag,0,a);headG.rotation.z=clamp(-a-th*.62,-.9,.9);
 for(const r of arms){va.set(.04*cos(a)-.45*sin(a),.04*sin(a)+.45*cos(a),r.z*.2);va.y-=.12*wt.drag;va.z-=.2*wt.drag;
  vb.copy(k.grip);vb.z*=r.z;vb.x+=vb.z*sin(sr);vb.sub(rider.position);let off=0;
  if(r.z<0){off=max(wt.hand,wt.drag);goal.set(-.12+sin(t*5)*.06,.98,-.42);vb.lerp(goal,wt.hand);
   const wx=-.62,wy=-k.R+.05,ct=cos(-th),st=sin(-th);goal.set(wx*ct-wy*st,wx*st+wy*ct,-.52).sub(rider.position);vb.lerp(goal,wt.drag)}
  r.h.position.copy(vb);const el=vd.set(-.15,-.35,r.z*1).clone();goal.copy(vb);goal.x-=.075*(1-off);goal.y+=.014*(1-off);ik(r.u,r.f,va,goal,.32,.31,el);r.h.rotation.set(0,sr,lerp(-.15,-1.2,off))}
 for(const r of legs){va.set(0,-.02,r.z*.09);vb.copy(k.peg);vb.z*=r.z;vb.y+=.085;goal.set(k.seat.x+.06,k.seat.y+.12,r.z*.1);vb.lerp(goal,s);vb.sub(rider.position);
  if(r.z>0){goal.set(.18,.02,.82);vb.lerp(goal,wt.leg)}
  const kn=ik(r.u,r.f,va,vb,.43,.42,vd.set(1,.45,r.z*.35).clone());r.kn.position.copy(kn);r.kn.position.x+=.012;tm2.copy(kn).lerp(vb,.35);r.b.set(tm2,vb);r.h.position.copy(vb)}}
/* maillot et casque dessinés selon les choix */
const DARK=c=>['blanc','jaune'].includes(c)?'#15181b':'#ffffff';let dk='';
function dress(){const w=save.wear,c1=COL[w.suit],c2=DARK(w.suit),h1=COL[w.helm],h2=colorsOf(BK()).a,key=[w.suit,w.kit,w.helm,w.deco,h2,save.num,save.pseudo].join();SLV.color.copy(C(c1));GOG.color.copy(C(COL[w.gog]));GLV.color.copy(C(COL[w.glv]));ACC.color.copy(C(h2));peak.visible=chin.visible=w.style=='cross';if(w.style!='cross')chin.visible=true;
 if(key==dk)return;dk=key;SUIT.map?.dispose();HELM.map?.dispose();
 // u : bas vers haut du torse, v : tour (0 = dos)
 SUIT.map=tex(512,512,(x,W,H)=>{x.fillStyle=c1;x.fillRect(0,0,W,H);x.fillStyle=c2;x.globalAlpha=.9;
  if(w.kit=='bandes')for(const q of[90,130,400])x.fillRect(q,0,q==400?16:24,H);if(w.kit=='eclair'){x.beginPath();for(let i=0;i<=16;i++)x.lineTo(i%2?150:80,i*32);for(let i=16;i>=0;i--)x.lineTo(i%2?190:120,i*32);x.fill()}if(w.kit=='damier')for(let i=0;i<5;i++)for(let j=0;j<16;j++)if((i+j)%2)x.fillRect(40+i*32,j*32,32,32);
  x.globalAlpha=1;for(const v of[0,H]){x.save();x.translate(270,v);x.rotate(PI/2);x.textAlign='center';x.textBaseline='middle';x.fillStyle=c2;x.font=`800 120px ${FN}`;x.fillText(save.num||'7',0,30);x.font=`800 44px ${FN}`;x.fillText((save.pseudo||'').toUpperCase(),0,-62);x.restore()}});
 HELM.map=tex(512,512,(x,W,H)=>{x.fillStyle=h1;x.fillRect(0,0,W,H);x.fillStyle=h2;
  if(w.deco=='course'){x.fillRect(0,300,W,34);x.fillRect(0,346,W,10);for(const q of[0,W])x.fillRect(q-26,0,52,H);x.fillRect(W/2-26,0,52,H)}
  if(w.deco=='flamme')for(let i=0;i<12;i++){x.beginPath();x.moveTo(i*44,H);x.quadraticCurveTo(i*44-10,300,i*44+30,170+(i%3)*50);x.quadraticCurveTo(i*44+26,330,i*44+54,H);x.fill()}
  if(w.deco=='etoile')for(let n=0;n<14;n++){const X=20+n*38,Y=n%2?170:290;x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?11:26;x.lineTo(X+sin(a)*r,Y-cos(a)*r)}x.fill()}});
 SUIT.needsUpdate=HELM.needsUpdate=true}
const paintOf=b=>save.paint[b.id]??0;
