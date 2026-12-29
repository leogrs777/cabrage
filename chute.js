// Chutes : corps articulé et moto solide, tous deux en points reliés (intégration de Verlet), qui heurtent le sol, les murs et les voitures
let CHU=null,MURN=null;const CHH=1/480,_a=V(0,0,0),_b=V(0,0,0),_c=V(0,0,0),_x=V(0,0,0),_y=V(0,0,0),_z=V(0,0,0),_m=new T.Matrix4(),_q=new T.Quaternion(),_qt=new T.Quaternion();
const solCh=(x,z)=>MAP.free?sol(x,z):hgt(-z);
/* repousse un point hors d'un obstacle : annule la vitesse d'approche, garde un peu de rebond, freine la glissade ; renvoie la force du choc en m/s */
function repousse(o,nx,ny,nz,prof,e,mu,axe,muA){const p=o.p,q=o.q;let vx=p.x-q.x,vy=p.y-q.y,vz=p.z-q.z;p.x+=nx*prof;p.y+=ny*prof;p.z+=nz*prof;const vn=vx*nx+vy*ny+vz*nz;let ch=0;vx-=nx*vn;vy-=ny*vn;vz-=nz*vn;const f=max(0,-vn)+.0000426*1.2;
 if(axe){const l=vx*axe.x+vy*axe.y+vz*axe.z;let wx=vx-axe.x*l,wy=vy-axe.y*l,wz=vz-axe.z*l;const w=Math.hypot(wx,wy,wz),k=w>0?max(0,1-mu*f/w):0,l2=Math.sign(l)*max(0,abs(l)-muA*f);vx=axe.x*l2+wx*k;vy=axe.y*l2+wy*k;vz=axe.z*l2+wz*k}else{const t=Math.hypot(vx,vy,vz),k=t>0?max(0,1-mu*f/t):0;vx*=k;vy*=k;vz*=k}
 let r=vn;if(vn<0){ch=-vn/CHH;r=ch>1.2?-vn*e:0}q.x=p.x-vx-nx*r;q.y=p.y-vy-ny*r;q.z=p.z-vz-nz*r;return ch}
