// Postures du pilote : chaque figure donne une pose complète calée sur la vraie selle de la moto, puis tout se fond sans à-coup.
// wt[id] : le corps (ou la main gauche), wt[id+'<'] : pied gauche, wt[id+'>'] : pied droit (ou main droite) ; décalés dans le temps, on bouge un membre après l'autre.
let RIG,footD=0,hipS=V(0,0,0);const wt={};for(const t of TRICKS)for(const k of['','<','>'])wt[t.id+k]=0;
const mR=new T.Matrix4(),eu=new T.Euler(),be=V(0,0,0),tw_=new T.Matrix4();
const sansM=()=>max(wt.duo,wt.cro,wt.chr,wt.cas,wt.cla,wt.cer);
/* avance des poids : à vitesse égale pour la figure qui sort et celle qui entre, leur somme reste à un */
const LONG_=['sup','cer','high','can','side','fla','drag'],FG={k:'',t:9};
function figPas(dt){const n=[...tk].filter(k=>TK(k).s!=2).join();if(n!=FG.k){FG.k=n;FG.t=0}FG.t+=dt;const v=LONG_.some(k=>tk.has(k)||wt[k]+wt[k+'<']+wt[k+'>']>0)?.66:1;/* les grands gestes prennent leur temps */
 for(const t of TRICKS){const on=tk.has(t.id)?1:0,go=(k,d,r)=>{if(t.s==2||FG.t>d)wt[k]+=clamp(on-wt[k],-r*dt,r*dt)};if(t.s==2){go(t.id,0,1.9);go(t.id+'>',0,1.7)}else{go(t.id+'<',0,2.1*v);go(t.id,.07,1.55*v);go(t.id+'>',.24,2.1*v)}}}
/* dessus de la selle, relevé sur le modèle 3D de la moto : hauteur tous les deux centimètres */
function profilSelle(k){const N=90,X0=-.7,P=2/100,h=new Float32Array(N).fill(-9),m=new T.Matrix4(),a=V(0,0,0),b=V(0,0,0),c=V(0,0,0);
 k.g.traverse(o=>{if(!o.isMesh||!/^selle/.test(o.userData.pm||''))return;m.identity();for(let q=o;q;q=q==k.g?null:q.parent){q.updateMatrix();m.premultiply(q.matrix)}const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count,g=(v,i)=>v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(m);
  for(let i=0;i<n;i+=3){g(a,i);g(b,i+1);g(c,i+2);for(const z of[.03,-.05]){if(min(a.z,b.z,c.z)>z||max(a.z,b.z,c.z)<z)continue;const i0=max(0,Math.ceil((min(a.x,b.x,c.x)-X0)/P)),i1=min(N-1,Math.floor((max(a.x,b.x,c.x)-X0)/P)),D_=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(abs(D_)<1e-9)continue;for(let j=i0;j<=i1;j++){const x=X0+j*P,u=((b.z-c.z)*(x-c.x)+(c.x-b.x)*(z-c.z))/D_,w=((c.z-a.z)*(x-c.x)+(a.x-c.x)*(z-c.z))/D_;if(u<-.01||w<-.01||u+w>1.01)continue;h[j]=max(h[j],u*a.y+w*b.y+(1-u-w)*c.y)}}}});
 let i0=0,i1=N-1;while(i0<N&&h[i0]<-5)i0++;while(i1>i0&&h[i1]<-5)i1--;if(i1-i0<8)return{x0:k.seat.x-.30,x1:k.seat.x+.25,y:()=>k.seat.y+.03,p:()=>0};
 let d=-1;for(let i=i0;i<=i1;i++)if(h[i]>-5){if(d>=0&&i-d>1)for(let j=d+1;j<i;j++)h[j]=lerp(h[d],h[i],(j-d)/(i-d));d=i}
 // le bord arrondi de l'arrière ne porte pas le pied
 let y0=max(h[i0+3],h[i0+4]);while(h[i0]<y0-.02&&i0<i1-6)i0++;
 const s=h.slice();for(let i=i0;i<=i1;i++){let q=0,w=0;for(let j=max(i0,i-3);j<=min(i1,i+3);j++){q+=h[j];w++}s[i]=q/w}
 const y=x=>{const u=clamp((x-X0)/P,i0,i1),i=min(i1-1,floor(u));return lerp(s[i],s[i+1],u-i)};return{x0:X0+i0*P,x1:X0+i1*P,y,p:x=>atan2(y(x+.05)-y(x-.05),.10)}}
