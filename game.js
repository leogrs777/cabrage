'use strict';
/* Boucle de jeu : physique, score, chute, caméra, commandes. */
const VREF=40;let ST=stats(),FLIP=1.45,L=LV(),mode='home',sheet='',shake=0;
const root=new T.Group(),slopeG=new T.Group(),roll=new T.Group(),pitch=new T.Group();scene.add(root);root.add(slopeG);slopeG.add(roll);roll.add(pitch);
const beam=(()=>{const m=new Mesher();m.halo(10,.06,0,8.500,2.4,'#665d3e');const o=new T.Mesh(m.geo(),haloMat);slopeG.add(o);return o})();
/* ombre de contact sous chaque roue */
const csh=[0,1,2].map(i=>{const o=new T.Mesh(new T.PlaneGeometry(i==2?1.7:.62,i==2?.55:.26),new T.MeshBasicMaterial({map:cshT,transparent:true,depthWrite:false,opacity:i==2?.55:1}));o.rotation.x=-PI/2;o.position.y=.045;o.renderOrder=1;slopeG.add(o);return o});
let bikeKey='';
function setBike(){charge(BK().id);const b=BK(),k=b.id+paintOf(b)+clefAt(b)+save.num+bloquee()+(b.scoot?'p'+(ups(b)[6]>0)+(ups(b)[7]>0):'')+(aFM(b)?'fm':'');regleSC(b);ST=statsJeu();L=LV();if(k!=bikeKey){bikeKey=k;if(RIG){pitch.remove(RIG.g);if(!aniSort(RIG)){RIG.g.traverse(o=>{if(o.geometry&&!o.geometry.keep)o.geometry.dispose()});for(const m of RIG.own){m.map.dispose();m.dispose()}}}RIG=buildBike(b);leverFM(b);if(bloquee())voile(RIG.g);pitch.add(RIG.g);quOmbres();inStudio()&&expose();FLIP=RIG.scrape+14.4*D;dial()}dress()}

/* ---------- particules : étincelles, poussière, fumée, eau ---------- */
const NP=TOUCH?340:900,sp=[...Array(NP)].map(()=>({t:0,T:1,p:V(0,-99,0),v:V(0,0,0),c:[1,1,1],a:0,s0:.1,s1:.1,ad:0,g:0})),sg=new T.BufferGeometry();for(const[k,n]of[['position',3],['col',4],['dat',2]])sg.setAttribute(k,new T.BufferAttribute(new Float32Array(NP*n),n));
const pts=new T.Points(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{h:{value:800}},vertexShader:'attribute vec4 col;attribute vec2 dat;attribute float gr;varying vec4 c;varying float ad,sd;uniform float h;void main(){c=col;ad=dat.y;sd=gr;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(dat.x*h/max(.3,-m.z),h*.5);if(ad<.5&&col.w<.9)c.a*=.12+.88*smoothstep(.8,3.6,-m.z);}',
 fragmentShader:'varying vec4 c;varying float ad,sd;'+NOISE+`void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.,a=c.a*(1.-smoothstep(.15,1.,r));vec3 k=c.rgb;
 if(ad<.5&&c.a<.9){float w=sd*6.28;vec2 p=mat2(cos(w),sin(w),-sin(w),cos(w))*q*4.+sd*40.;float n=ns(p)*.55+ns(p*2.3+7.)*.3+ns(p*5.1)*.15;a*=smoothstep(r*.62,r*.62+.42,n+.16)*1.5;k*=.80+.55*(n-.3)-q.y*.35;}
 if(a<.004)discard;gl_FragColor=vec4(k*a,a*(1.-ad));}`}));pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);let spi=0;
