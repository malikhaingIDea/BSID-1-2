/* Partner Picker: Roulette + Boxing Ring, a toggle inside the Partners tab.
   Randomly chooses teammates. Self-contained, works offline (cached by sw.js).
   Face photos are resized to 128px and kept on THIS device only (localStorage), so nothing can break the live database. */
(function(){
if(window.__bwPicker)return;window.__bwPicker=1;
const panel=document.querySelector('[data-panel="partners"]');
if(!panel)return;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ls=(k,d)=>{try{const v=localStorage.getItem('bw_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem('bw_'+k,JSON.stringify(v));return true}catch(e){return false}};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]/4294967296}catch(e){return Math.random()}};
const ri=n=>Math.floor(rnd()*n);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const lerp=(a,b,t)=>a+(b-a)*t;
/* Seeded RNG + sqrt-only distance: the fight/spin result is computed identically on every phone from the same seed (that is what makes the live view sync) */
let SR=1;const sr=()=>{SR|=0;SR=SR+0x6D2B79F5|0;let t=Math.imul(SR^SR>>>15,1|SR);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sri=n=>Math.floor(sr()*n);
const hyp=(a,b)=>Math.sqrt(a*a+b*b);
const TAU=Math.PI*2;
const to=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
const PAL=['#a3452b','#4f677d','#3f7a5c','#c78100','#6b2b3a','#b99b6b','#2f6fdb'];
const INK='#2c3440',PAPER='#f8f3e7';
const MONO='"IBM Plex Mono",ui-monospace,monospace';

/* ---------- names, pool, photos ---------- */
const keyOf=n=>String(n).toLowerCase().replace(/[.,]/g,' ').split(/\s+/).filter(Boolean).sort().join(' ');
const sur=n=>{const i=n.indexOf(',');return(i>0?n.slice(0,i):n.trim().split(/\s+/).pop()).trim();};
const given=n=>{const i=n.indexOf(',');return i>0?n.slice(i+1).trim():n.trim().split(/\s+/).slice(0,-1).join(' ');};
const full=n=>{const g=given(n);return g?g+' '+sur(n):sur(n);};
const rosterNow=()=>{const p=window.BW_PARTNERS;if(p&&Array.isArray(p.roster)&&p.roster.length)return p.roster;const c=(window.BLOCKWALL||{}).roster;return Array.isArray(c)?c:[];};
let S=Object.assign({mode:'roulette',off:[],custom:[],rm:true,winners:1,speed:1,share:true,chaos:false},ls('pk',{}));
const save=()=>sv('pk',S);
let PH=ls('pkph',{});
function pool(){const seen=new Set(),out=[];rosterNow().concat(S.custom).forEach(n=>{const k=keyOf(n);if(!k||seen.has(k))return;seen.add(k);out.push({name:n,k});});return out;}
const chosen=()=>pool().filter(p=>!S.off.includes(p.k));
function labels(list){const c={};list.forEach(p=>{const s=sur(p.name).toLowerCase();c[s]=(c[s]||0)+1;});list.forEach(p=>{const s=sur(p.name);p.label=c[s.toLowerCase()]>1?s+' '+((given(p.name)[0])||'')+'.':s;});return list;}
const IM=new Map();
function img(k){if(!PH[k])return null;let e=IM.get(k);if(!e||e.__s!==PH[k]){e=new Image();e.__s=PH[k];e.onload=()=>{dirty=true;};e.src=PH[k];IM.set(k,e);}return e.complete&&e.naturalWidth?e:null;}

/* ---------- styles ---------- */
const st=document.createElement('style');
st.textContent=`
.ptab.pk-on>*:not(.section-title):not(#pkSeg):not(#pkRoot){display:none!important}
.pk-seg{display:inline-flex;border:1.5px solid var(--ink);border-radius:999px;background:var(--paper);box-shadow:3px 3px 0 var(--ink);overflow:hidden;margin:0 0 16px}
.pk-seg button{border:0;background:transparent;padding:9px 18px;font:600 .78rem var(--mono);letter-spacing:.06em;cursor:pointer;color:var(--ink)}
.pk-seg button[aria-pressed=true]{background:var(--maroon);color:var(--paper)}
#pkRoot[hidden]{display:none}
.pk-hero{margin:0 0 14px}.pk-hero h3{margin:0;font:700 clamp(1.4rem,5vw,2rem)/1.1 var(--display);color:var(--maroon)}
.pk-hero p{margin:4px 0 0;color:var(--muted);font-size:.9rem}
.pk-modes{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 16px}
.pk-mode{flex:1 1 160px;display:flex;align-items:center;gap:10px;text-align:left;border:1.5px solid var(--ink);background:var(--paper);border-radius:10px;padding:10px 14px;cursor:pointer;font:inherit;box-shadow:3px 3px 0 var(--ink);transition:transform .12s}
.pk-mode i{font-style:normal;font-size:1.6rem}.pk-mode b{display:block;font:700 1rem var(--display)}.pk-mode span{font-size:.78rem;color:var(--muted)}
.pk-mode[aria-pressed=true]{background:var(--maroon);color:var(--paper)}.pk-mode[aria-pressed=true] span{color:#f0dfd0}
.pk-mode:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.pk-grid{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:18px;align-items:start}
@media(max-width:860px){.pk-grid{grid-template-columns:minmax(0,1fr)}.pk-stage{order:-1}}
.pk-card{background:var(--paper);border:1.5px solid var(--ink);border-radius:10px;box-shadow:5px 5px 0 var(--ink);padding:14px;min-width:0}
.pk-card h4{margin:0 0 8px;display:flex;justify-content:space-between;align-items:baseline;font:700 1.1rem var(--display)}
.pk-card h4 small{font:600 .72rem var(--mono);color:var(--muted)}
.pk-pre{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}
.pk-b{border:1.5px solid var(--ink);background:var(--board);border-radius:999px;padding:5px 11px;font:600 .72rem var(--mono);cursor:pointer;box-shadow:2px 2px 0 var(--ink);color:var(--ink)}
.pk-b:active{transform:translate(2px,2px);box-shadow:none}
.pk-b.pri{background:var(--maroon);color:var(--paper)}
.pk-b:disabled{opacity:.45;cursor:not-allowed}
.pk-card .field{width:100%}
.pk-list{max-height:360px;overflow:auto;margin:8px 0;border:1.5px dashed var(--line);border-radius:8px;padding:4px;background:#fffdf7}
.pk-row{display:flex;align-items:center;gap:8px;padding:5px 6px;border-radius:6px}
.pk-row:hover{background:var(--board)}
.pk-row.off .pk-n{opacity:.45;text-decoration:line-through}
.pk-row input{width:18px;height:18px;accent-color:var(--maroon);flex:none}
.pk-n{flex:1;min-width:0;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}
.pk-av{flex:none;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--ink);background:var(--board) center/cover no-repeat;color:var(--maroon);font:700 .8rem var(--mono);cursor:pointer;padding:0;display:grid;place-items:center;position:relative}
.pk-av:hover{outline:2px solid var(--rust)}
.pk-x{flex:none;border:0;background:transparent;color:var(--muted);cursor:pointer;font-size:.9rem;padding:2px 5px}
.pk-x:hover{color:var(--rust)}
.pk-add{display:flex;gap:6px}.pk-add .field{flex:1}
.pk-note{font-size:.76rem;color:var(--muted);margin:8px 0 0;line-height:1.4}
.pk-opts{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin:0 0 10px;font:600 .78rem var(--mono)}
.pk-opts label{display:inline-flex;align-items:center;gap:6px}
.pk-opts input[type=number]{width:58px;border:1.5px solid var(--ink);border-radius:6px;background:var(--board);padding:4px 6px;font:inherit}
.pk-opts select{border:1.5px solid var(--ink);border-radius:6px;background:var(--board);padding:4px 6px;font:inherit}
.pk-opts input[type=checkbox]{accent-color:var(--maroon);width:16px;height:16px}
.pk-stagebox{position:relative;width:100%;border:2px solid var(--ink);border-radius:10px;overflow:hidden;background:#fffdf7;box-shadow:3px 4px 0 var(--ink)}
.pk-stagebox canvas{display:block;width:100%;height:auto}
.pk-stagebox .pk-fx{position:absolute;left:0;top:0;pointer-events:none}
.pk-btns{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}
.pk-btns .pk-b{padding:9px 16px;font-size:.82rem}
.pk-log{margin:10px 0 0;font-size:.84rem;line-height:1.5;min-height:2.6em}
.pk-log p{margin:0}.pk-log p:first-child{font-weight:700}
.pk-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.pk-chip{display:inline-flex;align-items:center;gap:6px;background:var(--board);border:1.5px solid var(--ink);border-radius:999px;padding:2px 10px 2px 3px;font:600 .72rem var(--mono)}
.pk-chip .pk-head{width:22px;height:22px;font-size:.5rem;border-width:1.5px}
.pk-head{display:grid;place-items:center;border-radius:50%;border:2.5px solid var(--ink);background:var(--paper) center/cover no-repeat;font-family:var(--mono);font-weight:700;color:var(--ink);text-align:center;overflow:hidden;line-height:1;flex:none}
.pk-win{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:rgba(44,52,64,.6);animation:pkIn .35s both;padding:10px}
.pk-win[hidden]{display:none}
.pk-winc{background:var(--paper);border:2px solid var(--ink);border-radius:12px;box-shadow:5px 6px 0 var(--ink);padding:18px 22px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px;max-width:92%}
.pk-winc small{font:600 .7rem var(--mono);letter-spacing:.16em;color:var(--rust)}
.pk-winc b{font:700 clamp(1.3rem,5vw,1.9rem)/1.1 var(--display);color:var(--maroon);overflow-wrap:anywhere}
.pk-winc .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px}
.pk-heads{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
.pk-heads>div{display:flex;flex-direction:column;align-items:center;gap:4px;font:700 .86rem var(--display);max-width:120px}
@keyframes pkIn{from{opacity:0;transform:scale(.94)}}
.pk-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:var(--ink);color:var(--paper);padding:9px 16px;border-radius:8px;font:600 .8rem var(--mono);z-index:6000;max-width:90vw;text-align:center}
#pkRoot.busy .pk-pool .pk-list,#pkRoot.busy .pk-pool .pk-pre,#pkRoot.busy .pk-pool .pk-add{pointer-events:none;opacity:.5}
.pk-live{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#fff0ee;border:1.5px solid #d23b3b;color:#8a1f1f;border-radius:8px;padding:6px 10px;margin:0 0 10px;font:600 .76rem var(--mono)}
.pk-live[hidden]{display:none}
.pk-live i{width:10px;height:10px;border-radius:50%;background:#d23b3b;animation:pkPulse 1.4s infinite;flex:none}
.pk-live small{font-weight:500;color:var(--muted)}
@keyframes pkPulse{50%{opacity:.25}}
.pk-livechip{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:6001;background:#d23b3b;color:#fff;border:2px solid var(--ink);border-radius:999px;padding:10px 18px;font:700 .82rem var(--mono);cursor:pointer;box-shadow:3px 3px 0 var(--ink);animation:pkIn .3s both}
@media(prefers-reduced-motion:reduce){#pkRoot *{animation:none!important}}
`;
document.head.appendChild(st);

/* ---------- editable words (admin: Studio > Words > Partner picker). Blank = the original wording below ---------- */
const PKW={teams:'👥 Teams',toggle:'🎲 Partner picker',title:'Partner Picker',tag:"Random na, walang awayan. 😂 Pick who's in, then let luck (or fists) decide.",rouletteName:'Roulette',rouletteSub:'Spin the wheel',ringName:'Boxing ring',ringSub:'Last stickman standing',stageRingSub:'Last one standing',chaos:'💥 Pure chaos: everyone fights',luck:'Everyone has equal stats: pure luck. 🍀'};
const W=k=>{const o=(window.BW_SITE&&window.BW_SITE.pk)||{};const v=o[k];return(typeof v==='string'&&v.trim())?v.trim():PKW[k];};

/* ---------- toggle + shell ---------- */
const title=$('.section-title',panel);
const seg=document.createElement('div');seg.id='pkSeg';seg.className='pk-seg';
seg.innerHTML='<button type="button" data-v="teams" aria-pressed="true">'+esc(W('teams'))+'</button><button type="button" data-v="picker" aria-pressed="false">'+esc(W('toggle'))+'</button>';
(title?title.after(seg):panel.prepend(seg));
const root=document.createElement('div');root.id='pkRoot';root.hidden=true;
seg.after(root);
root.innerHTML=`<div class="pk-hero"><h3 id="pkHT">${esc(W('title'))}</h3><p id="pkHP">${esc(W('tag'))}</p>
<button type="button" class="pk-b pk-edit" id="pkEdit">✎ Edit words</button>
<form class="pk-ef" id="pkEF" hidden autocomplete="off"><input class="field" id="pkEt" maxlength="60" aria-label="Picker title"><input class="field" id="pkEc" maxlength="160" aria-label="Picker caption"><input class="field" id="pkEk" maxlength="60" aria-label="Chaos option label" placeholder="Chaos option label"><input class="field" id="pkEl" maxlength="120" aria-label="Ring note" placeholder="Note under the ring"><div class="pk-efb"><button type="submit" class="pk-b pri">Save for everyone</button><button type="button" class="pk-b" id="pkEx">Cancel</button></div></form></div>
<div class="pk-modes"><button type="button" class="pk-mode" data-m="roulette"><i>🎡</i><div><b id="pkRN">${esc(W('rouletteName'))}</b><span id="pkRS">${esc(W('rouletteSub'))}</span></div></button><button type="button" class="pk-mode" data-m="boxing"><i>🥊</i><div><b id="pkBN">${esc(W('ringName'))}</b><span id="pkBS">${esc(W('ringSub'))}</span></div></button></div>
<div class="pk-grid">
<section class="pk-card pk-pool"><h4>Who's in? <small id="pkCount"></small></h4>
<div class="pk-pre"><button type="button" class="pk-b" data-p="all">All</button><button type="button" class="pk-b" data-p="none">None</button><button type="button" class="pk-b" data-p="free" id="pkFree" hidden>Still looking</button></div>
<input class="field" id="pkSearch" type="search" placeholder="Find a name" aria-label="Find a name">
<div class="pk-list" id="pkList"></div>
<form class="pk-add" id="pkAdd" autocomplete="off"><input class="field" id="pkNew" maxlength="40" placeholder="Add anyone (e.g. Sir Reyes)" aria-label="Add a custom name"><button class="pk-b pri" type="submit">Add</button></form>
<p class="pk-note">Tap a circle to add a face photo. Photos are saved on this device only.</p>
<input type="file" id="pkFile" accept="image/*" hidden></section>
<section class="pk-card pk-stage"><h4><span id="pkTitle"></span><small id="pkSub"></small></h4>
<div class="pk-live" id="pkLive" hidden></div>
<div class="pk-opts" id="pkOpts"></div>
<div class="pk-stagebox"><canvas id="pkC"></canvas><canvas id="pkF" class="pk-fx"></canvas><div class="pk-win" id="pkWin" hidden></div></div>
<div class="pk-btns" id="pkBtns"></div>
<div class="pk-log" id="pkLog" aria-live="polite"></div></section></div>`;
const cv=$('#pkC',root),fxv=$('#pkF',root),ctx=cv.getContext('2d'),fx=fxv.getContext('2d');
const winEl=$('#pkWin',root),logEl=$('#pkLog',root),optsEl=$('#pkOpts',root),btnsEl=$('#pkBtns',root);
let lastUI=0,starting=false,CW=480,CH=500,dpr=1,dirty=true,loopOn=false,last=0,acc=0;
function size(w,h){CW=w;CH=h;dpr=Math.min(2,window.devicePixelRatio||1);[cv,fxv].forEach(c=>{c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);});ctx.setTransform(dpr,0,0,dpr,0,0);fx.setTransform(dpr,0,0,dpr,0,0);dirty=true;}
function toast(t){const d=document.createElement('div');d.className='pk-toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600);}

/* ---------- sound (shares the Games mute switch) ---------- */
let AC=null;
function tone(f,d,type,v,to,at){if(ls('mute',false))return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime+(at||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02);}catch(e){}}
const SFX={tick:()=>tone(900,.03,'triangle',.05),punch:()=>tone(160,.08,'square',.06,70),ko:()=>tone(120,.4,'sawtooth',.09,40),bell:()=>{tone(1250,.5,'sine',.09);tone(1250,.5,'sine',.09,0,.28);},win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',.09,0,i*.09))};
let quiet=false;
const sfx=n=>{if(quiet)return;try{SFX[n]()}catch(e){}};

/* ---------- confetti / sparks (drawn on the overlay canvas) ---------- */
let P=[];
function burst(x,y,cols,n,o){if(quiet)return;o=o||{};for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,sp=(o.s||4)*(.3+rnd()),l=(o.l||50)*(.7+rnd()*.5);P.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up||0),g:o.g==null?.15:o.g,l,m:l,z:o.z||4,c:cols[ri(cols.length)]});}}
function drawFx(){fx.clearRect(0,0,CW,CH);if(!P.length)return;P=P.filter(p=>p.l>0);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.l--;fx.globalAlpha=Math.max(0,p.l/p.m);fx.fillStyle=p.c;fx.fillRect(p.x,p.y,p.z,p.z);});fx.globalAlpha=1;}
const party=()=>{const cols=PAL.concat([PAPER,'#d8c29a']);for(let i=0;i<6;i++)setTimeout(()=>burst(CW*(.15+rnd()*.7),CH*.3,cols,40,{s:7,up:3,l:80,g:.12,z:6}),i*170);};

