/* ---------- The third door: the revel ----------
   1. A swarm of creatures, each carrying a party popper. Pop as many as you can. Everyone gets the same swarm.
   2. Everybody launches their own popper together, on zero. The closer to zero, the bigger the bonus.
   3. A celebration for all of them, with a picture to keep. */
const Revel=(()=>{
const DRUMS=[.8,1.7,2.6],GO=3.3,LEN=20,ZERO=6.4,FAR=9999,SHOW=10,BEAT=.42;
const COL=['#e8b75a','#d8542f','#8fd3c4','#f3cfe0','#7d6bb0','#fff1c4'],TALL=[1.45,1.05,1.35,1.0,1.05,.68,.72,.7];
const now=()=>performance.now()/1000,hash=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),seeded=n=>{let s=n*7919%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647};
let herd=[],bits=[],k=0,run=0,lastHit=0,drum=0,said={},fired={},miss=[];

/* --- four more animals: 4 horned hare, 5 toad, 6 hedgehog with candles, 7 crow --- */
function beast(x,y,s,dir,go,kind,T){const sn=Math.sin,r=T*15;g.save();g.translate(x,y);g.scale(dir*s/100,s/100);g.lineCap='round';g.lineJoin='round';
  const line=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},blob=(c,a,b,rx,ry,q=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(a,b,rx,ry,q,0,7);g.fill()},shape=(c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))},peep=(a,b,q,c='#ffd76a')=>{blob(c,a,b,q,q);blob('#1a0d14',a+q*.25,b,q*.4,q*.8);blob('#fff',a-q*.2,b-q*.35,q*.22,q*.22)};
  if(kind===4){const a=sn(r)*.5;line('#8d8177',11,-24,-22,-30-a*22,-6,-16-a*24,-3);line('#c9bdb0',9,16,-20,20+a*22,-5,30+a*22,-3);blob('#b3a698',-4,-34,33,21,-.12+a*.12);blob('#e8dfd2',4,-26,24,10);blob('#f7f1e6',-37,-38,9,9);
    line('#b3a698',15,14,-42,26,-62);for(const q of[0,1]){g.save();g.translate(24+q*8,-72);g.rotate(-.35+q*.35+a*.25);blob(q?'#b3a698':'#8d8177',0,-20,6.5,25);blob('#e2a99a',1,-19,2.8,18);g.restore()}
    blob('#b3a698',31,-64,17,14,.15);blob('#e8dfd2',41,-59,8,7);line('#6b4a38',4.5,24,-76,14,-92,4,-94);line('#6b4a38',4,14,-92,14,-104);line('#8a6248',4.5,36,-77,44,-93,55,-94);line('#8a6248',4,44,-93,42,-105);peep(34,-67,5.5);blob('#5b2b33',48,-61,3,2.4)}
  else if(kind===5){const h=Math.max(0,sn(r*.6))*4;blob('#4c6b3c',-22,-12,20,11,-.3);blob('#6f9350',0,-24-h,36,22);blob('#c8d59a',6,-15-h,26,12);line('#4c6b3c',8,20,-12,30,-4,38,-3);line('#4c6b3c',8,-26,-8,-36,-3);blob('#6f9350',-6+16,-44-h,11,11);blob('#6f9350',28,-42-h,11,11);peep(11,-46-h,7,'#ffb84a');peep(29,-44-h,7,'#ffb84a');line('#33451f',2.6,4,-28-h,20,-22-h,37,-28-h);for(const[a,b]of[[-14,-32],[-22,-24],[-6,-38]])blob('#8fb068',a,b-h,3.6,3.6);
    shape('#e8b75a',`M4 ${-54-h}L6 ${-66-h}L12 ${-58-h}L19 ${-70-h}L26 ${-58-h}L33 ${-66-h}L34 ${-53-h}Z`)}
  else if(kind===6){for(const q of[-18,-4,10,22])line('#3a2620',6,q,-10,q+sn(r+q)*5,-2);g.fillStyle='#4a3329';g.beginPath();for(let i=0;i<=16;i++){const a=Math.PI*(1+i/16),q=i%2?44:33;g.lineTo(-4+Math.cos(a)*q,-10+Math.sin(a)*q*.98)}g.fill();shape('#d9b58f','M20 -8Q24 -36 40 -28Q50 -18 58 -14Q48 -4 20 -6Z');blob('#1a0d14',58,-15,4,3.6);peep(39,-21,4.6);
    for(const[a,b,q]of[[-26,-36,0],[-8,-48,2],[10,-42,4]]){line('#fbe9d6',7,a,b,a,b-15);g.fillStyle='#ffd76a';g.beginPath();g.ellipse(a+sn(T*13+q)*1.2,b-25,4.2,8,0,0,7);g.fill();blob('#fff',a,b-23,1.8,3.4)}}
  else{const f=sn(r*.8);shape('#1d1626','M-30 -34L-58 -26L-54 -38L-60 -44L-28 -46Z');blob('#2b2238',-4,-38,30,16,-.08);shape('#3d3050',`M-14 -44Q-30 ${-62-f*34} -44 ${-54-f*46}Q-14 ${-52-f*20} 12 -40Z`);shape('#1d1626',`M-6 -42Q-14 ${-64-f*36} -20 ${-66-f*48}Q8 ${-56-f*18} 16 -38Z`);blob('#2b2238',24,-50,14,13);shape('#e8a33a','M34 -56L56 -47L34 -43Z');for(const[a,b]of[[24,-54],[31,-52],[28,-60]])peep(a,b,3.7,'#fff1c4');line('#e8a33a',3,-6,-24,-8,-14);line('#e8a33a',3,4,-24,4,-14)}
  g.restore()}
