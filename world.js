/* ---------- World: one canvas behind every screen ---------- */
const cv=document.getElementById('world');let g=cv.getContext('2d');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,U=1,mode='gate',ft=0,sel=0,hero=[];
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>(x=cl(x),x*x*(3-2*x)),span=(t,a,b)=>ease((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(1224);
const TREE={};
function treeImg(col,edge,seed){ // tall drooping spruce, 300 x 640, base at the bottom
  const c=document.createElement('canvas');c.width=300;c.height=640;const x=c.getContext('2d');let s=seed;const r=()=>(s=s*16807%2147483647)/2147483647;
  x.fillStyle='#1c0c12';x.fillRect(138,560,24,80);
  for(let i=8;i>=0;i--){const y=20+i*62,w=26+i*13.5,h=104;
    const pts=[];for(let k=0;k<=8;k++){const u=k/8*2-1;pts.push([150+u*w,y+h-(1-Math.abs(u))*18+(k%2?-14:0)+r()*10+Math.abs(u)*10])}
    x.beginPath();x.moveTo(150,y);x.quadraticCurveTo(150-w*.35,y+h*.6,...pts[0]);pts.slice(1).forEach(p=>x.lineTo(...p));x.quadraticCurveTo(150+w*.35,y+h*.6,150,y);x.fillStyle=col;x.fill();
    x.save();x.clip();x.fillStyle=edge;x.beginPath();x.moveTo(150,y);x.quadraticCurveTo(150-w*.35,y+h*.6,150-w-4,y+h+14);x.lineTo(150-w*.62,y+h);x.quadraticCurveTo(150-w*.2,y+h*.55,150,y);x.fill();x.restore()}
  return c}
TREE.near=[3,77,512].map(s=>treeImg('#101b1f','#2d4a4a',s));TREE.mid=[9,41].map(s=>treeImg('#33233b','#4d364f',s));TREE.far=[21].map(s=>treeImg('#694052','#7c4d58',s));
const snow=Array.from({length:110},()=>({x:rnd(),y:rnd(),z:.3+rnd()*.9,p:rnd()*7}));
const FAR=Array.from({length:15},(_,i)=>({x:i/14,h:.17+rnd()*.1})),MID=Array.from({length:9},(_,i)=>({x:i/8+(rnd()-.5)*.05,h:(.2+Math.abs(i/8-.5)*.34)+rnd()*.05,k:i%2}));
// near trees: side offset from the middle, height, depth, time their eyes open
const NEAR=[[-.95,1.0,0],[.98,1.06,1],[-.7,.8,2],[.72,.78,0],[-1.3,1.15,1],[1.34,1.12,2]].map(([x,h,k],i)=>({x,h,k,e:3.4+i*.32}));
const FLY=Array.from({length:26},(_,i)=>({a:rnd()*6.28,s:rnd(),k:i%5,r:rnd()*6}));
function fit(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;U=Math.min(W,H*.62)/390;if(!raf)frame(performance.now())}
function heroImg(i){if(!hero[i]){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgOf(CAST[i]).replace('<svg ','<svg width="500" height="795" '));hero[i]=im}return hero[i]}
function figure(x,y,h,rot=0,a=1,who=sel){const im=heroImg(who);if(!im.complete||!im.naturalWidth)return;const w=h*200/318;g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(rot);g.drawImage(im,-w/2,-h*.985,w,h);g.restore()}
function shadow(x,y,w){g.fillStyle='#8b92ae';g.beginPath();g.ellipse(x+w*.25,y,w,w*.16,0,0,7);g.fill()}
function tree(im,x,y,h,lean=0){g.save();g.translate(x,y);g.transform(1,0,-lean,1,0,0);g.drawImage(im,-h*.234,-h,h*.469,h);g.restore()}
function eye(x,y,w,o,look=0,ly=0,iris='#1f7a5c'){if(o<.02)return;g.save();g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y-w*1.1*o,x+w,y);g.quadraticCurveTo(x,y+w*.95*o,x-w,y);g.fillStyle='#fff6ec';g.fill();g.clip();g.fillStyle=iris;g.beginPath();g.arc(x+look*w*.4,y+ly*w*.25,w*.46,0,7);g.fill();g.fillStyle='#12090d';g.beginPath();g.ellipse(x+look*w*.4,y+ly*w*.25,w*.13,w*.4,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+look*w*.4-w*.16,y+ly*w*.25-w*.18,w*.08,0,7);g.fill();g.restore()}
function moon(x,y,r,o,T){g.fillStyle='#a8583f';for(let i=0;i<24;i++){const a=i/24*Math.PI*2+T*.025,k=i%2?1.34:1.52;g.beginPath();g.moveTo(x+Math.cos(a-.07)*r*1.2,y+Math.sin(a-.07)*r*1.2);g.lineTo(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k);g.lineTo(x+Math.cos(a+.07)*r*1.2,y+Math.sin(a+.07)*r*1.2);g.fill()}
  g.fillStyle='#c9713f';g.beginPath();g.arc(x,y,r*1.16,0,7);g.fill();g.fillStyle='#f7d28c';g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();g.fillStyle='#dfa355';g.beginPath();g.arc(x+r*.42,y+r*.3,r*1.12,0,7);g.arc(x-r*.12,y-r*.1,r*1.05,0,7,true);g.fill('evenodd');[[-.5,-.48,.13],[.36,-.58,.1],[-.36,.62,.16],[.5,.52,.1]].forEach(([a,b,c])=>{g.beginPath();g.arc(x+a*r,y+b*r,c*r,0,7);g.fill()});g.restore();
  const w=r*.6;eye(x,y,w,o,Math.sin(T*.7)*.25*(1-o*.6),o*.9);
  g.strokeStyle='#3a1c1c';g.lineWidth=r*.045;g.lineCap='round';g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y+(o>.03?-w*1.1*o:w*.5),x+w,y);g.stroke();
  for(let i=-2;i<=2;i++){const u=i/2.6,yy=y+(o>.03?-1:1)*(1-u*u)*w*(o>.03?.55*o:.25);g.beginPath();g.moveTo(x+u*w,yy);g.lineTo(x+u*w*1.22,yy+(o>.03?-1:1)*r*.15);g.stroke()}}