/* why : raison ; car : voiture percutée, 'mur' ou rien */
function chuteInit(why,car){const s=S,h=MAP.free?s.H:head(s.s),F=V(sin(h),0,-cos(h)),D_=V(cos(h),0,sin(h)),pts=[],L=[],add=(v,r,g,m=1)=>{pts.push({p:v,q:v.clone(),r,g,m});return pts.length-1},link=(a,b,k=1,min=0,l)=>L.push({a,b,l:l??pts[a].p.distanceTo(pts[b].p),k,min}),W=(o,x,y,z)=>o.localToWorld(V(x,y,z));
 // corps
 const B=n=>rider.localToWorld(V(0,0,0).setFromMatrixPosition(BONES[n].matrix)),tm=torso.matrix,TL=(x,y,z)=>rider.localToWorld(V(x,y,z).applyMatrix4(tm)),bout=n=>rider.localToWorld(V(.275,0,0).applyMatrix4(BONES[n].matrix));
 const hG=add(TL(0,-.02,-.09),.13,0),hD=add(TL(0,-.02,.09),.13,0),eG=add(TL(.03,.455,-.185),.10,0),eD=add(TL(.03,.455,.185),.10,0),ch=add(TL(.13,.22,0),.10,0),tt_=add(TL(.10,.72,0),.15,0),cG=add(B('avantG'),.06,0,.6),cD=add(B('avantD'),.06,0,.6),mG=add(bout('avantG'),.05,0,.5),mD=add(bout('avantD'),.05,0,.5),gG=add(B('tibiaG'),.08,0,.8),gD=add(B('tibiaD'),.08,0,.8),pG=add(B('piedG'),.09,0,.7),pD=add(B('piedD'),.09,0,.7);
 const tr=[hG,hD,eG,eD,ch];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)link(tr[i],tr[j]);link(tt_,eG,1,0,.33);link(tt_,eD,1,0,.33);link(tt_,ch,.12);link(tt_,hG,.03);link(tt_,hD,.03);link(tt_,ch,1,1,.40);link(tt_,hG,1,1,.60);link(tt_,hD,1,1,.60);
 for(const[e,c,m,h_,g,p]of[[eG,cG,mG,hG,gG,pG],[eD,cD,mD,hD,gD,pD]]){link(e,c,1,0,.30);link(c,m,1,0,.275);link(h_,g,1,0,.43);link(g,p,1,0,.42);link(e,m,1,1,.22);link(h_,p,1,1,.38);link(m,ch,1,1,.20);link(c,ch,1,1,.21);link(g,ch,1,1,.27);link(tt_,m,1,1,.18);link(tt_,g,1,1,.22)}
 link(gG,gD,1,1,.17);link(pG,pD,1,1,.14);link(cG,cD,1,1,.36);
 // moto : un solide de sept points
 const g_=RIG.grip,gz=abs(g_.z)+.05,sy=RIG.seat.y,pz=RIG.peg?abs(RIG.peg.z)+.05:.22,n0=pts.length,AR=add(W(pitch,0,0,0),RIG.R,1,2),AV=add(W(pitch,RIG.WB,0,0),RIG.R*1.03,1,2),bG=add(W(pitch,g_.x,g_.y,-gz),.03,1),bD=add(W(pitch,g_.x,g_.y,gz),.03,1),sl=add(W(pitch,-.12,sy-.02,0),.09,1),qG=add(W(pitch,RIG.peg.x,RIG.peg.y,-pz),.03,1,1.5),qD=add(W(pitch,RIG.peg.x,RIG.peg.y,pz),.03,1,1.5);
 for(let i=n0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)link(i,j);
 // vitesses de départ
 const v=s.v,sens=s.sly?Math.sign(s.sly):s.ph?Math.sign(s.ph):rnd()<.5?-1:1,choc=!!car,face=car&&car.dir<0,cul=/Retourn/.test(why)&&!choc,nez=/nez/.test(why),lisse=!choc&&!cul&&!nez,haut=/Arrière/.test(why);
 // vitesse d'ensemble et rotation (axe en monde) autour d'un point, pour le corps et la moto
 const jet=(i0,i1,vf,vl,vy,ax,w,o)=>{for(let i=i0;i<i1;i++){const p=pts[i];_a.copy(p.p).sub(o);_b.copy(ax).multiplyScalar(w).cross(_a);_b.addScaledVector(F,vf).addScaledVector(D_,vl);_b.y+=vy;_b.x+=(rnd()-.5)*.5;_b.z+=(rnd()-.5)*.5;p.q.copy(p.p).addScaledVector(_b,-CHH)}},mil=pts[hG].p.clone().lerp(pts[hD].p,.5),av=D_.clone().negate(),cen=pts[AR].p.clone().lerp(pts[AV].p,.5).add(V(0,.25,0)),vl=v*sin(s.sly);
 if(cul){jet(0,n0,v*.86,0,.2,av,-1.6,mil);jet(n0,pts.length,v,0,.3,av,-max(2.6,s.w+1),pts[AR].p)}
 else if(choc){const k=face?max(4,v*.5+car.v*.3):v*.82;jet(0,n0,k,(rnd()-.5)*1.5,1.6+v*.10,av,2.2+v*.10,mil);jet(n0,pts.length,v*.9,0,.4+v*.03,av,1.2+v*.07,cen)}
 else if(nez){jet(0,n0,v*.95,0,min(1,(s.vy||0)*.3)+.8,av,3.6,mil);jet(n0,pts.length,v*.8,0,.6,av,3.2,pts[AV].p)}
 else{const w=haut?-sens*2.4:sens*2.5;jet(0,n0,v*.95,sens*(haut?-1.6:.6),haut?2.9:.1,F,haut?w:sens*2.2,mil);jet(n0,pts.length,v*.94,0,haut?.5:0,F,w,pts[AR].p.clone().setY(pts[AR].p.y-RIG.R));}
 CHU={pts,L,n0,i:{hG,hD,eG,eD,ch,tt:tt_,cG,cD,mG,mD,gG,gD,pG,pD,AR,AV,bG,bD,sl,qG,qD},t:0,age:0,car:choc&&car!='mur'?car:null,mur:car=='mur'&&MURN?{n:V(MURN[0],0,MURN[1]),o:pts[AV].p.clone().addScaledVector(V(MURN[0],0,MURN[1]),-RIG.R*.9),h:MURN[2]||99,ep:MURN[3]||99}:null,bru:0,bru2:0,F,D:D_,x0:pts[AR].p.clone()};MURN=null;
 rider.quaternion.identity();chutePose()}