const emit=(p,v,o)=>{const q=sp[spi=(spi+1)%NP];q.t=q.T=o.t;q.p.copy(p);q.v.copy(v);q.c=o.c;q.a=o.a;q.s0=o.s0;q.s1=o.s1;q.ad=o.ad||0;q.g=o.g||0;q.dr=o.dr||0};
const jit=k=>V((rnd()-.5)*k,rnd()*k*.6,(rnd()-.5)*k);
const spark=(p,vel,n,k=1)=>{n=Math.round(n);while(n-->0)emit(p,jit(4*k).setY(rnd()*3*k).addScaledVector(vel,.45),{t:.25+rnd()*.45,c:[9,5.2,1.6],a:1,s0:.035,s1:.01,ad:1,g:9})};
const LIT=()=>TM=='nuit'?.16:TM=='soir'?.75:1,PK={snow:{c:[.82,.87,.95],a:.4},sand:{c:[.72,.55,.34],a:.36},gomme:{c:[.10,.10,.11],a:.35}},puff=(p,vel,n,kind,k=1)=>{const l=LIT();n=Math.round(n);while(n-->0)emit(p.clone().add(jit(.16)),vel.clone().add(jit(1.3*k)),PK[kind]?{t:.5+rnd()*.8,c:PK[kind].c.map(v=>v*l),a:PK[kind].a*min(1.4,k),s0:.12,s1:1.1*k+rnd()*.6,dr:1.8,g:-.05}:kind=='flake'||kind=='grain'?{t:.6+rnd()*.5,c:(kind=='flake'?[.9,.94,1]:[.62,.46,.27]).map(v=>v*l),a:.95,s0:.025+rnd()*.05,s1:.03,g:9}:kind=='dust'?{t:.7+rnd()*.9,c:[.42*l,.31*l,.2*l],a:.34*k,s0:.18,s1:1.5*k+rnd(),dr:1.8,g:-.1}:kind=='clod'?{t:.6+rnd()*.4,c:[.13*l,.085*l,.05*l],a:1,s0:.03+rnd()*.05,s1:.03,g:9}:kind=='water'?{t:.35+rnd()*.4,c:[.6*l,.66*l,.72*l],a:.22,s0:.07,s1:.5,g:3,dr:1}:{t:(.7+rnd()*.8)*(k>1.3?1.9:1),c:k>1.3?[.80*l,.82*l,.86*l]:[.62*l,.65*l,.72*l],a:min(.5,.13*k),s0:.08,s1:k>1.3?1.5+rnd()*1.3:.75,dr:1.6,g:-.3})};
{const g=new Float32Array(NP);for(let i=0;i<NP;i++)g[i]=rnd();sg.setAttribute('gr',new T.BufferAttribute(g,1))}
/* traces de pneu : gomme fondue sur la route, crampons dans la terre ; roue arrière et roue avant */
const NT=TOUCH?420:1300,tG=new T.BufferGeometry(),tP=new Float32Array(NT*18).fill(-99),tU=new Float32Array(NT*12),tC=new Float32Array(NT*24);for(const[k,a,n]of[['position',tP,3],['uv',tU,2],['color',tC,4]])tG.setAttribute(k,new T.BufferAttribute(a,n));
const trT=(()=>{const c=canv(256,128),x=c.getContext('2d'),q=rnds(41);x.clearRect(0,0,256,128);x.fillStyle='#fff';for(let j=0;j<4;j++)for(let i=0;i<4;i++){x.globalAlpha=.95;x.fillRect(8+i*30+(j%2)*7,j*32+5,20,20)}x.globalAlpha=.30;x.fillRect(2,0,124,128);for(let i=0;i<34;i++){x.globalAlpha=.25+q()*.6;x.fillRect(134+q()*112,0,1+q()*6,128)}x.globalAlpha=.42;x.fillRect(136,0,112,128);const t=new T.CanvasTexture(c);t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t})();
const trail=new T.Mesh(tG,new T.MeshBasicMaterial({color:0xffffff,map:trT,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));trail.frustumCulled=false;trail.renderOrder=1;scene.add(trail);let ti=0;const tl=[null,null];
/* le ruban s'efface en douceur avant d'être réutilisé */
/* les traces appartiennent au lieu où on les a faites */
let tLieu='';function track(on,p,rx,rz,q=0,terre=0,fort=1){if(tLieu!=MAP.id){tLieu=MAP.id;tC.fill(0);for(let k=0;k<4;k++)tl[k]=null;tG.attributes.color.needsUpdate=true}if(!on){tl[q]=null;return}const w=(terre?.062:.052+.02*fort)*(RIG.quad?1.9:1),a=[p.x-rx*w,p.y+.022,p.z-rz*w],b=[p.x+rx*w,p.y+.022,p.z+rz*w],o=tl[q],al=terre?.62:.18+.5*min(1,fort);if(!o){tl[q]={a,b,v:0,al:0};return}
 const l=Math.hypot(a[0]-o.a[0],a[2]-o.a[2]);if(l<.14)return;if(l>3){tl[q]=null;return}const c=o.a,d=o.b,u=terre?0:.5,v0=o.v,v1=v0+l/(terre?.30:.9),K=terre?MAP.surf=='neige'?[.42,.50,.62]:MAP.surf=='sable'?[.30,.20,.10]:[.075,.045,.026]:[.012,.012,.012];
 tP.set([...c,...d,...b,...c,...b,...a],ti*18);tU.set([u,v0,u+.5,v0,u+.5,v1,u,v0,u+.5,v1,u,v1],ti*12);[o.al,o.al,al,o.al,al,al].forEach((z,i)=>tC.set([...K,z],ti*24+i*4));ti=(ti+1)%NT;for(let k=0;k<24;k++){const m=(ti+k)%NT;for(let i=0;i<6;i++)tC[m*24+i*4+3]*=.86}for(const k of['position','uv','color'])tG.attributes[k].needsUpdate=true;tl[q]={a,b,v:v1%64,al}}

/* ---------- état d'une partie ---------- */
const In={x:0,y:0,g:0,b:0,c:0},S={},R={};const tk=new Set(),TK=id=>by(TRICKS,id);
function reset(v=0){S.nz=S.nw=S.nt=S.np=0;$('ko').className='';S.s=20;if(MP().free)depart();setWorld(20);const lane=MAP.lanes.filter(l=>l[1]>0).pop();
 S.air=S.tair=S.vy=S.vgs=S.sl=S.om=S.pre=0;S.gy0=undefined;/* quitter une carte en plein saut ne laisse plus la moto en l'air sur la suivante */if(MP().free)depart();Object.assign(S,{s:20,lat:lane?lane[0]:0,v,th:0,w:0,thr:0,brk:0,st:0,lean:0,score:0,pot:0,coins:0,mult:1,wt:0,wd:0,d:0,next:3,scr:false,scrT:0,hT:{},combo:0,last:'',dip:0,dipv:0,lv:0,over:0,crash:null,slow:1,warn:0,mt:0,gear:0,rpm:.3,cut:0,kick:0,pt:0,cl:0,bb:0,ck:.5,ph:0,phv:0,yaw:0,sq:0,sqv:0,ax:0,skd:0,bat:1,kw:0,slip:0,burn:0,lim:0,stall:0,kk:0,sly:0,slr:0,piv:0,blq:0,ser:0,tour:0,pw:0,gl:0,glp:0,avt:0,rv:0,pq:0,tri:rapide()?1:0});FUS.ch=FUS.vm=FUS.mu=0;P.co=0;P.ch=undefined;
 Object.assign(R,{wheel:0,near:0,wdist:0,tricks:0,score:0,dist:0,wspeed:0,gates:0,scrape:0,thold:0,night:0,rain:0,jump:0,stop:0,drag:0,liv:0,tours:0,salto:0});tk.clear();for(const k in wt)wt[k]=0;
 for(const c of cars){c.on=false;c.o.visible=false}pitch.add(rider);rider.quaternion.identity();pitch.rotation.set(0,0,0);roll.rotation.set(0,0,0);setWorld(S.s);setBike()}
function spawn(gap){const ls=MAP.lanes;if(!ls.length)return;const free=cars.filter(c=>!c.on&&(MAP.id=='auto'||!c.truck||rnd()<.1));if(!free.length)return;const l=floor(rnd()*ls.length),[lat,dir]=ls[l],s=S.s+gap+(S.v>70?0:0),same=ls.filter(x=>x[1]==dir).length;
 // il reste toujours un passage
 const near=cars.filter(k=>k.on&&abs(k.s-s)<(same<2?48:27)&&(same<2||k.dir==dir));if(S.v>70&&abs(lat-S.lat)<2.7)return;if(near.some(k=>k.l==l)||near.length>=max(1,same-1))return;
 const c=pick(free),v=MAP.id=='auto'?(c.truck?11:12.5+rnd()*4):dir>0?9.5+rnd()*4:12+rnd()*3;Object.assign(c,{on:true,l,lat,s,dir,v});c.o.visible=true}

/* ---------- argent, défis ---------- */
/* équilibre de la boutique : les grosses motos divisent leurs coins de wheeling par DIVG (3 = réglage mesuré, en attente de l’accord de Léo ; 1 = gains d’origine) ; petites motos, quads, missions et points inchangés */
const DIVG=1,freinG=(b=BK())=>b.gain>=3&&!b.quad?DIVG:1;
function bank(){const p=S.pot,c=Math.round(p*.25*ST.gain/freinG()*MAP.gain*(save.rain?1.3:1)*metG()*(TM=='nuit'?1.1:1));S.score+=p;S.coins+=c;save.coins+=c;R.score=S.score;say('+ '+nf(p)+' pts',1.4);if(p>300)chime();persist()}
function missions(){if(S.tri)return;for(let j=0;j<save.mis.on.length;j++){const id=save.mis.on[j],m=MISSIONS[id],v=m.sum?save.mis.p[id]||0:R[m.k];if(v<m.n)continue;
  save.coins+=m.r;S.coins+=m.r;save.mis.done.push(id);const nx=MISSIONS.findIndex((_,i)=>!save.mis.done.includes(i)&&!save.mis.on.includes(i));nx<0?save.mis.on.splice(j--,1):save.mis.on[j]=nx;
  toast('Défi réussi : '+m.t,'+ '+nf(m.r)+' pièces');chime([660,880,1320]);persist()}}
const cumul=(k,d)=>{if(!S.tri)for(const id of save.mis.on)if(MISSIONS[id].sum&&MISSIONS[id].k==k)save.mis.p[id]=(save.mis.p[id]||0)+d;R[k]+=d};

/* ---------- moteur : régime, rapports, embrayage. Renvoie la poussée à la roue en newtons ---------- */
/* moteur électrique : couple maxi tout de suite, puis puissance constante ; ni embrayage, ni vitesses, ni rupteur. La batterie se vide avec la puissance et se recharge un peu au frein moteur */
function moteurE(dt){const s=S,vw=s.v+s.slip,x=vw/ST.vmax,faible=s.bat<.12?.55:1,k=(save.eco?.45:1)*faible,E=min(s.thr*min(ST.FT*(save.eco?.6:1),ST.P*.9*k/max(vw,.5))*clamp((ST.fus?1.006-x:1.02-x)/(ST.fus?.012:.07),0,1),pousseMax()),grip=gripAr();
 s.gear=0;s.lim=s.stall=0;s.rpm=min(1.02,x);if(s.burn||E>grip||s.slip>.15)s.slip=clamp(s.slip+(E-grip*.86)/(s.burn?30:26)*dt,0,max(0,ST.vmax-s.v));else s.slip=0;
 const reg=s.thr<.05&&s.v>2?1:0;s.kw+=((reg?-ST.m*1.1*s.v*.5/1000*(1-s.brk*0):E*vw/900)-s.kw)*min(1,12*dt);if(mode=='play'){const a=s.bat;s.bat=clamp(s.bat-s.kw*dt*3/3600/ST.kwh,0,1);if(a>=.12&&s.bat<.12)say('Batterie faible : puissance réduite',2)}
 return s.slip>.15?min(E>0?grip*.86:0,grip*.86):min(E,grip)}
/* scooter : embrayage centrifuge puis variateur. Le moteur se cale à son régime de puissance et y reste pendant que la vitesse monte */
function moteurV(dt,bot){const s=S,b=BK(),q=b.lim/b.rpm,vw=s.v+s.slip,x=vw/ST.vmax,grip=gripAr();s.gear=0;s.cut=s.stall=0;s.lim-=dt;
 const t=s.thr<.04?max(.21,x>.15?x*.72:0):max(lerp(.50,.98,s.thr),min(1.01,x)*q*.992);s.rpm+=(min(t,q)-s.rpm)*min(1,(t>s.rpm?9:5)*dt);if(x>.992&&s.thr>.5&&s.lim<=0&&!bot)s.lim=.08;if(s.lim>0)s.rpm-=(s.lim>.04?1.6:-.8)*dt;
 if(s.thr-s.pt>.5)s.kick=max(s.kick,.8);s.pt+=(s.thr-s.pt)*min(1,4*dt);if((s.ck-=dt)<0&&!bot&&save.level<3&&s.th<.06&&s.lean>.5&&s.thr>.7&&s.v>3){s.kick=1.3;s.ck=.75}s.kick=max(0,s.kick-(save.level<3&&s.lean>.4&&s.thr>.6&&s.th<.6?.7:3.2)*dt);
 const E=min(s.thr*ST.P*.80*ST.pe*clamp((s.rpm-.40)/.12,0,1)*clamp((1.004-x)/.05,0,1)/max(vw,3),pousseMax());if(s.burn||E>grip||s.slip>.15)s.slip=clamp(s.slip+(E-grip*.86)/(s.burn?30:26)*dt,0,max(0,ST.vmax-s.v));else s.slip=0;
 return s.slip>.15?min(E>0?grip*.86:0,grip*.86):min(E,grip)}
/* départ roue avant au sol : le pilote dose, la poussée est limitée comme sur un vrai chrono. Dès qu'on tire sur le guidon, tout passe */
const pousseMax=()=>ST.fus&&!S.burn?fusPousse():S.th>.03||S.lean>.2||S.burn||!ST.la?1e9:ST.m*9.81*ST.la;
function motor(dt,bot){if(BK().elec)return moteurE(dt);if(BK().scoot)return moteurV(dt,bot);const s=S,b=BK(),n=ST.rat.length,q=b.lim/b.rpm,vg=i=>ST.vmax*1.018*ST.rat[i]/q,auto=save.gear=='auto'||bot;s.cut-=dt;s.lim-=dt;if(s.stall>0){s.rpm=max(0,s.rpm-3*dt);s.slip=0;return 0}
 const vw=s.v+s.slip;let x=vw/vg(s.gear);if(auto&&s.cut<0&&!s.burn){if((s.v+s.slip*.4)/vg(s.gear)>q*.965&&s.gear<n-1)shift(1);else if(s.gear>0&&(s.v+s.slip*.4)/vg(s.gear-1)<(s.thr>.5?.86:.62))shift(-1);x=vw/vg(s.gear)}
 // l'embrayage patine à basse vitesse ; relâché d'un coup, il donne une impulsion
 const cl=In.c||s.cut>0,sl=.3+.42*s.thr;if(s.cl>.12&&!In.c&&s.thr>.5&&s.v>1)s.kick=1.25;s.cl=In.c?s.cl+dt:0;if(s.thr-s.pt>.5)s.kick=max(s.kick,.8);s.pt+=(s.thr-s.pt)*min(1,4*dt);if((s.ck-=dt)<0&&!bot&&save.level<3&&s.th<.06&&s.lean>.5&&s.thr>.7&&s.v>5){s.kick=1.3;s.ck=.75;s.rpm=q*.98}s.kick=max(0,s.kick-(save.level<3&&s.lean>.4&&s.thr>.6&&s.th<.6?.7:3.2)*dt);
 const free=.16+s.thr*(q-.16),t=cl?(s.cut>0?x:free):max(x,sl);s.rpm+=(min(t,q*1.02)-s.rpm)*min(1,(cl?9:16)*dt);if(s.rpm>=q*.985&&s.lim<=0&&s.thr>.5&&!bot)s.lim=.07;if(s.lim>0)s.rpm-=(s.lim>.035?2.2:-1)*dt;
 // calage : en boîte manuelle et niveau Réel, sans embrayage ni gaz à l'arrêt
 if(!bot&&save.gear!='auto'&&save.level==3&&!In.c&&s.v<1.1&&s.thr<.12&&s.d>4){if((s.stt=(s.stt||0)+dt)>.45){s.stall=1;s.stt=0;say('Calé ! Donne un coup de kick',2);noise(300,.25,.5)}}else s.stt=0;
 // adhérence : au-delà, la roue patine et pousse moins
 const grip=gripAr();if(cl){s.slip=max(0,s.slip-22*dt);return 0}
 const e=max(x,sl),E=min(s.lim>.02?0:s.thr*ST.P*(b.route?b.cyl?.87:.8:1)*ST.pe*ST.co(min(e,q))/(vg(s.gear)*e),pousseMax());
 if(s.burn||E>grip||s.slip>.15){s.slip=clamp(s.slip+(E-grip*.86)/(s.burn?30:26)*dt,0,max(0,vg(s.gear)*q*1.01-s.v))}else s.slip=0;
 return s.slip>.15?min(E>0?grip*.86:0,grip*.86):min(E,grip)}
function kick(){if(mode!='play'||!(S.stall>0)||S.kk)return;S.kk=1;noise(500,.22,.5);setTimeout(()=>{S.kk=0;if(S.stall>0&&rnd()<.75){S.stall=0;S.rpm=.55;S.pt=0;noise(900,.3,.4)}else noise(260,.2,.4)},260)}
function modeE(){if(!BK().elec||fusMode())return;save.eco=!save.eco;persist();$('bMod').textContent=save.eco?'ÉCO':'SPORT';say(save.eco?'Mode Éco':'Mode Sport',1);tone&&eng&&chime(save.eco?[880,660]:[660,990])}
function shift(d){if(BK().elec||BK().scoot)return;const n=ST.rat.length,g=clamp(S.gear+d,0,n-1);if(g==S.gear||!boiteOk(d))return;S.gear=g;S.cut=d>0?.09:.05;clack()}

/* ---------- physique, pas fixe de 1/120 s ---------- */
const sain=s=>{for(const k in s)if(typeof s[k]=='number'&&Number.isNaN(s[k]))s[k]=0;s.gear=clamp(s.gear|0,0,(BK().rat||[1]).length-1)||0};
function step(dt){
 const s=S,bot=mode=='home',tu=TU.on;if(!Number.isFinite(s.v+s.th+s.w+s.rpm+s.lat+s.s+s.yaw+s.ph+s.phv+s.dip+s.dipv+s.thr+s.brk+s.st))sain(s);let g=In.g,b=In.b,ix=In.x,iy=In.y;const BAL=ST.bal;

 if(bot&&inStudio()){s.v=0;s.th=0;s.rpm=.16;return}if(bot)s.v=12;
 if(bot||s.bot){const e=s.th+s.w*.42-BAL*.96;g=e<0?clamp(-e*5,0,1):0;b=e>.05?clamp(e*4,0,1):0;ix=clamp((s.botLat??(MAP.lanes.filter(l=>l[1]>0).pop()||[0])[0])-s.lat,-1,1)*(MAP.free?0:.6);iy=.1}
 if(CRS.on&&save.level<3&&s.th>.03){g*=clamp(1-(s.th-.03)*2.8-s.w*1.1,.1,1);b=max(b,clamp((s.th-.62)*2,0,.7))}
 if(tu&&s.th>RIG.scrape-.12){g=0;b=max(b,.7)}
 const nm_=sansM();if(nm_>.12||SM_.some(k=>tk.has(k))){g=0;ix*=.6;s.st*=.98}
 if(!bot){b=freinPas(dt,b);equilibre(dt)}s.thr+=clamp(g-s.thr,-8*dt,5*dt);s.brk+=clamp(b-s.brk,-12*dt,9*dt);s.st+=(ix-s.st)*min(1,9*dt);s.lean+=(iy-s.lean)*min(1,7*dt);if(s.panne)s.thr=0;
 const rt=BK().route,sl=slope(s.s),cb=clamp(s.th/.6,0,1); // cabrée, la moto garde mieux son élan
 s.burn=!bot&&s.brk>.45&&s.thr>.55&&s.v<2.2&&s.th<.05&&!(s.stall>0)?1:0;const F=motor(dt,bot)*forceCh()*(s.burn||s.air?0:1-.85*(s.piv||0)),ax=F/ST.m,off_=clamp(1-s.thr*3.2,0,1), // gaz coupés : le frein moteur retient la roue arrière
  eb=BK().elec?(1-.85*nm_)*off_*min(1,s.v/3)*(save.eco?1.6:1.1):BK().scoot?(1-.85*nm_)*off_*min(1,s.v/3)*1.1:In.c?0:(1-.85*nm_)*off_*min(1,s.v/3)*(BK().t4?2.7:1.9)*(.75+.5*s.rpm)*(1+.12*(3-min(3,s.gear)));
 s.v=max(0,s.v+(ax*(1+(rt?0:.45)*cb)-(ST.cx*(bot?1:vent())*s.v*s.v/ST.m+.2*min(1,s.v))*(1-(rt?-.8:.75)*cb*(1-off_))-eb-5*ST.brake*s.brk*(1-.8*cb)*(1-.22*(s.blq||0))-(s.piv>.15?s.v*7*s.piv:0)-(s.scr?1.5:0)-SOL().dr*min(1,s.v/4)-(s.burn?6:0)-(s.v>1?5*sin(sl):0))*dt);if(s.v>ST.vmax*1.01)s.v=ST.vmax*1.01;
 figPas(dt);const tw=max(...Object.values(wt));
 // couple autour de la roue arrière
 const G=L.g*ST.g,arm=sin(clamp(s.th+sl+PI/2-BAL,.3,PI-.3)),en=ax/9.81*arm*(1+[.75,.45,.15,0][save.level]*clamp(1.2-s.th*1.5,0,1))*(save.level?1:clamp(1.1-(s.th-BAL)*3.5,.25,1))+s.kick*.75*clamp(1.3-s.th*1.4,0,1)*min(1,ST.P/ST.m/70);
 let a=s.air?airP(s):G*(-cos(s.th+sl+PI/2-BAL)+en+(s.lean>0?.34*(1-.8*off_*(1-nm_)):.26+.34*clamp(1-s.th*2.2,0,1))*s.lean-eb/9.81*max(arm,.75)*[2.7,2.3,1.9,1.5][save.level]-ST.brake*s.brk*min(1,s.v/2+.3))-L.damp*ST.damp*(1-.3*tw)*s.w+(bot||s.air?0:pasPas(dt)+metTh());
 if(s.piv>.05&&s.th<.1)a-=s.piv*14;const off=BAL-s.th-sl;if(!s.air&&s.th>.35&&abs(off)<.3)a+=(L.help+ST.help)*(1-off_*(1-.8*nm_))*(1-.55*tw*(1-.6*nm_))*off*(1-abs(off)/.3)*1.6;
 if(!s.air&&s.th>RIG.scrape)a-=11*(s.th-RIG.scrape)+1.2*s.w;
 if(!bot&&fusAnti(s,dt))a=0;const air=s.th>.02;s.w+=a*dt;s.th+=s.w*dt;
 if(s.th<=0&&!s.air){if(air&&s.w<-.5){if(s.w<-1.9)tk.clear();s.dipv=s.w*.35;if(!bot){s.puf=min(1.6,-s.w*.5);thud(-s.w);buzz(20);if(tw>.5&&s.pot>20&&s.w<-1.9){s.pot*=.5;shake=.4;s.v*=.85;say('Figure mal rentrée, moitié perdue',1.6);s.hold=1}else if(s.w<-2.4)shake=.35}}s.th=0;s.w=max(0,s.w);tk.delete('drag');if(s.v<.5&&!bot)for(const k of tk)if(PIEDS2.includes(k))tk.delete(k)}
 s.scr=s.th>RIG.scrape&&s.v>1;s.dipv+=(-260*s.dip-16*s.dipv)*dt;s.dip+=s.dipv*dt;
 const pt=s.st*(.26+.44*min(1,s.v/11))*ST.steer*(s.th>.2?.8:1)*(1-.25*tw)+metLat();s.phv+=(140*(pt-s.ph)-20*s.phv)*dt;s.ph+=s.phv*dt;
 if(!MAP.free)s.yaw+=(2.4*9.81*Math.tan(s.ph)/max(s.v,7)-curv(s.s)*s.v*.12*min(1,(60/max(s.v,1))**2)-s.yaw*(abs(s.st)<.08?3.6:1.1))*dt;s.yaw=clamp(s.yaw,-.5,.5);if(glisse(dt,bot)||mode=='crash')return;if(!bot){stoppie(dt);if(mode=='crash')return;funPas(dt);crsPas(dt);fantPas(dt);cycPas(dt)}s.lv=s.v*sin(s.yaw);s.ax+=((s.v-(s.pv??s.v))/dt-s.ax)*min(1,10*dt);s.pv=s.v;
 const ps=s.s;if(MAP.free){if(deplace(dt,bot,tw))return}else{s.lat+=s.lv*dt;s.s+=s.v*dt;s.d+=s.v*dt}const ed=MAP.edge;
 if(abs(s.lat)>ed){s.lat=clamp(s.lat,-ed,ed);s.yaw*=-.25;if(s.v>3)s.v=max(3,s.v-5*dt);if(!bot&&s.v>4)shake=max(shake,.08)}
 if(bot)return;
 realPas(dt);essence(dt);const dd=s.v*dt,id_=save.bike;save.km[id_]=(save.km[id_]||0)+dd;if(LOOSE()){(save.boueT||={})[id_]=MAP.surf=='neige'?1:MAP.surf=='sable'?2:0;save.boue[id_]=min(1,(save.boue[id_]||0)+dd*(1+s.slip*.25)/2600)}else if(save.rain||(save.boueT||{})[id_]==1&&save.boue[id_]>0)save.boue[id_]=max(0,(save.boue[id_]||0)-dd/900);cumul('dist',dd);if(TM=='nuit')cumul('night',dd);if(save.rain)cumul('rain',dd);
 // la cagnotte n'est acquise qu'une fois la roue reposée
 if(s.th>12*D&&s.v>1.5&&!s.air){s.wt+=dt;s.wd+=dd;s.mult=min(10,1+floor(s.wt/3));
  const T_=TRICKS.reduce((q,t)=>q+wt[t.id]*t.bonus*(t.id=='drag'&&s.th<RIG.scrape-.14?0:1),0);s.bonus=(1+T_)*(pasOn()?1.4:1)*(DUO.on?2:1)*(s.scr?2:1)*(1+.15*min(8,max(0,s.combo-1)));s.pot+=(s.tri?min(s.v,40):s.v)*(.4+s.th/BAL)*s.mult*L.pts*s.bonus*dt;
  R.wheel=max(R.wheel,s.wt);R.wdist=max(R.wdist,s.wd);R.wspeed=max(R.wspeed,s.v*3.6);s.scrT=s.scr?s.scrT+dt:0;R.scrape=max(R.scrape,s.scrT);
  // chaque figure tenue compte dans l'enchaînement, qui dure tant que la roue avant ne touche pas
  for(const t of TRICKS){const h=s.hT[t.id]||0;if(tk.has(t.id)&&wt[t.id]>.8){s.hT[t.id]=h+dt;R.thold=max(R.thold,h);if(h<=.8&&h+dt>.8){R.tricks++;const same=s.last==t.id;s.last=t.id;if(!same){s.combo++;if(figSuite(s,t.id,L.pts));else if(s.combo>1){const p=s.combo*60*L.pts;s.pot+=p;say('Enchaînement x'+s.combo+'   + '+nf(p),1.3);chime([660,880,1100,1320].slice(0,min(4,s.combo)))}else say(t.name+' !',.8)}}}else s.hT[t.id]=0}
  if(s.scr&&tk.has('drag')&&wt.drag>.8&&rnd()<.2)s.sp=1}
 else if(s.wt&&s.th==0&&!s.air){pubFin();if(s.pot>=20)s.hold?(bank0()):bank();s.wt=s.wd=s.pot=s.scrT=0;s.mult=1;s.hold=0;s.combo=0;s.last='';s.seq=[];s.faits=[];s.hT={}}
 if(MAP.id=='parking'&&!CRS.on){const n=floor(s.s/40);if(n>floor(ps/40)&&abs(gateLat(n)-s.lat)<1.35){const p=(s.wt?60*s.mult:30)*L.pts;s.wt?s.pot+=p:s.score+=p;if(s.wt)R.gates++;say('Porte + '+nf(p),.8);chime([880])}}
 if(MAP.free){if(MAP.free!='mx'&&trafic(dt,1))return}else for(const c of cars){if(!c.on)continue;const was=c.s-ps;const f=cars.find(k=>k.on&&k!=c&&k.l==c.l&&(k.s-c.s)*c.dir>0&&(k.s-c.s)*c.dir<13);c.s+=(f?min(f.v,c.v)*.95:c.v)*c.dir*dt;
  const ds=c.s-s.s,dl=abs(c.lat-s.lat),wd=c.truck?1.45:1.2;if(ds<-45||ds>470){c.on=false;c.o.visible=false;continue}
  if(abs(ds)<c.len+.75&&dl<wd)return crash(c.dir<0?'Choc frontal':'Percuté',c);
  if(was>0&&ds<=0&&dl<wd+1.2&&s.v>9){const p=(s.wt?100*s.mult:40)*L.pts;s.wt?s.pot+=p:s.score+=p;R.near++;say('Frôlé + '+nf(p),.9);whoosh()}}
 if(!tu&&MAP.lanes.length&&avecV()){s.next-=s.v*dt/60*L.traffic*min(1.7,.75+s.d/2500)*(MAP.id=='auto'?1.35:1);if(s.next<0){spawn(s.v>70?400+rnd()*50:230+rnd()*130);s.next=.7+rnd()*.8}}
 if(s.th>RIG.scrape+4*D&&(s.warn-=dt)<0){s.warn=.22;buzz(25)}
 if((s.mt-=dt)<0){s.mt=.25;R.score=s.score;missions();modesDefis()}
 if(tu)TU.step(dt);if(s.th>FLIP&&!tu&&!s.air)crash('Retourné')}
const bank0=()=>{const m=$('msg').textContent;bank();say(m,1.6)};

/* ---------- chute ---------- */
let NB_='';
const dq=new T.Quaternion(),BODY=[V(.44,-.16,.2),V(.44,-.16,-.2),V(.3,-.62,.17),V(.3,-.62,-.17),V(.3,.68,0),V(-.1,.4,0)];
function crash(why,car){const s=S;if(s.tri)s.v=min(s.v,60);mode='crash';$('hud').classList.add('cr');s.lost=s.pot;s.mot=s.passe=0;$('ko').className='on';const mur=car=='mur';if(mur)car=0;const h=MAP.free?s.H:head(s.s),f=V(sin(h),0,-cos(h));tk.clear();
 headG.visible=true;scene.updateMatrixWorld(true);scene.attach(rider);s.crash={why,f,v0:s.v,mur:mur||!!car};abime(clamp((s.v-3)*(mur||car?.012:.0065),.02,.45));const v0=s.v;chuteInit(why,mur?'mur':car);
 if(car)car.v*=.3;shake=.7;s.slow=.26;boom();buzz([60,40,120]);spark(root.position.clone().add(V(0,.4,0)),f.clone().multiplyScalar(v0),mur||car?45:10,1.6);puff(root.position.clone().add(V(0,.2,0)),f.clone().multiplyScalar(v0*.3),mur||car?16:6,LOOSE()?'dust':'smoke',1.8)}
function crashStep(dt){const s=S,k=s.crash,e=dt;s.over+=dt/s.slow;s.slow=$('end').hidden?.26+.4*clamp((s.over-1.3)/2,0,1):1;if(s.over>.55&&!s.mot){s.mot=1;$('koT').textContent=k.v0>25?'GROSSE GAMELLE':k.mur?'STOPPÉ NET':'PAR TERRE';$('koS').textContent=k.why;$('ko').classList.add('mot');glas()}
 chuteStep(e);
 if(MAP.free){if(MAP.free!='mx')trafic(e,0)}else for(const c of cars)if(c.on)c.s+=c.v*c.dir*e*(abs(c.s-s.s)<40&&(c.s-s.s)*c.dir<0?0:1);if(s.over>(s.passe?.7:3.4)&&$('end').hidden)finish()}

/* ---------- image ---------- */
const P={},cp=V(0,3,0),ct=V(0,1,0),want=V(0,0,0),look=V(0,0,0),orb={y:0,p:0,t:0,on:false},vo=[0,0],calm=matchMedia('(prefers-reduced-motion:reduce)');let snap=true,tt=0;
const gv=V(0,0,0);
const ELB_=()=>BK().elec&&!BK().big;
function draw(dt){tt+=dt;aniPas(dt);figMenu(dt);{const v=mode=='crash'?1:0;NB+=(v-NB)*min(1,(v?5:9)*dt);if(!GQ||NB_){const f=!GQ&&NB>.02?`grayscale(${NB.toFixed(2)}) contrast(${(1+NB*.25).toFixed(2)})`:'';if(f!=NB_)$('cv').style.filter=NB_=f}}tbMaj(dt);uT.value=tt;place(S.s,S.lat,P);stage();const cr=mode=='crash'?S.crash:null,sl=slope(S.s),home=mode=='home',fpv=save.cam==2&&!home&&!cr&&mode!='revoir'&&mode!='photo';
 root.position.set(P.x,P.y,P.z);const lean=RIG.quad&&!cr?-clamp(S.ph,-.6,.6)*.05:clamp(S.ph+(MAP.free?S.ph*.3*min(1,S.v/8):atan(S.v*S.v*curv(S.s)/9.81)*.75),-.85,.85);root.rotation.y=PI/2-P.h-(cr?0:S.yaw+S.sly+(MAP.free?0:S.tour||0));aniRoot(dt);slopeG.rotation.z=home?0:sl;roll.rotation.x=lean-footD*.055-(cr?0:.16*doux().drag)+((RIG.quad?0:clamp(S.sly*.22,-.16,.16))+(RIG.quad?0:(S.piv||0)*S.st*.16));
 const rough=LOOSE()?.03:.005,hv=home||cr?0:rough*min(1,S.v/9)*((fb(S.s*.045,.3,16,3,3)-.5)*2);S.sqv+=(-190*(S.sq-(S.th<.05?clamp(-S.ax*.0035,-.03,.04):0))-15*S.sqv)*min(.02,dt);S.sq+=S.sqv*min(.02,dt);
 const lift=max(0,-RIG.R-RIG.tr*sin(RIG.ta+S.th));pitch.position.set(0,RIG.R+(S.th<PI/2+.3?lift:.35)+hv*.4,0);{const[sr,sa]=susp(dt,home,cr);pitch.position.x+=sin(S.th)*sr;pitch.position.y-=cos(S.th)*sr;pitch.rotation.z=S.th+sa+hv*.3+(home?ANI.nez:0)}if(RIG.sus&&RIG.sus.ch){const c=RIG.sus.ch;c.u.ph.value=(c.u.ph.value+(S.blq>.5&&!S.burn?0:S.v+S.slip)*dt/RIG.R*RIG.sus.s.r1/c.L)%1}RIG.rearW.rotation.z-=(BANC.v||(S.blq>.5&&!S.burn?0:S.v+S.slip))*dt/RIG.R;footD+=((mode=='play'&&!RIG.quad&&S.v<1.3&&S.th<.06?1:0)-footD)*min(1,7*dt);uMud.value=save.boue[save.bike]||0;uCas.value=usee(BK());uKm.value=min(1,Math.sqrt((save.km[save.bike]||0)/12e4));chaines(dt);trail.visible=!inStudio();uMudC.value.copy(MC[(save.boueT||{})[save.bike]|0]);RIG.frontW.rotation.z-=(S.th>.03?S.v*.8:S.v)*dt/RIG.R;RIG.fork.rotation.y=clamp(-S.st*(RIG.quad?lerp(.46,.12,clamp(S.v/22,0,1)):S.v<8?.16+.34*(S.piv||0):.05)+S.sly*.85+(home?.05:.035)*usee(BK()),-.62,.62);
 noseDraw();pasDraw();crsImage(dt);fantImage(dt);if(cr&&CHU)chuteMoto();else if(CHU){CHU=null;roll.rotation.set(roll.rotation.x,0,0);pitch.rotation.set(0,0,pitch.rotation.z)}
 quadMaj();csh[0].scale.y=csh[1].scale.y=RIG.quad?4.6:1;csh[2].scale.y=RIG.quad?1.7:1;csh[1].position.x=RIG.WB;csh[1].material.opacity=clamp(1-S.th*4,0,1);csh[2].position.x=RIG.WB/2*cos(min(S.th,1.4));csh[2].material.opacity=.5*clamp(1-S.th*.8,0,1);for(const o of csh)o.visible=!cr;
 beam.position.x=S.th*2;beam.scale.set(1,1,1);beam.visible=!cr&&S.th<.9;
 freinVue();if(!cr){visGeste(dt);visorStep(dt);pilote(dt);corps(dt);posteVif(dt);home?ninoPrep(dt):ninoPose();pose(clamp(S.lean+(S.thr-S.brk)*.15,-1,1),S.th,tt,RIG.fork.rotation.y,home?0:clamp(S.ph*1.6,-1,1));aniPose()};
 if(MAP.free){for(const c of cars)if(c.on){c.o.position.set(c.X,0,c.Z);c.o.rotation.set(0,-c.H,0,'YXZ')}}else for(const c of cars)if(c.on){const q=place(c.s,c.lat);c.o.position.set(q.x,q.y,q.z);c.o.rotation.set(slope(c.s)*c.dir,-q.h+(c.dir<0?PI:0),0,'YXZ')}
 const h=P.h,f=V(sin(h),0,-cos(h)),r=V(cos(h),0,sin(h));
 if(S.scr&&!cr&&rnd()<.8){const q=V(P.x,P.y+.05,P.z).addScaledVector(f,-.5);if(LOOSE())puff(q,f.clone().multiplyScalar(S.v*.3).setY(1),1,MAP.surf=='neige'?'snow':MAP.surf=='sable'?'sand':'dust',1.2);else{if(rnd()<.18)spark(q,f.clone().multiplyScalar(S.v),1);if(rnd()<.6)puff(q,f.clone().multiplyScalar(S.v*.35),1,'gomme',.8)}}
 if(!home&&!cr&&dt>.002){const back=tmp.set(P.x,P.y+.06,P.z).clone().addScaledVector(f,-.12).addScaledVector(r,RIG.quad?(rnd()<.5?-.42:.42):0),ve=f.clone().multiplyScalar(S.v*.25),dirt=LOOSE(),kd=MAP.surf=='neige'?'snow':MAP.surf=='sable'?'sand':'dust',pull=max(S.thr*(S.v>.5?.55:0),clamp(S.slip/6,0,1));
  if(dirt&&rnd()<dt*(8+44*pull)*min(1,S.v/5)){puff(back,ve.clone().addScaledVector(f,-2.5*pull),1,kd,.6+.5*pull);if(rnd()<pull*.9)puff(back,f.clone().multiplyScalar(S.v*.4-3-5*pull).setY(2+rnd()*2.5*pull),1+(pull>.6?1:0),kd=='snow'?'flake':kd=='sand'?'grain':'clod')}
  if(!dirt&&S.v>4&&abs(S.sly)>.2&&rnd()<dt*40*min(1,abs(S.sly)*2))puff(back,ve,1,'smoke',1.6);if(!dirt&&S.slip>1.5&&rnd()<dt*(20+60*min(1,S.slip/14)))puff(back,ve.clone().addScaledVector(f,-1.5-S.slip*.06).setY(.5),1,'smoke',2.2+min(3,S.slip*.16));
  if(save.rain&&!FLOC()&&S.v>4&&rnd()<dt*S.v*2.4)puff(back,ve.clone().setY(1.2),1,'water');
  if(!BK().t4&&!BK().elec&&(!BK().route||BK().scoot||BK().quad)&&rnd()<dt*(4+20*pull*(1.3-S.rpm)))S.stall>0||puff(RIG.ex?pitch.localToWorld(tmp.copy(RIG.ex)).clone():V(P.x,P.y,P.z).addScaledVector(f,-.45*cos(S.th)).addScaledVector(r,.12).setY(P.y+.75-.4*sin(S.th)),ve.clone().addScaledVector(f,-1.2),1,'smoke',.7+pull*.6);
  if((S.brk>.75&&S.v>5||S.blq>.5)&&S.th<.05&&!dirt&&rnd()<dt*30)puff(back,ve,1,'smoke',1.4);if(S.puf){puff(V(P.x,P.y+.05,P.z).addScaledVector(f,RIG.WB),ve,dirt?9:3,dirt?kd:'smoke',S.puf);S.puf=0}
  {const on=(dirt||S.slip>1.5||S.brk>.75&&S.v>4&&S.th<.05||S.blq>.4||S.piv>.3||abs(S.sly)>.14&&S.v>3)&&!S.air,ft=max(S.slip/6,S.blq||0,abs(S.sly)*2,.25),c=RIG.quad?[-.42,.42]:[0];tl[2]=RIG.quad?tl[2]:null;c.forEach((q,i)=>track(on,q?V(P.x+r.x*q,P.y,P.z+r.z*q):P,r.x,r.z,i*2,dirt?1:0,ft))}{const av=S.th<.03&&!S.air&&(dirt||S.brk>.75&&S.v>5);if(av){RIG.frontW.getWorldPosition(tmp);tmp.y=P.y+(tmp.y-P.y-RIG.R)*.9}if(RIG.quad)for(const i of[0,1])track(av,V(tmp.x+r.x*(i-.5)*.92,tmp.y,tmp.z+r.z*(i-.5)*.92),r.x,r.z,1+i*2,dirt?1:0,.2);else track(av,tmp,r.x,r.z,1,dirt?1:0,.2)}}
 pts.material.uniforms.h.value=gl.domElement.height/(2*Math.tan(cam.fov*D/2));{const[A,B,D_]=['position','col','dat'].map(k=>sg.attributes[k]);const dp=mode=='crash'?dt*S.slow:dt;for(let i=0;i<NP;i++){const q=sp[i];if(q.t>0){q.t-=dp;q.v.y-=q.g*dp;if(q.dr)q.v.multiplyScalar(max(0,1-q.dr*dp));q.p.addScaledVector(q.v,dp);const u=1-max(0,q.t)/q.T;if(q.g>5&&q.p.y<P.y+.03){q.p.y=P.y+.03;q.v.y*=-.4}A.setXYZ(i,q.p.x,q.p.y,q.p.z);B.setXYZW(i,q.c[0],q.c[1],q.c[2],q.a*(q.ad?1-u:(1-u)*min(1,u*8)));D_.setXY(i,lerp(q.s0,q.s1,sqrt(u)),q.ad)}else{B.setW(i,0);D_.setX(i,0)}}for(const a of[A,B,D_])a.needsUpdate=true}
 // caméra
 const tall=cam.aspect<.9;if(!orb.on){orb.t-=dt;if(orb.t<0&&!home){orb.y*=1-min(1,3*dt);orb.p*=1-min(1,3*dt)}}
 headG.visible=!fpv;rider.visible=!home||sheet=='pilote'||sheet=='figures'||sheet=='lieux'||!!ANI.pil;$('visor').hidden=!(fpv&&save.mask);visFilm(fpv);LENS=fpv?.62:0;uFP.value=fpv?lerp(.45,.93,doux().stand):0;shake=max(0,shake-dt*1.1);let fv;
 const tx=home&&!(ANI.L&&ANI.L.film)?(tall?0:sheet?.21:-.2):0,ty=home&&tall?(sheet?.25:.015):0;vo[0]+=(tx-vo[0])*min(1,7*dt);vo[1]+=(ty-vo[1])*min(1,7*dt);if(snap){vo[0]=tx;vo[1]=ty}
 const W=VW,H=VH;abs(vo[0])+abs(vo[1])>.002?cam.setViewOffset(W,H,vo[0]*W,vo[1]*H,W,H):cam.view&&cam.clearViewOffset();
 if(fpv){scene.updateMatrixWorld(true);headG.getWorldPosition(cp);const bb=LOOSE()?.014:.005;S.bb+=S.v*dt;const lv_=clamp(S.th/.7,0,1);cp.y+=lerp(ELB_()?-.045:0,.07,lv_)+bb*sin(S.bb*2.1)*min(1,S.v/8);{const d_=doux().stand;cp.y+=.05*d_;cp.addScaledVector(f,lerp(lerp(ELB_()?-.03:-.02,tall?-.22:-.17,lv_),.04,d_))}/* debout, le regard reste à la place de la tête, devant les épaules */fv=(tall?104:min(94,2*atan(1.95/cam.aspect)/D))+min(S.v,60)*.12+clamp((S.v-60)/350,0,1)*7;pitch.localToWorld(gv.copy(RIG.grip).setZ(0));const eg=atan2(gv.y-cp.y,Math.hypot(gv.x-cp.x,gv.z-cp.z))+fv*D*.5*lerp(.88,.66,lv_)-orb.p,e=min(eg,S.th*.42-(S.nz||0)*.35+sl-orb.p-lerp(tall?.44:.34,tall?.1:.12,lv_)+S.dip*.1),y=orb.y+S.yaw*.9;want.copy(f).multiplyScalar(cos(y-0)).addScaledVector(r,sin(y));ct.copy(cp).addScaledVector(want,5*cos(e));ct.y+=5*sin(e);cam.up.set(0,1,0).addScaledVector(r,sin(roll.rotation.x)*.55);snap=true}
 else{cam.up.set(0,1,0);let back,side,up,ahead,ly;
  if(home&&inStudio()){const a=(sheet=='pilote'?-2.2:sheet=='figures'?-1.75:-.95)+sin(tt*.22)*.3+orb.y+ANI.orb,m=(tall?5.6:4.7)*max(1,RIG.WB/1.6)*(sheet=='pilote'?.95:sheet=='figures'?1.12:1);back=-cos(a)*m-RIG.WB*.45;side=sin(a)*m*-1;up=.92+orb.p*3;ahead=RIG.WB*.45;ly=sheet=='pilote'?.98:sheet=='figures'?1.02:.70}
  else if(home){back=tall?2.2:1.7;side=tall?-4.7:-3.7;up=1.05;ahead=.45;ly=tall?1:.85}
  else if(save.cam==3){const k=min(S.v,45)*(sousAbri()?0:1),h=sousAbri()?2.2:tall?5.4:4.5;back=(tall?5:4.5)+k*.02;side=0;up=h+k*.02;ahead=7+k*.16;ly=.1;cam.up.addScaledVector(r,sin(lean)*.12)}
  else if(save.cam==1){back=.4;side=tall?-5.8:-4.6;up=1.5;ahead=tall?.7:1.2;ly=tall?.75:1}
  else{back=(tall?3.7:2.65)+min(S.v,45)*.016;side=0;up=(tall?1.75:1.5)+.22*sin(min(S.th,1.2));ahead=3.4;ly=tall?.95:1.04;cam.up.addScaledVector(r,sin(lean)*.3)}
  if(FUS.ch>0&&mode=='play'){const q=FUS.ch;back+=8*q;up+=2.6*q}
  const lim=inStudio()||MAP.free?-99:MAP.id=='mont'?-MAP.half-.1:MAP.id=='foret'?-MAP.half-.9:MAP.id=='neige'?-MAP.half-2:-11;if(S.lat+side<lim)side=lim-S.lat;if(!inStudio()&&MAP.id=='mont'&&S.lat+side>MAP.half+.6)side=MAP.half+.6-S.lat;
  if(home&&!inStudio()&&(MAP.id=='mont'||MAP.id=='auto')){side=max(side,-MAP.half+.4-S.lat);if(MAP.id=='mont')back=4.2}
  if(cr){const q=min(S.over,5);back+=2.9-q*.25;up+=.35-q*.12;side=side*.5+sin(min(q*.5,1.5))*3}
  if((orb.y||orb.p)&&!inStudio()){const q=atan2(side,-back)+orb.y,m=Math.hypot(side,back);side=sin(q)*m;back=-cos(q)*m;up=clamp(up+orb.p*4,.35,6)}
  if(PIL.arr&&mode=='play'){back=-3.4;side=0;up=1.7;ahead=-7;ly=.8}if(PIL.arr!=PIL.ar0){PIL.ar0=PIL.arr;snap=true}
  // pendant un burn, la caméra reste avec la roue avant et tourne à peine : on voit l'arrière balayer
  const pq=mode=='play'?S.pq||0:0,dh=P.ch===undefined?0:ecart(h-P.ch);P.ch=h;P.co=ecart((P.co||0)-(MAP.free?dh*pq:0));P.co*=Math.exp(-lerp(2.6,.45,pq)*dt);if(home||cr)P.co=0;const ha=h+P.co,hb=h+S.yaw+S.sly+(MAP.free?0:S.tour||0),fc=V(sin(ha),0,-cos(ha)),rc=V(cos(ha),0,sin(ha)),wq=RIG.WB*pq,Ax=P.x+wq*(sin(hb)-fc.x),Az=P.z+wq*(-cos(hb)-fc.z);
  want.set(Ax,P.y+up,Az).addScaledVector(fc,-back).addScaledVector(rc,side);const gd=hgt(S.s-back)+.35;if(want.y<gd)want.y=gd;if(MAP.free&&!inStudio()&&MAP.free!='mx'){const i=Math.round(want.x/CEL),j=Math.round(want.z/CEL),B=CEL/2-MAP.half-3.8,a=want.x-i*CEL,b=want.z-j*CEL;if(['bat','butte'].includes(typeDe(i,j))&&abs(a)<B&&abs(b)<B)B-abs(a)<B-abs(b)?want.x=i*CEL+Math.sign(a)*B:want.z=j*CEL+Math.sign(b)*B}if(home&&inStudio()){garCentre();garBorne(want,P.x+f.x*RIG.WB/2,P.z+f.z*RIG.WB/2)}look.set(Ax,P.y+ly+sin(sl)*ahead,Az).addScaledVector(fc,ahead);if(home&&inStudio())aniCam(want,look);P.ax=Ax;P.az=Az;
  if(cr){tmp.copy(rider.position).sub(root.position);tmp.y=0;if(tmp.length()>9)tmp.setLength(9);look.copy(root.position).addScaledVector(tmp,.5);look.y=P.y+.7;want.addScaledVector(tmp,.4)}
  if(snap){cp.copy(want);ct.copy(look);snap=false}
  P.px===undefined?tm2.set(0,0,0):tm2.set(P.ax-P.px,P.y-P.py,P.az-P.pz);if(tm2.length()<(ST.fus?90:20)){cp.add(tm2);ct.add(tm2)}const k=1-Math.exp(-(orb.on?16:6)*dt);cp.lerp(want,k);ct.lerp(look,k);fv=(home&&inStudio()?(tall?46:39):tall?66:54)+(home?0:min(S.v,55)*.42+clamp((S.v-60)/350,0,1)*14)}
 if(fpv){P.ax=P.x;P.az=P.z;P.ch=h}P.px=P.ax;P.py=P.y;P.pz=P.az;cam.position.copy(cp);if(shake&&!calm.matches){cam.position.x+=(rnd()-.5)*shake*.4;cam.position.y+=(rnd()-.5)*shake*.4}
 cam.lookAt(ct);fv+=home?0:save.fov;{/* vue de dehors : premier plan un peu plus loin, trois fois plus de précision sur les façades lointaines */const ne=!fpv&&(mode=='play'||mode=='crash')?.36:.12;if(abs(fv-cam.fov)>.05||cam.near!=ne){cam.fov=fv;cam.near=ne;cam.updateProjectionMatrix()}}
 plan();far.position.set(P.x,0,P.z);plane.position.y=['mer','miami','dunes'].includes(MAP.id)?-2:MAP.id=='mont'?-50:-.6-MAP.hill*1.5;rainStep(dt,mode=='pause'?0:S.v,f);funDraw(mode=='pause'?0:dt);fusDraw();
 studio.position.set(P.x,P.y,P.z);sun.target.position.set(P.x,P.y,P.z).addScaledVector(f,7);sun.position.copy(sun.target.position).addScaledVector(inStudio()?V(-.45,.85,.35).normalize():V(...pal().dp).normalize(),70);if(mode=='revoir')revCam(f,r);else if(mode=='photo')phoCam(f,r);mxPublic(dt);phares();miroirs();reflets();present(clamp((S.v-12)/28,0,1)*(home||cr?0:1));if(CLIP.on)clipImage(dt)}

/* ---------- commandes ---------- */
const stick=$('stick'),lz=$('lz'),keys={};let sid=null,oid=null,ox=0,oy=0,sx0=0,sy0=0;
/* joystick flottant : il se place sous le pouce ; courbe douce au centre */
const mv=e=>{const q=40;const[cx,cy]=XY(e);let x=(cx-sx0)/q,y=(cy-sy0)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;if(l>1.35){sx0=cx-x*q*1.35;sy0=cy-y*q*1.35;stick.style.left=sx0+'px';stick.style.top=sy0+'px'}}const cz=v=>{const a=max(0,abs(v)-.08)/.92;return Math.sign(v)*a**1.35};In.x=cz(x);In.y=cz(y);$('knob').style.transform=`translate(${x*q}px,${y*q}px)`};
const sup=e=>{if(e.pointerId!==sid)return;sid=null;In.x=In.y=0;$('knob').style.transform='';stick.classList.remove('on');stick.style.left=stick.style.top=''};
lz.addEventListener('pointerdown',e=>{if(sid!==null)return;sid=e.pointerId;try{lz.setPointerCapture(sid)}catch{}[sx0,sy0]=XY(e);stick.style.left=sx0+'px';stick.style.top=sy0+'px';stick.classList.add('on');mv(e)});lz.addEventListener('pointermove',e=>e.pointerId===sid&&mv(e));for(const t of['pointerup','pointercancel','lostpointercapture'])lz.addEventListener(t,sup);
/* poignée : on pose le pouce, on tire vers le bas pour ouvrir les gaz, vers le haut pour couper ; plus haut encore, on prend le levier de frein */
/* la poignée est dessinée comme un vrai cylindre : les rainures tournent avec les gaz */
let gzv=-1;function gazC(v){if(TOUCH&&abs(v-gzv)<.012)return;gzv=v;const c=$('gzc'),x=c.getContext('2d'),W=c.width,H=c.height,cy=H/2,R=H*.36,L=W*.21,Rr=W*.90,A=getComputedStyle(document.documentElement).getPropertyValue('--acc')||'#1f5cff';x.clearRect(0,0,W,H);
 const cyl=(a,b,r,c1,c2,c3)=>{const g=x.createLinearGradient(0,cy-r,0,cy+r);g.addColorStop(0,c3);g.addColorStop(.22,c1);g.addColorStop(.5,c2);g.addColorStop(1,'#050607');x.fillStyle=g;x.beginPath();x.roundRect(a,cy-r,b-a,2*r,r*.16);x.fill()};
 // cocotte, tube et collerette
 cyl(0,W*.10,R*.78,'#4a5157','#23282c','#16191b');cyl(W*.085,W*.135,R*.5,'#8f979d','#4d545a','#2a2f33');cyl(W*.125,W*.17,R*1.26,'#5b6369','#22272b','#14171a');
 cyl(L-W*.045,Rr,R,'#33383d','#191c1f','#0b0d0f');x.save();x.beginPath();x.roundRect(L-W*.045,cy-R,Rr-L+W*.045,2*R,R*.16);x.clip();
 const n=22,off=v*1.25;for(let i=0;i<n;i++){let a=(i/n*2*PI+off)%(2*PI);if(a>PI)continue;const y=cy-R*cos(a),h=max(.6,R*.155*sin(a));for(let k=0;k<15;k++){const w=(Rr-L)/15,X=L+k*w+(i%2?w*.5:0)-w*.25,l=.16+.62*sin(a)*(a<1.5?1:.55);x.fillStyle=`rgba(${150+40*(a<1.2?1:0)},158,166,${.34*l})`;x.fillRect(X,y-h/2,w*.74,h*.45);x.fillStyle=`rgba(0,0,0,${.75*sin(a)})`;x.fillRect(X,y,w*.74,h*.55)}}
 // repère de couleur : il descend quand on ouvre
 {const a=.42+off*.92,y=cy-R*cos(a),h=max(2,R*.2*sin(a));x.fillStyle=A;x.globalAlpha=.95;x.fillRect(L,y-h/2,Rr-L,h);x.globalAlpha=1}
 const g=x.createLinearGradient(0,cy-R,0,cy+R);g.addColorStop(0,'#000a');g.addColorStop(.17,'#ffffff30');g.addColorStop(.34,'#ffffff08');g.addColorStop(.62,'#0004');g.addColorStop(1,'#000d');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();cyl(Rr-W*.004,W*.965,R*1.12,'#59616a','#20252a','#101315');cyl(W*.955,W*.995,R*.72,A,A,'#0008')}