function flakes(T,k=1){g.fillStyle='#fff';for(const s of snow){const x=((s.x+Math.sin(T*.4*s.z+s.p)*.03+T*.008)%1+1)%1*W,y=(s.y+T*.045*s.z*k)%1*H;g.globalAlpha=.35+.5*s.z*.8;g.beginPath();g.arc(x,y,1.1+s.z*1.7,0,7);g.fill()}g.globalAlpha=1}

// the hand of roots; c = how far the fingers have closed
function finger(x,y,a,len,w,c,side){let px=x,py=y;const pts=[[x,y]];for(let j=0;j<4;j++){a+=side*c*.62*(j?1:.35);px+=Math.cos(a)*len*(1-j*.16);py+=Math.sin(a)*len*(1-j*.16);pts.push([px,py])}
  for(const [col,dx,k] of [['#1d0b12',0,1],['#6b2b35',-.18,.28]]){g.strokeStyle=col;for(let j=0;j<4;j++){g.lineWidth=w*(1-j*.21)*k;g.beginPath();g.moveTo(pts[j][0]+dx*w,pts[j][1]);g.lineTo(pts[j+1][0]+dx*w*.7,pts[j+1][1]);g.stroke()}}
  g.strokeStyle='#1d0b12';g.lineWidth=w*.16;for(let j=1;j<4;j++){const [qx,qy]=pts[j];g.beginPath();g.moveTo(qx,qy);g.lineTo(qx-side*w*.9,qy-w*.7);g.stroke()}}
function hand(x,y,s,up,c,front){g.save();g.lineCap='round';g.lineJoin='round';const oy=y+(1-up)*s*2.6;g.beginPath();g.rect(0,0,W,y+s*.12);g.clip();
  if(!front){g.fillStyle='#1d0b12';g.beginPath();g.moveTo(x-s*.36,oy+s);g.quadraticCurveTo(x-s*.72,oy-s*.2,x-s*.52,oy-s*.5);g.lineTo(x+s*.5,oy-s*.52);g.quadraticCurveTo(x+s*.74,oy-s*.1,x+s*.36,oy+s);g.fill();
    finger(x-s*.2,oy-s*.48,-1.75,s*.62,s*.25,c*.55,1);finger(x+s*.12,oy-s*.5,-1.45,s*.64,s*.25,c*.5,-1)}
  else{finger(x-s*.5,oy-s*.3,-2.15,s*.58,s*.23,c,1);finger(x+s*.46,oy-s*.34,-1.0,s*.56,s*.23,c,-1);finger(x+s*.58,oy+s*.15,-.55,s*.42,s*.26,c*1.25,-1)}
  g.restore()}

