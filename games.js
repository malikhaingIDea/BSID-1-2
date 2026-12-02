/* Studio Games: Block Blast, Crossword, Design Dash. Self-contained, works offline (cached by sw.js). */
(function(){
if(window.__bwGames)return;window.__bwGames=1;
const $=(s,r=document)=>r.querySelector(s);
const ls=(k,d)=>{try{const v=localStorage.getItem('bw_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem('bw_'+k,JSON.stringify(v))}catch(e){}};
const dn=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const PAL=['#a3452b','#6b2b3a','#4f677d','#3f7a5c','#c78100','#b99b6b'];

/* ---------- styles ---------- */
const st=document.createElement('style');
st.textContent=`
#gmBtn{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:21;display:flex;align-items:center;gap:6px;background:var(--paper);color:var(--maroon);border:1.5px solid var(--maroon);border-radius:6px;padding:8px 14px;font:600 .78rem var(--mono);letter-spacing:.06em;cursor:pointer;box-shadow:3px 3px 0 var(--ink)}
#gmBtn img{display:none;width:22px;height:22px;object-fit:contain}
body.decorating #gmBtn{display:none!important}
#gmOv{position:fixed;inset:0;z-index:4000;background:var(--board);display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px)}
#gmOv[hidden]{display:none!important}
.gm-top{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1.5px solid var(--ink);background:var(--paper)}
.gm-title{font-family:var(--display);font-size:1.15rem;margin-right:auto}
.gm-top button{border:1.5px solid var(--ink);background:var(--board);border-radius:6px;padding:6px 12px;cursor:pointer;font:600 .8rem var(--mono)}
.gm-body{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;align-items:center;-webkit-overflow-scrolling:touch}
.gm-menu{display:grid;gap:14px;width:min(560px,100%)}
.gm-card{display:flex;gap:14px;align-items:center;text-align:left;background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;padding:14px 16px;cursor:pointer;box-shadow:4px 4px 0 var(--ink);transition:transform .15s}
.gm-card:hover{transform:translate(-2px,-2px)}
.gm-card i{font-style:normal;font-size:2rem}
.gm-card b{display:block;font-family:var(--display);font-size:1.1rem}
.gm-card span{font-size:.84rem;color:var(--muted)}
.gm-hud{display:flex;gap:22px;font:600 .85rem var(--mono);margin-bottom:10px;justify-content:center;flex-wrap:wrap}
.gm-btn{border:1.5px solid var(--maroon);background:var(--paper);color:var(--maroon);border-radius:6px;padding:8px 14px;font:600 .8rem var(--mono);cursor:pointer;margin:6px 4px}
.gm-note{font-size:.82rem;color:var(--muted);text-align:center;margin:6px 0}
/* block blast */
.bb{display:flex;flex-direction:column;align-items:center;touch-action:none;user-select:none}
.bb-grid{--cs:min(11vw,44px);display:grid;grid-template-columns:repeat(8,var(--cs));grid-auto-rows:var(--cs);gap:2px;padding:6px;background:var(--wood-2);border:2px solid var(--ink);border-radius:8px;position:relative}
.bb-grid div{background:var(--paper);border-radius:3px;box-shadow:inset 0 0 0 1px var(--line)}
.bb-grid div.pv{background:rgba(79,103,125,.35)}
.bb-grid div.bad{background:rgba(163,69,43,.3)}
.bb-tray{display:flex;gap:18px;justify-content:center;align-items:center;min-height:110px;margin-top:14px;width:100%}
.bb-slot{min-width:84px;min-height:84px;display:flex;align-items:center;justify-content:center;touch-action:none;cursor:grab}
.bb-p{display:grid;gap:2px}
.bb-p div,.bb-ghost div{border-radius:3px}
.bb-ghost{position:fixed;left:0;top:0;z-index:5000;pointer-events:none;display:grid;gap:2px;opacity:.9}
.bb-over{position:absolute;inset:0;background:rgba(44,52,64,.82);color:var(--paper);display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:6px;font-family:var(--display);font-size:1.3rem;text-align:center;gap:6px}
/* crossword */
.cw{display:flex;flex-direction:column;align-items:center;width:min(560px,100%)}
.cw-bar{display:flex;align-items:center;gap:8px;width:100%;background:var(--paper);border:1.5px solid var(--ink);border-radius:6px;padding:6px 8px;margin-bottom:10px;min-height:48px}
.cw-bar span{flex:1;font-size:.92rem}.cw-bar button{border:1px solid var(--ink);background:var(--board);border-radius:4px;padding:4px 10px;cursor:pointer}
.cw-grid{display:grid;gap:2px;padding:6px;background:var(--wood-2);border:2px solid var(--ink);border-radius:8px}
.cw-c{position:relative;display:flex;align-items:center;justify-content:center;background:var(--paper);font:600 calc(var(--s)*.5) var(--mono);color:#3a3a46;cursor:pointer;width:var(--s);height:var(--s);border-radius:2px}
.cw-c.blk{background:transparent;cursor:default}
.cw-c.hl{background:#e7dcc0}.cw-c.cur{background:#f2c9a8;outline:2px solid var(--rust);z-index:1}
.cw-c.ok{background:var(--accent-soft);color:var(--ink);font-weight:700;background:#cfdccf}
.cw-c.bad{background:#f0b8ab;animation:cwShake .35s}
.cw-c small{position:absolute;left:2px;top:0;font:500 calc(var(--s)*.28) var(--mono);color:var(--muted)}
@keyframes cwShake{25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
.cw-kb{display:flex;flex-direction:column;gap:5px;margin:12px 0;width:100%}
.cw-kb div{display:flex;gap:4px;justify-content:center}
.cw-kb button{flex:1;max-width:40px;height:40px;border:1.5px solid var(--ink);background:var(--paper);border-radius:5px;font:600 .9rem var(--mono);cursor:pointer;padding:0}
.cw-kb button.w{max-width:58px}
.cw-list{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;font-size:.82rem}
.cw-list h4{margin:0 0 4px;font:600 .72rem var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--maroon)}
.cw-list p{margin:0 0 4px;cursor:pointer;line-height:1.3}.cw-list p.d{text-decoration:line-through;opacity:.5}
.cw-stamp{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%) rotate(-8deg);z-index:5000;border:3px solid var(--rust);color:var(--rust);font:700 1.6rem var(--display);padding:6px 18px;border-radius:6px;background:rgba(248,243,231,.92);pointer-events:none;animation:cwStamp 1.1s forwards}
@keyframes cwStamp{0%{transform:translate(-50%,-50%) rotate(-8deg) scale(2);opacity:0}25%{transform:translate(-50%,-50%) rotate(-8deg) scale(1);opacity:1}80%{opacity:1}100%{opacity:0}}
/* dash */
.ds{width:min(640px,100%);display:flex;flex-direction:column;align-items:center}
.ds canvas{width:100%;border:2px solid var(--ink);border-radius:8px;background:var(--paper);touch-action:none;cursor:pointer}
`;
document.head.appendChild(st);

/* ---------- launcher + overlay ---------- */
const btn=document.createElement('button');btn.id='gmBtn';btn.type='button';btn.setAttribute('aria-label','Open games');
/* PLACEHOLDER ICON: swap by adding assets/game-icon.png (it replaces the emoji automatically) */
btn.innerHTML='<img src="assets/game-icon.png" alt="" onload="this.style.display=\'block\';this.nextElementSibling.style.display=\'none\'"><span>🧩</span> Games';
document.body.appendChild(btn);
const ov=document.createElement('div');ov.id='gmOv';ov.hidden=true;
ov.innerHTML='<div class="gm-top"><button class="gm-back" hidden>‹ Games</button><b class="gm-title">Studio Games</b><button class="gm-x" aria-label="Close">✕</button></div><div class="gm-body"></div>';
document.body.appendChild(ov);
const body=$('.gm-body',ov),back=$('.gm-back',ov),title=$('.gm-title',ov);
let cur=null;

function place(){ /* admin: sit just left of the Decorate button; others: bottom-right corner */
  const d=$('#decoBtn');
  if(document.body.classList.contains('admin')&&d&&d.offsetWidth){
    const r=d.getBoundingClientRect();
    btn.style.bottom=(innerHeight-r.bottom)+'px';btn.style.right=(innerWidth-r.left+10)+'px';
  }else{btn.style.bottom='';btn.style.right='';}
}
new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']});
addEventListener('resize',place);setTimeout(place,600);setTimeout(place,2500);

function stop(){if(cur&&cur.stop)cur.stop();cur=null;}
function menu(){
  stop();back.hidden=true;title.textContent='Studio Games';
  const s=ls('cwStreak',{n:0});
  body.innerHTML=`<div class="gm-menu">
  <button class="gm-card" data-g="bb"><i>🧱</i><div><b>Block Blast</b><span>Drag furniture tiles into the room. Best: ${ls('bbBest',0)}</span></div></button>
  <button class="gm-card" data-g="cw"><i>📐</i><div><b>Design Crossword</b><span>Daily puzzle. Streak: ${s.n} day${s.n==1?'':'s'}</span></div></button>
  <button class="gm-card" data-g="ds"><i>✏️</i><div><b>Design Dash</b><span>Run the studio, dodge furniture. Best: ${ls('dsBest',0)}</span></div></button>
  <p class="gm-note">Everything works offline, and scores stay on this device.</p></div>`;
}
function openGame(g){
  stop();back.hidden=false;body.innerHTML='';
  const f={bb:blocks,cw:cross,ds:dash}[g];title.textContent={bb:'Block Blast',cw:'Design Crossword',ds:'Design Dash'}[g];
  cur={stop:f(body)};
}
btn.onclick=()=>{ov.hidden=false;menu();};
$('.gm-x',ov).onclick=()=>{stop();ov.hidden=true;};
back.onclick=menu;
body.addEventListener('click',e=>{const c=e.target.closest('.gm-card');if(c)openGame(c.dataset.g);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden){stop();ov.hidden=true;}});

/* ================= BLOCK BLAST ================= */
function blocks(box){
  const N=8;
  const SH=[[[1]],[[1,1]],[[1],[1]],[[1,1,1]],[[1],[1],[1]],[[1,1,1,1]],[[1],[1],[1],[1]],[[1,1],[1,1]],[[1,1,1],[1,1,1],[1,1,1]],[[1,0],[1,0],[1,1]],[[0,1],[0,1],[1,1]],[[1,1,1],[1,0,0]],[[1,1,1],[0,0,1]],[[1,1,1],[0,1,0]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]],[[1,1],[1,0]],[[1,1],[0,1]]];
  let B,score,tray,over,best=ls('bbBest',0),drag=null;
  box.innerHTML=`<div class="bb"><div class="gm-hud"><span>Score <b id="bbS">0</b></span><span>Best <b id="bbB">${best}</b></span></div><div class="bb-grid" id="bbG"></div><div class="bb-tray" id="bbT"></div><button class="gm-btn" id="bbR">New game</button><p class="gm-note">Fill a full row or column to clear it.</p></div>`;
  const G=$('#bbG',box),T=$('#bbT',box);
  for(let i=0;i<N*N;i++)G.appendChild(document.createElement('div'));
  const cells=[...G.children];
  const rnd=()=>({m:SH[Math.random()*SH.length|0],c:PAL[Math.random()*PAL.length|0]});
  function reset(){B=Array(N*N).fill(0);score=0;over=false;tray=[rnd(),rnd(),rnd()];const o=$('.bb-over',G);if(o)o.remove();draw();}
  function draw(){
    cells.forEach((c,i)=>{c.style.background=B[i]||'';c.className='';});
    $('#bbS',box).textContent=score;$('#bbB',box).textContent=best;
    T.innerHTML='';
    tray.forEach((p,i)=>{
      const s=document.createElement('div');s.className='bb-slot';
      if(p){const g=document.createElement('div');g.className='bb-p';g.style.gridTemplateColumns=`repeat(${p.m[0].length},20px)`;
        p.m.forEach(r=>r.forEach(v=>{const d=document.createElement('div');d.style.cssText='width:20px;height:20px;'+(v?`background:${p.c}`:'');g.appendChild(d);}));
        s.appendChild(g);s.onpointerdown=e=>down(e,i);}
      T.appendChild(s);
    });
  }
  const fits=(p,r,c)=>p.m.every((row,y)=>row.every((v,x)=>!v||(r+y>=0&&r+y<N&&c+x>=0&&c+x<N&&!B[(r+y)*N+c+x])));
  function down(e,i){
    if(over)return;e.preventDefault();
    const p=tray[i],g=G.getBoundingClientRect(),cs=g.width/N-0.5;
    const gh=document.createElement('div');gh.className='bb-ghost';gh.style.gridTemplateColumns=`repeat(${p.m[0].length},${cs}px)`;
    p.m.forEach(r=>r.forEach(v=>{const d=document.createElement('div');d.style.cssText=`width:${cs}px;height:${cs}px;`+(v?`background:${p.c}`:'');gh.appendChild(d);}));
    document.body.appendChild(gh);drag={i,p,gh,cs,r:-9,c:-9};
    move(e);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  }
  function move(e){
    if(!drag)return;const{p,gh,cs}=drag,g=G.getBoundingClientRect();
    const w=p.m[0].length*cs,h=p.m.length*cs,x=e.clientX-w/2,y=e.clientY-h-46;
    gh.style.transform=`translate(${x}px,${y}px)`;
    drag.c=Math.round((x-g.left-6)/(g.width/N));drag.r=Math.round((y-g.top-6)/(g.width/N));
    cells.forEach((c,i)=>{c.classList.remove('pv');});
    if(fits(p,drag.r,drag.c))p.m.forEach((row,yy)=>row.forEach((v,xx)=>{if(v)cells[(drag.r+yy)*N+drag.c+xx].classList.add('pv');}));
  }
  function up(){
    removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
    if(!drag)return;const{i,p,gh,r,c}=drag;gh.remove();drag=null;
    if(fits(p,r,c)){
      p.m.forEach((row,y)=>row.forEach((v,x)=>{if(v){B[(r+y)*N+c+x]=p.c;score++;}}));
      tray[i]=null;
      const kill=new Set();let lines=0;
      for(let k=0;k<N;k++){
        if([...Array(N)].every((_,j)=>B[k*N+j])){lines++;for(let j=0;j<N;j++)kill.add(k*N+j);}
        if([...Array(N)].every((_,j)=>B[j*N+k])){lines++;for(let j=0;j<N;j++)kill.add(j*N+k);}
      }
      kill.forEach(k=>B[k]=0);
      if(lines)score+=lines*10*lines;
      if(tray.every(t=>!t))tray=[rnd(),rnd(),rnd()];
      if(score>best){best=score;sv('bbBest',best);}
      draw();
      const ok=tray.some(t=>t&&(()=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(fits(t,y,x))return true;return false;})());
      if(!ok){over=true;const o=document.createElement('div');o.className='bb-over';o.innerHTML=`<div>Room full!</div><div style="font-size:1rem">Score ${score}</div>`;G.appendChild(o);}
    }else draw();
  }
  $('#bbR',box).onclick=reset;reset();
  return()=>{if(drag){drag.gh.remove();drag=null;}removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);};
}

/* ================= CROSSWORD ================= */
/*GEN*/
const BANK=[["CHANDELIER","Hanging decorative light fixture"],["ELEVATION","Wall drawn straight on, not from above"],["FLOORPLAN","Top-down drawing of a room's layout"],["PROPORTION","Size relationship between parts"],["PERSPECTIVE","Technique that creates depth on flat paper"],["ERGONOMICS","Designing for comfort and body fit"],["SYMMETRY","Mirror-image balance"],["CONTRAST","Difference that makes elements stand out"],["EMPHASIS","Principle that creates a focal point"],["BALANCE","Even visual weight in a space"],["RHYTHM","Repeated elements that guide the eye"],["PALETTE","Set of chosen colors"],["TEXTURE","How a surface feels or looks like it feels"],["SKETCH","Quick rough drawing"],["DRAFTING","Technical drawing practice"],["RENDER","Realistic digital image of a design"],["SECTION","Drawing that slices through a building"],["SCALE","Ratio used to shrink drawings"],["MODULE","Standard repeating unit"],["SPACE","What interior designers shape"],["LINE","Basic element: a point in motion"],["FORM","Three-dimensional shape"],["HUE","Pure color name, like red or blue"],["TINT","Color mixed with white"],["SHADE","Color mixed with black"],["TONE","Color mixed with gray"],["FRESCO","Painting on wet plaster"],["MURAL","Painting directly on a wall"],["BAROQUE","Dramatic, ornate 1600s style"],["GOTHIC","Pointed arches and flying buttresses style"],["CUBISM","Picasso's fragmented-shapes movement"],["SCULPTURE","Carved or modeled 3D artwork"],["MOSAIC","Art made of tiny tiles"],["CANVAS","Painter's woven surface"],["PATRON","Person who funds an artist"],["MUSEUM","Place that preserves art"],["ARCH","Curved structure spanning an opening"],["COLUMN","Vertical supporting pillar"],["VAULT","Arched ceiling"],["WAINSCOT","Wall paneling on the lower half"],["VENEER","Thin decorative wood layer"],["MOTIF","Repeated decorative pattern"],["PLATE","Design submission sheet"],["GRID","Network of crossing lines"],["ACCENT","Small bold touch of contrast"]];
function rngf(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gen(seed){
  let best=null;
  for(let tries=0;tries<400;tries++){
    const R=rngf(seed+tries*977);
    const pool=BANK.slice().sort(()=>R()-.5).filter(b=>b[0].length<=9).slice(0,12).sort((a,b)=>b[0].length-a[0].length);
    const g=new Map(),placed=[],K=(r,c)=>r+','+c;
    const can=(w,r,c,d)=>{
      const dr=d?1:0,dc=d?0:1;let x=0;
      if(g.has(K(r-dr,c-dc))||g.has(K(r+dr*w.length,c+dc*w.length)))return -1;
      for(let i=0;i<w.length;i++){
        const rr=r+dr*i,cc=c+dc*i,e=g.get(K(rr,cc));
        if(e){if(e.ch!==w[i]||e.d[d])return -1;x++;}
        else if(g.has(K(rr+dc,cc+dr))||g.has(K(rr-dc,cc-dr)))return -1;
      }
      return x;
    };
    const put=(w,clue,r,c,d)=>{
      for(let i=0;i<w.length;i++){const k=K(r+(d?i:0),c+(d?0:i));const e=g.get(k)||{ch:w[i],d:[0,0]};e.d[d]=1;g.set(k,e);}
      placed.push({w,clue,r,c,d});
    };
    put(pool[0][0],pool[0][1],0,0,0);
    for(let n=1;n<pool.length&&placed.length<9;n++){
      const[w,clue]=pool[n],cand=[];
      g.forEach((e,k)=>{const[cr,cc]=k.split(',').map(Number);
        for(let i=0;i<w.length;i++)if(w[i]===e.ch)for(let d=0;d<2;d++){
          const r=cr-(d?i:0),c=cc-(d?0:i);if(can(w,r,c,d)>0){
            const rs=placed.concat([{w,r,c,d}]),r0=Math.min(...rs.map(q=>q.r)),c0=Math.min(...rs.map(q=>q.c));
            const hh=Math.max(...rs.map(q=>q.r+(q.d?q.w.length:1)))-r0,ww=Math.max(...rs.map(q=>q.c+(q.d?1:q.w.length)))-c0;
            if(hh<=11&&ww<=11)cand.push([r,c,d,Math.max(hh,ww)+R()*1.5]);}}});
      if(cand.length){cand.sort((a,b)=>a[3]-b[3]);const p=cand[0];put(w,clue,p[0],p[1],p[2]);}
    }
    if(!best||placed.length>best.placed.length)best={placed,g};
    if(placed.length>=7)break;
  }
  const ws=best.placed,mr=Math.min(...ws.map(w=>w.r)),mc=Math.min(...ws.map(w=>w.c));
  ws.forEach(w=>{w.r-=mr;w.c-=mc;});
  const rows=Math.max(...ws.map(w=>w.r+(w.d?w.w.length:1))),cols=Math.max(...ws.map(w=>w.c+(w.d?1:w.w.length)));
  const starts=[...new Set(ws.map(w=>w.r+','+w.c))].sort((a,b)=>{const[r1,c1]=a.split(',').map(Number),[r2,c2]=b.split(',').map(Number);return r1-r2||c1-c2;});
  ws.forEach(w=>w.n=starts.indexOf(w.r+','+w.c)+1);
  return{words:ws,rows,cols};
}
/*ENDGEN*/
function cross(box){
  const today=dn(new Date());
  let P,seed,daily,L,hints,el,sel,locked,timer,done=false,ans;
  const K=(r,c)=>r+','+c;
  function load(s,dl){
    seed=s;daily=dl;P=gen(seed);ans={};
    P.words.forEach(w=>[...w.w].forEach((ch,i)=>ans[K(w.r+(w.d?i:0),w.c+(w.d?0:i))]=ch));
    L={};hints=0;el=0;done=false;
    const sv0=ls('cw',null);
    if(dl&&sv0&&sv0.seed===seed){L=sv0.L;hints=sv0.hints;el=sv0.el;}
    const f=P.words.slice().sort((a,b)=>a.r-b.r||a.c-b.c)[0];
    sel={r:f.r,c:f.c,d:f.d};locked=new Set();
    clearInterval(timer);timer=setInterval(()=>{if(!done){el++;tick();}},1000);
    build();
  }
  const wordsAt=(r,c)=>P.words.filter(w=>w.d?(w.c===c&&r>=w.r&&r<w.r+w.w.length):(w.r===r&&c>=w.c&&c<w.c+w.w.length));
  const curWord=()=>{const a=wordsAt(sel.r,sel.c);return a.find(w=>w.d===sel.d)||a[0];};
  const cellsOf=w=>[...w.w].map((_,i)=>[w.r+(w.d?i:0),w.c+(w.d?0:i)]);
  const fmt=s=>(s/60|0)+':'+String(s%60).padStart(2,'0');
  function tick(){const t=$('#cwT',box);if(t)t.textContent=fmt(el);}
  function save(){if(daily)sv('cw',{seed,L,hints,el});}
  function build(){
    const s=Math.max(26,Math.min(40,Math.floor((Math.min(innerWidth-48,520))/P.cols)-2));
    const list=d=>P.words.filter(w=>w.d===d).sort((a,b)=>a.n-b.n).map(w=>`<p data-w="${P.words.indexOf(w)}">${w.n}. ${w.clue} (${w.w.length})</p>`).join('');
    box.innerHTML=`<div class="cw"><div class="gm-hud"><span>⏱ <b id="cwT">${fmt(el)}</b></span><span>Hints <b id="cwH">${hints}</b></span><span>${daily?'Daily puzzle':'Practice'}</span></div>
    <div class="cw-bar"><button id="cwP">‹</button><span id="cwC"></span><button id="cwN">›</button></div>
    <div class="cw-grid" id="cwG" style="--s:${s}px;grid-template-columns:repeat(${P.cols},${s}px)"></div>
    <div class="cw-kb" id="cwK"></div>
    <div><button class="gm-btn" id="cwCk">Check</button><button class="gm-btn" id="cwRl">Reveal letter</button><button class="gm-btn" id="cwRw">Reveal word</button><button class="gm-btn" id="cwNew">New puzzle</button></div>
    <div class="cw-list" id="cwL"><div><h4>Across</h4>${list(0)}</div><div><h4>Down</h4>${list(1)}</div></div></div>`;
    $('#cwK',box).innerHTML=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM⌫'].map(r=>'<div>'+[...r].map(k=>`<button data-k="${k}" class="${k==='⌫'?'w':''}">${k}</button>`).join('')+'</div>').join('');
    render();
  }
  function render(bad){
    const cw=curWord(),inW=new Set(cellsOf(cw).map(([r,c])=>K(r,c)));
    const prev=locked.size;locked=new Set();
    P.words.forEach(w=>{if(cellsOf(w).every(([r,c])=>L[K(r,c)]===ans[K(r,c)]))cellsOf(w).forEach(([r,c])=>locked.add(K(r,c)));});
    const G=$('#cwG',box);let h='';
    const num={};P.words.forEach(w=>num[w.r+','+w.c]=w.n);
    for(let r=0;r<P.rows;r++)for(let c=0;c<P.cols;c++){
      const k=K(r,c);
      if(!ans[k]){h+='<div class="cw-c blk"></div>';continue;}
      const cl=['cw-c'];if(inW.has(k))cl.push('hl');if(sel.r===r&&sel.c===c)cl.push('cur');if(locked.has(k))cl.push('ok');if(bad&&bad.has(k))cl.push('bad');
      h+=`<div class="${cl.join(' ')}" data-r="${r}" data-c="${c}">${num[k]?`<small>${num[k]}</small>`:''}${L[k]||''}</div>`;
    }
    G.innerHTML=h;
    $('#cwC',box).innerHTML=`<b>${cw.n} ${cw.d?'Down':'Across'}</b> · ${cw.clue} (${cw.w.length})`;
    $('#cwH',box).textContent=hints;
    P.words.forEach((w,i)=>{const p=$(`#cwL [data-w="${i}"]`,box);if(p)p.classList.toggle('d',cellsOf(w).every(([r,c])=>locked.has(K(r,c))));});
    if(locked.size>prev&&prev>0&&!done)stamp('✓ Approved');
    save();
    if(!done&&Object.keys(ans).every(k=>L[k]===ans[k]))win();
  }
  function stamp(t){const s=document.createElement('div');s.className='cw-stamp';s.textContent=t;document.body.appendChild(s);setTimeout(()=>s.remove(),1200);}
  function win(){
    done=true;clearInterval(timer);
    const stars=hints<=1&&el<300?3:hints<=3?2:1;
    if(daily){const s=ls('cwStreak',{n:0,last:0});
      if(s.last!==seed){const y=new Date();y.setDate(y.getDate()-1);s.n=s.last===dn(y)?s.n+1:1;s.last=seed;sv('cwStreak',s);}}
    stamp('PLATE PASSED '+'★'.repeat(stars));
    const s=ls('cwStreak',{n:0});
    $('#cwC',box).innerHTML=`<b>Solved in ${fmt(el)}!</b> ${'★'.repeat(stars)}${'☆'.repeat(3-stars)} · Streak ${s.n} day${s.n==1?'':'s'}`;
    sv('cw',null);
  }
  function step(n){ /* move within the word */
    const cs=cellsOf(curWord()),i=cs.findIndex(([r,c])=>r===sel.r&&c===sel.c),t=cs[i+n];
    if(t){sel.r=t[0];sel.c=t[1];}
  }
  function type(ch){
    if(done)return;const k=K(sel.r,sel.c);
    if(ch==='⌫'){
      if(L[k]&&!locked.has(k))delete L[k];else{step(-1);const k2=K(sel.r,sel.c);if(!locked.has(k2))delete L[k2];}
    }else{if(!locked.has(k))L[k]=ch;step(1);}
    render();
  }
  function jump(n){
    const ws=P.words.slice().sort((a,b)=>a.d-b.d||a.n-b.n),i=ws.indexOf(curWord()),w=ws[(i+n+ws.length)%ws.length];
    sel={r:w.r,c:w.c,d:w.d};render();
  }
  box.addEventListener('click',e=>{
    const c=e.target.closest('.cw-c[data-r]'),k=e.target.closest('[data-k]'),p=e.target.closest('[data-w]'),id=e.target.id;
    if(c){const r=+c.dataset.r,cc=+c.dataset.c;
      if(sel.r===r&&sel.c===cc){const o=wordsAt(r,cc).find(w=>w.d!==sel.d);if(o)sel.d=o.d;}
      else{sel={r,c:cc,d:sel.d};if(!wordsAt(r,cc).some(w=>w.d===sel.d))sel.d=wordsAt(r,cc)[0].d;}
      render();}
    else if(k)type(k.dataset.k);
    else if(p){const w=P.words[+p.dataset.w];sel={r:w.r,c:w.c,d:w.d};render();}
    else if(id==='cwP')jump(-1);else if(id==='cwN')jump(1);
    else if(id==='cwCk'){const bad=new Set();Object.keys(L).forEach(k=>{if(L[k]!==ans[k])bad.add(k);});render(bad);setTimeout(()=>{if(!done)render();},1400);}
    else if(id==='cwRl'&&!done){const k=K(sel.r,sel.c);if(L[k]!==ans[k]){L[k]=ans[k];hints++;}step(1);render();}
    else if(id==='cwRw'&&!done){cellsOf(curWord()).forEach(([r,c])=>{if(L[K(r,c)]!==ans[K(r,c)]){L[K(r,c)]=ans[K(r,c)];hints++;}});render();}
    else if(id==='cwNew'){load(Math.floor(Math.random()*1e8),false);}
  });
  function key(e){
    if(ov.hidden||e.ctrlKey||e.metaKey)return;
    if(/^[a-zA-Z]$/.test(e.key))type(e.key.toUpperCase());
    else if(e.key==='Backspace'){e.preventDefault();type('⌫');}
    else if(e.key==='Tab'){e.preventDefault();jump(e.shiftKey?-1:1);}
    else if(e.key.startsWith('Arrow')){e.preventDefault();const h=e.key.match(/Left|Right/);sel.d=h?0:1;step(/Left|Up/.test(e.key)?-1:1);render();}
  }
  addEventListener('keydown',key);
  load(today,true);
  return()=>{clearInterval(timer);removeEventListener('keydown',key);};
}

/* ================= DESIGN DASH ================= */
function dash(box){
  const W=600,H=220,GY=180;
  box.innerHTML=`<div class="ds"><div class="gm-hud"><span>Score <b id="dsS">0</b></span><span>Best <b id="dsB">${ls('dsBest',0)}</b></span><span id="dsM"></span></div><canvas id="dsC" width="${W}" height="${H}"></canvas><p class="gm-note">Tap top / ↑ / Space to jump · tap bottom / ↓ to duck under lamps · grab swatches (5 = Moodboard bonus)</p></div>`;
  const cv=$('#dsC',box),x=cv.getContext('2d');
  const ROOMS=[['Living Room','#f8f3e7','#d8c29a'],['Studio','#e8efe8','#b9c7b0'],['Bedroom','#efe4ea','#cdb4bf'],['Gallery','#e4eaf2','#aebdd0'],['Library','#efe3d0','#b99b6b']];
  let p,obs,sw,speed,score,frames,room,banner,mood,got,state,best=ls('dsBest',0),raf,duck=false,next;
  function reset(){p={y:0,vy:0};obs=[];sw=[];speed=5;score=0;frames=0;room=0;banner=90;mood=0;got=0;state='run';next=60;}
  const jump=()=>{if(state==='over'){reset();return;}if(p.y===0)p.vy=-12.5;};
  function kd(e){if(ov.hidden)return;if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();jump();}else if(e.key==='ArrowDown'){e.preventDefault();duck=true;}}
  function ku(e){if(e.key==='ArrowDown')duck=false;}
  cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();if(state==='over'){reset();return;}if((e.clientY-r.top)/r.height<.5)jump();else duck=true;};
  cv.onpointerup=cv.onpointerleave=()=>{duck=false;};
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  function spawn(){
    const r=Math.random(),lamp=score>120&&r<.3;
    if(lamp)obs.push({t:'lamp',x:W+20,w:34,y:118,h:40});
    else if(r<.65)obs.push({t:'chair',x:W+20,w:24,y:GY-32,h:32});
    else obs.push({t:'cab',x:W+20,w:36,y:GY-26,h:26});
    if(Math.random()<.6)sw.push({x:W+20+60+Math.random()*80,y:100+Math.random()*50,c:PAL[Math.random()*PAL.length|0]});
    next=frames+Math.max(40,(260+Math.random()*220)/speed*1.0*(speed/5)+30);
  }
  function loop(){
    raf=requestAnimationFrame(loop);
    const R=ROOMS[room%ROOMS.length];
    if(state==='run'){
      frames++;
      p.vy+=.7;p.y=Math.min(0,p.y+p.vy);if(p.y===0)p.vy=0;
      if(frames>=next)spawn();
      obs.forEach(o=>o.x-=speed);sw.forEach(s=>s.x-=speed);
      obs=obs.filter(o=>o.x>-60);sw=sw.filter(s=>s.x>-20);
      score+=speed*.04*(mood>0?2:1);if(mood>0)mood--;
      const nr=Math.floor(score/300);if(nr>room){room=nr;speed+=.6;banner=100;}
      const ph=duck&&p.y===0?20:36,px=50,pw=24,py=GY+p.y-ph;
      obs.forEach(o=>{if(px+pw-4>o.x+3&&px+4<o.x+o.w-3&&py+ph-3>o.y&&py+3<o.y+o.h)state='over';});
      sw=sw.filter(s=>{if(px+pw>s.x&&px<s.x+14&&py+ph>s.y&&py<s.y+14){got++;score+=5;if(got%5===0){mood=480;banner=70;}return false;}return true;});
      if(state==='over'&&score>best){best=Math.floor(score);sv('dsBest',best);}
    }
    /* draw */
    x.fillStyle=R[1];x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(79,103,125,.12)';x.lineWidth=1;
    for(let i=-(frames*speed*.3%30);i<W;i+=30){x.beginPath();x.moveTo(i,0);x.lineTo(i,GY);x.stroke();}
    for(let j=0;j<GY;j+=30){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke();}
    x.fillStyle=R[2];x.fillRect(0,GY,W,H-GY);x.fillStyle='#2c3440';x.fillRect(0,GY,W,2);
    for(let i=-(frames*speed%40);i<W;i+=40){x.fillRect(i,GY+12,16,2);}
    sw.forEach(s=>{x.fillStyle=s.c;x.fillRect(s.x,s.y,14,14);x.strokeStyle='#2c3440';x.strokeRect(s.x,s.y,14,14);});
    obs.forEach(o=>{
      x.fillStyle='#6b2b3a';x.strokeStyle='#2c3440';x.lineWidth=2;
      if(o.t==='chair'){x.fillRect(o.x,o.y,6,26);x.fillRect(o.x,o.y+14,o.w,6);x.fillRect(o.x,o.y+20,4,12);x.fillRect(o.x+o.w-4,o.y+20,4,12);}
      else if(o.t==='cab'){x.fillStyle='#a3452b';x.fillRect(o.x,o.y,o.w,o.h);x.strokeRect(o.x,o.y,o.w,o.h);x.fillStyle='#d8c29a';x.fillRect(o.x+o.w/2-4,o.y+6,8,3);x.fillRect(o.x+o.w/2-4,o.y+16,8,3);}
      else{x.beginPath();x.moveTo(o.x+o.w/2,0);x.lineTo(o.x+o.w/2,o.y);x.stroke();x.fillStyle='#c78100';x.beginPath();x.moveTo(o.x,o.y+o.h);x.lineTo(o.x+8,o.y+10);x.lineTo(o.x+o.w-8,o.y+10);x.lineTo(o.x+o.w,o.y+o.h);x.fill();x.fillStyle='#fff3b0';x.fillRect(o.x+o.w/2-4,o.y+o.h-3,8,3);}
    });
    /* player: a pencil */
    const dk=duck&&p.y===0,ph=dk?20:36,py=GY+p.y-ph,px=50;
    x.fillStyle='#a3452b';x.fillRect(px,py+6,24,ph-14);x.fillStyle='#6b2b3a';x.fillRect(px,py,24,6);
    x.fillStyle='#d8c29a';x.beginPath();x.moveTo(px,py+ph-8);x.lineTo(px+24,py+ph-8);x.lineTo(px+12,py+ph);x.fill();
    x.fillStyle='#f8f3e7';x.fillRect(px+13,py+10,5,5);x.fillStyle='#2c3440';x.fillRect(px+15,py+12,2,2);
    x.fillStyle='#2c3440';const lg=p.y<0?0:(frames>>2)%2*4;x.fillRect(px+5,py+ph-2,3,3+lg*0);x.fillRect(px+16,py+ph-2,3,3);
    x.fillStyle='#2c3440';x.font='600 12px IBM Plex Mono, monospace';x.textAlign='left';
    if(banner>0){banner--;x.fillText((mood>0&&banner>0&&got%5===0&&got?'MOODBOARD BONUS x2':R[0].toUpperCase()),W/2-60,40);}
    if(mood>0)x.fillText('x2 '+Math.ceil(mood/60)+'s',W-70,20);
    if(state==='over'){x.fillStyle='rgba(44,52,64,.8)';x.fillRect(0,0,W,H);x.fillStyle='#f8f3e7';x.textAlign='center';x.font='700 22px Fraunces, Georgia, serif';x.fillText('Plate rejected!',W/2,90);x.font='600 13px IBM Plex Mono, monospace';x.fillText('Score '+Math.floor(score)+' · tap or Space to retry',W/2,120);}
    $('#dsS',box).textContent=Math.floor(score);$('#dsB',box).textContent=best;
    $('#dsM',box).textContent=mood>0?'🎨 Moodboard x2':'Swatches '+got%5+'/5';
  }
  reset();loop();
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);};
}
})();
