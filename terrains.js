/* ---------- terrains fermés : une fiche par lieu (relief, tracé, matières, décor, règles) ---------- */
const lisT=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
/* bande posée sur le relief, qui suit le tracé : route, vibreurs, lignes */
function ruban(o,l0,l1,mat,dy,coul,{pas=2,n=1,de=0,a=1e9,vis}={}){const{PTS,at,m,tuiles}=o,p=[],c=[],t=[],I=[],ud=matDef[mat]||1,fin=min(m,a);let j=0,li=-1;
 for(let s=de;s<=fin;s+=pas){if(vis&&!vis(s)){li=-1;continue}const w=j;for(let i=0;i<=n;i++){const l=lerp(l0,typeof l1=='function'?l1(s):l1,i/n),q=at(s,l);p.push(q.x,q.y+dy,q.z);const k=C(typeof coul=='function'?coul(s,l):coul);c.push(k.r,k.g,k.b);t.push(q.x/ud,q.z/ud);j++}
  if(li>=0)for(let i=0;i<n;i++)I.push(li+i,w+i,w+i+1,li+i,w+i+1,li+i+1);li=w}
 const g=new T.BufferGeometry();for(const[k,v,z]of[['position',p,3],['color',c,3],['uv',t,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,z));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}
 const M=new T.Mesh(g,mat=='mark'?markMat:mat=='paint'?vmat:MT[mat]);M.receiveShadow=true;M.userData.fixe=1;tuiles.add(M);return M}
/* objets qu'on renverse : cônes et barils */
const OBJ={cone:()=>{const m=new Mesher();m.box(0,0,0,.36,.03,.36,'#20242a');m.cone(0,.03,0,.13,.24,'#ff6a13',12,.085);m.cone(0,.27,0,.085,.12,'#f4f4f0',12,.062);m.cone(0,.39,0,.062,.16,'#ff6a13',12,.025);return m.geo()},
 baril:()=>{const m=new Mesher();m.cone(0,0,0,.29,.88,'#ffffff',18,.29);for(const y of[.0,.29,.58,.85])m.cone(0,y,0,.302,.03,'#d8d8d8',18,.302);for(let i=0;i<18;i++){const a=i/18*2*PI,b=(i+1)/18*2*PI;m.tri([0,.86,0],[cos(a)*.29,.86,sin(a)*.29],[cos(b)*.29,.86,sin(b)*.29],'#b9b9b9')}return m.geo()}};
const _m4=new T.Matrix4(),_q4=new T.Quaternion(),_ax=new T.Vector3();
function poserObjets(moi,tuiles,L){moi.obj=[];for(const k in OBJ){const l=L.filter(o=>o[0]==k);if(!l.length)continue;const I=new T.InstancedMesh(OBJ[k](),k=='baril'?steelMat:vmat,l.length);I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.userData.fixe=1;l.forEach((o,i)=>{moi.obj.push({k,I,i,x0:o[1],z0:o[2],y0:o[3]||0});I.setColorAt(i,C(o[4]||'#ffffff'))});tuiles.add(I)}rangerObjets(moi)}
const poseObj=o=>{_ax.set(cos(o.d),0,-sin(o.d)).normalize();_q4.setFromAxisAngle(_ax,o.t);const r=o.k=='baril'?.29:.12;_m4.compose(tmp.set(o.x,o.y+r*abs(sin(o.t)),o.z),_q4,tm2.set(1,1,1));o.I.setMatrixAt(o.i,_m4);o.I.instanceMatrix.needsUpdate=true};
function rangerObjets(moi){if(moi.obj)for(const o of moi.obj){Object.assign(o,{x:o.x0,z:o.z0,y:moi.sol(o.x0,o.z0)+o.y0,vx:0,vy:0,vz:0,t:0,w:0,d:0,m:0});poseObj(o)}}
function jeuObjets(dt,moi){const s=S,f=[sin(s.H),-cos(s.H)];if(!moi.obj)return 0;let touche=0;
 for(const o of moi.obj){const r=o.k=='baril'?.55:.30;for(const av of[1.25,.2]){const a=o.x-s.X-f[0]*av,b=o.z-s.Z-f[1]*av;if(!o.m&&a*a+b*b<r*r&&s.Y<o.y+.9&&s.Y>o.y-1.2&&s.v>.8){const l=Math.hypot(a,b)||1,k=o.k=='baril'?.75:1.05;o.m=1;o.vx=f[0]*s.v*k+a/l*1.5;o.vz=f[1]*s.v*k+b/l*1.5;o.vy=1+s.v*.16;o.d=atan2(o.vx,o.vz)+PI/2-PI/2;o.w=3+s.v*.5;touche=o.k=='baril'?2:max(touche,1)}}
  if(o.m==1){const g=moi.sol(o.x,o.z);o.vy-=9.81*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.t+=o.w*dt;if(o.y<=g){o.y=g;if(abs(o.vy)>1.4){o.vy*=-.35;o.w*=.6}else{o.vy=0;const c=Math.round((o.t-PI/2)/PI)*PI+PI/2;o.t+=(c-o.t)*min(1,9*dt);o.w*=1-min(1,5*dt)}const q=1-min(1,(o.k=='baril'?.9:2.4)*dt);o.vx*=q;o.vz*=q;if(abs(o.vx)+abs(o.vz)<.08&&o.vy==0&&abs(sin(o.t))>.99)o.m=2}poseObj(o)}}
 if(touche==1){noise(900,.07,.25);s.score+=50*L.pts;say('Cône renversé',.6,1)}
 if(touche==2){thud(2.2);noise(420,.2,.6);buzz(40);shake=max(shake,.22);if(s.v>19){crash('Dans les barils','mur');return 1}s.v*=.72;s.w-=.5}
 return 0}