const mouse={g:0,b:0,c:0},ped=new Map(),pedals=()=>{for(const[k,id]of[['g','gas'],['b','brk'],['c','clu']]){let v=keys[k]||mouse[k]?1:0;for(const p of ped.values())if(p.id==id)v=max(v,p.v);In[k]=k=='c'&&(BK().elec||BK().scoot)?0:v;$(id).classList.toggle('on',v>0);if(k=='c')continue;k=='g'?gazC(v):$(id).style.setProperty('--v',v.toFixed(2))}ccUI()};
const POSE=.55,amt=(y,p)=>{if(p.id=='clu')return 1;if(p.id=='brk'){const r=BOX($('brk'));return clamp(.45+(r.t+r.h*.75-y)/(r.h*.9),.35,1)}const d=y-p.y;return clamp(d>0?POSE+d/32*(1-POSE):POSE+d/30*POSE,0,1)};
for(const id of['gas','brk','clu']){const el=$(id);el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch{}const y=XY(e)[1],p={id,y};p.v=amt(y,p);ped.set(e.pointerId,p);if(id=='gas')buzz(8);pedals()});
 el.addEventListener('pointermove',e=>{const p=ped.get(e.pointerId);if(!p)return;const y=XY(e)[1];if(id!='clu'){const B=BOX($('brk')),was=p.id;p.id=y<B.t+B.h?'brk':y>B.t+B.h+6?'gas':was;if(p.id!=was)p.y=p.id=='gas'?y+12:y;if(p.id=='gas'){if(y-p.y>46)p.y=y-46;if(p.y-y>42)p.y=y+42}}p.v=amt(y,p);pedals()});
 for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,e=>{ped.delete(e.pointerId);pedals()})}
