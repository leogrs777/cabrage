// Suspensions et chaîne : bras oscillant, amortisseur, fourche qui coulisse, chaîne maillon par maillon
// cotes en mètres depuis le sol : piv = axe du bras, a/b = attaches de l'amortisseur, c = pignon, r1/r2 = couronne/pignon, z = côté, pas = pas de chaîne
const SUSP={yz125_2026:{piv:[.54,.445],a:[.52,.775],b:[.405,.405],c:[.585,.452],r1:.0985,r2:.027,z:-.066,pas:.0127,h:.0045,col:'chaine',av:.17,ar:.12},
 dragster:{piv:[.60,.342],a:[.56,.50],b:[.40,.42],c:[.65,.375],r1:.1112,r2:.042,z:.186,pas:.01588,h:.0070,av:.05,ar:.012},
 s1000rr:{piv:[.610,.421],a:[.442,.615],b:[.471,.431],c:[.590,.421],r1:.1137,r2:.036,z:-.088,pas:.01588,h:.0062,av:.06,ar:.05},
 r1:{piv:[.557,.405],a:[.500,.64],b:[.380,.385],c:[.557,.405],r1:.1036,r2:.036,z:-.088,pas:.01588,h:.0062,av:.06,ar:.05},
 xt500:{piv:[.365,.370],a:[.248,.618],b:[.0645,.384],c:[.4586,.370],r1:.1112,r2:.032,z:-.088,pas:.01588,h:.0060,av:.14,ar:.11},
 grom:{piv:[.429,.331],a:[.341,.510],b:[.283,.338],c:[.507,.320],r1:.0859,r2:.030,z:-.088,pas:.01588,h:.0055,av:.07,ar:.07},
 h2:{piv:[.570,.410],a:[.505,.66],b:[.420,.40],c:[.570,.420],r1:.1112,r2:.036,z:-.088,pas:.01588,h:.0062,av:.06,ar:.05},
 z900:{piv:[.565,.405],a:[.573,.585],b:[.354,.5345],c:[.601,.380],r1:.1112,r2:.036,z:-.088,pas:.01588,h:.0062,av:.07,ar:.06},
 yfz450r:{piv:[.47,.335],a:[.50,.69],b:[.385,.35],c:[.590,.355],r1:.096,r2:.034,z:-.088,pas:.01588,h:.0062,av:.13,ar:.13},
 dt50:{piv:[.483,.490],a:[.355,.723],b:[.281,.430],c:[.551,.4645],r1:.1163,r2:.030,z:-.088,pas:.01588,h:.0060,av:.12,ar:.12},
 m103:{piv:[.260,.284],a:[.126,.616],b:[.012,.319],c:[.409,.292],r1:.1036,r2:.026,z:-.088,pas:.01588,h:.0050,av:.06,ar:.05},
 tmax:{piv:[.50,.3],a:[.33,.44],b:[.23,.34],av:.09,ar:.08},
 xadv:{piv:[.49,.382],a:[.42,.60],b:[.36,.40],c:[.525,.3715],r1:.0960,r2:.033,z:-.088,pas:.01588,h:.0062,av:.10,ar:.09},
 varg:{piv:[0.519,0.4445],a:[0.4953,0.8371],b:[0.4831,0.5024],c:[0.519,0.4445],r1:.1213,r2:.032,z:-.088,pas:.01588,h:.0055,col:'or_c',av:.14,ar:.13},
 panigale:{piv:[.590,.440],a:[.613,.644],b:[.417,.567],c:[.613,.476],r1:.1036,r2:.036,z:-.088,pas:.01588,h:.0062,av:.06,ar:.05},
 tenere:{piv:[.585,.405],a:[.52,.70],b:[.44,.42],c:[.60,.42],r1:.1163,r2:.036,z:-.088,pas:.01588,h:.0062,av:.12,ar:.10},
 tracer:{piv:[.561,.394],a:[.545,.56],b:[.31,.47],c:[.561,.405],r1:.1087,r2:.036,z:-.088,pas:.01588,h:.0062,av:.07,ar:.06},
 gs1250:{piv:[.573,.433],a:[.455,.690],b:[.405,.400],av:.10,ar:.09},
 surron:{piv:[.445,.43],a:[.50,.668],b:[.352,.508],c:[.437,.435],r1:.1213,r2:.030,z:.058,pas:.01588,h:.0055,col:'or_c',av:.11,ar:.10},
 mt07:{piv:[.515,.394],a:[.50,.56],b:[.27,.47],c:[.515,.405],r1:.1087,r2:.036,z:-.088,pas:.01588,h:.0062,av:.065,ar:.06},
 smcr:{piv:[.614,.403],a:[.500,.71],b:[.464,.42],c:[.60,.385],r1:.1062,r2:.036,z:-.088,pas:.01588,h:.0062,av:.11,ar:.11},
 stunt:{piv:[.44,.30],a:[.1005,.590],b:[.075,.345],av:.07,ar:.06},
 booster:{piv:[.44,.262],a:[.128,.545],b:[.045,.315],av:.06,ar:.06},
 raptor:{piv:[.50,.335],a:[.56,.69],b:[.415,.35],c:[.590,.360],r1:.096,r2:.034,z:-.088,pas:.01588,h:.0062,av:.12,ar:.12},
 banshee:{piv:[.50,.330],a:[.545,.66],b:[.405,.35],c:[.580,.350],r1:.096,r2:.034,z:-.088,pas:.01588,h:.0062,av:.11,ar:.11},
 zip:{piv:[.42,.275],a:[.0624,.4656],b:[.045,.315],av:.055,ar:.055}};