function spiral(x,y,r,col,w,dir=1){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let a=0;a<=15.7;a+=.3)g.lineTo(x+Math.cos(a*dir)*r*a/15.7,y+Math.sin(a*dir)*r*a/15.7);g.stroke()}
function stone(x,y,h,w,k){g.fillStyle='#8b92ae';g.beginPath();g.ellipse(x+w*.35,y,w*.85,w*.18,0,0,7);g.fill();const p=()=>{g.beginPath();g.moveTo(x-w*.5,y+4);g.lineTo(x-w*.46,y-h*.6);g.lineTo(x-w*(.3-k*.1),y-h*.96);g.lineTo(x+w*(.12+k*.12),y-h);g.lineTo(x+w*.42,y-h*.8);g.lineTo(x+w*.5,y+4);g.closePath()};p();g.fillStyle='#6d6a80';g.fill();g.save();p();g.clip();g.fillStyle='#48445c';g.beginPath();g.moveTo(x+w*.1,y-h*1.1);g.lineTo(x+w*.22,y-h*.5);g.lineTo(x+w*.08,y+9);g.lineTo(x+w,y+9);g.lineTo(x+w,y-h*1.1);g.fill();g.fillStyle='#e6e8f0';g.beginPath();g.ellipse(x,y-h*1.0,w*.6,h*.06,.05,0,7);g.fill();spiral(x-w*.1,y-h*.55,w*.24,'#b4b2c4',Math.max(1,w*.04),k?1:-1);g.restore()}
const RING=[[-.98,.19,0],[-.62,.15,1],[.6,.16,0],[.96,.2,1]];
function forest(T,o){ // o: lean, eyes(time), moonOpen, pull (0 close, 1 far)
  const hy=H*o.hy,cx=W/2;let gr=g.createLinearGradient(0,0,0,hy);gr.addColorStop(0,'#231a33');gr.addColorStop(.55,'#7a3b4a');gr.addColorStop(1,'#eda45c');g.fillStyle=gr;g.fillRect(-W,-H,W*3,H*3);
  moon(cx+o.mx*U,o.my*H,o.mr*U,o.moon,T);
  const wide=Math.max(W,430);
  for(const t of FAR)tree(TREE.far[0],cx+(t.x-.5)*wide*1.15,hy+6,t.h*H*(1+o.lean*.25));
  for(const t of MID)tree(TREE.mid[t.k],cx+(t.x-.5)*wide*1.2,hy+16,t.h*H*(1+o.lean*.35),-(t.x-.5)*o.lean*.5);
  g.fillStyle='#e6e8f0';g.beginPath();g.moveTo(-W,H*2);g.lineTo(-W,hy+10);g.quadraticCurveTo(cx-wide*.4,hy-14,cx,hy+8);g.quadraticCurveTo(cx+wide*.4,hy+26,W*2,hy-4);g.lineTo(W*2,H*2);g.fill();
  g.fillStyle='#bcc3d6';g.beginPath();g.moveTo(-W,H*2);g.lineTo(-W,hy+H*.2);g.quadraticCurveTo(cx-60*U,hy+H*.08,cx+wide*.3,hy+H*.17);g.quadraticCurveTo(cx+wide*.6,hy+H*.22,W*2,hy+H*.12);g.lineTo(W*2,H*2);g.fill();
  for(const [x,h,k] of RING)stone(cx+x*Math.min(W*.42,250),hy+H*.035+Math.abs(x)*H*.02,h*H*.8*(1+o.lean*.1),h*H*.33,k);
  const eyes=[];for(const t of NEAR){const x=cx+t.x*Math.min(W*.5,300)*(1+o.out),y=hy+H*.05*Math.abs(t.x)+10,h=t.h*H*.6*(1+o.lean*.32),sw=Math.sin(T*.6+t.h*9)*.012,ln=t.x*o.lean*.2+sw;
    tree(TREE.near[t.k],x,y,h,-ln);
    const op=span(o.eyes,t.e,t.e+.5)*(Math.sin(T*1.1+t.h*20)>.985?.1:1);if(op>.02){const ey=y-h*.42,ex=cl(x-ln*h*.42,h*.1,W-h*.1);eyes.push([ex,ey,h,op,t.x])}}
  for(const [ex,ey,h,op,tx] of eyes)[-1,1].forEach(q=>eye(ex+q*h*.052,ey,h*.034,op*.9,-Math.sign(tx)*.8,.7,'#d92b3c'))
}
function rings(t,k){ // falling through the inside of a trunk
  const cx=W/2,cy=H*.46,R=Math.hypot(W,H)*.62,cols=['#2c1d3a','#553049','#a85a45','#6f3a4a','#1a1020','#dc9450'];g.fillStyle='#1a1020';g.fillRect(0,0,W,H);
  const N=15,ph=t*2.4,base=Math.floor(ph),fr=ph-base;for(let i=N;i>=0;i--){const u=(i+fr)/N,r=R*u**2.1*1.15;if(r<2)continue;const id=((base-i)%6+6)%6;g.fillStyle=cols[id];g.beginPath();for(let a=0;a<=96;a++){const q=a/96*Math.PI*2,rr=r*(1+.055*Math.sin(q*3+id)+.03*Math.sin(q*7+id*2));g.lineTo(cx+Math.cos(q)*rr,cy+Math.sin(q)*rr)}g.fill()}
  for(const f of FLY){const u=(f.s+t*.42)%1,r=R*u**1.9*1.2,s=(6+70*u**1.7)*U;g.save();g.globalAlpha=cl(u*5);g.translate(cx+Math.cos(f.a+t*.15)*r,cy+Math.sin(f.a+t*.15)*r);g.rotate(f.r+t*(f.k-2)*.5);thing(f.k,s);g.restore()}}
