/* Extras (extras.js): small, additive helpers. Safe to delete: remove the <script src="extras.js"> line
   (and the data-share button / data-pid in index.html is harmless) and the site works exactly as before.
   1) Offline pill            : a clear "Offline: showing saved copy" note, and "Back online" when it returns
   2) Share an announcement   : "🔗 Share" button on each card; the link opens straight to that post
   3) New-content dots        : a dot on Poll / Resources when something new was added since you last opened it
   4) "More" menu on phones   : main tabs stay in the bar, the rest sit under "More" (computers are unchanged)
   5) Search everything       : 🔍 button (or press "/") searches announcements, files, polls and sections
   6) Calm mode               : in the Aa menu, turns off animations on this device
   7) Bigger tap targets      : for the small buttons on touch screens */
(function(){
if(window.__bwExtras)return;window.__bwExtras=1;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches||ls.get('bw_calm')==='1'}catch(e){return false}})();
const D=()=>window.BW_DATA||{};
const ms=x=>{const c=x&&x.createdAt;if(!c)return 0;if(typeof c.toMillis==='function')return c.toMillis();if(c.seconds)return c.seconds*1000;return +c||0;};
const norm=t=>String(t==null?'':t).toLowerCase();
const raf=(()=>{let q=0;return f=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;f();});};});

/* ---------- styles ---------- */
const st=document.createElement('style');
st.textContent=`
#bwXt{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:9000;max-width:min(92vw,420px);background:var(--ink,#2c3440);color:var(--paper,#f8f3e7);padding:10px 16px;border-radius:999px;font:600 .84rem var(--mono,monospace);text-align:center;transition:opacity .25s,transform .25s}
#bwXt.on{opacity:1;transform:translate(-50%,0)}
#bwOff{position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:8000;background:#c78100;color:#fff;border:2px solid var(--ink,#2c3440);border-radius:999px;padding:7px 16px;font:700 .78rem var(--mono,monospace);box-shadow:3px 3px 0 var(--ink,#2c3440);max-width:92vw;text-align:center}
#bwOff[hidden]{display:none}
#bwOff.ok{background:#238a62}
.bw-dot{display:inline-block;width:9px;height:9px;margin-left:6px;border-radius:50%;background:#d23b3b;vertical-align:middle;box-shadow:0 0 0 2px var(--paper,#fff)}
.card.bw-flash{animation:bwFlash 2.4s ease-out}
@keyframes bwFlash{0%,35%{box-shadow:0 0 0 4px var(--accent,#4f677d),0 0 0 10px var(--accent-soft,rgba(79,103,125,.25))}100%{}}
.card .meta .mini[data-share]{margin-left:auto}
.bw-more{display:none}
@media (max-width:760px){
  .tabs.bw-grouped button.bw-sec:not([aria-selected="true"]){display:none!important}
  .tabs.bw-grouped .bw-more{display:inline-block}
}
#bwSheetBack{position:fixed;inset:0;z-index:2700;background:rgba(30,22,16,.45)}
#bwSheet{position:fixed;left:0;right:0;bottom:0;z-index:2710;background:var(--paper,#f8f3e7);color:var(--ink,#2c3440);border-top:2px solid var(--ink,#2c3440);border-radius:16px 16px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -14px 30px -12px rgba(40,25,10,.5);max-height:80vh;overflow:auto}
#bwSheet[hidden],#bwSheetBack[hidden]{display:none}
#bwSheet h3{margin:0 0 10px;font:700 .8rem var(--mono,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#6b7c87)}
#bwSheet .bw-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#bwSheet .bw-si{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:48px;padding:10px 14px;border:1.5px solid var(--line,#cdbf9f);border-radius:10px;background:transparent;color:inherit;font:600 .9rem var(--mono,monospace);cursor:pointer;text-align:left}
#bwSheet .bw-si[aria-current="true"]{background:var(--accent,#4f677d);color:var(--accent-ink,#fff);border-color:var(--accent-2,#3b556b)}
#gs{position:fixed;inset:0;z-index:2800;background:rgba(30,22,16,.5);display:flex;justify-content:center;align-items:flex-start;padding:max(14px,env(safe-area-inset-top,0px)) 12px 12px}
#gs[hidden]{display:none}
#gs .gs-box{width:min(620px,100%);max-height:calc(100vh - 28px);display:flex;flex-direction:column;background:var(--paper,#f8f3e7);color:var(--ink,#2c3440);border:2px solid var(--ink,#2c3440);border-radius:14px;box-shadow:0 18px 40px -14px rgba(40,25,10,.6);overflow:hidden}
#gs .gs-top{display:flex;gap:8px;padding:12px;border-bottom:1px solid var(--line,#cdbf9f)}
#gs input{flex:1;min-width:0;font-size:1rem;padding:11px 12px;border:1.5px solid var(--line,#cdbf9f);border-radius:8px;background:var(--bg,#fff);color:inherit}
#gs .gs-x{border:1.5px solid var(--line,#cdbf9f);background:transparent;color:inherit;border-radius:8px;padding:0 14px;font:700 .8rem var(--mono,monospace);cursor:pointer}
#gs .gs-res{overflow:auto;padding:6px 8px 12px}
#gs .gs-h{margin:12px 6px 4px;font:700 .7rem var(--mono,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#6b7c87)}
#gs .gs-i{display:block;width:100%;text-align:left;padding:10px 12px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;cursor:pointer;text-decoration:none}
#gs .gs-i:hover,#gs .gs-i:focus-visible{background:var(--accent-soft,rgba(79,103,125,.14))}
#gs .gs-i b{display:block;font-size:.92rem}
#gs .gs-i span{display:block;font-size:.78rem;color:var(--muted,#6b7c87);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#gs .gs-none{padding:18px 8px;color:var(--muted,#6b7c87);text-align:center}
#sizePop .bw-calm{display:flex;align-items:center;gap:8px;margin:12px 0 0;padding-top:10px;border-top:1px solid var(--line,#cdbf9f);font-size:.82rem;cursor:pointer}
#sizePop .bw-calm input{width:18px;height:18px}
html.bw-calm *,html.bw-calm *::before,html.bw-calm *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
html.bw-calm .reveal{opacity:1}
@media (pointer:coarse){.mini{min-height:38px}}
`;
document.head.appendChild(st);

