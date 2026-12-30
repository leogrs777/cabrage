'use strict';
/* Matières calculées au démarrage (couleur, relief, brillance), végétation, ciel et traitement d'image. Aucun fichier image à charger. */
const rnds=s=>()=>{s=s*16807%2147483647;return s/2147483647};
const lat=(()=>{const r=rnds(77),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a})();
/* bruit répétable sur une période entière */
const vn=(x,y,p,k=0)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>lat[(((a%p+p)%p)*131+((b%p+p)%p)*7919+k*977)&65535];return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
const fb=(u,v,p,o,k=0)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(u*p,v*p,p,k+i);t+=a;a*=.5;p*=2}return s/t};
/* f(u,v) renvoie [relief 0-1, r, g, b (0-255), rugosité 0-1] */
/* matières déjà cuites (cuits/*.webp) : lues en image au lieu d'être recalculées à chaque lancement ; sans image, on recalcule */
const CUIT=window.CUITS||{},cuire=location.search.includes('cuire'),RECU={};
function lireCuit(nom,n,cote,f,poser){const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);poser(x.getImageData(0,0,c.width,c.height).data,c.width,c.height)}catch{f()}};i.onerror=f;i.src='cuits/'+nom+cote+'.webp?v='+CUIT[nom][4]}
function surfCuite(n,str,f,nom){const q=CUIT[nom],t1=(r,g,b,s)=>{const t=new T.DataTexture(new Uint8Array([r,g,b,255]),1,1,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=min(8,gl.capabilities.getMaxAnisotropy());if(s)t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t},met=(t,d,w,h)=>{t.image={data:d,width:w,height:h};t.needsUpdate=true};
 let O=0,A=0,B=0,C_=0;const nr=()=>{if(O)return;O=1;B=t1(128,128,255);C_=t1(0,q[3],0);lireCuit(nom,n,'_n',()=>{const s=surfCalc(n,str,f);met(B,s.normalMap.image.data,n,n);met(C_,s.roughnessMap.image.data,n,n)},(d,W,H)=>{const m=new Uint8Array(H*H*4),r=W>2*H?new Uint8Array(H*H*4):0;for(let j=0;j<H;j++)for(let i=0;i<H;i++){const k=(j*H+i)*4,a=d[(j*W+i)*4],b=d[(j*W+i+H)*4],x=a/127.5-1,y=b/127.5-1;m[k]=a;m[k+1]=b;m[k+2]=(sqrt(max(0,1-x*x-y*y))*.5+.5)*255;m[k+3]=255;if(r){r[k+1]=d[(j*W+i+2*H)*4];r[k+3]=255}}met(B,m,H,H);if(r)met(C_,r,H,H)})};
 return{get map(){if(!A){A=t1(q[0],q[1],q[2],1);lireCuit(nom,n,'_c',()=>met(A,surfCalc(n,str,f).map.image.data,n,n),(d,W,H)=>met(A,new Uint8Array(d.buffer),W,H))}return A},get normalMap(){nr();return B},get roughnessMap(){nr();return C_}}}
function surf(n,str,f,nom){if(nom&&!cuire&&CUIT[nom])return surfCuite(n,str,f,nom);const s=surfCalc(n,str,f);if(nom&&cuire)RECU[nom]=[n,s];return s}
function surfCalc(n,str,f){const c=new Uint8Array(n*n*4),r=new Uint8Array(n*n*4),m=new Uint8Array(n*n*4),h=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=f(i/n,j/n),k=j*n+i;h[k]=q[0];c[k*4]=clamp(q[1],0,255);c[k*4+1]=clamp(q[2],0,255);c[k*4+2]=clamp(q[3],0,255);c[k*4+3]=255;r[k*4+1]=clamp(q[4],0,1)*255;r[k*4+3]=255}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,dx=(h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n])*str,dy=(h[((j+1)%n)*n+i]-h[((j+n-1)%n)*n+i])*str,l=Math.hypot(dx,dy,1);m[k*4]=(-dx/l*.5+.5)*255;m[k*4+1]=(-dy/l*.5+.5)*255;m[k*4+2]=(1/l*.5+.5)*255;m[k*4+3]=255}
 const T_=(d,s)=>{const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=min(8,gl.capabilities.getMaxAnisotropy());if(s)t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t};
 return{map:T_(c,1),normalMap:T_(m),roughnessMap:T_(r)}}
