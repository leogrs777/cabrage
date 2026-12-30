'use strict';
/* Réglages libres de l'atelier : pot, carburation, allumage, démultiplication et habillage de chaque moto. */
const BANC={on:'',v:0,x:0,g:0,t:0,gaz:false,pts:[],last:null,prev:null,gr:null,fin:0};
const atel=b=>(save.at||(save.at={}))[b.id]||(save.at[b.id]={});
const injecte=b=>b.t4||b.cyl||b.son,TPOT=b=>b.elec||b.scoot?null:b.t4||b.cyl||b.son?[['D’origine','silencieux et catalyseur'],['Silencieux sport','plus léger, un peu partout'],['Collecteur long','plus de couple en bas'],['Collecteur court','plus d’allonge en haut'],['Ligne course','le plus puissant et le plus bruyant']]:[['D’origine','le compromis de l’usine'],['Sport','un peu mieux partout'],['Bas régimes','gros couple en bas, moins d’allonge'],['Hauts régimes','creux en bas, puis ça hurle'],['Compétition','tout en haut, très pointu']];
/* gain du pot selon le régime (x : régime / régime de puissance maxi) */
const GPOT=[()=>0,x=>.03,x=>x<.75?.09:lerp(.09,-.03,clamp((x-.75)/.2,0,1)),x=>lerp(-.07,.08,clamp((x-.6)/.28,0,1)),x=>lerp(-.10,.13,clamp((x-.62)/.28,0,1))],
 BPOT=[[0,0,0],[0,1,2],[2,2,1],[0,1,3],[1,3,4]],BFIL=[[0,0,0],[0,1,1],[1,1,2]],CARTO=[['Douce',.8],['Normale',1],['Franche',1.07]];
/* ce que demande le moteur : ralenti, mi-régime, plein régime. Un pot ou un filtre plus libre réclame plus d'essence */
const besoin=b=>{const a=atel(b),p=TPOT(b)?a.pt|0:0;return[0,1,2].map(i=>BPOT[p][i]+BFIL[a.fi|0][i])};
const reglGi=b=>{const g=atel(b).gi||[0,0,0];return g};
/* écart de richesse au régime x : négatif = trop pauvre, positif = trop riche */
function ecartR(b,x){if(b.elec)return 0;const n=besoin(b),g=reglGi(b),e=g.map((v,i)=>v-n[i]);return x<.35?e[0]:x<.65?lerp(e[0],e[1],(x-.35)/.3):x<.92?lerp(e[1],e[2],(x-.65)/.27):e[2]}
function accord(b,x){const a=atel(b);if(b.elec)return CARTO[a.ca??1][1];const e=ecartR(b,x),av=a.al|0,k=b.t4||b.cyl||b.son?.6:1,o=x<.7?2:1;
 return(1+k*(TPOT(b)?GPOT[a.pt|0](x):0)+[0,.012,.022][a.fi|0])*max(.4,1-(e<0?.010:.007)*e*e)*(1-.006*((av-o)**2-o*o))}
/* complète la fiche de la moto : courbe réglée, puissance de pointe, tirage */
function reglee(b,s){const a=atel(b),d=(a.de|0);if(b.elec){const k=accord(b,1);s.P*=k;s.FT*=k;s.co=x=>curve(b,x);return s}
 const v0=s.vmax;if(b.scoot)s.P*=accord(b,1);else{let m=0,m0=0;const q=b.lim/b.rpm;for(let x=.2;x<=q;x+=.01){m=max(m,curve(b,x)*accord(b,x));m0=max(m0,curve(b,x))}s.P*=m/m0;s.co=x=>curve(b,x)*accord(b,x)*m0/m;s.vmax=v0*(1-.025*d)}
 s.at=TPOT(b)?a.pt|0:0;return s}
/* ---------- habillage ---------- */
const FINI={brillant:'Brillant',mat:'Mat',nacre:'Nacré',chrome:'Chromé',carbone:'Carbone'},FPOT={o:'D’origine',titane:'Titane',bleui:'Titane bleui',noir:'Noir',carbone:'Carbone',or:'Doré'};
const perso=b=>{if(VIS)return VIS.at;const a=save.at&&save.at[b.id];return a&&!(POL.peint&&POL.peint.id==b.id)?a:null},clefAt=b=>{const a=perso(b);return a?[a.a,a.j,a.c,a.s,a.r,a.f,a.pf,a.uni,changeSil(b)?a.pt|0:0,a.jm|0,a.dm|0].join():''};
const zoneAt=(n,g)=>/^jante/.test(n)?'j':/^cadre/.test(n)?'c':/^selle/.test(n)?'s':g=='ressort'&&!/acier|gris_rr/.test(n)?'r':(g=='chassis'||g=='pot0'||g=='pot1')&&/^(pot|sil|titane|inox|titane_rr|silencieux_gs|carbone)$/.test(n)?'p':'';
let TRESSE=null;const tresse=()=>TRESSE||(TRESSE=(()=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,16,16);x.fillStyle='#8d9094';for(const[i,j]of[[0,0],[4,4],[8,8],[12,12]]){x.fillRect(i,j,8,4);x.fillRect(i-16,j,8,4)}return c})());
function habiller(m,b,z,coque){const a=perso(b);if(!a)return m;const col=z&&z!='p'&&a[z];if(col)m.color.copy(C(col));
 if(z=='j'&&col){m.metalness=min(m.metalness,.45);m.roughness=.3}
 if(z=='p'&&a.pf&&a.pf!='o'){const f={titane:['#a39b90',.9,.32],bleui:['#6f73ad',.95,.26],noir:['#17191b',.3,.5],carbone:['#1d2023',.25,.28],or:['#d6a53a',.95,.24]}[a.pf];m.color.copy(C(f[0]));m.metalness=f[1];m.roughness=f[2];m.envMapIntensity=1.15}
 if(coque&&a.f&&a.f!='brillant'){const f={mat:[0,.82],nacre:[.5,.24],chrome:[.96,.10],carbone:[.2,.22]}[a.f];m.metalness=f[0];m.roughness=f[1];m.envMapIntensity=a.f=='mat'?.45:1.2;
  if(a.f=='carbone'){const i=m.map&&m.map.image;if(i&&i.getContext){const x=i.getContext('2d');x.save();x.globalCompositeOperation='multiply';x.fillStyle=x.createPattern(tresse(),'repeat');x.fillRect(0,0,i.width,i.height);x.restore();m.map.needsUpdate=true}else if(!m.map)m.color.multiplyScalar(.45)}}
 return m}
