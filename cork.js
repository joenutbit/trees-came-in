/* ---------- Level two: the corks ----------
   Everyone stands in a row with a bottle. Hold to build the fizz, let go to pop.
   The later you let go the further it flies, but leave it too long and it bursts in your hands. */
const Cork=(()=>{
const DRUMS=[.8,1.7,2.6],GO=3.5,LIMIT=6.5,END=112;
const now=()=>performance.now()/1000,$=i=>document.getElementById(i);
let need=3,since=0,holding=false,early=false,buzz=0,cam=0,drum=0,said={},hop=[],boom=[],spots=[];
const px=()=>Math.max(11,H*.0175),foot=()=>H-Math.max(262,H*.305),Y=m=>foot()-m*px()+cam;

/* --- the bottle --- */
function fresh(){need=2.3+Math.random()*1.5;holding=early=false;since=0;drum=0} // a new bottle takes a different time to blow
const press=()=>holding&&since?Math.min(1.001,((now()-since)/need)**1.5):0;
function grip(){holding=true;since=0;early=true}
function reset(){cam=0;said={};boom=[]}
// called every frame of the fizz; returns a pressure when the cork goes, otherwise null
function squeeze(t,mine){
  const n=[...DRUMS,GO].filter(x=>t>=x).length;if(n>drum){drum=n;Snd.cue(n===4?'beat3':'beat');navigator.vibrate?.(n===4?70:25)}
  if(!mine)return null;
  if(holding&&early&&t>=GO){early=false;since=now();Snd.fizz(need)}
  const p=press(),bar=$('fizz');if(bar){bar.style.setProperty('--p',p);bar.classList.toggle('hot',p>.8)}
  if(holding&&!early){if(now()>buzz){navigator.vibrate?.(8+p*38|0);buzz=now()+.17-p*.1}if(p>=1){holding=false;Snd.fizz(0);Snd.cue('burst');navigator.vibrate?.([200,40,80]);return 2}}
  if(t>GO+LIMIT&&!holding)return 0;
  return null}
function letgo(){if(!holding)return null;const p=press();holding=false;if(early){early=false;return null}Snd.fizz(0);Snd.cue('thumb');return p<.06?null:Math.min(.999,p)}
const metres=(p,luck)=>p>1?3+luck*5:p<=0?1+luck:8+87*p**1.8+luck*3;

/* --- the flight: every phone works out the same path from the distance alone --- */
const T0=k=>.3+k*.24,DUR=d=>1.3+d/95*3.1,over=ds=>Math.max(...ds.map((c,k)=>T0(k)+DUR(c.d)));
function path(c,k,t){const u=cl((t-T0(k))/DUR(c.d)),a=cl(u/.76),b=cl((u-.76)/.15),e=cl((u-.91)/.09);const far=c.d*(u<.76?.86*a**.85:u<.91?.86+.1*b:.96+.04*e);
  return{u,m:Math.max(0,far),z:u<.76?Math.sin(Math.PI*a)*(26+c.d*1.75):u<.91?Math.sin(Math.PI*b)*(6+c.d*.22):Math.sin(Math.PI*e)*(2+c.d*.06)}}

/* --- dogs --- */
const COAT=[['#b9733f','#8a4f2a','#e9c49a'],['#fff4df','#d6c3bd','#ffffff'],['#e58d45','#b5622b','#fff4e6'],['#3b2f46','#241b2e','#6d5a80']];
function dog(x,y,s,dir,run,kind,T,o={}){const[c,d,l]=COAT[kind],j=o.air||0,sit=o.sit,r=T*17+kind*2,long=kind===0?1.28:1,bob=run?Math.abs(Math.sin(r))*s*.07:Math.sin(T*3+kind)*s*.01;
  g.fillStyle='#8b92ae';g.globalAlpha=.75-Math.min(.45,j/s*.3);g.beginPath();g.ellipse(x,y,s*.62*long,s*.12,0,0,7);g.fill();g.globalAlpha=1;
  g.save();g.translate(x,y-j-bob);g.scale(dir*s/100,s/100);g.lineCap='round';g.lineJoin='round';
  const leg=(lx,ph,col)=>{const a=run?Math.sin(r+ph)*.85:j?.5:0;g.strokeStyle=col;g.lineWidth=11;g.beginPath();g.moveTo(lx,-26);g.lineTo(lx+Math.sin(a)*24,-4-(run?Math.max(0,Math.cos(r+ph))*9:0));g.stroke()};
  const bl=36*long;if(sit)g.rotate(-.32);
  leg(-bl+4,2.1,d);leg(bl-10,5.2,d);
  // tail
  const w=Math.sin(T*(run?22:15)+kind)*(sit||j?14:9);g.strokeStyle=kind===2?l:c;g.lineWidth=kind===1?17:kind===2?13:9;g.beginPath();g.moveTo(-bl,-44);g.quadraticCurveTo(-bl-18,-56,-bl-17+w*.4,-76+Math.abs(w)*.4);g.stroke();
  // body
  g.fillStyle=c;g.beginPath();g.ellipse(0,-40,bl+13,kind===1?25:20,0,0,7);g.fill();if(kind===1)for(let i=-3;i<=3;i++){g.beginPath();g.arc(i*14,-50+Math.abs(i)*4,14,0,7);g.fill()}
  g.fillStyle=l;g.beginPath();g.ellipse(bl*.35,-30,bl*.75,10,-.05,0,7);g.fill();
  leg(-bl+14,.4,c);leg(bl,3.6,c);
  // head
  g.save();g.translate(bl+12,-66);g.rotate((run?Math.sin(r)*.07:Math.sin(T*1.7+kind)*.12)+(o.up?-.45:0)+(sit?.32:0));
  g.fillStyle=c;g.beginPath();g.arc(0,0,23,0,7);g.fill();g.fillStyle=l;g.beginPath();g.ellipse(17,7,16,10.5,.08,0,7);g.fill();if(kind===2){g.beginPath();g.ellipse(8,-7,5,15,.2,0,7);g.fill()}
  if(kind===2||kind===3){for(const q of[-13,3]){g.fillStyle=q<0?d:c;g.beginPath();g.moveTo(q-7,-15);g.lineTo(q-4,-44);g.lineTo(q+12,-19);g.fill();g.fillStyle=kind===2?'#f3b9a0':'#6d5a80';g.beginPath();g.moveTo(q-3,-20);g.lineTo(q-2,-35);g.lineTo(q+6,-21);g.fill()}}
  else{g.fillStyle=d;const f=run?-.5+Math.sin(r)*.35:0;g.save();g.translate(-8,-14);g.rotate(f+.25);g.beginPath();g.ellipse(-3,14,9.5,20,.15,0,7);g.fill();g.restore()}
  g.fillStyle=kind===3?'#ffd98a':'#1c1220';g.beginPath();g.arc(9,-4,kind===3?5.4:4.8,0,7);g.fill();g.fillStyle=kind===3?'#1c1220':'#fff';g.beginPath();g.arc(kind===3?10:10.5,kind===3?-4:-6,kind===3?2.4:1.7,0,7);g.fill();
  g.fillStyle='#1c1220';g.beginPath();g.ellipse(31,2,5.5,4.4,0,0,7);g.fill();g.strokeStyle='#1c1220';g.lineWidth=2;g.beginPath();g.moveTo(30,7);g.quadraticCurveTo(24,14,17,11);g.stroke();
  if(!o.cork){g.fillStyle='#e8607a';g.beginPath();g.ellipse(23,17+Math.sin(T*12)*1.5,4.2,7.5,.1,0,7);g.fill()}else{g.save();g.translate(30,13);g.rotate(1.4);bung(0,0,17);g.restore()}
  // something elfin on each
  if(kind===1){g.strokeStyle='#8a6248';g.lineWidth=4;for(const q of[-1,1]){g.beginPath();g.moveTo(-2+q*5,-20);g.lineTo(-4+q*13,-40);g.moveTo(-3+q*9,-31);g.lineTo(q*19-3,-33);g.stroke()}}
  if(kind===2){g.fillStyle='#4f8a56';for(let i=0;i<4;i++){g.beginPath();g.ellipse(-15+i*8,-20-Math.sin(i)*3,6,3.4,-.5+i*.5,0,7);g.fill()}g.fillStyle='#d8542f';g.beginPath();g.arc(-2,-23,3.4,0,7);g.fill()}
  g.restore();
  g.strokeStyle=kind===3?'#e8b75a':kind===0?'#c5283a':'#a8442a';g.lineWidth=8;g.beginPath();g.moveTo(bl-4,-54);g.lineTo(bl+17,-45);g.stroke();
  if(kind===0){g.lineWidth=8;g.beginPath();g.moveTo(bl-3,-51);g.quadraticCurveTo(bl-20,-50+Math.sin(T*9)*5,bl-34,-60+Math.sin(T*9+1)*8);g.stroke()}
  if(kind===3){g.fillStyle='#e8b75a';g.beginPath();g.arc(bl+9,-38,7,0,7);g.fill()}
  g.restore()}
function bung(x,y,s){g.fillStyle='#c99763';g.beginPath();g.roundRect?g.roundRect(-s*.3+x,-s*.5+y,s*.6,s*.62,s*.08):g.rect(-s*.3+x,-s*.5+y,s*.6,s*.62);g.fill();g.fillStyle='#e9c08a';g.beginPath();g.ellipse(x,y-s*.5,s*.42,s*.24,0,0,7);g.fill();g.fillStyle='#8f6238';g.fillRect(x+s*.1,y-s*.3,s*.2,s*.42)}
const air=i=>{const a=now()-(hop[i]||-9);return a<.5?Math.sin(a/.5*Math.PI)*34:0};
function pet(x,y){let hit=-1;spots.forEach(([a,b,s],i)=>{if(Math.hypot(x-a,y-b+s*.4)<Math.max(34,s*.8))hit=i});if(hit>=0){hop[hit]=now();Snd.cue('yip');navigator.vibrate?.(12)}return hit>=0}
// two of them wander about the clearing in level one as well
function stroll(T,G){spots=[];for(const i of[0,2]){const a=T*(.17+i*.02)+i*2.4,x=W/2+Math.sin(a)*Math.min(W*.46,260),dx=Math.cos(a),y=mix(G.hy,G.p[0]?Math.max(...G.p.filter(Boolean).map(p=>p[1])):H*.7,.3+.12*Math.sin(a*2.3)+i*.12),s=H*.052;const still=Math.abs(dx)<.3;spots[i]=[x,y,s];dog(x,y,s,dx<0?-1:1,!still,i,T,{air:air(i),sit:still})}spots=spots.map(s=>s||[-999,-999,1])}

/* --- the field --- */
function bottle(x,y,h,a,open,shake,T){g.save();g.translate(x+(shake?Math.sin(T*70)*shake*3:0),y+(shake?Math.cos(T*61)*shake*3:0));g.rotate(a);const w=h*.3;
  g.fillStyle='#234a3a';g.beginPath();g.moveTo(-w/2,0);g.lineTo(-w/2,-h*.5);g.quadraticCurveTo(-w/2,-h*.68,-w*.19,-h*.76);g.lineTo(-w*.19,-h);g.lineTo(w*.19,-h);g.lineTo(w*.19,-h*.76);g.quadraticCurveTo(w/2,-h*.68,w/2,-h*.5);g.lineTo(w/2,0);g.fill();
  g.fillStyle='#3f7558';g.fillRect(-w*.38,-h*.52,w*.12,h*.44);g.fillStyle='#e8b75a';g.fillRect(-w*.22,-h,w*.44,h*.22);g.fillStyle='#f1ece6';g.fillRect(-w/2,-h*.42,w,h*.27);spiral(0,-h*.285,h*.09,'#a8442a',Math.max(1,h*.02));
  if(!open)bung(0,-h*1.02,h*.26);g.restore()}
const xs=(k,n)=>W/2+(k-(n-1)/2)*Math.min(W/n*.94,150);
function sign(x,m,big){const y=Y(m);if(y<-60||y>H+40)return;g.fillStyle='#5b4334';g.fillRect(x-2.5,y-40,5,42);g.fillStyle='#f1ece6';g.beginPath();g.roundRect?g.roundRect(x-22,y-58,44,25,4):g.rect(x-22,y-58,44,25);g.fill();g.fillStyle=big?'#a8442a':'#2a1f33';g.font='500 19px Grenze,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(m,x,y-45)}
function draw(T,S,t,myId,peers,mineC){
  const n=S.seats.length,F=foot(),fly=S.ph==='fly',P=fly?S.cork.map((c,k)=>path(c,k,t)):[],end=fly?over(S.cork):0,best=fly?S.cork.reduce((a,c,k)=>c.d>S.cork[a].d?k:a,0):0,h=Math.min(H*.2,W/n*1.2,190);
  const lead=fly?(t>end-.2?S.cork[best].d:Math.max(...P.map(p=>p.m))):0,goal=Math.max(0,lead*px()-(F-H*.44));cam+=(goal-cam)*(still?1:.09);
  // far edge of the field, with the sun waiting there
  const hz=Y(END)/H;let gr;if(hz>-.12)forest(T,{hy:hz,lean:.1,eyes:99,moon:fly?1:0,mx:0,my:hz-.2,mr:52,out:.35});
  const top=Math.max(0,Y(END-5));gr=g.createLinearGradient(0,Y(100),0,F);gr.addColorStop(0,'#e7c3b4');gr.addColorStop(.5,'#d9d4e2');gr.addColorStop(1,'#bcc3d6');g.fillStyle=gr;
  g.beginPath();g.moveTo(0,H);g.lineTo(0,top+(top?18:0));if(top)g.quadraticCurveTo(W/2,top-16,W,top+12);else g.lineTo(W,0);g.lineTo(W,H);g.fill();
  // drifts, then the ten metre lines
  for(let m=-16;m<END-8;m+=7){const y=Y(m+(m*13%5));if(y<-40||y>H+40)continue;const x=W*((m*37%100+100)%100)/100;g.fillStyle='#ffffff';g.globalAlpha=.38;g.beginPath();g.ellipse(x,y,70+(m*7%40+40)%40,7,0,0,7);g.fill();g.globalAlpha=1}
  for(let m=10;m<=100;m+=10){const y=Y(m);if(y<-30||y>H+30)continue;g.strokeStyle=m%50?'#a3abc6':'#a8442a';g.lineWidth=m%50?2:4;g.setLineDash([10,9]);g.beginPath();g.moveTo(26,y);g.lineTo(W-26,y);g.stroke();g.setLineDash([])}
  // trees down both sides, far ones first
  for(let i=15;i>=-1;i--)for(const q of[-1,1]){const y=Y(i*7.4+(q>0?3:0)),th=H*(.24+(i*5%3+3)%3*.035);if(y<-10||y-th>H)continue;tree(TREE.near[(i*3+q+9)%3],W/2+q*(Math.min(W*.5,300)-4+(i*7%4+4)%4*5),y,th,Math.sin(T*.6+i)*.012)}
  for(let m=10;m<=100;m+=10)sign(m/10%2?Math.max(42,W/2-250):Math.min(W-42,W/2+250),m,m%50===0);
  g.textAlign='center';g.textBaseline='top';
  // players
  S.seats.forEach((p,k)=>{const x=xs(k,n),y=Y(0);if(y-h>H)return;const c=fly&&S.cork[k],done=fly?t>T0(k):p.id===myId?mineC>=0:(peers[p.id]?.i.c>=0&&peers[p.id].i.r===S.r),shaking=S.ph==='fizz'&&t>GO&&!done?(p.id===myId?(holding?.3+press()*1.2:0):.6):0,wet=c&&c.b&&done;
    const jump=fly&&k===best&&t>end?Math.abs(Math.sin(t*7))*h*.1:0;shadow(x,y,h*.24);figure(x+(shaking?Math.sin(T*55+k)*shaking*1.6:0),y-jump,h,Math.sin(T*1.6+k*2)*.02,p.bot?.72:1,p.w);
    bottle(x,y-h*.05-jump,h*.37,fly&&!done?0:Math.sin(T*2+k)*.03,fly&&done,shaking,T);
    if(fly&&done){const a=t-T0(k);if(a<1.5&&c.d>2.5)for(let i=0;i<16;i++){const u=(a*1.5+i/16)%1;if(a>1&&u<a-1)continue;g.globalAlpha=(1-u)*.9;g.fillStyle=i%3?'#fff8e6':'#ffe3a1';g.beginPath();g.arc(x+Math.sin(i*2.4)*u*h*(wet?.55:.2),y-h*.54-u*h*(wet?.5:.65)+u*u*h*.5,2+u*5,0,7);g.fill()}g.globalAlpha=1;
      if(wet){g.fillStyle='#fff8e6';for(let i=0;i<7;i++){g.beginPath();g.arc(x+(i-3)*h*.075,y-h*.86+Math.abs(i-3)*h*.035+Math.sin(i*9)*3,h*.075,0,7);g.fill()}}}
    g.font=`500 ${n>3?20:23}px Grenze,Georgia,serif`;g.fillStyle='#17141f';g.fillText(p.n,x,y+5);if(p.id===myId){g.font='500 16px Grenze,serif';g.fillStyle='#4d3a58';g.fillText('you',x,y+(n>3?25:28))}else if(p.bot){g.font='500 15px Grenze,serif';g.fillStyle='#4d4a66';g.fillText('spirit',x,y+28)}});
  // flags where the corks came down
  if(fly)S.cork.forEach((c,k)=>{if(P[k].u<1||c.d<2.5)return;const x=xs(k,n)+14,y=Y(c.d),up=ease(cl((t-T0(k)-DUR(c.d))/.3)),win=k===best&&t>end,s=win?1.25:1;g.save();g.translate(x,y);g.scale(s,s*up);g.fillStyle='#5b4334';g.fillRect(-1.5,-50,3.5,52);g.fillStyle=win?'#d8542f':'#4b3a5c';const fl=x+66*s>W-6;g.save();if(fl)g.scale(-1,1);g.beginPath();g.moveTo(1,-50);g.lineTo(66,-46+Math.sin(T*5+k)*2);g.lineTo(58,-34);g.lineTo(66,-22+Math.sin(T*5+k)*2);g.lineTo(1,-20);g.fill();g.restore();g.fillStyle='#fff6ec';g.font='500 14px Grenze,serif';g.textAlign='left';const tx=fl?-52:7;g.fillText(S.seats[k].n,tx,-48);g.fillText(c.d.toFixed(1)+'m',tx,-35);g.textAlign='center';g.restore()});
  // corks in the air
  if(fly)S.cork.forEach((c,k)=>{const p=P[k];if(p.u<=0)return;const x=xs(k,n)+Math.sin(p.u*3+k)*8*p.u,y=Y(p.m)-(1-p.u)*h*.5,s=15+p.z*.13;g.globalAlpha=.4;g.fillStyle='#6d7596';g.beginPath();g.ellipse(x,Y(p.m),s*.5,s*.18,0,0,7);g.fill();
    if(p.u<.76&&!still)for(let i=1;i<9;i++){const q=path(c,k,t-i*.035);if(q.u<=0)break;g.globalAlpha=.5-i*.055;g.fillStyle='#fff8e6';g.beginPath();g.arc(x,Y(q.m)-(1-q.u)*h*.5-q.z,s*.3*(1-i*.08),0,7);g.fill()}g.globalAlpha=1;
    g.save();g.translate(x,y-p.z);g.rotate(p.u<1?t*13+k:1.3);bung(0,0,s*1.25);g.restore()});
  // dogs: larking about beforehand, then off after the corks
  spots=[];const D=[];for(let i=0;i<4;i++){const s=H*(i===1?.05:.058);let x,y,dir,run=1,o={air:air(i)};
    if(!fly){const a=T*(.42+i*.05)+i*1.9,b=T*.31+i*2.7;x=W/2+Math.sin(a)*Math.min(W*.4,230);y=F-H*(.29+.2*Math.sin(b)*(i%2?1:-1)*.6+(i*.035));dir=Math.cos(a)<0?-1:1;run=Math.abs(Math.cos(a))>.28;o.sit=!run;if(S.ph==='fizz'&&t>DRUMS[0]){o.up=1;}}
    else{const k=t>end+.2?best:i%n,c=S.cork[k],lag=.35+i*.13,q=path(c,k,t-lag),side=(i%2?1:-1)*(26+i*9);
      if(t>end+.2&&k!==i%n){const q0=S.cork[i%n],u=ease((t-end-.2)/1.1);x=mix(xs(i%n,n)+side,xs(k,n)+side,u);y=mix(Y(q0.d),Y(c.d)+6+i*9,u);run=u<1;dir=u<1?(xs(k,n)>=xs(i%n,n)?1:-1):-Math.sign(side)}
      else{x=xs(k,n)+side;y=Y(q.m)+(i%n===k?6:0)+i*9;run=q.u<1;dir=-Math.sign(side);if(run)y+=Math.sin(t*9+i)*3}
      if(!run){o.air+=Math.abs(Math.sin(t*6+i*1.3))*s*.32;o.up=1}else o.up=1}
    spots[i]=[x,y,s];D.push([y,()=>dog(x,y,s,dir,run,i,T,o)])}
  D.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
  // sounds of the flight, each once
  if(fly){const once=(k,f)=>{if(!said[k]){said[k]=1;f()}};S.cork.forEach((c,k)=>{const mine=S.seats[k].id===myId,z=T0(k);
      if(t>z)once('p'+k,()=>{if(t<z+1){Snd.cue(c.b?'burst':'pop');if(mine)navigator.vibrate?.(c.b?[160,40,60]:[90]);if(c.d>14&&!c.b)Snd.cue('whizz')}});
      if(t>z+DUR(c.d)*.76)once('l'+k,()=>{if(t<z+DUR(c.d)+1)Snd.cue('flop')})});
    if(t>1.1)once('y1',()=>t<4&&Snd.cue('yip'));if(t>2)once('y2',()=>t<5&&Snd.cue('yip2'));
    if(t>end+.15)once('w',()=>{if(t<end+2){Snd.cue('cheer');if(S.seats[best].id===myId)navigator.vibrate?.([90,50,90,50,200]);boom=Array.from({length:60},()=>{const a=Math.random()*6.283,v=60+Math.random()*230;return[Math.cos(a)*v,Math.sin(a)*v-120,['#fff1c4','#f0a44e','#d8542f','#8fd3c4'][Math.random()*4|0],.8+Math.random()]})}});
    const a=t-end-.15;if(a>0&&a<1.8)for(const[vx,vy,c,l]of boom){if(a>l)continue;g.globalAlpha=1-a/l;g.fillStyle=c;g.save();g.translate(xs(best,n)+vx*a,Y(S.cork[best].d)-30+vy*a+150*a*a);g.rotate(a*8+vx);g.fillRect(-4,-2,8,4);g.restore()}g.globalAlpha=1}
  flakes(T,1.2)}
return{draw,stroll,pet,grip,letgo,squeeze,fresh,reset,metres,over,GO,LIMIT,get holding(){return holding},drums:t=>DRUMS.filter(x=>t>=x).length+(t>=GO?1:0)}
})();
