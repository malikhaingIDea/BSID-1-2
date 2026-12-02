/* Partner Randomizer: Boxing + Roulette. Lives inside the Partners tab (toggle: Teams | Randomizer).
   Face photos are cropped to 160px and kept on THIS device only (localStorage). Cached by sw.js. */
(function(){
if(window.__bwRz)return;window.__bwRz=1;
const panel=document.querySelector('[data-panel="partners"]');if(!panel)return;
const $=(s,r=panel)=>r.querySelector(s);
const ls=(k,d)=>{try{const v=localStorage.getItem('bw_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem('bw_'+k,JSON.stringify(v))}catch(e){}};
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sur=n=>{const i=n.indexOf(',');return(i>0?n.slice(0,i):n.trim().split(/\s+/).pop()).trim();};
const disp=n=>{const i=n.indexOf(', ');return i>0?n.slice(i+2)+' '+n.slice(0,i):n;};
const hue=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return h;};
const col=n=>'hsl('+hue(n)+' 42% 38%)';
const rnd=Math.random;

/* ---------- sound (synthesized, no files). Follows the nav bar speaker button. ---------- */
let AC=null;
const soundOn=()=>{const b=document.getElementById('sndBtn');return!b||b.getAttribute('aria-pressed')!=='false';};
function ac(){
  if(!soundOn())return null;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){return null;}
  return AC;
}
function tone(f,d,type,v,to,at){
  const a=ac();if(!a)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(v||.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);
}
function noise(d,v,at){
  const a=ac();if(!a)return;const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);
  for(let i=0;i<n;i++)c[i]=(rnd()*2-1)*(1-i/n);
  const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v||.1;s.connect(g);g.connect(a.destination);s.start(a.currentTime+(at||0));
}
const SFX={
  bell(){[0,.35].forEach(t=>{tone(880,.9,'sine',.12,null,t);tone(1760,.6,'sine',.05,null,t);});},
  thud(){tone(140,.12,'sine',.16,50);noise(.06,.07);},
  crack(){tone(90,.3,'sawtooth',.14,30);noise(.18,.16);tone(1200,.1,'square',.05,300);},
  whoosh(){noise(.45,.1);tone(500,.4,'sine',.05,120);},
  tick(p){tone(900+(p||0)*500,.04,'square',.04);},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,.28,'square',.07,null,i*.12));tone(1047,.6,'triangle',.08,null,.5);}
};
const sfx=(n,a)=>{try{SFX[n](a)}catch(e){}};

const S=Object.assign({mode:'box',off:[],custom:[],win:1,cap:10,spd:1,chaos:true,rm:true,title:'Who is my partner?'},ls('rz',{}));
const save=()=>sv('rz',S);
const FACES=ls('faces',{}),IM={};
const img=n=>{const u=FACES[n];if(!u)return null;let i=IM[n];if(!i||i.src!==u){i=IM[n]=new Image();i.src=u;}return i.complete&&i.naturalWidth?i:null;};
const rosterAll=()=>{const b=window.BW_PARTNERS;return(b&&b.roster)||(window.BLOCKWALL&&window.BLOCKWALL.roster)||[];};
const all=()=>{const r=rosterAll();return[...r,...S.custom.filter(c=>!r.includes(c))];};
const pool=()=>all().filter(n=>!S.off.includes(n));

