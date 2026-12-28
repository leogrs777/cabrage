'use strict';
/* Moteur, bruitages et musique, entièrement synthétisés. */
let ac,eng;
function audio(){if(ac){ac.resume?.();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{
 ac=new A();const out=ac.createGain();out.gain.value=save.mute?0:.55;const mf=ac.createBiquadFilter();mf.type='lowpass';mf.frequency.value=20000;mf.Q.value=.4;out.connect(mf).connect(ac.destination);const mus=ac.createGain();mus.gain.value=save.music&&!save.mute?.28:0;mus.connect(ac.destination);
 const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;
 const g=ac.createGain(),lp=ac.createBiquadFilter();g.gain.value=0;lp.type='lowpass';lp.Q.value=.6;lp.connect(g).connect(out);
 const w=ac.createBufferSource(),wf=ac.createBiquadFilter(),wg=ac.createGain();w.buffer=nb;w.loop=true;wf.type='bandpass';wf.frequency.value=700;wg.gain.value=0;w.connect(wf).connect(wg).connect(out);w.start();
 /* ambiance du lieu et écho de la rue */
 const am=ac.createBufferSource(),af=ac.createBiquadFilter(),ag=ac.createGain();am.buffer=nb;am.loop=true;am.playbackRate.value=.5;af.type='lowpass';ag.gain.value=0;am.connect(af).connect(ag).connect(out);am.start();
 const dl=ac.createDelay(.5),df=ac.createBiquadFilter(),fb_=ac.createGain(),eg=ac.createGain();dl.delayTime.value=.11;df.type='lowpass';df.frequency.value=1700;fb_.gain.value=.38;eg.gain.value=0;g.connect(eg).connect(dl).connect(df).connect(out);df.connect(fb_).connect(dl);
 const sq=ac.createBufferSource(),sf=ac.createBiquadFilter(),sg_=ac.createGain();sq.buffer=nb;sq.loop=true;sf.type='bandpass';sf.Q.value=5;sf.frequency.value=950;sg_.gain.value=0;sq.connect(sf).connect(sg_).connect(out);sq.start();
 eng={mf,sf,sg:sg_,af,ag,eg,nx:0,out,mus,g,lp,key:'',ly:[],wg,wf,nb,rpm:0,n:0,nt:ac.currentTime+.1};ac.resume?.()}catch{ac=null}}
/* Son du moteur : chaque explosion est une impulsion qui fait résonner le pot.
   ENV2 : niveau par tiers d'octave (dB), relevé à l'analyseur sur une YZ125 en charge ; le corps est entre 125 et 1250 Hz, l'aigu chute vite.
   Deux-temps : une explosion par tour. Quatre-temps : une tous les deux tours. */
const REF=[1900,3400,5400,7600,9800,11800],ENV2=[[125,-6],[160,-5],[200,-7],[250,-2],[315,0],[400,-5],[500,-5],[630,-6],[800,-6],[1000,-7],[1250,-7],[1600,-12],[2000,-13],[2500,-15],[3150,-16],[4000,-19],[5000,-25],[6300,-27],[8000,-30],[10000,-34]],
 /* le même relevé au-dessus de 10 000 tr/min : fondamentale forte, creux au milieu, pointe métallique vers 2 500 Hz */
 ENVH=[-10,0,3,3,1,-6,-11,-13,-13,-14,-10,-8,-6,-5,-6,-13,-17,-20,-25,-29];
/* quatre-temps : niveau par tiers d'octave relevé sur une YZ450F en charge (6 000 à 9 000 tr/min) ; grave vers 125-400 Hz, puis un long plateau rauque jusqu'à 3 000 Hz */
const ENV4=[[50,-19],[63,-17],[80,-18],[100,-14],[125,-9],[160,-9],[200,-10],[250,-9],[315,-8],[400,-10],[500,-14],[630,-15],[800,-15],[1000,-16],[1250,-15],[1600,-15],[2000,-15],[2500,-16],[3150,-17],[4000,-20],[5000,-21],[6300,-24],[8000,-26],[10000,-34],[12500,-35]],COR4=[3.4,1.5,7.4,5.3,3.9,4.2,2.4,4.3,4.3,4.2,5.3,6.4,4,4.7,5.7,5.2,4.9,4.8,4.1,2.4,3.7,-0.3,0,-22,-22];
function loop(b,rpm,coast){const sr=ac.sampleRate,fr=rpm/60/(b.t4?2:1),n=max(24,Math.round(fr*1.6)),N=Math.round(n/fr*sr),y=new Float32Array(N),hi=rpm/b.rpm,small=(125/b.cc)**.3,on=clamp((hi-.55)/.3,0,1); // on : dans la plage du pot de détente
 const L=floor(sr*(b.t4?.09:.03)),im=new Float32Array(L);
 if(b.t4)ENV4.forEach(([f,db],j)=>{const g=db+COR4[j]-(coast?(f>900?7:f>400?3:0):0)-(f>1000?(1-clamp((hi-.25)/.45,0,1))*6:0),d=(f<450?2.4:1.6)/f+.0006,a=10**(g/20)/sqrt(d)*(j%2?-1:1);for(let i=0;i<L;i++){const t=i/sr;im[i]+=a*Math.exp(-t/d)*sin(2*PI*f*t*(1+.10*Math.exp(-t*300)))}});
 else ENV2.forEach(([f,d0],j)=>{const hr=clamp((hi-.72)/.22,0,1),db=d0+(ENVH[j]-d0)*hr,F=f*small,d=1.5/F+.0004,a=10**((db+(f>1000?(on-1)*7-(coast?9:0):f<300?(1-on)*3:0))/20)/sqrt(d)*(j%2?-1:1);for(let i=0;i<L;i++){const t=i/sr;im[i]+=a*Math.exp(-t/d)*sin(2*PI*F*t)}});
 let pk=0;for(const v of im)pk=max(pk,abs(v));for(let i=0;i<L;i++){const t=i/sr;im[i]=im[i]/pk+(rnd()*2-1)*(b.t4?(coast?.10:.22)*Math.exp(-t/.0035):(coast?.05:.10)*Math.exp(-t/.0015))}
 // sous la plage de puissance ou gaz coupés, le deux-temps brûle mal : explosions inégales, certaines sautées
 const rough=b.t4?clamp(.6-hi,0,.4)*(coast?1.4:.8):clamp((1-on)*.55+(coast?.35:0),0,.85);
 for(let k=0;k<n;k++){const w=(!b.t4&&rnd()<rough*.55?.25+rnd()*.2:1)*(1+(rnd()-.5)*(.16+rough*.7)),o=floor((k+(rnd()-.5)*(.012+rough*.05)+1)*N/n)%N;for(let i=0;i<L;i++)y[(o+i)%N]+=im[i]*w;
  if(b.t4){const v=floor(o+N/n*.52)%N;for(let i=0;i<240;i++)y[(v+i)%N]+=(rnd()*2-1)*.05*Math.exp(-i/50)}}
 let m=0;for(let i=0;i<N;i++){y[i]=Math.tanh(y[i]*(b.t4?1.5:.9));m+=y[i]}m/=N;let e=0;for(let i=0;i<N;i++){y[i]-=m;e+=y[i]*y[i]}e=sqrt(e/N)||1;const B=ac.createBuffer(1,N,sr),d=B.getChannelData(0);for(let i=0;i<N;i++)d[i]=y[i]/e*.22;return B}
function engine(dt){if(!eng)return;const on=mode=='play',b=BK(),n=ac.currentTime;
 if(on&&eng.key!=b.id){eng.key=b.id;for(const l of eng.ly){l.s.stop();l.g.disconnect()}eng.ly=[0,1].flatMap(co=>REF.map((r,k)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=loop(b,r,co);s.loop=true;g.gain.value=0;s.connect(g).connect(eng.lp);s.start(0,rnd());return{s,g,r,k,co}}));eng.ld=0}
 const dead=S.stall>0,rpm=max(dead?500:b.t4?1700:1900,S.rpm*b.rpm),inH=on&&save.cam==2,cl=inH&&visA<.5;eng.mf.frequency.setTargetAtTime(cl?2100:inH?7000:20000,n,.05);{const k=on?clamp((S.slip-1)/9,0,1):0,l=LOOSE();eng.sf.frequency.setTargetAtTime(l?420:820+S.slip*22+rnd()*90,n,.04);eng.sf.Q.setTargetAtTime(l?.6:6,n,.1);eng.sg.gain.setTargetAtTime(k*(l?.35:.85)*(save.rain?.4:1),n,.05)}eng.rpm+=(rpm-eng.rpm)*min(1,18*dt);let i=0;while(i<REF.length-2&&eng.rpm>REF[i+1])i++;const t=clamp((eng.rpm-REF[i])/(REF[i+1]-REF[i]),0,1);
 eng.ld+=(S.thr-eng.ld)*min(1,14*dt);const lo=clamp(eng.ld*2.2,0,1)*PI/2,wob=1+(rnd()-.5)*.012*(1.2-S.rpm);
 eng.ly.forEach(l=>{l.s.playbackRate.setTargetAtTime(eng.rpm/l.r*wob,n,.015);l.g.gain.setTargetAtTime((l.k==i?cos(t*PI/2):l.k==i+1?sin(t*PI/2):0)*(l.co?cos(lo)*.8:sin(lo)),n,.02)});
 const x=S.rpm,load=.25+.75*S.thr,vol=(b.t4?1.25:.85)*(.75+.25*(b.cc/250));eng.lp.frequency.setTargetAtTime(b.t4?1500+13000*load*(.3+.7*x):2600+11000*load*(.3+.7*x),n,.03);eng.g.gain.setTargetAtTime(on&&!dead?(.26+.5*S.thr)*(b.t4?1:.7+.45*clamp((x-.5)/.35,0,1))*vol*(S.lim>.03?.12:1):0,n,S.lim>-.1?.006:.05);
 if(on&&S.thr<.1&&x>.5&&rnd()<dt*(b.t4?9:4))noise(b.t4?500:1400,.05,b.t4?.5:.18);amb(on,n);
 eng.wf.frequency.setTargetAtTime(S.scr?2600:save.rain?1300:600,n,.03);eng.wg.gain.setTargetAtTime((on&&S.scr?.3:on?(S.v/VREF)**2*.35:0)+(save.rain&&mode!='pause'?.07:0),n,.05);music()}