function thing(k,s){if(k===0){g.fillStyle='#e8b75a';g.beginPath();g.arc(0,0,s*.6,0,7);g.fill();spiral(0,0,s*.48,'#5a3412',s*.07)}
  else if(k===1){g.fillStyle='#7d7a92';g.beginPath();g.moveTo(-s*.42,s*.8);g.lineTo(-s*.36,-s*.5);g.lineTo(-s*.05,-s*.85);g.lineTo(s*.35,-s*.55);g.lineTo(s*.42,s*.8);g.fill();spiral(0,-s*.05,s*.26,'#d5d3e0',s*.05)}
  else if(k===2)eye(0,0,s*.7,1,.2,.1,'#1f7a5c');
  else if(k===3){g.fillStyle='#fbe9d6';g.fillRect(-s*.14,-s*.2,s*.28,s*.95);g.fillStyle='#ffd76a';g.beginPath();g.ellipse(0,-s*.45,s*.14,s*.25,0,0,7);g.fill()}
  else g.drawImage(TREE.near[0],-s*.6,-s*1.2,s*1.2,s*2.5)}
function room(T,k,open){ // a hall where the forest hangs from the ceiling
  const{s,y:fy}=doors(),cx=W/2;let gr=g.createLinearGradient(0,0,0,fy);gr.addColorStop(0,'#1a1020');gr.addColorStop(1,'#5c3448');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='#472a42';g.lineWidth=2;for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(cx+i*s*.62,0);g.lineTo(cx+i*s*.62,fy);g.stroke()}
  for(const [im,n,h,y] of [[TREE.mid[0],9,.3,0],[TREE.near[1],7,.25,-.05]])for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*Math.max(W,430)/(n-1.4),hh=H*h*(.8+.3*Math.abs(Math.sin(i*2.3)));g.save();g.translate(x,y*H);g.rotate(Math.sin(T*.5+i)*.025);g.scale(1,-1);g.drawImage(im,-hh*.234,-hh*1.0,hh*.469,hh);g.restore()}
  g.fillStyle='#140c1b';g.fillRect(0,fy,W,H);g.fillStyle='#2a1a33';for(let i=-12;i<12;i+=2){g.beginPath();g.moveTo(cx+i*s*.45,fy);g.lineTo(cx+(i+1)*s*.45,fy);g.lineTo(cx+(i+1)*s*1.5,H);g.lineTo(cx+i*s*1.5,H);g.fill()}
  // the mound, with three stone doorways in it
  const e=s*1.5;g.fillStyle='#120b19';g.beginPath();g.moveTo(cx-s*2.4,fy+2);g.bezierCurveTo(cx-s*1.9,fy-s*3,cx+s*1.9,fy-s*3,cx+s*2.4,fy+2);g.fill();
  g.fillStyle='#bcc3d6';g.beginPath();g.moveTo(cx-e*1.12,fy-s*1.78);g.bezierCurveTo(cx-s*1,fy-s*2.56,cx+s*1,fy-s*2.56,cx+e*1.12,fy-s*1.78);g.quadraticCurveTo(cx+s*1.1,fy-s*2,cx+s*.7,fy-s*2.02);g.quadraticCurveTo(cx+s*.2,fy-s*2.2,cx-s*.3,fy-s*2.06);g.quadraticCurveTo(cx-s*.9,fy-s*2.14,cx-e*1.12,fy-s*1.78);g.fill();
  const slab=(x,y,w,h)=>{g.fillStyle='#7d7a92';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w*.04,y+h*.04);g.lineTo(x+w*.9,y);g.lineTo(x+w,y+h);g.fill();g.fillStyle='#514d66';g.beginPath();g.moveTo(x+w*.72,y+h);g.lineTo(x+w*.68,y+h*.02);g.lineTo(x+w*.9,y);g.lineTo(x+w,y+h);g.fill()};
  for(const q of[-1.5,-.5,.5,1.5]){slab(cx+q*s-s*.1,fy-s*1.68,s*.2,s*1.72);for(let k=0;k<3;k++)spiral(cx+q*s-s*.02,fy-s*(.35+k*.5),s*.07,'#d5d3e0',1.6,k%2?1:-1)}
  slab(cx-s*1.68,fy-s*1.92,s*3.36,s*.27);for(let i=-3;i<3;i++)spiral(cx+(i+.42)*s*.5,fy-s*1.785,s*.08,'#d5d3e0',1.8,i%2?1:-1);
  [-1,0,1].forEach((q,k)=>{const o=cl(open*1.5-k*.25),x=cx+q*s,w=s*.38,h=s*1.6,arch=()=>{g.beginPath();g.moveTo(x-w,fy);g.lineTo(x-w,fy-h+w);g.arc(x,fy-h+w,w,Math.PI,0);g.lineTo(x+w,fy);g.closePath()};
    if(o>.01){g.globalAlpha=.5*o;g.fillStyle=['#e88a4e','#d6dcf0','#c54a78'][k];g.beginPath();g.moveTo(x-w,fy);g.lineTo(x+w,fy);g.lineTo(x+w*1.2+q*s*.5,H);g.lineTo(x-w*1.2+q*s*.5,H);g.fill();g.globalAlpha=1}
    g.save();arch();g.clip();[peekForest,peekField,peekRevel][k](x,fy,w,h,T);
    // the leaf swings open and stays ajar
    const lw=w*2*(1-o*.87),lx=k<2?x-w:x+w-lw;g.fillStyle='#4a3a35';g.fillRect(lx,fy-h,lw,h);g.fillStyle='#2f2422';for(let i=1;i<4;i++)g.fillRect(lx+lw*i/4-1,fy-h,2.5,h);g.fillStyle='#d6a740';g.beginPath();g.arc(k<2?lx+lw*.84:lx+lw*.16,fy-h*.44,s*.035,0,7);g.fill();if(o<.5)eye(lx+lw*.5,fy-h*.72,lw*.16,span((T+k*2)%6,.2,.6)*(1-span((T+k*2)%6,5.5,5.9)),0,.5,'#d6a740');
    g.restore();g.strokeStyle='#0c0711';g.lineWidth=s*.035;arch();g.stroke()})}
