/* ---------- The circle: two to four players, a stick between each pair of neighbours, one pull.
   The corks live in cork.js and the revel in revel.js.
   One phone keeps the score (whoever has been here longest). If it leaves, the next one takes over.
   Every phone repeats what it is doing every two seconds, so a lost message mends itself. */
const Ring=(()=>{
const MAX=4,GRAB=14,PICK=20,HOLD=9999,LAST=90; // seats, then seconds: to take hold, to choose a game, riddles stay up until everyone moves on, and how long the last reader gets
const sticks=n=>n<2?[]:n===2?[[0,1]]:Array.from({length:n},(_,i)=>[i,(i+1)%n]);
const BEATS=[1.1,2.1,3.1],LATE=2.2,GONE=12000,QUIET=6000;
const NAMES='ASH YEW ELM OAK FIR IVY BAY RUE HAW SOL EVE ROE OWL ELK FOX HEN RAM DEW FOG ICE SKY MUD RYE OAT FEN TOR SAP MAY NYX WYN ORM UNA'.split(' ');
const $=i=>document.getElementById(i),clock=()=>performance.now()/1000,rand=a=>a[Math.random()*a.length|0];
let id=null,nick='',peers={},S=null,joined=0,t0=0,phaseAt=0,shown='',I={r:0,h:0,p:-1,m:-1,o:[0,0,0,0],b:0,c:-1,v:0,k:0,y:null},due=0,live=false,lastTick=0,hostCount=0,uiKey='',beatN=0,pulledAt=0,sparks=[],E=null,heardBang=-1,want=0;
try{id=sessionStorage.getItem('trees-id')}catch{}
id=id||Math.random().toString(36).slice(2,10);try{sessionStorage.setItem('trees-id',id)}catch{}

/* --- who is here --- */
const clean=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b?v:a;
function hello(){return{t:'h',id,n:nick,w:sel,j:joined,i:I}}
function hostId(){const now=Date.now();return Object.values(peers).filter(p=>p.id===id||now-p.s<QUIET).sort((a,b)=>a.j-b.j||(a.id<b.id?-1:1))[0]?.id}
let upAt=0; // give the others a moment to answer before deciding this phone is alone
const amHost=()=>live&&!document.hidden&&hostId()===id&&Date.now()-joined>(upAt>=joined?Math.min(6000,upAt-joined+2800):6000);
function note(m){if(typeof m.id!=='string'||m.id===id||m.id.length>12)return;const i=m.i||{};
  peers[m.id]={id:m.id,n:clean(m.n)||'???',w:int(m.w,0,9),j:+m.j||0,s:Date.now(),i:{r:int(i.r,0,1e6),h:int(i.h,0,15),p:typeof i.p==='number'?Math.min(1,i.p):-1,m:int(i.m,-1,1e6),o:[0,1,2,3].map(k=>int(i.o?.[k],0,2)),b:i.b?1:0,c:typeof i.c==='number'?Math.max(-1,Math.min(2,i.c)):-1,v:int(i.v,0,4),k:int(i.k,0,999),y:typeof i.y==='number'?Math.max(-9999,Math.min(9999,i.y)):null}}}
function okState(s){return s&&Array.isArray(s.seats)&&s.seats.length<=MAX&&s.seats.every(p=>p&&typeof p.id==='string')&&['wait','menu','gather','count','bang','cork','fizz','fly','pods','swarm','sync','revel'].includes(s.ph)&&(s.ph!=='revel'||Array.isArray(s.rev)&&s.rev.length===s.seats.length&&s.rev.every(x=>x&&[x.k,x.b,x.y].every(Number.isFinite)))&&(s.ph!=='fly'||Array.isArray(s.cork)&&s.cork.length===s.seats.length&&s.cork.every(c=>c&&c.d>=0&&c.d<=120))&&Array.isArray(s.hold)&&Array.isArray(s.res)}
function hear(m){if(!live||!m||document.hidden)return;
  if(m.t==='x'){if(m.id!==id){delete peers[m.id];if(amHost())run()}return}
  const fresh=!peers[m.id];note(m);
  if(m.t==='s'&&m.id===hostId()&&okState(m.S)){m.S.seats.forEach(p=>{p.n=clean(p.n)||'???';p.w=int(p.w,0,9);p.win=int(p.win,0,999)});m.S.res.forEach(x=>{x.w=int(x.w,0,m.S.seats.length-1);x.q=int(x.q,0,RIDDLES.length-1);x.o=int(x.o,0,2)});if(m.S.best)m.S.best={n:clean(m.S.best.n),d:Math.min(120,+m.S.best.d||0)};due=clock()+Math.max(0,Math.min(HOLD,+m.S.left||0));set(m.S)}
  if(fresh)say();if(amHost())run()}
function say(){if(live)Link.send(amHost()&&S?{...hello(),t:'s',S:{...S,left:Math.max(0,due-clock())}}:hello())}
function set(s){const was=S;S=s;if(!was&&s.ph==='bang')heardBang=s.r;
  if(!was||was.r!==s.r||was.ph!==s.ph){phaseAt=clock()-(!was&&s.ph==='bang'?3:!was&&(s.ph==='fly'||s.ph==='revel')?30:0);
    if(!was||was.r!==s.r){I.r=s.r;I.h=0;I.p=-1;I.o=[0,0,0,0];I.c=-1;I.v=0;I.k=0;I.y=null;pulledAt=0;E=null}
    if(s.ph==='menu'&&want){I.v=want;want=0;setTimeout(act,60)} // the door you came in by counts as your first choice
    if(s.ph!=='wait')I.b=0;
    if(s.ph==='count'){beatN=0;Snd.mood(4)}
    else if(s.ph==='bang'){if(was)bang();else Snd.mood(2)}
    else if(s.ph==='fizz'){Cork.fresh();Snd.mood(4)}
    else if(s.ph==='swarm'){Revel.start(s.r);Snd.mood(4)}
    else if(s.ph==='sync'){I.k=Math.max(I.k,Revel.k);Revel.arm();Snd.mood(4)}
    else if(s.ph==='revel'){if(was){Snd.mood(5);Snd.cue('revel');navigator.vibrate?.([120,60,120,60,120,60,300]);shout('The sun is back!','min(15vw,70px)')}else Snd.mood(2)}
    else{if(s.ph==='pods'&&was)shout('The revel!','min(19vw,86px)');if(s.ph==='cork'||s.ph==='fly')Cork.reset();if(s.ph==='cork'&&was)shout('Corks out!','min(18vw,84px)');Snd.mood(3)}}
  if(was&&s.seats.length>was.seats.length)Snd.cue('join');
  if(was&&s.ph==='gather'&&was.r===s.r)s.hold.forEach((h,k)=>{if(h&&!was.hold[k]&&s.seats[sticks(s.seats.length)[k>>1][k&1]]?.id!==id)Snd.cue('took')});
  if(was&&s.ph==='bang'&&was.ph==='bang')s.res.forEach((x,k)=>{if(x.o>was.res[k]?.o&&s.seats[x.w]?.id!==id)Snd.cue(x.o===1?'paper':'answer')});
  ui()}

/* --- the scorekeeper's work --- */
function run(){ // only on the host's phone: works out the next state from what everyone says they are doing
  const now=Date.now(),c=clock(),s=S?JSON.parse(JSON.stringify(S)):{r:1,ph:'wait',seats:[],hold:[],res:[],q:Math.random()*RIDDLES.length|0};delete s.left;const before=JSON.stringify(s),was=S?.ph;let d=due;
  const here=p=>p.bot||p.id===id||(peers[p.id]&&now-peers[p.id].s<GONE),intent=p=>p.id===id?I:peers[p.id]?.i,said=p=>{const i=intent(p);return i&&i.r===s.r?i:null};
  const open=()=>['wait','menu','gather','cork','pods'].includes(s.ph),vote=p=>p.bot?0:said(p)?.v||0;
  const begin=game=>{s.r++;s.res=[];s.cork=[];s.rev=[];s.vote=[];s.ph=['','gather','cork','pods'][game];s.hold=game>1?[]:Array(sticks(s.seats.length).length*2).fill(0);d=c+(s.seats.some(p=>p.bot)?7:GRAB)};
  const most=()=>{const n=[1,2,3].map(g=>s.seats.filter(p=>vote(p)===g).length),top=Math.max(...n);return top?rand([1,2,3].filter(g=>n[g-1]===top)):0}; // the most votes wins, and a tie goes to fate
  // the riddles are over: everyone is ready, or the time is up
  if(['bang','fly','revel'].includes(s.ph)&&was===s.ph){s.res.forEach((x,k)=>{const i=said(s.seats[x.w]);if(i)x.o=Math.max(x.o,i.o[k])});
    const people=s.seats.filter(p=>!p.bot&&here(p)),newcomer=Object.values(peers).some(p=>p.id!==id&&now-p.s<QUIET&&!s.seats.some(q=>q.id===p.id));
    const practice=s.seats.some(p=>p.bot),thinking=people.filter(p=>!vote(p)).length;
    if(practice&&newcomer)d=Math.min(d,c+10); // a real friend has arrived: practice is over
    else if(s.ph==='bang'){if(!practice&&(newcomer||thinking<2&&people.length>1||people.length<s.seats.length))d=Math.min(d,c+LAST)} // riddles stay up; only the very last reader is timed, and generously
    else if(people.length<2&&!practice||people.length>1&&people.some(vote))d=Math.min(d,c+15);
    s.vote=s.seats.map(vote);
    if(age()>3&&(c>=d||people.every(vote))){const bots=s.seats.some(p=>p.bot),pick=most()||(!bots&&{bang:2,fly:3}[s.ph]||0); // nobody chose: riddles, then corks, then the revel, then the menu
      s.seats=s.seats.filter(p=>here(p)&&!(p.bot&&(newcomer||!pick)));
      if(pick&&s.seats.length>1)begin(pick);else{s.r++;s.ph='wait';s.hold=[];s.res=[];s.cork=[];s.rev=[];s.vote=[]}}}
  if(open()){const n=s.seats.map(p=>p.id).join();s.seats=s.seats.filter(here);
    const waiting=Object.values({...peers,[id]:{id,n:nick,w:sel,j:joined,s:now}}).filter(p=>now-p.s<QUIET&&!s.seats.some(q=>q.id===p.id)).sort((a,b)=>a.j-b.j);let more=0;
    for(const p of waiting){const b=s.seats.findIndex(q=>q.bot);if(b>=0)s.seats.splice(b,1);if(s.seats.length>=MAX)break;s.seats.push({id:p.id,n:p.n,w:p.w,win:0,bot:0});more=1}
    if(s.seats.filter(p=>!p.bot).length>1)s.seats=s.seats.filter(p=>!p.bot); // enough living players: the spirits step back
    if(s.seats.length<3&&s.seats.length<2&&I.b)while(s.seats.length<3){const n=rand(NAMES.filter(n=>!s.seats.some(p=>p.n===n)));let w;do w=Math.random()*10|0;while(s.seats.some(p=>p.w===w));s.seats.push({id:'bot'+Math.random().toString(36).slice(2,8),n,w,win:0,bot:1})}
    if(s.seats.length<2){s.ph='wait';s.hold=[]}
    else if(s.ph==='wait'){if(s.seats.some(p=>p.bot))begin(I.b);else{s.ph='menu';s.r++;s.hold=[];s.vote=[];d=c+PICK}}
    else if(s.ph==='menu'){if(more)d=Math.max(d,c+10)}
    else if(s.seats.map(p=>p.id).join()!==n){s.r++;s.hold=s.ph==='gather'?Array(sticks(s.seats.length).length*2).fill(0):[];if(more)d=Math.max(d,c+12)}} // the ring changed shape: everyone takes hold again
  s.seats.forEach(p=>{const q=p.id===id?{n:nick,w:sel}:peers[p.id];if(q&&!p.bot){p.n=q.n;p.w=q.w}});
  if(s.ph==='menu'&&was==='menu'&&S.r===s.r){s.vote=s.seats.map(vote);if(s.vote.every(Boolean))d=Math.min(d,c+(s.vote.every(v=>v===s.vote[0])?2.5:8)); /* all agreed: go; split: a moment to argue */if(c>=d){const pick=most();if(pick)begin(pick);else d=c+PICK}}
  else if(s.ph==='gather'&&S?.r===s.r&&was==='gather'){
    sticks(s.seats.length).forEach((st,k)=>st.forEach((seat,e)=>{const p=s.seats[seat],i=said(p);if(p.bot){if(age()>1+((k*2+e)*.37+p.w*.13)%1.8)s.hold[k*2+e]=1}else if(i)s.hold[k*2+e]=i.h>>k&1}));
    if(s.hold.every(Boolean))d=Math.min(d,c+4); // everyone has hold: no need to wait out the clock
    if(c>=d){s.hold.fill(1);s.ph='count'}}
  else if(s.ph==='count'&&was==='count'){const pulls=s.seats.map(p=>p.bot?.25+Math.random()*.6:said(p)?.p>=0?said(p).p:p.id===id||now-peers[p.id]?.s<QUIET?null:-1),a=age();
    if((a>BEATS[2]+.35&&pulls.every(p=>p!==null))||a>BEATS[2]+LATE+1.2){s.ph='bang';d=c+HOLD;
      s.res=sticks(s.seats.length).map(([a,b])=>{const w=(pulls[a]??0)+Math.random()*.55>=(pulls[b]??0)+Math.random()*.55?a:b;s.seats[w].win++;s.q=(s.q+1)%RIDDLES.length;return{w,q:ORDER[s.q],o:0}})}}
  else if(s.ph==='cork'&&was==='cork'&&S.r===s.r){if(s.seats.every(p=>p.bot||said(p)?.m===s.r))d=Math.min(d,c+2);if(c>=d&&age()>2)s.ph='fizz'}
  else if(s.ph==='fizz'&&was==='fizz'){const a=age(),ps=s.seats.map(p=>p.bot?(Math.random()<.16?2:.55+Math.random()*.6):said(p)?.c>=0?said(p).c:p.id===id||now-peers[p.id]?.s<QUIET?null:0);
    if(a>Cork.GO+1.4&&ps.every(p=>p!==null)||a>Cork.GO+Cork.LIMIT+5){s.ph='fly';s.r++;s.cork=ps.map(p=>({d:Math.round(Cork.metres(p??0,Math.random())*10)/10,b:p>=2?1:0}));
      const top=s.cork.reduce((a,x,k)=>x.d>s.cork[a].d?k:a,0);s.seats[top].win++;if(!s.best||s.cork[top].d>s.best.d)s.best={n:s.seats[top].n,d:s.cork[top].d};d=c+Cork.over(s.cork)+(s.seats.some(p=>p.bot)?HOLD:30)}}
  else if(s.ph==='pods'&&was==='pods'&&S.r===s.r){if(s.seats.every(p=>p.bot||said(p)?.m===s.r))d=Math.min(d,c+2);if(c>=d&&age()>2)s.ph='swarm'}
  else if(s.ph==='swarm'&&was==='swarm'){if(age()>Revel.GO+Revel.LEN+1.3)s.ph='sync'}
  else if(s.ph==='sync'&&was==='sync'){const a=age(),ys=s.seats.map(p=>p.bot?Revel.botY(p,s.r):said(p)?.y??(p.id===id||now-peers[p.id]?.s<QUIET?null:Revel.FAR));
    if(a>Revel.ZERO+.7&&ys.every(y=>y!==null)||a>Revel.ZERO+3.2){s.rev=s.seats.map((p,k)=>({k:p.bot?Revel.bot(p,s.r):said(p)?.k||0,y:ys[k]??Revel.FAR,b:Revel.bonus(ys[k])}));s.seats[Revel.order(s)[0][1]].win++;s.ph='revel';s.r++;d=c+(s.seats.some(p=>p.bot)?HOLD:Revel.SHOW+35)}}
  if(JSON.stringify(s)!==before||Math.abs(d-due)>.5){due=d;set(s);say()}}
const ORDER=[...RIDDLES.keys()].sort((a,b)=>(a*7919%101)-(b*7919%101));
const age=()=>clock()-phaseAt;
function tick(){if(!live||document.hidden)return;const n=Date.now(); // a phone in a pocket says nothing, so the others see it has gone
  if(n-lastTick>6000){joined=n;peers={[id]:{id,j:n}};S=null;E=null;due=0;I={r:0,h:0,p:-1,m:-1,o:[0,0,0,0],b:0,c:-1,v:0,k:0,y:null};uiKey='';$('cards').replaceChildren();$('count').hidden=true;$('count').textContent='';Snd.mood(3);Link.wake()} // back from sleep: forget the old game and join afresh
  lastTick=n;peers[id]={id,j:joined,s:n};if(amHost())run();if(++hostCount%4===0)say();ui()}
setInterval(tick,500);
Link.onup=()=>{if(upAt<joined)upAt=Date.now();say();ui()};
addEventListener('pagehide',()=>live&&Link.send({t:'x',id}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&live){tick();say();awake()}});
const awake=()=>{try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}};