/* ---------- head element (DOM) ---------- */
function headEl(p,sz){
  const d=document.createElement('div');d.className='pk-head';d.style.width=d.style.height=sz+'px';
  const im=PH[p.k];
  if(im){d.style.backgroundImage=`url(${im})`;}
  else{const t=p.label||sur(p.name);d.textContent=t;d.style.fontSize=Math.max(5,Math.min(sz*.3,sz*.84/(Math.max(3,t.length)*.6)))+'px';}
  return d;
}
function hideWin(){winEl.hidden=true;winEl.innerHTML='';}
function showWin(list,msg,btns){
  winEl.innerHTML='';const c=document.createElement('div');c.className='pk-winc';
  const hs=document.createElement('div');hs.className='pk-heads';
  list.forEach(p=>{const w=document.createElement('div');w.appendChild(headEl(p,list.length>6?48:list.length>1?72:104));if(list.length>1){const s=document.createElement('span');s.textContent=full(p.name);w.appendChild(s);}hs.appendChild(w);});
  c.appendChild(hs);
  const k=document.createElement('small');k.textContent=msg;c.appendChild(k);
  if(list.length===1){const b=document.createElement('b');b.textContent=full(list[0].name);c.appendChild(b);}
  const row=document.createElement('div');row.className='row';
  btns.forEach(b=>{const x=document.createElement('button');x.type='button';x.className='pk-b'+(b.pri?' pri':'');x.textContent=b.t;x.onclick=()=>{sfx('tick');b.f();};row.appendChild(x);});
  c.appendChild(row);winEl.appendChild(c);winEl.hidden=false;
}