// through the third door: lights, confetti and something dancing
function peekRevel(x,y,w,h,T){g.fillStyle='#4a1d4a';g.fillRect(x-w,y-h,w*2,h);g.fillStyle='#a8344a';const cy=y-h*.5;for(let k=0;k<9;k++){const a=T*.35+k/9*6.283;g.beginPath();g.moveTo(x,cy);g.lineTo(x+Math.cos(a)*h,cy+Math.sin(a)*h);g.lineTo(x+Math.cos(a+.35)*h,cy+Math.sin(a+.35)*h);g.fill()}
  const c=['#e8b75a','#8fd3c4','#fff1c4','#d8542f'];g.fillStyle='#2a1235';g.beginPath();g.ellipse(x,y+h*.05,w*1.5,h*.2,0,0,7);g.fill();
  if(window.Revel_beast){const b=Math.abs(Math.sin(T*5));window.Revel_beast(x-w*.42,y-h*.06-b*h*.07,w*.85,1,true,4,T*.6);Imp(x+w*.4,y-h*.05-Math.abs(Math.cos(T*5))*h*.07,w*.8,-1,false,0,T,{up:1})}
  for(let i=0;i<26;i++){const v=(i*.37+T*(.16+i%5*.04))%1;g.save();g.translate(x+w*(((i*53)%100)/50-1),y-h+v*h);g.rotate(T*3+i);g.scale(1,Math.cos(T*6+i));g.fillStyle=c[i%4];g.fillRect(-w*.05,-w*.035,w*.1,w*.07);g.restore()}}