const crack=(u,v,p,k)=>{const a=fb(u,v,p,4,k);return clamp(1-abs(a-.5)*70,0,1)*clamp((fb(u,v,2,2,k+9)-.6)*9,0,1)};
let lofQ=5;
/* reflets au sol : image, matrice de projection, marche/arrêt */
const rfVide=new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat);rfVide.needsUpdate=true;const uRf={value:rfVide},uRm={value:new T.Matrix4()},uRo={value:0};
const uT={value:0},uWet={value:0},WPOS='varying vec3 vWp;varying float vDp;\n';
/* variation à grande échelle : casse la répétition des textures ; flaques sous la pluie */
const NOISE=`float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n`;
const macro=(m,amt,wet)=>{m.customProgramCacheKey=()=>'macro'+amt+'/'+(wet||0);m.onBeforeCompile=s=>{s.uniforms.uWet=uWet;if(wet)Object.assign(s.uniforms,{uRf,uRm,uRo,uT});s.vertexShader=WPOS+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader='uniform float uWet;'+(wet?'uniform sampler2D uRf;uniform mat4 uRm;uniform float uRo,uT;':'')+WPOS+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 mp=vWp.xz+vec2(vWp.y*.7,vWp.y)+4000.;float mc=ns(mp*.09)*.6+ns(mp*.4)*.4;diffuseColor.rgb*=1.+${amt.toFixed(2)}*(mc-.5);float pud=${wet?'uWet*smoothstep(.5,.62,ns(vWp.xz*.33+900.)*.7+ns(vWp.xz*1.1+400.)*.3)':'0.'};diffuseColor.rgb*=1.-.28*uWet-.25*pud;`)
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,'+(wet?'.32':'.55')+',uWet*.8);roughnessFactor=mix(roughnessFactor,.04,pud);')
 .replace('#include <normal_fragment_maps>','vec3 n0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,n0,pud*.95));');
 if(wet)s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>',`if(uRo>.5&&vWp.y<.5){vec4 rp=uRm*vec4(vWp.x,.02,vWp.z,1.);if(rp.w>0.){vec2 ru=rp.xy/rp.w;float vd=length(cameraPosition-vWp),fa=1./(1.+vd*.10);
  vec2 rg=vWp.xz*2.6,gi=floor(rg),gf=fract(rg)-.5;float gh=h2(gi+17.),gt=fract(uT*(.9+gh*.5)+gh*7.),gd=length(gf-(vec2(h2(gi),h2(gi+3.))-.5)*.4),on=sin((gd-gt*.42)*52.)*exp(-pow((gd-gt*.42)*15.,2.))*(1.-gt)*fa;
  vec2 jt=(vec2(ns(vWp.xz*9.),ns(vWp.xz*9.+50.))-.5)*(1.-pud)*.030*fa*2.+vec2(on)*.012*(pud*.8+.2);float fl=(1.-pud)*.030+.0015;vec3 rc=vec3(0.);float rw=0.;for(int i=-3;i<4;i++){float o=float(i)/3.,k=1.-abs(o)*.6;rc+=min(texture2D(uRf,clamp(ru+jt+vec2(o*fl*.10,o*fl*(.6+.4*h2(vWp.xz*37.))),.002,.998)).rgb,vec3(6.))*k;rw+=k;}rc/=rw;
  float co=clamp((cameraPosition.y-vWp.y)/vd,0.,1.),fr=.05+.95*pow(1.-co,4.);gl_FragColor.rgb=mix(gl_FragColor.rgb,rc,clamp(fr*mix(.52,.96,pud),0.,.94));}}
#include <tonemapping_fragment>`)};return m};
const MT={},matDef={};
const defM=(k,scale,str,f,o={},amt=.35,wet=0,n=512)=>{matDef[k]=scale;Object.defineProperty(MT,k,{configurable:true,get(){const m=macro(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:0,...surf(n,str,f,k),...o}),amt,wet);Object.defineProperty(MT,k,{value:m});return m}})};
defM('road',2.6,.95,(u,v)=>{const g=vn(u*190,v*190,190,1),g2=vn(u*256,v*256,256,4),b=fb(u,v,4,4,2),c=crack(u,v,3,5),s=60+b*22+(g>.74?20:0)*g2+(g2-.5)*13-c*12;return[g*.55+g2*.35-c*.35,s,s*1.005,s*1.03,.86+.1*b-(g>.72?.12:0)]},{},.42,1);
defM('dirt',4.5,4,(u,v)=>{const b=fb(u,v,5,6,3),g=vn(u*90,v*90,90,2),w=fb(u,v,9,3,8)*.07,p=clamp((vn((u+w)*70,(v+w)*70,70,6)-.82)*5,0,1)*.6,t=vn(u*220,v*220,220,1);return[b*.9+p*.55+t*.12,104+b*62+p*46+t*18,76+b*46+p*46+t*14,50+b*32+p*44+t*10,.93-.15*p]},{},.5,1);
defM('grass',3.4,2.6,(u,v)=>{const b=fb(u,v,6,5,1),t=vn(u*170,v*60,60*0+170,2),t2=vn(u*70,v*200,200,5),d=clamp((fb(u,v,4,4,8)-.56)*5,0,1);const k=.55+.5*b+.3*(t*t2);return[t*.5+t2*.5+b*.4,lerp(74*k,118*k,d),lerp(98*k,104*k,d),lerp(38*k,62*k,d),.96]},{},.6);
defM('sand',5,5,(u,v)=>{const b=fb(u,v,7,5,2),t=vn(u*200,v*200,200,3);return[b+.25*t,206+b*30+t*12,178+b*28+t*12,134+b*26+t*10,.95]},{},.25);
defM('snow',5,3.2,(u,v)=>{const b=fb(u,v,5,6,3),t=vn(u*230,v*230,230,2),g=vn(u*110,v*110,110,5);return[b*1.1+t*.12+g*.1,214+b*34+t*8,222+b*28+t*8,236+b*18+t*4,.62+.3*t]},{},.12);
defM('dune',4,3.2,(u,v)=>{const w=fb(u,v,4,4,4),r=sin((v*26+w*5)*2*PI)*.5+.5,t=vn(u*220,v*220,220,3);return[r*.55+w*.6+t*.14,205+r*18+t*14,150+r*16+t*12,98+r*12+t*9,.96]},{},.22);
defM('walk',2.4,3.5,(u,v)=>{const a=(u*4)%1,c=(v*4)%1,j=min(a,1-a,c,1-c)<.022?1:0,id=lat[(floor(u*4)*5+floor(v*4)*17)&65535],b=fb(u,v,8,4,1),t=vn(u*200,v*200,200,2);const s=(150+b*36+id*22+t*12)*(j?.62:1);return[(j?0:.7)+b*.1+t*.08,s,s*.97,s*.92,.85]},{},.3,1);
defM('wall',3.5,3.5,(u,v)=>{const b=fb(u,v,5,5,3),t=vn(u*130,v*130,130,2),s=212+b*30+t*10;return[t*.5+b*.8,s,s*.99,s*.97,.92]},{},.28);
defM('rock',7,16,(u,v)=>{const b=fb(u,v,4,6,2),r=1-abs(fb(u,v*1,6,5,7)-.5)*2,k=.5+.6*b+.25*r;return[b*.8+r*.7,112*k,101*k,86*k,.95]},{},.5);
defM('wood',1.6,5,(u,v)=>{const g=fb(u,v*.0+.3,24,2,3)*.6+vn(u*60,v*4,60,2)*.4,s=.65+.5*g;return[g,140*s,108*s,74*s,.85]},{},.2,0,256);
defM('metal',1.5,1,(u,v)=>{const t=vn(u*64,v*64,64,2);return[t*.2,196+t*16,202+t*16,206+t*16,.45+.2*t]},{metalness:.75},.15,0,128);