const PO=[{},{},{},{}],PZ={},poV=(o)=>{o.x=o.y=o.z=o.a=o.r=o.w=o.bw=o.fG=o.fD=0;for(const k of['gG','gD','pG','pD'])o[k]=o[k]||[0,0,0];return o};for(const o of PO)poV(o);poV(PZ);
const mis=(a,x,y,z)=>{a[0]=x;a[1]=y;a[2]=z},poC=(o,b)=>{for(const k of['x','y','z','a','r','w','bw','fG','fD'])o[k]=b[k];for(const k of['gG','gD','pG','pD'])for(let i=0;i<3;i++)o[k][i]=b[k][i];return o};
/* pied posé à plat ou sur la pointe : la semelle touche en x, la cheville en découle ; f : angle du pied */
const pose1=(g,x,y,z,f)=>mis(g,x+-.115*cos(f)-.10*sin(f),y-.115*sin(f)+.10*cos(f),z);
/* debout : jambes de longueur L depuis les pieds, à la verticale du monde, sauf si le guidon est trop loin : le corps se penche alors juste ce qu'il faut */
function deboutSur(o,k,th,fx,fy,L,inc,HT,libre){const M=.94*HT,gx=k.grip.x-fx,gy=k.grip.y-fy,hy=gx*sin(th)+gy*cos(th);if(!libre)L=min(L,max(.47*HT,hy+.24));const d=Math.hypot(gx,gy),pg=atan2(gx,gy),v=(L*L+d*d-M*M)/(2*L*d),cible=th-inc,lim=v>1?pg:v<-1?-9:pg-Math.acos(v),e=lim-cible;let q=libre?cible:cible+.5*(e+sqrt(e*e+.004)),wx=gx*cos(th)-gy*sin(th),bo=th+Math.asin(clamp((wx-.17)/L,-.6,.95));if(q>bo&&!libre)q=bo;const s=clamp((q-cible)/.7,0,1),l=L*(1-.14*s);o.x=fx+l*sin(q);o.y=fy+l*cos(q);return q}
/* les poses du corps, une par figure ; W(x,y) : du monde vers la moto */
const POSE_={
 stand(o,k,th,t,c,S_,W,HT,lb){const f=clamp(S_.p(S_.x0+.08)-.50*th,-.75,.2),x=S_.x0+.085;for(const q of['G','D']){const X=x+(q=='G'?.035:0);pose1(o['g'+q],X,S_.y(X)+.004,q=='G'?-.082:.082,f);o['f'+q]=f;mis(o['p'+q],1,.35,q=='G'?-.28:.28)}
  deboutSur(o,k,th,(o.gG[0]+o.gD[0])/2,(o.gG[1]+o.gD[1])/2,lerp(.82,.74,c)*HT,.03,HT,lb);o.z*=.4;o.a=-th-.10},
 gre(o,k,th,t,c,S_,W,HT,lb){const f=clamp(S_.p(S_.x0+.2)-.32*th,-.6,.2),x=lerp(S_.x0,S_.x1,.36);for(const q of['G','D']){pose1(o['g'+q],x,S_.y(x)+.004,q=='G'?-.095:.095,f);o['f'+q]=f;mis(o['p'+q],.75,.55,q=='G'?-.95:.95)}deboutSur(o,k,th,o.gG[0],o.gG[1],.43*HT,.18,HT,lb);o.a=-th*.7-.42},
 fla(o,k,th,t,c,S_,W,HT,lb){const x=S_.x0+.13,f=clamp(S_.p(x)-.45*th,-.75,.2);pose1(o.gG,x,S_.y(x)+.004,-.03,f);o.fG=f;mis(o.pG,1,.35,-.2);deboutSur(o,k,th,o.gG[0],o.gG[1],.78*HT,.02,HT,lb);o.a=-th-.52;const w=W(-.79,-.02+.03*sin(t*1.7));mis(o.gD,o.x+w[0],o.y+w[1],.17);o.fD=-1.75-th;mis(o.pD,...W(.1,-1),.3);o.r=.06},
 un(o,k,th,t,c,S_,W,HT){const x=lerp(S_.x0,S_.x1,.50),f=clamp(S_.p(x)-.25*th,-.5,.2);pose1(o.gG,x,S_.y(x)+.004,-.085,f);o.fG=f;mis(o.pG,.8,.7,-.45);const ax=min(k.peg.x,x+.34),q=.10+th*.28;mis(o.gD,ax,k.peg.y+.02,k.peg.z);o.fD=-.12;o.x=ax-.10+.80*HT*sin(q)*.55;o.y=max(S_.y(x)+.30,k.peg.y+.79*HT*cos(q));o.z=.03;o.a=-.42-th*.42},
 knee(o,k,th,t,c,S_,W,HT){const pl=k.peg.x>k.seat.x+.30,x0=pl?S_.x1-.09:min(S_.x1-.08,S_.x0+.62),Ax=pl?min(k.peg.x,x0+.06):min(k.peg.x+.02,x0+.22),Ay=k.peg.y+(pl?.07:.09),Kx=clamp(Ax-.03,S_.x0+.36,x0),Ky=S_.y(Kx)+.062,r1=.415*HT,r2=.842*HT,dx=Kx-Ax,dy=Ky-Ay,d=Math.hypot(dx,dy),a=clamp((r2*r2-r1*r1+d*d)/(2*d),0,r2),h=sqrt(max(0,r2*r2-a*a)),ux=dx/d,uy=dy/d;
  o.x=Ax+ux*a-uy*h;o.y=max(Ay+uy*a+ux*h,S_.y(o.x)+.20);o.z=.045;mis(o.gD,Ax,Ay,k.peg.z);o.fD=pl?-.34:-.48;mis(o.pD,1,.45,.38);const L=.40*HT,s=S_.p(Kx-.18)*.6-.05;mis(o.gG,Kx-L*cos(s),max(S_.y(Kx-L)+.075,Ky-L*sin(s)),-.105);o.fG=-1.62+s*.5;mis(o.pG,Kx-(o.x+o.gG[0])/2,Ky-(o.y+o.gG[1])/2,-.05);o.a=-.16-th*.55;o.r=.10},
 gen(o,k,th,t,c,S_,W,HT){const Kx=clamp(k.hip.x+.10,S_.x0+.36,S_.x1-.06),Ky=S_.y(Kx)+.062,q=th*.62-.10;o.x=Kx+.42*HT*sin(q);o.y=Ky+.42*HT*cos(q)+.02;const L=.40*HT,s=S_.p(Kx-.18)*.6-.05;for(const n of['G','D']){const e=n=='G'?-1:1;mis(o['g'+n],Kx-L*cos(s),max(S_.y(Kx-L)+.075,Ky-L*sin(s)),e*.10);o['f'+n]=-1.62+s*.5;mis(o['p'+n],1,-.35,e*.12)}o.a=-.22-th*.62},
 can(o,k,th){mis(o.gD,k.peg.x+.24,k.peg.y+.24,-.36);o.fD=.15;mis(o.pD,1,.75,-.45);o.bw=.42;o.w=.10;o.r=-.12;o.z=-.03;o.y+=.03;o.a=-.30-th*.30},
 high(o,k,th,t,c,S_){o.x=k.grip.x-.36;o.y=max(k.seat.y+.15,k.grip.y-.20);o.a=-.02-th*.3;for(const n of['G','D']){const e=n=='G'?-1:1;mis(o['g'+n],k.grip.x+.20,k.grip.y+.03,e*.17);o['f'+n]=.75;mis(o['p'+n],.3,1,e*.25)}},
 side(o,k,th,t,c,S_){o.x=k.seat.x+.02;o.y=S_.y(o.x)+.12;o.z=-.06;o.a=-.35-th*.3;o.r=.10;o.bw=.75;mis(o.gG,k.peg.x+.02,k.peg.y+.02,-.30);mis(o.gD,k.peg.x+.20,k.peg.y+.13,-.33);mis(o.pG,1,.7,-.55);mis(o.pD,1,.7,-.55)},
 sup(o,k,th,t,c,S_,W,HT){const g=W(-.44-.455*.93*HT,-.06-.455*.34*HT),l=W(-.80*HT,-.16*HT+.02*sin(t*2));o.x=k.grip.x-.05+g[0];o.y=max(k.grip.y+g[1],S_.y(k.grip.x+g[0])+.17);o.a=-1.15-th;for(const n of['G','D']){const e=n=='G'?-1:1;mis(o['g'+n],o.x+l[0],o.y+l[1]+e*.015*sin(t*3),e*.13);o['f'+n]=-1.5-th*.8;mis(o['p'+n],...W(.1,-1),e*.2)}},
 cer(o,k,th,t,c,S_){o.x=min(S_.x1-.04,k.hip.x+.10);o.y=S_.y(o.x)+.125;o.a=1.32+S_.p(o.x-.25)*.6;for(const n of['G','D']){const e=n=='G'?-1:1;mis(o['g'+n],k.grip.x-.05,k.grip.y+.10,e*.20);o['f'+n]=1.0;mis(o['p'+n],-.2,1,e*.5)}},
 drag(o,k,th,t,c,S_,W,HT){o.z=-.15;mis(o.pG,.7,.6,-.9);mis(o.pD,1,.9,.25)}};