// every creature is drawn once per step of its walk, then stamped, so a crowd stays smooth on a phone
let stamps=null;const CELL=[190,215];
function mint(){if(stamps)return;const keep=g;stamps=[];for(let kd=0;kd<8;kd++){stamps[kd]=[];for(let f=0;f<6;f++){const c=document.createElement('canvas');c.width=CELL[0]*1.6;c.height=CELL[1]*1.6;g=c.getContext('2d');g.scale(1.6,1.6);const T=f/6*Math.PI*2/(kd===2?13:kd<4?16:15);(kd<4?Imp:beast)(CELL[0]/2,CELL[1]-18,100,1,true,kd,20*Math.PI+T,{});stamps[kd][f]=c}}g=keep}
function stamp(kd,x,y,s,dir,T,rot=0){const im=stamps[kd][(T*14|0)%6],q=s/100;g.save();g.translate(x,y);if(rot){g.translate(0,-s*.6);g.rotate(rot);g.translate(0,s*.6)}g.scale(dir*q,q);g.drawImage(im,-CELL[0]/2,-CELL[1]+18,CELL[0],CELL[1]);g.restore()}
function popper(x,y,s,a,col,lit){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,s*.55);g.lineTo(-s*.34,-s*.35);g.lineTo(s*.34,-s*.35);g.closePath();g.fillStyle=col;g.fill();g.save();g.clip();g.fillStyle='#1a102055';g.fillRect(0,-s,s,s*2);g.fillStyle='#fff6ec';for(let i=0;i<3;i++){g.save();g.translate(0,-s*.25+i*s*.28);g.rotate(-.3);g.fillRect(-s,0,s*2,s*.09);g.restore()}g.restore();
  g.fillStyle='#2a1a33';g.beginPath();g.ellipse(0,-s*.35,s*.34,s*.1,0,0,7);g.fill();g.strokeStyle='#f1ece6';g.lineWidth=Math.max(1.5,s*.05);g.beginPath();g.moveTo(0,s*.55);g.quadraticCurveTo(s*.14,s*.72,0,s*.86);g.stroke();
  if(lit){g.fillStyle='#fff1c4';g.globalAlpha=.6+.4*Math.sin(lit*14);for(let i=0;i<5;i++){const q=i/5*6.283+lit*2;g.beginPath();g.arc(Math.cos(q)*s*.62,-s*.1+Math.sin(q)*s*.62,s*.06,0,7);g.fill()}g.globalAlpha=1}g.restore()}