/* ================= ROULETTE ================= */
const R={rot:0,spinning:false,hist:[],names:[]};
function rSync(){const ex=new Set(S.rm?R.hist.map(p=>p.k):[]);R.names=labels(chosen()).filter(p=>!ex.has(p.k));}
const wcol=(i,n)=>{let c=i%PAL.length;if(i===n-1&&n>1&&c===0)c=3;return PAL[c];};
function drawWheel(){
  const c=ctx,cx=CW/2,cy=262,r=212,n=R.names.length;
  c.clearRect(0,0,CW,CH);
  c.fillStyle='#fffdf7';c.fillRect(0,0,CW,CH);
  c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=14;c.shadowOffsetY=5;c.beginPath();c.arc(cx,cy,r+10,0,7);c.fillStyle=INK;c.fill();c.restore();
  if(n<2){
    c.beginPath();c.arc(cx,cy,r,0,7);c.fillStyle='#e2d6bd';c.fill();
    c.fillStyle=INK;c.textAlign='center';c.font='700 20px '+MONO;c.fillText(n?'Add at least 2 names':'No names in the wheel',cx,cy-4);
    c.font='500 14px '+MONO;c.fillText(n?'':'Tick names on the left',cx,cy+20);
    return;
  }
  const seg=Math.PI*2/n;
  for(let i=0;i<n;i++){
    const a0=R.rot+i*seg,a1=a0+seg;
    c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,a0,a1);c.closePath();c.fillStyle=wcol(i,n);c.fill();c.strokeStyle=PAPER;c.lineWidth=2;c.stroke();
  }
  for(let i=0;i<n;i++){
    const p=R.names[i],a=R.rot+(i+.5)*seg,im=n<=24?img(p.k):null;
    c.save();c.translate(cx,cy);c.rotate(a);
    let end=r-16;
    if(im){
      const pr=Math.min(20,seg*(r-26)/2*.9);
      c.save();c.beginPath();c.arc(r-24,0,pr,0,7);c.clip();c.drawImage(im,r-24-pr,-pr,pr*2,pr*2);c.restore();
      c.beginPath();c.arc(r-24,0,pr,0,7);c.strokeStyle=PAPER;c.lineWidth=2;c.stroke();
      end=r-24-pr-8;
    }
    let fs=Math.max(7,Math.min(22,seg*r*.42));
    c.font='700 '+fs+'px '+MONO;const avail=end-48,w=c.measureText(p.label).width;if(w>avail)fs=Math.max(6,fs*avail/w);
    c.font='700 '+fs+'px '+MONO;c.textAlign='right';c.textBaseline='middle';
    c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=2;c.fillStyle=PAPER;c.fillText(p.label,end,0);
    c.restore();
  }
  c.beginPath();c.arc(cx,cy,r,0,7);c.strokeStyle=INK;c.lineWidth=5;c.stroke();
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;c.beginPath();c.arc(cx+Math.cos(a)*(r+5),cy+Math.sin(a)*(r+5),2.6,0,7);c.fillStyle=i%2?'#c78100':PAPER;c.fill();}
  c.beginPath();c.arc(cx,cy,28,0,7);c.fillStyle=PAPER;c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke();
  c.fillStyle=INK;c.font='700 11px '+MONO;c.textAlign='center';c.textBaseline='middle';c.fillText('SPIN',cx,cy);
  c.beginPath();c.moveTo(cx-17,6);c.lineTo(cx+17,6);c.lineTo(cx,52);c.closePath();c.fillStyle='#a3452b';c.fill();c.strokeStyle=INK;c.lineWidth=3;c.lineJoin='round';c.stroke();
}
const toP=n=>{const k=keyOf(n);return pool().find(p=>p.k===k)||{name:n,k};};
function rParams(seed,n){SR=seed|0;const seg=TAU/n,wi=sri(n),jit=(sr()-.5)*seg*.7,turns=5+sri(3),dur=4800+sr()*1400;return{seg,wi,jit,turns,dur};}
function rFinal(start,pr){const base=-Math.PI/2-(pr.wi+.5)*pr.seg+pr.jit;return base+TAU*Math.ceil((start+pr.turns*TAU-base)/TAU);}
/* plays one spin from its seed; used for local spins, the host, and everyone watching live (progress comes from the shared start time) */
function rPlay(o){
  hideWin();
  R.names=labels(o.names.map(toP));R.hist=(o.hist||[]).map(toP);
  const n=R.names.length,pr=rParams(o.seed,n),final=rFinal(o.rot0,pr),w=R.names[pr.wi];
  R.rot=o.rot0;R.spinning=true;busy();dirty=true;
  let lastI=Math.floor((-Math.PI/2-o.rot0)/pr.seg);const late=Date.now()-o.t0>pr.dur+2500;
  function anim(){
    const p=Math.min(1,Math.max(0,(Date.now()-o.t0)/pr.dur)),e=1-Math.pow(1-p,4);
    R.rot=o.rot0+(final-o.rot0)*e;
    const ci=Math.floor((-Math.PI/2-R.rot)/pr.seg);if(ci!==lastI){lastI=ci;if(!late)sfx('tick');}
    dirty=true;
    if(p<1){requestAnimationFrame(anim);return;}
    R.spinning=false;R.rot=final%TAU;R.hist.push(w);if(o.rm)R.names=R.names.filter(x=>x!==w);
    busy();paintRouletteUI(true);if(late)return;
    sfx('win');party();
    showWin([w],'CHOSEN TEAMMATE',o.mine?[{t:'Spin again',pri:1,f:()=>{hideWin();spin();}},{t:'Close',f:hideWin}]:[{t:'Close',f:hideWin}]);
  }
  requestAnimationFrame(anim);
}
async function spin(){
  if(R.spinning||starting)return;rSync();
  if(R.names.length<2){toast(R.names.length?'Need at least 2 names in the wheel':'Tick some names first');return;}
  const live=goLiveOK();if(live&&liveBlocked())return;
  const seed=(rnd()*2147483647)|0,names=R.names.map(p=>p.name),hist=R.hist.map(p=>p.name),rot0=R.rot%TAU,pr=rParams(seed,names.length);
  let isLive=false;
  if(live){starting=true;busy();isLive=await publish({mode:'roulette',seed,names,hist,rm:S.rm,rot0,dur:Math.round(pr.dur)});starting=false;}
  if(!isLive)setBanner(null);
  rPlay({seed,names,hist,rot0,t0:Date.now(),rm:S.rm,mine:true});
}
function paintRouletteUI(noSync){
  if(!noSync)rSync();dirty=true;
  const h=R.hist;
  logEl.innerHTML=h.length?`<p>Picked so far (${h.length})</p><div class="pk-chips">${h.map((p,i)=>`<span class="pk-chip" data-hk="${esc(p.k)}"><span class="pk-head" style="${PH[p.k]?`background-image:url(${PH[p.k]})`:''}">${PH[p.k]?'':esc(i+1)}</span>${esc(full(p.name))}</span>`).join('')}</div>`:'<p>Spin to pick a teammate.</p>';
  const b=$('#pkSpin',root);if(b)b.disabled=R.spinning;
}