function chocObs(o,C){const p=o.p;let c=0;
 if(C.mur){const m=C.mur,d=(p.x-m.o.x)*m.n.x+(p.z-m.o.z)*m.n.z,r=min(o.r,.2);if(d<r&&d>-m.ep){if(p.y<m.h-.12)c=repousse(o,m.n.x,0,m.n.z,min(r-d,.05),.16,.35);else if(p.y<m.h+r)c=repousse(o,0,1,0,min(m.h+r-p.y,.05),.1,.5)}}
 if(C.car){const k=C.car,H=MAP.free?k.H:head(k.s)+(k.dir<0?PI:0),pos=k.o.position,hx=sin(H),hz=-cos(H),dx=p.x-pos.x,dz=p.z-pos.z,a=dx*hx+dz*hz,b=-dx*hz+dz*hx,r=min(o.r,.2),ha=k.len+r,hb=(k.truck?1.2:.88)+r,ht=(k.truck?2.9:abs(a)<k.len*.45?1.38:.92)+r;if(abs(a)<ha&&abs(b)<hb&&p.y<ht){const ea=ha-abs(a),eb=hb-abs(b),et=ht-p.y;if(et<ea&&et<eb||et<.12)c=repousse(o,0,1,0,min(et,.03),.12,.4);else if(ea<eb){const s=a<0?-1:1;c=repousse(o,hx*s,0,hz*s,min(ea,.05),.18,.3)}else{const s=b<0?-1:1;c=repousse(o,-hz*s,0,hx*s,min(eb,.05),.18,.3)}}}
 return c}
function chuteSous(C){const P=C.pts,I=C.i,g=9.81*CHH*CHH;C.age+=CHH;
 for(const o of P){const p=o.p,q=o.q,k=o.g?.9999:.99965,x=p.x,y=p.y,z=p.z;p.x+=(x-q.x)*k;p.y+=(y-q.y)*k-g;p.z+=(z-q.z)*k;q.set(x,y,z)}
 for(let it=0;it<5;it++)for(const l of C.L){const a=P[l.a],b=P[l.b],dx=b.p.x-a.p.x,dy=b.p.y-a.p.y,dz=b.p.z-a.p.z,d=Math.hypot(dx,dy,dz)||1e-6;if(l.min&&d>=l.l)continue;const w=1/a.m+1/b.m,k=(d-l.l)/d/w*(l.min?.35:l.k),ka=k/a.m,kb=k/b.m;a.p.x+=dx*ka;a.p.y+=dy*ka;a.p.z+=dz*ka;b.p.x-=dx*kb;b.p.y-=dy*kb;b.p.z-=dz*kb}
 // la moto est lourde : sa rotation s'amortit, elle ne s'envole pas
 {const n=P.length-C.n0;let x=0,y=0,z=0;for(let i=C.n0;i<P.length;i++){const o=P[i];x+=o.p.x-o.q.x;y+=o.p.y-o.q.y;z+=o.p.z-o.q.z}x/=n;y/=n;z/=n;const ym=1.6*CHH,k=.0045;const yy=y>ym?y-ym:0;for(let i=C.n0;i<P.length;i++){const o=P[i];o.q.x+=(o.p.x-o.q.x-x)*k;o.q.y+=(o.p.y-o.q.y-y)*k+yy*.05;o.q.z+=(o.p.z-o.q.z-z)*k}}
 // articulations : genoux vers l'avant, coudes vers l'arrière, hanches pas trop en arrière
 _y.copy(P[I.eG].p).add(P[I.eD].p).sub(P[I.hG].p).sub(P[I.hD].p).normalize();_z.copy(P[I.hD].p).sub(P[I.hG].p).normalize();_x.crossVectors(_y,_z).normalize();
 const plie=(a,k,b,sg,mn)=>{a=P[a];k=P[k];b=P[b];const d=((k.p.x-(a.p.x+b.p.x)/2)*_x.x+(k.p.y-(a.p.y+b.p.y)/2)*_x.y+(k.p.z-(a.p.z+b.p.z)/2)*_x.z)*sg;if(d<mn){const u=(mn-d)*.10*sg;k.p.addScaledVector(_x,u);a.p.addScaledVector(_x,-u*.5);b.p.addScaledVector(_x,-u*.5)}};
 plie(I.hG,I.gG,I.pG,1,.02);plie(I.hD,I.gD,I.pD,1,.02);plie(I.eG,I.cG,I.mG,-1,-.02);plie(I.eD,I.cD,I.mD,-1,-.02);for(const[h,k]of[[I.hG,I.gG],[I.hD,I.gD]]){const d=_a.copy(P[k].p).sub(P[h].p).dot(_x);if(d<-.16){P[k].p.addScaledVector(_x,(-.16-d)*.12);P[h].p.addScaledVector(_x,-(-.16-d)*.06)}}
 // le corps ne traverse pas la moto
 if(C.age>.18){_a.copy(P[I.AR].p).add(P[I.AV].p).add(P[I.sl].p).multiplyScalar(1/3);const k=min(1,(C.age-.18)*2)*.06;for(const i of[I.hG,I.hD,I.ch,I.tt,I.gG,I.gD,I.pG,I.pD]){_b.copy(P[i].p).sub(_a);const d=_b.length();if(d<.44&&d>.01)P[i].p.addScaledVector(_b,(.44-d)/d*k)}}
 // sol et obstacles
 _a.copy(P[I.AV].p).sub(P[I.AR].p).normalize();_b.copy(P[I.bD].p).sub(P[I.bG].p).normalize();const zy=abs(_b.y),dur=!LOOSE();
 for(let i=0;i<P.length;i++){const o=P[i],roue_=i==I.AR||i==I.AV,r=roue_?o.r*sqrt(max(0,1-zy*zy))+.06*zy:o.r,y=solCh(o.p.x,o.p.z)+r;let c=0;if(o.p.y<y){const b=roue_&&zy<.75;c=repousse(o,0,1,0,min(y-o.p.y,.04),o.g?(b?.16:.04):.08,o.g?(b?lerp(.8,.22,min(1,zy*1.5)):dur?.36:.55):dur?.62:.8,b?_a:null,.03);if(o.g&&!b&&dur){C.rac=max(C.rac||0,Math.hypot(o.p.x-o.q.x,o.p.z-o.q.z)/CHH);C.racP=o.p}}c=max(c,chocObs(o,C));if(c>1.4){if(o.g)C.bru2=max(C.bru2,c);else if(i<6||c>3)C.bru=max(C.bru,c);C.ou=o.p}}}