/* ---------- styles ---------- */
const st=document.createElement('style');
st.textContent=`
.rz-switch{display:inline-flex;border:1.5px solid var(--ink);border-radius:8px;overflow:hidden;margin:2px 0 14px;box-shadow:3px 3px 0 var(--ink)}
.rz-switch button{border:0;background:var(--paper);padding:9px 16px;font:600 .82rem var(--mono);cursor:pointer;color:var(--ink)}
.rz-switch button+button{border-left:1.5px solid var(--ink)}
.rz-switch button[aria-pressed="true"]{background:var(--maroon);color:#fff}
.ptab.rz-on>:not(.section-title):not(.rz-switch):not(#rz){display:none!important}
#rz[hidden]{display:none}
.rz-modes{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.rz-modes .field{flex:1 1 200px;max-width:360px}
.rz-modes .btn[aria-pressed="true"]{background:var(--maroon);color:#fff}
.rz-grid{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
@media(min-width:900px){.rz-grid{grid-template-columns:320px minmax(0,1fr);align-items:start}}
.rz-side,.rz-stage{position:relative;background:var(--paper);border:1.5px solid var(--ink);border-radius:10px;box-shadow:4px 4px 0 var(--ink);padding:14px;min-width:0}
.rz-side h3{margin:0 0 6px;font:700 1rem var(--display)}.rz-side h3 small{font:600 .72rem var(--mono);color:var(--muted)}
.rz-quick{display:flex;gap:6px;flex-wrap:wrap}.rz-quick button,.rz-add button{border:1.5px solid var(--ink);background:var(--board);border-radius:6px;padding:5px 10px;font:600 .74rem var(--mono);cursor:pointer}
.rz-chips{display:flex;flex-wrap:wrap;gap:6px;max-height:280px;overflow:auto;margin:10px 0;padding:2px}
.rz-chip{display:inline-flex;align-items:center;gap:4px;border:1.5px solid var(--ink);border-radius:999px;padding:2px 4px 2px 3px;background:#fffdf7;cursor:pointer;font-size:.8rem;user-select:none}
.rz-chip[aria-pressed="false"]{opacity:.38;background:transparent}
.rz-chip .av{width:26px;height:26px;border-radius:50%;background:var(--c) center/cover;color:#fff;display:grid;place-items:center;font:700 .7rem var(--mono);font-style:normal;flex:none}
.rz-chip button{border:0;background:none;cursor:pointer;padding:2px;font-size:.78rem;line-height:1}
.rz-add{display:flex;gap:6px;margin-bottom:12px}.rz-add .field{flex:1;min-width:0}
.rz-opts{display:grid;gap:8px;font-size:.84rem}.rz-opts label{display:flex;justify-content:space-between;align-items:center;gap:8px}
.rz-opts select{border:1.5px solid var(--ink);border-radius:6px;background:#fffdf7;padding:4px 6px;font:600 .8rem var(--mono)}
.rz-note{font-size:.74rem;color:var(--muted);margin:8px 0 0}
.rz-cvw{width:100%;display:flex;justify-content:center}.rz-cvw canvas{display:block;border-radius:8px;max-width:100%;touch-action:manipulation}
.rz-hud{font:600 .78rem var(--mono);color:var(--muted);text-align:center;margin:8px 0 0;min-height:1.2em}
.rz-bar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0}
.rz-hist{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:.82rem}
.rz-hist span{background:var(--accent-soft,#e7dcc0);border:1.5px solid var(--ink);border-radius:999px;padding:3px 10px;font-weight:600}
.rz-win{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:rgba(44,52,64,.6);border-radius:10px;padding:12px}
.rz-win[hidden]{display:none}
.rz-wc{background:var(--paper);border:2px solid var(--ink);border-radius:12px;box-shadow:6px 6px 0 var(--ink);padding:18px 22px;text-align:center;max-width:92%;animation:rzPop .35s}
@keyframes rzPop{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}
.rz-wc small{display:block;font:600 .72rem var(--mono);letter-spacing:.12em;text-transform:uppercase;color:var(--rust)}
.rz-wl{display:flex;gap:16px;justify-content:center;flex-wrap:wrap;margin:12px 0}
.rz-wl div{display:flex;flex-direction:column;align-items:center;gap:4px}
.rz-wl .av{width:96px;height:96px;border-radius:50%;border:3px solid var(--ink);background:var(--c) center/cover;color:#fff;display:grid;place-items:center;font:700 2.2rem var(--display)}
.rz-wl b{font:700 1.5rem var(--display);color:var(--maroon)}.rz-wl i{font-style:normal;font-size:.8rem;color:var(--muted)}
`;
document.head.appendChild(st);