/* ---------- tiny toast ---------- */
let tt;
function say(m){let t=$('#bwXt');if(!t){t=document.createElement('div');t.id='bwXt';t.setAttribute('role','status');document.body.appendChild(t);}
  t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600);}

/* ---------- 1) offline pill ---------- */
(function(){
  const pill=document.createElement('div');pill.id='bwOff';pill.hidden=true;pill.setAttribute('role','status');document.body.appendChild(pill);
  let was=false,hideT;
  const place=()=>{const n=$('.nav');const b=n?n.getBoundingClientRect().bottom:0;pill.style.top=(Math.max(0,b)+8)+'px';};
  function upd(){
    clearTimeout(hideT);
    if(navigator.onLine===false){was=true;pill.className='';pill.textContent='📴 Offline: showing the last saved copy';place();pill.hidden=false;}
    else if(was){was=false;pill.className='ok';pill.textContent='✅ Back online';place();pill.hidden=false;hideT=setTimeout(()=>{pill.hidden=true;},2200);}
    else pill.hidden=true;
  }
  addEventListener('offline',upd);addEventListener('online',upd);upd();
})();

/* ---------- 2) share an announcement ---------- */
const baseUrl=()=>location.href.split(/[?#]/)[0];
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t);
  return new Promise((res,rej)=>{try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();ok?res():rej();}catch(e){rej(e);}});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-share]');if(!b)return;
  const id=b.dataset.share,p=(D().posts||[]).find(x=>x.id===id);
  const url=baseUrl()+'?post='+encodeURIComponent(id)+'#announcement';
  const title=p?(p.subject||p.title||'Announcement'):'Announcement';
  if(navigator.share){navigator.share({title:'BSID 1-2: '+title,url}).catch(()=>{});return;}
  copyText(url).then(()=>say('Link copied. Paste it in the group chat.'),()=>say('Could not copy. Long-press the address bar to copy the page link.'));
});
function focusPost(id){
  const c=$('.card[data-pid="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');
  if(!c)return false;
  const panel=c.closest('.tabpanel');if(panel&&panel.hidden)return false;
  c.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});
  c.classList.remove('bw-flash');void c.offsetWidth;c.classList.add('bw-flash');
  setTimeout(()=>c.classList.remove('bw-flash'),2600);
  return true;
}
function waitFor(fn,ms,done){const t0=Date.now();(function tick(){if(fn()){done&&done(true);return;}if(Date.now()-t0>ms){done&&done(false);return;}setTimeout(tick,300);})();}
function goPost(id,title){
  const tab=$('.tabs [data-tab="announcement"]')||$('[data-go="announcement"]');if(tab)tab.click();
  waitFor(()=>focusPost(id),2200,ok=>{
    if(ok)return;
    const q=$('#q');if(q&&title){q.value=title;q.dispatchEvent(new Event('input',{bubbles:true}));
      waitFor(()=>focusPost(id),1800,ok2=>{if(!ok2)say('Could not find that post. It may be archived.');});}
    else say('Could not find that post. It may be archived.');
  });
}
(function(){
  let id=null;try{id=new URLSearchParams(location.search).get('post');}catch(e){}
  if(!id)return;
  waitFor(()=>focusPost(id),15000,ok=>{
    try{history.replaceState(null,'',baseUrl()+location.hash);}catch(e){}
    if(!ok)say('That post is not on the board any more. It may be archived.');
  });
})();