/* --- what this player does --- */
const seat=()=>S?S.seats.findIndex(p=>p.id===id):-1;
const mySticks=()=>{const m=seat();const n=S?.seats.length||0;return m<0?[]:sticks(n).map((s,k)=>s.includes(m)?k:-1).filter(k=>k>=0).sort((a,b)=>(other(a,m)-m+n)%n-(other(b,m)-m+n)%n)};
const other=(k,m)=>{const t=sticks(S.seats.length)[k];return t[0]===m?t[1]:t[0]};
function hold(k){if(!S||S.ph!=='gather')return;I.h^=1<<k;Snd.cue(I.h>>k&1?'take':'letgo');navigator.vibrate?.(20);act()}
function pull(){if(!S||S.ph!=='count'||I.p>=0||seat()<0)return;const t=clock()-phaseAt;if(t<BEATS[1]+.2)return;I.p=Math.max(0,1-Math.abs(t-BEATS[2])/.8);pulledAt=clock();Snd.cue('heave');navigator.vibrate?.(40);act()}
function uncork(p){if(p===null||!S||S.ph!=='fizz'||I.c>=0||seat()<0)return;I.c=p;act()}
function launch(){if(!S||S.ph!=='sync'||I.y!=null||seat()<0)return;const y=Revel.launch(age());if(y===null){Snd.cue('letgo');return}I.y=y;navigator.vibrate?.(90);act()}
function act(){say();if(amHost())run();uiKey='';ui()}
function shout(x,size){const b=$('bang');b.textContent=x;b.style.fontSize=size;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function bang(){if(heardBang===S.r)return;heardBang=S.r;const m=seat(),won=S.res.some(x=>x.w===m);
  Snd.cue(won?'win':'lose');if(won){navigator.vibrate?.([90,50,160]);const two=S.res.filter(x=>x.w===m).length>1;shout(two?'Bang! Bang!':'Bang!',two?'min(17vw,80px)':'')}
  sparks=[];const g=geo();S.res.forEach((x,k)=>{const[a,b]=ends(k,g),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,mine=x.w===m;for(let i=0;i<(mine?70:22);i++){const q=Math.random()*6.283,v=(mine?90:45)+Math.random()*(mine?330:110);sparks.push({x:mx,y:my,vx:Math.cos(q)*v,vy:Math.sin(q)*v-90,c:rand(['#fff1c4','#f0a44e','#d8542f','#e6e8f0']),r:1.5+Math.random()*3.5,l:.7+Math.random()*1.1,s:i%5===0})}});
  setTimeout(()=>{Snd.mood(2);uiKey='';ui()},1900)}

/* --- words and buttons --- */
const far10=d=>Math.round(d*10)+' m';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,c,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
const ART=['',`<svg viewBox="0 0 120 78" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H120V78H0Z" fill="#7a3b4a"/><path d="M0 34H120V78H0Z" fill="#c9713f"/><circle cx="66" cy="30" r="17" fill="#f7d28c"/><path d="M55 30Q66 20 77 30Q66 39 55 30Z" fill="#fff6ec"/><circle cx="66" cy="30" r="5" fill="#1f7a5c"/><path d="M66 26V34" stroke="#12090d" stroke-width="2.4"/><path d="M0 62L14 14L30 62ZM90 62L106 8L122 62Z" fill="#101b1f"/><path d="M26 60L36 30L46 60ZM80 60L88 34L96 60Z" fill="#33233b"/><path d="M0 60Q60 50 120 60V78H0Z" fill="#dfe2ee"/><g stroke-linecap="round"><path d="M42 58L78 72M42 72L78 58" stroke="#17141f" stroke-width="10"/><path d="M42 58L78 72M42 72L78 58" stroke="#f1ece6" stroke-width="7"/><path d="M48 58l-2 5M74 68l-2 5M48 72l-2-5M74 62l-2-5" stroke="#a8442a" stroke-width="3"/></g></svg>`,
`<svg viewBox="0 0 120 78" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H120V78H0Z" fill="#cfcadb"/><path d="M0 0H120V22H0Z" fill="#e7c3b4"/><path d="M0 26H120M0 42H120M0 58H120" stroke="#98a0bd" stroke-width="1.6" stroke-dasharray="5 5"/><path d="M-6 70L8 14L24 70ZM98 76L112 20L128 76Z" fill="#101b1f"/><path d="M34 66Q52 22 82 20" stroke="#fff8e6" stroke-width="4" fill="none" stroke-dasharray="1 7" stroke-linecap="round"/><g transform="rotate(62 86 20)"><path d="M82 15H90V27H82Z" fill="#8f6238"/><ellipse cx="86" cy="15" rx="7" ry="4" fill="#d9a86c"/></g><path d="M28 78V66Q28 60 32 58V50H38V58Q42 60 42 66V78Z" fill="#234a3a"/><g fill="#2a1a33"><path d="M66 78Q64 62 72 60Q80 62 78 78Z"/><circle cx="72" cy="54" r="8"/><path d="M66 50Q58 44 61 36Q64 44 70 47ZM78 50Q86 44 83 36Q80 44 74 47Z"/></g><circle cx="69" cy="54" r="1.9" fill="#ffd76a"/><circle cx="76" cy="54" r="1.9" fill="#ffd76a"/></svg>`,
`<svg viewBox="0 0 120 78" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H120V78H0Z" fill="#5c2350"/><path d="M60 46L0 6V34ZM60 46L18 0H44ZM60 46L70 0H98ZM60 46L120 14V44ZM60 46L0 58V78H12ZM60 46L120 62V78H100Z" fill="#a8344a"/><g transform="rotate(18 60 56)"><path d="M60 82L44 40H76Z" fill="#e8b75a"/><path d="M47 48L74 45L72 51L49 54ZM52 61L69 58L67 64L54 67Z" fill="#fff6ec"/><ellipse cx="60" cy="40" rx="16" ry="4.6" fill="#2a1a33"/></g><g fill="none" stroke-width="3.4" stroke-linecap="round"><path d="M66 34Q60 24 68 18T64 4" stroke="#8fd3c4"/><path d="M76 38Q86 32 84 24T96 12" stroke="#fff1c4"/><path d="M58 34Q46 30 48 20T36 10" stroke="#d8542f"/></g><g fill="#fff1c4"><circle cx="30" cy="28" r="2.6"/><circle cx="92" cy="34" r="2.6"/><circle cx="80" cy="8" r="2.4"/></g><g fill="#8fd3c4"><path d="M20 40h6v4h-6zM100 22h6v4h-6zM52 8h5v4h-5z"/></g></svg>`];
const GAME=['','Sticks and riddles','Cork popping','The revel'];
// the games as picture buttons, with the names of whoever has chosen each
function picks(f,mine){const d=el('div','three');for(const g of[1,2,3]){const b=btn(null,'go game',()=>f(g));b.innerHTML=ART[g];b.append(el('span','',GAME[g]));const who=S.ph==='wait'?'':S.seats.filter((p,k)=>p.id===id?mine===g:S.vote?.[k]===g).map(p=>p.n).join(' ');b.append(el('small','',who||'\u00a0'));b.setAttribute('aria-pressed',mine===g);b.dataset.f='g'+g;d.append(b)}return d}
function choose2(g){I.v=g;Snd.cue('take');navigator.vibrate?.(20);act()}
function nextUp(){const c=el('div','next');c.append(el('h3','',I.v&&I.v<4&&!S.seats.some(p=>p.bot)?'Waiting for the others':'Which door next?'),picks(choose2,I.v));if(S.seats.some(p=>p.bot))c.append(btn('Stop practising','quiet',()=>{I.v=4;act()}));return c}
function ui(){if(!live)return;const m=seat(),t=clock()-phaseAt,after=S?.ph==='bang'&&t>1.85||S?.ph==='fly'&&t>Cork.over(S.cork)+2.6||S?.ph==='revel'&&t>Revel.SHOW,beat=S?.ph==='count'?BEATS.filter(b=>t>=b).length:S?.ph==='fizz'?Cork.drums(t):0;
  const key=JSON.stringify([S&&[S.r,S.ph,S.seats.map(p=>[p.id,p.n]),S.hold,S.res,S.cork,S.rev,S.vote],I.y,I.v,I.h,I.c>=0,I.p>=0,I.b,after,beat,Link.up(),I.m]);if(key===uiKey)return;uiKey=key;
  const P=$('panel'),C=$('cards'),focus=document.activeElement?.dataset?.f;P.replaceChildren();P.hidden=false;
  if(!after)C.replaceChildren();
  const link=()=>P.append(el('p','',Link.up()?'':'Looking for the others. Check your signal.')),h=x=>P.append(el('h2','',x));
  const people=S?S.seats.filter(p=>!p.bot).length:0;
  if(!S){h('Walking into the clearing');link()}
  else if(m<0){h(S.ph==='gather'&&S.seats.length>=MAX?'The circle is full':'You join the next round');P.append(el('p','',S.seats.length>=MAX?'Four are holding. You take the next place that opens.':'This one has already started. Watch how it goes.'))}
  else if(S.ph==='wait'){h('You are the first here');P.append(el('p','',Link.up()?'Your friends will appear here when they open the link.':'Looking for the others. Check your signal.'));P.append(el('p','','Or practise against spirits:'),picks(g=>{I.b=g;act()},I.b))}
  else if(S.ph==='menu'){h('Which door?');P.append(picks(choose2,I.v))}
  else if(S.ph==='gather'){const mine=mySticks(),all=mine.every(k=>I.h>>k&1);h(all?'Hold on. Waiting for the others':mine.length>1?'Take a stick in each hand':'Take your end of the stick');const d=el('div',mine.length>1?'two':'');mine.forEach(k=>{const p=S.seats[other(k,m)],on=I.h>>k&1,b=btn(on?'Holding '+p.n:'Pull with '+p.n,'go',()=>hold(k));b.setAttribute('aria-pressed',!!on);b.dataset.f='s'+k;d.append(b)});P.append(d);
    if(people>1&&people<MAX)P.append(el('p','','There is still room for '+(MAX-people===1?'one':'two')+' more.'))}
  else if(S.ph==='count'){h(I.p>=0?'Pulling':['Pull on the third drum','One','Two','Three!'][beat]);const b=btn('Pull','go pull',null);b.onclick=null;b.onpointerdown=e=>{e.preventDefault();pull()};b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pull()}};b.disabled=I.p>=0;b.dataset.f='p';P.append(b)}
  else if(S.ph==='cork'){const ok=I.m===S.r;h('Pop your cork the furthest');P.append(el('p','','Hold to build the fizz and let go near the top. Go past the top and it might fly even further, or get you in the face.'));const b=btn(ok?'Ready. Waiting for the others':'I have my bottle','go',()=>{I.m=S.r;act()});b.disabled=ok;P.append(b)}
  else if(S.ph==='fizz'){const done=I.c>=0;h(done?(I.c>=2?'Right in the face!':I.c>0?'Thumb on the cork. Wait for it':'Your bottle stayed shut'):['Thumbs ready','Three','Two','Now! Hold it down'][Math.max(0,beat-1)&&beat>3?3:Math.min(beat,2)]);
    const bar=el('div');bar.id='fizz';bar.append(el('i'));P.append(bar);const b=btn(done?(I.c>=2?'Soaked':'Let go'):'Hold','go pull',null);b.onclick=null;b.disabled=done;b.oncontextmenu=e=>e.preventDefault();
    b.onpointerdown=e=>{e.preventDefault();if(I.c<0)Cork.grip()};b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();if(I.c<0)Cork.grip()}};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')uncork(Cork.letgo())};b.dataset.f='z';P.append(b);if(done)bar.style.setProperty('--p',Math.min(1,I.c))}
  else if(S.ph==='pods'){const ok=I.m===S.r;h('Pop every popper you see');P.append(el('p','','You have twenty seconds. Gold ones count for three. Then you all launch together on zero.'));const b=btn(ok?'Ready. Waiting for the others':'Let the revel begin','go',()=>{I.m=S.r;act()});b.disabled=ok;P.append(b)}
  else if(S.ph==='swarm')P.hidden=true;
  else if(S.ph==='sync'){const y=I.y;h(y==null?'All together, on zero':Math.abs(y)<40?'Dead on the beat!':Math.abs(y)+' ms '+(y<0?'early':'late'));const b=btn(y==null?'Launch':'Launched','go pull',null);b.onclick=null;b.disabled=y!=null;b.onpointerdown=e=>{e.preventDefault();launch()};b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();launch()}};b.dataset.f='l';P.append(b)}
  else if(!after)P.hidden=true;
  else if(S.ph==='revel'){P.hidden=true;C.replaceChildren();const o=Revel.order(S),c=el('div','scrap'),list=el('div','table'),far=Math.max(1,o[0][0].k+o[0][0].b);c.append(el('h3','',Revel.award(S,m)));
    o.forEach(([x,k])=>{const row=el('div','row2'+(k===m?' me':''));row.append(el('b','',S.seats[k].n),el('span','',x.k+' popped'+(x.b?' + '+x.b+' for timing':'')));const u=el('i');u.style.width=Math.max(2,(x.k+x.b)/far*100)+'%';row.append(u);list.append(row)});c.append(list);
    const ys=S.rev.map(x=>x.y).filter(y=>Math.abs(y)<Revel.FAR);if(ys.length>1)c.append(el('p','','You all launched within '+(Math.max(...ys)-Math.min(...ys))+' ms of each other.'));
    if(!window.claude?.use)c.append(btn('Save the picture','keep',()=>Revel.save(S,id).catch(()=>{})));C.append(c,nextUp());if(shown!=='r'+S.r){shown='r'+S.r;C.scrollTop=0}}
  else if(S.ph==='fly'){P.hidden=true;C.replaceChildren();const rank=S.cork.map((c,k)=>[c,k]).sort((a,b)=>b[0].d-a[0].d),top=rank[0][1],mine=S.cork[m],c=el('div','scrap'),far=rank[0][0].d;
    c.append(el('h3','',far<2.5?'Nobody popped a cork':top===m?'Your cork flew the furthest':S.seats[top].n+' popped the furthest'));const list=el('div','table');
    rank.forEach(([x,k],i)=>{const row=el('div','row2'+(k===m?' me':''));row.append(el('b','',S.seats[k].n),el('span','',x.d<2.5?'stayed in the bottle':(x.b?'in the face, ':'')+far10(x.d)));const u=el('i');u.style.width=Math.max(2,x.d/far*100)+'%';row.append(u);list.append(row)});c.append(list);
    let own=0;try{own=+localStorage.getItem('trees-cork')||0;if(mine.d>own&&!mine.b)localStorage.setItem('trees-cork',own=mine.d)}catch{own=Math.max(own,mine.d)}
    if(S.best)c.append(el('p','','Furthest so far: '+S.best.n+', '+far10(S.best.d)+'.'+(own?' Your own best: '+far10(own)+'.':'')));
    c.append(el('p','',mine.b?'Something small is licking your boots.':top===m?'The little folk have voted. They want you to do it again.':'The pixies took yours and will not say where.'));C.append(c);
    C.append(nextUp());if(shown!=='r'+S.r){shown='r'+S.r;C.scrollTop=0;Snd.mood(2)}}
  else{P.hidden=true;C.replaceChildren();const mine=S.res.filter(x=>x.w===m).length;
    if(!mine){const c=el('div','scrap none');c.append(el('h3','','Snapped off short'),el('p','','Nothing in your end but smoke. The others have the riddles.'));C.append(c)}
    S.res.map((x,k)=>[x,k]).sort((a,b)=>(b[0].w===m)-(a[0].w===m)).forEach(([x,k])=>{const p=S.seats[x.w],l=S.seats[other(k,x.w)],me=x.w===m,[q,a]=RIDDLES[x.q],open=Math.max(x.o,me?I.o[k]:0);if(p.bot&&!me)return;
      const c=el('div','scrap');
      if(me){c.append(el('h3','','You beat '+l.n+'. Inside your stick:'),el('p','q',q));if(open>1||C.dataset['a'+S.r+k])c.append(el('p','a',a));const d=el('div','two');
        if(open<1)d.append(btn('Show the others','',()=>{I.o[k]=1;Snd.cue('paper');act()}));
        if(open<2&&!C.dataset['a'+S.r+k])d.append(btn('See the answer','',()=>{C.dataset['a'+S.r+k]=1;Snd.cue('answer');act()}));
        if(open===1)d.append(btn('Show everyone the answer','',()=>{I.o[k]=2;Snd.cue('answer');act()}));
        if(d.children.length)c.append(d)}
      else{c.append(el('h3','',p.n+(open?' asks:':' won a riddle')));if(open)c.append(el('p','q',q));else c.append(el('p','','They can show it to you, or make you beg.'));if(open>1)c.append(el('p','a',a))}
      C.append(c)});
    C.append(nextUp());if(shown!=='r'+S.r){shown='r'+S.r;C.scrollTop=0;if(mine)Snd.cue('paper')}}
  if(focus)document.querySelector(`[data-f="${focus}"]`)?.focus({preventScroll:true})}