/* ================= BOXING ================= */
const HP=125,BW=720,BH=440,Y0=125,Y1=412,YMIN=152,YMAX=398;
const B={sim:0,t0:null,speed:1,liveMode:false,mine:false,expect:null,standings:[],state:'ready',list:[],order:[],frame:0,clock:0,r:22,banner:'',bt:0,winners:[],shake:0,pops:[],log:[],cd:0,crowd:[],lastSnd:0};
const depth=y=>(y-Y0)/(Y1-Y0);
const bnds=y=>{const t=depth(y);return[lerp(110,30,t)+34,lerp(610,690,t)-34];};
function mkCrowd(){B.crowd=[];for(let r=0;r<3;r++)for(let i=0;i<30;i++)B.crowd.push({x:i*25+(r%2)*12+rnd()*6,y:20+r*20,c:['#4f677d','#6b2b3a','#3d5266','#7a5a3a','#3f7a5c'][ri(5)],ph:rnd()*6});}
mkCrowd();
/* builds the ring from (seed, names) only: identical on every device */
function bBuild(seed,names){
  SR=seed|0;
  const list=labels(names.map(toP)),n=list.length;
  B.state='ready';B.order=[];B.frame=0;B.winners=[];B.standings=[];B.log=[];B.pops=[];B.banner='';B.shake=0;B.bt=0;B.sim=0;B.t0=null;B.catch=false;B.silent=false;B.expect=null;B.liveMode=false;B.mine=false;B.speed=1;
  B.r=n<=4?30:n<=8?26:n<=12?23:n<=16?21:n<=24?16:n<=34?13.5:12;
  const cols=Math.max(1,Math.ceil(Math.sqrt(n*1.7))),rows=Math.max(1,Math.ceil(n/cols)),cells=[];
  for(let i=0;i<cols*rows;i++)cells.push(i);
  for(let i=cells.length-1;i>0;i--){const j=sri(i+1),t=cells[i];cells[i]=cells[j];cells[j]=t;}
  B.list=list.map((p,i)=>{
    const c=cells[i],gx=c%cols,gy=Math.floor(c/cols);
    let y=YMIN+20+(gy+.5)/rows*(YMAX-YMIN-40)+(sr()-.5)*28;y=Math.max(YMIN,Math.min(YMAX,y));
    const bb=bnds(y);let x=bb[0]+(gx+.5)/cols*(bb[1]-bb[0])+(sr()-.5)*28;x=Math.max(bb[0],Math.min(bb[1],x));
    return{p,i,x,y,vx:0,vy:0,hp:HP,face:x<BW/2?1:-1,cd:10+sri(40),atk:0,arm:0,tg:null,rt:0,state:'idle',t:Math.random()*6,hit:0,kot:0,dodge:0,mv:0};
  });
}
const ringCap=()=>S.chaos?60:16;
function ringSize(){return Math.min(chosen().length,ringCap());}
function syncWn(){const el=$('#pkWn',root);if(!el)return;const mx=Math.max(1,ringSize()-1);el.max=mx;S.winners=Math.max(1,Math.min(Math.floor(+S.winners)||1,mx));el.value=S.winners;}
function bSetup(){   /* local preview: who is in the ring right now */
  hideWin();const all=chosen(),sel=shuf(all).slice(0,ringCap());
  B.over=all.length>ringCap()?all.length-ringCap():0;
  bBuild((rnd()*2147483647)|0,sel.map(p=>p.name));paintBoxUI();dirty=true;
}
/* silent pre-run: gives the official result and how long the fight lasts */
function bSim(seed,names,winners){
  bBuild(seed,names);B.winnersN=winners;B.silent=true;quiet=true;B.state='bell';B.bt=70;
  let g=0;while(B.state!=='done'&&g++<60000){B.sim++;bStep();}
  quiet=false;return{res:(B.standings||[]).map(f=>f.p.name),steps:B.sim};
}
function bPlay(o){
  hideWin();P=[];
  bBuild(o.seed,o.names);
  B.winnersN=o.winners;B.speed=o.speed||1;B.expect=o.res||null;B.liveMode=!!o.live;B.mine=!!o.mine;
  B.t0=o.t0;B.sim=0;B.state='bell';B.bt=70;B.banner='ROUND 1';
  if(Date.now()-o.t0<1500)sfx('bell');
  busy();paintBoxUI();ensure();
}
async function bStart(){
  if(B.state==='fight'||B.state==='bell'||starting)return;
  if(B.state==='done')bSetup();
  const n=B.list.length;if(n<2){toast(n?'Need at least 2 fighters':'Tick some names first');return;}
  S.winners=Math.max(1,Math.min(S.winners,n-1));syncWn();save();
  const live=goLiveOK();if(live&&liveBlocked())return;
  const seed=(rnd()*2147483647)|0,names=B.list.map(f=>f.p.name),winners=S.winners,speed=S.speed;
  starting=true;busy();paintBoxUI();
  const sim=bSim(seed,names,winners);
  let isLive=false;
  if(live)isLive=await publish({mode:'boxing',seed,names,winners,speed,res:sim.res,dur:Math.round(sim.steps*16.6667/speed)});
  starting=false;if(!isLive)setBanner(null);
  bPlay({seed,names,winners,speed,t0:Date.now(),res:sim.res,live:isLive,mine:true});
}
function pick(f,alive){
  const o=alive.filter(x=>x!==f).sort((a,b)=>hyp(a.x-f.x,a.y-f.y)-hyp(b.x-f.x,b.y-f.y));
  if(!o.length)return null;return(o.length>1&&sr()<.3)?o[1]:o[0];
}
function addLog(t){B.log.unshift(t);if(B.log.length>40)B.log.pop();}
function ko(t,by){
  t.state='ko';t.kot=0;t.by=by;B.order.push(t);B.shake=12;sfx('ko');
  addLog(`💥 ${by.p.label} knocked out ${t.p.label}!`);
  burst(t.x,t.y-50,['#f8f3e7','#c78100','#a3452b'],26,{s:6,l:40,g:.2,z:5});
  if(B.list.filter(f=>f.state==='fight').length<=B.winnersN)finish();
}
function finish(){
  B.state='done';
  const alive=B.list.filter(f=>f.state==='fight').sort((a,b)=>b.hp-a.hp);
  alive.forEach(f=>{f.state='win';f.t=0;});
  B.winners=alive;B.standings=alive.concat(B.order.slice().reverse());
  if(B.expect&&B.expect.length){   /* trust the starter's recorded result if a device ever disagrees */
    const by=new Map(B.list.map(f=>[f.p.name,f])),ex=B.expect.map(n=>by.get(n)).filter(Boolean);
    if(ex.length===B.standings.length){B.standings=ex;B.winners=ex.slice(0,B.winnersN);}
  }
  B.banner=alive.length>1?'WINNERS!':'WINNER!';B.bt=9999;
  if(B.silent)return;
  addLog(`🏆 ${alive.map(f=>f.p.label).join(' & ')} ${alive.length>1?'are':'is'} the last standing!`);
  if(!B.catch){sfx('win');party();setTimeout(showResult,1400);}
  setTimeout(()=>{if(B.state==='done'){busy();paintBoxUI();}},50);
}
function showResult(){
  if(B.state!=='done'||!B.winners.length)return;busy();paintBoxUI();
  const mine=!B.liveMode||B.mine;
  showWin(B.winners.map(f=>f.p),B.winners.length>1?'CHOSEN TEAMMATES':'CHOSEN TEAMMATE',mine?[{t:'Fight again',pri:1,f:()=>{bSetup();bStart();}},{t:'Close',f:hideWin}]:[{t:'Close',f:hideWin}]);
}
function bStep(){
  B.clock++;
  if(B.shake>0)B.shake--;
  B.pops=B.pops.filter(p=>--p.l>0);B.pops.forEach(p=>{p.y-=.7;});
  if(B.state==='bell'){if(--B.bt<=0){B.state='fight';B.banner='FIGHT!';B.bt=60;B.list.forEach(f=>{f.state='fight';});}}
  else if(B.state==='fight'){if(B.bt>0)B.bt--;B.frame++;}
  const alive=B.list.filter(f=>f.state==='fight');
  const sudden=B.frame>60*45?1.8:1,reachBase=B.r*2.5+12;
  B.list.forEach(f=>{
    f.t+=.18;if(f.hit>0)f.hit--;if(f.dodge>0)f.dodge--;
    if(f.state==='ko'||f.state==='out'){f.kot++;return;}
    if(f.state==='win'){f.t+=.1;return;}
    if(f.state!=='fight'){return;}
    f.mv=0;
    if(!f.tg||f.tg.state!=='fight'||--f.rt<=0){f.tg=pick(f,alive);f.rt=40+sri(70);}
    if(!f.tg)return;
    const dx=f.tg.x-f.x,dy=f.tg.y-f.y,d=hyp(dx,dy)||1;
    if(Math.abs(dx)>6)f.face=dx>0?1:-1;
    if(f.cd>0)f.cd--;
    if(f.atk>0){
      f.atk--;
      if(f.atk===7&&f.tg.state==='fight'){
        if(hyp(f.tg.x-f.x,f.tg.y-f.y)<reachBase*1.3){
          if(sr()<.18){f.tg.dodge=14;f.tg.vy+=(sr()<.5?-1:1)*3;B.pops.push({x:f.tg.x,y:f.tg.y-B.r*5,t:'MISS',l:30});}
          else{
            const crit=sr()<.09,dmg=(7+sr()*9)*(crit?1.9:1)*sudden;
            f.tg.hp-=dmg;f.tg.hit=9;f.tg.vx+=f.face*(crit?6:3);
            B.pops.push({x:f.tg.x+f.face*10,y:f.tg.y-B.r*4.2,t:crit?'KO PUNCH!':['POW!','BAM!','WHAM!','BOP!'][ri(4)],l:34,c:crit?1:0});
            burst(f.tg.x,f.tg.y-B.r*3.6,['#fff3b0','#c78100','#f8f3e7'],crit?14:6,{s:4,l:22,g:.1,z:3});
            if(B.clock-B.lastSnd>3){sfx('punch');B.lastSnd=B.clock;}
            if(f.tg.hp<=0)ko(f.tg,f);
          }
        }
      }
    }else{
      const sp=1.5+((f.i*7+(B.frame>>3))%5-2)*.05;
      if(d>reachBase*.82){f.x+=dx/d*sp;f.y+=dy/d*sp*.9;f.mv=1;}
      else if(f.cd<=0){f.atk=14;f.cd=24+sri(30);f.arm^=1;}
      else{f.x+=(-dy/d)*.5*(f.i%2?1:-1);f.y+=(dx/d)*.5*(f.i%2?1:-1);f.mv=1;}
    }
  });
  const al=B.list.filter(f=>f.state==='fight');
  for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){
    const a=al[i],b=al[j],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy)||1,m=B.r*1.7;
    if(d<m){const k=(m-d)/2/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k;}
  }
  B.list.forEach(f=>{
    f.x+=f.vx;f.y+=f.vy;f.vx*=.82;f.vy*=.82;
    f.y=Math.max(YMIN,Math.min(YMAX,f.y));const bb=bnds(f.y);f.x=Math.max(bb[0],Math.min(bb[1],f.x));
    if(f.state==='ko'&&f.kot>140)f.state='out';
  });
}
function bSkip(){   /* practice rounds only: a live round stays in sync for everyone */
  if(B.liveMode||(B.state!=='bell'&&B.state!=='fight'))return;
  quiet=true;B.catch=true;let g=0;while(B.state!=='done'&&g++<60000){B.sim++;bStep();}quiet=false;B.catch=false;
  B.list.forEach(f=>{if(f.state==='ko')f.kot=999;});B.bt=0;P=[];B.t0=Date.now()-B.sim*16.6667/(B.speed||1);
  sfx('win');party();dirty=true;showResult();
}
/* drawing */
function fitFont(txt,w,maxPx){ctx.font='700 10px '+MONO;const w10=ctx.measureText(txt).width||1;return Math.min(maxPx,w*10/w10);}
function drawMan(f){
  const t=depth(f.y),s=.8+.4*t,r=B.r*s;
  const L=r*1.25,T=r*1.35,hipY=-L,shY=-L-T,hc=shY-r*.85;
  const dd=f.face;let ox=0;if(f.hit>0)ox=f.hit%2?2.5:-2.5;
  if(f.state==='out'){return;}
  ctx.save();
  let alpha=1;if(f.state==='ko'&&f.kot>80)alpha=Math.max(0,1-(f.kot-80)/55);
  ctx.globalAlpha=alpha;
  ctx.translate(f.x+ox,f.y);
  ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.ellipse(0,0,r*1.15,r*.3,0,0,7);ctx.fill();
  let jump=0;if(f.state==='win')jump=Math.abs(Math.sin(f.t*1.2))*r*.7;
  if(f.state==='idle'||f.state==='fight')jump=Math.sin(f.t*.8)*r*.04;
  ctx.translate(0,-jump);
  if(f.state==='ko'){const k=Math.min(1,f.kot/20);ctx.rotate(-dd*k*Math.PI/2*.96);ctx.translate(0,k*r*.15);}
  ctx.lineWidth=Math.max(2.2,r*.17);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=INK;
  const sw=(f.mv&&f.state==='fight')?Math.sin(f.t*2.2)*r*.55:0;
  ctx.beginPath();ctx.moveTo(0,hipY);ctx.lineTo(-r*.4-sw,0);ctx.moveTo(0,hipY);ctx.lineTo(r*.4+sw,0);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,hipY);ctx.lineTo(0,shY);ctx.stroke();
  const gc=PAL[f.i%PAL.length],gr=r*.36,sy=shY+r*.3;
  const punch=f.atk>0?Math.sin(Math.PI*(1-f.atk/14)):0;
  const hands=[];
  if(f.state==='win'){hands.push([-r*.9,hc-r*.9+Math.sin(f.t*2)*r*.15,0],[r*.9,hc-r*.9-Math.sin(f.t*2)*r*.15,0]);}
  else if(f.state==='ko'){hands.push([-r*.9,sy+r*.7,0],[r*.9,sy+r*.7,0]);}
  else{
    const back=[dd*r*.7,sy+r*.15],front=[dd*(r*1.0+(f.arm?0:punch*r*2)),sy+r*.05];
    const front2=[dd*(r*1.0+(f.arm?punch*r*2:0)),sy+r*.4];
    hands.push([back[0]*0+dd*(r*.75+(f.arm?punch*r*2:0)),back[1],f.arm&&punch>0?1:0],[front[0],front2[1]*0+sy+r*.45,!f.arm&&punch>0?1:0]);
  }
  hands.forEach(h=>{ctx.beginPath();ctx.moveTo(0,sy);if(f.state==='fight'||f.state==='idle'){ctx.lineTo(h[0]*.55,sy+r*.55);}ctx.lineTo(h[0],h[1]);ctx.stroke();});
  hands.forEach(h=>{ctx.beginPath();ctx.arc(h[0],h[1],gr*(h[2]?1.15:1),0,7);ctx.fillStyle=gc;ctx.fill();ctx.lineWidth=2;ctx.stroke();});
  ctx.lineWidth=Math.max(2.2,r*.17);
  ctx.beginPath();ctx.arc(0,hc,r,0,7);ctx.fillStyle=f.hit>0?'#f4b8a8':PAPER;ctx.fill();
  const im=img(f.p.k);let pill=false;
  if(im){ctx.save();ctx.beginPath();ctx.arc(0,hc,r-1,0,7);ctx.clip();ctx.drawImage(im,-r,hc-r,r*2,r*2);if(f.hit>0){ctx.fillStyle='rgba(210,59,59,.35)';ctx.fillRect(-r,hc-r,r*2,r*2);}ctx.restore();pill=true;}
  else{
    const fs=fitFont(f.p.label,r*1.62,r*.72);
    if(fs>=6){ctx.fillStyle=INK;ctx.font='700 '+fs+'px '+MONO;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(f.p.label,0,hc+fs*.04);}
    if(fs<8)pill=true;
  }
  ctx.beginPath();ctx.arc(0,hc,r,0,7);ctx.lineWidth=Math.max(2.2,r*.14);ctx.strokeStyle=INK;ctx.stroke();
  if(f.state==='win'){ctx.fillStyle='#d8b04a';ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();const cy=hc-r-2;ctx.moveTo(-r*.7,cy);ctx.lineTo(-r*.7,cy-r*.7);ctx.lineTo(-r*.35,cy-r*.35);ctx.lineTo(0,cy-r*.85);ctx.lineTo(r*.35,cy-r*.35);ctx.lineTo(r*.7,cy-r*.7);ctx.lineTo(r*.7,cy);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.restore();
  if(pill&&f.state!=='ko'&&(B.list.length<=16||B.nAlive<=12||f.hit>0||f.state==='win')){
    const fs=Math.max(8,Math.min(12,r*.55));ctx.font='700 '+fs+'px '+MONO;const w=ctx.measureText(f.p.label).width+10;
    ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='rgba(248,243,231,.92)';ctx.strokeStyle=INK;ctx.lineWidth=1.5;
    const px=f.x-w/2,py=f.y+4;ctx.beginPath();ctx.roundRect?ctx.roundRect(px,py,w,fs+6,5):ctx.rect(px,py,w,fs+6);ctx.fill();ctx.stroke();
    ctx.fillStyle=INK;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(f.p.label,f.x,py+(fs+6)/2+.5);ctx.restore();
  }
  if(f.state==='fight'&&B.state==='fight'){
    const bw=r*1.7,bx=f.x-bw/2,by=f.y-jump-(L+T+r*1.9)-8;
    ctx.fillStyle=INK;ctx.fillRect(bx-1.5,by-1.5,bw+3,7);ctx.fillStyle=f.hp>HP*.55?'#3f7a5c':f.hp>HP*.25?'#c78100':'#d23b3b';ctx.fillRect(bx,by,bw*Math.max(0,f.hp)/HP,4);
  }
}
function drawRing(){
  const c=ctx,sh=B.shake?(B.clock%2?3:-3):0;
  c.save();c.translate(sh,0);
  const g=c.createLinearGradient(0,0,0,BH);g.addColorStop(0,'#1f2530');g.addColorStop(.55,'#33394a');g.addColorStop(1,'#2c3440');c.fillStyle=g;c.fillRect(-10,0,BW+20,BH);
  const lg=c.createRadialGradient(BW/2,30,10,BW/2,200,420);lg.addColorStop(0,'rgba(255,235,180,.35)');lg.addColorStop(1,'rgba(255,235,180,0)');c.fillStyle=lg;c.fillRect(0,0,BW,BH);
  const cheer=B.state==='fight'||B.state==='done'?1:0;
  B.crowd.forEach(p=>{c.fillStyle=p.c;const by=Math.sin(B.clock*.12+p.ph)*(cheer?4:1);c.beginPath();c.arc(p.x,p.y+by,9,0,7);c.fill();c.fillRect(p.x-9,p.y+by+4,18,12);});
  c.fillStyle='rgba(0,0,0,.28)';c.fillRect(0,0,BW,92);
  c.fillStyle='#6b2b3a';c.beginPath();c.moveTo(95,Y0-8);c.lineTo(625,Y0-8);c.lineTo(710,Y1+14);c.lineTo(10,Y1+14);c.closePath();c.fill();
  c.fillStyle='#e8dcc0';c.beginPath();c.moveTo(110,Y0);c.lineTo(610,Y0);c.lineTo(690,Y1);c.lineTo(30,Y1);c.closePath();c.fill();
  c.strokeStyle='rgba(107,43,58,.35)';c.lineWidth=3;c.beginPath();c.moveTo(150,Y0+30);c.lineTo(570,Y0+30);c.lineTo(630,Y1-30);c.lineTo(90,Y1-30);c.closePath();c.stroke();
  c.fillStyle='rgba(107,43,58,.12)';c.font='700 46px '+MONO;c.textAlign='center';c.fillText('BSID 1-2',BW/2,285);
  const rope=['#d23b3b',PAPER,'#4f677d'];
  [0,1,2].forEach(i=>{const h=[22,46,70][i];c.strokeStyle=rope[i];c.lineWidth=4;c.beginPath();c.moveTo(110,Y0-h);c.lineTo(610,Y0-h);c.stroke();
    c.beginPath();c.moveTo(110,Y0-h);c.lineTo(30,Y1-h*1.35);c.moveTo(610,Y0-h);c.lineTo(690,Y1-h*1.35);c.stroke();});
  [[110,Y0,78],[610,Y0,78]].forEach(p=>{c.fillStyle='#8a8070';c.fillRect(p[0]-5,p[1]-p[2],10,p[2]);c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(p[0]-5,p[1]-p[2],10,p[2]);});
  c.restore();
}
function drawBox(){
  B.nAlive=B.list.filter(f=>f.state==='fight').length;
  drawRing();
  const c=ctx,sh=B.shake?(B.clock%2?3:-3):0;
  c.save();c.translate(sh,0);
  B.list.slice().sort((a,b)=>a.y-b.y).forEach(drawMan);
  [[30,Y1,90],[690,Y1,90]].forEach(p=>{c.fillStyle='#8a8070';c.fillRect(p[0]-7,p[1]-p[2],14,p[2]);c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(p[0]-7,p[1]-p[2],14,p[2]);c.fillStyle='#d23b3b';c.fillRect(p[0]-7,p[1]-p[2]+10,14,16);});
  B.pops.forEach(p=>{c.globalAlpha=Math.min(1,p.l/14);c.font='700 '+(p.c?24:17)+'px '+MONO;c.textAlign='center';c.lineWidth=4;c.strokeStyle=INK;c.strokeText(p.t,p.x,p.y);c.fillStyle=p.c?'#fff3b0':p.t==='MISS'?'#cfd8e0':'#f2a64a';c.fillText(p.t,p.x,p.y);c.globalAlpha=1;});
  if(B.banner&&(B.state==='bell'||B.state==='done'||(B.state==='fight'&&B.bt>0))){
    const big=B.state==='done'?44:56;c.font='700 '+big+'px '+MONO;c.textAlign='center';c.lineWidth=7;c.strokeStyle=INK;
    const sc=B.state==='done'?1:Math.min(1,.5+(B.state==='bell'?(70-B.bt):(60-B.bt))/20*.5);
    c.save();c.translate(BW/2,BH/2-6);c.scale(sc,sc);c.strokeText(B.banner,0,0);c.fillStyle='#f2c14e';c.fillText(B.banner,0,0);c.restore();
  }
  if(B.state==='ready'||B.state==='done'){}
  if(!B.list.length){c.fillStyle='rgba(248,243,231,.95)';c.font='700 20px '+MONO;c.textAlign='center';c.fillText('Tick some names to fill the ring',BW/2,BH/2);}
  c.restore();
}
function paintBoxUI(){
  const n=B.list.length,alive=B.state==='bell'?n:B.list.filter(f=>f.state==='fight').length;
  let h='';
  if(B.state==='ready')h=`<p>${n?`${n} fighter${n==1?'':'s'} in the ring.`:'Nobody in the ring yet.'}</p><p style="font-weight:400">${B.over?`Max ${ringCap()} per fight, so ${B.over} random ${B.over==1?'name was':'names were'} left out. Tick “${esc(W('chaos'))}” to include everyone. `:''}${esc(W('luck'))}</p>`;
  else if(B.state==='bell'||B.state==='fight')h=`<p>${alive} still standing…</p>`+B.log.slice(0,5).map(l=>`<p style="font-weight:400">${esc(l)}</p>`).join('');
  else if(B.state==='done')h=`<p>Final standings</p><div class="pk-chips">${B.standings.map((f,i)=>`<span class="pk-chip"><span class="pk-head" style="${PH[f.p.k]?`background-image:url(${PH[f.p.k]})`:''}">${PH[f.p.k]?'':(i+1)}</span>${i<B.winners.length?'🏆 ':(i+1)+'. '}${esc(full(f.p.name))}</span>`).join('')}</div>`;
  logEl.innerHTML=h;
  const run=B.state==='bell'||B.state==='fight'||starting;
  const go=$('#pkGo',root);if(go)go.disabled=run;
  const sk=$('#pkSkip',root);if(sk)sk.disabled=!((B.state==='bell'||B.state==='fight')&&!B.liveMode);
  const rs=$('#pkRes',root);if(rs)rs.disabled=run;
}

