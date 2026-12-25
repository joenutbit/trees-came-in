/* ---------- Level two: the corks ----------
   Everyone stands in a row with a bottle. Hold to build the fizz, let go to pop.
   The later you let go the further it flies, but leave it too long and it bursts in your hands. */
const Cork=(()=>{
const DRUMS=[.8,1.7,2.6],GO=3.5,LIMIT=11,END=112;
const now=()=>performance.now()/1000,$=i=>document.getElementById(i);
let need=3,holding=false,buzz=0,cam=0,drum=0,said={},hop=[],boom=[],spots=[];
const px=()=>Math.max(11,H*.0175),foot=()=>H-Math.max(262,H*.305),Y=m=>foot()-m*px()+cam;

/* --- the bottle ---
   Letting go too early just lets the fizz settle, so you can press again. Past the top there is a short, secret
   grace: hold your nerve and it flies further still, hold too long and you get it in the face (the cork still flies). */
let u=0,extra=0,grace=1,tick0=0,hiss=false;
function fresh(){need=3.5+Math.random()*1.1;grace=.75+Math.random()*.9;holding=false;u=extra=0;drum=0;hiss=false;tick0=now()}
const press=()=>Math.min(1,u)**1.35;
function grip(){holding=true}
function slip(){holding=false;if(hiss){hiss=false;Snd.fizz(0)}} // the phone let go, not the player: nothing is lost
function reset(){cam=0;said={};boom=[]}
// called every frame of the fizz; returns a pressure when the cork goes, otherwise null
function squeeze(t,mine){
  const n=[...DRUMS,GO].filter(x=>t>=x).length;if(n>drum){drum=n;Snd.cue(n===4?'beat3':'beat');navigator.vibrate?.(n===4?70:25)}
  const dt=Math.min(.05,now()-tick0);tick0=now();if(!mine)return null;
  if(t>=GO){if(holding){if(!hiss){hiss=true;Snd.fizz(need*(1-Math.min(1,u))+grace)}u+=dt/need;if(u>=1){extra+=dt;if(extra>=grace){slip();Snd.cue('burst');navigator.vibrate?.([200,40,80]);return 2}}}else if(press()<.3)u=Math.max(0,u-dt*.12)}
  const p=press(),bar=$('fizz');if(bar){bar.style.setProperty('--p',p);bar.classList.toggle('hot',p>.8);bar.classList.toggle('over',u>=1);const b=bar.nextElementSibling,x=t<GO?'Hold':u>=1?'Let go!':holding?'Keep holding':p>.02&&p<.3?'Hold again':'Hold';if(b&&b.textContent!==x)b.textContent=x}
  if(holding&&t>=GO&&now()>buzz){navigator.vibrate?.(u>=1?45:8+p*32|0);buzz=now()+(u>=1?.07:.17-p*.1)}
  if(t>GO+LIMIT&&!holding)return p;
  return null}
function letgo(){if(!holding)return null;const p=press(),o=extra;slip();if(p<.3)return null;Snd.cue('thumb');return o?1.001+Math.min(.98,o/grace*.98):p}
// field positions run from 0 to 100, and each one is ten metres
const metres=(p,luck)=>p>=2?30+luck*25:p>1?90+(p-1)*8+luck*2:p<=0?1+luck:8+80*p**1.7+luck*3;

/* --- the flight: every phone works out the same path from the distance alone --- */
const T0=k=>.3+k*.24,DUR=d=>1.3+d/95*3.1,over=ds=>Math.max(...ds.map((c,k)=>T0(k)+DUR(c.d)));
function path(c,k,t){const u=cl((t-T0(k))/DUR(c.d)),a=cl(u/.76),b=cl((u-.76)/.15),e=cl((u-.91)/.09);const far=c.d*(u<.76?.86*a**.85:u<.91?.86+.1*b:.96+.04*e);
  return{u,m:Math.max(0,far),z:u<.76?Math.sin(Math.PI*a)*(26+c.d*1.75):u<.91?Math.sin(Math.PI*b)*(6+c.d*.22):Math.sin(Math.PI*e)*(2+c.d*.06)}}

/* --- the little folk: 0 satyr, 1 pixie, 2 elf, 3 a stump that should not be walking --- */
function imp(x,y,s,dir,run,kind,T,o={}){const j=o.air||0,r=T*(kind===2?13:16)+kind*2,sn=Math.sin,TT=T*1.25+kind*1.7,hold=TT|0,jerk=(sn(hold*77.7)*.5+.0)*Math.min(1,(TT-hold)*9)+sn((hold-1)*77.7)*.5*(1-Math.min(1,(TT-hold)*9)),tilt=(run?sn(r)*.08:jerk*.75)-(o.up?.28:0),lid=(T*.7+kind*.9)%4<.12?.1:1; // they hold still, then snap their heads round
  g.fillStyle='#8b92ae';g.globalAlpha=.7-Math.min(.45,j/s*.3);g.beginPath();g.ellipse(x,y,s*(kind===1?.26:.42),s*.1,0,0,7);g.fill();g.globalAlpha=1;
  g.save();g.translate(x,y-j-(run&&kind!==1?Math.abs(sn(r))*s*.09:0));g.scale(dir*s/100,s/100);g.lineCap='round';g.lineJoin='round';
  const line=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},blob=(c,a,b,rx,ry,q=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(a,b,rx,ry,q,0,7);g.fill()},shape=(c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))};
  const glow=(a,b,q,c='#ffc94a')=>{g.globalAlpha=.28;blob(c,a,b,q*2.1,q*2.1);g.globalAlpha=1;blob(c,a,b,q,q*lid);blob('#1a0d14',a+q*.2,b,q*.22,q*.8*lid)};
  if(kind===0){ // satyr
    const goat=(hx,ph,c,h)=>{const a=run?sn(r+ph):0,l=run?Math.max(0,Math.cos(r+ph))*9:0;line(c,15,hx,-48,hx+10+a*10,-32);line(c,9,hx+10+a*10,-32,hx-5+a*17,-17-l,hx+2+a*21,-5-l);line(h,9,hx+1+a*21,-3-l,hx+6+a*21,-2-l)};
    goat(-7,Math.PI,'#3c2620','#140b0e');line('#4a3028',6,-13,-52,-24,-58+sn(T*9)*4,-22,-66);
    shape('#a98372','M-14 -46L-17 -88Q0 -98 17 -88L13 -46Z');shape('#7f5c52','M3 -46L4 -93Q12 -93 17 -88L13 -46Z');line('#7f5c52',2,-8,-78,8,-76);line('#7f5c52',2,-7,-70,7,-68);line('#7f5c52',2,-6,-62,6,-60);
    shape('#4a3028','M-17 -56Q0 -46 16 -56L15 -40Q0 -32 -16 -40Z');goat(6,0,'#5a3b30','#140b0e');
    g.save();g.translate(3,-100);g.rotate(tilt);
    for(const q of[-1,1]){line(q<0?'#5b4a3c':'#8a7459',8,q*8,-12,q*17,-27,q*31,-29);line(q<0?'#5b4a3c':'#8a7459',5.5,q*31,-29,q*38,-18,q*31,-9);line('#8d6a5c',7,q*14,-2,q*28,5)}
    blob('#b18b79',0,-3,16,17);shape('#b18b79','M-12 2Q0 28 14 2Z');shape('#86655a','M3 -19Q17 -16 16 -2Q12 12 3 14Z');shape('#33201c','M-6 11Q3 40 12 11Q3 18 -6 11Z');shape('#33201c','M-15 -10Q0 -26 16 -10Q0 -15 -15 -10Z');glow(-6,-4,4.4);glow(8,-4,4.4);line('#1f1014',2.4,-7,9,2,12,12,7);g.restore();
    if(run){line('#a98372',7,-14,-84,-27+sn(r)*8,-68,-17+sn(r)*15,-55);line('#a98372',7,15,-84,28-sn(r)*8,-68,35-sn(r)*15,-58)}else{line('#a98372',7,15,-84,29,-76,17,-88);line('#a98372',7,-14,-84,-7,-72,9,-86);for(let i=0;i<5;i++)line(i%2?'#caa056':'#a87c38',5,7+i*5,-89,7+i*5,-74+i*2.4)}}
  else if(kind===1){ // pixie, on moth wings
    g.translate(0,-46+sn(T*4)*7);const f=Math.abs(sn(T*21))*.75+.25;
    for(const q of[-1,1]){g.save();g.scale(q*f,1);shape(q<0?'#8a7a6a':'#b7a58c','M3 -10Q30 -54 56 -40Q60 -10 34 0Q48 14 34 30Q14 28 3 4Z');blob('#3b2f46',37,-22,9,10);blob('#d8542f',37,-22,5,6);blob('#12090d',37,-22,2,4);blob('#5b4a56',28,14,5,6);g.restore()}
    line('#8fb8a8',3.6,-3,16,-7+sn(T*7)*4,32,-4,44);line('#a9d6c8',3.6,3,16,8+sn(T*7+1)*4,31,5,44);shape('#a9d6c8','M-7 -8L7 -8L4 20L-4 20Z');line('#a9d6c8',3.2,-6,-5,-17,8,-12,18+sn(T*6)*4);line('#a9d6c8',3.2,6,-5,18,5,25,-3+sn(T*6)*5);
    g.save();g.translate(0,-20);g.rotate(tilt*1.4);shape('#a9d6c8','M-14 -4L-33 -14L-13 7ZM14 -4L33 -14L13 7Z');blob('#bfe6d8',0,-3,17,16);shape('#bfe6d8','M-11 4Q0 21 11 4Z');for(let i=-2;i<3;i++)line('#3e5d50',3,i*5,-16,i*8,-29+Math.abs(i)*3);
    for(const q of[-1,1]){blob('#0f080c',q*7.5,-3,6.6,7.8*lid,q*.35);blob('#fff',q*7.5-2,-6,1.7,1.7*lid)}line('#12090d',1.6,-8,8,0,11,8,8);for(let i=-3;i<4;i++)line('#fff',1.4,i*2.2,8.6+1.6-Math.abs(i)*.5,i*2.2,12.4-Math.abs(i)*.6);g.restore();
    for(let i=0;i<5;i++){const u=(T*.8+i/5)%1;g.globalAlpha=1-u;blob('#ffe3a1',-dir*0-14-u*34+sn(i*9+T)*8,24+u*22,2.4*(1-u)+.6,2.4*(1-u)+.6)}g.globalAlpha=1}
  else if(kind===2){ // elf, too long in the arm
    const lean=run?.55:0,a=run?sn(r):0;line('#23161d',7,-6,-40,-9-a*16,-20,-14-a*24,-3);line('#23161d',7,-14-a*24,-3,-4-a*24,-2);line('#33202a',7,4,-40,8+a*16,-20,3+a*24,-3);line('#33202a',7,3+a*24,-3,14+a*24,-2);
    g.save();g.translate(0,-40);g.rotate(lean);shape('#6b2a26','M-12 6L-10 -46Q0 -54 11 -46L13 6L6 0L1 8L-5 0Z');shape('#471a1b','M2 -50Q8 -50 11 -46L13 6L6 0L1 8Z');line('#c99a3e',3,-11,-14,12,-14);
    const arm=(q,w)=>{const m=run?sn(r+(q>0?0:3.14))*20:0,hx=q*17+m,hy=run?24:32;line(q<0?'#4f1e1d':'#7d3430',7,q*10,-42,q*21+m*.5,-14);line('#cdd5df',5,q*21+m*.5,-14,hx,hy);for(let i=-1;i<2;i++)line('#cdd5df',2.2,hx,hy,hx+i*4+2,hy+13)};arm(-1);arm(1);
    g.save();g.translate(3,-60);g.rotate(tilt-lean*.8);shape('#6b2a26','M-19 6Q-24 -26 2 -30Q-20 -44 -52 -30Q-36 -52 -4 -48Q26 -42 20 6Z');shape('#d9e0e8','M-14 -4L-37 -13L-13 6ZM15 -4L37 -13L14 6Z');shape('#d9e0e8','M-15 -8Q0 -22 16 -8Q17 10 1 19Q-14 10 -15 -8Z');shape('#a7b1c2','M4 -15Q15 -13 16 -8Q17 10 1 19Q8 4 4 -15Z');
    for(const q of[-6,8]){blob('#1a0d14',q,-3,5.6,6.4);blob('#f4fbff',q+1,-3,2,2.4*lid)}shape('#1a0d14','M-10 6Q1 11 13 5Q9 17 1 17Q-7 16 -10 6Z');for(let i=0;i<6;i++)shape('#fff6ec',`M${-7+i*3.2} ${8+Math.min(i,5-i)*.5}l1.4 4l1.4 -4Z`);g.restore();g.restore()}
  else{ // the stump
    for(let i=0;i<6;i++){const q=i-2.5,a=sn(T*(run?15:2.2)+i*1.9)*(run?10:3);line(i%2?'#2a1a1e':'#3d2830',7-Math.abs(q)*.6,q*7,-24,q*13+a*.5,-15,q*15+a,-2)}
    shape('#4a3238','M-25 -18Q-21 -44 -23 -72L-13 -66L-6 -78L3 -68L13 -80L23 -70Q20 -42 26 -18Q0 -8 -25 -18Z');shape('#2f1f27','M4 -69L13 -80L23 -70Q20 -42 26 -18Q14 -13 6 -13Q14 -42 4 -69Z');line('#2f1f27',2,-16,-60,-15,-26);line('#6e4a50',2,-20,-62,-19,-40);
    line('#3d2830',6,-22,-48,-39,-60+jerk*14,-49,-54+jerk*20);line('#3d2830',3,-39,-60+jerk*14,-45,-72+jerk*14);line('#2f1f27',6,22,-48,40,-58-jerk*14,51,-68-jerk*18);line('#2f1f27',3,40,-58-jerk*14,50,-54-jerk*12);
    eye(1,-49,15,lid<1?.05:.95,o.up?0:jerk*1.6,o.up?-1:0,'#d8a02f');shape('#12090d','M-13 -30Q1 -23 15 -31Q9 -17 1 -18Q-8 -18 -13 -30Z');for(let i=0;i<4;i++)shape('#d9c9b0',`M${-8+i*5} -27l2 5l2 -5Z`);
    for(const[a,b,k]of[[-13,-68,1],[-3,-76,.7],[15,-74,1.2]]){line('#e8dccb',3.4*k,a,b+3,a,b-8*k);g.fillStyle='#c23a30';g.beginPath();g.ellipse(a,b-8*k,9*k,7*k,0,Math.PI,0);g.fill();blob('#fff',a-3*k,b-11*k,1.4*k,1.4*k);blob('#fff',a+3*k,b-10*k,1.1*k,1.1*k)}}
  g.restore()}
