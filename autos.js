// Voitures : carrosserie d'un seul tenant, passages de roue, vitres transparentes, intérieur, jantes. x = avant, y = haut, z = côté
const ligne=P=>x=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0]){const[a,b]=P[i-1],[c,d]=P[i],u=(x-a)/(c-a),s=u*u*(3-2*u);return b+(d-b)*(P[i][2]?s:u)}return P[P.length-1][1]};
/* T : ligne de toit ; B : ligne de caisse ; pb / lu : pare-brise et lunette ; mo : montants ; po : portes ; r : roue */
const AUTOS={
 car:{L:2.16,W:.905,h:1.44,wr:.60,s:.20,T:[[-2.16,.74],[-2.10,.90,1],[-1.62,.965,1],[-1.10,1.30,1],[-.72,1.425,1],[-.15,1.445,1],[.28,1.40,1],[1.02,.955],[1.45,.885,1],[1.98,.745,1],[2.16,.56,1]],B:[[-2.16,.70],[-1.9,.90,1],[-1.2,.945,1],[.95,.875,1],[1.6,.80,1],[2.16,.54,1]],pb:[.30,1.00],lu:[-1.60,-.86],mo:[[-.36,.05],[-1.10,.045]],po:[.88,-.34,-1.14],r:.325,w:[1.36,-1.32]},
 citadine:{L:1.92,W:.865,h:1.50,wr:.61,s:.21,T:[[-1.92,.80],[-1.86,.99],[-1.66,1.30,1],[-1.42,1.455,1],[-.6,1.505,1],[.02,1.47,1],[.42,1.36,1],[1.05,.985],[1.45,.90,1],[1.78,.76,1],[1.92,.58,1]],B:[[-1.92,.80],[-1.6,.985,1],[-.6,.955,1],[.9,.90,1],[1.45,.82,1],[1.92,.56,1]],pb:[.42,1.02],lu:[-1.86,-1.44],mo:[[-.30,.05],[-1.18,.10]],po:[.86,-.30,-1.12],r:.305,w:[1.24,-1.22]},
 suv:{L:2.24,W:.945,h:1.68,wr:.67,s:.30,T:[[-2.24,.92],[-2.18,1.12],[-1.98,1.48,1],[-1.72,1.63,1],[-.8,1.69,1],[0,1.67,1],[.36,1.58,1],[1.06,1.17],[1.5,1.09,1],[2.06,.96,1],[2.24,.72,1]],B:[[-2.24,.90],[-1.9,1.13,1],[-1,1.115,1],[.95,1.06,1],[1.7,.98,1],[2.24,.70,1]],pb:[.36,1.03],lu:[-2.18,-1.74],mo:[[-.32,.055],[-1.30,.06]],po:[.90,-.34,-1.20],r:.365,w:[1.40,-1.38],bas:1},
 van:{L:2.45,W:.965,h:1.96,wr:.80,s:.24,T:[[-2.45,1.0],[-2.42,1.80],[-2.30,1.93,1],[-1,1.975,1],[.55,1.955,1],[.98,1.85,1],[1.78,1.22],[2.10,1.08,1],[2.38,.86,1],[2.45,.66,1]],B:[[-2.45,.98],[-2.3,1.16],[.9,1.15],[1.5,1.08,1],[2.1,.95,1],[2.45,.64,1]],pb:[1.0,1.74],lu:[-9,-9],mo:[[.55,.05]],tole:.52,po:[1.50,.52,-.70],r:.34,w:[1.52,-1.42]}};
