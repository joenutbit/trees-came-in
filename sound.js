/* ---------- Sound: played live by the phone, no audio files ----------
   A solstice circle dance: frame drum, seed rattle, lyre, hurdy-gurdy, wooden flute and voices over a drone.
   Moods: 0 forest (choosing), 1 film, 2 doorway, 3 the circle (full dance), 4 held breath (countdown) */
const Snd=(()=>{
let A,out,wet,step=0,next=0,mood=0,on=true,drone=[],NB;
const hz=m=>440*2**((m-69)/12);
function make(){
  if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch{}
  A=new (window.AudioContext||window.webkitAudioContext)();
  NB=A.createBuffer(1,A.sampleRate*3,A.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const cmp=A.createDynamicsCompressor();cmp.threshold.value=-16;cmp.ratio.value=5;out=A.createGain();out.gain.value=0;const lim=A.createDynamicsCompressor();lim.threshold.value=-5;lim.ratio.value=20;lim.knee.value=0;lim.attack.value=.001;lim.release.value=.12;const trim=A.createGain();trim.gain.value=.72;out.connect(cmp).connect(lim).connect(trim).connect(A.destination);
  const len=A.sampleRate*3.6|0,ir=A.createBuffer(2,len,A.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**2.8*Math.min(1,i/1500)}
  const cv=A.createConvolver();cv.buffer=ir;wet=A.createGain();wet.gain.value=.7;wet.connect(cv).connect(out);
  [[38,-7,.05],[38,9,.05],[45,-4,.045],[50,5,.03]].forEach(([m,det,v])=>{const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();
    o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=det;f.type='lowpass';f.frequency.value=230;f.Q.value=3;l.frequency.value=.05+Math.random()*.07;lg.gain.value=90;l.connect(lg).connect(f.frequency);
    g.gain.value=v;o.connect(f).connect(g);send(g,.5);o.start();l.start();drone.push(f)});
  const w=nz(true),wf=A.createBiquadFilter(),wg=A.createGain(),wl=A.createOscillator(),wlg=A.createGain();
  wf.type='bandpass';wf.frequency.value=520;wf.Q.value=5;wl.frequency.value=.07;wlg.gain.value=260;wl.connect(wlg).connect(wf.frequency);wg.gain.value=.07;w.connect(wf).connect(wg).connect(out);w.start();wl.start();
  next=A.currentTime+.4;setInterval(sched,60);
}
function send(n,w=1){n.connect(out);if(w){const g=A.createGain();g.gain.value=w;n.connect(g).connect(wet)}}
function nz(loop){const s=A.createBufferSource();s.buffer=NB;s.loop=true;return s}
function env(g,t,peak,dec,att=.004){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec)}
function osc(type,f,t,d){const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+d+.05);return o}
function hiss(t,d,f0,f1,v,type='bandpass',q=1){const s=nz(),f=A.createBiquadFilter(),g=A.createGain();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,v,d*.98,Math.min(.01,d*.1));s.connect(f).connect(g);send(g,.5);s.start(t,Math.random()*2);s.stop(t+d+.05)}
// a body of air going past: pitch climbs then falls away, and it crosses from one ear to the other
function swoosh(t,d,v=.4,lo=250,hi=2200,p0=-.8,p1=.8,at=.45){[[1,1.1,1],[2.3,2.5,.45]].forEach(([k,q,a])=>{const s=nz(),f=A.createBiquadFilter(),g=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():A.createGain();
  f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(lo*k,t);f.frequency.exponentialRampToValueAtTime(hi*k,t+d*at);f.frequency.exponentialRampToValueAtTime(lo*k*.8,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*a*2.1,t+d*at);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  if(p.pan){p.pan.setValueAtTime(p0,t);p.pan.linearRampToValueAtTime(p1,t+d)}s.connect(f).connect(g).connect(p);send(p,.6);s.start(t,Math.random()*2);s.stop(t+d+.05)})}
