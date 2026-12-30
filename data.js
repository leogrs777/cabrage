'use strict';
const MODELS={};
/* Données du jeu : motos, lieux, figures, défis, sauvegarde. */
const $=i=>document.getElementById(i),{sin,cos,abs,min,max,PI,atan,floor,sqrt,asin,atan2}=Math;let rnd=Math.random;
const clamp=(x,a,b)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,D=PI/180,pick=a=>a[floor(rnd()*a.length)];
const nf=n=>Math.round(n).toLocaleString('fr-FR');
const store={get(k,d){try{return JSON.parse(localStorage.getItem('cabrage.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('cabrage.'+k,JSON.stringify(v))}catch{}}};

/* g : vivacité, damp : amortissement, help : aide à l'équilibre */
const LEVELS=[{name:'Facile',g:3.4,damp:2.2,help:2.4,traffic:.6,pts:1},{name:'Normal',g:4.4,damp:1.5,help:1.1,traffic:1,pts:1.5},{name:'Pro',g:5.6,damp:.8,help:0,traffic:1.35,pts:2.2},{name:'Réel',g:7,damp:.45,help:0,traffic:1.35,pts:3}];

/* Vraies motos. ch et tr/min : essais au banc quand ils existent, sinon ordre de grandeur (est).
   kg : poids tous pleins faits environ. wb : empattement en m. v : vitesse maxi en km/h avec la démultiplication cross. */
const M=(id,name,brand,cc,ch,rpm,lim,kg,wb,v,gears,year,frame,est,o)=>({id,name,brand,cc,ch,rpm,lim,kg,wb,v,gears,year,frame,est,t4:cc>400,price:id=='yz125'?0:{0:9000,60:1500,65:2000,85:3500,125:6000,250:14000,450:28000,689:42000,1000:90000,1254:80000}[cc],gain:{0:1.7,60:1.1,65:1.2,85:1.4,125:1.6,250:2.3,450:3,689:3.4,1000:5,1254:4.2}[cc],...o});
const BIKES=[
 M('yz125','YZ125','yamaha',125,35,11600,12300,95,1.445,112,6,2026,'alu'),
 M('yz65','YZ65','yamaha',65,14.5,11800,12800,61,1.14,75,6,2019,'alu',1),
 M('yz85','YZ85','yamaha',85,23.8,11700,12600,73,1.255,90,6,2019,'acier'),
 M('yz250','YZ250','yamaha',250,46,8800,9500,103,1.481,115,5,2026,'alu'),
 M('yz450f','YZ450F','yamaha',450,59,9900,11200,110,1.476,130,5,2014,'alu'),
 M('kx60','KX60','kawasaki',60,10.5,11000,12000,54,1.08,68,6,2003,'acier',1),
 M('kx85','KX85','kawasaki',85,23,11800,12700,75,1.265,90,6,2014,'acier'),
 M('kx125','KX125','kawasaki',125,35,11200,12000,95,1.46,105,6,2004,'acier'),
 M('kx250','KX250','kawasaki',250,43.6,8500,9300,104,1.485,115,5,2004,'acier'),
 M('kx450f','KX450F','kawasaki',450,54.4,9000,11000,113,1.48,130,5,2010,'alu'),
 M('cr85','CR85R','honda',85,23,11500,12400,72,1.248,90,6,2005,'acier',1),
 M('cr125','CR125R','honda',125,34,11500,12200,95,1.471,105,6,2005,'alu',1),
 M('cr250','CR250R','honda',250,47,8200,8900,104,1.481,115,5,2005,'alu',1),
 M('crf450','CRF450R','honda',450,51.6,8400,11300,112,1.482,130,5,2010,'alu'),
 M('rm60','RM60','suzuki',60,10.5,11000,12000,54,1.08,68,6,2003,'acier',1),
 M('rm85','RM85','suzuki',85,23,11500,12400,73,1.24,90,6,2005,'acier',1),
 M('rm125','RM125','suzuki',125,33.5,11600,12300,94,1.45,105,6,2005,'acier'),
 M('rm250','RM250','suzuki',250,47,8400,9200,104,1.465,115,5,2005,'acier',1),
 M('rmz450','RM-Z450','suzuki',450,52,8800,10800,112,1.481,130,5,2010,'alu',1),
 M('cr500','CR500','honda',491,56.8,6000,7300,112,1.489,140,5,2001,'acier',0,{t4:false,price:26000,gain:2.9}),
 // quads : fiche Yamaha pour le Raptor, puissance non publiée par la marque (ordre de grandeur des essais) ; Banshee d'après sa fiche d'époque
 M('raptor','Raptor 700R','yamaha',686,46,6500,7900,191,1.28,125,5,2027,'acier',0,{route:1,quad:1,cx:.52,rat:[.36,.50,.66,.83,1],price:30000,gain:3}),
 M('banshee','Banshee 350','yamaha',347,35,8500,9600,187,1.28,113,6,2006,'acier',0,{route:1,quad:1,cx:.52,price:18000,gain:2.5}),
 M('beta50','RR 50','beta',50,9,9000,10800,92,1.428,82,6,2026,'acier',1,{price:2500,gain:1.1}),
 // route : rapports réels de boîte, traînée d'une sportive couchée derrière la bulle
 M('s1000rr','S 1000 RR','bmw',1000,210,13750,14600,198,1.457,303,6,2026,'alu',0,{route:1,cyl:4,cx:.22,rat:[.476,.603,.730,.841,.927,1]}),
 // R1 : rapports de boîte du manuel, puissance annoncée en Europe (200 ch), vitesse bridée à 299 comme les sportives japonaises
 M('r1','YZF-R1','yamaha',998,200,13500,14500,203,1.405,299,6,2024,'alu',0,{route:1,cyl:4,cx:.225,rat:[.481,.574,.679,.792,.905,1],son:'cp4',price:88000,gain:5,mot:'quatre cylindres en ligne à vilebrequin calé à 90°'}),
 // H2 : 231 ch sans l'air forcé (fiche Kawasaki Australie), 238 kg avec les pleins ; V4 : 216 ch en Europe, 191 kg sans essence, donc environ 203 avec le plein
 M('h2','Ninja H2','kawasaki',998,231,11500,14000,238,1.455,299,6,2024,'acier',0,{route:1,cyl:4,cx:.225,rat:[.438,.546,.659,.781,.885,1],comp:1,price:110000,gain:5.5,mot:'quatre cylindres en ligne à compresseur'}),
 M('panigale','Panigale V4 S','ducati',1103,216,13500,15000,203,1.485,299,6,2025,'alu',0,{route:1,cyl:4,cx:.22,rat:[.521,.625,.720,.820,.917,1],son:'dv4',price:105000,gain:5.5,mot:'quatre cylindres en V à 90°'}),
 M('tenere','Ténéré 700','yamaha',689,73.4,9000,10000,208,1.595,190,6,2026,'acier',0,{route:1,cx:.31,feu:.375,son:'cp2'}),
 M('tracer','Tracer 700','yamaha',689,74.8,9000,10000,196,1.46,205,6,2020,'acier',0,{route:1,cx:.28,feu:.375,son:'cp2'}),
 M('mt07','MT-07','yamaha',689,73.4,8750,10000,184,1.40,205,6,2024,'acier',0,{route:1,cx:.29,feu:.375,son:'cp2'}),
 M('smcr','690 SMC R','ktm',693,79,8000,9000,162,1.476,185,6,2026,'acier',0,{route:1,cx:.33,price:38000,gain:3.4}),
 // XT 500 : modèle français de 1976, 32 ch annoncés à l'époque ; Grom : fiche Honda 2025
 M('xt500','XT 500','yamaha',499,32,6500,7300,155,1.42,150,5,1976,'acier',0,{t4:true,route:1,cx:.42,rat:[.35,.51,.68,.84,1],price:16000,gain:2.6}),
 M('grom','MSX 125 Grom','honda',124,9.8,7250,8800,103,1.20,97,5,2025,'acier',0,{t4:true,route:1,cx:.36,rat:[.36,.52,.68,.84,1],price:6500,gain:1.6}),
 M('z900','Z900','kawasaki',948,125,9500,10500,212,1.455,240,6,2021,'acier',0,{route:1,cyl:4,cx:.29,rat:[.384,.502,.627,.734,.846,1],price:46000,gain:3.7,mot:'quatre cylindres en ligne'}),
 M('yfz450r','YFZ450R','yamaha',449,43,9000,10600,184,1.27,122,5,2026,'alu',0,{t4:true,route:1,quad:1,cx:.52,rat:[.36,.50,.66,.83,1],price:32000,gain:3.1}),
 M('dt50','DT 50 R','yamaha',50,8.5,8500,10500,98,1.35,78,6,2010,'acier',1,{route:1,cx:.40,rat:[.30,.44,.58,.72,.86,1],price:2600,gain:1.1}),
 M('m103','103 SP','peugeot',49,2.8,6000,7000,49,1.115,45,1,1985,'acier',1,{route:1,scoot:1,cx:.42,rat:[1],price:700,gain:1,mot:'cyclomoteur deux-temps à variateur,'}),
 M('tmax','TMAX 530','yamaha',530,46.5,6750,8000,217,1.58,160,1,2015,'alu',0,{t4:true,route:1,scoot:1,big:1,cx:.33,rat:[1],son:'tw',price:15000,gain:2.4,mot:'maxi-scooter, bicylindre à variateur,'}),
 M('xadv','X-ADV 750','honda',745,58.6,6750,7400,236,1.590,168,6,2021,'acier',0,{route:1,cx:.36,feu:.375,son:'cp2',price:21000,gain:2.7,mot:'trail-scooter, bicylindre à double embrayage,'}),
 M('varg','Varg','stark',0,80,14200,14200,118,1.48,142,1,2024,'acier',0,{route:1,elec:1,big:1,cx:.34,rat:[1],nm:938,rr:.332,price:36000,gain:3.2,mot:'moto de cross électrique,'}),
 M('gs1250','R 1250 GS','bmw',1254,136,7750,9000,249,1.525,219,6,2022,'acier',0,{route:1,cx:.31,feu:.5,son:'boxer'}),
 // électrique : 10 kW en pointe, 295 N·m à la roue, 72 V 35 Ah, 0 à 50 en 2,5 s (fiche officielle 2026)
 M('surron','Light Bee X','surron',0,13.6,6000,6000,59,1.255,80,1,2026,'alu',0,{route:1,elec:1,cx:.30,rat:[1],nm:295,rr:.309}),
 // scooters 50 cm³ deux-temps à variateur : fiches d'origine, 45 km/h de série ; les préparations sont des ordres de grandeur
 M('stunt','Stunt phase 2','mbk',49,3.67,6800,7600,87,1.202,45,1,2016,'acier',1,{route:1,scoot:1,cx:.30,rat:[1],price:1200,gain:1.1}),
 M('booster','Booster Spirit','mbk',49,3.26,6500,7400,82,1.172,45,1,2010,'acier',1,{route:1,scoot:1,cx:.30,rat:[1],price:1300,gain:1.1}),
 M('dragster','Dragster 1500','eny',1640,12000,10500,11000,240,2.25,1500,6,2026,'acier',0,{route:1,cyl:4,comp:1,cx:.1,rat:[.17,.31,.46,.62,.80,1],son:'h2',price:750000,gain:.3,mot:'dragster à quatre cylindres et compresseur, pièce unique En Y,'}),
 M('zip','Zip 50','piaggio',49,3.4,6500,7400,84,1.20,45,1,2010,'acier',1,{route:1,scoot:1,cx:.29,rat:[1],price:1000,gain:1.1})];
/* pièces d'un scooter : cylindre, pot, carburateur et variateur. Une pièce restée d'origine freine toutes les autres */
const SC={cyl:[['49 cm³ d’origine',49,3.67,6800,7600],['50 cm³ alu, débridé',49,6.3,8200,9200],['70 cm³ fonte',70,9,8800,9900],['70 cm³ alu',70,12.5,9800,11000],['70 cm³ compétition',70,16.5,11200,12400],['94 cm³ gros alésage',94,22,11000,12300]],pot:[['d’origine',3.67],['sport',6.4],['de détente',9.4],['de détente, plus gros',13],['de compétition',17],['de compétition sur mesure',22]],carb:[['12 mm',3.67],['17,5 mm et filtre rouge',6.2],['19 mm',9.2],['21 mm',13],['24 mm',17.5],['28 mm',23]],vario:[['bridé',45],['débridé',65],['sport, galets légers',80],['multivar',95],['course, embrayage renforcé',108],['course, poulie large',120]]},
 SCB={ch:46.5,cyl:[['530 cm³ d’origine',530,46.5,6750,8000],['530 cm³, arbres à cames sport',530,52,7200,8500],['562 cm³',562,57,7500,8700],['562 cm³, pistons forgés',562,63,7800,9000],['600 cm³ compétition',600,70,8200,9400],['600 cm³ turbo',600,96,8200,9400]],pot:[['d’origine',46.5],['silencieux sport',53],['ligne titane',59],['ligne course',66],['ligne course, collecteurs libres',74],['ligne turbo',98]],carb:[['d’origine',46.5],['filtre à air sport',52],['boîtier additionnel',58],['cartographie sur banc',65],['gros injecteurs',73],['injecteurs et pompe turbo',98]],vario:[['d’origine',160],['galets sport',168],['multivar',176],['poulie large',186],['course',198],['course, embrayage renforcé',212]]},scOf=b=>b.big?SCB:SC,
 pieceSC=(k,u,b)=>scOf(b)[k][u][0]+(u<5?', prochaine étape : '+scOf(b)[k][u+1][0]:''),
 SCE=[[0,'Kit cylindre',(u,b)=>pieceSC('cyl',u,b)],[6,'Pot d’échappement',(u,b)=>pieceSC('pot',u,b)],[7,'Carburateur',(u,b)=>pieceSC('carb',u,b)],[5,'Variateur',(u,b)=>pieceSC('vario',u,b)],[4,'Allègement',()=>'jantes alu, pièces inutiles retirées'],[3,'Pneus',()=>'plus d’adhérence et direction plus vive'],[1,'Freins',()=>'grand disque, étrier radial, durite aviation'],[2,'Suspension',()=>'amortisseur réglable et fourche renforcée, plus stable en wheeling']];
/* le régime et la cylindrée changent avec le kit monté */
function regleSC(b){if(!b.scoot)return;const c=scOf(b).cyl[ups(b)[0]];b.cc=c[1];b.rpm=c[3];b.lim=c[4]}
/* couleurs d'origine : plastiques, second ton, texte, cadre acier, ressort */
const BRANDS={beta:{name:'Beta',a:'#e4230f',b:'#15171a',c:'#ffffff',f:'#1b1c1e',s:'#d8d8d8',rim:'#b8bec2'},yamaha:{name:'Yamaha',a:'#1440b8',b:'#ffffff',c:'#0c1a4a',f:'#2a3038',s:'#f2c400',rim:'#20252a'},kawasaki:{name:'Kawasaki',a:'#4fb800',b:'#16191b',c:'#ffffff',f:'#4fae0a',s:'#d8d8d8',rim:'#b8bec2'},honda:{name:'Honda',a:'#d8101c',b:'#ffffff',c:'#16191b',f:'#c81420',s:'#c8141e',rim:'#b8bec2'},suzuki:{name:'Suzuki',a:'#ffd400',b:'#1a3f9c',c:'#16191b',f:'#33507e',s:'#ffd400',rim:'#d8b400'},stark:{name:'Stark',a:'#d8201c',b:'#eceeef',c:'#15171a',f:'#a9adb0',s:'#e6e8ea',rim:'#141517'},surron:{name:'Sur-Ron',a:'#e9edf0',b:'#d8262c',c:'#15171a',f:'#15171a',s:'#e6e8ea',rim:'#121316'},bmw:{name:'BMW',a:'#f3f4f5',b:'#1c3fd0',c:'#15171a',f:'#54595e',s:'#1c3fd0',rim:'#0f1012'},ktm:{name:'KTM',a:'#ff6410',b:'#1d3357',c:'#ffffff',f:'#ff6410',s:'#26355a',rim:'#111214'},mbk:{name:'MBK',a:'#f1f3f4',b:'#15181b',c:'#15181b',f:'#15171a',s:'#d7dadd',rim:'#f1f3f4'},ducati:{name:'Ducati',a:'#d10f18',b:'#15181b',c:'#ffffff',f:'#6d7074',s:'#d19a2c',rim:'#101113'},peugeot:{name:'Peugeot',a:'#c8161a',b:'#f7c21a',c:'#ffffff',f:'#c8161a',s:'#17181a',rim:'#f1f1ec'},piaggio:{name:'Piaggio',a:'#f1f3f4',b:'#1b6fae',c:'#15181b',f:'#15171a',s:'#17181a',rim:'#c9cdd0'},eny:{name:'En Y',a:'#ff4a0c',b:'#0e0f12',c:'#ffffff',f:'#17191c',s:'#d8d8d8',rim:'#c9cdd1'}};
const PAINTS=[[0,0,'Origine'],['#15181b','#ffffff','Noir'],['#f4f4f1','#15181b','Blanc'],['#e0202c','#15181b','Rouge'],['#1657d0','#ffffff','Bleu'],['#ff6a13','#15181b','Orange'],['#e8509c','#ffffff','Rose'],['#12a89a','#15181b','Turquoise']];
const colorsOf=b=>{const u=perso(b),p=u&&u.a?[u.a,(h=>.21*h.r+.72*h.g+.07*h.b)(C(u.a))>.3?'#15181b':'#ffffff']:PAINTS[paintOf(b)],o=BRANDS[b.brand];return p[0]?{...o,a:p[0],b:p[1],c:p[1]=='#ffffff'?'#15181b':'#ffffff'}:o};
const UPS=[{id:'e',name:'Moteur',txt:'pot, admission et réglages'},{id:'b',name:'Freins',txt:'freinage et retour de roue plus francs'},{id:'s',name:'Suspension',txt:'équilibre plus stable sur la roue arrière'},{id:'p',name:'Pneus',txt:'plus d’adhérence et direction plus vive'},{id:'k',name:'Allègement',txt:'titane, carbone et visserie légère'},{id:'t',name:'Transmission',txt:'démultiplication plus longue'}],UPO=[0,4,5,3,1,2];
/* pièces de la moto électrique. La puissance dépend de la batterie, du contrôleur et du moteur : le maillon le plus faible freine les autres */
const EL={bat:[[72,35,10,0],[72,45,13,1.5],[84,40,17,2.5],[84,50,22,4],[96,45,28,5],[98,60,36,7]],ctl:[[10,0],[14,.03],[19,.06],[25,.09],[32,.12],[40,.15]],mot:[10,13,17,22,28,35],dents:[48,46,44,42,40,38]},
 UPE=[[6,'Batterie',(u,b)=>`${elOf(b).bat[u][0]} V ${elOf(b).bat[u][1]} Ah montée`+(u<5?`, prochaine : ${elOf(b).bat[u+1][0]} V ${elOf(b).bat[u+1][1]} Ah`:'')],[7,'Contrôleur',()=>'laisse passer plus de courant, défluxage pour tourner plus vite'],[0,'Moteur',()=>'bobinage course, aimants plus forts, meilleur refroidissement'],[5,'Couronne',(u,b)=>`${elOf(b).dents[u]} dents montées`+(u<5?`, prochaine : ${elOf(b).dents[u+1]}. Plus de vitesse, moins de couple`:'')],[4,'Allègement',()=>'jantes, bras et visserie allégés'],[3,'Pneus',()=>'plus d’adhérence et direction plus vive'],[1,'Freins',()=>'disques plus grands, étriers quatre pistons'],[2,'Suspension',()=>'fourche et amortisseur réglables, plus stable en wheeling']],ELB={V:360,kW:59,D:53,bat:[[360,20,59,0],[360,21,64,1],[380,22,70,2],[400,23,78,3],[400,24,86,4],[420,26,95,6]],ctl:[[59,0],[64,.02],[70,.04],[78,.06],[86,.08],[95,.10]],mot:[59,64,70,78,86,95],dents:[53,52,51,50,49,48]},elOf=b=>b.big?ELB:EL,
 GROS={'Kit cylindre':'Moteur','Pot d’échappement':'Échappement',Carburateur:'Injection'},LUP=b=>b.elec||b.scoot?(b.elec?UPE:SCE).map(([i,n,t])=>({i,name:b.big&&GROS[n]||n,txt:t(ups(b)[i],b)})):UPO.map(i=>({...UPS[i],i}));
const upCost=(b,l)=>Math.round((250+b.price*.05+b.cc)*(l+1)/50)*50,UPMAX=5;

const COL={blanc:'#fffaf2',noir:'#15181c',gris:'#3b3f43',rouge:'#f0284a',jaune:'#ffd447',bleu:'#1b6fc2',turq:'#1b8a94',rose:'#e85fa8',orange:'#ff7a2f'};
const WEAR={gnt:{name:'Gants',opts:['equipe','uni'],lab:{equipe:'De marque',uni:'Couleur unie'}},tenue:{name:'Tenue',opts:['doudoune','cross','piste','quad','auto'],lab:{doudoune:'Doudoune d’équipe',cross:'Maillot de cross',piste:'Combinaison de piste',quad:'Tenue de quad, plastron',auto:'Selon la moto'}},eq:{name:'Marque de la tenue',opts:['auto','yamaha','honda','kawasaki','suzuki','bmw','surron','stark','ktm','mbk','piaggio','peugeot','beta','ducati','eny'],lab:{eny:'En Y',ducati:'Ducati',beta:'Beta',surron:'Sur-Ron',stark:'Stark',bmw:'BMW',auto:'Comme la moto',yamaha:'Yamaha',honda:'Honda',kawasaki:'Kawasaki',suzuki:'Suzuki',ktm:'KTM',mbk:'MBK',piaggio:'Piaggio',peugeot:'Peugeot'}},style:{name:'Casque',opts:['rail','cross'],lab:{rail:'Arai SZ-R EVO',cross:'Cross avec masque'}},helm:{name:'Couleur du casque',opts:['blanc','noir','gris','rouge','jaune','bleu','rose']},fin:{name:'Finition',opts:['brillant','mat'],lab:{brillant:'Brillant',mat:'Mat'}},ecr:{name:'Teinte de la visière',opts:['fume','clair','irid','or','rougei','miroir'],lab:{fume:'Fumée',clair:'Transparente',irid:'Bleu iridium',or:'Or',rougei:'Rouge iridium',miroir:'Miroir'}},stk:{name:'Stickers du casque',opts:['non','blanc','noir','yamaha-bleu','kawasaki','s1000rr','vrunk-rouge','vrunk-purple','samourai','tokyo','sunset-edition'],lab:{non:'Aucun',blanc:'Blanc',noir:'Noir','yamaha-bleu':'Yamaha Bleu',kawasaki:'Kawasaki',s1000rr:'S1000RR','vrunk-rouge':'Vrunk Rouge','vrunk-purple':'Vrunk Purple',samourai:'Samouraï',tokyo:'Tokyo','sunset-edition':'Sunset'}},com:{name:'Intercom',opts:['oui','non'],lab:{oui:'Oui',non:'Non'}},suit:{name:'Couleur du maillot',opts:['bleu','noir','rouge','turq','orange','rose']},pant:{name:'Pantalon',opts:['noir','blanc','gris','bleu','rouge']},gog:{name:'Sangle du masque',opts:['noir','jaune','rouge','bleu']},glv:{name:'Gants',opts:['noir','blanc','rouge','jaune']},
 kit:{name:'Motif du maillot',opts:['equipe','bandes','eclair','uni','damier'],lab:{equipe:'Équipe de la marque',bandes:'Bandes',eclair:'Éclair',uni:'Uni',damier:'Damier'}},deco:{name:'Motif du casque',opts:['course','flamme','uni','etoile'],lab:{course:'Course',flamme:'Flammes',uni:'Uni',etoile:'Étoile'}}},WEARCOST=300;

/* bonus : ce que la figure ajoute au multiplicateur */
/* s : 1 le corps, 2 les mains, 3 tout le corps ; price 0 : pack de base */
const SM_=['duo','cla','cro','cas','chr','cer'],TRICKS=[{id:'duo',s:2,name:'Sans les mains',txt:'les bras écartés, gaz coupés, tout à l’équilibre',price:0,bonus:2.2},{id:'knee',s:1,name:'Genou selle',txt:'un genou sur la selle, un pied sur le frein arrière',price:0,bonus:0.7},{id:'stand',s:1,name:'Debout',txt:'les deux pieds au bout de la selle',price:0,bonus:1.2},{id:'drag',s:3,name:'Main au sol',txt:'à faire très cabré, aiguille au-delà du jaune',price:0,bonus:2},{id:'un',s:1,name:'Pied selle',txt:'un pied sur la selle, l’autre sur le frein',price:900,bonus:0.8},{id:'gen',s:1,name:'Deux genoux',txt:'à genoux sur la selle',price:1500,bonus:0.9},{id:'gre',s:1,name:'Accroupi',txt:'les deux pieds sur la selle, accroupi derrière le guidon',price:2500,bonus:1.2},{id:'can',s:1,name:'Can-can',txt:'la jambe droite passe par-dessus le réservoir',price:5000,bonus:1.6},{id:'fla',s:1,name:'Flamant',txt:'debout sur un pied, l’autre jambe tendue derrière',price:8000,bonus:2},{id:'high',s:1,name:'Chaise haute',txt:'assis sur le réservoir, les deux jambes par-dessus le guidon',price:9000,bonus:2.2},{id:'side',s:1,name:'Amazone',txt:'assis de côté, les deux jambes à gauche',price:14000,bonus:2.4},{id:'cer',s:3,name:'Allongé',txt:'couché sur le dos, les pieds au guidon, sans les mains',price:18000,bonus:2.8},{id:'sup',s:1,name:'Superman',txt:'à plat ventre sur la selle, les jambes tendues derrière',price:25000,bonus:3},{id:'hand',s:2,name:'Une main',txt:'la main gauche salue en l’air',price:800,bonus:0.8},{id:'dos',s:2,name:'Main au dos',txt:'la main gauche rangée dans le dos',price:1200,bonus:0.8},{id:'self',s:2,name:'Selfie',txt:'le téléphone à bout de bras, en pleine levée',price:1500,bonus:0.9},{id:'cla',s:2,name:'Applaudir',txt:'sans les mains, tu applaudis',price:5000,bonus:2.4},{id:'cro',s:2,name:'Bras croisés',txt:'sans les mains, les bras croisés',price:6000,bonus:2.5},{id:'cas',s:2,name:'Mains au casque',txt:'sans les mains, posées sur le casque',price:7000,bonus:2.6},{id:'chr',s:2,name:'Bras en croix',txt:'sans les mains, les bras grands ouverts',price:8000,bonus:2.7}];

const MAPS=[
 {id:'paris',free:'paris',name:'Paris',txt:'Ville ouverte : tourne à droite, à gauche, où tu veux. Livraisons, rivaux, spots et police.',price:0,half:8,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.2,mist:'#56606c',land:'#8b8a86'},
 {id:'newyork',free:'newyork',name:'New York',txt:'Ville ouverte entre les tours, taxis jaunes et carrefours.',price:0,half:8,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.35,mist:'#4c535e',land:'#6f7073'},
 {id:'marseille',free:'marseille',name:'Marseille',txt:'Ville ouverte : Vieux-Port et ses bateaux, façades ocre, Bonne Mère sur sa colline. Livraisons, rivaux et police.',price:0,half:7.4,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.25,mist:'#7f8f98',land:'#a89a80'},
 {id:'tokyo',free:'tokyo',name:'Tokyo',txt:'Ville ouverte : enseignes lumineuses, écrans géants, sanctuaires et cerisiers, tour rouge et mont Fuji. Encore plus belle de nuit.',price:0,half:7.4,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.35,mist:'#565d72',land:'#7b7c80'},
 {id:'mx',free:'mx',name:'Terrain de cross',txt:'Vrai circuit fermé : sauts, tables, vagues, virages relevés, chrono au tour. Salto possible en l’air.',price:0,surf:'terre',half:5.6,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.3,mist:'#5a6b46',land:'#4c5f2e'},
 {id:'stunt',free:'mx',name:'Stunt park',txt:'Rampes, tables, anneau de feu, zone de drift, cônes et barils à renverser. Roule où tu veux.',price:0,half:5.6,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.3,mist:'#4c535e',land:'#6f7a5c'},
 {id:'circuit',free:'mx',name:'Circuit de vitesse',txt:'Grande ligne droite, vibreurs, bacs à gravier, tribunes et chrono au tour. Fait pour les sportives.',price:0,half:6.5,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.3,mist:'#4f6146',land:'#46572b'},
 {id:'dunes',free:'mx',name:'Dunes et plage',txt:'Île de sable ouverte : dunes à franchir, plage et boucle balisée. Le paradis des quads.',price:0,surf:'sable',half:6.5,lanes:[],edge:1e9,cur:[0,100,0,100],hill:0,gain:1.35,mist:'#7d8f94',land:'#d8bd8a',fog:'#dfe3dc'},
 {id:'sel',name:'Lac salé',txt:'Ligne droite sans fin sur un lac de sel, sans voitures. Faite pour le dragster et les très grandes vitesses.',price:0,half:11,lanes:[],edge:10.2,cur:[0,100,0,100],hill:0,gain:.8,mist:'#7d8b9a',land:'#e6e8e8',fog:'#d3dfe8'},
 {id:'parking',name:'Parking',txt:'Sans trafic. Passe entre les cônes en wheeling.',price:0,half:9,lanes:[],edge:8.4,cur:[0,100,0,100],hill:0,gain:.7},
 {id:'cross',name:'Chemin de terre',txt:'Terre battue, bosses et forêt. Sans trafic.',price:0,surf:'terre',half:4.6,lanes:[],edge:4.2,cur:[30,140,14,58],hill:3.2,gain:.9,bmp:.32},
 {id:'mer',name:'Bord de mer',txt:'Quatre voies entre plage et façades.',price:0,half:7.4,lanes:[[-5.25,-1],[-1.75,-1],[1.75,1],[5.25,1]],edge:6.8,cur:[40,170,18,71],hill:0,gain:1},
 {id:'miami',name:'Miami',txt:'Ocean Drive : hôtels art déco, néons, palmiers et plage.',price:0,half:7.4,lanes:[[-5.25,-1],[-1.75,-1],[1.75,1],[5.25,1]],edge:6.8,cur:[24,260,8,95],hill:0,gain:1.1,mist:'#5f7480',land:'#8f9a8c'},
 {id:'neige',name:'Station enneigée',txt:'Route blanche entre chalets et sapins. Pneus à chaînes montés d’office.',price:0,surf:'neige',half:4.8,lanes:[[-2,-1],[2,1]],edge:4.3,cur:[40,150,16,60],hill:6,gain:1.5,bmp:.07,mist:'#8ea6c2',land:'#dfe7f0',fog:'#cfdbe8'},
 {id:'desert',name:'Désert',txt:'Piste de sable, dunes, cactus et falaises rouges.',price:0,surf:'sable',half:5,lanes:[],edge:4.6,cur:[46,190,18,70],hill:4.5,gain:1.2,bmp:.22,mist:'#a3603c',land:'#c98f5c',fog:'#e6c39c'},
 {id:'foret',name:'Forêt',txt:'Sentier étroit et sinueux sous les grands arbres.',price:0,surf:'terre',half:3.3,lanes:[],edge:3,cur:[26,100,13,44],hill:4.5,gain:1.3,bmp:.26,mist:'#34503a',land:'#3f5430',fog:'#a9bfa6'},
 {id:'ville',name:'Centre-ville',txt:'Rues étroites, tours et voitures garées.',price:3000,half:6.6,lanes:[[-1.9,-1],[1.9,1]],edge:4,cur:[26,210,9,90],hill:0,gain:1.25},
 {id:'auto',name:'Autoroute',txt:'Trois voies dans ton sens, des camions.',price:7000,half:7.6,lanes:[[-3.7,1],[0,1],[3.7,1]],edge:6.4,cur:[70,330,20,160],hill:2.5,gain:1.4},
 {id:'mont',name:'Col de montagne',txt:'Virages serrés, montées et ravin.',price:12000,half:4.4,lanes:[[-1.9,-1],[1.9,1]],edge:3.9,cur:[44,120,22,52],hill:9,gain:1.7}];
const TIMES=[{id:'jour',name:'Jour'},{id:'soir',name:'Soir'},{id:'nuit',name:'Nuit'}];

/* k : mesure suivie ; run : sur une seule partie, sinon cumulée */
const MISSIONS=[
 {t:'Tiens un wheeling de 8 secondes',k:'wheel',n:8,r:250},{t:'Frôle 3 véhicules',k:'near',n:3,r:300},{t:'Parcours 200 m d’un seul wheeling',k:'wdist',n:200,r:400},
 {t:'Réussis 3 figures',k:'tricks',n:3,r:400},{t:'Gagne 1 500 points',k:'score',n:1500,r:500},{t:'Roule 3 km au total',k:'dist',n:3000,r:500,sum:1},
 {t:'Atteins 80 km/h sur la roue arrière',k:'wspeed',n:80,r:600},{t:'Passe 5 portes de cônes en wheeling',k:'gates',n:5,r:600},{t:'Frotte le garde-boue 3 secondes de suite',k:'scrape',n:3,r:800},
 {t:'Tiens un wheeling de 25 secondes',k:'wheel',n:25,r:900},{t:'Parcours 500 m d’un seul wheeling',k:'wdist',n:500,r:1200},{t:'Frôle 8 véhicules',k:'near',n:8,r:1200},
 {t:'Garde une figure 6 secondes de suite',k:'thold',n:6,r:1200},{t:'Roule 1 km de nuit',k:'night',n:1000,r:1200,sum:1},{t:'Roule 1 km sous la pluie',k:'rain',n:1000,r:1500,sum:1},
 {t:'Gagne 10 000 points',k:'score',n:10000,r:2500},{t:'Réussis 12 figures',k:'tricks',n:12,r:2500},{t:'Atteins 130 km/h sur la roue arrière',k:'wspeed',n:130,r:3000},
 {t:'Tiens un wheeling de 60 secondes',k:'wheel',n:60,r:4000},{t:'Parcours 2 km d’un seul wheeling',k:'wdist',n:2000,r:6000},
 {t:'Livre 3 colis en ville',k:'liv',n:3,r:900},{t:'Saute 25 m sur le terrain de cross',k:'jump',n:25,r:1200},{t:'Boucle 2 tours du terrain de cross',k:'tours',n:2,r:1500},{t:'Réussis un salto',k:'salto',n:1,r:2500}];

/* ---------- sauvegarde ---------- */
const NEW={coins:0,bike:'yz125',owned:['yz125'],up:{},paint:{},paints:[],wear:{},wears:[],tricks:['knee','stand'],map:'mer',maps:['parking','cross','mer'],time:'soir',rain:false,mis:{done:[],on:[0,1,2],p:{}},tuto:false,music:false,vib:true,fov:0,best:store.get('best',[0,0,0]),level:store.get('level',0),cam:store.get('cam',0),mute:store.get('mute',false),free:false,gfx:1,cpt:1,ess:0,gear:'auto',mask:true,pol:true,vis:0,bav:true,souris:true,km:{},boue:{},casse:{},num:'7',pseudo:'',v:3};
const raw=store.get('save',{}),save=Object.assign({},NEW,raw);
/* anciennes motos de la version 2 : équivalentes ou remboursées */
if(raw.owned&&!raw.v){const eq={cabri:'yz125',puce:'kx60',garrigue:'yz450f'},pay={volt:6000,mistral:28000,foudre:55000};save.owned=[...new Set(['yz125',...raw.owned.map(i=>eq[i]).filter(Boolean)])];for(const i of raw.owned)save.coins+=pay[i]||0;save.bike=eq[raw.bike]||'yz125';save.up={};save.paint={};save.paints=[];save.maps=[...new Set([...raw.maps,'cross'])];save.v=3}
if(!save.v5){save.v5=1;if(save.wear)Object.assign(save.wear,{style:'rail',deco:'uni'})}
save.wear={tenue:'doudoune',eq:'auto',helm:'blanc',suit:'bleu',gog:'noir',glv:'noir',pant:'noir',style:'rail',ecr:'fume',com:'oui',stk:'noir',fin:'brillant',kit:'bandes',deco:'uni',...save.wear};if(!save.wear.ke){save.wear.ke=1;save.wear.kit='equipe'}while(save.best.length<4)save.best.push(0);
if(save.tricks.includes('leg')){save.tricks=save.tricks.filter(k=>k!='leg');save.coins+=2500}/* figure retirée : remboursée */if(save.tricks.includes('mill')){save.tricks=save.tricks.filter(k=>k!='mill');save.coins+=3000}
if(raw.tricks&&!save.packR){for(const[k,p]of[['duo',4000],['drag',6000]])if(raw.tricks.includes(k))save.coins+=p}save.packR=1;/* devenues gratuites : remboursées */
 for(const t of TRICKS)if(!t.price&&!save.tricks.includes(t.id))save.tricks.unshift(t.id);
const persist=()=>store.set('save',save);
const by=(a,id)=>a.find(x=>x.id==id)||a[0];
for(const m of MAPS)if(!m.price&&!save.maps.includes(m.id))save.maps.push(m.id);
let VIS=null;const BK=()=>by(BIKES,VIS?VIS.b:save.bike),MP=()=>by(MAPS,save.map),ups=b=>[...(save.up[b.id]||[]),0,0,0,0,0,0,0,0].slice(0,8),owns=(l,id)=>save.free||save[l].includes(id);
const LV=()=>LEVELS[save.level]||LEVELS[0];
/* caractéristiques réelles : moto + améliorations + météo. P en watts, m avec un pilote de 72 kg */
const usee=b=>(save.casse&&save.casse[b.id])||0;function abime(q){save.casse=save.casse||{};const i=save.bike;save.casse[i]=min(1,(save.casse[i]||0)+q);persist()}
/* calage sur les chronos des vraies motos : vitesse maxi (km/h), limite de poussée au départ (en g), rendement, traînée. Mesuré en jeu, gaz en grand, moto d'origine, sur bitume */
const CAL={dragster:[1500,3.4,1.12,.1],tmax:[160,.46,1,.143],xadv:[165,.765,1,.304],varg:[142,1.02,1,.34],s1000rr:[303,.954,.901,.192],r1:[299,.955,.959,.201],h2:[299,.984,1.023,.204],panigale:[299,.953,.884,.191],tenere:[188,.740,1,.258],tracer:[186,.862,1,.271],mt07:[207,.893,1.033,.192],smcr:[187,.807,1,.281],gs1250:[219,.855,.933,.267],z900:[240,.928,1.088,.248],xt500:[150,.543,1,.208],grom:[94,0,1.05,.214],dt50:[78,0,1.05,.140]};
for(const b of BIKES)if(CAL[b.id])[b.v,b.la,b.pe,b.cx]=CAL[b.id];
/* la fiche annonce le temps mesuré en jeu : écart entre le calcul rapide et le vrai départ */
const KCH={s1000rr:1.03,r1:1.03,h2:1.03,panigale:1.03,cr500:1.12,yz125:1,raptor:1.19,z900:1.06,gs1250:1.06};
const stats=(b=BK())=>{const s=reglee(b,statsBrut(b));return typeof fusStats=='function'?fusStats(b,s):s};
function statsBrut(b){const u=ups(b),r=save.rain,sm=1.45/b.wb;if(b.elec){const Z=elOf(b),k0=Z.kW||10,v0=Z.V||72,d0=Z.D||48,B=Z.bat[u[6]],c=Z.ctl[u[7]],m=Z.mot[u[0]],t=Z.dents[u[5]],kW=(3/(B[2]**-4+c[0]**-4+m**-4))**.25,kg=b.kg*(1-.03*u[4])+B[3];
  return{bal:47*D,la:b.la?b.la*(1+.04*u[0]):0,vmax:b.v/3.6*B[0]/v0*(1+c[1])*d0/t,P:kW*1000*(1-.12*usee(b)),FT:b.nm/b.rr*(kW/k0)**.75*t/d0,kwh:B[0]*B[1]/1000,volt:B[0],ah:B[1],dents:t,kg,m:kg+72,cx:b.cx,mu:1+.04*u[3],brake:1.5*(1+.12*u[1])*(r?.8:1),g:sqrt(sm),damp:1+.12*u[2],help:.3*u[2],steer:(.85+.35*(sm-.95))*(1+.08*u[3])*(r?.8:1),gain:b.gain,rat:b.rat}}
 if(b.scoot){const Z=scOf(b),c=Z.cyl[u[0]],ch=(3/(c[2]**-2+Z.pot[u[6]][1]**-2+Z.carb[u[7]][1]**-2))**.5*b.ch/(Z.ch||3.67),P=ch*735.5*(1-.12*usee(b)),kg=b.kg*(1-.025*u[4]);
  return{bal:47*D,P,cc:c[1],lim:c[4],pot:u[6],pe:b.pe||1,la:b.la?b.la*(1+.05*u[0]):0,vmax:min(Z.vario[u[5]][1]/3.6,(P*.80*(b.pe||1)/b.cx)**(1/3)),kg,m:kg+72,cx:b.cx,mu:1+.04*u[3],brake:(b.big?1.5:1.25)*(1+.14*u[1])*(r?.8:1),g:sqrt(sm),damp:1+.12*u[2],help:.3*u[2],steer:(.90+.35*(sm-.95))*(1+.08*u[3])*(r?.8:1),gain:b.gain,rat:b.rat}}
 return{bal:47*D,vmax:b.v/3.6*(1+.012*u[0]+.03*u[5]),P:b.ch*735.5*(1+.08*u[0])*(1-.12*usee(b)),kg:b.kg*(1-.03*u[4]),m:b.kg*(1-.03*u[4])+72,cx:b.cx||.42,pe:b.pe||1,la:b.la?b.la*(1+.05*u[0]):0,mu:1+.04*u[3],brake:1.5*(1+.12*u[1])*(r?.8:1),g:sqrt(sm),damp:1+.12*u[2],help:.3*u[2],steer:(.85+.35*(sm-.95))*(1+.08*u[3])*(r?.8:1),gain:b.gain,
 rat:b.rat||(b.gears==6?[.36,.47,.59,.72,.86,1]:[.42,.55,.7,.85,1])}}
/* départ arrêté : temps pour atteindre une vitesse, avec la puissance, le poids, l'adhérence et l'air */
function chrono(b,s,kmh){let v=0,t=0;const T=kmh/3.6;while(v<T&&t<60){const F=min(s.FT||1e9,s.P*(s.FT?.9:.8*(s.pe||1))/max(v,3),s.la?s.m*9.81*s.la:1e9,s.m*9.81*(s.fus?9:min(1.02,SOL().mu*s.mu)))+(s.fus?s.cx*v*v*.999:0);v+=(F-s.cx*v*v-.2*s.m*.1)/s.m*.01;t+=.01}return b.elec||b.scoot?t:t*(KCH[b.id]||1.08)}
/* part de la puissance maxi disponible selon le régime (x = régime / régime de puissance maxi) */
function curve(b,x){if(x>b.lim/b.rpm)return 0;if(b.t4)return x<1?clamp(x*(1.72-.72*x),0,1):1-(x-1)*1.1;const p=b.cc>=250?.45:.6;return x<p?.42*x/p:x<.84?.42+.5*(x-p)/(.84-p):x<1?.92+.08*(x-.84)/.16:1-(x-1)*3}

/* sol : adhérence du pneu, traînée, bruit */
const SURF={bitume:{mu:1.35,dr:0,n:'goudron'},terre:{mu:1.08,dr:.25,n:'terre'},neige:{mu:1.12,dr:.38,n:'neige'},sable:{mu:.90,dr:.95,n:'sable'}},SOL=()=>SURF[MP().surf]||SURF.bitume,LOOSE=()=>!!MP().surf&&MP().surf!='bitume';
/* écran : toujours horizontal. ROT : la scène est tournée d'un quart de tour dans un téléphone tenu droit */
const TOUCH=matchMedia('(pointer:coarse)').matches;let ROT=false,VW=innerWidth,VH=innerHeight;
function layout(){ROT=TOUCH&&innerHeight>innerWidth;VW=ROT?innerHeight:innerWidth;VH=ROT?innerWidth:innerHeight;const q=$('stage').style;q.width=VW+'px';q.height=VH+'px';q.transform=ROT?`translateX(${innerWidth}px) rotate(90deg)`:'';document.body.classList.toggle('low',VH<520);document.body.classList.toggle('pc',!TOUCH)}
const XY=e=>ROT?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY],BOX=el=>{const r=el.getBoundingClientRect();return ROT?{l:r.top,t:innerWidth-r.right,w:r.height,h:r.width}:{l:r.left,t:r.top,w:r.width,h:r.height}};