function chuteStep(e){const C=CHU;C.t+=min(e,.05);let n=0;C.rac=0;while(C.t>=CHH&&n++<26){C.t-=CHH;chuteSous(C)}
 C.sil=(C.sil||0)-e;if((C.bru>1.6||C.bru2>1.8)&&C.sil<=0&&C.ou){const f=max(C.bru,C.bru2);C.sil=.09;if(C.bru>=C.bru2)thud(min(4,C.bru*.55));else{noise(1500+rnd()*900,.16,min(.8,f*.12));thud(f*.3)}buzz(min(60,f*8));shake=max(shake,min(.4,f*.045));puff(C.ou.clone(),V(0,.6,0),LOOSE()?4:2,LOOSE()?MAP.surf=='neige'?'snow':MAP.surf=='sable'?'sand':'dust':'smoke',.8+min(1.2,f*.12));if(C.bru2>2.4&&!LOOSE())spark(C.ou.clone(),V(C.F.x*3,1,C.F.z*3),min(16,4+f*2),1);C.bru=C.bru2=0}
 if(C.rac>2.5&&rnd()<.75){spark(C.racP.clone(),V(C.F.x,.25,C.F.z).multiplyScalar(C.rac*.5),2);if(rnd()<.3)puff(C.racP.clone(),V(C.F.x*C.rac*.2,.3,C.F.z*C.rac*.2),1,'smoke',.8)}
 C.rs=(C.rs||0)-e;if(C.rac>2&&C.rs<0){C.rs=.07;noise(2600+rnd()*1400,.10,min(.28,C.rac*.02))}
 const s=S,p=C.pts[C.i.AR].p;_a.copy(p).sub(C.x0);if(MAP.free){s.X=p.x;s.Z=p.z;s.Y=sol(p.x,p.z)}else{const h=head(s.s);s.s+=_a.x*sin(h)-_a.z*cos(h);s.lat+=_a.x*cos(h)+_a.z*sin(h)}C.x0.copy(p);_b.copy(C.pts[C.i.AV].p).sub(p).normalize();s.v=max(0,(p.x-C.pts[C.i.AR].q.x)*_b.x/CHH+(p.z-C.pts[C.i.AR].q.z)*_b.z/CHH);s.thr=0;chutePose()}