/* ---------- stunt park ---------- */
const MODU=[{x:-52,z:-34,a:PI/2,w:3.2,p:[8,6,10],h:2},{x:26,z:-36,a:PI/2,w:3.6,p:[10,9,13],h:3},{x:-66,z:22,r:9,h:1.7},{x:-10,z:-6,a:PI/2,w:2.8,l:42,h:.5},{x:76,z:-4,c:11,h:2}];
const hModu=(x,z)=>{let y=0;for(const m of MODU){const dx=x-m.x,dz=z-m.z;if(m.r){const d=Math.hypot(dx,dz)/m.r;if(d<1)y=max(y,m.h*lisT(1-d));continue}if(m.c){y=max(y,m.h*clamp((m.c-max(abs(dx),abs(dz)))/7,0,1));continue}
  const u=dx*sin(m.a)-dz*cos(m.a),v=abs(dx*cos(m.a)+dz*sin(m.a)),b=lisT((m.w+.9-v)/.9);if(b<=0)continue;if(m.l){if(abs(u)<m.l/2)y=max(y,b*m.h*(.5-.5*cos((u/m.l+.5)*2*PI*9)));continue}
  const[A,B,D]=m.p,t=u+(A+B+D)/2;if(t<0||t>A+B+D)continue;y=max(y,b*m.h*(t<A?(t/A)**1.35:t<A+B?1:1-lisT((t-A-B)/D)))}return y};