const tone=(f0,f1,d,v)=>{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+d);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+d*.3);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(eng.out);o.start(n);o.stop(n+d+.02)};
function amb(on,n){const m=save.map,sea=m=='mer'||m=='miami',city=m=='ville'||m=='auto',wild=LOOSE()||m=='mont',nt=save.time=='nuit';
 eng.af.frequency.setTargetAtTime(sea?750+350*sin(n*.7):city?210:420,n,.2);eng.ag.gain.setTargetAtTime(!on?0:sea?.05+.045*sin(n*.7):city?.16:.035,n,.3);eng.eg.gain.setTargetAtTime(m=='ville'?.34:m=='mont'?.22:.06,n,.3);
 if(on&&n>eng.nx){eng.nx=n+(wild?.5+rnd()*2.5:2+rnd()*5);if(wild&&!save.rain){if(nt)for(let i=0;i<3;i++)setTimeout(()=>ac&&tone(4300,4350,.04,.012),i*70);else{const f=2300+rnd()*1900;for(let i=0;i<2+rnd()*3;i++)setTimeout(()=>ac&&tone(f*(1+rnd()*.25),f*(.8+rnd()*.3),.09,.02),i*120)}}else if(sea&&!nt)tone(1500,900,.35,.018)}}
/* boucle à 104 bpm : grosse caisse, charleston, basse et accords pincés */
const CH=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]],hz=m=>440*2**((m-69)/12);
function note(t,f,d,v,type,cut){const o=ac.createOscillator(),q=ac.createBiquadFilter(),g=ac.createGain();o.type=type;o.frequency.value=f;q.type='lowpass';q.frequency.setValueAtTime(cut,t);q.frequency.exponentialRampToValueAtTime(cut*.3,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(g).connect(eng.mus);o.start(t);o.stop(t+d+.02)}
function music(){if(!save.music||save.mute){eng.nt=ac.currentTime+.05;return}if(eng.nt<ac.currentTime-.3)eng.nt=ac.currentTime+.05;
 while(eng.nt<ac.currentTime+.18){const n=eng.n++,t=eng.nt,s=n%16,c=CH[floor(n/16)%4],full=floor(n/64)%4!=0;eng.nt+=60/104/4;
  if(full&&s%4==0){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(.42,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g).connect(eng.mus);o.start(t);o.stop(t+.22)}
  if(s%4==2){const b=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();b.buffer=eng.nb;q.type='highpass';q.frequency.value=7000;g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);b.connect(q).connect(g).connect(eng.mus);b.start(t,rnd()*.5,.06)}
  if([0,3,6,10,12].includes(s))note(t,hz(c[0]-24),.24,.24,'sawtooth',620);if([0,3,6,8,11,14].includes(s))note(t,hz(c[(n*3)%4]+12),.22,.07,'square',2400);if(s==0)for(const k of c)note(t,hz(k),1.9,.035,'sawtooth',900)}}
function noise(f,d,v){if(!eng)return;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;s.buffer=eng.nb;q.type='lowpass';q.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(q).connect(g).connect(eng.out);s.start(n,rnd()*.5,d)}
const clack=()=>noise(2600,.035,.22),thud=w=>noise(220,.18,min(1,.25*w)),boom=()=>{noise(900,.8,1);noise(180,.5,1.2)},whoosh=()=>noise(1500,.3,.35);
function chime(a=[660,990]){if(!eng)return;a.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.22,n+.01);g.gain.exponentialRampToValueAtTime(.001,n+.3);o.connect(g).connect(eng.out);o.start(n);o.stop(n+.32)})}
const vol=()=>{if(eng){eng.out.gain.value=save.mute?0:.55;eng.mus.gain.value=save.music&&!save.mute?.28:0}};
const buzz=p=>{if(save.vib)try{if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(p)}catch{}};