window.Imp=imp;
function bung(x,y,s){g.fillStyle='#c99763';g.beginPath();g.roundRect?g.roundRect(-s*.3+x,-s*.5+y,s*.6,s*.62,s*.08):g.rect(-s*.3+x,-s*.5+y,s*.6,s*.62);g.fill();g.fillStyle='#e9c08a';g.beginPath();g.ellipse(x,y-s*.5,s*.42,s*.24,0,0,7);g.fill();g.fillStyle='#8f6238';g.fillRect(x+s*.1,y-s*.3,s*.2,s*.42)}
const air=i=>{const a=now()-(hop[i]||-9);return a<.5?Math.sin(a/.5*Math.PI)*34:0};
function pet(x,y){let hit=-1;spots.forEach(([a,b,s],i)=>{if(Math.hypot(x-a,y-b+s*.4)<Math.max(34,s*.8))hit=i});if(hit>=0){hop[hit]=now();Snd.cue('yip');navigator.vibrate?.(12)}return hit>=0}
// two of them wander about the clearing in level one as well
function stroll(T,G){spots=[];for(const i of[0,1,2]){const a=(T+1.5*Math.sin(T*.63+i))*(.17+i*.02)+i*2.4,x=W/2+Math.sin(a)*Math.min(W*.46,260),dx=Math.cos(a),y=mix(G.hy,G.p[0]?Math.max(...G.p.filter(Boolean).map(p=>p[1])):H*.7,.3+.12*Math.sin(a*2.3)+i*.12),s=H*(i===1?.05:.072);const still=Math.abs(dx)<.3;spots[i]=[x,y,s];imp(x,y,s,dx<0?-1:1,!still,i,T,{air:air(i),sit:still})}spots=spots.map(s=>s||[-999,-999,1])}