/* ---------- Roulette ---------- */
function Wheel(cv,names,o){
  const ctx=cv.getContext('2d'),n=names.length;let ang=0,raf=0,spin=0,win=-1,sz,dpr,lastI=-1;
  const api={done:false,stop(){cancelAnimationFrame(raf);raf=0;},start};
  const WC=['#a3452b','#4f677d','#3f7a5c','#c78100','#6b2b3a','#b99b6b'];
  function size(){sz=Math.max(260,Math.min(cv.parentElement.clientWidth||320,560));dpr=Math.min(2,devicePixelRatio||1);cv.style.width=sz+'px';cv.style.height=sz+'px';cv.width=sz*dpr;cv.height=sz*dpr;}
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,sz,sz);
    const c=sz/2,r=sz/2-16,sl=Math.PI*2/n;
    for(let i=0;i<n;i++){
      const a=ang+i*sl;let k=i%WC.length;if(i===n-1&&k===0)k=3;
      ctx.beginPath();ctx.moveTo(c,c);ctx.arc(c,c,r,a,a+sl);ctx.closePath();ctx.fillStyle=WC[k];ctx.fill();
      ctx.strokeStyle=i===win&&!spin?'#fff':'#2c3440';ctx.lineWidth=i===win&&!spin?5:2;ctx.stroke();
      const t=sur(names[i]);let fs=Math.min(18,Math.max(7,sl*r*.45));
      ctx.save();ctx.translate(c,c);ctx.rotate(a+sl/2);ctx.textAlign='right';ctx.textBaseline='middle';
      ctx.font='700 '+fs+'px sans-serif';const mw=ctx.measureText(t).width,lim=r*.62;
      if(mw>lim){fs=Math.max(7,fs*lim/mw);ctx.font='700 '+fs+'px sans-serif';}
      ctx.fillStyle='#fff';ctx.fillText(t,r-10,0);ctx.restore();
    }
    ctx.beginPath();ctx.arc(c,c,22,0,7);ctx.fillStyle='#f8f3e7';ctx.fill();ctx.strokeStyle='#2c3440';ctx.lineWidth=3;ctx.stroke();
    ctx.font='20px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🎲',c,c+1);
    ctx.beginPath();ctx.moveTo(c-14,2);ctx.lineTo(c+14,2);ctx.lineTo(c,32);ctx.closePath();ctx.fillStyle='#d23b3b';ctx.fill();ctx.strokeStyle='#2c3440';ctx.lineWidth=2;ctx.stroke();
  }
  function start(){
    if(spin||n<2)return;
    win=Math.floor(rnd()*n);const sl=Math.PI*2/n,jit=(rnd()-.5)*.7,TAU=Math.PI*2;
    const fin=1.5*Math.PI-(win+.5+jit)*sl,d=((fin-ang)%TAU+TAU)%TAU,total=d+TAU*(5+Math.floor(rnd()*3));
    const a0=ang,t0=performance.now(),dur=5000;spin=1;
    (function f(now){
      const t=Math.min(1,(now-t0)/dur);ang=a0+total*(1-Math.pow(1-t,4));draw();
      const ci=Math.floor((((1.5*Math.PI-ang)%TAU)+TAU)%TAU/sl);if(ci!==lastI){lastI=ci;sfx('tick',t);}
      if(t<1)raf=requestAnimationFrame(f);else{spin=0;api.done=true;draw();sfx('win');o.onWin([names[win]]);}
    })(t0);
  }
  size();draw();return api;
}