const base_=(m,x,y,z,o)=>m.makeBasis(x,y,z).setPosition(o);
function chutePose(){const C=CHU,P=C.pts,I=C.i,p=i=>P[i].p,O=rider.position.copy(p(I.hG)).add(p(I.hD)).multiplyScalar(.5);
 const Y=V(0,0,0).copy(p(I.eG)).add(p(I.eD)).multiplyScalar(.5).sub(O).normalize(),Z=V(0,0,0).copy(p(I.eD)).sub(p(I.eG)).normalize(),X=V(0,0,0).crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);O.addScaledVector(Y,.02);const loc=i=>p(i).clone().sub(O);
 base_(torso.matrix,X,Y,Z,_a.set(0,0,0));torso.quaternion.setFromRotationMatrix(torso.matrix);BONES.torse.matrix.copy(torso.matrix);
 {const u=loc(I.gG).add(loc(I.gD)).normalize().multiplyScalar(-1),y=Y.clone().multiplyScalar(1.6).add(u).normalize(),z=p(I.hD).clone().sub(p(I.hG)).normalize(),x=V(0,0,0).crossVectors(y,z).normalize();z.crossVectors(x,y);base_(BONES.bassin.matrix,x,y,z,_a.set(0,0,0))}
 {const y=p(I.tt).clone().sub(p(I.eG).clone().lerp(p(I.eD),.5)).normalize(),z=Z.clone().addScaledVector(y,-Z.dot(y)).normalize(),x=V(0,0,0).crossVectors(y,z);_q.setFromRotationMatrix(_m.makeBasis(x,y,z));_qt.copy(torso.quaternion).invert().multiply(_q);headG.quaternion.copy(_qt);headG.rotateZ(.30);const N=MODELS.pilote.nuque,K=MODELS.pilote.crane;headG.position.set(K[0],K[1],0).applyQuaternion(headG.quaternion);headG.position.x+=N[0];headG.position.y+=N[1]}
 for(const n of'GD'){const e=V(.03,.455,n=='G'?-.185:.185).applyMatrix4(torso.matrix),c=loc(I['c'+n]),m=loc(I['m'+n]),pb=c.clone().addScaledVector(e,-.5).addScaledVector(m,-.5).addScaledVector(X,-.05);boneM(BONES['bras'+n].matrix,e,c,pb);boneM(BONES['avant'+n].matrix,c,m,pb);
  {const x=m.clone().sub(c).normalize(),z=Z.clone().addScaledVector(x,-Z.dot(x));if(z.lengthSq()<.02)z.copy(X).addScaledVector(x,-X.dot(x));z.normalize();const y=V(0,0,0).crossVectors(z,x);base_(BONES['main'+n].matrix,x,y,z,m.clone().addScaledVector(x,.078).addScaledVector(y,-.022))}
  const h=V(0,-.02,n=='G'?-.09:.09).applyMatrix4(torso.matrix),g=loc(I['g'+n]),a=loc(I['p'+n]),pk=g.clone().addScaledVector(h,-.5).addScaledVector(a,-.5).addScaledVector(X,.05);boneM(BONES['cuisse'+n].matrix,h,g,pk);boneM(BONES['tibia'+n].matrix,g,a,pk);
  {const y=g.clone().sub(a).normalize(),x=pk.addScaledVector(y,-pk.dot(y)).normalize(),z=V(0,0,0).crossVectors(x,y);x.addScaledVector(y,-.45).normalize();y.crossVectors(z,x);base_(BONES['pied'+n].matrix,x,y,z,a)}}
 for(const n in BONES)BONES[n].matrixWorldNeedsUpdate=true}
/* place la moto d'après ses points ; appelée par l'image */
function chuteMoto(){const P=CHU.pts,I=CHU.i,r=P[I.AR].p;root.position.copy(r);root.rotation.set(0,0,0);slopeG.rotation.z=0;const x=P[I.AV].p.clone().sub(r).normalize(),z=P[I.bD].p.clone().sub(P[I.bG].p);z.addScaledVector(x,-z.dot(x)).normalize();const y=V(0,0,0).crossVectors(z,x);roll.quaternion.setFromRotationMatrix(_m.makeBasis(x,y,z));pitch.position.set(0,0,0);pitch.rotation.set(0,0,0)}