const _tq=new T.Quaternion(),qB=new T.Quaternion(),qM={G:new T.Quaternion(),D:new T.Quaternion(),t:0},_q1=new T.Quaternion(),_q2=new T.Quaternion(),_m1=new T.Matrix4(),X_=V(0,0,0),Y_=V(0,0,0),Z_=V(0,0,0),lS=V(0,0,0),lH=V(0,0,0),hG=V(0,0,0),hP=V(0,0,0),hZ=V(0,0,0),kb=V(0,0,0),gw=V(0,0,0);
/* back : -1 (avant) à 1 (arrière) ; th : angle de la moto ; sr : angle du guidon ; ln : regard et déhanché dans les virages */
function pose(back,th,t,sr=0,ln=0){const wt=doux(),k=RIG,c=back*.5+.5,sy=k.seat.y,pk=k.k,HT=CO.T,IH=1/HT,cw=CO.W,S_=k.prof||(k.prof=profilSelle(k)),co=cos(th),si=sin(th),W=(x,y)=>[x*co+y*si,-x*si+y*co];ln*=CO.ln;rider.scale.setScalar(HT);
 const nm=min(1,wt.duo+wt.cro+wt.chr+wt.cas+wt.cla+wt.cer),dr=wt.drag,B=PZ;
 // assis, comme en temps normal
 B.x=k.hip.x-.19*max(0,back)*pk+.07*max(0,-back);B.y=k.hip.y+.045-.03*back;B.z=ln*.05;B.a=-lerp(.80,.14,c)-th*.26-(1-pk)*.5-(k.route?.10+.42*clamp((S.v-28)/35,0,1)*clamp(1-S.th*3,0,1)*(mode=='play'?1:0)*(1-nm):0);B.a=lerp(B.a,-.1,max(wt.hand,wt.self,wt.dos)*.35);if(BK().id=='dragster'){B.x=k.hip.x+.09-.10*max(0,back);B.y=k.hip.y+.035;B.a=lerp(-lerp(1.50,1.36,c),-.95-th*.2,clamp(th*2.2,0,1));B.z*=.3}B.r=B.w=B.bw=0;B.fG=0;B.fD=MAIN_AR(BK())?0:-.20*(S.brk||0);for(const q of['G','D']){const e=q=='G'?-1:1;mis(B['g'+q],k.peg.x,k.peg.y,e*k.peg.z);mis(B['p'+q],1,.45,e*.30)}
 // mélange : corps, pied gauche et pied droit ont chacun leur poids
 const R_=PO[3];poC(R_,B);let act=0;for(const id in POSE_){const w=wt[id],wg=wt[id+'<'],wd=wt[id+'>'];if(w+wg+wd<.0005)continue;const o=poC(PO[0],B);POSE_[id](o,k,th,t,c,S_,W,HT,nm>.5);act=max(act,w);
  for(const n of['x','y','z','a','r','w','bw'])R_[n]+=(o[n]-B[n])*w;for(const[q,u]of[['G',wg],['D',wd]]){R_['f'+q]+=(o['f'+q]-B['f'+q])*u;for(let i=0;i<3;i++){R_['g'+q][i]+=(o['g'+q][i]-B['g'+q][i])*u;R_['p'+q][i]+=(o['p'+q][i]-B['p'+q][i])*u}
   // le pied décolle et passe au large au lieu de glisser à travers la selle
   const m=sin(PI*u),e=q=='G'?-1:1,h=id=='can'&&q=='D'?.62:id=='side'&&q=='D'?.50:id=='high'||id=='cer'?.16:.07;R_['g'+q][1]+=m*h;R_['g'+q][2]+=(id=='can'||id=='side')?0:e*m*(id=='sup'||id=='fla'||id=='high'?.16:.07)}}
 rider.position.set(R_.x+CO.x-.05*CO.deb*(1-act),R_.y+CO.y+.15*CO.deb*(1-act)+(HT-1)*.12*(1-act),R_.z);
 let a=R_.a+CO.a-.26*CO.deb*(1-act);const br=sin(t*2.1)*.008*(S.v<1?1.8:1);
 // sans les mains : le buste se redresse à la verticale et cherche l'équilibre
 if(nm){const w=clamp(-th*.93-.05+(ST.bal-S.th)*-.5+sin(t*1.7)*.05,-1.35,.1);a=lerp(a,w,nm*(1-wt.cer)*(1-wt.fla))}
 // les mains tiennent le guidon : le buste s'incline juste assez, calcul exact, donc sans tremblement
 {const g=(1-nm)*(1-dr);if(g>.001){const gx=k.grip.x-.075+k.grip.z*sin(abs(sr)),gy=k.grip.y+.02,zz=(k.grip.z-.185)**2,D2=.297*HT*HT-zz,D_=sqrt(max(.02,D2)),r=.456*HT,X=rider.position.x,Y=rider.position.y,dx=gx-X,dy=gy-Y,d=Math.hypot(dx,dy),pg=atan2(dx,dy),cb=(r*r+d*d-D2)/(2*r*d),be_=cb>1?0:cb<-1?PI:Math.acos(cb),ps=-a+.066,e=((ps-pg+PI)%(2*PI)+2*PI)%(2*PI)-PI,q=abs(e)>be_?pg+Math.sign(e)*be_:ps;let a2=max(-2.3,-(q-.066));
   const ex=X+r*sin(-a2+.066),ey=Y+r*cos(-a2+.066),m=Math.hypot(gx-ex,gy-ey);if(m>D_){const u=(m-D_)/m*g;rider.position.x+=(gx-ex)*u;rider.position.y+=(gy-ey)*u}a=lerp(a,a2,g)}}
 _tq.setFromEuler(eu.set(R_.r+ln*.16+sin(t*1.3)*.05*nm,R_.w-PIL.yaw*.20,a+br));
 // main au sol : épaule gauche au-dessus de la main, bras droit tendu vers le guidon, buste couché en arrière hors de la selle
 let dH=0;if(dr>.001){const bw=(x,y)=>[x*co-y*si,x*si+y*co],G=bw(k.grip.x-.05,k.grip.y+.03),gz=k.grip.z-.02,sol=-k.R+.175+.04*sin(t*9)*.15,Hz=-.37,lb=.545*HT,ly=sol+lb*.985,lz=Hz+.11,dy=G[1]-ly,dz=gz-lz,M=.925*HT,dx=sqrt(max(.03,M*M-dy*dy-dz*dz));
  const Lx=G[0]-dx,Hx=Lx-.07;Z_.set(dx,dy,dz).normalize();lS.set(Lx,ly,lz);X_.copy(lS).addScaledVector(Z_,.185*HT);/* milieu des épaules */const hp=bw(k.seat.x-.05,S_.y(k.seat.x-.05)+.10);Y_.set(X_.x-hp[0],X_.y-hp[1],X_.z+.17);Y_.addScaledVector(Z_,-Y_.dot(Z_)).normalize();gw.copy(X_).addScaledVector(Y_,-.455*HT);
  X_.crossVectors(Y_,Z_);const f=v=>{const q=W(v.x,v.y);v.x=q[0];v.y=q[1];return v};f(X_);f(Y_);f(Z_);f(gw);_q1.setFromRotationMatrix(_m1.makeBasis(X_,Y_,Z_));_tq.slerp(_q1,dr);qB.set(0,0,0,1).slerp(_q1,.58);rider.position.lerp(gw,dr);lH.set(Hx,sol,Hz);f(lH);dH=1}
 torso.position.set(0,0,0);torso.quaternion.copy(_tq);torso.updateMatrix();
 // la tête regarde la route, dans la limite du cou
 headG.rotation.set(-ln*.12,clamp(-ln*.45-PIL.yaw*.72,-1.3,1.3),clamp(-a-th*.80-.04,-.75,BK().id=='dragster'?1.12:.80));if(dr>.001){_q1.setFromEuler(eu.set(0,0,-th-.05));_q2.copy(_tq).invert().multiply(_q1);const an=2*Math.acos(min(1,abs(_q2.w)));_q1.set(0,0,0,1).slerp(_q2,min(1,1.05/max(.01,an)));headG.quaternion.slerp(_q1,dr)}
 {const N=MODELS.pilote.nuque,K=MODELS.pilote.crane;headG.position.set(K[0],K[1],0).applyQuaternion(headG.quaternion);headG.position.x+=N[0];headG.position.y+=N[1]}
 BONES.torse.matrix.copy(torso.matrix).scale(be.set(1+(cw-1)*1.1,1,1+(cw-1)*.75));_q1.setFromEuler(eu.set(R_.r*.5+ln*.06-.08*(wt.knee+wt.un),R_.bw,a*lerp(.42,.95,max(wt.sup,wt.cer))));if(dr>.001)_q1.slerp(qB,dr);BONES.bassin.matrix.makeRotationFromQuaternion(_q1).scale(be.set(1+(cw-1)*1.1,1,1+(cw-1)*.8));
 let ouv=[0,0];const dtM=t-qM.t;qM.t=t;
 for(const q of[-1,1]){const n=q<0?'G':'D',s=q<0?'':'>';va.set(.03,.455,q*.185).applyMatrix4(torso.matrix);
  // la poignée
  vb.copy(k.grip);vb.z*=q;vb.x+=vb.z*sin(sr);vb.z=vb.z*cos(sr);vb.sub(rider.position).multiplyScalar(IH);
  mR.makeRotationFromEuler(eu.set(0,sr,(-a*(1-dr)+.35*dr-.52)*.25));if(q>0){tw_.makeRotationFromEuler(eu.set(0,0,k.quad?.05:-.12+.95*S.thr*(1-nm)));mR.multiply(tw_)}if(k.vif&&k.vif.lv>.01){tw_.makeRotationFromEuler(eu.set(0,0,k.vif.lv*(q<0?PV.eG:PV.eD+.12)));mR.multiply(tw_)}
  goal.set(-.078,.022,q*.004).applyMatrix4(mR).add(vb);kb.set(-.22,-.62-.25*th,q*.85);hZ.set(0,0,1);
  // mains libres : la somme des poids dit combien la main a quitté le guidon
  let off=0;hG.set(0,0,0);hP.set(0,0,0);gw.set(0,0,0);const add=(w,x,y,z,p,zx,zy,zz,o_)=>{if(w<.0005)return;off+=w;hG.x+=x*w;hG.y+=y*w;hG.z+=z*w;hP.x+=p[0]*w;hP.y+=p[1]*w;hP.z+=p[2]*w;gw.x+=zx*w;gw.y+=zy*w;gw.z+=zz*w;ouv[q<0?0:1]+=o_*w},
   mo=(w,x,y,z,p,zz=[0,0,1],o_=1)=>{const v=W(x,y);add(w,va.x+v[0],va.y+v[1],va.z+z,p,...zz,o_)},bu=(w,x,y,z,p,zz=[0,0,1],o_=1)=>{if(w<.0005)return;ve.set(x,y,z).applyMatrix4(torso.matrix);add(w,ve.x,ve.y,ve.z,p,...zz,o_)};
  if(q<0){mo(wt.hand,-.02+sin(t*4.6)*.07,.53,-.13+sin(t*4.6+.6)*.03,[-.4,.1,-1]);mo(wt.self,.40,.30+sin(t*1.9)*.02,-.16,[.1,-1,-.7],[0,0,1],0);bu(wt.dos,-.17,.10,-.02,[-.7,-.1,-1],[1,0,0],0);
   const p=max(PIL.sal,PIL.poi)*(1-off);if(p>.004){if(PIL.sal>=PIL.poi)mo(p,.14,-.30+.03*sin(t*9),-.34,[-.3,-1,-.6]);else mo(p,.08,.44+.05*sin(t*11),-.10,[.3,-.2,-1],[0,0,1],0)}
   const pv=(PIL.vis||0)*(1-min(1,off));if(pv>.004){ve.set(.150,-.052,-.055).applyEuler(visG.rotation).applyQuaternion(headG.quaternion).add(headG.position).applyMatrix4(torso.matrix);be.set(va.x+.16,va.y-.20,va.z-.20).sub(ve).normalize().multiplyScalar(.150);add(pv,ve.x+be.x,ve.y+be.y,ve.z+be.z,[.25,-.8,-1],0,.35,1,.35)}
   if(dH)add(dr,(lH.x-rider.position.x)*IH,(lH.y-rider.position.y)*IH,(lH.z-rider.position.z)*IH,[-.9,.1,-.55],0,0,1,1)}
  {const eq=sin(t*2.3+q)*.04+S.w*.18+q*S.ph*.25;mo(wt['duo'+s],.12,-.27+eq,q*.37,[-.35,-.8,q*.5]);mo(wt['chr'+s],.02,.05+eq*.6,q*.555,[-.2,-1,0],[-q,0,0]);const cr=min(1,wt['cro'+s]+wt.cer);if(q<0)bu(cr,.185,.265,.075,[.3,-1,-1],[.2,1,0],0);else bu(cr,.225,.235,-.075,[.3,-1,1],[.2,1,0],0);
   if(wt['cas'+s]>.0005){ve.copy(headG.position).applyMatrix4(torso.matrix);const v=W(-.05,.13);add(wt['cas'+s],ve.x+v[0],ve.y+v[1],ve.z+q*.165,[.1,.15,q],0,0,1,.6)}bu(wt['cla'+s],.36,.36,q*(.045+.17*max(0,sin(t*8))),[-.1,-1,q*.6],[0,1,0])}
  off=min(1,off);const os=off;if(os>.001){goal.multiplyScalar(1-os).add(hG);kb.multiplyScalar(1-os).add(hP);hZ.multiplyScalar(1-os).add(gw);const m=sin(PI*os);goal.z+=q*m*.09;goal.x+=m*.05}
  const L=va.distanceTo(goal);if(L>.572){be.subVectors(goal,va).multiplyScalar((L-.572)/L);goal.addScaledVector(be,-os);va.addScaledVector(be,1-os)}
  const e=ik(va,goal,.30,.275,kb).clone();boneM(BONES['bras'+n].matrix,va,e,pol).scale(be.set(1,cw,cw));boneM(BONES['avant'+n].matrix,e,goal,pol).scale(be.set(1,1+(cw-1)*.7,1+(cw-1)*.7));
  // la main libre prolonge l'avant-bras ; sur le guidon, elle suit la poignée
  _q1.setFromRotationMatrix(mR);if(os>.001){X_.subVectors(goal,e).normalize();if(q<0&&dr>.001){const v=W(-.55,-.35);X_.addScaledVector(be.set(v[0],v[1],0),dr*.75).normalize()}Z_.copy(hZ).addScaledVector(X_,-hZ.dot(X_));if(Z_.lengthSq()<.01)Z_.set(-X_.z,0,X_.x);Z_.normalize();Y_.crossVectors(Z_,X_);_q2.setFromRotationMatrix(_m1.makeBasis(X_,Y_,Z_));_q1.slerp(_q2,os)}
  // la main tourne sans jamais sauter
  if(qM[n].x==qM[n].x&&dtM>0&&dtM<.12&&(os>.001||qM[n].angleTo(_q1)>.25))_q1.copy(qM[n].slerp(_q1,1-Math.exp(-16*dtM)));else qM[n].copy(_q1);
  vb.set(.078,-.022,-q*.004).applyQuaternion(_q1).add(goal);BONES['main'+n].matrix.makeRotationFromQuaternion(_q1).setPosition(vb);
  if(q<0&&(wt.self>.05||telM)){tw_.makeRotationFromEuler(eu.set(0,-PI/2-.5,-.2-th*.4)).setPosition(vb.x+.04,vb.y+.08,vb.z+.01);telephone(wt.self,tw_)}}
 // doigts : ouverts quand la main est libre
 if(ouv[0]>.02){uDg.value.x=lerp(uDg.value.x,1,ouv[0]);uDg.value.y=lerp(uDg.value.y,3,ouv[0])}if(ouv[1]>.02){uDg.value.z=lerp(uDg.value.z,1,ouv[1]);uDg.value.w=lerp(uDg.value.w,3,ouv[1])}
 for(const q of[-1,1]){const n=q<0?'G':'D',g=R_['g'+n],p=R_['p'+n];va.set(0,-.02,q*.09);vb.set(g[0],g[1],g[2]);let fr=R_['f'+n];be.set(p[0],p[1],p[2]);vb.sub(rider.position).multiplyScalar(IH);
  if(dr>.001)va.applyQuaternion(_q2.set(0,0,0,1).slerp(qB,dr));
  if(q<0&&footD>.01){goal.set(.36,-k.R+.105,-.40).sub(rider.position).multiplyScalar(IH);vb.lerp(goal,footD);fr=lerp(fr,-.12,footD)}
  {const w=q<0?PIL.pG:PIL.pD;if(w>.004){goal.set(.62,-k.R+.24,q*.40).sub(rider.position).multiplyScalar(IH);vb.lerp(goal,w);fr=lerp(fr,.35,w)}}
  /* plancher de scooter trop loin pour la jambe : le pied recule dessus au lieu de flotter */if(BK().scoot&&!act&&va.distanceTo(vb)>.84){const y=vb.y-va.y,z=vb.z-va.z,r=.8399**2-y*y-z*z;if(r>0&&vb.x>va.x)vb.x=va.x+sqrt(r)}
  const L=va.distanceTo(vb);if(L>.846)vb.sub(va).multiplyScalar(.846/L).add(va);
  const pole=be.clone(),e=ik(va,vb,.43,.42,pole).clone();boneM(BONES['cuisse'+n].matrix,va,e,pol).scale(be.set(1,cw,cw));boneM(BONES['tibia'+n].matrix,e,vb,pol).scale(be.set(1,1+(cw-1)*.6,1+(cw-1)*.6));BONES['pied'+n].matrix.makeRotationFromEuler(eu.set(0,0,fr)).setPosition(vb)}
 for(const n in BONES)BONES[n].matrixWorldNeedsUpdate=true}