const DRI=[30,36,19],ANN=[-52,-34,4.7];
/* ---------- dunes ---------- */
const hDune=(x,z)=>{const q=x*.72+z*.55+(fb(x/420+.5,z/420+.5,5,3,21)-.5)*170,l=62,f=((q/l)%1+1)%1,p=f<.68?lisT(f/.68):1-lisT((f-.68)/.32),A=2.5+9*fb(x/300+.2,z/300+.7,5,3,9)**1.4,pl=lisT((118-z)/70);return -.55+pl*(1.4+p*A)+(1-pl)*lisT((230-z)/90)*.5};
const LIEUX={mx:{},
 stunt:{W:260,H:200,Q:.5,HB:4.5,fondu:2,marge:5,bruit:0,orn:0,bank:0,ord:[],libre:1,pres:46,zoom:.95,pistec:'#59616a',
  CTL:[[-70,68],[-20,69],[30,69],[74,68],[97,48],[99,0],[97,-46],[74,-67],[20,-68],[-30,-68],[-76,-67],[-97,-46],[-99,0],[-97,48]],
  base:(x,z)=>3.4*lisT((max(abs(x)-108,abs(z)-79)+.5)/13),plus:hModu,
  zone:o=>hModu(o.x,o.z)>.03?'wood':max(abs(o.x)-122,abs(o.z)-93)>1?'grass':max(abs(o.x)-108,abs(o.z)-79)>0?'wall':'road',
  coul:o=>{const n=o.n-.5;if(hModu(o.x,o.z)>.03)return[1.02+n*.3,.98+n*.3,.92+n*.3];if(max(abs(o.x)-122,abs(o.z)-93)>1)return[.65,.75,.5];const b=max(abs(o.x)-108,abs(o.z)-79)>0?.42:1,t=(.95+n*.5)*b;return[t,t,t*1.02]},
  debut:rangerObjets,plan(x){x.fillStyle='#d9a05a';for(const m of MODU){x.save();x.translate(m.x,m.z);x.rotate(m.a!==undefined?m.a-PI/2:0);const l=m.r?m.r*1.6:m.c?m.c*1.8:m.l||m.p[0]+m.p[1]+m.p[2],w=m.r?m.r*1.6:m.c?m.c*1.8:m.w*2;x.fillRect(-l/2,-w/2,l,w);x.restore()}x.strokeStyle='#ff5a3c';x.lineWidth=3;x.beginPath();x.arc(DRI[0],DRI[1],DRI[2],0,7);x.stroke()},
  jeu(dt,moi){const s=S;if(jeuObjets(dt,moi))return 1;const d=Math.hypot(s.X-DRI[0],s.Z-DRI[1]);
   if(d<DRI[2]&&abs(s.sly||0)>.22&&s.v>3&&!s.air){s.dz=(s.dz||0)+dt;s.dzp=(s.dzp||0)+s.v*abs(s.sly)*45*L.pts*dt;s.dzo=tt;if(s.dz>.6)say('Zone de drift   + '+nf(Math.round(s.dzp)),.3)}else if(s.dz&&tt-s.dzo>1.1){if(s.dz>.8){const p=Math.round(s.dzp),c=Math.round(p*.12);s.score+=p;save.coins+=c;s.coins+=c;toast('Drift : '+nf(p)+' points','+ '+c+' pièces');chime([660,880,1100])}s.dz=s.dzp=0}
   if(s.air&&!s.ann&&Math.hypot(s.X-ANN[0],s.Z-ANN[1])<1.6&&abs(s.Y+.8-ANN[2])<1.7){s.ann=1;s.score+=1500*L.pts;save.coins+=250;s.coins+=250;toast('À travers l’anneau de feu !','+ 250 pièces');chime([660,880,1100,1320]);buzz(30)}else if(!s.air)s.ann=0;return 0},
  deco(o){const{K,put,plant,h,HB,PTS,m,moi,tuiles,at}=o;moi.sol=h;
   for(const l of[-HB,HB])ruban(o,l-.07,l+.07,'mark',.02,'#e9e6dc');ruban(o,-.06,.06,'mark',.02,'#f2c230',{vis:s=>s%8<4});
   // zone de drift : cercles et damier
   const M=K('mark');M.at(DRI[0],.02,DRI[1],0);for(const[r,w,c]of[[DRI[2],.35,'#ff5a3c'],[DRI[2]*.62,.18,'#e9e6dc'],[5,.25,'#ff5a3c']])for(let i=0;i<72;i++){const a=i/72*2*PI,b=(i+1)/72*2*PI;if(r<18&&i%2)continue;M.quad([cos(a)*(r-w),0,sin(a)*(r-w)],[cos(a)*r,0,sin(a)*r],[cos(b)*r,0,sin(b)*r],[cos(b)*(r-w),0,sin(b)*(r-w)],c)}
   // élan peint devant les modules
   for(const q of MODU)if(q.p){const L=q.p[0]+q.p[1]+q.p[2];M.at(q.x,.02,q.z,-q.a);for(let i=0;i<4;i++){const z=L/2+3+i*2.6;for(const e of[-1,1])M.quad([0,0,z-1.1],[0,0,z-.5],[e*1.6,0,z+.8],[e*1.6,0,z+.2],'#f2c230')}}
   // repères de distance pour les wheelings sur la ligne droite du bas
   for(let s=16;s<m;s+=10){const p=at(s);if(abs(p.k)>.004)continue;M.at(p.x,p.y+.02,p.z,-p.h);M.quad([-HB,0,-.06],[HB,0,-.06],[HB,0,.06],[-HB,0,.06],'#7f858a')}
   const ob=[];for(let i=0;i<9;i++)ob.push(['cone',-60+i*7,52+(i%2?1.2:-1.2)]);for(let i=0;i<12;i++){const a=i/12*2*PI;ob.push(['cone',DRI[0]+cos(a)*5,DRI[1]+sin(a)*5])}
   const cb=['#1f5cff','#e23a2c','#ffcf2e','#22a35a','#f2f2ee'];for(let i=0;i<5;i++)ob.push(['baril',-24+i*.66,26,0,cb[i%5]]);for(let i=0;i<4;i++)ob.push(['baril',-23.67+i*.66,26,.88,cb[(i+2)%5]]);for(let i=0;i<3;i++)ob.push(['baril',-23.34+i*.66,26,1.76,cb[(i+1)%5]]);for(let i=0;i<6;i++)ob.push(['baril',88,24+i*3.2,0,cb[i%5]]);poserObjets(moi,tuiles,ob);
   // anneau de feu au-dessus de la table
   const G=K('glow'),S_=K('steel'),y0=h(ANN[0],ANN[1]);for(let i=0;i<28;i++){const a=i/28*2*PI,b=(i+1)/28*2*PI,R=1.9;G.at(ANN[0],ANN[2],ANN[1],0);G.quad([-.06,sin(a)*R,cos(a)*R],[.06,sin(a)*R,cos(a)*R],[.06,sin(b)*R,cos(b)*R],[-.06,sin(b)*R,cos(b)*R],i%2?'#ff9a2e':'#ff5a14');G.quad([0,sin(a)*(R-.07),cos(a)*(R-.07)],[0,sin(a)*(R+.12),cos(a)*(R+.12)],[0,sin(b)*(R+.12),cos(b)*(R+.12)],[0,sin(b)*(R-.07),cos(b)*(R-.07)],'#ffb648')}
   for(const e of[-1,1])S_.at(ANN[0],0,ANN[1]+e*4.4,0).box(0,0,0,.14,ANN[2]+.1,.14,'#2b3036');S_.at(ANN[0],ANN[2],ANN[1],0);for(const e of[-1,1])S_.box(0,-.05,e*3.2,.1,.1,2.5,'#2b3036');for(const e of[-1,1])moi.col.push([ANN[0],ANN[1]+e*4.4,.12,'Contre un poteau']);
   // rives : conteneurs tagués, projecteurs, tribunes, drapeaux
   const CO=['#1f5cff','#c8372b','#2a8a57','#e0a422','#5b6470','#7a3fa8'];for(const e of[-1,1])for(let i=0;i<15;i++){const x=-98+i*14,z=e*97;if(e<0&&abs(x)<34)continue;const c=pick(CO),n=1+(rnd()<.35?1:0);for(let j=0;j<n;j++){const k=K('paint').at(x,h(x,z)-.2+j*2.6,z,0);k.box(0,0,0,12.2,2.55,2.4,c);for(let u=-5.8;u<6;u+=.42)k.box(u,.12,-e*1.21,.16,2.3,.05,c)}}
   const TR=[];for(let q=0;q<2;q++){const x=-17+q*34;for(let r=0;r<6;r++){K('wood').at(x,3.1,-92-r*.8,0).box(0,r*.42,0,26,.42,.8,r%2?'#b3a184':'#9a8768');for(let u=0;u<34;u++)if(rnd()<.8)(TR[q]||(TR[q]=[])).push([x-12.4+u*.75,3.1+r*.42+.42,-92-r*.8,PI+(rnd()-.5)*.4])}}
   mxPlus({...o,trib:TR,BOS:[],mottes:0});
   for(const[x,z]of[[-112,-84],[112,-84],[-112,84],[112,84],[0,86]]){const y=h(x,z),k=K('steel').at(x,y,z,atan2(-x,-z)+PI);k.cone(0,0,0,.18,11,'#5a6268',8,.1);k.box(0,10.6,0,2.6,.9,.2,'#22272c');K('glow').at(x,y+10.6,z,atan2(-x,-z)+PI);for(const e of[-.85,0,.85])K('glow').box(e,.12,-.12,.6,.6,.06,TM=='jour'?'#c9cdd0':'#fff2d0');moi.col.push([x,z,.2,'Contre un poteau'])}
   for(let i=0;i<150;i++){const a=rnd()*2*PI,x=cos(a)*(128),z=sin(a)*(98);if(max(abs(x)-122,abs(z)-93)<2||abs(z)>92&&abs(x)<114)continue;plant(pick(['tree','tree2','bush']),clamp(x,-127,127),clamp(z,-98,98),.8+rnd()*.5)}
   {const p=at(10);for(const e of[-1,1]){K('steel').at(p.x+cos(p.h)*e*(HB+1),0,p.z+sin(p.h)*e*(HB+1),-p.h).box(0,0,0,.16,6.4,.16,'#c9ced2');moi.col.push([p.x+cos(p.h)*e*(HB+1),p.z+sin(p.h)*e*(HB+1),.12,'Contre un poteau'])}K('paint').at(p.x,p.y,p.z,-p.h).box(0,5.3,0,2*HB+4.6,1.35,.7,'#10151b');moi.ban=[p.x,p.y+5.98,p.z,p.h]}}},
 circuit:{W:1000,H:540,Q:2,HB:6.5,fondu:15,marge:16,bruit:.25,orn:0,bank:.22,ord:[],creux:.07,zoom:.42,pistec:'#6d747c',lisse:2,
  CTL:[[-300,205],[-170,207],[-40,208],[90,208],[220,206],[330,198],[410,165],[432,95],[390,30],[300,6],[205,42],[110,62],[45,12],[70,-62],[160,-92],[270,-92],[372,-122],[384,-190],[300,-226],[180,-222],[50,-206],[-80,-198],[-190,-216],[-310,-206],[-388,-150],[-350,-70],[-245,-30],[-160,20],[-190,92],[-290,86],[-385,100],[-420,160],[-380,197]],
  base:(x,z)=>3.2+(fb(x/600+.5,z/600+.5,4,3,13)-.5)*12,
  grav:o=>{const e=o.l*-Math.sign(o.k);return abs(o.k)>.009&&e>o.HB+2.4&&e<o.HB+15},
  zone:()=>'grass',coul(o){const n=o.n-.5,t=.82+n*.7;return[.66*t,.76*t,.44*t]},
  deco(o){const{K,put,plant,h,lat,HB,W,H,PTS,m,moi,tuiles,at}=o,kv=s=>abs(PTS[floor(s+m)%m].k),vir=s=>{let v=0;for(let d=-12;d<=12;d+=4)v=max(v,kv(s+d));return v>.0085};moi.sol=h;
   ruban(o,-HB,HB,'road',.02,(s,l)=>{const q=floor(s)%m,k=PTS[q].k,li=clamp(-k*260,-1,1)*-3.6,t=.92-.30*Math.exp(-((l-li)**2)/5)+(l*l>36?.05:0);return'#'+new T.Color(t,t,t*1.01).getHexString()},{n:12});
   for(const e of[-1,1]){ruban(o,e*(HB-.42),e*(HB-.24),'mark',.032,'#f1efe8');ruban(o,e*(HB-.05),e*(HB+.95),'paint',.045,s=>floor(s/2)%2?'#d8291f':'#efece4',{pas:1,vis:vir});ruban(o,e*(HB+.9),e*(HB+2.4),'road',.012,s=>vir(s)?'#2f6b46':'#9fa3a0')}
   // bacs à gravier, en croissant à l'extérieur des virages
   const cr=s=>{let v=0;for(let d=-24;d<=24;d+=3)v+=clamp((kv(s+d)-.006)/.006,0,1)/17;return v},ext=s=>{let v=0;for(let d=-24;d<=24;d+=3)v+=PTS[floor(s+d+m)%m].k;return-Math.sign(v)};for(const e of[-1,1])ruban(o,e*(HB+2.4),s=>e*(HB+2.4+12.5*lisT(cr(s)*1.6)),'sand',.03,(s,l)=>abs(l)>HB+14?'#a79f8f':'#c9c2b4',{n:5,vis:s=>ext(s)==e&&cr(s)>.03});
   // grille de départ
   const M=K('mark');for(let i=0;i<14;i++){const p=at(m-6-i*7,i%2?-2.6:2.6);M.at(p.x,p.y+.04,p.z,-p.h);M.box(0,0,-1.1,2,.004,.14,'#f1efe8');for(const e of[-1,1])M.box(e,0,-.5,.12,.004,1.2,'#f1efe8')}{const p=at(10);M.at(p.x,p.y+.04,p.z,-p.h);for(let i=0;i<13;i++)for(let j=0;j<2;j++)M.box(-6+i,0,j-.5,1,.004,1,(i+j)%2?'#101214':'#f4f3ee')}
   // stands, muret, tribunes le long de la ligne droite
   const mur=(s0,s1,l,H_,c)=>{for(let s=s0;s<s1;s+=4){const p=at(s,l);K('wall').at(p.x,p.y-.2,p.z,-p.h).box(0,0,0,.4,H_+.2,4.05,c||'#dfe1e0');if(s%8==0)moi.col.push([p.x,p.z,.5,'Contre le mur'])}};
   mur(-60,230,HB+9,1,'#e4e5e2');for(let i=0;i<14;i++){const p=at(-50+i*19,HB+24),k=K('wall').at(p.x,p.y-.5,p.z,-p.h);k.box(3,0,0,11,4.8,19,'#e9ebea');k.box(3,4.8,0,13,.4,19.1,'#22272d');k.box(5,5.2,0,8,3.2,19,'#cfd4d6');K('metal').at(p.x,p.y-.5,p.z,-p.h).box(-2.55,.5,0,.1,3.3,15,'#aab2b8');K('steel').at(p.x,p.y-.5,p.z,-p.h).box(.95,5.5,0,.1,2.4,17,'#1b2a36');K('paint').at(p.x,p.y-.5,p.z,-p.h).box(-3.5,4.75,0,.12,.55,19,['#1f5cff','#e23a2c','#22a35a','#ff7a1a'][i%4])}
   const TR=[];for(let q=0;q<5;q++){const p0=at(-10+q*46,-(HB+22)),ta=-p0.h;TR[q]=[];K('steel').at(p0.x,p0.y,p0.z,ta).box(-4.5,7.6,0,11,.18,41,'#dde2e5');for(const e of[-19,0,19])K('steel').at(p0.x,p0.y,p0.z,ta).box(-9.4,0,e,.3,7.6,.3,'#8f979c');for(let r=0;r<11;r++){K('wall').at(p0.x,p0.y-.4,p0.z,ta).box(-r*.8,0,0,.82,.9+r*.42,40,r%2?'#c9ccc9':'#b4b8b6');for(let u=0;u<44;u++)if(rnd()<(TOUCH?.35:.55)){const z=-19.3+u*.9;TR[q].push([p0.x-r*.8*cos(ta)+z*sin(ta),p0.y+r*.42+.5,p0.z+r*.8*sin(ta)+z*cos(ta),ta+PI/2+(rnd()-.5)*.5])}}}
   mxPlus({...o,trib:TR,BOS:[],mottes:0});
   // murs de pneus au bout des dégagements, panneaux de freinage, postes de commissaires
   for(let s=0;s<m;s+=2){const p=PTS[s];if(abs(p.k)<.011)continue;const e=-Math.sign(p.k),q=at(s,e*(HB+17.5));if(abs(lat(q.x,q.z)[0])<HB+14||max(abs(q.x)-W/2,abs(q.z)-H/2)>-6)continue;const k=K('paint').at(q.x,q.y,q.z,-p.h);for(let y=0;y<3;y++)k.cone(0,y*.3,0,.55,.28,y==1?'#e8e6df':floor(s/8)%2?'#c8291f':'#17191c',10,.55);if(s%4==0)moi.col.push([q.x,q.z,.75,'Dans les pneus'])}
   let vs=0;for(let s=40;s<m-20;s++){const deb=kv(s)>.012&&kv(s-3)<=.012;if(!deb||s-vs<150)continue;let ok=1;for(let d=20;d<170;d+=10)if(kv(s-d)>.012)ok=0;if(ok){vs=s;[150,100,50].forEach((d,i)=>{const p=at(s-d-12,-Math.sign(PTS[s].k)*(HB+4)),k=K('paint').at(p.x,p.y,p.z,-p.h);k.box(0,0,0,.1,1.1,.1,'#444');k.box(0,1.1,0,1.3,.95,.08,'#f4f3ee');for(let j=0;j<3-i;j++)k.quad([-.45+j*.36,1.2,.05],[-.25+j*.36,1.2,.05],[-.10+j*.36,1.95,.05],[-.30+j*.36,1.95,.05],'#c8291f')})}}
   for(let s=120;s<m;s+=230){const p=at(s,HB+13);if(abs(lat(p.x,p.z)[0])<HB+10)continue;const k=K('paint').at(p.x,p.y,p.z,-p.h);k.box(0,0,0,2,1.1,2,'#ff7a1a');k.box(0,2.3,0,2.4,.1,2.4,'#f4f3ee');for(const a of[-.9,.9])for(const b of[-.9,.9])k.box(a,1.1,b,.07,1.2,.07,'#555');moi.col.push([p.x,p.z,1.1,'Contre un poste'])}
   {const p=at(10);for(const e of[-1,1])K('steel').at(p.x+cos(p.h)*e*(HB+2.6),p.y-.3,p.z+sin(p.h)*e*(HB+2.6),-p.h).box(0,0,0,.4,6.8,.4,'#2a3138');K('paint').at(p.x,p.y,p.z,-p.h).box(0,5.3,0,2*HB+6,1.35,.7,'#10151b');moi.ban=[p.x,p.y+5.98,p.z,p.h]}
   for(let i=0;i<1500;i++){const x=(rnd()-.5)*(W-8),z=(rnd()-.5)*(H-8),l=abs(lat(x,z)[0]),b=min(W/2-abs(x),H/2-abs(z));if(l<HB+22||z>150&&abs(x)<330||rnd()>(b<34?.95:.22))continue;plant(pick(['tree','tree2','pine','tree']),x,z,.9+rnd()*.7);moi.col.push([x,z,.3])}
   for(let i=0;i<760;i++){const e=rnd()<W/(W+H),u=rnd()-.5,b=6+rnd()**2*22,x=e?u*(W-14):(rnd()<.5?-1:1)*(W/2-b),z=e?(rnd()<.5?-1:1)*(H/2-b):u*(H-14);if(abs(lat(x,z)[0])<HB+(z>150&&abs(x)<350?42:24))continue;plant(pick(['tree','tree2','pine','bush']),x,z,1+rnd()*.9);moi.col.push([x,z,.3])}
   for(let i=0;i<4500;i++){const s=rnd()*m,l=(rnd()<.5?-1:1)*(HB+2.6+rnd()*22),p=at(s,l);if(abs(lat(p.x,p.z)[0])<HB+2.6||this_grav(LIEUX.circuit,lat,PTS,p,HB))continue;plant('tuft',p.x,p.z,.22+rnd()*.3)}}},
 dunes:{W:640,H:560,Q:1.6,HB:6.5,fondu:20,marge:70,fond:-3.3,bruit:.3,orn:1.3,lisse:3,ord:['whoops','dos','whoops','table','dos'],libre:1,pres:100,zoom:.6,pistec:'#b98d55',
  CTL:[[-190,176],[-90,180],[20,180],[130,176],[212,150],[222,80],[160,44],[84,60],[30,20],[70,-50],[160,-80],[196,-150],[110,-186],[10,-160],[-50,-96],[-120,-150],[-206,-160],[-224,-70],[-150,-26],[-90,40],[-150,92],[-226,120]],
  base:hDune,zone:o=>o.y<-1.35?'sand':'dune',coul(o){const n=o.n-.5,w=lisT((-1.15-o.y)/.55),p=1-lisT((abs(o.l)-o.HB)/3),t=(1.02+n*.35)*(1-.16*p)*(1-.42*w);return[t,t*(1-.02*w),t*(.94+.10*w)]},
  jeu(dt,moi,h){const s=S,e=-1.98-s.Y;if(e>0&&!s.air){s.v*=1-min(1,(.5+e*3)*dt);if(s.v>2&&rnd()<.7)puff(V(s.X,-1.9,s.Z),V((rnd()-.5)*2,1.5+s.v*.12,(rnd()-.5)*2),2,'snow',.9);if((s.eau||0)<tt){s.eau=tt+.5;noise(1500,.25,min(.5,s.v*.04))}}return 0},
  deco(o){const{K,put,plant,h,lat,HB,W,H,PTS,m,moi,tuiles,at}=o;moi.sol=h;
   for(let s=0;s<m;s+=14)for(const e of[-1,1]){const p=at(s,e*(HB+1.4));if(abs(lat(p.x,p.z)[0])<HB+1)continue;K('wood').at(p.x,p.y,p.z,0).cone(0,-.1,0,.04,1.35,'#e9e2d0',6,.035);K('cloth').at(p.x,p.y,p.z,-p.h).quad([.03,.85,0],[.55,.9,.04],[.52,1.2,.05],[.03,1.22,0],s%28?'#e23a2c':'#1f5cff')}
   // ganivelles, cabines, poste de secours, parasols, barque
   for(let i=0;i<9;i++){const x0=-240+i*56,z0=112+sin(i*2.1)*10;for(let j=0;j<44;j++){const x=x0+j*.55,z=z0+sin(j*.12+i)*2;if(abs(lat(x,z)[0])<HB+3)break;K('wood').at(x,h(x,z)-.15,z,0).box(0,0,0,.07,1+.12*sin(j*3.3),.03,'#8f7a5e')}}
   const cc=['#e23a2c','#1f5cff','#22a35a','#ffcf2e','#f4f3ee'];for(let i=0;i<12;i++){const x=-70+i*4.2,z=146,y=h(x,z);if(abs(lat(x,z)[0])<HB+4)continue;const k=K('paint').at(x,y-.1,z,0),c=cc[i%5];for(let j=0;j<6;j++)k.box(-1+j*.4,0,0,.4,2.2,2,j%2?'#f6f4ee':c);k.tri([-1.25,2.2,1.1],[1.25,2.2,1.1],[0,3.1,1.1],'#f6f4ee');k.quad([-1.3,2.15,-1.2],[-1.3,2.15,1.2],[0,3.15,1.2],[0,3.15,-1.2],c);k.quad([1.3,2.15,-1.2],[1.3,2.15,1.2],[0,3.15,1.2],[0,3.15,-1.2],c);moi.col.push([x,z,1.1,'Contre une cabine'])}
   {const x=40,z=205,y=h(x,z),k=K('wood').at(x,y-.3,z,.2);for(const a of[-1,1])for(const b of[-1,1])k.box(a*1.1,0,b*1.1,.16,3,.16,'#a98a63');K('paint').at(x,y-.3,z,.2).box(0,3,0,2.9,.15,2.9,'#d8c49c');K('paint').box(0,3.15,-.3,2.2,1.9,1.9,'#f4f3ee');K('paint').box(0,5.05,0,2.8,.14,2.8,'#d8291f');moi.col.push([x,z,1.4,'Contre le poste de secours'])}
   for(let i=0;i<16;i++){const x=-150+rnd()*300,z=196+rnd()*14,y=h(x,z);if(abs(lat(x,z)[0])<HB+3)continue;K('steel').at(x,y-.2,z,0).cone(0,0,0,.03,2.3,'#e6e6e2',6,.03);const k=K('cloth').at(x,y+2,z,rnd()*3),c=pick(cc);for(let j=0;j<8;j++){const a=j/8*2*PI,b=(j+1)/8*2*PI;k.tri([0,.35,0],[cos(a)*1.3,-.15,sin(a)*1.3],[cos(b)*1.3,-.15,sin(b)*1.3],j%2?'#f6f4ee':c)}K('cloth').at(x+1.6,y+.03,z,rnd()).box(0,0,0,.8,.02,1.9,pick(cc))}
   const TR=[[]];for(let i=0;i<34;i++){const p=at(20+i*2.2,-(HB+4+rnd()*2));TR[0].push([p.x,p.y,p.z,-p.h-PI/2+(rnd()-.5)*.6])}mxPlus({...o,trib:TR,BOS:[],mottes:0});
   for(let i=0;i<5200;i++){const x=(rnd()-.5)*W*.86,z=(rnd()-.5)*H*.86,y=h(x,z);if(y<1.2||abs(lat(x,z)[0])<HB+2||fb(x/200+.5,z/200+.5,7,3,31)<.52)continue;plant('tuft',x,z,.55+rnd()*.7)}
   for(let i=0;i<70;i++){const x=(rnd()-.5)*W*.7,z=-60+(rnd()-.5)*H*.5;if(h(x,z)<2||abs(lat(x,z)[0])<HB+5)continue;plant('bush',x,z,.4+rnd()*.5)}
   {const p=at(10);for(const e of[-1,1])K('wood').at(p.x+cos(p.h)*e*(HB+1.6),p.y-.3,p.z+sin(p.h)*e*(HB+1.6),-p.h).box(0,0,0,.28,6.6,.28,'#a98a63');K('paint').at(p.x,p.y,p.z,-p.h).box(0,5.3,0,2*HB+4.6,1.35,.7,'#10151b');moi.ban=[p.x,p.y+5.98,p.z,p.h]}}}};
const this_grav=(V,lat,PTS,p,HB)=>{const[l,s]=lat(p.x,p.z);return V.grav({l,k:PTS[floor(s)%PTS.length].k,HB})};