/* ---------- 3) new-content dots + 4) "More" menu ---------- */
const tabsEl=$('.tabs[role="tablist"]')||$('.tabs');
const PRIMARY=['home','announcement','calendar','resources'];
const DOT={poll:{k:'bw_seen_poll',src:'polls',vis:x=>true},resources:{k:'bw_seen_res',src:'resources',vis:x=>x.approved!==false}};
const curTab=()=>(location.hash||'#home').slice(1);
function setDot(btn,on){
  if(!btn)return;let d=$('.bw-dot',btn);
  if(on&&!d){d=document.createElement('i');d.className='bw-dot';d.setAttribute('aria-hidden','true');d.title='New';btn.appendChild(d);}
  else if(!on&&d)d.remove();
}
const dotState={};
function dots(){
  const data=D(),cur=curTab();
  Object.keys(DOT).forEach(t=>{
    const c=DOT[t],arr=data[c.src];if(!Array.isArray(arr))return;
    const lat=arr.filter(c.vis).reduce((m,x)=>Math.max(m,ms(x)),0);
    let seen=ls.get(c.k);
    if(seen===null){ls.set(c.k,String(lat));seen=String(lat);}            /* first visit: old content is not "new" */
    if(cur===t&&+seen<lat){ls.set(c.k,String(lat));seen=String(lat);}      /* looking at it now: mark as seen */
    dotState[t]=+seen<lat;
    setDot($('[data-tab="'+t+'"]',tabsEl||document),dotState[t]);
  });
  paintMore();
}
let more=null,sheet=null,back=null;
function secondary(){return $$('[data-tab]',tabsEl).filter(b=>!PRIMARY.includes(b.dataset.tab)&&b.style.display!=='none');}
function labelOf(b){const c=b.cloneNode(true);$$('.bw-dot,.cnt',c).forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim();}
function group(){
  if(!tabsEl)return;
  tabsEl.classList.add('bw-grouped');
  $$('[data-tab]',tabsEl).forEach(b=>b.classList.toggle('bw-sec',!PRIMARY.includes(b.dataset.tab)));
  if(!more){more=document.createElement('button');more.type='button';more.className='bw-more';more.setAttribute('aria-haspopup','dialog');more.setAttribute('aria-expanded','false');more.textContent='More ▾';
    more.addEventListener('click',()=>openSheet(true));}
  if(tabsEl.lastElementChild!==more)tabsEl.appendChild(more);
  paintMore();
}
function paintMore(){
  if(!more)return;
  const any=secondary().some(b=>$('.bw-dot',b)||$('.cnt:not([hidden])',b));
  setDot(more,any);
}
function openSheet(on){
  if(!sheet){
    back=document.createElement('div');back.id='bwSheetBack';back.hidden=true;back.addEventListener('click',()=>openSheet(false));
    sheet=document.createElement('div');sheet.id='bwSheet';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','More sections');
    sheet.addEventListener('click',e=>{if(e.target.closest('[data-go]'))openSheet(false);});
    document.body.append(back,sheet);
  }
  if(on){
    const cur=curTab();
    sheet.innerHTML='<h3>More sections</h3><div class="bw-grid">'+secondary().map(b=>{const id=b.dataset.tab;
      return '<button type="button" class="bw-si" data-go="'+esc(id)+'" aria-current="'+(cur===id)+'"><span>'+esc(labelOf(b))+'</span>'+($('.bw-dot',b)?'<i class="bw-dot" aria-hidden="true"></i>':'')+'</button>';}).join('')+'</div>';
    back.hidden=false;sheet.hidden=false;more&&more.setAttribute('aria-expanded','true');
    const f=$('.bw-si',sheet);if(f)f.focus();
  }else{
    if(sheet.hidden)return;back.hidden=true;sheet.hidden=true;more&&more.setAttribute('aria-expanded','false');more&&more.focus();
  }
}
const refresh=raf();
function refreshAll(){refresh(()=>{group();dots();});}
addEventListener('bw-data',refreshAll);addEventListener('blockwall-tab',refreshAll);addEventListener('hashchange',refreshAll);addEventListener('bw-studio',refreshAll);
if(tabsEl){try{new MutationObserver(refreshAll).observe(tabsEl,{childList:true,subtree:true,characterData:true});}catch(e){}}
group();dots();