/* ---------- façades : une image couvre 4 fenêtres sur 4 étages ---------- */
function canv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const cTex=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=min(8,gl.capabilities.getMaxAnisotropy());if(srgb)t.encoding=T.sRGBEncoding;return t};
function facadeMat(kind){const N=1024,B=256,a=canv(N,N),r=canv(N/2,N/2),e=canv(N/2,N/2),x=a.getContext('2d'),y=r.getContext('2d'),z=e.getContext('2d'),q=rnds(kind*991+13);y.scale(.5,.5);z.scale(.5,.5);
 x.fillStyle='#e9e6e0';x.fillRect(0,0,N,N);y.fillStyle='#00e000';y.fillRect(0,0,N,N);z.fillStyle='#000';z.fillRect(0,0,N,N);
 for(let i=0;i<9000;i++){x.fillStyle=q()<.5?'#00000008':'#ffffff10';x.fillRect(q()*N,q()*N,1+q()*5,1+q()*4)}
 if(kind==2)for(let j=0;j<64;j++)for(let i=0;i<26;i++){const s=150+q()*60;x.fillStyle=`rgb(${s+20},${s*.72},${s*.6})`;x.fillRect(i*40+(j%2)*20+1.500,j*16+1.500,37,13)}
 const glass=(X,Y,W,H,lit)=>{const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'#53656f');g.addColorStop(.45,'#28343b');g.addColorStop(1,'#161d22');x.fillStyle=g;x.fillRect(X,Y,W,H);if(q()<.6){x.fillStyle=`rgba(236,226,208,${.25+q()*.4})`;const w=W*(.18+q()*.2);x.fillRect(X,Y,w,H);x.fillRect(X+W-w,Y,w,H);for(let k=0;k<6;k++){x.fillStyle='#00000022';x.fillRect(X+k*w/6,Y,2,H);x.fillRect(X+W-w+k*w/6,Y,2,H)}}y.fillStyle='#001400';y.fillRect(X,Y,W,H);if(lit){const g2=z.createLinearGradient(0,Y,0,Y+H);g2.addColorStop(0,'#ffcf8a');g2.addColorStop(1,'#b87436');z.fillStyle=g2;z.fillRect(X,Y,W,H);z.fillStyle='#00000055';z.fillRect(X+W*q()*.7,Y+H*.4,W*.25,H*.6)}};
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*B,Y=j*B,lit=q()<.38;
  if(kind==1){x.fillStyle='#8d9296';x.fillRect(X,Y+34,B,170);glass(X+6,Y+40,B/2-10,158,lit);glass(X+B/2+4,Y+40,B/2-10,158,q()<.3);x.fillStyle='#00000040';x.fillRect(X,Y+34,B,9);x.fillStyle='#0000001c';x.fillRect(X,Y+204,B,22)}
  else{const w=kind==3?104:92,h=kind==3?178:142,x0=X+B/2-w/2,y0=Y+(kind==3?42:52);if(kind==3){x.fillStyle='#cfc8ba';x.fillRect(x0-16,y0-20,w+32,h+30);x.fillStyle='#f4efe4';x.fillRect(x0-12,y0-16,w+24,h+22);x.fillStyle='#d9d1c1';x.fillRect(x0-24,y0-30,w+48,12)}
   else{x.fillStyle='#ffffff';x.fillRect(x0-8,y0-8,w+16,h+14)}
   glass(x0,y0,w,h,lit);x.fillStyle='#f2f0ea';x.fillRect(x0+w/2-4,y0,8,h);x.fillRect(x0,y0+h*.32,w,6);x.strokeStyle='#f2f0ea';x.lineWidth=7;x.strokeRect(x0+3,y0+3,w-6,h-6);x.fillStyle='#00000066';x.fillRect(x0,y0,w,9);x.fillRect(x0,y0,5,h);
   if(kind==0)for(const s of[-1,1]){const sx=s<0?x0-8-46:x0+w+8;x.fillStyle='#3f6a72';x.fillRect(sx,y0-6,46,h+10);for(let k=0;k<20;k++){x.fillStyle='#00000040';x.fillRect(sx+5,y0+k*7.200,36,2.500);x.fillStyle='#ffffff18';x.fillRect(sx+5,y0+k*7.200+3,36,2)}x.fillStyle='#00000030';x.fillRect(s<0?sx-5:sx+46,y0-2,6,h+10)}
   x.fillStyle='#f4f1ea';x.fillRect(x0-14,y0+h+4,w+28,11);const g=x.createLinearGradient(0,y0+h+15,0,y0+h+60);g.addColorStop(0,'#00000050');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(x0-14,y0+h+15,w+28,45);
   if(kind==3){x.fillStyle='#1c1f22';for(let k=0;k<14;k++)x.fillRect(x0-14+k*10,y0+h-50,3,56);x.fillRect(x0-16,y0+h-54,w+32,5)}}
  if(kind!=1){x.fillStyle='#00000014';x.fillRect(X,Y+B-6,B,6);x.fillStyle='#ffffff30';x.fillRect(X,Y,B,4)}}
 return macro(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:cTex(a,1),roughnessMap:cTex(r),roughness:1,metalness:0,emissive:0xffffff,emissiveMap:cTex(e,1),emissiveIntensity:0,envMapIntensity:1}),.22)}