/* ---------- panels: options / buttons per mode ---------- */
function busy(){root.classList.toggle('busy',R.spinning||starting||B.state==='bell'||B.state==='fight');}
function stageTitle(){
  const t=$('#pkTitle',root),s=$('#pkSub',root);if(!t||!s)return;
  if(S.mode==='roulette'){t.textContent='🎡 '+W('rouletteName');s.textContent='';}
  else{t.textContent='🥊 '+W('ringName');s.textContent=W('stageRingSub');}
}
/* re-word everything live when the admin saves new words in Studio (no reload needed) */
function applyWords(){
  const set=(sel,v)=>{const e=$(sel,root);if(e&&e.textContent!==v)e.textContent=v;};
  set('#pkHT',W('title'));set('#pkHP',W('tag'));
  set('#pkRN',W('rouletteName'));set('#pkRS',W('rouletteSub'));set('#pkBN',W('ringName'));set('#pkBS',W('ringSub'));
  const a=$('button[data-v="teams"]',seg),b=$('button[data-v="picker"]',seg);
  if(a&&a.textContent!==W('teams'))a.textContent=W('teams');
  if(b&&b.textContent!==W('toggle'))b.textContent=W('toggle');
  set('#pkChaosT',W('chaos'));
  stageTitle();try{paintBoxUI();}catch(e){}
}
addEventListener('bw-studio',applyWords);
/* admin-only: edit the title + caption right here */
{const es=document.createElement('style');es.textContent='body:not(.admin) .pk-edit{display:none!important}.pk-edit{margin-top:8px}.pk-ef{display:flex;flex-direction:column;gap:8px;margin-top:10px;max-width:560px}.pk-ef .field{margin:0}.pk-efb{display:flex;gap:8px;flex-wrap:wrap}.pk-ef[hidden]{display:none}';document.head.appendChild(es);}
{const ef=$('#pkEF',root),et=$('#pkEt',root),ec=$('#pkEc',root),ek=$('#pkEk',root),el=$('#pkEl',root),eb=$('#pkEdit',root);
 eb.addEventListener('click',()=>{et.value=W('title');ec.value=W('tag');ek.value=W('chaos');el.value=W('luck');ef.hidden=false;eb.hidden=true;ec.focus();});
 $('#pkEx',root).addEventListener('click',()=>{ef.hidden=true;eb.hidden=false;});
 ef.addEventListener('submit',async e=>{e.preventDefault();
   const t=et.value.trim(),c=ec.value.trim(),k=ek.value.trim(),l=el.value.trim();
   if(typeof window.BW_QUICKEDIT!=='function')return toast('Open Studio > Text & logo to change this.');
   const ok=await window.BW_QUICKEDIT({'text.pkTitle':t===PKW.title?'':t,'text.pkTag':c===PKW.tag?'':c,'text.pkChaos':k===PKW.chaos?'':k,'text.pkLuck':l===PKW.luck?'':l});
   if(ok){ef.hidden=true;eb.hidden=false;applyWords();toast('Saved for everyone');}
   else toast('Could not save. Try again, or use Studio > Text & logo.');
 });}