/* ---------- 5) search everything ---------- */
(function(){
  const nav=$('.nav'),anchor=$('#sndBtn');if(!nav)return;
  const btn=document.createElement('button');btn.type='button';btn.id='gsBtn';btn.className='snd-btn';btn.setAttribute('aria-label','Search the site');btn.title='Search the site  ( / )';btn.textContent='🔍';
  anchor?anchor.before(btn):nav.appendChild(btn);
  const ov=document.createElement('div');ov.id='gs';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Search the site');
  ov.innerHTML='<div class="gs-box"><div class="gs-top"><input id="gsQ" type="search" placeholder="Search announcements, files, polls, sections…" autocomplete="off" aria-label="Search the site"><button type="button" class="gs-x" id="gsX">Close</button></div><div class="gs-res" id="gsRes" aria-live="polite"></div></div>';
  document.body.appendChild(ov);
  const q=$('#gsQ',ov),res=$('#gsRes',ov);let last=null;
  const hit=(hay,words)=>{const h=norm(hay);return words.every(w=>h.includes(w));};
  const snip=(t,n)=>{t=String(t||'').replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n-1)+'…':t;};
  function build(){
    const words=norm(q.value).split(/\s+/).filter(Boolean),d=D();
    const sec=$$('[data-tab]',tabsEl||document).filter(b=>b.style.display!=='none').map(b=>({id:b.dataset.tab,name:labelOf(b)})).filter((s,i,a)=>a.findIndex(z=>z.id===s.id)===i);
    let posts=(d.posts||[]).slice().sort((a,b)=>ms(b)-ms(a)),files=(d.resources||[]).filter(x=>x.approved!==false),polls=d.polls||[];
    let secs=sec;
    if(words.length){
      secs=sec.filter(s=>hit(s.name,words));
      posts=posts.filter(p=>hit([p.title,p.subject,p.body].concat(p.checklist||[]).join(' '),words));
      files=files.filter(f=>hit([f.title,f.subject,f.badge,f.uploader].join(' '),words));
      polls=polls.filter(p=>hit(p.question,words));
    }else{secs=[];posts=posts.filter(p=>!p.archived).slice(0,5);files=[];polls=[];}
    let h='';
    if(secs.length)h+='<div class="gs-h">Sections</div>'+secs.slice(0,6).map(s=>'<button type="button" class="gs-i" data-go="'+esc(s.id)+'"><b>'+esc(s.name)+'</b></button>').join('');
    if(posts.length)h+='<div class="gs-h">'+(words.length?'Announcements':'Latest announcements')+'</div>'+posts.slice(0,6).map(p=>'<button type="button" class="gs-i" data-post="'+esc(p.id)+'"><b>'+esc(p.subject||p.title||'Announcement')+(p.archived?' (archived)':'')+'</b>'+(p.body?'<span>'+esc(snip(p.body,110))+'</span>':'')+'</button>').join('');
    const okU=u=>/^https?:\/\//i.test(String(u||''));
    if(files.length)h+='<div class="gs-h">Files &amp; links</div>'+files.slice(0,6).map(f=>okU(f.url)?'<a class="gs-i" href="'+esc(f.url)+'" target="_blank" rel="noopener noreferrer"><b>'+esc(f.title||'Untitled')+'</b><span>'+esc([f.subject,f.badge].filter(Boolean).join(' · '))+'</span></a>':'').join('');
    if(polls.length)h+='<div class="gs-h">Polls</div>'+polls.slice(0,4).map(p=>'<button type="button" class="gs-i" data-go="poll"><b>'+esc(snip(p.question,90))+'</b></button>').join('');
    if(!h)h='<div class="gs-none">'+(words.length?'Nothing found. Try fewer or different words.':'Type to search.')+'</div>';
    res.innerHTML=h;
  }
  function open(on){
    if(on){last=document.activeElement;ov.hidden=false;q.value='';build();setTimeout(()=>q.focus(),30);}
    else{if(ov.hidden)return;ov.hidden=true;try{last&&last.focus&&last.focus();}catch(e){}}
  }
  btn.addEventListener('click',()=>open(true));
  $('#gsX',ov).addEventListener('click',()=>open(false));
  ov.addEventListener('click',e=>{if(e.target===ov)open(false);});
  q.addEventListener('input',build);
  addEventListener('bw-data',()=>{if(!ov.hidden)build();});
  res.addEventListener('click',e=>{
    const p=e.target.closest('[data-post]');
    if(p){const id=p.dataset.post,post=(D().posts||[]).find(x=>x.id===id);open(false);goPost(id,post?(post.subject||post.title):'');return;}
    if(e.target.closest('[data-go]')||e.target.closest('a'))open(false);   /* the site's own tab handler does the switching */
  });
  ov.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();open(false);return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      const items=$$('.gs-i',res);if(!items.length)return;e.preventDefault();
      const i=items.indexOf(document.activeElement);
      const n=e.key==='ArrowDown'?(i<0?0:Math.min(items.length-1,i+1)):(i<=0?-1:i-1);
      (n<0?q:items[n]).focus();
    }
  });
  addEventListener('keydown',e=>{
    if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;
    const t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
    if(!ov.hidden)return;e.preventDefault();open(true);
  });
})();

/* ---------- 6) calm mode (inside the Aa menu) ---------- */
(function(){
  const pop=$('#sizePop');if(!pop||$('#bwCalm'))return;
  const l=document.createElement('label');l.className='bw-calm';
  l.innerHTML='<input type="checkbox" id="bwCalm"> <span>Calm mode: turn off animations on this device</span>';
  pop.appendChild(l);
  const c=$('#bwCalm',l);c.checked=ls.get('bw_calm')==='1';
  c.addEventListener('change',()=>{
    document.documentElement.classList.toggle('bw-calm',c.checked);
    try{c.checked?localStorage.setItem('bw_calm','1'):localStorage.removeItem('bw_calm');}catch(e){}
    say(c.checked?'Calm mode on. The intro and motion effects fully switch off next time you open the site.':'Calm mode off.');
  });
})();
})();