// through the left door: the clearing, the old sun and the sticks
function peekForest(x,y,w,h,T){let gr=g.createLinearGradient(0,y-h,0,y);gr.addColorStop(0,'#2c1d3a');gr.addColorStop(.6,'#a34e44');gr.addColorStop(1,'#eda45c');g.fillStyle=gr;g.fillRect(x-w,y-h,w*2,h);
  moon(x+w*.12,y-h*.62,w*.36,span((T+1)%7,1,1.6)*(1-span((T+1)%7,5.4,6)),T);for(let i=-2;i<=2;i++)tree(TREE.far[0],x+i*w*.42,y-h*.2,h*(.4+.07*Math.abs(i)));tree(TREE.mid[0],x-w*.75,y-h*.13,h*.72);tree(TREE.mid[1],x+w*.8,y-h*.13,h*.78);
  g.fillStyle='#dfe2ee';g.beginPath();g.ellipse(x,y+h*.06,w*1.5,h*.27,0,0,7);g.fill();
  for(const a of[.5,-.5]){g.save();g.translate(x,y-h*.1);g.rotate(a);g.globalAlpha=.35+.25*Math.sin(T*3);g.fillStyle='#ffd98a';g.fillRect(-w*.5,-w*.13,w,w*.26);g.globalAlpha=1;g.fillStyle='#f1ece6';g.fillRect(-w*.42,-w*.075,w*.84,w*.15);g.fillStyle='#a8442a';g.fillRect(-w*.33,-w*.09,w*.07,w*.18);g.fillRect(w*.26,-w*.09,w*.07,w*.18);g.fillStyle='#3a2c38';for(let i=-2;i<3;i++)g.fillRect(i*w*.1,-w*.03+(i%2)*w*.03,w*.05,1.6);g.restore()}
  tree(TREE.near[1],x-w*1.02,y+h*.02,h*1.02);const b=(T+2)%5;if(b>1&&b<4.6)for(const q of[-1,1])eye(x-w*.62+q*w*.1,y-h*.36,w*.075,1,.7,.4,'#d92b3c')}
// through the right door: the long field, a cork in flight and somebody watching it
function peekField(x,y,w,h,T){let gr=g.createLinearGradient(0,y-h,0,y);gr.addColorStop(0,'#e7c3b4');gr.addColorStop(.45,'#d9d4e2');gr.addColorStop(1,'#aeb6cd');g.fillStyle=gr;g.fillRect(x-w,y-h,w*2,h);
  for(let i=1;i<6;i++){g.strokeStyle=i===4?'#a8442a':'#98a0bd';g.lineWidth=1.5;g.setLineDash([5,5]);g.beginPath();g.moveTo(x-w,y-h*i*.17);g.lineTo(x+w,y-h*i*.17);g.stroke()}g.setLineDash([]);
  tree(TREE.near[0],x+w*1.05,y-h*.3,h*.6);tree(TREE.near[2],x-w*1.05,y-h*.42,h*.5);tree(TREE.near[0],x+w*1.1,y+h*.05,h*.7);
  const u=(T%3.4)/2.2;if(u<1){const p=v=>[x-w*.35+v*w*.75,y-h*(.12+.62*v)-Math.sin(v*3.14)*h*.16];for(let i=1;i<8;i++){const v=u-i*.03;if(v>0){const[a,b]=p(v);g.globalAlpha=.6-i*.07;g.fillStyle='#fff8e6';g.beginPath();g.arc(a,b,w*.055,0,7);g.fill()}}g.globalAlpha=1;const[a,b]=p(u);g.save();g.translate(a,b);g.rotate(T*11);g.fillStyle='#b37d4c';g.fillRect(-w*.06,-w*.1,w*.12,w*.2);g.fillStyle='#e9c08a';g.fillRect(-w*.085,-w*.13,w*.17,w*.09);g.restore()}
  if(window.Imp){const a=Math.sin(T*.5)*.5;Imp(x-w*.1+a*w*.5,y-h*.05,w*.62,Math.cos(T*.5)<0?-1:1,Math.abs(Math.cos(T*.5))>.35,(T/12.566|0)%2?0:2,T,{up:1})}}
const doors=()=>({s:Math.min(W*.31,H*.155,165),y:H*.5}); // s: distance from one door to the next, y: the threshold