// a bullroarer: a slat of wood whirled on a cord
function roarer(t,d,v=.12){const o=osc('sawtooth',62,t,d),f=A.createBiquadFilter(),a=A.createGain(),l=osc('sine',4,t,d),lg=A.createGain(),g=A.createGain();o.frequency.linearRampToValueAtTime(118,t+d*.6);o.frequency.linearRampToValueAtTime(70,t+d);l.frequency.linearRampToValueAtTime(12,t+d*.65);l.frequency.linearRampToValueAtTime(5,t+d);
  a.gain.value=.5;lg.gain.value=.5;l.connect(lg).connect(a.gain);f.type='bandpass';f.frequency.value=420;f.Q.value=.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.5);g.gain.linearRampToValueAtTime(0,t+d);o.connect(f).connect(a).connect(g);send(g)}
function boom(t,f=58,v=.5,d=2.4){const o=osc('sine',f,t,d),g=A.createGain();o.frequency.exponentialRampToValueAtTime(26,t+d);env(g,t,v,d,.01);o.connect(g);send(g,.4)}
function skin(t,f,v,d){const g=A.createGain();[[1,1],[1.59,.5],[2.14,.3]].forEach(([k,a])=>{const o=osc('sine',f*k*1.25,t,d),h=A.createGain();o.frequency.exponentialRampToValueAtTime(f*k,t+.05);env(h,t,v*a,d/k);o.connect(h).connect(g)});send(g,.35);hiss(t,.05,1500,500,v*.6)}
const dum=(t,v)=>skin(t,88,v,.5),tek=(t,v)=>skin(t,250,v*.6,.12);
const rattle=(t,v)=>hiss(t,.07,5200,6800,v,'bandpass',1.6);
function lyre(m,t,v=.13){const det=(Math.random()-.5)*14;[[1,1,1.7],[2.003,.5,.9],[3.01,.24,.5],[4.02,.12,.25]].forEach(([r,a,d])=>{const o=osc('sine',hz(m)*r,t,d),g=A.createGain();o.detune.value=det;env(g,t,v*a,d);o.connect(g);send(g,.7)})}
function gurdy(m,t,d,v=.028){const o=osc('sawtooth',hz(m),t,d),o2=osc('sawtooth',hz(m)*1.004,t,d),f=A.createBiquadFilter(),g=A.createGain();f.type='bandpass';f.frequency.value=1300;f.Q.value=.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+d*.8);g.gain.linearRampToValueAtTime(0,t+d);o.connect(f);o2.connect(f);f.connect(g);send(g,.6)}
function flute(m,t,d,v=.05){const o=osc('triangle',hz(m)*.95,t,d),g=A.createGain(),l=osc('sine',5,t,d),lg=A.createGain();o.frequency.linearRampToValueAtTime(hz(m),t+.09);lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(hz(m)*.008,t+d);l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);send(g,1);hiss(t,Math.min(d,.25),hz(m)*2,hz(m)*2,v*.5,'bandpass',4)}
// voices singing an open "ah"
function chant(ms,t,d,v=.05){const bus=A.createGain(),g=A.createGain();ms.forEach(m=>[-9,8].forEach(det=>{const o=osc('sawtooth',hz(m),t,d),l=osc('sine',4.4+Math.random(),t,d),lg=A.createGain();o.detune.value=det;lg.gain.value=11;l.connect(lg).connect(o.detune);o.connect(bus)}));
  [[640,5,1],[1080,7,.55],[2500,9,.16]].forEach(([f,q,a])=>{const b=A.createBiquadFilter(),h=A.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;h.gain.value=a;bus.connect(b).connect(h).connect(g)});
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.7,d*.3));g.gain.setValueAtTime(v,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);send(g,1.2)}
// a small nasty laugh
function giggle(t,f,n=5){for(let i=0;i<n;i++){const u=t+i*(.085+i*.006),o=osc('sawtooth',f*(1.15-i*.05),u,.075),b=A.createBiquadFilter(),g=A.createGain();o.frequency.linearRampToValueAtTime(f*(.86-i*.05),u+.075);b.type='bandpass';b.frequency.value=1700-i*90;b.Q.value=2.6;env(g,u,.4,.065,.008);o.connect(b).connect(g);send(g,1.1)}}
const pipes=(t,ns)=>ns.forEach((m,i)=>flute(m,t+i*.11,.17,.075));
function creak(t,v=.05){const o=osc('sawtooth',42,t,1.5),f=A.createBiquadFilter(),g=A.createGain();for(let i=1;i<9;i++)o.frequency.linearRampToValueAtTime(34+Math.random()*50,t+i*.16);f.type='bandpass';f.frequency.value=700+Math.random()*500;f.Q.value=7;env(g,t,v*3,1.3,.15);o.connect(f).connect(g);send(g)}