/* --- confetti and streamers --- */
function burst(x,y,n,power,up=0){for(let i=0;i<n;i++){const a=up?-Math.PI/2+(Math.random()-.5)*1.1:Math.random()*6.283,v=power*(.35+Math.random());bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(up?0:power*.3),c:COL[Math.random()*6|0],t:now(),l:.7+Math.random()*(up?1.6:.7),r:Math.random()*6,z:3+Math.random()*4,w:i%5===0})}if(bits.length>320)bits.splice(0,bits.length-320)}
function confetti(){const n=now();bits=bits.filter(b=>n-b.t<b.l);for(const b of bits){const t=n-b.t,q=1-t*.35,x=b.x+b.vx*t*q,y=b.y+b.vy*t*q+240*t*t;g.globalAlpha=Math.min(1,(1-t/b.l)*2);g.fillStyle=g.strokeStyle=b.c;if(b.w){g.lineWidth=3;g.beginPath();for(let i=0;i<7;i++)g.lineTo(x-b.vx*i*.012+Math.sin(i*1.4+t*9)*5,y-b.vy*i*.012-i*3);g.stroke()}else{g.save();g.translate(x,y);g.rotate(b.r+t*7);g.scale(1,Math.cos(t*11+b.r));g.fillRect(-b.z,-b.z*.6,b.z*2,b.z*1.2);g.restore()}}g.globalAlpha=1}

/* --- 1. the swarm --- */
function start(seed){const R=seeded(seed+17);herd=[];bits=[];k=run=0;lastHit=0;drum=0;said={};fired={};miss=[];let t=.1;while(t<LEN-.9){const u=t/LEN,kd=R()*8|0;herd.push({t,d:4.1-1.7*u+R()*.7,kd,dir:R()<.5?1:-1,y:R(),gold:R()<.1,h:R()*6,c:R()*6|0,z:.88+R()*.3,hit:0});t+=(u>.72?.15:.44-.2*u)+R()*.1;if(R()<.16)t-=.2}} // thicker and faster, then a stampede at the end
const size=()=>Math.max(62,Math.min(98,H*.115));
function place(o,t){const u=(t-o.t)/o.d;if(u<0||u>1)return null;const s=size()*o.z*(o.gold?1.1:1),fly=o.kd===1||o.kd===7,top=H*.34,low=H-120,x=(o.dir>0?u:1-u)*(W+s*1.6)-s*.8,hop=fly?Math.sin(t*3+o.h)*22:Math.abs(Math.sin(t*(o.kd===4||o.kd===5?6:4)+o.h))*(o.kd===4||o.kd===5?s*.42:s*.1),y=fly?mix(H*.2,H*.55,o.y):mix(top,low,o.y);return{x,y:y-hop,ground:y,s,px:x+o.dir*s*.1,py:y-hop-s*(TALL[o.kd]+.2)}}
function tap(x,y,t){t-=GO;if(t<0||t>LEN)return;let best=null,bd=1;for(const o of herd){if(o.hit)continue;const p=place(o,t);if(!p)continue;const d=Math.min(Math.hypot(x-p.x,y-p.y+p.s*TALL[o.kd]*.5)/(p.s*.62+16),Math.hypot(x-p.px,y-p.py)/(p.s*.36+18));if(d<bd){bd=d;best=[o,p]}}
  const n=now();if(!best){miss.push([x,y,n]);run=0;return}const[o,p]=best;run=n-lastHit<1.1?run+1:1;lastHit=n;const add=o.gold?3:1;k+=add;o.hit=n;o.at=p;o.add=add;o.run=run;burst(p.px,p.py,o.gold?46:22,o.gold?330:230);Snd.note(run,o.gold);navigator.vibrate?.(o.gold?[25,20,40]:14)}