/* --- drawing --- */
function geo(){const w=Math.min(W,540),foot=H-Math.max(S&&(S.ph==='menu'||S.ph==='wait')?258:214,H*.25),hy=H*.36,m=Math.max(0,seat()),n=Math.max(1,S?.seats.length||1),ho=Math.min(H*.19,w*.4),hm=Math.min(H*.25,w*.52),X=u=>W/2+w*u,Y=u=>mix(hy,foot,u);
  const g={hy,p:[]},others=n===2?[[X(.21),Y(.45),ho*1.12]]:n===4?[[X(-.32),Y(.44),ho*.96],[X(0),Y(.14),ho*.84],[X(.32),Y(.44),ho*.96]]:[[X(-.3),Y(.36),ho],[X(.3),Y(.36),ho]];
  g.p[m]=[n===2?X(-.2):W/2,foot,hm];others.forEach((p,i)=>{g.p[n===1?i+1:(m+1+i)%n]=p});return g}
function ends(k,g){const m=Math.max(0,seat()),[a,b]=sticks(S.seats.length)[k],pa=g.p[a],pb=g.p[b],hand=(p,q)=>[p[0]+Math.sign(q[0]-p[0]||1)*p[2]*.2,p[1]-p[2]*.33];
  const cx=(pa[0]+pb[0])/2,cy=(pa[1]+pb[1])/2+(a===m||b===m?g.p[m][2]*.04:g.p[m][2]*-.02),l=W<400?34:42,r=[.5,-.35,.2,-.5][k],z=Math.sign(pb[0]-pa[0]||1);
  return[[a,hand(pa,pb),[cx-Math.cos(r)*l*z,cy-Math.sin(r)*l*.5]],[b,hand(pb,pa),[cx+Math.cos(r)*l*z,cy+Math.sin(r)*l*.5]]].map(([s,h,f],e)=>S.ph!=='gather'||S.hold[k*2+e]||(s===seat()&&I.h>>k&1)?h:f)}