function paintMode(){
  $$('.pk-mode',root).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===S.mode)));
  hideWin();P=[];
  if(S.mode==='roulette'){
    size(480,500);stageTitle();
    optsEl.innerHTML=`<label><input type="checkbox" id="pkRm" ${S.rm?'checked':''}> Remove the winner after each spin</label><label>Share <select id="pkShare"><option value="1">📡 Live for everyone</option><option value="0">🔒 Just me (practice)</option></select></label>`;shareUI();
    btnsEl.innerHTML=`<button type="button" class="pk-b pri" id="pkSpin">🎡 Spin the wheel</button><button type="button" class="pk-b" id="pkRst">Reset wheel</button>`;
    paintRouletteUI();
  }else{
    size(BW,BH);stageTitle();
    optsEl.innerHTML=`<label>Winners <input type="number" id="pkWn" min="1" step="1" inputmode="numeric"></label><label title="Put everyone you ticked into the ring (up to 60)"><input type="checkbox" id="pkChaos"> <span id="pkChaosT">${esc(W('chaos'))}</span></label><label>Speed <select id="pkSp"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></label><label>Share <select id="pkShare"><option value="1">📡 Live for everyone</option><option value="0">🔒 Just me (practice)</option></select></label>`;shareUI();
    $('#pkChaos',root).checked=!!S.chaos;$('#pkSp',root).value=String(S.speed);syncWn();
    btnsEl.innerHTML=`<button type="button" class="pk-b pri" id="pkGo">🔔 Ring the bell</button><button type="button" class="pk-b" id="pkSkip">⏩ Skip to result</button><button type="button" class="pk-b" id="pkRes">🔀 Reshuffle ring</button>`;
    bSetup();
  }
  busy();ensure();
}
function paintPool(){
  const all=pool(),q=$('#pkSearch',root).value.trim().toLowerCase();
  $('#pkCount',root).textContent=chosen().length+' / '+all.length+' in';
  const custom=new Set(S.custom.map(keyOf));
  $('#pkList',root).innerHTML=all.filter(p=>!q||p.name.toLowerCase().includes(q)).map(p=>{
    const on=!S.off.includes(p.k),im=PH[p.k];
    return`<div class="pk-row ${on?'':'off'}" data-k="${esc(p.k)}"><input type="checkbox" ${on?'checked':''} aria-label="Include ${esc(p.name)}"><button type="button" class="pk-av" data-av="${esc(p.k)}" title="${im?'Change or remove face photo':'Add face photo'}" style="${im?`background-image:url(${im})`:''}">${im?'':esc(sur(p.name).charAt(0).toUpperCase())}</button><span class="pk-n" title="${esc(p.name)}">${esc(p.name)}</span>${im?`<button type="button" class="pk-x" data-nophoto="${esc(p.k)}" title="Remove photo">📷✕</button>`:''}${custom.has(p.k)?`<button type="button" class="pk-x" data-rm="${esc(p.k)}" title="Remove from list">✕</button>`:''}</div>`;
  }).join('')||'<p class="pk-note" style="padding:8px">No names yet.</p>';
  const fr=window.BW_PARTNERS&&Array.isArray(window.BW_PARTNERS.free);$('#pkFree',root).hidden=!fr;
}
function poolChanged(){
  save();paintPool();
  if(S.mode==='roulette'){R.hist=R.hist.filter(h=>!S.off.includes(h.k));paintRouletteUI();}
  else{syncWn();if(B.state!=='bell'&&B.state!=='fight'&&!starting)bSetup();}
}