/* ---------- Boxing ---------- */
function Box(cv,names,o){
  const ctx=cv.getContext('2d'),cap=Math.min(o.cap,names.length),LC={};
  let lt=-9,W,H,dpr,ring,R,fs=[],q=[],outs=[],ps=[],pops=[],state='idle',entry=0,raf=0,tick=0,t0=0;
  const api={done:false,stop(){cancelAnimationFrame(raf);raf=0;},start(){state='fight';sfx('bell');}};
  function size(){
    W=Math.max(260,cv.parentElement.clientWidth||320);dpr=Math.min(2,devicePixelRatio||1);
    H=Math.round(Math.min(Math.max(W*.85,320),Math.max(320,innerHeight*.62)));
    cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*dpr;cv.height=H*dpr;
    ring={x:W*.05,y:H*.08,w:W*.9,h:H*.84};
    R=Math.max(16,Math.min(34,Math.sqrt(ring.w*ring.h/Math.max(cap,2))*.25));
  }
  const mk=n=>({n,x:0,y:0,vx:0,vy:0,hp:100,cd:20+rnd()*40,ph:rnd()*6,face:rnd()<.5?1:-1,pun:0,hit:0,t:null,tc:0,col:col(n)});
  const place=f=>{f.x=ring.x+R+rnd()*(ring.w-2*R);f.y=ring.y+4*R+rnd()*Math.max(1,ring.h-4*R-8);};
  const d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  function burst(x,y,c,n,s){for(let i=0;i<n;i++){const a=rnd()*7;ps.push({x,y,vx:Math.cos(a)*s*rnd(),vy:Math.sin(a)*s*rnd()-1,l:30+rnd()*25,c});}}
  function pop(t,x,y){pops.push({t,x,y,l:60});}
  function init(){const order=[...names].sort(()=>rnd()-.5);fs=order.slice(0,cap).map(mk);q=order.slice(cap);fs.forEach(place);}
  function step(){
    const sp=o.spd;
    if(q.length&&fs.length<cap){entry-=sp;if(entry<=0){const f=mk(q.shift());f.x=rnd()<.5?ring.x+R:ring.x+ring.w-R;f.y=ring.y+ring.h-6;fs.push(f);entry=30;pop('Next fighter!',f.x,f.y-4*R);}}
    for(const f of fs){
      f.cd-=sp;f.pun=Math.max(0,f.pun-sp);f.hit=Math.max(0,f.hit-sp);f.tc-=sp;
      if(!f.t||f.t.hp<=0||f.tc<=0||!fs.includes(f.t)){
        const e=fs.filter(x=>x!==f).sort((a,b)=>d2(f,a)-d2(f,b)).slice(0,3);f.t=e[Math.floor(rnd()*e.length)]||null;f.tc=50+rnd()*70;
      }
      if(f.t){
        const dx=f.t.x-f.x,dy=f.t.y-f.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;f.face=dx>=0?1:-1;
        if(d>R*2.2){f.vx+=ux*.35*sp;f.vy+=uy*.35*sp;}
        else if(f.cd<=0){
          f.pun=14;f.cd=26+rnd()*34;let dmg=5+rnd()*9;const crit=o.chaos&&rnd()<.07;if(crit)dmg*=2.8;
          f.t.hp-=dmg;f.t.vx+=ux*(2.5+dmg*.25);f.t.vy+=uy*(1+dmg*.1);f.t.hit=12;
          burst(f.t.x,f.t.y-3*R,'#f2b24a',crit?16:6,crit?6:3.5);if(crit){pop('KO PUNCH!',f.t.x,f.t.y-4.6*R);sfx('crack');}else if(tick-lt>2){lt=tick;sfx('thud');}
        }
      }
      f.vx*=.86;f.vy*=.86;f.x+=f.vx*sp;f.y+=f.vy*sp;f.ph+=Math.hypot(f.vx,f.vy)*.14;
    }
    for(let i=0;i<fs.length;i++)for(let j=i+1;j<fs.length;j++){
      const a=fs[i],b=fs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=R*1.5;
      if(d<m){const p=(m-d)/2*.5,ux=dx/d,uy=dy/d;a.x-=ux*p;a.y-=uy*p;b.x+=ux*p;b.y+=uy*p;}
    }
    for(const f of fs){f.x=Math.max(ring.x+R,Math.min(ring.x+ring.w-R,f.x));f.y=Math.max(ring.y+4*R,Math.min(ring.y+ring.h-4,f.y));}
    const dead=fs.filter(f=>f.hp<=0).sort((a,b)=>a.hp-b.hp);
    for(const f of dead){
      if(fs.length+q.length<=o.win){f.hp=1;continue;}
      fs.splice(fs.indexOf(f),1);const cx=ring.x+ring.w/2,dir=f.x>=cx?1:-1;
      outs.push(Object.assign(f,{vx:dir*(4+rnd()*3),vy:-9-rnd()*3,rot:0,vr:dir*(.2+rnd()*.2),life:70}));
      burst(f.x,f.y-3*R,'#fff',14,5);pop(sur(f.n)+' is out!',W/2,ring.y+14);sfx('whoosh');
    }
    if(fs.length+q.length<=o.win){
      state='done';api.done=true;const w=[...fs.map(f=>f.n),...q];fs.forEach(f=>{f.pun=0;});
      for(let i=0;i<90;i++)ps.push({x:rnd()*W,y:-10-rnd()*H*.4,vx:(rnd()-.5)*2,vy:1+rnd()*3,l:140+rnd()*80,c:['#d23b3b','#f2b24a','#3f7a5c','#4f677d','#fff'][i%5]});
      sfx('win');setTimeout(()=>o.onWin(w),700);
    }
  }
  function head(f){
    const key=f.n+'|'+R;let L=LC[key];
    if(!L){
      const w=sur(f.n).split(/\s+/),h=Math.ceil(w.length/2),lines=w.length>2?[w.slice(0,h).join(' '),w.slice(h).join(' ')]:w;
      ctx.font='700 100px sans-serif';const mw=Math.max(...lines.map(l=>ctx.measureText(l).width))/100;
      L=LC[key]={lines,fs:Math.max(6,Math.min(R*.7,R*1.7/mw,R*1.5/lines.length/1.1))};
    }
    return L;
  }
  function drawF(f,win){
    const sw=Math.max(2.5,R*.13),leg=R,tor=R*1.1,hipY=-leg,neckY=hipY-tor,hy=neckY-R*.9,s=f.face;
    const bob=win?-Math.abs(Math.sin(tick*.12+f.ph))*R*.6:0;
    ctx.save();ctx.translate(f.x+(f.hit>0?(rnd()-.5)*4:0),f.y+bob);
    if(f.rot){ctx.translate(0,-2*R);ctx.rotate(f.rot);ctx.translate(0,2*R);}
    ctx.fillStyle='rgba(0,0,0,.14)';ctx.beginPath();ctx.ellipse(0,2,R*.9,R*.25,0,0,7);ctx.fill();
    ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=f.col;ctx.lineWidth=sw;
    const sx=Math.sin(f.ph)*R*.6,lift=Math.max(0,Math.cos(f.ph))*R*.25;
    ctx.beginPath();ctx.moveTo(0,hipY);ctx.lineTo(sx,-lift);ctx.moveTo(0,hipY);ctx.lineTo(-sx,-Math.max(0,-Math.cos(f.ph))*R*.25);
    ctx.moveTo(0,hipY);ctx.lineTo(0,neckY);
    const shY=neckY+R*.35,ext=f.pun>0?Math.sin((1-f.pun/14)*Math.PI):0;
    const hx=win?s*R*.5:s*(R*.9+R*1.3*ext),hyy=win?shY-R*1.2:shY+R*.05,gx=s*R*.5,gy=shY+R*.4;
    ctx.moveTo(0,shY);ctx.lineTo(hx,hyy);ctx.moveTo(0,shY);ctx.lineTo(gx,gy);ctx.stroke();
    ctx.fillStyle='#c0392b';ctx.strokeStyle='#2c3440';ctx.lineWidth=1.5;
    for(const[x,y]of[[hx,hyy],[gx,gy]]){ctx.beginPath();ctx.arc(x,y,R*.3,0,7);ctx.fill();ctx.stroke();}
    ctx.beginPath();ctx.arc(0,hy,R,0,7);ctx.fillStyle=f.hit>0?'#ffd9cf':'#fff6e4';ctx.fill();
    const im=img(f.n);
    if(im){ctx.save();ctx.clip();const sc=Math.min(im.naturalWidth,im.naturalHeight);ctx.drawImage(im,(im.naturalWidth-sc)/2,(im.naturalHeight-sc)/2,sc,sc,-R,hy-R,2*R,2*R);ctx.restore();}
    ctx.beginPath();ctx.arc(0,hy,R,0,7);ctx.strokeStyle=f.hit>0?'#d23b3b':'#2c3440';ctx.lineWidth=Math.max(2,sw*.8);ctx.stroke();
    if(!im){const L=head(f);ctx.font='700 '+L.fs+'px sans-serif';ctx.fillStyle='#2c3440';ctx.textAlign='center';ctx.textBaseline='middle';L.lines.forEach((l,i)=>ctx.fillText(l,0,hy+(i-(L.lines.length-1)/2)*L.fs*1.05));}
    else{const t=sur(f.n),fz=Math.max(9,Math.min(13,R*.45));ctx.font='700 '+fz+'px sans-serif';const tw=ctx.measureText(t).width+8;
      ctx.fillStyle='rgba(248,243,231,.92)';ctx.fillRect(-tw/2,5,tw,fz+4);ctx.fillStyle='#2c3440';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(t,0,7);}
    if(!f.rot&&!win&&state==='fight'){const bw=R*1.6,by=hy-R-9;ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-bw/2,by,bw,5);ctx.fillStyle=f.hp>50?'#3f7a5c':f.hp>25?'#c78100':'#d23b3b';ctx.fillRect(-bw/2,by,bw*Math.max(0,f.hp)/100,5);}
    ctx.restore();
  }
  function frame(){
    raf=requestAnimationFrame(frame);
    if(!cv.offsetParent)return;
    tick++;
    if(state==='fight')step();
    for(const f of outs){f.x+=f.vx;f.y+=f.vy;f.vy+=.55;f.rot+=f.vr;f.life--;}
    outs=outs.filter(f=>f.life>0);
    ps=ps.filter(p=>p.l>0);for(const p of ps){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;p.l--;}
    pops=pops.filter(p=>p.l>0);for(const p of pops){p.y-=.5;p.l--;}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#ece3d0';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#e0d2ad';ctx.fillRect(ring.x,ring.y,ring.w,ring.h);
    ctx.strokeStyle='#d9c7a0';ctx.lineWidth=1;for(let x=ring.x;x<ring.x+ring.w;x+=40){ctx.beginPath();ctx.moveTo(x,ring.y);ctx.lineTo(x,ring.y+ring.h);ctx.stroke();}
    [['#b23a3a',5],['#f6f0e0',3],['#4f677d',5]].forEach((r,i)=>{ctx.strokeStyle=r[0];ctx.lineWidth=r[1];ctx.strokeRect(ring.x-i*3,ring.y-i*3,ring.w+i*6,ring.h+i*6);});
    ctx.fillStyle='#2c3440';for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]]){ctx.beginPath();ctx.arc(ring.x+x*ring.w,ring.y+y*ring.h,8,0,7);ctx.fill();}
    const win=state==='done';
    [...fs].sort((a,b)=>a.y-b.y).forEach(f=>drawF(f,win));
    ctx.globalAlpha=.85;outs.forEach(f=>drawF(f,false));ctx.globalAlpha=1;
    for(const p of ps){ctx.globalAlpha=Math.min(1,p.l/25);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,5,5);}ctx.globalAlpha=1;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    for(const p of pops){ctx.globalAlpha=Math.min(1,p.l/20);ctx.font='700 '+Math.max(14,R*.7)+'px sans-serif';ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeText(p.t,p.x,p.y);ctx.fillStyle='#a3452b';ctx.fillText(p.t,p.x,p.y);}ctx.globalAlpha=1;
    if(!(tick%8))o.onHud(state==='idle'?'Ready: '+names.length+' fighters ('+cap+' in the ring at a time)':win?'We have a winner!':'In ring '+fs.length+' · Waiting '+q.length+' · Knocked out '+(names.length-fs.length-q.length));
  }
  size();init();frame();return api;
}