const bot=(p,r,t=LEN)=>Math.floor((20+hash(p.id+r)%20)*cl(t/LEN)**1.1),botY=(p,r)=>hash(p.id+'y'+r)%420-190;
const count=(p,S,t,me,peers)=>p.id===me?k:p.bot?bot(p,S.r,t-GO):(peers[p.id]?.i.r===S.r?peers[p.id].i.k:0);
function ground(T,wild){forest(T,{hy:.33,lean:wild?.22:.1,eyes:wild?99:0,moon:1,mx:0,my:.14,mr:50,out:.3});g.save();g.translate(W/2,H*.62);g.scale(1,.4);spiral(0,0,Math.min(W*.46,240),'#aab2c8',5);g.restore()}
function swarm(T,S,t,me,peers){mint();ground(T,1);const n=[...DRUMS].filter(x=>t>=x).length+(t>=GO?1:0);if(n>drum){drum=n;if(t<GO+1){Snd.cue(n===4?'beat3':'beat');navigator.vibrate?.(n===4?70:25)}if(n===4)Snd.mood(6)}
  const u=t-GO,N=now();
  for(const o of herd.map(o=>[o,o.hit?null:place(o,u)]).filter(a=>a[1]).sort((a,b)=>a[1].ground-b[1].ground)){const[c,p]=o;g.fillStyle='#8b92ae';g.globalAlpha=.55;g.beginPath();g.ellipse(p.x,p.ground,p.s*.36,p.s*.09,0,0,7);g.fill();g.globalAlpha=1;stamp(c.kd,p.x,p.y,p.s,c.dir,T+c.h);popper(p.px,p.py,p.s*.5,Math.sin(T*7+c.h)*.2,c.gold?'#ffd24a':COL[c.c],c.gold?T:0)}
  // the popped ones go flying
  for(const o of herd){if(!o.hit)continue;const a=N-o.hit;if(a>1)continue;const p=o.at;g.globalAlpha=cl((1-a)*2);stamp(o.kd,p.x+o.dir*a*70,p.y-a*330+a*a*430,p.s*(1-a*.25),o.dir,T,a*9*o.dir);g.fillStyle='#fff6dc';g.strokeStyle='#1a1020';g.lineWidth=5;g.textAlign='center';g.textBaseline='middle';g.font=`600 ${o.gold?46:32+Math.min(14,o.run)}px "Grenze Gotisch",Grenze,serif`;const tx='+'+o.add+(o.run>3?'  x'+o.run:'');g.strokeText(tx,p.px,p.py-a*60);g.fillText(tx,p.px,p.py-a*60);g.globalAlpha=1}
  miss=miss.filter(m=>N-m[2]<.3);for(const m of miss){g.globalAlpha=.5*(1-(N-m[2])/.3);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(m[0],m[1],12+(N-m[2])*60,0,7);g.stroke();g.globalAlpha=1}
  confetti();
  if(t<GO||u<.7){const w=t<GO?['Get your fingers ready','3','2','1'][n]:'Pop them!';big(w,H*.42,t<GO&&n?120:50)}else if(u>LEN){big('Time!',H*.42,96)}
  // running score along the bottom
  const L=S.seats.length,bw=Math.min(W/L,150),lead=Math.max(...S.seats.map(p=>count(p,S,t,me,peers)));g.fillStyle='#1a1020e6';g.beginPath();g.roundRect?g.roundRect(10,H-84,W-20,74,20):g.rect(10,H-84,W-20,74);g.fill();
  S.seats.forEach((p,i)=>{const x=W/2+(i-(L-1)/2)*bw*.95,c=count(p,S,t,me,peers);figure(x-26,H-17,60,0,1,p.w);g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=p.id===me?'#e8b75a':'#cfc6d8';g.font='500 16px Grenze,serif';g.fillText(p.n,x-2,H-56);g.fillStyle=c&&c===lead?'#ffd98a':'#f1ece6';g.font='600 34px "Grenze Gotisch",Grenze,serif';g.fillText(c,x-2,H-26)});
  flakes(T,1)}