function shopMat(){const W=2048,H=512,a=canv(W,H),e=canv(W/2,H/2),r=canv(W/2,H/2),x=a.getContext('2d'),z=e.getContext('2d'),y=r.getContext('2d'),q=rnds(4242);z.scale(.5,.5);y.scale(.5,.5);y.fillStyle='#00d800';y.fillRect(0,0,W,H);
 const S=[['CAFÉ DU PORT','#1f4d3a'],['BOULANGERIE','#7a3b1f'],['GARAGE 125','#1c2329'],['PHARMACIE','#e9ece8'],['LIBRAIRIE','#27415f'],['LA PLAGE','#b8493a'],['MOTO SHOP','#101418'],['FLEURS','#5e6e3c']];
 S.forEach(([t,c],i)=>{const X=i*256;x.fillStyle=c;x.fillRect(X,0,256,H);for(let k=0;k<400;k++){x.fillStyle='#0000000c';x.fillRect(X+q()*256,q()*H,30*q(),2)}x.fillStyle='#d8d2c6';x.fillRect(X,0,8,H);
  x.fillStyle='#00000033';x.fillRect(X+8,96,248,8);x.font=`700 40px ${FN0}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=c=='#e9ece8'?'#0e7a3c':'#f7efdc';x.fillText(t,X+132,56,220);z.fillStyle='#000';z.fillRect(X,0,256,H);
  const gl_=(X0,W0,Y0,H0)=>{const g=x.createLinearGradient(0,Y0,0,Y0+H0);g.addColorStop(0,'#3c4a52');g.addColorStop(1,'#10161a');x.fillStyle=g;x.fillRect(X0,Y0,W0,H0);for(let k=0;k<7;k++){x.fillStyle=`hsl(${20+q()*40},${8+q()*14}%,${16+q()*26}%)`;const w=10+q()*26,h=20+q()*70;x.fillRect(X0+q()*(W0-w),Y0+H0-h-6,w,h)}y.fillStyle='#001000';y.fillRect(X0,Y0,W0,H0);const g2=z.createLinearGradient(0,Y0,0,Y0+H0);g2.addColorStop(0,'#ffd79a');g2.addColorStop(1,'#8f5a2c');z.fillStyle=g2;z.fillRect(X0,Y0,W0,H0)};
  gl_(X+22,130,118,300);gl_(X+170,72,118,380);x.fillStyle='#00000055';x.fillRect(X+22,118,130,10);x.fillRect(X+170,118,72,10);x.fillStyle='#c9c9c4';x.fillRect(X+232,290,4,60);x.fillStyle='#ffffff18';x.beginPath();x.moveTo(X+40,118);x.lineTo(X+80,118);x.lineTo(X+50,418);x.lineTo(X+22,418);x.fill();x.fillStyle='#00000040';x.fillRect(X,H-22,256,22)});
 return macro(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:cTex(a,1),roughnessMap:cTex(r),roughness:1,emissive:0xffffff,emissiveMap:cTex(e,1),emissiveIntensity:0}),.12)}
const FN0='"Barlow Condensed","Arial Narrow",Impact,sans-serif';
for(const[k,f]of[['f0',()=>facadeMat(0)],['f1',()=>facadeMat(1)],['f2',()=>facadeMat(2)],['f3',()=>facadeMat(3)],['shop',shopMat]])Object.defineProperty(MT,k,{configurable:true,get(){const m=f();Object.defineProperty(MT,k,{value:m});return m}});

/* ---------- végétation : feuillages découpés dans une seule image ---------- */
const FOL=(()=>{const N=1024,c=canv(N,N),x=c.getContext('2d'),q=rnds(5150);
 const leaf=(X,Y,a,l,w,col)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.5,-w,l,0);x.quadraticCurveTo(l*.5,w,0,0);x.fill();x.strokeStyle='#ffffff22';x.lineWidth=1;x.beginPath();x.moveTo(0,0);x.lineTo(l,0);x.stroke();x.restore()};
 const gr=(h,s,l)=>`hsl(${h+(q()-.5)*16},${s+(q()-.5)*12}%,${l+(q()-.5)*16}%)`;
 for(let i=0;i<430;i++){const a=q()*2*PI,r=sqrt(q())*205,X=256+cos(a)*r,Y=256+sin(a)*r;leaf(X,Y,a+(q()-.5)*2,26+q()*24,8+q()*5,gr(92,38,20+i/430*17))}
 x.strokeStyle='#4a3424';x.lineWidth=9;x.beginPath();x.moveTo(516,256);x.lineTo(1000,256);x.stroke();for(let i=0;i<900;i++){const t=q(),X=520+t*480,s=i%2?1:-1,l=(150*(1-t)+26)*(.5+.5*q());x.strokeStyle=gr(118,28,14+i/900*14);x.lineWidth=3.200;x.beginPath();x.moveTo(X,256);x.lineTo(min(1020,X+l*.75),256+s*l*(.6+.7*q()));x.stroke()}
 for(let i=0;i<46;i++){const t=i/46,Y=1012-t*480;for(const s of[-1,1])leaf(128,Y,-PI/2+s*(1.05-.55*t),118*(1-.55*t*t),7,gr(88,40,24+t*8))}x.strokeStyle='#8d8a4a';x.lineWidth=6;x.beginPath();x.moveTo(128,1022);x.lineTo(128,530);x.stroke();
 x.fillStyle='#6b533e';x.fillRect(256,512,256,512);for(let i=0;i<1500;i++){x.fillStyle=q()<.5?'#2f221888':'#a08a7060';x.fillRect(258+q()*250,512+q()*500,2+q()*5,10+q()*38)}
 for(let i=0;i<150;i++){const X=560+q()*420,h=180+q()*300;x.strokeStyle=gr(78,38,24+q()*18);x.lineWidth=5+q()*4;x.beginPath();x.moveTo(X,1022);x.quadraticCurveTo(X+(q()-.5)*60,1022-h*.6,X+(q()-.5)*190,1022-h);x.stroke()}
 const d=x.getImageData(0,0,N,N).data,o=new Uint8Array(d.length);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4,s=((N-1-j)*N+i)*4,al=d[k+3],bg=i<512&&j<512?[44,66,24]:j<512?[26,44,24]:i<256?[56,78,30]:[72,92,38];for(let c_=0;c_<3;c_++)o[s+c_]=al>60?d[k+c_]:bg[c_];o[s+3]=al}
 const t=new T.DataTexture(o,N,N,T.RGBAFormat);t.encoding=T.sRGBEncoding;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
const SWAY=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 float ph=instanceMatrix[3][0]+instanceMatrix[3][2];transformed.x+=sin(uT*1.3+ph+position.y*.5)*.012*position.y*position.y*.35;transformed.z+=cos(uT*1.1+ph*.7)*.008*position.y*position.y*.35;
#endif`)};
const folM=new T.MeshStandardMaterial({map:FOL,alphaTest:.42,side:T.DoubleSide,roughness:.8,envMapIntensity:.9});
/* ombre au cœur du feuillage et lumière qui passe à travers les feuilles à contre-jour */
const FEU_=s=>{s.vertexShader='attribute float ao;varying float vAo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=ao;');s.fragmentShader='varying float vAo;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vAo;').replace('#include <tonemapping_fragment>',`#if NUM_DIR_LIGHTS > 0
 gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.05,1.15,.45)*directionalLights[0].color*pow(clamp(dot(-normalize(vViewPosition),directionalLights[0].direction)*.5+.5,0.,1.),4.)*.30*vAo;
#endif
#include <tonemapping_fragment>`)};
folM.onBeforeCompile=s=>{SWAY(s);FEU_(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
const folS=folM.clone();folS.onBeforeCompile=s=>{SWAY(s);s.vertexShader='varying vec3 vSn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSn=vec3(normal.y,position.y,position.x*3.+position.z*5.);');s.fragmentShader='varying vec3 vSn;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat sw=smoothstep(.25,.75,vSn.x+.18*sin(vSn.z*3.1)+.12*sin(vSn.y*7.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.98),sw*.92);').replace('#include <normal_fragment_begin>','float faceDirection=1.0;vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};folS.customProgramCacheKey=()=>'neige';
const folD=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:FOL,alphaTest:.42,side:T.DoubleSide});folD.onBeforeCompile=SWAY;
class Fol{constructor(){this.p=[];this.n=[];this.t=[];this.a=[];this.ao=()=>1}
 quad(a,b,c,d,r,n){const[u0,v0,u1,v1]=r,P=[a,b,c,a,c,d],U=[[u0,v0],[u1,v0],[u1,v1],[u0,v0],[u1,v1],[u0,v1]],N=typeof n=='function'?n:()=>n;P.forEach((q,i)=>{this.p.push(...q);this.n.push(...N(q));this.t.push(...U[i]);this.a.push(this.ao(q))})}
 trunk(pts,n=7){for(let k=0;k<pts.length-1;k++)for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,[A,B]=[pts[k],pts[k+1]],q=(p,t)=>[p[0]+cos(t)*p[3],p[1],p[2]+sin(t)*p[3]],P=[q(A,a),q(A,b),q(B,b),q(B,a)],nr=t=>[cos(t),.1,sin(t)];const s=this.n.length;this.quad(...P,[.26+i/n*.23,.02,.26+(i+1)/n*.23,.48],[0,1,0]);[a,b,b,a,b,a].forEach((t,j)=>{const v=nr(t);this.n[s+j*3]=v[0];this.n[s+j*3+1]=v[1];this.n[s+j*3+2]=v[2]})}}
 geo(){const g=new T.BufferGeometry();for(const[k,v,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.t,2],['ao',this.a,1]])g.setAttribute(k,new T.Float32BufferAttribute(v,s));return g}}