/* glisser sur le décor fait tourner la caméra */
const cv=$('cv');cv.addEventListener('pointerdown',e=>{if(oid!==null||e.pointerType=='mouse'&&mode=='play'&&save.souris)return;oid=e.pointerId;[ox,oy]=XY(e);orb.on=true;try{cv.setPointerCapture(oid)}catch{}});cv.addEventListener('pointermove',e=>{if(e.pointerId!==oid)return;const[X_,Y_]=XY(e);orb.y-=(X_-ox)*.008;orb.p=clamp(orb.p+(Y_-oy)*.004,-.4,1);ox=X_;oy=Y_});for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(e.pointerId===oid){oid=null;orb.on=false;orb.t=1.6}});
const KM={ArrowUp:'g',KeyW:'g',Space:'b',ArrowDown:'b',KeyS:'b',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',KeyQ:'f',KeyE:'k',KeyC:'c',ShiftLeft:'c'};
const key=(e,d)=>{const k=KM[e.code];if(!k||mode!='play')return;e.preventDefault();keys[k]=d;pedals();if(sid===null){In.x=(keys.r?1:0)-(keys.l?1:0);In.y=(keys.k?1:0)-(keys.f?1:0)}};
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;ccKey(e.code,1);if(!e.repeat&&e.code=='KeyH'&&mode=='play')ccMin();if(e.code=='Escape'||e.code=='KeyP')return mode=='play'?pause():mode=='pause'?resume():sheet&&openSheet('');if(mode=='play'&&!e.repeat&&(e.code=='KeyX'||e.code=='KeyZ'))shift(e.code=='KeyX'?1:-1);if(mode=='play'&&!e.repeat&&/^Digit[1-6]$/.test(e.code)){const t=figOn()[e.code[5]-1];if(t)doTrick(t.id)}if(!e.repeat&&e.code=='KeyV')visorToggle();if(!e.repeat&&e.code=='KeyK')kick();if(!e.repeat&&e.code=='KeyC'&&mode=='play')modeE();if(!e.repeat&&e.code=='KeyT'&&mode=='play')fusAntiB();if(!e.repeat&&e.code=='KeyR'&&(mode=='play'||mode=='crash')&&!TU.on)play();if(!e.repeat&&e.code=='Tab'&&mode=='play'){e.preventDefault();$('bCam').click()}if(!e.repeat&&e.code=='KeyF')plein();if((e.code=='Enter'||e.code=='Space')&&mode!='play'&&!sheet&&document.activeElement==document.body){e.preventDefault();mode=='home'?go():mode=='pause'?resume():!$('end').hidden&&play();return}key(e,true)});addEventListener('keyup',e=>{ccKey(e.code,0);key(e,false)});addEventListener('blur',()=>{$('cc').querySelectorAll('.on').forEach(k=>k.classList.remove('on'))});
let padOn=false;
for(const[i,d]of[['gUp',1],['gDn',-1]])$(i).addEventListener('pointerdown',()=>mode=='play'&&shift(d));
/* figures où aucun pied ne peut retenir la moto à l'arrêt */
const PIEDS2=['stand','gen','gre','can','fla','high','side','sup','cer'];
function doTrick(id){if(mode!='play')return;if(tk.has(id)){tk.delete(id);return}if(S.th<=20*D){if(id=='drag')return say('Lève d’abord : la main ne touche le sol que très cabré',1.4);if(S.v<.5&&PIEDS2.includes(id))return say('Roule un peu d’abord',.9);if(S.th<=0&&!SM_.includes(id))say('En place, lève quand tu veux',1.1)}
 // une figure de corps et une figure de mains peuvent se combiner ; deux du même genre se remplacent
 const t=TK(id);for(const k of[...tk])if(TK(k).s==t.s||t.s==3||TK(k).s==3||(k=='sup'&&SM_.includes(id))||(id=='sup'&&SM_.includes(k)))tk.delete(k);tk.add(id);if(id=='drag'&&S.th<RIG.scrape-.14)say('Cabre plus pour toucher le sol',1.2);if(SM_.includes(id))say('Gaz coupés : tiens l’équilibre au joystick',1.3)}