/* An original dance in 6/8, D minor with the old flat seventh. Two halves of eight bars. */
const TUNE=[
 74,0,77,76,0,74, 72,0,74,69,0,0, 70,0,74,72,0,70, 69,0,67,69,0,0, 74,0,77,76,0,74, 72,0,76,79,0,77, 76,0,74,72,0,69, 74,0,0,74,0,0,
 81,0,81,79,0,77, 79,0,76,72,0,0, 77,0,77,76,0,74, 76,0,72,69,0,0, 81,0,81,79,0,77, 79,0,81,84,0,81, 79,0,77,76,0,72, 74,0,0,0,0,0];
const D=[50,57,62],Cc=[48,55,64],B=[46,53,62],Am=[45,52,60],F=[53,57,60];
const CH=[D,Cc,B,Am,D,Cc,Am,D,F,Cc,D,Am,F,Cc,Am,D],DR='D.tk.tD.tD.k';
const len=i=>{let k=1;while(k<6&&TUNE[(i+k)%96]===0)k++;return k};
function sched(){if(A.state!=='running')return;if(next<A.currentTime)next=A.currentTime+.1;
  while(next<A.currentTime+.25){const i=step%96,n=TUNE[i],bar=i/6|0,p=i%6,pass=(step/96|0)%2,b=[.31,.3,.36,.205,.3,.21,.16][mood],c=CH[bar],t=next;
    if(mood===0||mood===2){
      if(n)lyre(n-(pass?12:0),t,.13);
      if(p===0){dum(t,.3);if(bar%2===0)chant(c,t,b*12.6,.045)}if(p===4)tek(t,.12);if(p===3&&bar%2)dum(t,.16);
      if(pass&&n&&bar>7)flute(n,t,b*len(i),.035);
    }else if(mood===1){ // the film leaves room for its own sounds: only the pulse, quickening
      if(p===0||p===1)dum(t,p?.2:.38);if(p===3)rattle(t,.06);
    }else if(mood===5)feast(t,b);
    else if(mood===3||mood===6){if(mood===6){tek(t,p%3?.12:.3);if(p===0||p===3)dum(t,.42);if(p===3)clap(t,.3);if(n)lyre(n+12,t,.06)}
      const d=DR[step%12];if(d==='D')dum(t,.34);if(d==='t')tek(t,.26);if(d==='k')tek(t,.15);rattle(t,p%3?.035:.085);
      lyre(c[[0,1,2,1,2,1][p]]+12,t,.055);
      if(n){(bar>7)!==!!pass?flute(n,t,b*len(i),.05):gurdy(n,t,b*len(i));if(pass&&p%3===0)lyre(n,t,.07)}
      if(p===0&&bar%2===0)chant(c,t,b*12.4,.05);
      if(pass&&p===0)gurdy(c[0]+12,t,b*6,.016);
    }
    next+=b*(1+(Math.random()-.5)*.03);step++}}