const LEN=19,CAPS=[[.5,2.9,'Tonight is the longest night.'],[3.7,6.1,'The trees have been counting you.'],[6.9,8.9,'Hold very still.'],[11.4,13.6,'It is only the year, turning over.']];
const CUES=[[0,'go'],[.15,'pullback'],[2.9,'lean'],[3.4,'blinkL'],[3.72,'blinkR'],[4.04,'blinkL'],[4.36,'blinkR'],[4.5,'lean'],[4.68,'blinkL'],[5,'blinkR'],[5.6,'sunrush'],[6.1,'moon'],[7.5,'hand'],[8.8,'close'],[9.7,'grab'],[10.5,'fall'],[14.7,'land'],[16.5,'door'],[17.1,'daylight']];
let cueI=0,capNow='',T0=performance.now(),last=0,raf=0;
const cap=document.getElementById('cap');
function filmFrame(T){const t=ft,cx=W/2;
  if(t<10.6){
    const pull=span(t,0,3.2),lean=span(t,2.8,7.6),turn=span(t,9.9,10.6);g.save();
    const shake=(t>7.6&&t<10)?Math.sin(t*47)*2.2*U*span(t,7.6,8.4):0;g.translate(cx+shake,H*.6);g.scale(1+turn*2.6,1+turn*2.6);g.rotate(turn*Math.PI);g.translate(-cx,-H*.6);
    forest(T,{hy:mix(.52,.6,pull),lean,eyes:t,moon:span(t,6,6.9),mx:mix(70,0,span(t,3,6)),my:mix(.17,.27,span(t,3,6)),mr:mix(58,98,span(t,4.5,7)),out:mix(.12,.04,lean)});
    const y=H*mix(PY,.735,pull),h=mix(PH,H*.2,pull),up=span(t,7.6,9.1),c=span(t,8.9,9.9);
    const s=h*.62,sink=span(t,9.7,10.4)*h*.8;
    if(up>0)hand(cx,y+4,s,up,c,false);shadow(cx,y,h*.3);figure(cx,y+sink*.3,h,Math.sin(t*20)*.02*up);if(up>0)hand(cx,y+4,s,up,c,true);
    if(up>0){g.fillStyle='#bcc3d6';g.beginPath();g.ellipse(cx,y+s*.2,s*1.15*up,s*.2,0,0,7);g.fill();g.fillStyle='#e6e8f0';g.beginPath();g.moveTo(cx-s*1.1*up,y+s*.2);for(let i=-7;i<=7;i++)g.lineTo(cx+i*s*.155*up,y+s*.12-(i%2?.2:.02)*s*(1.3-Math.abs(i)/7)*up);g.lineTo(cx+s*1.1*up,y+s*.2);g.quadraticCurveTo(cx,y+s*.36,cx-s*1.1*up,y+s*.2);g.fill()}
    g.restore();flakes(T,1+lean*2);
    if(turn>.55){g.globalAlpha=(turn-.55)/.45;g.fillStyle='#1a1020';g.fillRect(0,0,W,H);g.globalAlpha=1}
  }else if(t<15){const k=t-10.6;rings(k,1);const sz=H*mix(.34,.17,span(t,10.6,14.6));figure(cx+Math.sin(k*1.7)*W*.08,H*.46+sz*.5*Math.cos(k*1.5),sz,k*1.5);
    const a=Math.max(1-span(t,10.6,11.1),span(t,14.3,15));g.globalAlpha=a;g.fillStyle='#1a1020';g.fillRect(0,0,W,H);g.globalAlpha=1}
  else{const op=span(t,16.6,18.6);room(T,1,op);const{y:dy}=doors(),y=Math.min(H-212,dy+58+H*.17),dr=span(t,15,15.55),h=Math.min(H*.2,y-dy-56);g.fillStyle='#08050c';g.globalAlpha=.6*dr;g.beginPath();g.ellipse(W/2,y,h*.28,h*.05,0,0,7);g.fill();g.globalAlpha=1;if(h>62||dr<1)figure(W/2,mix(-20,y,dr*dr),Math.max(h,60),(1-dr)*-.5);
    flakes(T,.4);const a=1-span(t,15,15.6);if(a>0){g.globalAlpha=a;g.fillStyle='#1a1020';g.fillRect(0,0,W,H);g.globalAlpha=1}}
}
let PY=.6,PH=300; // where the figure stood on the choosing screen, so the film picks it up in place
function draw(T){const d=cv.width/W;g.setTransform(d,0,0,d,0,0);g.globalAlpha=1;
  if(mode==='ring')return Ring.draw(T);
  if(mode==='film'||mode==='end')return filmFrame(T);
  const gate=mode==='gate';
  forest(T,{hy:gate?.7:.52,lean:gate?.35:.06,eyes:0,moon:gate?span(T%9,1.2,2)*(1-span(T%9,7.6,8.2)):0,mx:gate?0:70,my:gate?.215:.17,mr:gate?96:58,out:gate?.05:.12});
  if(!gate)shadow(W/2,PY*H,PH*.28);flakes(T)}
