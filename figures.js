// Figures : lesquelles sont sur l'écran (six au plus), et le téléphone du selfie
const FMAX=6,figA=()=>TRICKS.filter(t=>owns('tricks',t.id));
function figOn(){const a=figA();if(a.length<=FMAX&&!save.tkOn)return a;let l=save.tkOn?a.filter(t=>save.tkOn.includes(t.id)):[];if(!save.tkOn){l=a.slice(-FMAX);const s=TK('stand');if(!l.includes(s))l=[s,...l.slice(1)]}return l.slice(0,FMAX)}
function figBascule(id){let l=figOn().map(t=>t.id);if(l.includes(id))l=l.filter(k=>k!=id);else{if(l.length>=FMAX)return say('Six figures au plus à l’écran',1.4);l.push(id)}save.tkOn=l}
/* une figure achetée arrive tout de suite sur l'écran, à la place de la moins chère s'il n'y a plus de place */
function figAchat(id){if(!save.tkOn)return;const l=save.tkOn.filter(k=>k!=id&&TK(k));if(l.length>=FMAX)l.sort((a,b)=>TK(a).price-TK(b).price).splice(l[0]=='stand'?1:0,1);save.tkOn=[...l,id]}
const figBtns=()=>figOn().map((t,i)=>`<button data-t="${t.id}">${TOUCH?'':(i+1)+'  '}${t.name}</button>`).join('');
let telM=null;function telephone(w,m){if(w<.05&&!telM)return;if(!telM){telM=new T.Group();const c=new T.Mesh(new T.BoxGeometry(.074,.152,.009),std({color:'#0c0d10',roughness:.3,metalness:.4})),e=new T.Mesh(new T.PlaneGeometry(.068,.144),new T.MeshBasicMaterial({color:0x6f9fd0}));e.position.z=.0052;telM.add(c,e);telM.matrixAutoUpdate=false}if(telM.parent!=rider)rider.add(telM);telM.visible=w>.35;if(telM.visible){telM.matrix.copy(m);telM.matrixWorldNeedsUpdate=true}}