// the feast: the old tune turned to the bright side, everyone in at once, and it climbs a step each time round
const clap=(t,v)=>[0,.012,.026].forEach(d=>hiss(t+d,.09,1500,1100,v,'bandpass',1.1));
function bass(m,t,d,v=.3){const o=osc('sawtooth',hz(m),t,d),f=A.createBiquadFilter(),g=A.createGain();f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(220,t+d);env(g,t,v,d*.95,.006);o.connect(f).connect(g);send(g,.15)}
const JOY=[74,0,78,81,86,0,85,83, 81,0,76,81,85,0,83,81, 83,0,78,83,86,0,85,83, 79,83,86,91,90,0,88,86, 90,0,88,86,81,86,90,0, 88,0,85,81,85,88,93,0, 91,90,88,86,83,86,88,0, 85,81,85,88,86,0,86,0];
const HARM=[[50,57,62,66],[49,57,61,64],[47,54,62,66],[43,55,59,62],[50,57,62,66],[45,57,61,64],[43,55,59,62],[45,57,61,64]];
function feast(t,b){const i=step%64,n=JOY[i],bar=i>>3,p=i%8,c=HARM[bar],up=[0,2,4][Math.min(2,step/64|0)],L=(()=>{let k=1;while(k<4&&JOY[(i+k)%64]===0)k++;return k})();
  if(p%2===0){dum(t,.62);boom(t,92,.3,.22)}if(p===2||p===6)clap(t,.75);rattle(t,p%2?.16:.09);if(p===7)tek(t,.4);if(p===3||p===5)tek(t,.24);
  bass(c[0]-12+up,t,b*.95,p%2?.2:.3);
  lyre(c[[0,1,2,3,2,1,2,3][p]]+12+up,t,.09);
  if(n){flute(n+up,t,b*L,.085);gurdy(n-12+up,t,b*L,.075);gurdy(n+up,t,b*L,.05);lyre(n+12+up,t,.09)}
  if(p===0){chant(c.slice(1).map(m=>m+up),t,b*8.6,.12);chant([c[2]+12+up],t,b*8.4,.05);if(bar%2===0)hiss(t,1.4,9000,5200,.2,'highpass')}
  if(bar===7&&p>3)for(const d of[0,b/2])tek(t+d,.5)}