/* ================= LIVE BROADCAST =================
   Firestore doc picker_live/current = { id, mode, seed, names, ... startedAt }. It holds only the seed + the list, a few hundred bytes.
   Every phone replays the same round from that seed, so everyone sees the same thing at the same time, with no per-frame writes. */
let FBc=null,LV=null,playedId='',skew=0,gotFirst=false,chipEl=null,chipT=0;
async function fb(){
  if(window.__pkTestFB)return window.__pkTestFB;
  if(FBc)return FBc;
  const cfg=(window.BLOCKWALL||{}).firebaseConfig;if(!cfg||!cfg.apiKey)throw new Error('no config');
  const[A,F]=await Promise.all([import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')]);
  const dflt=()=>A.getApps().find(a=>a.name==='[DEFAULT]');
  for(let i=0;i<30&&!dflt();i++)await new Promise(r=>setTimeout(r,150));
  const app=dflt()||A.initializeApp(cfg);
  return FBc={F,db:F.getFirestore(app)};
}
const signedIn=()=>document.body.classList.contains('member');
const myName=()=>{if(document.body.classList.contains('admin'))return 'P.R.O.';try{return localStorage.getItem('blockwall-me')||'Someone'}catch(e){return 'Someone'}};
const nowS=()=>Date.now()-skew;
const visible=()=>!root.hidden&&!!root.offsetParent;
const localBusy=()=>R.spinning||starting||B.state==='bell'||B.state==='fight';
function goLiveOK(){
  if(!S.share)return false;
  if(!signedIn()){toast('Sign in to broadcast live. Running just for you.');return false;}
  if(!navigator.onLine){toast('Offline. Running just for you.');return false;}
  return true;
}
function liveBlocked(){
  if(LV&&nowS()<LV.ts+LV.dur+8000){toast('A live round is still running. Wait for it to finish.');return true;}
  return false;
}
function shareUI(){
  const sel=$('#pkShare',root);if(!sel)return;
  sel.value=S.share?'1':'0';
  if(!signedIn()){sel.title='Sign in to broadcast live. Everyone can watch.';}
}
function setBanner(d){
  const el=$('#pkLive',root);if(!el)return;
  if(!d){el.hidden=true;el.innerHTML='';return;}
  el.hidden=false;
  el.innerHTML=`<i></i><span>LIVE · ${d.mode==='roulette'?'Roulette':'Boxing ring'} · started by <b>${esc(d.by||'someone')}</b></span><small>everyone sees this in real time</small>`;
}
async function publish(d){
  try{
    const{F,db}=await fb(),id=Math.random().toString(36).slice(2)+Date.now().toString(36);
    const doc=Object.assign({id,by:myName()},d,{startedAt:F.serverTimestamp()});
    await to(F.setDoc(F.doc(db,'picker_live','current'),doc),7000);
    playedId=id;LV=Object.assign({},doc,{ts:Date.now()});setBanner(doc);
    return true;
  }catch(e){
    console.warn('picker: could not go live',e);
    toast(e&&e.code==='permission-denied'?'Live sharing is off: the Firestore rules need to allow the picker_live collection. This round runs just for you.':'Could not share this round live (check your connection). It runs just for you.');
    return false;
  }
}
function hideChip(){if(chipEl){chipEl.remove();chipEl=null;}clearTimeout(chipT);}
function showChip(ms){
  hideChip();const b=document.createElement('button');b.type='button';b.className='pk-livechip';
  b.textContent='🔴 Live now: '+(LV.mode==='roulette'?'Roulette':'Boxing ring')+' · Watch';
  b.onclick=()=>{hideChip();const t=document.querySelector('.tabs [data-tab="partners"]');if(t)t.click();const v=$('button[data-v="picker"]',seg);if(v)v.click();};
  document.body.appendChild(b);chipEl=b;chipT=setTimeout(hideChip,Math.max(4000,ms));
}
function playLive(){
  const d=LV;if(!d||d.id===playedId)return;playedId=d.id;hideChip();
  const el=Math.max(0,nowS()-d.ts),t0=Date.now()-el;
  S.mode=d.mode==='roulette'?'roulette':'boxing';
  paintMode();
  if(d.mode==='roulette')rPlay({seed:d.seed,names:d.names,hist:d.hist||[],rot0:d.rot0||0,t0,rm:d.rm,mine:false});
  else bPlay({seed:d.seed,names:d.names,winners:d.winners||1,speed:d.speed||1,t0,res:d.res,live:true,mine:false});
  setBanner(d);
}
function maybeJoin(){   /* opening the picker: follow a round in progress, or show the latest result for a few minutes */
  if(!LV||LV.id===playedId||localBusy())return;
  if(nowS()-LV.ts<LV.dur+8000+5*60000)playLive();
}
function onLive(){
  const el=nowS()-LV.ts,end=LV.dur+8000;
  if(el>end+30*60000)return;
  if(visible()&&!localBusy()){playLive();return;}
  if(el<end)showChip(end-el);
}
async function listen(){
  try{
    const{F,db}=await fb();
    F.onSnapshot(F.doc(db,'picker_live','current'),snap=>{
      if(!snap.exists())return;
      const d=snap.data({serverTimestamps:'estimate'}),ts=d.startedAt&&d.startedAt.toMillis?d.startedAt.toMillis():Date.now(),first=!gotFirst;gotFirst=true;
      if(d.id===playedId){LV=Object.assign({},d,{ts});return;}
      if(!first){const e0=Date.now()-ts;if(Math.abs(e0)<20000)skew=e0-250;}   /* a live arrival: calibrate this phone's clock against the server's */
      LV=Object.assign({},d,{ts});onLive();
    },e=>console.warn('picker live listener',e));
  }catch(e){}
}
setTimeout(listen,2500);

/* ---------- events ---------- */
seg.addEventListener('click',e=>{
  const b=e.target.closest('button[data-v]');if(!b)return;
  const on=b.dataset.v==='picker';
  $$('button',seg).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  panel.classList.toggle('pk-on',on);root.hidden=!on;
  if(on){sig=pool().map(p=>p.k).join('|');paintPool();paintMode();ensure();maybeJoin();}
});
root.addEventListener('click',e=>{
  const m=e.target.closest('.pk-mode');
  if(m){if(R.spinning||B.state==='bell'||B.state==='fight')return toast('Wait for this round to finish');S.mode=m.dataset.m;save();setBanner(null);paintMode();return;}
  const p=e.target.closest('[data-p]');
  if(p){
    const all=pool();
    if(p.dataset.p==='all')S.off=[];
    else if(p.dataset.p==='none')S.off=all.map(x=>x.k);
    else{const fk=new Set(((window.BW_PARTNERS||{}).free||[]).map(keyOf));S.off=all.filter(x=>!fk.has(x.k)).map(x=>x.k);}
    poolChanged();return;
  }
  const av=e.target.closest('[data-av]');
  if(av){fileFor=av.dataset.av;$('#pkFile',root).value='';$('#pkFile',root).click();return;}
  const np=e.target.closest('[data-nophoto]');
  if(np){delete PH[np.dataset.nophoto];sv('pkph',PH);IM.delete(np.dataset.nophoto);poolChanged();dirty=true;return;}
  const rm=e.target.closest('[data-rm]');
  if(rm){const k=rm.dataset.rm;S.custom=S.custom.filter(n=>keyOf(n)!==k);S.off=S.off.filter(x=>x!==k);delete PH[k];sv('pkph',PH);poolChanged();return;}
  const nm=e.target.closest('.pk-n');
  if(nm){const k=nm.parentNode.dataset.k;toggleK(k);return;}
  const id=e.target.id;
  if(id==='pkSpin')spin();
  else if(id==='pkRst'){if(R.spinning)return;R.hist=[];hideWin();paintRouletteUI();}
  else if(id==='pkGo')bStart();
  else if(id==='pkSkip')bSkip();
  else if(id==='pkRes'){bSetup();}
});
function toggleK(k){const i=S.off.indexOf(k);if(i<0)S.off.push(k);else S.off.splice(i,1);poolChanged();}
root.addEventListener('change',e=>{
  if(e.target.matches('.pk-row input[type=checkbox]'))toggleK(e.target.closest('.pk-row').dataset.k);
  else if(e.target.id==='pkRm'){S.rm=e.target.checked;save();paintRouletteUI();}
  else if(e.target.id==='pkWn'){S.winners=Math.floor(+e.target.value)||1;syncWn();save();}
  else if(e.target.id==='pkChaos'){S.chaos=e.target.checked;save();syncWn();if(B.state!=='bell'&&B.state!=='fight'&&!starting)bSetup();}
  else if(e.target.id==='pkSp'){S.speed=+e.target.value;save();}
  else if(e.target.id==='pkShare'){S.share=e.target.value==='1';save();}
});
$('#pkSearch',root).addEventListener('input',paintPool);
$('#pkAdd',root).addEventListener('submit',e=>{
  e.preventDefault();const inp=$('#pkNew',root),v=inp.value.trim().replace(/\s+/g,' ');if(!v)return;
  const k=keyOf(v);if(pool().some(p=>p.k===k)){toast('Already in the list');return;}
  S.custom.push(v);S.off=S.off.filter(x=>x!==k);inp.value='';poolChanged();
});
cv.addEventListener('click',e=>{
  if(S.mode!=='roulette')return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*CW/r.width,y=(e.clientY-r.top)*CH/r.height;
  if(Math.hypot(x-CW/2,y-262)<34)spin();
});
let fileFor='';
$('#pkFile',root).addEventListener('change',e=>{
  const f=e.target.files&&e.target.files[0],k=fileFor;if(!f||!k)return;
  const fr=new FileReader();
  fr.onerror=()=>toast('Could not read that file');
  fr.onload=()=>{
    const im=new Image();
    im.onerror=()=>toast("That photo format isn't supported. Try a JPG or PNG.");
    im.onload=()=>{
      const S0=128,c=document.createElement('canvas');c.width=c.height=S0;
      const m=Math.min(im.width,im.height),sx=(im.width-m)/2,sy=(im.height-m)*.2;
      c.getContext('2d').drawImage(im,sx,sy,m,m,0,0,S0,S0);
      const old=PH[k];PH[k]=c.toDataURL('image/jpeg',.8);
      if(!sv('pkph',PH)){if(old)PH[k]=old;else delete PH[k];toast('Not enough storage on this device for more photos');return;}
      IM.delete(k);poolChanged();dirty=true;toast('Photo saved');
    };
    im.src=fr.result;
  };
  fr.readAsDataURL(f);
});
let sig='';
addEventListener('bw-roster',()=>{
  if(root.hidden)return;const n=pool().map(p=>p.k).join('|');if(n===sig)return;sig=n;   /* ignore team edits; only react to a changed class list */
  if(R.spinning||B.state==='bell'||B.state==='fight')return;
  paintPool();if(S.mode==='roulette')paintRouletteUI();else if(B.state==='ready')bSetup();
});

/* ---------- main loop (runs only while the picker is on screen) ---------- */
function ensure(){if(loopOn||root.hidden||!root.offsetParent)return;loopOn=true;last=performance.now();acc=0;requestAnimationFrame(loop);}
function loop(now){
  if(root.hidden||!root.offsetParent||document.hidden){loopOn=false;return;}
  requestAnimationFrame(loop);
  if(S.mode==='boxing'){
    if(B.t0){   /* a round is on a shared clock: steps are driven by wall time, so every phone lands on the same frame */
      const target=Math.floor((Date.now()-B.t0)*(B.speed||1)/16.6667);
      if(target-B.sim>150){quiet=true;B.catch=true;}
      let g=0;while(B.sim<target&&g++<60000){B.sim++;bStep();}
      quiet=false;B.catch=false;
    }else{acc+=Math.min(50,now-last);while(acc>=16.67){acc-=16.67;bStep();}}
    drawBox();
  }else if(dirty||R.spinning){ drawWheel();dirty=false; }
  last=now;drawFx();
  if(S.mode==='boxing'&&(B.state==='bell'||B.state==='fight')&&now-lastUI>350){lastUI=now;paintBoxUI();}
}
addEventListener('blockwall-tab',()=>setTimeout(ensure,50));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ensure();});
paintPool();
})();