function frame(n){const dt=Math.min(.05,(n-last)/1000||0);last=n;const T=(n-T0)/1000+3;
  if(mode==='film'){ft+=dt;while(cueI<CUES.length&&ft>=CUES[cueI][0])Snd.cue(CUES[cueI++][1]);const c=CAPS.find(c=>ft>c[0]&&ft<c[1]);if(c&&c[2]!==capNow)cap.textContent=capNow=c[2];cap.classList.toggle('on',!!c);if(ft>=LEN)finish()}
  draw(still?3:T);raf=still&&mode!=='film'&&mode!=='ring'?0:requestAnimationFrame(frame)}

/* ---------- Screens ---------- */
const $=i=>document.getElementById(i),stage=$('stage'),cast=$('cast');
function show(id){document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));mode=id;if(!raf)frame(performance.now())}
cast.innerHTML=CAST.map((c,i)=>`<button role="radio" aria-label="${c.n}" data-i="${i}" style="background:${c.bg}">${svgOf(c,'28 0 144 156')}</button>`).join('');
function choose(i,ring=true){sel=(i+CAST.length)%CAST.length;const c=CAST[sel];stage.innerHTML=svgOf(c,undefined,'in');$('who').children[0].textContent=c.n;$('who').children[1].textContent=c.t;$('be').textContent='Be '+c.s;
  [...cast.children].forEach((b,k)=>{b.setAttribute('aria-checked',k===sel);b.tabIndex=k===sel?0:-1});cast.scrollWidth>cast.clientWidth&&cast.scrollTo({left:cast.children[sel].offsetLeft-cast.clientWidth/2,behavior:'smooth'});
  heroImg(sel);if(ring)Snd.pick(c.note);try{localStorage.setItem('trees-who',sel)}catch{}place()}
function place(){const f=stage.firstElementChild;if(!f)return;const r=stage.getBoundingClientRect();PY=(r.bottom-4)/H;PH=Math.min(r.height,430,r.width*318/200)}
function toPick(){Snd.mood(0);show('pick');place()}
function begin(){place();ft=0;cueI=0;capNow='';cap.textContent='';Snd.start();Snd.mood(1);if(still){ft=LEN;finish();return}show('film')}
function finish(){ft=LEN;$('end').firstElementChild.textContent=CAST[sel].s+', choose a door.';placeDoors();Snd.mood(2);show('end')}
$('enter').onclick=()=>{Snd.start();toPick()};
cast.onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.i)};
cast.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:5,ArrowUp:-5}[e.key];if(d){e.preventDefault();choose(sel+d);cast.children[sel].focus()}};
let sx=null;stage.onpointerdown=e=>{sx=e.clientX};addEventListener('pointerup',e=>{if(sx!==null&&mode==='pick'){const d=e.clientX-sx;if(Math.abs(d)>36)choose(sel+(d<0?1:-1))}sx=null});
$('be').onclick=begin;$('again').onclick=begin;$('other').onclick=toPick;$('skip').onclick=()=>{cueI=99;finish();Snd.cue('door')};
$('sound').onclick=e=>{e.currentTarget.setAttribute('aria-pressed',Snd.toggle())};
document.addEventListener('visibilitychange',()=>document.hidden?Snd.sleep():Snd.wake());addEventListener('pointerdown',()=>Snd.wake());
// the two doorways are real buttons laid over the drawing
function placeDoors(){const{s,y}=doors();[...document.querySelectorAll('#end .door')].forEach((b,k)=>{b.style.cssText=`left:${W/2+(k-1.5)*s}px;top:${y-s*1.6}px;width:${s}px;height:${s*1.6+54}px`})}
addEventListener('resize',()=>{fit();place();placeDoors()});
let saved=0;try{saved=+localStorage.getItem('trees-who')||0}catch{}
choose(saved,false);fit();
const hot=window.claude?.hot;hot?.snapshot?.(()=>({sel,past:mode!=='gate'}));
const back=d=>{if(d?.past){choose(d.sel,false);show('pick');place()}};hot?.ready?hot.ready(back):back(hot?.data);