/* --- the field --- */
function bottle(x,y,h,a,open,shake,T){g.save();g.translate(x+(shake?Math.sin(T*70)*shake*3:0),y+(shake?Math.cos(T*61)*shake*3:0));g.rotate(a);const w=h*.3;
  g.fillStyle='#234a3a';g.beginPath();g.moveTo(-w/2,0);g.lineTo(-w/2,-h*.5);g.quadraticCurveTo(-w/2,-h*.68,-w*.19,-h*.76);g.lineTo(-w*.19,-h);g.lineTo(w*.19,-h);g.lineTo(w*.19,-h*.76);g.quadraticCurveTo(w/2,-h*.68,w/2,-h*.5);g.lineTo(w/2,0);g.fill();
  g.fillStyle='#3f7558';g.fillRect(-w*.38,-h*.52,w*.12,h*.44);g.fillStyle='#e8b75a';g.fillRect(-w*.22,-h,w*.44,h*.22);g.fillStyle='#f1ece6';g.fillRect(-w/2,-h*.42,w,h*.27);spiral(0,-h*.285,h*.09,'#a8442a',Math.max(1,h*.02));
  if(!open)bung(0,-h*1.02,h*.26);g.restore()}
const xs=(k,n)=>W/2+(k-(n-1)/2)*Math.min(W/n*.94,150);
function sign(x,m,big){const y=Y(m);if(y<-60||y>H+40)return;g.fillStyle='#5b4334';g.fillRect(x-2.5,y-40,5,42);g.fillStyle='#f1ece6';g.beginPath();g.roundRect?g.roundRect(x-22,y-58,44,25,4):g.rect(x-22,y-58,44,25);g.fill();g.fillStyle=big?'#a8442a':'#2a1f33';g.font='500 19px Grenze,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(m*10,x,y-45)}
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
  for(let i=0;i<9;i++){const q=i%2?1:-1,y=Y(i*11+6)-H*.07,b=(T*.6+i*1.7)%5;if(b<.3||b>3.6||y<20||y>H)continue;for(const k of[-1,1])eye(W/2+q*(Math.min(W*.5,300)-15)+k*7,y,5.5,Math.min(1,(b-.3)*5,(3.6-b)*5),-q*.8,.3,'#d92b3c')} // watchers in the trees
  // players
  S.seats.forEach((p,k)=>{const x=xs(k,n),y=Y(0);if(y-h>H)return;const c=fly&&S.cork[k],done=fly?t>T0(k):p.id===myId?mineC>=0:(peers[p.id]?.i.c>=0&&peers[p.id].i.r===S.r),shaking=S.ph==='fizz'&&t>GO&&!done?(p.id===myId?(holding?.3+press()*1.2+(u>=1?1:0):0):.6):0,wet=c&&c.b&&done;
    const jump=fly&&k===best&&t>end?Math.abs(Math.sin(t*7))*h*.1:0;shadow(x,y,h*.24);figure(x+(shaking?Math.sin(T*55+k)*shaking*1.6:0),y-jump,h,Math.sin(T*1.6+k*2)*.02,p.bot?.72:1,p.w);
    bottle(x,y-h*.05-jump,h*.37,fly&&!done?0:Math.sin(T*2+k)*.03,fly&&done,shaking,T);
    if(fly&&done){const a=t-T0(k);if(a<1.5&&c.d>2.5)for(let i=0;i<16;i++){const u=(a*1.5+i/16)%1;if(a>1&&u<a-1)continue;g.globalAlpha=(1-u)*.9;g.fillStyle=i%3?'#fff8e6':'#ffe3a1';g.beginPath();g.arc(x+Math.sin(i*2.4)*u*h*(wet?.55:.2),y-h*.54-u*h*(wet?.5:.65)+u*u*h*.5,2+u*5,0,7);g.fill()}g.globalAlpha=1;
      if(wet){g.fillStyle='#fff8e6';for(let i=0;i<7;i++){g.beginPath();g.arc(x+(i-3)*h*.075,y-h*.86+Math.abs(i-3)*h*.035+Math.sin(i*9)*3,h*.075,0,7);g.fill()}}}
    g.font=`500 ${n>3?20:23}px Grenze,Georgia,serif`;g.fillStyle='#17141f';g.fillText(p.n,x,y+5);if(p.id===myId){g.font='500 16px Grenze,serif';g.fillStyle='#4d3a58';g.fillText('you',x,y+(n>3?25:28))}else if(p.bot){g.font='500 15px Grenze,serif';g.fillStyle='#4d4a66';g.fillText('spirit',x,y+28)}});
  // flags where the corks came down
  if(fly)S.cork.forEach((c,k)=>{if(P[k].u<1||c.d<2.5)return;const x=xs(k,n)+14,y=Y(c.d),up=ease(cl((t-T0(k)-DUR(c.d))/.3)),win=k===best&&t>end,s=win?1.25:1;g.save();g.translate(x,y);g.scale(s,s*up);g.fillStyle='#5b4334';g.fillRect(-1.5,-50,3.5,52);g.fillStyle=win?'#d8542f':'#4b3a5c';const fl=x+66*s>W-6;g.save();if(fl)g.scale(-1,1);g.beginPath();g.moveTo(1,-50);g.lineTo(66,-46+Math.sin(T*5+k)*2);g.lineTo(58,-34);g.lineTo(66,-22+Math.sin(T*5+k)*2);g.lineTo(1,-20);g.fill();g.restore();g.fillStyle='#fff6ec';g.font='500 14px Grenze,serif';g.textAlign='left';const tx=fl?-52:7;g.fillText(S.seats[k].n,tx,-48);g.fillText(Math.round(c.d*10)+'m',tx,-35);g.textAlign='center';g.restore()});
  // corks in the air
  if(fly)S.cork.forEach((c,k)=>{const p=P[k];if(p.u<=0)return;const x=xs(k,n)+Math.sin(p.u*3+k)*8*p.u,y=Y(p.m)-(1-p.u)*h*.5,s=15+p.z*.13;g.globalAlpha=.4;g.fillStyle='#6d7596';g.beginPath();g.ellipse(x,Y(p.m),s*.5,s*.18,0,0,7);g.fill();
    if(p.u<.76&&!still)for(let i=1;i<9;i++){const q=path(c,k,t-i*.035);if(q.u<=0)break;g.globalAlpha=.5-i*.055;g.fillStyle='#fff8e6';g.beginPath();g.arc(x,Y(q.m)-(1-q.u)*h*.5-q.z,s*.3*(1-i*.08),0,7);g.fill()}g.globalAlpha=1;
    g.save();g.translate(x,y-p.z);g.rotate(p.u<1?t*13+k:1.3);bung(0,0,s*1.25);g.restore()});
  // the little folk: larking about beforehand, then off after the corks
  spots=[];const D=[];for(let i=0;i<4;i++){const s=H*(i===1?.058:i===3?.07:.078);let x,y,dir,run=1,o={air:air(i)};
    if(!fly){const TW=T+.95*Math.sin(T*.9+i*2),a=TW*(.36+i*.05)+i*1.9,b=T*.31+i*2.7;x=W/2+Math.sin(a)*Math.min(W*.4,230);y=F-H*(.29+.2*Math.sin(b)*(i%2?1:-1)*.6+(i*.035));dir=Math.cos(a)<0?-1:1;run=Math.abs(Math.cos(a))>.28;o.sit=!run;if(S.ph==='fizz'&&t>DRUMS[0]){o.up=1;}}
    else{const k=t>end+.2?best:i%n,c=S.cork[k],lag=.35+i*.13,q=path(c,k,t-lag),side=(i%2?1:-1)*(26+i*9);
      if(t>end+.2&&k!==i%n){const q0=S.cork[i%n],u=ease((t-end-.2)/1.1);x=mix(xs(i%n,n)+side,xs(k,n)+side,u);y=mix(Y(q0.d),Y(c.d)+6+i*9,u);run=u<1;dir=u<1?(xs(k,n)>=xs(i%n,n)?1:-1):-Math.sign(side)}
      else{x=xs(k,n)+side;y=Y(q.m)+(i%n===k?6:0)+i*9;run=q.u<1;dir=-Math.sign(side);if(run)y+=Math.sin(t*9+i)*3}
      if(!run){o.air+=Math.abs(Math.sin(t*6+i*1.3))*s*.32;o.up=1}else o.up=1}
    spots[i]=[x,y,s];D.push([y,()=>imp(x,y,s,dir,run,i,T,o)])}
  D.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
  // a bottle in the face: foam all over your own screen, sliding down
  if(fly){const mk=S.seats.findIndex(p=>p.id===myId),a=mk<0||!S.cork[mk].b?-1:t-T0(mk);if(a>0&&a<4.2){const f=a<.12?a/.12:1;for(let i=0;i<34;i++){const x=W*((i*61%100)/100),y0=H*((i*37%100)/100),r=(26+i*17%46)*f*cl((4.2-a)*1.4),y=y0+Math.max(0,a-.5)**2*(24+i*29%60);g.fillStyle=i%4?'#fffaf0':'#ffe9b8';g.globalAlpha=.94;g.beginPath();g.ellipse(x,y,r,r*(1+Math.max(0,a-.5)*.3),0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-r*.3,y-r*.35,r*.22,0,7);g.fill()}g.globalAlpha=1}}
  // sounds of the flight, each once
  if(fly){const once=(k,f)=>{if(!said[k]){said[k]=1;f()}};S.cork.forEach((c,k)=>{const mine=S.seats[k].id===myId,z=T0(k);
      if(t>z)once('p'+k,()=>{if(t<z+1){Snd.cue(c.b?'burst':'pop');if(mine)navigator.vibrate?.(c.b?[160,40,60]:[90]);if(c.d>14&&!c.b)Snd.cue('whizz')}});
      if(t>z+DUR(c.d)*.76)once('l'+k,()=>{if(t<z+DUR(c.d)+1)Snd.cue('flop')})});
    if(t>1.1)once('y1',()=>t<4&&Snd.cue('yip'));if(t>2)once('y2',()=>t<5&&Snd.cue('yip2'));
    if(t>end+.15)once('w',()=>{if(t<end+2){Snd.cue('cheer');if(S.seats[best].id===myId)navigator.vibrate?.([90,50,90,50,200]);boom=Array.from({length:60},()=>{const a=Math.random()*6.283,v=60+Math.random()*230;return[Math.cos(a)*v,Math.sin(a)*v-120,['#fff1c4','#f0a44e','#d8542f','#8fd3c4'][Math.random()*4|0],.8+Math.random()]})}});
    const a=t-end-.15;if(a>0&&a<1.8)for(const[vx,vy,c,l]of boom){if(a>l)continue;g.globalAlpha=1-a/l;g.fillStyle=c;g.save();g.translate(xs(best,n)+vx*a,Y(S.cork[best].d)-30+vy*a+150*a*a);g.rotate(a*8+vx);g.fillRect(-4,-2,8,4);g.restore()}g.globalAlpha=1}
  flakes(T,1.2)}
return{draw,stroll,pet,grip,letgo,slip,squeeze,fresh,reset,metres,over,GO,LIMIT,get holding(){return holding},drums:t=>DRUMS.filter(x=>t>=x).length+(t>=GO?1:0)}
})();