/* géométries de base, hauteur 1 pour l'herbe, taille réelle pour les arbres */
const PLANT=(()=>{const q=rnds(2024),nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 const leafy=(H,R,n)=>{const f=new Fol();f.trunk([[0,-.2,0,.2],[.05,H*.3,.03,.14],[.02,H*.55,-.04,.1],[.05,H*.8,0,.04]]);for(let i=0;i<4;i++){const a=i*1.6+q(),r=R*.6;f.trunk([[.03,H*(.36+.06*i),0,.07],[cos(a)*r,H*(.55+.07*i),sin(a)*r,.025]],5)}
  // couronne en plusieurs masses, comme un vrai houppier
  const C_=[0,H*.68,0],nl=6,LB=[];for(let i=0;i<nl;i++){const a=i*2.399+q(),y=-.42+.95*i/(nl-1),r=sqrt(max(0,1-y*y))*(.42+.16*q());LB.push([cos(a)*r*R,C_[1]+y*R*.95,sin(a)*r*R,R*(.50+.16*q())])}LB.push([0,C_[1]+.1*R,0,R*.62]);
  f.ao=p=>{const d=Math.hypot(p[0],(p[1]-C_[1])/.95,p[2])/R;return clamp(.38+.62*d**1.5+.12*(p[1]-C_[1])/R,.32,1.1)};
  for(let i=0;i<n;i++){const L=LB[i%LB.length],m=floor(n/LB.length)+1,y=1-2*((floor(i/LB.length))+.5)/m,a=i*2.399,s=sqrt(max(0,1-y*y)),k=.55+.45*q(),c=[L[0]+cos(a)*s*L[3]*k,L[1]+y*L[3]*.85*k,L[2]+sin(a)*s*L[3]*k],w=R*(.24+.13*q()),b1=nz([q()-.5,q()-.5,q()-.5]),n0=nz([c[0]-L[0]*.45,(c[1]-C_[1])*1.1+.25*R,c[2]-L[2]*.45]);let u=nz([b1[1]*n0[2]-b1[2]*n0[1],b1[2]*n0[0]-b1[0]*n0[2],b1[0]*n0[1]-b1[1]*n0[0]]),v=nz([n0[1]*u[2]-n0[2]*u[1]+(q()-.5)*1.1,n0[2]*u[0]-n0[0]*u[2]+(q()-.5)*1.1,n0[0]*u[1]-n0[1]*u[0]+(q()-.5)*1.1]);const P=(s,t)=>[0,1,2].map(j=>c[j]+u[j]*w*s+v[j]*w*t);f.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),[.005,.505,.495,.995],p=>nz([(p[0]-L[0])*.7+c[0]*.3,(p[1]-L[1])*.8+.35*R+(L[1]-C_[1])*.4,(p[2]-L[2])*.7+c[2]*.3]))}return f.geo()};
 const pine=(H,R)=>{const f=new Fol();f.trunk([[0,-.2,0,.17],[0,H*.5,0,.1],[0,H*.96,0,.02]]);const L=11;for(let l=0;l<L;l++){const t=l/(L-1),y=H*(.13+.8*t),r=R*(1-t)**.85+.18,m=9-floor(t*4);for(let i=0;i<m;i++){const a=i/m*2*PI+l*1.3,ca=cos(a),sa=sin(a),w=r*.5,dr=-.3*r,n=nz([ca,.75,sa]);f.quad([ca*.02+sa*w,y+.05,sa*.02-ca*w],[ca*r+sa*w,y+dr,sa*r-ca*w],[ca*r-sa*w,y+dr,sa*r+ca*w],[ca*.02-sa*w,y+.05,sa*.02+ca*w],[.505,.505,.995,.995],n);if(i%2)f.quad([0,y-.32*r,0],[ca*r*.95,y+dr-.3*r,sa*r*.95],[ca*r*.95,y+dr+.3*r,sa*r*.95],[0,y+.32*r,0],[.505,.505,.995,.995],n)}}return f.geo()};
 const palm=H=>{const f=new Fol(),tr=[];for(let i=0;i<=8;i++){const t=i/8;tr.push([.5*t*t,H*t-.1,0,.19-.07*t+(i==0?.07:0)])}f.trunk(tr,9);for(let i=0;i<20;i++){const a=i*2.399,up=.95-1.35*(i/20),L=2.3+q()*.5,ca=cos(a),sa=sin(a),w=.42;let p=[.5,H-.1,0],e=up;const S=6;for(let k=0;k<S;k++){const l=L/S,c=[p[0]+ca*cos(e)*l,p[1]+sin(e)*l,p[2]+sa*cos(e)*l],sg=.14;for(const s of[-1,1]){const o=(q_,d)=>[q_[0]-sa*w*s,q_[1]-sg,q_[2]+ca*w*s],v0=.005+k/S*.475,v1=.005+(k+1)/S*.475;const n=nz([ca*.35-sa*s*.35,.9,sa*.35+ca*s*.35]);s>0?f.quad(p,o(p),o(c),c,[.125,v0,.245,v1],n):f.quad(p,o(p),o(c),c,[.125,v0,.005,v1],n)}p=c;e-=.34}}return f.geo()};
 const tuft=()=>{const f=new Fol();f.ao=p=>.34+.76*clamp(p[1],0,1);const n=TOUCH?3:6;for(let i=0;i<n;i++){const a=i*2.399,r=i?.10+.05*i:0,k=i<2?1:.55+.4*q(),w=.52*(i<2?1:.7),c=cos(a+1)*w,s=sin(a+1)*w,x=cos(a*1.7)*r*1.6,z=sin(a*1.7)*r*1.6,lx=cos(a)*.16,lz=sin(a)*.16;f.quad([x-c,-.05,z-s],[x+c,-.05,z+s],[x+c+lx,k,z+s+lz],[x-c+lx,k,z-s+lz],[.51,.005,.99,.49],[lx*.6,1,lz*.6])}return f.geo()};
 const bush=(R,n)=>{const f=new Fol();f.ao=p=>clamp(.35+.65*Math.hypot(p[0],p[1]-.2,p[2])/R,.35,1.05);for(let i=0;i<n;i++){const a=i*2.4,r=R*.55*sqrt(q()),c=[cos(a)*r,R*(.3+.35*q()),sin(a)*r],w=R*.55,b=q()*PI,u=[cos(b),(q()-.5)*.6,sin(b)],v=[(q()-.5)*.8,1,(q()-.5)*.8],P=(s,t)=>[0,1,2].map(j=>c[j]+u[j]*w*s+v[j]*w*t*.8);f.quad(P(-1,-1),P(1,-1),P(1,1),P(-1,1),[.005,.505,.495,.995],p=>nz([p[0],p[1]+.2,p[2]]))}return f.geo()};
 return{tree:leafy(6.4,2.3,TOUCH?91:175),tree2:leafy(5.2,2,TOUCH?77:147),pine:pine(8.5,2.2),palm:palm(7),tuft:tuft(),bush:bush(1,14)}})();