/* ---------- UI ---------- */
const sw=document.createElement('div');sw.className='rz-switch';
sw.innerHTML='<button type="button" data-v="teams" aria-pressed="true">👥 Teams</button><button type="button" data-v="rz" aria-pressed="false">🎲 Randomizer</button>';
const rz=document.createElement('div');rz.id='rz';rz.hidden=true;
const h2=$('.section-title');if(h2)h2.after(sw);else panel.prepend(sw);
panel.appendChild(rz);

let built=false,eng=null,busy=false,faceFor='',hist=[],cv,goBtn,hudEl;
const blank={done:false,stop(){},start(){}};

function build(){
  built=true;
  rz.innerHTML=`
  <div class="rz-modes"><button class="btn" type="button" data-m="box">🥊 Boxing</button><button class="btn" type="button" data-m="wheel">🎡 Roulette</button>
    <input class="field" id="rzTitle" maxlength="60" aria-label="What are we picking?" placeholder="What are we picking? (e.g., Who is my partner?)"></div>
  <div class="rz-grid">
    <aside class="rz-side">
      <h3>Who is in? <small id="rzCount"></small></h3>
      <div class="rz-quick"><button type="button" data-q="all">All</button><button type="button" data-q="none">None</button><button type="button" data-q="free">No team yet</button></div>
      <div class="rz-chips" id="rzChips"></div>
      <form class="rz-add" id="rzAdd" autocomplete="off"><input class="field" maxlength="30" placeholder="Add a guest name" aria-label="Add a guest name"><button type="submit">Add</button></form>
      <h3>Options</h3><div class="rz-opts" id="rzOpts"></div>
      <p class="rz-note">Tap 📷 on a name to add a face. Photos are saved on this device only.</p>
    </aside>
    <section class="rz-stage">
      <div class="rz-cvw"><canvas id="rzCv"></canvas></div><p class="rz-hud" id="rzHud"></p>
      <div class="rz-bar"><button class="btn primary" type="button" id="rzGo"></button><button class="btn" type="button" id="rzReset">Reset pool</button></div>
      <div class="rz-hist" id="rzHist"></div><div class="rz-win" id="rzWin" hidden></div>
    </section>
  </div><input type="file" id="rzFile" accept="image/*" hidden>`;
  cv=$('#rzCv');goBtn=$('#rzGo');hudEl=$('#rzHud');
  $('#rzTitle').value=S.title;
  $('#rzTitle').addEventListener('input',e=>{S.title=e.target.value;save();});
  rz.querySelector('.rz-modes').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||busy)return;S.mode=b.dataset.m;save();paint();});
  $('.rz-quick').addEventListener('click',e=>{
    const b=e.target.closest('[data-q]');if(!b||busy)return;const a=all(),b0=window.BW_PARTNERS;
    S.off=b.dataset.q==='all'?[]:b.dataset.q==='none'?[...a]:a.filter(n=>!(b0&&b0.free&&b0.free.includes(n)));save();paint();
  });
  $('#rzChips').addEventListener('click',e=>{
    if(busy)return;const ch=e.target.closest('.rz-chip');if(!ch)return;const n=ch.dataset.n;
    if(e.target.closest('[data-cam]')){faceFor=n;$('#rzFile').click();return;}
    if(e.target.closest('[data-nocam]')){delete FACES[n];sv('faces',FACES);paint();return;}
    if(e.target.closest('[data-del]')){S.custom=S.custom.filter(x=>x!==n);S.off=S.off.filter(x=>x!==n);save();paint();return;}
    S.off=S.off.includes(n)?S.off.filter(x=>x!==n):[...S.off,n];save();paint();
  });
  $('#rzAdd').addEventListener('submit',e=>{
    e.preventDefault();const i=e.target.querySelector('input'),v=i.value.trim().replace(/\s+/g,' ');
    if(v&&!all().some(x=>x.toLowerCase()===v.toLowerCase())){S.custom.push(v);save();paint();}i.value='';
  });
  $('#rzOpts').addEventListener('change',e=>{
    const k=e.target.dataset.o;if(!k||busy)return;S[k]=e.target.type==='checkbox'?e.target.checked:Number(e.target.value);
    if(k==='win'&&S.cap<=S.win)S.cap=S.win+1;save();paint();
  });
  $('#rzFile').addEventListener('change',e=>{
    const f=e.target.files[0],who=faceFor;e.target.value='';if(!f||!who)return;
    const u=URL.createObjectURL(f),im=new Image();
    im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const s=Math.min(im.width,im.height);
      c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,160,160);
      FACES[who]=c.toDataURL('image/jpeg',.82);sv('faces',FACES);URL.revokeObjectURL(u);paint();};
    im.onerror=()=>{URL.revokeObjectURL(u);hudEl.textContent='Could not read that photo.';};im.src=u;
  });
  goBtn.addEventListener('click',go);
  $('#rzReset').addEventListener('click',()=>{if(busy)return;S.off=[];hist=[];$('#rzWin').hidden=true;save();paint();});
  $('#rzWin').addEventListener('click',e=>{if(e.target.closest('[data-ok]')||e.target===e.currentTarget)$('#rzWin').hidden=true;});
  addEventListener('resize',()=>{clearTimeout(build.t);build.t=setTimeout(()=>{if(!busy&&!rz.hidden)mkEng();},200);});
}

