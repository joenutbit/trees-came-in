/* ---------- The link between phones ----------
   Everyone who opens the same address lands in the same circle. Nobody signs in to anything.
   On your own site, messages travel through two free public relays at once (if one is down the other carries on).
   Only three-letter names and stick pulls are ever sent. Inside a Claude artifact it uses the artifact's own live room. */
const CIRCLE='tn-5b81e0c94d7a';   // change this and you have a brand new, separate circle
const RELAYS=window.TEST_RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const Link=(()=>{
let hear=()=>{},room=null,n=Date.now()%1e9;const me=Math.random().toString(36).slice(2,10),seen={},socks=[];
const extra=(new URLSearchParams(location.search).get('ring')||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,20);
const topic='trees-came-in/2/'+CIRCLE+(extra?'-'+extra:'');
function take(m){if(!m||typeof m!=='object'||m.k===me||typeof m.k!=='string'||typeof m.n!=='number')return;if(m.n<=(seen[m.k]||0))return;seen[m.k]=m.n;hear(m.d)}
// a very small MQTT client: connect, subscribe, publish, ping
const enc=new TextEncoder(),dec=new TextDecoder();
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pkt=(h,b)=>{let l=b.length;const v=[];do{let x=l%128;l=l/128|0;if(l)x|=128;v.push(x)}while(l);return new Uint8Array([h,...v,...b])};
function relay(url){const R={up:false,ws:null};let wait=1000,buf=new Uint8Array(0),ping,stale,again;
  const open=()=>{let ws;try{ws=new WebSocket(url,'mqtt')}catch{return}R.ws=ws;ws.binaryType='arraybuffer';buf=new Uint8Array(0);
    const alive=()=>{clearTimeout(stale);stale=setTimeout(()=>ws.close(),45000)};alive();
    ws.onopen=()=>ws.send(pkt(0x10,[...str('MQTT'),4,2,0,40,...str('trees'+me+Math.random().toString(36).slice(2,6))]));
    ws.onmessage=e=>{alive();const a=new Uint8Array(e.data),j=new Uint8Array(buf.length+a.length);j.set(buf);j.set(a,buf.length);buf=j;
      for(;;){if(buf.length<2)return;let len=0,m=1,i=1,x;do{if(i>=buf.length)return;x=buf[i++];len+=(x&127)*m;m*=128}while(x&128);if(buf.length<i+len)return;
        const type=buf[0]>>4,b=buf.slice(i,i+len);buf=buf.slice(i+len);
        if(type===2){if(b[1])return ws.close();ws.send(pkt(0x82,[0,1,...str(topic),0]))}
        if(type===9){R.up=true;wait=1000;clearInterval(ping);ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xc0,0])),18000);Link.onup()}
        if(type===3){const tl=b[0]<<8|b[1];try{take(JSON.parse(dec.decode(b.slice(2+tl))))}catch{}}}};
    ws.onclose=()=>{R.up=false;clearInterval(ping);clearTimeout(stale);again=setTimeout(open,wait+Math.random()*500);wait=Math.min(wait*1.7,8000)};ws.onerror=()=>{}};
  R.kick=()=>{const o=R.ws;if(o){o.onopen=o.onmessage=o.onclose=o.onerror=null;try{o.close()}catch{}}R.up=false;clearInterval(ping);clearTimeout(stale);clearTimeout(again);wait=1000;open()}; // a sleeping phone's line is often dead without knowing it
  R.send=t=>R.up&&R.ws.readyState===1&&R.ws.send(pkt(0x30,[...str(topic),...enc.encode(t)]));R.open=open;return R}
let started=false;
return{me,onup(){},wake(){socks.forEach(s=>s.kick());if(room?.connected())Link.onup()},
 async start(fn){hear=fn;if(started)return;started=true;
  if(window.claude?.use){const r=await window.claude.use('room').catch(()=>null);if(r){room=r;r.on('ring',m=>{if(!m.sameTab)take(m.data)},()=>{room=null});r.onConnection(c=>c&&Link.onup(),()=>{})}return}
  RELAYS.forEach(u=>{const R=relay(u);socks.push(R);R.open()})},
 up:()=>room?room.connected():socks.some(s=>s.up),
 send(d){const m={k:me,n:++n,d};if(room)room.emit('ring',m).catch(()=>{});else if(socks.length){const t=JSON.stringify(m);socks.forEach(s=>s.send(t))}}
}})();