/* ---------- ciel : calculé une fois par ambiance dans une carte cubique ---------- */
const half=(()=>{try{const t=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType}),g=gl.getContext();gl.setRenderTarget(t);const ok=gl.capabilities.isWebGL2&&g.checkFramebufferStatus(g.FRAMEBUFFER)==g.FRAMEBUFFER_COMPLETE;gl.setRenderTarget(null);t.dispose();return ok}catch{return false}})();
const HF=half?T.HalfFloatType:T.UnsignedByteType;
const skyU={top:{value:C('#fff').clone()},mid:{value:C('#fff').clone()},hor:{value:C('#fff').clone()},sc:{value:C('#fff').clone()},sd:{value:V(0,1,0)},cl:{value:.5},st:{value:0},nu:{value:0},gr:{value:C('#fff').clone()}};
const skyM=new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,sc,sd,gr;uniform float cl,st,nu;${NOISE}
 float f5(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
 void main(){vec3 n=normalize(d);float y=max(n.y,0.),mu=max(dot(n,sd),0.);vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.12,.85,y));
  c+=sc*(pow(mu,6.)*.10+pow(mu,48.)*.35+pow(mu,420.)*1.6)*(1.-.75*step(.5,st));
  if(n.y>.015){vec2 q=n.xz/(n.y+.12)*1.15+vec2(41.,17.);float a=f5(q),b=f5(q+sd.xz*.22),k=smoothstep(1.02-cl,1.32-cl,a+.22*f5(q*3.1));float lit=clamp((a-b)*2.6+.62,.25,1.25);vec3 cc=mix(mid*.75,vec3(1.,1.+.04*nu,1.+.14*nu)*(.35*(1.-.86*nu)+.85*dot(sc,vec3(.33))*.12)+sc*.055,lit);c=mix(c,cc,k*smoothstep(.015,.16,n.y)*.92);
   if(st>.5){vec2 g=floor(n.xz/(n.y+.3)*170.);c+=step(.9965,h2(g+7.))*vec3(.9,.95,1.)*h2(g)*(1.-k);}}
  c+=sc*smoothstep(.99955,.9998,dot(n,sd))*14.*step(cl,.8);
  if(n.y<0.)c=mix(hor,gr,smoothstep(0.,-.12,n.y));gl_FragColor=vec4(c,1.);}`});
const skyS=new T.Scene();skyS.add(new T.Mesh(new T.SphereGeometry(10,48,32),skyM));
const skyRT=new T.WebGLCubeRenderTarget(1024,{type:HF,format:T.RGBAFormat,generateMipmaps:false,minFilter:T.LinearFilter}),skyC=new T.CubeCamera(.1,50,skyRT);

/* ---------- image finale : lumière qui déborde, courbe de film, étalonnage, flou de vitesse ---------- */
const QS=new T.Scene(),QC=new T.OrthographicCamera(-1,1,1,-1,0,1),QM=new T.Mesh(new T.PlaneGeometry(2,2),null);QM.frustumCulled=false;QS.add(QM);
const VSH='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:VSH,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
const pBright=pass({t:{value:null},px:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,v+o*px).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.15,2.6,l),1.);}');
const pBlur=pass({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
const pOut=pass({t:{value:null},b1:{value:null},b2:{value:null},ex:{value:1},sp:{value:0},vg:{value:.32},sat:{value:1.06},nb:{value:0},tm:{value:0},fe:{value:0}},`uniform sampler2D t,b1,b2;uniform float ex,sp,vg,sat,tm,fe,nb;
 vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 c=v-.5;float r=dot(c,c);vec2 v0=v,q=c*(1.+fe*r)/(1.+fe*.5);c=q;