const enchaine=(m,cle,f)=>{const old=m.onBeforeCompile,k=m.customProgramCacheKey?m.customProgramCacheKey():String(old);m.onBeforeCompile=function(s,r){old&&old.call(this,s,r);f(s)};m.customProgramCacheKey=()=>k+cle;return m};
/* poids de coulissement des pièces de fourche : 1 = bas de fourche, 0 = haut, entre les deux = durites */
function poidsFourche(p,ax,ay,an){const g=geoOf(p);if(g.attributes.sus)return g;const P=g.attributes.position,I=g.index.array,n=P.count,par=new Int32Array(n),tr=i=>{while(par[i]!=i)i=par[i]=par[par[i]];return i},dx=-sin(an),dy=cos(an),l=new Float32Array(n),vu=new Map;
 for(let i=0;i<n;i++){par[i]=i;l[i]=(P.getX(i)-ax)*dx+(P.getY(i)-ay)*dy}for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*8e3)+'_'+Math.round(P.getY(i)*8e3)+'_'+Math.round(P.getZ(i)*8e3),j=vu.get(k);j===undefined?vu.set(k,i):par[tr(i)]=tr(j)}
 for(let i=0;i<I.length;i+=3){const a=tr(I[i]);par[tr(I[i+1])]=a;par[tr(I[i+2])]=a}const lo=new Float32Array(n).fill(9),hi=new Float32Array(n).fill(-9);for(let i=0;i<n;i++){const r=tr(i);lo[r]=min(lo[r],l[i]);hi[r]=max(hi[r],l[i])}
 const w=new Float32Array(n);for(let i=0;i<n;i++){const r=tr(i);w[i]=hi[r]<.5?1:lo[r]<.22?1-T.MathUtils.smoothstep(l[i],.2,.55):0}g.setAttribute('sus',new T.BufferAttribute(w,1));return g}