function birch(a,b,part,lit,T){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),w=Math.min(15,9+L*.04);g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(dy,dx));
  const seg=(x,y)=>{if(y-x<2)return;g.save();g.beginPath();g.rect(x,-w*2,y-x,w*4);g.clip();
    g.fillStyle='#c99a3e';for(const q of[0,1]){g.save();if(q){g.translate(L,0);g.scale(-1,1)}g.beginPath();g.moveTo(L*.17,0);g.lineTo(-2,-w*.95);g.lineTo(L*.05,-w*.3);g.lineTo(-5,0);g.lineTo(L*.05,w*.3);g.lineTo(-2,w*.95);g.fill();g.restore()}
    g.fillStyle='#f1ece6';g.fillRect(L*.15,-w/2,L*.7,w);g.fillStyle='#b9b2c0';g.fillRect(L*.15,w*.12,L*.7,w*.38);g.fillStyle='#3a2c38';for(let i=0;i<7;i++)g.fillRect(L*(.24+i*.085),-w/2+(i*5%3)*w*.24,L*.035+(i%3)*2,1.8);
    g.fillStyle='#a8442a';[.18,.21,.77,.8].forEach(u=>g.fillRect(L*u,-w*.58,Math.max(2,L*.018),w*1.16));g.restore()};
  if(part==null)seg(-12,L+12);else{seg(-12,L*part-7);seg(L*part+7,L+12);g.fillStyle='#ff9d4a';g.globalAlpha=.6+.4*Math.sin(T*9);[part-7/L,part+7/L].forEach(u=>{g.beginPath();g.arc(L*u,0,w*.42,0,7);g.fill()});g.globalAlpha=1}
  if(lit){g.strokeStyle='#ffd98a';g.lineWidth=2.5;g.globalAlpha=.55+.45*Math.sin(T*5);g.beginPath();g.roundRect?.(-10,-w,L+20,w*2,w);g.stroke();g.globalAlpha=1}g.restore()}