function big(x,y,s){g.textAlign='center';g.textBaseline='middle';g.font=`600 ${s}px "Grenze Gotisch",Grenze,serif`;g.lineJoin='round';g.strokeStyle='#1a1020';g.lineWidth=s*.16;g.strokeText(x,W/2,y);g.fillStyle='#fff6dc';g.fillText(x,W/2,y)}

/* --- waiting to begin --- */
function idle(T,S,me){mint();ground(T,0);const F=H-262;for(let i=0;i<8;i++){const x=W/2+(i-3.5)*Math.min(W/7.4,74),y=F-H*.17+(i%2)*26,b=Math.abs(Math.sin(T*3.4+i*.8))*18;g.fillStyle='#8b92ae';g.beginPath();g.ellipse(x,y,20,5,0,0,7);g.fill();stamp(i,x,y-b,size()*.72,i%2?1:-1,T*.6+i);popper(x,y-b-size()*.72*(TALL[i]+.2),26,Math.sin(T*4+i)*.3,COL[i%6])}
  row(T,S,me,F,()=>0)}
function row(T,S,me,F,done){const n=S.seats.length,h=Math.min(H*.19,W/n*1.15,170);S.seats.forEach((p,i)=>{const x=W/2+(i-(n-1)/2)*Math.min(W/n*.94,150),f=done(p),b=f?Math.abs(Math.sin(T*9+i))*h*.09:0;shadow(x,F,h*.22);figure(x,F-b,h,Math.sin(T*2+i)*.03,p.bot?.75:1,p.w);if(!f)popper(x+h*.3,F-h*.55-b,h*.34,.25+Math.sin(T*5+i)*.05,COL[i],p.id===me?T:0);g.textAlign='center';g.textBaseline='top';g.font='500 21px Grenze,serif';g.fillStyle='#17141f';g.fillText(p.n+(p.id===me?' (you)':''),x,F+5)})}

/* --- 2. all together --- */
function arm(){drum=0;fired={};bits=[]}
const launch=t=>t<ZERO-1.15?null:Math.round((t-ZERO)*1000);
function sync(T,S,t,me,peers,mine){mint();ground(T,1);const left=ZERO-t,n=Math.max(0,Math.min(6,Math.floor(t-(ZERO-5))+1));if(n>drum){drum=n;Snd.cue(n===6?'zero':'beat');navigator.vibrate?.(n===6?80:25+n*6)}
  const cy=H*.36,R=Math.min(W*.2,82),out=Math.max(0,left)*Math.min(W*.075,34);g.lineWidth=7;g.strokeStyle='#1a1020';g.fillStyle='#1a1020cc';g.beginPath();g.arc(W/2,cy,R,0,7);g.fill();g.strokeStyle='#e8b75a';g.stroke();
  if(left<5.2){const near=left<.25;g.strokeStyle=near?'#fff6dc':'#d8542f';g.lineWidth=near?12:8;g.beginPath();g.arc(W/2,cy,R+out,0,7);g.stroke()}
  const x=left>5?'':left>0?Math.ceil(left):'Now!';if(x){const p=left>0?1-(left%1===0?1:left%1):0;g.save();g.translate(W/2,cy);const q=1+.35*Math.max(0,1-p*4);g.scale(q,q);g.translate(-W/2,-cy);big(String(x),cy+4,left>0?R*1.35:R*.8);g.restore()}
  const F=H-262,L=S.seats.length,h=Math.min(H*.19,W/L*1.15,170),done=p=>p.id===me?mine!=null:p.bot?t>ZERO+botY(p,S.r)/1000:peers[p.id]?.i.r===S.r&&peers[p.id].i.y!=null;
  S.seats.forEach((p,i)=>{if(done(p)&&!fired[p.id]){fired[p.id]=1;burst(W/2+(i-(L-1)/2)*Math.min(W/L*.94,150)+h*.3,F-h*.7,p.id===me?80:40,p.id===me?620:480,1);Snd.cue('launch')}});
  row(T,S,me,F,done);confetti();flakes(T,1)}