AUTOS.taxi={...AUTOS.car,taxi:1};
function voiture(ty,fin){const A=AUTOS[ty],T_=ligne(A.T),B_=ligne(A.B),L=A.L,g=[],v=[],MA={p:[1,1,1,.20,.12],n:[.02,.022,.025,.62,.0],g:[.012,.017,.02,.04,.25],c:[.55,.57,.59,.22,.95],b:[.012,.012,.013,.92,0],s:[.045,.047,.052,.85,0],a:[.66,.67,.66,.45,0],o:[.09,.08,.075,.9,0]};
 const tri=(o,m,...P)=>{for(const p of P)o.push([p,m])},Q=(o,m,a,b,c,d)=>{tri(o,m,a,b,c);tri(o,m,a,c,d)};
 // contour vu de dessus, arrondi aux deux bouts
 const W=x=>{const e=clamp((abs(x)-(L-.62))/.62,0,1),d=x>0?.30:.17;return A.W*(1-d*e**2.4-.012*(1-abs(x)/L))},R=A.r,arc=x=>{let y=A.s+.10*clamp((abs(x)-(L-.30))/.30,0,1);for(const w of A.w){const d=x-w,a=R+.055;if(abs(d)<a)y=max(y,R+sqrt(a*a-d*d)*.98)}return y};
 let X=[];const N=fin==2?46:fin?22:13;for(let i=0;i<=N;i++)X.push(-L+2*L*i/N);if(fin)for(const w of A.w)for(const k of fin==2?[-1,-.93,-.8,-.6,-.35,0,.35,.6,.8,.93,1]:[-1,-.7,0,.7,1])X.push(w+k*(R+.054));for(const x of[...A.pb,...A.lu,...(fin?[-L+.02,-L+.06,L-.06,L-.02,...A.mo.flatMap(([c,e])=>[c-e,c+e])]:[]),...(A.tole?[A.tole]:[])])if(abs(x)<L)X.push(x);X=[...new Set(X.map(x=>+x.toFixed(4)))].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.008);
 const sec=(x,s)=>{const w=W(x),t=T_(x),b=min(B_(x),t-.015),y0=min(arc(x),b-.05),k=clamp((t-b)/(A.h-B_(0)),0,1),wr=lerp(w*.90,A.wr,k**.8),e=.05+.05*k,y1=lerp(y0,b,.30),y2=lerp(y0,b,.74),q=[[w*(.955),y0],[w,y1],[w*.995,y2],[w*.965,b-.012],[w*.94,b],[lerp(w*.90,wr+.035,k>.05?1:0),max(b+.002,t-e)],[wr*.90,t-e*.22],[wr*.5,t+.004],[0,t+.012]];return q.map(([z,y])=>[x,y,s*z])};
 const vit=(x0,x1)=>{const m=(x0+x1)/2,t=T_(m)-B_(m);return t>.17};
 for(const s of[-1,1]){let P=sec(X[0],s);for(let i=1;i<X.length;i++){const C_=sec(X[i],s),m=(X[i]+X[i-1])/2,q=(o,k,a,b)=>s>0?Q(o,k,P[a],C_[a],C_[b],P[b]):Q(o,k,C_[a],P[a],P[b],C_[b]);
   q(g,A.bas?MA.n:MA.p,0,1);q(g,MA.p,1,2);q(g,MA.p,2,3);q(g,MA.p,3,4);const w=vit(X[i-1],X[i]),pil=A.mo.some(([c,e])=>abs(m-c)<e),pbz=m>A.pb[0]&&m<A.pb[1],luz=m>A.lu[0]&&m<A.lu[1],bout=m>A.pb[1]-.10||m<A.lu[0]+.05&&!A.tole;
   if(w&&!bout&&!(A.tole&&m<A.tole))q(pil?g:v,pil?MA.n:MA.g,4,5);else q(g,MA.p,4,5);
   if(pbz||luz){q(g,MA.p,5,6);q(v,MA.g,6,7);q(v,MA.g,7,8)}else{q(g,MA.p,5,6);q(g,MA.p,6,7);q(g,MA.p,7,8)}P=C_}
  // bouts fermés et soubassement
  for(const e of[0,X.length-1]){const S=sec(X[e],s),c=[X[e],S[0][1],0];for(let k=0;k<8;k++)(s>0)==(e>0)?tri(g,k<1?MA.n:MA.p,c,S[k],S[k+1]):tri(g,k<1?MA.n:MA.p,c,S[k+1],S[k])}
  if(fin)for(let i=1;i<X.length;i++){const a=X[i-1],b=X[i],ya=arc(a),yb=arc(b);if(max(ya,yb)>A.s+.12)Q(g,MA.b,[a,ya,s*W(a)*.955],[b,yb,s*W(b)*.955],[b,yb,s*.50],[a,ya,s*.50])}
 }
 Q(g,MA.b,[-L+.1,A.s+.03,-.8],[L-.1,A.s+.03,-.8],[L-.1,A.s+.03,.8],[-L+.1,A.s+.03,.8]);
 const bx=(o,m,x,y,z,a,b,c)=>{const p=(i,j,k)=>[x+i*a/2,y+j*b/2,z+k*c/2];Q(o,m,p(1,-1,-1),p(1,1,-1),p(1,1,1),p(1,-1,1));Q(o,m,p(-1,-1,1),p(-1,1,1),p(-1,1,-1),p(-1,-1,-1));Q(o,m,p(-1,1,-1),p(-1,1,1),p(1,1,1),p(1,1,-1));Q(o,m,p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1));Q(o,m,p(1,-1,-1),p(-1,-1,-1),p(-1,1,-1),p(1,1,-1))};
 // roues : pneu, jante creuse, branches
 for(const w of A.w)for(const s of[-1,1]){const n=fin==2?22:fin?12:8,z=W(w)*.985,pr=fin?[[R*.64,-.20],[R*.93,-.20],[R,-.155],[R,-.045],[R*.94,-.006],[R*.68,0],[R*.655,-.012]]:[[R,-.2],[R,-.01]],P=(a,[r,d])=>[w+cos(a)*r,R+sin(a)*r,s*(z+d)],F=(o,m,a,b,c,d)=>s>0?Q(o,m,a,b,c,d):Q(o,m,d,c,b,a);
  for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;for(let k=1;k<pr.length;k++)F(g,MA.b,P(a,pr[k-1]),P(a,pr[k]),P(b,pr[k]),P(b,pr[k-1]));if(!fin){s>0?tri(g,MA.c,[w,R,s*(z-.02)],P(a,[R*.62,-.02]),P(b,[R*.62,-.02])):tri(g,MA.c,[w,R,s*(z-.02)],P(b,[R*.62,-.02]),P(a,[R*.62,-.02]))}else{F(g,MA.c,P(b,[R*.655,-.012]),P(b,[R*.60,-.035]),P(a,[R*.60,-.035]),P(a,[R*.655,-.012]));F(g,MA.c,P(b,[R*.60,-.035]),P(b,[R*.58,-.13]),P(a,[R*.58,-.13]),P(a,[R*.60,-.035]));s>0?tri(g,MA.b,[w,R,s*(z-.13)],P(a,[R*.6,-.13]),P(b,[R*.6,-.13])):tri(g,MA.b,[w,R,s*(z-.13)],P(b,[R*.6,-.13]),P(a,[R*.6,-.13]))}}
  if(fin){const nb=ty=='van'?6:ty=='suv'?5:ty=='citadine'?7:5;for(let k=0;k<nb;k++){const a=k/nb*2*PI+.3,h=ty=='citadine'?.10:.15,p=(da,r,d)=>[w+cos(a+da)*r,R+sin(a+da)*r,s*(z+d)],e1=p(-h*1.8,R*.18,-.022),e2=p(h*1.8,R*.18,-.022),e3=p(h*.8,R*.61,-.026),e4=p(-h*.8,R*.61,-.026);s>0?Q(g,MA.c,e1,e4,e3,e2):Q(g,MA.c,e2,e3,e4,e1);if(fin==2){const f1=p(-h*1.8,R*.18,-.06),f4=p(-h*.8,R*.61,-.07),f2=p(h*1.8,R*.18,-.06),f3=p(h*.8,R*.61,-.07);Q(g,MA.n,e1,f1,f4,e4);Q(g,MA.n,e2,e3,f3,f2)}}
   for(let i=0;i<10;i++){const a=i/5*PI,b=(i+1)/5*PI;s>0?tri(g,MA.c,[w,R,s*(z-.012)],P(a,[R*.2,-.020]),P(b,[R*.2,-.020])):tri(g,MA.c,[w,R,s*(z-.012)],P(b,[R*.2,-.020]),P(a,[R*.2,-.020]))}}}
 if(fin){const nez=L+.004,yb=ligne(A.T)(L)-.02;
  // calandre, prises d'air, plaques, pare-chocs
  const zf=W(L)*.62;bx(g,MA.n,L-.01,A.s+.20,0,.05,.13,zf*1.75);bx(g,MA.n,L-.035,yb-.05,0,.06,.055,zf*1.1);bx(g,MA.c,L-.004,yb-.02,0,.03,.012,zf*1.1);bx(g,MA.c,L+.0,yb-.045,0,.045,.05,.07);bx(g,MA.a,L+.022,A.s+.235,0,.008,.10,.50);bx(g,MA.n,-L+.02,A.s+.12,0,.07,.13,W(-L)*1.72);bx(g,MA.a,-L-.012,ty=='van'?.92:A.s+.44,0,.008,.10,.50);
  if(ty!='van')bx(g,MA.c,-L+.02,A.s+.09,.52,.10,.045,.075);
  for(const s of[-1,1]){
   // portes, poignées, rétroviseurs, joints de vitre
   for(const x of A.po){const y0=arc(x)+.03,b=B_(x);for(let k=0;k<5;k++){const f=(u)=>{const S=sec(x,s),y=lerp(y0,b,u);let i=0;while(i<3&&S[i+1][1]<y)i++;const a=S[i],c=S[i+1],t=clamp((y-a[1])/((c[1]-a[1])||1),0,1);return[y,lerp(a[2],c[2],t)+s*.0025]},[ya,za]=f(k/5),[y_,z_]=f((k+1)/5);Q(g,MA.b,[x-.005,ya,za],[x+.005,ya,za],[x+.005,y_,z_],[x-.005,y_,z_])}}
   for(const x of A.po.slice(1)){const y=B_(x+.2)-.115;bx(g,MA.p,x+.17,y,s*(W(x)*.998+.008),.17,.026,.026)}
   const xr=A.pb[1]-.14,yr=B_(xr)+.075,zr=W(xr)*.94;bx(g,MA.n,xr-.01,yr-.05,s*(zr+.02),.05,.04,.10);bx(g,MA.p,xr-.03,yr+.02,s*(zr+.115),.10,.115,.165);bx(g,MA.g,xr-.083,yr+.02,s*(zr+.115),.004,.095,.14);
   // blocs optiques
   const xl=L-.13,wl=W(xl);bx(g,MA.g,xl+.02,T_(xl)-.115,s*(wl*.80),.17,.095,wl*.34);bx(g,MA.n,-L+.06,(ty=='van'?1.02:B_(-L+.1)-.06),s*(W(-L+.06)*.84),.10,ty=='van'?.30:.12,W(-L)*.30);if(!A.bas)bx(g,MA.n,0,A.s+.02,s*(A.W*.955),abs(A.w[0]-A.w[1])-2*R-.14,.07,.03)}
  // intérieur
  const yp=A.s+.16,ya=B_(0);if(!(ty=='van')){for(const s of[-1,1]){for(const[x,h]of[[-.10,.62],[-.98,.55]]){bx(g,MA.s,x+.10,yp+.16,s*.36,.46,.16,.46);bx(g,MA.s,x-.16,yp+.44,s*.36,.13,h,.44);bx(g,MA.s,x-.19,yp+.44+h/2+.10,s*.36,.07,.15,.24)}}}else for(const s of[-1,1]){bx(g,MA.s,.78,1.02,s*.42,.13,.70,.46);bx(g,MA.s,.76,1.47,s*.42,.07,.15,.24)}
  const xd=A.pb[1]-.20,yd=B_(xd)-.02;bx(g,MA.n,xd,yd-.07,0,.42,.13,A.W*1.72);{const c=[xd-.32,yd+.02,-.36],n=fin==2?14:8;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,p=(t,r)=>[c[0]-sin(t)*r*.35,c[1]+sin(t)*r*.94,c[2]+cos(t)*r];Q(g,MA.b,p(a,.185),p(b,.185),p(b,.155),p(a,.155))}}
  Q(g,MA.o,[-L+.35,yp-.02,-.78],[L-.8,yp-.02,-.78],[L-.8,yp-.02,.78],[-L+.35,yp-.02,.78]);
  if(A.taxi){bx(g,MA.a,-.25,A.h+.075,0,.16,.12,.62);bx(g,MA.b,-.25,A.h+.02,0,.20,.03,.70)}else if(ty=='suv')for(const s of[-1,1])bx(g,MA.c,-.7,A.h+.02,s*.60,1.9,.025,.035);else if(ty=='car')bx(g,MA.n,-.86,A.h+.0,0,.14,.05,.03)}
 else if(A.taxi)bx(g,MA.a,-.25,A.h+.075,0,.16,.12,.62);
 return{g,v}}