const matFourche=(m,u)=>{const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;return enchaine(c,'fo',s=>{s.uniforms.uFo=u;s.vertexShader='attribute float sus;uniform vec3 uFo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=uFo*sus;')})};
/* chaîne : chaque sommet connaît sa place le long du trajet ; le trajet se recalcule quand le bras bouge */
function chaine(s,R0,col){const y=s.c[1]-R0,D0=Math.hypot(s.c[0],y),q=s.r1-s.r2,ac=Math.acos(q/D0),L=2*Math.sqrt(D0*D0-q*q)+s.r2*2*ac+s.r1*(2*PI-2*ac),n=Math.round(L/s.pas/2)*2,h=s.h,p=1/n,aS=[],aN=[],pz=[],no=[],id=[];
 const O=TOUCH?[[-.28,.0],[0,1],[.5,.62],[1,1],[1.28,0],[1,-1],[.5,-.62],[0,-1]]:[[-.36,0],[-.24,.72],[.04,1],[.3,.72],[.5,.62],[.7,.72],[.96,1],[1.24,.72],[1.36,0],[1.24,-.72],[.96,-1],[.7,-.72],[.5,-.62],[.3,-.72],[.04,-1],[-.24,-.72]],sm=(S,N,z,nx,ny,nz)=>{aS.push(S);aN.push(N);pz.push(z);no.push(nx,ny,nz);return aS.length-1};
 for(let i=0;i<n;i++){const ze=i%2?h*1.16:h*.80,e=h*.30;for(const c of[-1,1]){const z=s.z+c*ze,z2=z+c*e,F=O.map(([a,b])=>sm((i+a)*p,b*h,z2,0,0,c));for(let k=1;k<F.length-1;k++)c>0?id.push(F[0],F[k+1],F[k]):id.push(F[0],F[k],F[k+1]);
   O.forEach(([a,b],k)=>{const[a2,b2]=O[(k+1)%O.length],tx=(b-b2)*-1*h,ty=(a2-a)*s.pas,m=Math.hypot(tx,ty)||1,nx=(b2-b)*h/m*-1,ny=(a2-a)*s.pas/m,A=sm((i+a)*p,b*h,z,nx,ny,0),B=sm((i+a2)*p,b2*h,z,nx,ny,0),C_=sm((i+a2)*p,b2*h,z2,nx,ny,0),E=sm((i+a)*p,b*h,z2,nx,ny,0);id.push(A,B,C_,A,C_,E)})}
  for(let k=0;k<5;k++){const a=k/5*2*PI,b=(k+1)/5*2*PI,r=h*.72,g=t=>[(i+cos(t)*r/s.pas)*p,sin(t)*r],[s0,n0]=g(a),[s1,n1]=g(b),m=(a+b)/2,A=sm(s0,n0,s.z-h*.8,cos(m),sin(m),0),B=sm(s1,n1,s.z-h*.8,cos(m),sin(m),0),C_=sm(s1,n1,s.z+h*.8,cos(m),sin(m),0),E=sm(s0,n0,s.z+h*.8,cos(m),sin(m),0);id.push(A,B,C_,A,C_,E)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(aS.flatMap((S,i)=>[S,aN[i],pz[i]]),3));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setIndex(id);
 const u={c1:{value:V(0,0,s.r1)},c2:{value:V(s.c[0],y,s.r2)},ph:{value:0}},m=new T.MeshStandardMaterial({color:C(col.col),roughness:min(.45,col.rough||.4),metalness:max(.7,col.metal||.7),side:T.DoubleSide,envMapIntensity:1.1});
 enchaine(m,'chn',S=>{Object.assign(S.uniforms,{uC1:u.c1,uC2:u.c2,uPh:u.ph});S.vertexShader=`uniform vec3 uC1,uC2;uniform float uPh;
vec4 trajet(float t){vec2 d=uC2.xy-uC1.xy;float D=length(d),q=uC1.z-uC2.z,a=atan(d.y,d.x),c=acos(q/D),T=sqrt(D*D-q*q),A=uC2.z*2.*c,B=uC1.z*(6.2831853-2.*c),s=fract(t)*(2.*T+A+B);vec2 nu=vec2(cos(a+c),sin(a+c)),nl=vec2(cos(a-c),sin(a-c));
if(s<T)return vec4(mix(uC1.xy+uC1.z*nu,uC2.xy+uC2.z*nu,s/T),nu);s-=T;if(s<A){float f=a+c-s/uC2.z;vec2 n=vec2(cos(f),sin(f));return vec4(uC2.xy+uC2.z*n,n);}s-=A;if(s<T)return vec4(mix(uC2.xy+uC2.z*nl,uC1.xy+uC1.z*nl,s/T),nl);s-=T;float f=a-c-s/uC1.z;vec2 n=vec2(cos(f),sin(f));return vec4(uC1.xy+uC1.z*n,n);}
`+S.vertexShader.replace('#include <beginnormal_vertex>','vec4 tj=trajet(position.x+uPh);vec3 objectNormal=vec3(vec2(tj.w,-tj.z)*normal.x+tj.zw*normal.y,normal.z);').replace('#include <begin_vertex>','vec3 transformed=vec3(tj.xy+tj.zw*position.y,position.z);')});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.u=u;o.L=L;return o}
/* appelé à la construction de la moto : range les pièces mobiles */
function monteSusp(n,D_,g,F,rearW,frontW,X0,an,kx,sy,mats){const s=SUSP[n]||SUSP.yz125_2026,R0=D_.R||.332,P=[s.piv[0]*kx,(s.piv[1]-R0)*sy],bras=new T.Group(),ress=new T.Group(),A=[s.a[0]*kx,(s.a[1]-R0)*sy],B=[s.b[0]*kx,(s.b[1]-R0)*sy];bras.position.set(P[0],P[1],0);ress.position.set(A[0],A[1],0);g.add(bras,ress);
 const at=atan2(B[1]-A[1],B[0]-A[0]),L0=Math.hypot(B[0]-A[0],B[1]-A[1]),ax=new T.Group();ress.rotation.z=at;ress.add(ax);ax.rotation.z=-at;const u={value:V(0,0,0)},cst={s,P,A,B,L0,at,bras,ress,ax,rearW,frontW,X0,yf:D_.RF-R0,d:[-sin(an),cos(an)],u,sy,ch:null};
 if(s.c){const c=chaine({...s,c:[s.c[0]*kx,(s.c[1]-R0)*sy+R0]},R0,D_.mats[s.col]||{col:'#8d8f90',rough:.35,metal:.85});g.add(c);cst.ch=c}return cst}
const SU={f:0,r:0,vf:0,vr:0};
function poseSusp(q,f,r){const P=q.P,L=Math.hypot(P[0],P[1]),fi=-asin(clamp(r/P[0],-.5,.5)),c=cos(fi),s=sin(fi),rx=P[0]-(P[0]*c-P[1]*s),ry=P[1]-(P[0]*s+P[1]*c);q.bras.rotation.z=fi;q.rearW.position.set(rx,ry,0);q.frontW.position.set(q.X0+q.d[0]*f,q.yf+q.d[1]*f,0);q.u.value.set(q.d[0]*f,q.d[1]*f/q.sy,0);
 const bx=q.B[0]-P[0],by=q.B[1]-P[1],nx=P[0]+bx*c-by*s-q.A[0],ny=P[1]+bx*s+by*c-q.A[1];q.ress.scale.x=Math.hypot(nx,ny)/q.L0;q.ress.rotation.z=atan2(ny,nx);if(q.ch)q.ch.u.c1.value.set(rx,ry,q.s.r1)}
/* mouvement : freinage, accélération, réception, bosses ; la roue levée se détend */
function susp(dt,home,cr){const q=RIG.sus;if(!q)return[0,0];const s=q.s,k=RIG.k,air=S.air||cr?1:0,leve=clamp(S.th/.08,0,1),mou=s.av/.17,a=home?0:clamp(S.ax,-12,12),v=min(1,S.v/9),am=(LOOSE()?.020:.0035)*v*(home?0:1),b=x=>(sin(x*2.3)+.6*sin(x*5.1+1.3)+.4*sin(x*9.7+.4))*am,ch=-min(0,S.dip)*.8;
 let tf=-a*.0085*mou+ch+b(S.s||tt*S.v),tr=a*.0045*mou+ch*(leve?1.1:.8)+b((S.s||tt*S.v)-RIG.WB)+leve*.022*mou;if(leve)tf=lerp(tf,-.055*mou-.01,leve);if(air){tf=-.055*mou;tr=-.05*mou}tf=clamp(tf,-.06*mou-.01,s.av);tr=clamp(tr,-.05*mou-.005,s.ar);
 for(let i=0,h=min(dt,.05)/3;i<3;i++){SU.vf+=((tf-SU.f)*560-SU.vf*30)*h;SU.vr+=((tr-SU.r)*560-SU.vr*30)*h;SU.f+=SU.vf*h;SU.r+=SU.vr*h}if(!isFinite(SU.f+SU.r))SU.f=SU.r=SU.vf=SU.vr=0;SU.f=clamp(SU.f,-.08,s.av*1.1);SU.r=clamp(SU.r,-.07,s.ar*1.1);poseSusp(q,SU.f,SU.r);
 const c=1-leve;return[SU.r*k,(SU.r-SU.f*.9)*k/RIG.WB*c]}