function chips(){
  const p=pool(),a=all();$('#rzCount').textContent=p.length+' of '+a.length;
  $('#rzChips').innerHTML=a.map(n=>{
    const on=!S.off.includes(n),f=FACES[n],cu=S.custom.includes(n);
    return '<span class="rz-chip" data-n="'+esc(n)+'" aria-pressed="'+on+'"><i class="av" style="--c:'+col(n)+(f?';background-image:url('+f+')':'')+'">'+(f?'':esc(sur(n)[0]||'?'))+'</i><b>'+esc(sur(n))+'</b>'
      +'<button type="button" data-cam title="Add or change face" aria-label="Photo for '+esc(n)+'">'+(f?'🔄':'📷')+'</button>'
      +(f?'<button type="button" data-nocam title="Remove face" aria-label="Remove photo">🗑</button>':'')
      +(cu?'<button type="button" data-del title="Remove guest" aria-label="Remove guest">✕</button>':'')+'</span>';
  }).join('')||'<p class="rz-note">The class list is still loading. Open the Teams view once, then come back.</p>';
}
function opts(){
  const sel=(k,v,list)=>'<select data-o="'+k+'">'+list.map(([val,l])=>'<option value="'+val+'"'+(val==v?' selected':'')+'>'+l+'</option>').join('')+'</select>';
  const chk=(k,l)=>'<label>'+l+'<input type="checkbox" data-o="'+k+'"'+(S[k]?' checked':'')+'></label>';
  $('#rzOpts').innerHTML=(S.mode==='box'
    ?'<label>Winners to keep '+sel('win',S.win,[[1,'1 (last one standing)'],[2,'2 (pair)'],[3,'3 (trio)']])+'</label>'
     +'<label>Fighters in ring '+sel('cap',S.cap,[4,6,8,10,12,16].filter(x=>x>S.win).map(x=>[x,x]))+'</label>'
     +'<label>Speed '+sel('spd',S.spd,[[.7,'Slow'],[1,'Normal'],[1.6,'Fast']])+'</label>'+chk('chaos','KO punches (chaos)')
    :'')+chk('rm','Remove winner from the pool after');
}
function paint(){
  rz.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===S.mode)));
  goBtn.textContent=S.mode==='box'?'🥊 Fight!':'🎡 Spin!';
  chips();opts();
  $('#rzHist').innerHTML=hist.map(n=>'<span>🏆 '+esc(sur(n))+'</span>').join('');
  mkEng();
}
function mkEng(){
  if(eng)eng.stop();const p=pool();
  if(p.length<2){eng=blank;cv.width=360;cv.height=120;cv.style.width='100%';cv.style.height='120px';const c=cv.getContext('2d');c.fillStyle='#6b7c87';c.font='600 16px sans-serif';c.textAlign='center';c.fillText('Pick at least 2 names',180,64);hudEl.textContent='';goBtn.disabled=true;return;}
  goBtn.disabled=false;
  eng=S.mode==='box'?Box(cv,p,{cap:S.cap,win:S.win,spd:S.spd,chaos:S.chaos,onWin,onHud:t=>{hudEl.textContent=t;}}):Wheel(cv,p,{onWin});
  if(S.mode!=='box')hudEl.textContent='';
}
function go(){
  if(busy)return;const p=pool();
  if(p.length<2||(S.mode==='box'&&p.length<=S.win)){hudEl.textContent='Add more names to the ring.';return;}
  $('#rzWin').hidden=true;ac();if(eng.done)mkEng();
  busy=true;goBtn.disabled=true;eng.start();
}
function onWin(names){
  busy=false;goBtn.disabled=false;hist.push(...names);if(S.rm)S.off.push(...names);save();
  const w=$('#rzWin');
  w.innerHTML='<div class="rz-wc"><small>'+esc(S.title||'Chosen!')+'</small><div class="rz-wl">'+names.map(n=>{const f=FACES[n];
    return '<div><span class="av" style="--c:'+col(n)+(f?';background-image:url('+f+')':'')+'">'+(f?'':esc(sur(n)[0]||'?'))+'</span><b>'+esc(sur(n))+'</b><i>'+esc(disp(n))+'</i></div>';}).join('')
    +'</div><button class="btn primary" type="button" data-ok>Nice! 🎉</button></div>';
  w.hidden=false;chips();$('#rzHist').innerHTML=hist.map(n=>'<span>🏆 '+esc(sur(n))+'</span>').join('');
  if(!S.rm)return;
}

function view(v){
  sw.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));
  panel.classList.toggle('rz-on',v==='rz');rz.hidden=v!=='rz';sv('rzv',v);
  if(v==='rz'){if(!built)build();paint();}else if(eng)eng.stop();
}
sw.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b&&!busy)view(b.dataset.v);});
addEventListener('bw-partners',()=>{if(built&&!rz.hidden&&!busy)paint();});
if(ls('rzv','teams')==='rz')view('rz');
})();