for(const t of['contextmenu','selectstart','gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.scr'))e.preventDefault()},{passive:false});
/* sous un toit, la caméra plongeante reste sous le plafond */
const sousAbri=()=>{if(!MAP.free||MAP.free=='mx')return false;const i=Math.round(P.x/CEL),j=Math.round(P.z/CEL),b=CEL/2-MAP.half-4;return typeDe(i,j)=='planque'&&abs(P.x-i*CEL)<b&&abs(P.z-j*CEL)<b};
const release=()=>{for(const k in keys)keys[k]=false;mouse.g=mouse.b=mouse.c=0;ped.clear();sid=null;In.x=In.y=0;padOn=false;$('knob').style.transform='';stick.classList.remove('on');stick.style.left=stick.style.top='';pedals()};

/* souris sur ordinateur : clic gauche gaz, clic droit frein, déplacement pour diriger et doser l'appui */
const cvm=e=>{if(e.pointerType!='mouse'||mode!='play'||!save.souris||TOUCH)return false;return true};
addEventListener('pointerdown',e=>{if(!cvm(e)||e.target.closest('button'))return;audio();mouse[e.button==2?'b':e.button==1?'c':'g']=1;pedals()});
addEventListener('pointerup',e=>{if(e.pointerType!='mouse')return;mouse[e.button==2?'b':e.button==1?'c':'g']=0;if(mode=='play'&&!e.buttons&&!keys.l&&!keys.r&&!keys.k&&!keys.f)In.x=In.y=0;pedals()});
addEventListener('pointermove',e=>{if(!cvm(e))return;if(e.buttons!==undefined){mouse.g=e.buttons&1;mouse.b=e.buttons>>1&1;mouse.c=e.buttons>>2&1;pedals()}if(keys.l||keys.r||keys.k||keys.f)return;if(!e.buttons){In.x=In.y=0;return}const cz=v=>Math.sign(v)*max(0,abs(v)-.06)**1.2;In.x=clamp(cz((e.clientX/VW-.5)*3),-1,1);In.y=clamp(cz((e.clientY/VH-.5)*2.6),-1,1)});
addEventListener('wheel',e=>{if(mode=='play'&&save.gear!='auto'&&abs(e.deltaY)>20&&S.cut<-.15)shift(e.deltaY<0?1:-1)},{passive:true});
/* gouttes sur la visière en vue pilote */
const dcv=$('drops'),dcx=dcv.getContext('2d'),DR=[];let dT=0;
function drops(dt){const on=save.cam==2&&mode=='play'&&(save.rain||MP().surf=='neige')&&visA<.5;if(dcv.hidden==on)dcv.hidden=!on;if(!on){DR.length=0;return}const W=dcv.width,H=dcv.height,sn=MP().surf=='neige';
 if((dT-=dt)<0&&DR.length<70){dT=(sn?.06:.035)+rnd()*.03;DR.push({x:rnd()*W,y:rnd()*H,r:(2+rnd()*rnd()*11)*H/420,t:0,k:rnd()})}
 dcx.clearRect(0,0,W,H);const w=S.v/30;for(let i=DR.length;i--;){const d=DR[i];d.t+=dt;const dx=(d.x-W/2)/W,sp=w*w*H*.55*(d.r/6)*dt;d.x+=dx*sp*2;d.y+=(-sp*(.4+d.k)+(1-min(1,w*1.6))*d.r*d.r*.12*dt*H/420);d.r-=dt*(.4+w*1.6)*H/420;if(d.r<1||d.y<-20||d.y>H+20){DR.splice(i,1);continue}
  if(sn){dcx.fillStyle=`rgba(240,246,255,${.55*min(1,d.t*6)})`;dcx.beginPath();dcx.arc(d.x,d.y,d.r*.8,0,7);dcx.fill();continue}
  const g=dcx.createRadialGradient(d.x-d.r*.3,d.y+d.r*.35,d.r*.1,d.x,d.y,d.r);g.addColorStop(0,'rgba(235,242,250,.50)');g.addColorStop(.55,'rgba(150,165,180,.16)');g.addColorStop(.9,'rgba(10,14,20,.42)');g.addColorStop(1,'rgba(10,14,20,0)');dcx.fillStyle=g;dcx.beginPath();dcx.ellipse(d.x,d.y,d.r,d.r*(1+w*.5),0,0,7);dcx.fill();dcx.fillStyle='rgba(255,255,255,.75)';dcx.beginPath();dcx.arc(d.x-d.r*.3,d.y-d.r*.38,d.r*.14,0,7);dcx.fill()}}