function geoAuto(L,tourne=true){const P=[],K=[],U=[];for(const[p,m]of L){P.push(p[2],p[1],-p[0]);const o=.72+.28*clamp((p[1]-.15)/.50,0,1);K.push(m[0]*o,m[1]*o,m[2]*o);U.push(m[3],m[4])}const G=new T.BufferGeometry();for(const[k,v,s]of[['position',P,3],['normal',crease(P,.78),3],['uv',U,2],['color',K,3]])G.setAttribute(k,new T.Float32BufferAttribute(v,s));G.keep=true;G.computeBoundingSphere();return G}
const vitreMat=new T.MeshStandardMaterial({color:0x1c2528,roughness:.04,metalness:.2,transparent:true,opacity:.42,side:T.DoubleSide,envMapIntensity:1.5,depthWrite:false});
function carNeuf(ty){const A=AUTOS[ty],a=voiture(ty,TOUCH?1:2),b=voiture(ty,1),c=voiture(ty,0),L=A.L,l=new Mesher(),yf=ligne(A.T)(L-.13)-.115,van=ty=='van',yr=van?1.02:ligne(A.B)(-L+.1)-.06;for(const s of[-1,1]){l.box(s*A.W*.62,yf-.035,-L+.075,.20,.07,.10,'#fff3d6');l.box(s*A.W*.72,yr-(van?.13:.04),L-.035,van?.09:.20,van?.24:.06,.055,'#d81414')}
 return{G:geoAuto(a.g),V:geoAuto(a.v),l:l.geo(),L,loin:geoAuto([...b.g,...b.v]),loin2:geoAuto([...c.g,...c.v])}}
/* ombre de contact sous la voiture, indispensable quand le ciel est couvert ou la nuit */
const ombT=tex(64,128,x=>{const d=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const a=clamp((1-abs(i-31.5)/32)*3.2,0,1),b=clamp((1-abs(j-63.5)/64)*6,0,1),k=a*a*(3-2*a)*b*b*(3-2*b);d.data[(j*64+i)*4+3]=k*215}x.putImageData(d,0,0)}),ombM=new T.MeshBasicMaterial({map:ombT,color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),OMBG={},ombG=t=>{if(OMBG[t])return OMBG[t];const A=AUTOS[t]||AUTOS.car,g=new T.PlaneGeometry(A.W*2.35,A.L*2.18);g.rotateX(-PI/2);g.translate(0,.018,0);return OMBG[t]=g};