function clockface(b,left){const p=S?.ph,word={menu:'Choose in ',gather:'Pull starts in ',cork:'Corks pop in ',pods:'Revel in ',swarm:'Time '}[p],go=!!word,txt=left<0||left>LAST?'':(word||'Next round in ')+left,ck=$('count');if(ck.textContent!==txt){ck.textContent=txt;ck.hidden=!txt;ck.classList.toggle('soon',go&&left<6);if(go&&left<6&&left>0)Snd.cue('tick')}}
function draw(T){if(S&&['cork','fizz','fly'].includes(S.ph))return corks(T);if(S&&['pods','swarm','sync','revel'].includes(S.ph))return revels(T);const G=geo(),t=clock()-phaseAt,cnt=S?.ph==='count',b=S?.ph==='bang',m=seat(),me=Math.max(0,m);
  if(cnt){const n=BEATS.filter(x=>t>=x).length;if(n>beatN){beatN=n;Snd.cue(n===3?'beat3':'beat');navigator.vibrate?.(n===3?60:25)}ui();if(t>BEATS[2]+LATE&&I.p<0&&m>=0){I.p=0;pulledAt=clock();act()}}else if(b&&t<2.2)ui();
  const beat=cnt?Math.max(0,...BEATS.map(x=>t>=x?1-(t-x)*2.6:0)):0;
  g.save();if(beat&&!still)g.translate(0,Math.sin(t*60)*beat*3);
  forest(T,{hy:.36,lean:cnt?.3+t*.09:.12,eyes:cnt||b&&t<4?99:0,moon:cnt||b?1:span(T%11,2,2.8)*(1-span(T%11,9,9.6)),mx:0,my:.155,mr:52,out:.3});
  // a spiral trodden into the snow
  g.save();g.translate(W/2,mix(G.hy*1,G.p[me][1],.6));g.scale(1,.36);spiral(0,0,Math.min(W*.44,230),'#aab2c8',5);g.restore();
  Cork.stroll(T,G);
  const N=S?.seats.length||1,ST=sticks(N),order=N===4?[(me+2)%4,(me+1)%4,(me+3)%4,me]:N===3?[(me+1)%3,(me+2)%3,me]:N===2?[1-me,me]:[1,2,0];
  for(const k of order){const[x,y,h]=G.p[k],p=S?.seats[k];
    if(!p){if(S&&k)stone(x,y,h*.5,h*.27,k%2);continue}
    const pulling=cnt&&(p.id===id?pulledAt:t>BEATS[2]+.1),sway=Math.sin(T*1.6+k*2)*.02,back=pulling?.16*Math.sign(x-W/2||.0):0,won=b&&S.res.some(r=>r.w===k),jump=won&&t<3?Math.abs(Math.sin(t*7))*h*.12*(1-t/3):0;
    shadow(x,y,h*.24);g.globalAlpha=1;figure(x+(pulling&&k===me?Math.sin(T*50)*2:0),y-jump+(pulling&&k===me?h*.05:0),h,sway+back,p.bot?.72:1,p.w)}
  if(S&&S.ph!=='wait'&&S.ph!=='menu'&&N>1){if(!E||E.length!==ST.length)E=ST.map((_,k)=>ends(k,G).map(p=>[...p]));
    [...ST.keys()].sort((a,b)=>ST[a].includes(me)-ST[b].includes(me)).forEach(k=>{const goal=ends(k,G);E[k].forEach((p,e)=>{p[0]+=(goal[e][0]-p[0])*.2;p[1]+=(goal[e][1]-p[1])*.2});
      const mine=ST[k].includes(m);birch(E[k][0],E[k][1],b?(S.res[k].w===ST[k][0]?.74:.26):null,mine&&S.ph==='gather'&&!(I.h>>k&1),T)})}
  g.textAlign='center';g.textBaseline='top';
  for(const k of order){const[x,y,h]=G.p[k],p=S?.seats[k];if(!p)continue;const f=k===me?26:22;g.font=`500 ${f}px Grenze,Georgia,serif`;g.fillStyle='#17141f';g.fillText(p.id===id?p.n+' (you)':p.n,x,y+5);
    if(p.bot){g.font='500 15px Grenze,serif';g.fillStyle='#4d4a66';g.fillText('spirit',x,y+5+f)}
    const n=Math.min(p.win,9);for(let i=0;i<n;i++){const sx=x+(i-(n-1)/2)*11,sy=y+f+(p.bot?26:12);g.fillStyle='#d8542f';g.beginPath();g.moveTo(sx,sy-6);g.quadraticCurveTo(sx+6,sy+4,sx,sy+6);g.quadraticCurveTo(sx-6,sy+4,sx,sy-6);g.fill()}}
  g.restore();
  if(b&&t<1.6){const won=S.res.some(r=>r.w===m);if(won&&!still){const k=S.res.findIndex(r=>r.w===m),[p,q]=ends(k,G),x=(p[0]+q[0])/2,y=(p[1]+q[1])/2,u=cl(t/1.3),R=Math.hypot(W,H)*ease(cl(t/.35));g.globalAlpha=(1-u)**1.3;g.fillStyle='#fff1c4';g.beginPath();for(let i=0;i<36;i++){const a=i/36*6.283+.1,r=R*(i%2?.35:1);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill();g.fillStyle='#f0a44e';g.beginPath();for(let i=0;i<28;i++){const a=i/28*6.283+t*.4,r=R*(i%2?.2:.6);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill();g.globalAlpha=1}}
  if(b&&t<2.4)for(const s of sparks){const a=1-t/s.l;if(a<=0)continue;const x=s.x+s.vx*t*(1-t*.2),y=s.y+s.vy*t+170*t*t;g.globalAlpha=a;g.fillStyle=s.c;g.save();g.translate(x,y);g.rotate(t*7+s.vx);if(s.s)g.fillRect(-s.r*3,-1,s.r*6,2.5);else g.fillRect(-s.r,-s.r,s.r*2,s.r*2);g.restore()}
  g.globalAlpha=1;flakes(T,1.3);
  clockface(b,S&&(S.ph==='gather'||S.ph==='menu'||b&&t>1.9)?Math.max(0,Math.ceil(due-clock())):-1);
  const v=1-(clock()-t0)/1.1;if(v>0){g.globalAlpha=cl(v);g.fillStyle='#fff0c4';g.fillRect(0,0,W,H);g.globalAlpha=1}}
function corks(T){const t=age(),m=seat();if(S.ph==='fizz'){const p=Cork.squeeze(t,m>=0&&I.c<0);if(p!==null)uncork(p)}
  Cork.draw(T,S,t,id,peers,I.c);ui();clockface(0,S.ph==='cork'||S.ph==='fly'&&t>Cork.over(S.cork)+2.6?Math.max(0,Math.ceil(due-clock())):-1)}
addEventListener('pointerup',()=>{if(Cork.holding&&S?.ph==='fizz')uncork(Cork.letgo())});
for(const e of['pointercancel','blur'])addEventListener(e,()=>{if(Cork.holding)Cork.slip()});
let told=0,toldK=0;
function revels(T){const t=age(),m=seat();
  if(S.ph==='pods')Revel.idle(T,S,id);
  else if(S.ph==='swarm'){Revel.swarm(T,S,t,id,peers);if(m>=0){I.k=Revel.k;if(I.k!==toldK&&clock()-told>.6){told=clock();toldK=I.k;say()}}}
  else if(S.ph==='sync')Revel.sync(T,S,t,id,peers,I.y);
  else Revel.party(T,S,t,id);
  ui();clockface(0,S.ph==='pods'||S.ph==='revel'&&t>Revel.SHOW?Math.max(0,Math.ceil(due-clock())):S.ph==='swarm'&&t>Revel.GO?Math.max(0,Math.ceil(Revel.GO+Revel.LEN-t)):-1)}
window.Revel_beast=Revel.beast;
// touching a stick on the ground works as well as the buttons; so does dragging down to pull
let down=null;cv.addEventListener('pointerdown',e=>{if(mode!=='ring'||!S)return;if(S.ph==='swarm'){if(seat()>=0)Revel.tap(e.clientX,e.clientY,age());return}if(S.ph==='sync')return launch();if(Cork.pet(e.clientX,e.clientY))return;down=e.clientY;if(S.ph!=='gather'||!E)return;let best=46,hit=-1;for(const k of mySticks()){const[a,b]=E[k],dx=b[0]-a[0],dy=b[1]-a[1],u=cl(((e.clientX-a[0])*dx+(e.clientY-a[1])*dy)/(dx*dx+dy*dy||1)),d=Math.hypot(e.clientX-a[0]-dx*u,e.clientY-a[1]-dy*u);if(d<best){best=d;hit=k}}if(hit>=0)hold(hit)});
addEventListener('pointermove',e=>{if(down!==null&&mode==='ring'&&e.clientY-down>45){down=null;pull()}});addEventListener('pointerup',()=>{down=null});

/* --- signing on --- */
const box=$('nick');const roll=()=>{let n;do n=rand(NAMES);while(n===box.value);box.value=n};
try{box.value=clean(localStorage.getItem('trees-nick'))}catch{}if(!box.value)roll();
$('reroll').onclick=()=>{roll();Snd.pick(62)};box.onfocus=()=>box.select();box.oninput=()=>{const c=clean(box.value);if(c!==box.value)box.value=c};
$('sign').onsubmit=e=>{e.preventDefault();nick=clean(box.value);if(!nick){roll();nick=box.value}try{localStorage.setItem('trees-nick',nick)}catch{}box.blur();want=+e.submitter?.value||0;enter()};
function enter(){CAST.forEach((_,i)=>heroImg(i));Snd.start();Snd.cue('through');Snd.mood(3);show('ring');t0=clock();
  if(!live){live=true;joined=lastTick=Date.now();peers[id]={id,j:joined,s:joined};Link.start(hear);say()}awake();uiKey='';ui()}
return{draw,get state(){return S},get intent(){return I}}
})();
window.Ring_state=()=>Ring.state?.ph;