#define v (q+.5)
 vec3 a=texture2D(t,v).rgb;if(sp>.02){float w=1.;for(int i=1;i<6;i++){float k=float(i)/6.*sp*smoothstep(.05,.42,r)*.075;a+=min(texture2D(t,v-c*k).rgb,vec3(8.));w+=1.;}a/=w;}
  a+=texture2D(b1,v).rgb*.20+texture2D(b2,v).rgb*.26;a*=ex;a=aces(a*.72);a=mix(vec3(dot(a,vec3(.2126,.7152,.0722))),a,sat*(1.-nb));a=mix(a,a*a*(3.-2.*a)*1.06,nb*.75);a*=1.-(vg+nb*.4)*smoothstep(.1,.62,r);a=pow(max(a,0.),vec3(1./2.2));a=mix(a,a*a*(3.-2.*a),.05);a+=(fract(sin(dot(v+tm,vec2(12.9,78.2)))*43758.5)-.5)*.012;gl_FragColor=vec4(a,1.);}`);
let LENS=0,NB=0;let RT=null,GQ=save.gfx;const EXPO={value:1};
function targets(){if(RT)for(const k in RT)RT[k].dispose();RT=null;if(!GQ||!half)return;const s=gl.getDrawingBufferSize(new T.Vector2()),w=s.x,h=s.y,o={type:HF,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,stencilBuffer:false},m=new T.WebGLMultisampleRenderTarget(w,h,{...o,stencilBuffer:true});m.samples=QL[QU.n].s||2;
 const R_=(d)=>new T.WebGLRenderTarget(max(8,w>>d),max(8,h>>d),{...o,depthBuffer:false});RT={m,a:R_(2),b:R_(2),c:R_(4),d:R_(4)}}
const blit=(m,to)=>{QM.material=m;gl.setRenderTarget(to);gl.render(QS,QC)};
/* téléphone arrêté ou au garage : les ombres ne bougent presque pas, on les recalcule trois fois moins */
let ombN=0;function ombreOu(){gl.shadowMap.autoUpdate=!TOUCH||ANI.L||S.v>.4||mode=='crash'||mode=='revoir'||ombN<20||ombN%3==0;ombN=S.v>.4?0:ombN+1}
function present(speed=0){if(!RT){ombreOu();gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=EXPO.value*1.05;gl.setRenderTarget(null);gl.render(scene,cam);return}
 ombreOu();gl.toneMapping=T.NoToneMapping;gl.setRenderTarget(RT.m);gl.render(scene,cam);const inf=[gl.info.render.calls,gl.info.render.triangles];gl.shadowMap.autoUpdate=false;const{m,a,b,c,d}=RT;
 pBright.uniforms.t.value=m.texture;pBright.uniforms.px.value.set(1/m.width,1/m.height);blit(pBright,a);const bl=(s,t,x,y)=>{pBlur.uniforms.t.value=s.texture;pBlur.uniforms.d.value.set(x/s.width,y/s.height);blit(pBlur,t)};
 bl(a,b,1,0);bl(b,a,0,1);bl(a,c,1,0);bl(c,d,0,1);bl(d,c,1.6,0);bl(c,d,0,1.6);const u=pOut.uniforms;u.t.value=m.texture;u.b1.value=a.texture;u.b2.value=d.texture;u.ex.value=EXPO.value;u.sp.value=speed;u.tm.value=uT.value%1;u.fe.value=LENS;u.nb.value=NB;blit(pOut,null);gl.shadowMap.autoUpdate=true;present.info=inf}