const bonus=y=>y==null||Math.abs(y)>=FAR?0:Math.max(0,Math.round(20*(1-Math.abs(y)/400)));

/* --- 3. everybody celebrates --- */
const order=S=>S.rev.map((x,i)=>[x,i]).sort((a,b)=>b[0].k+b[0].b-a[0].k-a[0].b||Math.abs(a[0].y)-Math.abs(b[0].y));
function award(S,i){const o=order(S);if(i<0)return'The longest night is over';if(o[0][1]===i)return'Ruler of the revel';const beat=S.rev.reduce((a,x,j)=>Math.abs(x.y)<Math.abs(S.rev[a].y)?j:a,0),claw=S.rev.reduce((a,x,j)=>x.k>S.rev[a].k?j:a,0);return beat===i&&S.rev[i].b?'Keeper of the drum':claw===i?'Quickest claws of all':'Wild heart of the party'}
const RAIN=(()=>{const R=seeded(99);return Array.from({length:130},()=>[R(),R(),R(),R()*6|0,R()])})();
function party(T,S,t,me,save){mint();const i=Math.max(0,S.seats.findIndex(p=>p.id===me)),p=S.seats[i],b=1-(t/BEAT%1),bar=Math.floor(t/BEAT),cx=W/2,cy=H*.4,R=Math.hypot(W,H),win=order(S)[0][1]===i;
  // turning rays, changing colour on the beat
  const pal=[['#5c2350','#a8344a'],['#7a2b3c','#d8642f'],['#2d2a5c','#6a3f86'],['#8a3a1f','#e8953a']][(bar>>2)%4];g.fillStyle=pal[0];g.fillRect(0,0,W,H);g.fillStyle=pal[1];const a0=t*.22;for(let k=0;k<14;k++){const a=a0+k/14*6.283;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.lineTo(cx+Math.cos(a+.224)*R,cy+Math.sin(a+.224)*R);g.fill()}
  // fireworks
  for(let k=0;k<5;k++){const age=t-(bar-k)*BEAT;if(age<0||age>1.9||bar-k<0)continue;const q=hash('f'+(bar-k)),x=W*(.08+(q%84)/100),y=H*(.06+(q>>7)%30/100),r=(1-Math.exp(-age*3.4))*Math.min(W,520)*(.2+(q>>4)%10/60);g.globalAlpha=cl(1.5-age);g.fillStyle=COL[q%6];for(let j=0;j<22;j++){const a=j/22*6.283+q,z=j%2?r:r*.62;g.beginPath();g.arc(x+Math.cos(a)*z,y+Math.sin(a)*z+age*age*26,3.4*(1.5-age*.6),0,7);g.fill()}g.globalAlpha=1}
  moon(cx,cy-H*.06,Math.min(W*.33,H*.19)*(1+b*b*.05),1,T);
  // the others and the creatures, dancing
  const y0=H*.74;S.seats.forEach((q,j)=>{if(j===i)return;const o=(j-i+S.seats.length)%S.seats.length,sx=S.seats.length===2?.33:[0,-.35,.35,.16][o],bk=S.seats.length===4&&o===3?.04:0;figure(cx+W*sx,y0-H*.05-bk*H-Math.abs(Math.sin(t*Math.PI/BEAT/2+o))*24,H*.23,Math.sin(t*Math.PI/BEAT+o)*.09,q.bot?.8:1,q.w)});
  const hh=Math.min(H*.42,W*.86),jump=Math.abs(Math.sin(t*Math.PI/BEAT/2))*hh*.075;g.fillStyle='#1a102077';g.beginPath();g.ellipse(cx,y0+4,hh*.27,hh*.05,0,0,7);g.fill();
  for(const q of[-1,1]){const px=cx+q*hh*.36,py=y0-hh*.52-jump;g.save();for(let j=0;j<12;j++){const u=(t*1.15+j/12+(q>0?.5:0))%1,w=j*1.7;g.globalAlpha=1-u;g.strokeStyle=COL[j%6];g.lineWidth=4;g.beginPath();for(let m=0;m<6;m++){const v=u-m*.02;g.lineTo(px+q*v*W*(.1+(j%5)*.07)+Math.sin(m*1.5+t*8+w)*5,py-hh*.1-v*H*(.3+(j%4)*.06)+v*v*H*.22+m*4)}g.stroke()}g.restore();popper(px,py,hh*.24,q*.42+Math.sin(t*Math.PI/BEAT)*.09,q<0?'#e8b75a':'#8fd3c4',t)}
  figure(cx,y0-jump,hh,Math.sin(t*Math.PI/BEAT)*.045,1,p.w);
  if(win){const s=hh*.17,y=y0-jump-hh*1.0;g.save();g.translate(cx,y);g.rotate(Math.sin(t*Math.PI/BEAT)*.07);g.fillStyle='#ffd24a';g.strokeStyle='#8a5a18';g.lineWidth=2.5;g.beginPath();g.moveTo(-s*1.1,s*.35);for(let j=0;j<5;j++){g.lineTo(-s*1.1+j*s*.55,-s*(j%2?.35:.75)-(j===2?s*.25:0));if(j<4)g.lineTo(-s*1.1+(j+.5)*s*.55,-s*.02)}g.lineTo(s*1.1,s*.35);g.quadraticCurveTo(0,s*.6,-s*1.1,s*.35);g.fill();g.stroke();g.restore()}
  for(let j=0;j<8;j++){const x=cx+(j-3.5)*Math.min(W/7.2,86),q=Math.abs(Math.sin(t*Math.PI/BEAT/1+j*.8))*26;stamp(j,x,H*.86+(j%2)*18-q,size()*.86,j<4?1:-1,T+j);}
  for(const[x,y,z,c,q]of RAIN){const v=(y+t*(.16+z*.2))%1;g.save();g.translate((x+Math.sin(t*1.4+q*9)*.03)*W,v*(H+30)-15);g.rotate(t*3*(q-.5)+q*6);g.scale(1,Math.cos(t*(4+q*5)+q*8));g.fillStyle=COL[c];g.fillRect(-4-z*3,-3,8+z*6,6);g.restore()}
  const f=cl(1-t/.5);if(f&&!save&&!still){g.globalAlpha=f;g.fillStyle='#fff6dc';g.fillRect(0,0,W,H);g.globalAlpha=1}
  const z=Math.min(W*.115,50),s2=1+(save?0:b*b*.035),pop=save?1:ease(cl((t-.9)/.35));if(pop>0){g.save();g.globalAlpha=pop;g.translate(cx,save?H*.075:76);g.scale(s2,s2);g.translate(-cx,0);big(award(S,i),0,z);g.font='500 24px Grenze,serif';g.lineWidth=6;g.strokeText(p.n+', '+(S.rev[i].k+S.rev[i].b)+' points',cx,z*.95);g.fillText(p.n+', '+(S.rev[i].k+S.rev[i].b)+' points',cx,z*.95);g.restore()}
  if(save){g.font='500 20px Grenze,serif';g.lineWidth=5;g.textAlign='center';g.textBaseline='alphabetic';g.strokeStyle='#1a1020';g.fillStyle='#fff6dc';g.strokeText('The Night the Trees Came In',cx,H-20);g.fillText('The Night the Trees Came In',cx,H-20)}}
// the same picture again, drawn large, to keep
function picture(S,me){const keep=[g,W,H],c=document.createElement('canvas');c.width=1080;c.height=1350;g=c.getContext('2d');W=432;H=540;g.scale(2.5,2.5);try{party(12,S,7.72,me,true)}finally{[g,W,H]=keep}
  return new Promise(r=>c.toBlob(r,'image/png'))}
async function save(S,me){const b=await picture(S,me),f=new File([b],'the-revel.png',{type:'image/png'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='the-revel.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}
return{start,arm,tap,swarm,sync,idle,party,launch,bonus,bot,botY,order,award,save,picture,mint,beast,popper,GO,LEN,ZERO,FAR,SHOW,get k(){return k}}
})();