const now=()=>A.currentTime+.02;
let fz=null;
return{
 start(){if(!A)make();A.resume();out.gain.cancelScheduledValues(A.currentTime);out.gain.setTargetAtTime(on?.9:0,A.currentTime,.6)},
 toggle(){on=!on;if(A){A.resume();out.gain.setTargetAtTime(on?.9:0,A.currentTime,.12)}return on},
 wake(){if(A&&A.state!=='running'&&!document.hidden)A.resume()},sleep(){A&&A.suspend()},
 mood(m){if(m===mood)return;mood=m;if(A){step=0;next=Math.max(next,A.currentTime+(m===3?.9:.15));drone.forEach(f=>f.frequency.setTargetAtTime([230,460,300,340,560,620,480][m],A.currentTime,1))}},
 pick(m){if(A){const t=now();swoosh(t,.35,.16,500,2600,-.6,.6);lyre(m+12,t+.08,.16);lyre(m+19,t+.17,.09)}},
 // the bottle: a hiss that climbs for as long as it is held
 fizz(d){if(!A)return;const t=now();if(fz){fz.g.gain.cancelScheduledValues(t);fz.g.gain.setTargetAtTime(0,t,.03);fz.s.stop(t+.3);fz.o.stop(t+.3);fz=null}if(!d)return;
  const s=nz(),f=A.createBiquadFilter(),g=A.createGain(),o=A.createOscillator(),og=A.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(7000,t+d);g.gain.setValueAtTime(.02,t);g.gain.exponentialRampToValueAtTime(.55,t+d);o.type='triangle';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(740,t+d);og.gain.value=.22;o.connect(og).connect(g);s.connect(f).connect(g);send(g,.3);s.start(t);o.start(t);fz={s,o,g}},
 // each pop in a row climbs the scale
 note(n,gold){if(!A)return;const t=now(),m=[74,76,78,81,83,86,88,90,93,95,98][Math.min(10,n-1)];hiss(t,.03,2400,1200,.5);const o=osc('sine',220,t,.1),g=A.createGain();o.frequency.exponentialRampToValueAtTime(760,t+.06);env(g,t,.5,.09,.002);o.connect(g);send(g,.4);lyre(m,t,.24);lyre(m+12,t+.03,.1);if(gold)[0,4,7,12].forEach((d,i)=>lyre(m+d,t+.06+i*.05,.16))},
 cue(k){if(!A)return;const t=now();({
  go(){boom(t,70,.45);chant([50,56,62],t,4.5,.06)},
  pullback(){swoosh(t,2.8,.42,140,1500,0,0,.3);roarer(t,3.2,.12)},
  lean(){creak(t);creak(t+.5,.035);swoosh(t,1.7,.34,180,900,-.9,.9,.6)},
  blinkL(){swoosh(t,.3,.26,900,4200,-.9,-.5,.3);tek(t+.1,.2)},
  blinkR(){swoosh(t,.3,.26,900,4200,.9,.5,.3);tek(t+.1,.2)},
  sunrush(){swoosh(t,1.1,.4,200,3200,0,0,.8);roarer(t,1.8,.1)},
  moon(){[86,87,92,93].forEach((m,i)=>lyre(m,t+i*.05,.1));chant([62,63,68],t,3.6,.06);boom(t,60,.4)},
  hand(){boom(t,48,.6,3);swoosh(t,2.1,.5,90,700,-.3,.3,.7);creak(t+.4,.09);creak(t+1,.09);hiss(t+.1,.9,500,200,.3)},
  close(){[0,.16,.3,.46,.6].forEach((d,i)=>swoosh(t+d,.34,.34,400,2600,i%2?.9:-.9,0,.6));roarer(t,1.4,.14)},
  grab(){boom(t,90,.7,1.6);swoosh(t,1,.65,2800,240,0,0,.15);[0,.02,.05].forEach(d=>tek(t+d,.5))},
  fall(){roarer(t,4.4,.16);swoosh(t,4.4,.28,160,1300,0,0,.8);for(let i=0;i<11;i++)swoosh(t+.15+i*.37-i*i*.006,.55,.4,260+i*20,1900+i*160,i%2?1:-1,i%2?-1:1,.5);
    [86,84,81,79,77,74,72,69,67,65,62].forEach((m,i)=>lyre(m,t+i*.37,.09))},
  land(){boom(t+.25,64,.7,2.4);swoosh(t,.5,.5,2600,200,0,0,.3);chant([50,57,62,65],t+.7,6,.06)},
  door(){creak(t,.08);[62,65,69,74,77].forEach((m,i)=>lyre(m+12,t+.7+i*.16,.12))},
  daylight(){swoosh(t,2.2,.3,300,3400,.6,-.2,.7);chant([62,69,74],t+.3,4,.05)},
  through(){swoosh(t,1.5,.6,200,3600,0,0,.6);roarer(t,1.6,.12);boom(t+.8,60,.5)},
  join(){[74,81].forEach((m,i)=>flute(m,t+i*.16,.3,.06));dum(t,.4)},
  take(){swoosh(t,.28,.3,600,2800,-.5,.5);tek(t+.12,.45);lyre(69,t+.12,.12)},
  letgo(){swoosh(t,.25,.2,2400,500,.4,-.4)},
  tick(){tek(t,.4)},
  launch(){hiss(t,.05,2600,900,.9);boom(t,130,.5,.4);swoosh(t+.02,.9,.5,500,4200,0,0,.3);hiss(t+.08,.9,7000,3500,.2);giggle(t+.3,760,3)},
  zero(){boom(t,60,.9,2);dum(t,1);clap(t,.7);chant([62,66,69,74],t,1.8,.13)},
  revel(){hiss(t,.12,8000,2500,.9,'highpass');boom(t,150,.9,.8);boom(t+.01,55,1,3.2);hiss(t,2.6,9000,4200,.4,'highpass');[62,66,69,74,78,81].forEach(m=>gurdy(m,t,1.5,.05));chant([62,66,69,74,78],t,3,.2);
    for(let i=0;i<14;i++)lyre([74,78,81,86,90,93,98][i%7]+(i>6?12:0),t+.1+i*.05,.13);for(let i=0;i<9;i++){hiss(t+.5+i*.42,.05,3500,1200,.45);swoosh(t+.28+i*.42,.3,.2,600,3800,i%2?.8:-.8,0,.8)}
    const s=nz(),f=A.createBiquadFilter(),q=A.createGain(),l=osc('sine',7,t,5),lg=A.createGain();f.type='bandpass';f.frequency.value=1100;f.Q.value=.7;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.34,t+.5);q.gain.linearRampToValueAtTime(0,t+5);lg.gain.value=.08;l.connect(lg).connect(q.gain);s.connect(f).connect(q);send(q,.8);s.start(t);s.stop(t+5.1);[.6,1.1,1.9,2.6].forEach((d,i)=>giggle(t+d,[720,300,840,560][i],6))},
  thumb(){tek(t,.6);swoosh(t,.3,.2,2400,500)},
  pop(){hiss(t,.035,1800,900,.9);const o=osc('sine',170,t,.12),g=A.createGain();o.frequency.exponentialRampToValueAtTime(620,t+.07);env(g,t,.9,.11,.002);o.connect(g);send(g,.8);hiss(t+.05,1.3,6500,2600,.24)},
  burst(){hiss(t,.05,2500,900,.8);boom(t,120,.45,.4);hiss(t+.02,1.9,5200,1500,.45);[0,.12,.27,.4].forEach(d=>tek(t+d,.3))},
  whizz(){const o=osc('sine',700,t,1.5),g=A.createGain();o.frequency.linearRampToValueAtTime(1650,t+.5);o.frequency.linearRampToValueAtTime(480,t+1.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.15);g.gain.linearRampToValueAtTime(0,t+1.5);o.connect(g);send(g,.8);swoosh(t,1.4,.28,400,2600,-.4,.4,.4)},
  flop(){hiss(t,.12,900,300,.5,'lowpass');tek(t,.3);tek(t+.16,.18)},
  yip(){giggle(t,620,6)},
  yip2(){giggle(t,235,4);pipes(t+.35,[81,84,83,79,80,76]);giggle(t+1,880,5)},
  cheer(){hiss(t,.09,7000,2500,.5,'highpass');boom(t,120,.6,.8);chant([62,69,74,77],t,1.7,.13);[0,.21,.42,.63].forEach((d,i)=>dum(t+d,.7));for(let i=0;i<9;i++)lyre([74,77,81,84,86,89,93,96,98][i],t+.2+i*.075,.1);giggle(t+.35,700,6);giggle(t+.8,260,5);pipes(t+.6,[74,77,81,84,86])},
  took(){tek(t,.35);lyre(62,t,.08)},
  beat(){boom(t,74,.55,.9);dum(t,.8);swoosh(t+.25,.55,.22,200,900,-.5,.5,.8)},
  beat3(){boom(t,66,.8,1.5);dum(t,1);tek(t,.7);chant([62,69,74],t,1.1,.09)},
  heave(){creak(t,.12);swoosh(t,.7,.45,150,2400,-.7,.7,.85)},
  win(){ // the bang: crack, thump, a shout from the circle, then embers
    hiss(t,.09,7000,2500,.8,'highpass');hiss(t,.45,2600,220,.7,'lowpass');boom(t,150,.7,.7);boom(t+.01,62,.7,2.6);swoosh(t+.03,1.4,.6,3200,180,-.7,.7,.05);
    chant([62,69,74,77],t+.06,1.5,.13);[0,.21,.42,.63].forEach((d,i)=>dum(t+.5+d,.7-i*.08));for(let i=0;i<16;i++){hiss(t+.35+i*.09+Math.random()*.06,.03,3000+Math.random()*4000,2500,.2);if(i<9)lyre([74,77,81,84,86,89,93,96,98][i],t+.45+i*.075,.09)}},
  lose(){hiss(t,.05,3800,1500,.45);boom(t,95,.3,.35);swoosh(t+.05,.9,.22,1400,200,0,.4,.1);flute(65,t+.5,.4,.05);flute(62,t+.9,.8,.05)},
  paper(){swoosh(t,.4,.2,1500,4800,.4,-.3);lyre(62,t+.2,.1);lyre(68,t+.34,.1);lyre(74,t+.5,.08)},
  answer(){[74,77,81,86].forEach((m,i)=>lyre(m,t+i*.08,.12));chant([50,57,62],t,2,.05)}
 })[k]?.()}
}})();
