/* Site Studio + Immersive layer  (site.js)
   1) SITE STUDIO: admins get a "Studio" button. From it they can rename / reorder / hide tabs, build brand-new tabs
      out of ready-made blocks (text, images, links, tables, checklists, FAQ, embeds...), change the site's wording,
      colors, home extras and motion effects, WITHOUT touching code. Saved to Firestore (site_settings/studio) so every
      device updates live; also cached on each device so it paints instantly and works offline.
   2) IMMERSIVE LAYER: intro splash, page transitions, scroll bar, parallax, light spotlight, tap rings, swipe between
      tabs, haptics. All additive: it never moves or resizes your existing layout, and it switches itself off for
      people who use "reduce motion". Every effect can be turned off in Studio > Motion.
   Safe to delete: remove the <script src="site.js"> line and the site goes back to exactly how it was. */
(function(){
if(window.__bwSite)return;window.__bwSite=1;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clone=o=>JSON.parse(JSON.stringify(o));
const CFG=window.BLOCKWALL||{};
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const CK='bw_studio_cache';
const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('bw_calm')==='1'}catch(e){return false}})();
const FINE=(()=>{try{return matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}})();
const T0=performance.now();

const DEFAULTS={v:1,text:{},theme:{},
  tabs:{order:[],builtin:{},custom:[]},
  home:{tickerOn:false,ticker:'',tickerSpeed:'normal',quick:'',hideWeek:false,hideLive:false,hidePens:false},
  fx:{splash:true,splashLen:'normal',trans:true,prog:true,spot:true,swipe:true,haptic:false,ripple:true}};
function merge(a,b){for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k];}return a;}
const norm=o=>merge(clone(DEFAULTS),o&&typeof o==='object'?clone(o):{});
const getP=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
function setP(o,p,v){const ks=p.split('.');let a=o;for(let i=0;i<ks.length-1;i++){const k=ks[i];if(a[k]==null||typeof a[k]!=='object')a[k]=/^\d+$/.test(ks[i+1])?[]:{};a=a[k];}a[ks[ks.length-1]]=v;}

/* ---------- originals (captured BEFORE any change, so "blank" always means "use the original") ---------- */
const tabsEl=$('.tabs[role="tablist"]')||$('.tabs');
const wrapEl=$('.wrap');
if(!tabsEl||!wrapEl)return;
const firstTxt=el=>{for(const n of el.childNodes)if(n.nodeType===3&&n.nodeValue.trim())return n.nodeValue.trim();return '';};
const BUILTIN=$$('[data-tab]',tabsEl).map(b=>({id:b.dataset.tab,label:firstTxt(b)}));
const BI=Object.fromEntries(BUILTIN.map(b=>[b.id,b.label]));
const brandEl=$('.brand'),h1=$('.hero h1');
const ORIG={
  main:(()=>{const n=h1&&[...h1.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());return n?n.nodeValue.trim():'BSID'})(),
  accent:(()=>{const s=h1&&$('span',h1);return s?s.textContent.trim():'1-2'})(),
  eyebrow:(()=>{const e=$('.hero .eyebrow');return e?firstTxt(e):''})(),
  dim:(()=>{const e=$('.hero .dim');return e?e.textContent.trim():''})(),
  logo:(()=>{const i=$('.brand .logo');return i?i.getAttribute('src'):'assets/logo.png'})(),
  cta:$$('.hero .cta .btn[data-go]').map(b=>({label:b.textContent.trim(),go:b.dataset.go}))
};

/* ---------- page headings + subtitles (editable in Studio > Words) ---------- */
const HEADS=[['calendar','Calendar'],['gallery','Gallery'],['officers','Officers'],['resources','Resources'],['partners','Partners'],['poll','Poll'],['feedback','Suggestion box']];
const LBLS=[['pollKicker','.pollpanel .poll-kicker','Small line above the poll headline'],['pbCmt','#cmtBox .phead h3','Partners: comments box title'],['pbList','.plistbox .phead h3','Partners: class list title'],['pbTeams','.teamsbox .phead h3','Partners: teams box title']];
const hTitle=id=>$('.tabpanel[data-panel="'+id+'"] .section-title');
const introOf=id=>{const e=hTitle(id);const n=e&&e.nextElementSibling;return n&&n.matches('p.note')&&!n.hasAttribute('data-bws')?n:null;};
const HO={};HEADS.forEach(([id])=>{const e=hTitle(id),i=introOf(id);HO[id]={t:e?e.textContent.trim():'',s:i?i.textContent.trim():''};});
const LO={};LBLS.forEach(([k,sel])=>{const e=$(sel);LO[k]=e?e.textContent.trim():'';});
function applyHeads(t){
  HEADS.forEach(([id])=>{
    const e=hTitle(id);if(!e)return;
    const nt=t['h_'+id]||HO[id].t;if(e.textContent!==nt)e.textContent=nt;
    const sub=(t['s_'+id]||'').trim(),ex=introOf(id);
    if(ex){const v=sub||HO[id].s;if(ex.textContent!==v)ex.textContent=v;ex.hidden=!v;return;}
    let mine=e.nextElementSibling&&e.nextElementSibling.hasAttribute('data-bws')?e.nextElementSibling:null;
    if(sub){if(!mine){mine=document.createElement('p');mine.className='note';mine.setAttribute('data-bws','1');mine.style.maxWidth='640px';e.after(mine);}if(mine.textContent!==sub)mine.textContent=sub;}
    else if(mine)mine.remove();
  });
  LBLS.forEach(([k,sel])=>{const e=$(sel);if(!e)return;const v=t[k]||LO[k];if(v&&e.textContent!==v)e.textContent=v;});
}

/* ---------- state ---------- */
let saved=(()=>{try{return norm(JSON.parse(localStorage.getItem(CK)||'{}'))}catch(e){return norm({})}})();
let draft=null,dirty=false,view='menu',editIdx=null;
const isOpen=()=>{try{return !ov.hidden}catch(e){return false}};
let fs=null,dbx=null,ref=null;
const FX=k=>{const f=(isOpen()&&draft?draft:saved).fx;return !RM&&f[k]!==false;};
const orderedIds=S=>{const ids=BUILTIN.map(b=>b.id).concat((S.tabs.custom||[]).map(c=>c.id));const o=(S.tabs.order||[]).filter(i=>ids.includes(i));ids.forEach(i=>{if(!o.includes(i))o.push(i);});return o;};
const labelOf=(id,S)=>{const c=(S.tabs.custom||[]).find(c=>c.id===id);if(c)return c.label||'Untitled';const b=S.tabs.builtin[id]||{};return b.label||BI[id]||id;};

/* ---------- safe text helpers ---------- */
const okUrl=u=>/^(https?:\/\/|mailto:|tel:|#)/i.test(u);
function linkHtml(text,u){
  if(!okUrl(u))return text;
  if(u[0]==='#'){const id=u.slice(1).replace(/[^\w-]/g,'');return '<a href="#'+id+'" data-go="'+id+'">'+text+'</a>';}
  return '<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
}
function md(s){
  let h=esc(s);
  h=h.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g,(m,t,u)=>linkHtml(t,u));
  h=h.replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>');
  h=h.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g,(m,p,u)=>p+linkHtml(u,u));
  return h.split(/\n{2,}/).map(p=>'<p>'+p.replace(/\n/g,'<br>')+'</p>').join('');
}
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return (h>>>0).toString(36);};
function embedUrl(u){
  u=String(u||'').trim();if(!/^https:\/\//i.test(u))return {src:'',yt:false};
  let m=u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/i);
  if(m)return {src:'https://www.youtube.com/embed/'+m[1],yt:true};
  m=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/i);if(m)return {src:'https://drive.google.com/file/d/'+m[1]+'/preview',yt:false};
  if(/docs\.google\.com\/(document|presentation|spreadsheets|forms)\//i.test(u))return {src:u.replace(/\/(edit|view)(\?.*)?(#.*)?$/,'/preview').replace(/\/viewform.*$/,'/viewform?embedded=true'),yt:false};
  return {src:u,yt:false};
}

/* ---------- custom tab pages ---------- */
function blockHtml(b,tabId){
  switch(b.t){
    case 'heading':return '<h3 class="bwc-h">'+esc(b.text||'')+'</h3>';
    case 'text':return '<div class="bwc-p">'+md(b.text||'')+'</div>';
    case 'image':{if(!/^https?:\/\//i.test(b.url||''))return '';return '<figure class="bwc-img"><a href="'+esc(b.url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(b.url)+'" alt="'+esc(b.cap||'')+'" loading="lazy"></a>'+(b.cap?'<figcaption>'+esc(b.cap)+'</figcaption>':'')+'</figure>';}
    case 'links':return '<div class="bwc-links">'+lines(b.lines).map(l=>{const [a,...r]=l.split('|');const label=esc(a.trim()),u=(r.join('|')||'').trim();if(!u)return '';
        if(u[0]==='#')return '<button type="button" class="bwc-btn" data-go="'+esc(u.slice(1).replace(/[^\w-]/g,''))+'">'+label+'</button>';
        return okUrl(u)?'<a class="bwc-btn" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':'';}).join('')+'</div>';
    case 'table':{const rows=lines(b.lines).map(r=>r.split('|').map(c=>c.trim()));if(!rows.length)return '';const head=b.head!==false;
      const td=(r,t)=>'<tr>'+r.map(c=>'<'+t+'>'+esc(c)+'</'+t+'>').join('')+'</tr>';
      return '<div class="bwc-tw"><table class="bwc-table">'+(head?'<thead>'+td(rows[0],'th')+'</thead>':'')+'<tbody>'+rows.slice(head?1:0).map(r=>td(r,'td')).join('')+'</tbody></table></div>';}
    case 'checklist':{const it=lines(b.lines);let on=0;
      const li=it.map(x=>{const k='bw_chk_'+tabId+'_'+hash(x);let v=false;try{v=localStorage.getItem(k)==='1'}catch(e){}if(v)on++;return '<label class="bwc-ck"><input type="checkbox" data-ck="'+k+'"'+(v?' checked':'')+'><span>'+esc(x)+'</span></label>';}).join('');
      return '<div class="bwc-chk" data-total="'+it.length+'"><div class="bwc-cnt"><b>'+on+'</b>/'+it.length+' done <small>(saved on this device)</small></div>'+li+'</div>';}
    case 'faq':return '<div class="bwc-faq">'+lines(b.lines).map(l=>{const i=l.indexOf('::');const q=i<0?l:l.slice(0,i),a=i<0?'':l.slice(i+2);return '<details><summary>'+esc(q.trim())+'</summary><div>'+md(a.trim())+'</div></details>';}).join('')+'</div>';
    case 'embed':{const e=embedUrl(b.url);if(!e.src)return '';const h=parseInt(b.h,10);
      return '<div class="bwc-embed'+(e.yt?' yt':'')+'"'+(!e.yt?' style="height:'+(h>120&&h<2000?h:480)+'px"':'')+'><iframe src="'+esc(e.src)+'" loading="lazy" allowfullscreen referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-presentation allow-forms" title="Embedded content"></iframe></div>';}
    case 'callout':return '<div class="bwc-co t-'+esc(b.tone||'info')+'">'+md(b.text||'')+'</div>';
    case 'divider':return '<hr class="bwc-hr">';
  }
  return '';
}
function pageHtml(c){
  const bl=(c.blocks||[]).map(b=>'<div class="bwc-b">'+blockHtml(b,c.id)+'</div>').join('');
  return '<h2 class="section-title">'+esc((c.icon?c.icon+' ':'')+(c.label||'Untitled'))+'</h2><div class="bwc">'+(bl||'<div class="bwc-empty">Nothing here yet.</div>')+'</div>';
}

/* ---------- apply settings to the page ---------- */
function setLabel(b,label,icon){
  let tn=[...b.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());
  if(!tn){tn=document.createTextNode(label);b.insertBefore(tn,b.firstChild);}else if(tn.nodeValue!==label)tn.nodeValue=label;
  let i=$('.bwi',b);
  if(icon){if(!i){i=document.createElement('span');i.className='bwi';b.insertBefore(i,b.firstChild);}if(i.textContent!==icon+' ')i.textContent=icon+' ';}else if(i)i.remove();
}
function applyTabs(S){
  const cust=S.tabs.custom||[];
  $$('[data-bwc]',tabsEl).forEach(b=>{if(!cust.find(c=>c.id===b.dataset.tab))b.remove();});
  $$('.tabpanel[data-bwc]').forEach(p=>{if(!cust.find(c=>c.id===p.dataset.panel))p.remove();});
  cust.forEach(c=>{
    let b=$('[data-tab="'+c.id+'"]',tabsEl);
    if(!b){b=document.createElement('button');b.setAttribute('role','tab');b.dataset.tab=c.id;b.dataset.bwc='1';tabsEl.appendChild(b);}
    let p=$('.tabpanel[data-panel="'+c.id+'"]');
    const sig=JSON.stringify([c.label,c.icon,c.blocks]);
    if(!p){p=document.createElement('section');p.className='tabpanel bwpanel';p.dataset.panel=c.id;p.dataset.bwc='1';p.hidden=true;wrapEl.appendChild(p);
      if(location.hash.slice(1)===c.id)setTimeout(()=>{if(p.hidden)b.click();},0);}
    if(p.dataset.sig!==sig){p.dataset.sig=sig;p.innerHTML=pageHtml(c);}
  });
  const want=orderedIds(S),have=$$('[data-tab]',tabsEl).map(b=>b.dataset.tab);
  /* re-order the menu only if the order is actually different (re-appending every button made the tab bar blink) */
  if(have.join()!==want.filter(id=>have.includes(id)).join())want.forEach(id=>{const b=$('[data-tab="'+id+'"]',tabsEl);if(b)tabsEl.appendChild(b);});
  want.forEach(id=>{
    const b=$('[data-tab="'+id+'"]',tabsEl);if(!b)return;
    const c=cust.find(c=>c.id===id),o=c||S.tabs.builtin[id]||{};
    setLabel(b,c?(c.label||'Untitled'):(o.label||BI[id]||id),o.icon||'');
    const d=o.show===false?'none':'';if(b.style.display!==d)b.style.display=d;
  });
  if(!$('.tabpanel:not([hidden])')){const hb=$('[data-tab="home"]',tabsEl)||brandEl;if(hb)hb.click();}
}
function setText(el,val,fallback){if(!el)return;const v=val||fallback;if(el.textContent!==v)el.textContent=v;}
function applyText(S){
  const t=S.text||{};
  const main=t.title||ORIG.main,acc=t.accent||ORIG.accent;
  const same=(el)=>el.textContent.replace(/\s+/g,' ').trim()===(main+' '+acc).replace(/\s+/g,' ').trim();
  /* only touch the title / brand when the words really changed: rebuilding them made the header flash */
  if(brandEl&&!same(brandEl)){const img=$('img',brandEl);[...brandEl.childNodes].forEach(n=>{if(n!==img)n.remove();});
    brandEl.appendChild(document.createTextNode(' '+main+' '));const s=document.createElement('span');s.textContent=acc;brandEl.appendChild(s);}
  if(h1&&!same(h1)){[...h1.childNodes].forEach(n=>n.remove());h1.appendChild(document.createTextNode(main+' '));const s=document.createElement('span');s.textContent=acc;h1.appendChild(s);}
  if(t.docTitle)document.title=t.docTitle;
  const ey=$('.hero .eyebrow');
  if(ey){let n=[...ey.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());const v=t.eyebrow||ORIG.eyebrow;if(!n){n=document.createTextNode(v);ey.appendChild(n);}else if(n.nodeValue.trim()!==v)n.nodeValue=v;}
  setText($('.hero .dim'),t.year,ORIG.dim);
  const sub=$('#boardSub');if(sub){const v=t.sub||CFG.subtitle||'';if(sub.textContent!==v)sub.textContent=v;}
  $$('.hero .cta .btn[data-go]').forEach((b,i)=>{const o=ORIG.cta[i]||{};const L=t['cta'+(i+1)],G=t['cta'+(i+1)+'Go'];
    if(b.textContent!==(L||o.label))b.textContent=L||o.label;b.dataset.go=G||o.go;});
  const logo=t.logo||ORIG.logo;$$('.brand .logo,.hero .lens img').forEach(i=>{if(i.getAttribute('src')!==logo)i.setAttribute('src',logo);});
  applyHeads(t);
  window.BW_SITE=Object.assign(window.BW_SITE||{},{gamesLabel:t.gamesLabel||'',pk:{teams:t.pkTeams||'',toggle:t.pkToggle||'',title:t.pkTitle||'',tag:t.pkTag||'',rouletteName:t.pkRouletteName||'',rouletteSub:t.pkRouletteSub||'',ringName:t.pkRingName||'',ringSub:t.pkRingSub||'',stageRingSub:t.pkRingStage||'',chaos:t.pkChaos||'',luck:t.pkLuck||''}});
  try{dispatchEvent(new Event('bw-studio'));}catch(e){}
}
const HEX=/^#[0-9a-f]{6}$/i;
function shade(h,f){const n=parseInt(h.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const m=f<0?0:255,p=Math.abs(f);r=Math.round(r+(m-r)*p);g=Math.round(g+(m-g)*p);b=Math.round(b+(m-b)*p);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);}
function rgba(h,a){const n=parseInt(h.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
function applyTheme(S){
  const th=S.theme||{};let css='';
  if(HEX.test(th.accent||''))css+='--accent:'+th.accent+';--accent-2:'+shade(th.accent,-.25)+';--accent-soft:'+rgba(th.accent,.12)+';';
  if(HEX.test(th.rust||''))css+='--rust:'+th.rust+';';
  if(HEX.test(th.maroon||''))css+='--maroon:'+th.maroon+';';
  let st=$('#bwTheme');if(!st){st=document.createElement('style');st.id='bwTheme';document.head.appendChild(st);}
  const v=css?':root{'+css+'}':'';if(st.textContent!==v)st.textContent=v;
}
function applyHome(S){
  const h=S.home||{},hero=$('.hero[data-panel="home"]')||$('.hero');
  const R=document.documentElement.classList;
  R.toggle('bw-no-week',!!h.hideWeek);R.toggle('bw-no-live',!!h.hideLive);R.toggle('bw-no-pens',!!h.hidePens);
  if(!hero)return;
  const anchor=$('#weekStrip',hero)||null;
  let q=$('#bwQuick'),tk=$('#bwTicker');
  const ql=lines(h.quick);
  if(ql.length){if(!q){q=document.createElement('div');q.id='bwQuick';hero.insertBefore(q,anchor);}
    const html=ql.map(l=>{const [a,...r]=l.split('|');const label=esc(a.trim()),u=(r.join('|')||'').trim();
      if(!u)return '';if(u[0]==='#')return '<button type="button" data-go="'+esc(u.slice(1).replace(/[^\w-]/g,''))+'">'+label+'</button>';
      return okUrl(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':'';}).join('');
    if(q.innerHTML!==html)q.innerHTML=html;}else if(q)q.remove();
  if(h.tickerOn&&String(h.ticker||'').trim()){
    if(!tk){tk=document.createElement('div');tk.id='bwTicker';tk.setAttribute('role','status');hero.insertBefore(tk,anchor);}
    const txt=esc(String(h.ticker).replace(/\s*\n\s*/g,'  •  ').trim());
    const f={slow:1.7,normal:1,fast:.6}[h.tickerSpeed]||1;
    const dur=Math.max(10,Math.round(txt.length*.32*f));
    const html='<div class="bwt-in" style="animation-duration:'+dur+'s"><span>'+txt+'</span><span aria-hidden="true">'+txt+'</span></div>';
    if(tk.dataset.h!==html){tk.dataset.h=html;tk.innerHTML=html;}
  }else if(tk)tk.remove();
}
function applyFx(S){
  const R=document.documentElement.classList,on=k=>!RM&&S.fx[k]!==false;
  R.toggle('bw-trans',on('trans'));R.remove('bw-par');   /* header art never drifts with the pointer any more */
  R.toggle('bw-spot',on('spot')&&FINE);
  R.toggle('bw-rip',on('ripple'));R.toggle('bw-prog',on('prog'));
  try{if(S.fx.splash===false)localStorage.setItem('bw_splash_off','1');else localStorage.removeItem('bw_splash_off');}catch(e){}
}
function applyAll(S){
  [applyTheme,applyTabs,applyText,applyHome,applyFx].forEach(f=>{try{f(S);}catch(e){console.warn('site.js',f.name,e);}});
}

/* ---------- styles (all prefixed bw / bs so nothing existing is touched) ---------- */
const css=document.createElement('style');
css.textContent=`
html.bw-no-week #weekStrip,html.bw-no-live .hero .live,html.bw-no-pens .hero .left-tools{display:none!important}
.bwpanel{padding-bottom:90px}
.bwc{display:grid;gap:14px;max-width:820px;margin:0 auto}
.bwc-b{background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;padding:14px 16px;box-shadow:4px 4px 0 var(--ink);min-width:0}
.bwc-b:has(.bwc-h),.bwc-b:has(.bwc-hr){background:transparent;border:0;box-shadow:none;padding:4px 2px}
.bwc-h{font-family:var(--display);font-size:1.3rem;margin:6px 0 0;color:var(--ink)}
.bwc-p p{margin:0 0 .7em;line-height:1.6}.bwc-p p:last-child{margin:0}
.bwc a,.bwc-p a{color:var(--accent-2);font-weight:600}
.bwc-img{margin:0}.bwc-img img{display:block;width:100%;height:auto;border-radius:6px}
.bwc-img figcaption{font:500 .78rem var(--mono);color:var(--muted);margin-top:8px;text-align:center}
.bwc-links{display:flex;flex-wrap:wrap;gap:10px}
.bwc-btn{display:inline-block;border:1.5px solid var(--ink);background:var(--board);color:var(--ink)!important;border-radius:6px;padding:10px 16px;font:600 .8rem var(--mono);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;text-decoration:none;transition:transform .15s,background .15s}
.bwc-btn:hover{background:var(--accent);color:var(--accent-ink)!important;transform:translateY(-2px)}
.bwc-tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.bwc-table{border-collapse:collapse;width:100%;font-size:.9rem}
.bwc-table th,.bwc-table td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
.bwc-table th{background:var(--accent);color:var(--accent-ink);font:600 .76rem var(--mono);letter-spacing:.06em;text-transform:uppercase}
.bwc-table tbody tr:nth-child(even){background:rgba(0,0,0,.03)}
.bwc-cnt{font:500 .8rem var(--mono);margin-bottom:8px;color:var(--accent-2)}.bwc-cnt small{color:var(--muted)}
.bwc-ck{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px dashed var(--line);cursor:pointer}
.bwc-ck input{margin-top:3px;width:18px;height:18px;accent-color:var(--accent)}
.bwc-ck input:checked+span{text-decoration:line-through;color:var(--muted)}
.bwc-faq details{border-top:1px dashed var(--line);padding:8px 0}.bwc-faq details:first-child{border-top:0}
.bwc-faq summary{cursor:pointer;font-weight:600;list-style:none}.bwc-faq summary::before{content:"＋";display:inline-block;width:1.4em;color:var(--rust)}
.bwc-faq details[open] summary::before{content:"－"}.bwc-faq details>div{padding:6px 0 4px 1.4em;color:var(--ink)}
.bwc-faq details>div p{margin:0 0 .5em}
.bwc-embed{position:relative;border-radius:6px;overflow:hidden;border:1px solid var(--line);background:#000}
.bwc-embed.yt{aspect-ratio:16/9}.bwc-embed iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
.bwc-co{border-left:5px solid var(--accent);padding:2px 0 2px 12px}.bwc-co p{margin:0 0 .5em}.bwc-co p:last-child{margin:0}
.bwc-co.t-warn{border-color:#c78100}.bwc-co.t-success{border-color:#238a62}.bwc-co.t-urgent{border-color:#d23b3b}
.bwc-hr{border:0;border-top:2px dashed var(--line);margin:6px 0}
.bwc-empty{text-align:center;color:var(--muted);padding:28px;font:500 .85rem var(--mono)}
/* home extras */
#bwQuick{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px auto 0;max-width:640px;position:relative;z-index:1}
#bwQuick a,#bwQuick button{border:1.5px solid var(--ink);background:var(--paper);color:var(--ink);border-radius:999px;padding:7px 14px;font:600 .74rem var(--mono);letter-spacing:.06em;text-decoration:none;cursor:pointer;box-shadow:2px 2px 0 var(--ink);transition:transform .15s}
#bwQuick a:hover,#bwQuick button:hover{transform:translate(-1px,-1px)}
#bwTicker{position:relative;z-index:1;overflow:hidden;width:min(640px,100%);margin:14px auto 0;border:1.5px solid var(--ink);border-radius:6px;background:var(--paper);box-shadow:3px 3px 0 var(--ink);white-space:nowrap}
.bwt-in{display:inline-flex;animation:bwTk 20s linear infinite;will-change:transform}
.bwt-in span{padding:9px 28px;font:600 .8rem var(--mono);letter-spacing:.05em;color:var(--maroon)}
#bwTicker:hover .bwt-in{animation-play-state:paused}
@keyframes bwTk{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.bwt-in{animation:none}#bwTicker{white-space:normal}.bwt-in{display:block}.bwt-in span[aria-hidden]{display:none}}
/* ---- immersive ---- */
.nav.bw-stuck{box-shadow:0 10px 18px -14px rgba(40,30,20,.55)}
html.bw-trans .tabpanel.bw-in:not(.hero){animation:bwFade .2s ease-out}
@keyframes bwFade{from{opacity:0}to{opacity:1}}
#bwProg{position:fixed;left:0;top:0;right:0;height:3px;z-index:36;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,var(--rust),var(--accent));pointer-events:none;opacity:0;transition:opacity .2s}
html.bw-prog #bwProg.on{opacity:1}
html:not(.bw-prog) #bwProg{display:none}
#bwSpot{position:fixed;inset:0;z-index:0;pointer-events:none;display:none;background:radial-gradient(460px circle at var(--mx,50%) var(--my,30%),rgba(255,246,222,.55),transparent 70%)}
html.bw-spot #bwSpot{display:block}
.bwRing{position:fixed;z-index:9999;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid var(--accent);pointer-events:none;animation:bwRing .5s ease-out forwards}
@keyframes bwRing{to{transform:scale(4.2);opacity:0}}
html.bw-rip :is(.btn,.tabs button,.admin-btn,.mini,.chips button,.bwc-btn,#bwQuick a,#bwQuick button):active{transform:scale(.96)}
/* splash */
#bwSplash{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,var(--paper),var(--board) 70%);transition:opacity .55s ease,transform .55s ease;cursor:pointer}
#bwSplash::before{content:"";position:absolute;inset:0;opacity:.35;background:repeating-linear-gradient(0deg,transparent 0 39px,var(--line) 39px 40px),repeating-linear-gradient(90deg,transparent 0 39px,var(--line) 39px 40px)}
#bwSplash.out{opacity:0;transform:scale(1.04);pointer-events:none}
.bws-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:20px}
.bws-logo{width:clamp(110px,28vw,150px);aspect-ratio:1;border-radius:50%;border:4px solid var(--accent);background:var(--paper);overflow:hidden;box-shadow:0 0 0 1px var(--accent-2),0 18px 30px -16px rgba(40,30,20,.55);animation:bwPop .7s cubic-bezier(.2,1.3,.4,1) both}
.bws-logo img{width:100%;height:100%;object-fit:cover;display:block}
.bws-t{font-family:var(--display);font-weight:700;font-size:clamp(1.8rem,7vw,2.6rem);color:var(--ink);letter-spacing:-.01em;animation:bwUp .6s .25s both}
.bws-t span{color:var(--rust)}
.bws-sub{font:500 .74rem var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);animation:bwUp .6s .4s both;max-width:80vw}
.bws-line{height:3px;width:0;border-radius:3px;background:linear-gradient(90deg,var(--rust),var(--accent));animation:bwLine 1s .35s cubic-bezier(.3,.7,.2,1) forwards}
@keyframes bwPop{from{transform:scale(.4) rotate(-12deg);opacity:0}to{transform:none;opacity:1}}
@keyframes bwUp{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}
@keyframes bwLine{to{width:min(240px,60vw)}}
@media (prefers-reduced-motion:reduce){.bws-logo,.bws-t,.bws-sub{animation:none}.bws-line{animation:none;width:min(240px,60vw)}#bwSplash{transition:opacity .2s}}
/* studio */
#bwStBtn{display:none;margin-right:8px}
body.admin #bwStBtn{display:inline-block}
#bwStBtn.float{position:fixed;left:14px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:22;background:var(--ink);color:var(--paper);border:1.5px solid var(--ink);border-radius:999px;padding:9px 15px;font:600 .74rem var(--mono)}
body.decorating #bwStBtn{display:none!important}
#bwSt{position:fixed;inset:0;z-index:4500;background:var(--board);display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);color:var(--ink)}
#bwSt[hidden]{display:none!important}
#bwSt *{box-sizing:border-box}
.bs-top{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1.5px solid var(--ink);background:var(--paper);flex-wrap:wrap}
.bs-top h2{font-family:var(--display);font-size:1.15rem;margin:0 auto 0 0}
.bs-st{font:500 .76rem var(--mono);color:var(--muted);flex:1;min-width:0}
.bs-bar{display:flex;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid var(--line);background:var(--board-2)}
.bs-hello{margin:0;font-family:var(--display);font-size:1.3rem;color:var(--ink)}
.bs-tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.bs-tile{display:flex;gap:12px;align-items:center;text-align:left;border:1.5px solid var(--ink);background:var(--paper);border-radius:10px;padding:14px;box-shadow:3px 3px 0 var(--ink);cursor:pointer;color:var(--ink);font:inherit}
.bs-tile:active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--ink)}
.bs-tile .ic{font-size:1.8rem;line-height:1;flex:none}
.bs-tile b{display:block;font:600 .82rem var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--accent-2)}
.bs-tile .d{display:block;font-size:.84rem;color:var(--muted);line-height:1.4;margin-top:3px}
.bs-add{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.bs-add .bs-b{text-align:left;padding:10px 12px}
.bs-row.hid{opacity:.55}
#bwSt .bs-row input.bs-ic{width:54px;flex:none;text-align:center;padding-left:4px;padding-right:4px}
#bwSt .bs-row input.bs-lb{width:auto;flex:1 1 120px;min-width:110px}
.bs-row{flex-wrap:nowrap}
@media(max-width:420px){.bs-row{flex-wrap:wrap}}
#bwPeek{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:4600;background:var(--ink);color:var(--paper);border:1.5px solid var(--paper);border-radius:999px;padding:12px 20px;font:600 .8rem var(--mono);letter-spacing:.05em;cursor:pointer;box-shadow:0 10px 24px -8px rgba(0,0,0,.55)}
#bwPeek[hidden]{display:none!important}
#bwSt.peek{display:none}
.bs-b{border:1.5px solid var(--ink);background:var(--board);color:var(--ink);border-radius:6px;padding:7px 12px;cursor:pointer;font:600 .76rem var(--mono)}
.bs-b.pri{background:var(--accent);color:var(--accent-ink);border-color:var(--accent-2)}
.bs-b.dng{color:#a3282b}.bs-b:disabled{opacity:.5}
.bs-nav{display:flex;gap:6px;padding:8px 14px;overflow-x:auto;border-bottom:1px solid var(--line);background:var(--board-2);scrollbar-width:none}
.bs-nav button{flex:none;border:1px solid transparent;background:transparent;border-radius:5px;padding:7px 12px;cursor:pointer;font:600 .76rem var(--mono);letter-spacing:.05em;text-transform:uppercase;color:var(--ink)}
.bs-nav button.on{background:var(--accent);color:var(--accent-ink)}
.bs-body{flex:1;overflow:auto;padding:16px 14px 90px;-webkit-overflow-scrolling:touch}
.bs-wrap{max-width:760px;margin:0 auto;display:grid;gap:12px}
.bs-note{font-size:.84rem;color:var(--muted);margin:0;line-height:1.5}
.bs-card{background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;padding:12px 14px;box-shadow:3px 3px 0 var(--ink);display:grid;gap:10px}
.bs-card h3{margin:0;font:600 .78rem var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--accent-2)}
.bs-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;padding:8px 10px}
.bs-row input[type=text]{min-width:0}
.bs-ic{width:54px;text-align:center}.bs-lb{flex:1;min-width:120px}
.bs-f{display:grid;gap:4px}.bs-f>span{font:600 .72rem var(--mono);letter-spacing:.05em;color:var(--muted)}
#bwSt input[type=text],#bwSt input:not([type]),#bwSt select,#bwSt textarea{width:100%;border:1.5px solid var(--line);border-radius:6px;background:#fff;padding:9px 10px;font:500 .92rem var(--sans,system-ui,sans-serif);color:var(--ink)}
#bwSt textarea{min-height:96px;resize:vertical;line-height:1.45}
#bwSt input:focus,#bwSt textarea:focus,#bwSt select:focus{outline:2px solid var(--accent);border-color:var(--accent)}
.bs-sw{display:flex;align-items:center;gap:6px;font:600 .74rem var(--mono);cursor:pointer;white-space:nowrap}
.bs-sw input{width:18px;height:18px;accent-color:var(--accent)}
.bs-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:520px){.bs-two{grid-template-columns:1fr}.bs-tiles{grid-template-columns:1fr}}
.bs-sws{display:flex;flex-wrap:wrap;gap:10px}
.bs-sws button{border:1.5px solid var(--ink);background:var(--paper);border-radius:8px;padding:8px 10px;cursor:pointer;font:600 .72rem var(--mono);display:flex;flex-direction:column;align-items:center;gap:6px}
.bs-sws i{display:flex}.bs-sws i b{width:18px;height:18px;border-radius:50%;border:1px solid rgba(0,0,0,.25);margin-left:-4px}.bs-sws i b:first-child{margin-left:0}
.bs-blk{border:1.5px solid var(--ink);border-radius:8px;background:var(--paper);padding:10px 12px;display:grid;gap:8px}
.bs-bh{display:flex;gap:6px;align-items:center}.bs-bh b{margin-right:auto;font:600 .78rem var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--rust)}
.bs-warn{background:#fff3d6;border:1.5px solid #c78100;border-radius:8px;padding:10px 12px;font-size:.84rem;line-height:1.5}
`;
document.head.appendChild(css);

/* ================= IMMERSIVE BEHAVIOURS ================= */
const bar=document.createElement('div');bar.id='bwProg';document.body.appendChild(bar);
const spot=document.createElement('div');spot.id='bwSpot';spot.setAttribute('aria-hidden','true');document.body.insertBefore(spot,document.body.firstChild);
const navEl=$('.nav');
let ticking=false;
function onScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{ticking=false;
    const y=scrollY,h=document.documentElement.scrollHeight-innerHeight,p=h>40?Math.min(1,y/h):0;
    bar.style.transform='scaleX('+p+')';bar.classList.toggle('on',h>40&&y>4);
    document.documentElement.style.setProperty('--sy',Math.min(y,700));
    if(navEl)navEl.classList.toggle('bw-stuck',y>8);
  });
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();

/* pointer: parallax + spotlight (smoothed) */
let tx=0,ty=0,cx=0,cy=0,mx=innerWidth/2,my=innerHeight*.3,tmx=mx,tmy=my,raf=0;
function loop(){
  raf=0;cx+=(tx-cx)*.09;cy+=(ty-cy)*.09;mx+=(tmx-mx)*.18;my+=(tmy-my)*.18;
  const r=document.documentElement.style;r.setProperty('--mx',mx.toFixed(0)+'px');r.setProperty('--my',my.toFixed(0)+'px');
  if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002||Math.abs(tmx-mx)>.6||Math.abs(tmy-my)>.6)raf=requestAnimationFrame(loop);
}
addEventListener('pointermove',e=>{
  if(RM)return;tx=(e.clientX/innerWidth-.5)*2;ty=(e.clientY/innerHeight-.5)*2;tmx=e.clientX;tmy=e.clientY;
  if(!raf)raf=requestAnimationFrame(loop);
},{passive:true});

/* tap ring (no vibration) */
const TAPSEL='button,a[href],[data-go],[role=tab],.btn,summary,label.bwc-ck';
addEventListener('pointerdown',e=>{
  const t=e.target.closest&&e.target.closest(TAPSEL);if(!t||t.disabled)return;
  if(FX('ripple')){const r=document.createElement('span');r.className='bwRing';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.appendChild(r);setTimeout(()=>r.remove(),520);}
  
},{passive:true});

/* page transition: one short fade (the tab strip centres itself in index.html, so no second scroll is started here) */
const visTabs=()=>$$('[data-tab]',tabsEl).filter(b=>b.style.display!=='none').map(b=>b.dataset.tab);
let lastTab=null;
addEventListener('blockwall-tab',()=>{
  const p=$('.tabpanel:not([hidden])');if(!p)return;const id=p.dataset.panel,same=lastTab===id;lastTab=id;
  if(same||performance.now()-T0<1600||!FX('trans')||p.classList.contains('hero'))return;
  p.classList.remove('bw-in');void p.offsetWidth;p.classList.add('bw-in');
  clearTimeout(p._bwT);p._bwT=setTimeout(()=>p.classList.remove('bw-in'),300);
});

/* swipe left/right to change tab (phones). Ignores anything that scrolls sideways, inputs, games, dialogs, gallery/partners/calendar. */
let sw=null;
const NOSWIPE='input,textarea,select,[contenteditable],.tabs,#gmOv,#bwSt,#lightbox,dialog,canvas,iframe,.bwc-tw,[data-noswipe]';
function sideScroll(el){for(let i=0;el&&el!==document.body&&i<10;i++,el=el.parentElement){const s=getComputedStyle(el);if(/(auto|scroll)/.test(s.overflowX)&&el.scrollWidth>el.clientWidth+4)return true;}return false;}
addEventListener('touchstart',e=>{
  sw=null;if(!FX('swipe')||e.touches.length!==1||isOpen())return;
  const t=e.target;if(t.closest&&t.closest(NOSWIPE))return;
  const p=$('.tabpanel:not([hidden])');if(!p||/^(gallery|partners|calendar)$/.test(p.dataset.panel))return;
  if(document.querySelector('dialog[open]')||sideScroll(t))return;
  const s=getSelection&&getSelection();if(s&&String(s).length)return;
  sw={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()};
},{passive:true});
addEventListener('touchend',e=>{
  if(!sw)return;const t=e.changedTouches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y,dt=Date.now()-sw.t;sw=null;
  if(Math.abs(dx)<80||Math.abs(dx)<Math.abs(dy)*1.9||dt>650)return;
  const v=visTabs(),p=$('.tabpanel:not([hidden])');if(!p)return;const i=v.indexOf(p.dataset.panel),n=v[i+(dx<0?1:-1)];
  if(n){const b=$('[data-tab="'+n+'"]',tabsEl);if(b){b.click();}}
},{passive:true});

/* custom checklist boxes */
document.addEventListener('change',e=>{
  const c=e.target.closest&&e.target.closest('input[data-ck]');if(!c)return;
  try{localStorage.setItem(c.dataset.ck,c.checked?'1':'0');}catch(x){}
  const box=c.closest('.bwc-chk');if(box){const n=$$('input:checked',box).length;const b=$('.bwc-cnt b',box);if(b)b.textContent=n;}
});

/* splash */
function splash(S){
  if(!document.documentElement.classList.contains('bw-pre'))return;
  try{sessionStorage.setItem('bw_splash','1');}catch(e){}
  if(S.fx.splash===false){document.documentElement.classList.remove('bw-pre');return;}
  const t=S.text||{},el=document.createElement('div');el.id='bwSplash';
  el.innerHTML='<div class="bws-in"><div class="bws-logo"><img src="'+esc(t.logo||ORIG.logo)+'" alt=""></div><div class="bws-t">'+esc(t.title||ORIG.main)+' <span>'+esc(t.accent||ORIG.accent)+'</span></div><div class="bws-sub">'+esc(t.sub||CFG.subtitle||ORIG.eyebrow)+'</div><div class="bws-line"></div></div>';
  document.body.appendChild(el);document.documentElement.classList.remove('bw-pre');
  const len=RM?600:({short:900,normal:1500,long:2400}[S.fx.splashLen]||1500);
  let done=false;const end=()=>{if(done)return;done=true;el.classList.add('out');setTimeout(()=>el.remove(),650);};
  el.addEventListener('click',end);setTimeout(end,len);
}

/* ================= SITE STUDIO ================= */
const btn=document.createElement('button');btn.id='bwStBtn';btn.type='button';btn.className='admin-btn';btn.textContent='⚙ Studio';btn.setAttribute('aria-label','Open Site Studio');
{const pb=$('#proBtn');if(pb&&pb.parentNode)pb.parentNode.insertBefore(btn,pb);else{btn.className='float';document.body.appendChild(btn);}}
const ov=document.createElement('div');ov.id='bwSt';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Site Studio');
ov.innerHTML='<div class="bs-top"><button class="bs-b" data-a="back" id="bsBack" hidden>‹ Back</button><h2 id="bsTitle">Site Studio</h2><button class="bs-b" data-a="close" aria-label="Close Site Studio">✕ Close</button></div>'+
  '<div class="bs-bar"><span class="bs-st" id="bsSt"></span><button class="bs-b" data-a="peek">👁 Preview</button><button class="bs-b pri" data-a="publish" id="bsPub">Save for everyone</button></div>'+
  '<div class="bs-body"><div class="bs-wrap" id="bsPane"></div></div>';
document.body.appendChild(ov);
const pane=$('#bsPane'),stEl=$('#bsSt');
/* Preview: hides this window so you can look at the real site, with one button to come back */
const pk=document.createElement('button');pk.id='bwPeek';pk.type='button';pk.hidden=true;pk.textContent='‹ Back to editing';document.body.appendChild(pk);
function peek(on){ov.classList.toggle('peek',!!on);pk.hidden=!on;document.documentElement.style.overflow=on?'':'hidden';}
pk.addEventListener('click',()=>peek(false));
const SECTIONS=[
  ['tabs','🗂','Menu & pages','Rename, reorder or hide the menu tabs, or make a brand-new page.'],
  ['words','✏️','Text & logo','Site name, wording on the home screen, its buttons, and the logo.'],
  ['look','🎨','Colors','Pick a ready-made palette or choose your own colors.'],
  ['home','🏠','Home extras','A scrolling notice, quick-link buttons, and what to hide on the home screen.'],
  ['motion','✨','Animations','Turn the intro splash and the motion effects on or off.'],
  ['backup','💾','Backup & reset','Keep a copy of every setting, restore it, or start over.']
];
const status=m=>{stEl.textContent=m;};
const uid=()=>'c-'+Math.random().toString(36).slice(2,7);

function inp(path,label,o){o=o||{};const v=getP(draft,path);const val=v==null?'':v;
  const f=o.area?'<textarea data-k="'+path+'" placeholder="'+esc(o.ph||'')+'">'+esc(val)+'</textarea>':'<input type="text" data-k="'+path+'" value="'+esc(val)+'" placeholder="'+esc(o.ph||'')+'" autocomplete="off">';
  return '<label class="bs-f"><span>'+esc(label)+'</span>'+f+(o.extra||'')+'</label>';}
function chk(path,label,def){const v=getP(draft,path);const on=v==null?def:v;return '<label class="bs-sw"><input type="checkbox" data-k="'+path+'"'+(on?' checked':'')+'> '+esc(label)+'</label>';}
function sel(path,label,opts,def){const v=getP(draft,path)||def||'';return '<label class="bs-f"><span>'+esc(label)+'</span><select data-k="'+path+'">'+opts.map(([k,n])=>'<option value="'+esc(k)+'"'+(k===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';}
const tabOpts=()=>orderedIds(draft).map(id=>[id,labelOf(id,draft)]);

const BT={
  heading:{i:'🔤',n:'Heading',f:(p)=>inp(p+'.text','Heading text')},
  text:{i:'📝',n:'Text',f:(p)=>inp(p+'.text','Text  (blank line = new paragraph · **bold** · [link text](https://…))',{area:1})},
  image:{i:'🖼',n:'Photo',f:(p)=>inp(p+'.url','Photo link (or upload below)')+inp(p+'.cap','Caption (optional)')+'<div><button type="button" class="bs-b" data-a="upload" data-p="'+p+'.url">⬆ Upload a photo</button></div>'},
  links:{i:'🔗',n:'Link buttons',f:(p)=>inp(p+'.lines','One per line:  Button name | link   (link can be a tab, like #calendar)',{area:1,ph:'Plate 1 folder | https://drive.google.com/…\nGo to calendar | #calendar'})},
  table:{i:'📊',n:'Table / schedule',f:(p)=>inp(p+'.lines','One row per line, cells separated by |',{area:1,ph:'Day | Subject | Room\nMon | Design Studio | 301'})+chk(p+'.head','First row is a header',true)},
  checklist:{i:'✅',n:'Checklist',f:(p)=>inp(p+'.lines','One item per line (people tick them on their own phone)',{area:1})},
  faq:{i:'❓',n:'Questions & answers',f:(p)=>inp(p+'.lines','One per line:  Question :: Answer',{area:1,ph:'Where do we submit? :: Room 301, before 5 PM'})},
  embed:{i:'▶️',n:'Video / embed',f:(p)=>inp(p+'.url','Link (YouTube, Google Drive / Docs / Slides / Forms, or any https page that allows embedding)')+inp(p+'.h','Height in px (optional, default 480)')},
  callout:{i:'💡',n:'Highlight box',f:(p)=>sel(p+'.tone','Style',[['info','Info (blue)'],['warn','Heads-up (amber)'],['success','Good news (green)'],['urgent','Urgent (red)']],'info')+inp(p+'.text','Message',{area:1})},
  divider:{i:'➖',n:'Divider line',f:()=>''}
};

function paneTabs(){
  if(editIdx!=null){
    const c=draft.tabs.custom[editIdx];if(!c){editIdx=null;return paneTabs();}
    const p='tabs.custom.'+editIdx;
    const blocks=(c.blocks||[]).map((b,i)=>{const d=BT[b.t]||{i:'▫️',n:b.t,f:()=>''};
      return '<div class="bs-blk"><div class="bs-bh"><b>'+d.i+' '+esc(d.n)+'</b><button class="bs-b" data-a="bup" data-i="'+i+'" aria-label="Move up">▲</button><button class="bs-b" data-a="bdn" data-i="'+i+'" aria-label="Move down">▼</button><button class="bs-b dng" data-a="bdel" data-i="'+i+'" aria-label="Remove this piece">🗑</button></div>'+d.f(p+'.blocks.'+i,b)+'</div>';}).join('');
    return '<p class="bs-note">This page is its own tab in the menu. Build it from pieces, from top to bottom.</p>'+
    '<div class="bs-card"><h3>1 · Name</h3><div class="bs-two">'+inp(p+'.label','Tab name')+inp(p+'.icon','Emoji (optional)',{ph:'📌'})+'</div></div>'+
    '<div class="bs-card"><h3>2 · What is on the page</h3>'+(blocks||'<p class="bs-note">Nothing yet. Add your first piece below.</p>')+'</div>'+
    '<div class="bs-card"><h3>3 · Add a piece</h3><div class="bs-add">'+Object.keys(BT).map(k=>'<button type="button" class="bs-b" data-a="addblock" data-t="'+k+'">'+BT[k].i+' '+esc(BT[k].n)+'</button>').join('')+'</div></div>';
  }
  const ids=orderedIds(draft);
  const rows=ids.map((id,n)=>{const ci=draft.tabs.custom.findIndex(c=>c.id===id),cu=ci>=0;
    const p=cu?'tabs.custom.'+ci:'tabs.builtin.'+id;const o=cu?draft.tabs.custom[ci]:(draft.tabs.builtin[id]||{});
    return '<div class="bs-row'+(o.show===false?' hid':'')+'"><button class="bs-b" data-a="up" data-id="'+id+'"'+(n===0?' disabled':'')+' aria-label="Move up">▲</button><button class="bs-b" data-a="dn" data-id="'+id+'"'+(n===ids.length-1?' disabled':'')+' aria-label="Move down">▼</button>'+
      '<input type="text" class="bs-ic" maxlength="4" data-k="'+p+'.icon" value="'+esc(o.icon||'')+'" placeholder="🙂" aria-label="Emoji">'+
      '<input type="text" class="bs-lb" data-k="'+p+'.label" value="'+esc(o.label||'')+'" placeholder="'+esc(cu?'Tab name':BI[id])+'" aria-label="Tab name">'+
      '<label class="bs-sw"><input type="checkbox" data-k="'+p+'.show"'+(o.show===false?'':' checked')+'> Show</label>'+
      (cu?'<button class="bs-b" data-a="edit" data-id="'+id+'">Edit page</button><button class="bs-b dng" data-a="deltab" data-id="'+id+'" aria-label="Delete this page">🗑</button>':'')+'</div>';}).join('');
  return '<p class="bs-note">These are the tabs in your menu bar, first to last. Use ▲▼ to move a tab, type to rename it, and untick <b>Show</b> to hide it.</p>'+
  '<div class="bs-card"><h3>Menu tabs</h3>'+rows+'</div>'+
  '<div class="bs-card"><h3>Make a new page</h3><p class="bs-note">A page is a new tab that you fill with text, photos, links, tables and more. No coding needed.</p><div><button class="bs-b pri" data-a="addtab">+ New page</button></div></div>';
}
function paneWords(){
  const T=tabOpts();
  return '<p class="bs-note">Leave a box empty to keep the original wording. Grey text shows what is used right now.</p>'+
  '<div class="bs-card"><h3>Name</h3><div class="bs-two">'+inp('text.title','Site name',{ph:ORIG.main})+inp('text.accent','Colored part',{ph:ORIG.accent})+'</div>'+inp('text.docTitle','Browser tab title',{ph:document.title})+'</div>'+
  '<div class="bs-card"><h3>Home screen</h3>'+inp('text.eyebrow','Line above the title',{ph:ORIG.eyebrow})+'<div class="bs-two">'+inp('text.year','School-year line',{ph:ORIG.dim})+inp('text.sub','Subtitle',{ph:CFG.subtitle||''})+'</div>'+
  '<div class="bs-two">'+inp('text.cta1','Button 1 text',{ph:(ORIG.cta[0]||{}).label})+sel('text.cta1Go','Button 1 opens',T,(ORIG.cta[0]||{}).go)+'</div>'+
  '<div class="bs-two">'+inp('text.cta2','Button 2 text',{ph:(ORIG.cta[1]||{}).label})+sel('text.cta2Go','Button 2 opens',T,(ORIG.cta[1]||{}).go)+'</div></div>'+
  '<div class="bs-card"><h3>Logo</h3>'+inp('text.logo','Logo image link (empty = original)')+'<div><button type="button" class="bs-b" data-a="upload" data-p="text.logo">⬆ Upload a logo</button></div></div>'+
  '<div class="bs-card"><h3>Games button</h3>'+inp('text.gamesLabel','Name shown under the game icon',{ph:'Entertainment Zone'})+'</div>'+
  '<div class="bs-card"><h3>Page titles &amp; subtitles</h3><p class="bs-note">Rename the big title of each page and add or change the line under it. Empty = original. (To rename the menu tabs themselves, use the Tabs section.)</p>'+
  HEADS.map(([id,nm])=>'<div class="bs-two">'+inp('text.h_'+id,nm+': title',{ph:HO[id].t})+inp('text.s_'+id,nm+': subtitle',{ph:HO[id].s||'(none)'})+'</div>').join('')+
  LBLS.map(([k,sel,nm])=>inp('text.'+k,nm,{ph:LO[k]})).join('')+'</div>'+
  '<div class="bs-card"><h3>Partner picker (Partners tab)</h3><p class="bs-note">Rename the picker and its subtitle. Leave a box empty to keep the original.</p>'+
  inp('text.pkTitle','Picker title',{ph:'Partner Picker'})+inp('text.pkTag','Subtitle (the line under the title)',{ph:"Random na, walang awayan. 😂 Pick who's in, then let luck (or fists) decide.",area:1})+
  '<div class="bs-two">'+inp('text.pkTeams','Switch button 1 (the teams view)',{ph:'👥 Teams'})+inp('text.pkToggle','Switch button 2 (opens the picker)',{ph:'🎲 Partner picker'})+'</div>'+
  '<div class="bs-two">'+inp('text.pkRouletteName','Mode 1 name',{ph:'Roulette'})+inp('text.pkRouletteSub','Mode 1 caption',{ph:'Spin the wheel'})+'</div>'+
  '<div class="bs-two">'+inp('text.pkRingName','Mode 2 name',{ph:'Boxing ring'})+inp('text.pkRingSub','Mode 2 caption',{ph:'Last stickman standing'})+'</div>'+
  inp('text.pkRingStage','Mode 2 line above the ring',{ph:'Last one standing'})+
  inp('text.pkChaos','Mode 2 checkbox (everyone fights)',{ph:'💥 Pure chaos: everyone fights'})+inp('text.pkLuck','Mode 2 note under the ring',{ph:'Everyone has equal stats: pure luck. 🍀'})+'</div>';
}
const PRESETS=[['Original',{}],['Terracotta',{accent:'#a3452b',rust:'#c78100',maroon:'#6b2b3a'}],['Forest',{accent:'#3f7a5c',rust:'#b5651d',maroon:'#2f4f3e'}],['Ocean',{accent:'#3b6ea5',rust:'#d2793b',maroon:'#1f3b57'}],['Plum',{accent:'#7b5ea7',rust:'#c2587a',maroon:'#4a2c5a'}],['Graphite',{accent:'#4b5563',rust:'#b45309',maroon:'#1f2937'}]];
function paneLook(){
  const th=draft.theme||{};const A=th.accent||'#4f677d',R=th.rust||'#a3452b',M=th.maroon||'#6b2b3a';
  return '<p class="bs-note">Pick a ready-made palette or choose your own colors. This only recolors; the layout never changes.</p>'+
  '<div class="bs-card"><h3>Palettes</h3><div class="bs-sws">'+PRESETS.map(([n,p],i)=>'<button data-a="preset" data-i="'+i+'"><i><b style="background:'+(p.accent||'#4f677d')+'"></b><b style="background:'+(p.rust||'#a3452b')+'"></b><b style="background:'+(p.maroon||'#6b2b3a')+'"></b></i>'+n+'</button>').join('')+'</div></div>'+
  '<div class="bs-card"><h3>Custom colors</h3><div class="bs-two"><label class="bs-f"><span>Main (buttons, active tab)</span><input type="color" data-k="theme.accent" value="'+A+'" style="height:44px;padding:2px"></label><label class="bs-f"><span>Highlight (title accent)</span><input type="color" data-k="theme.rust" value="'+R+'" style="height:44px;padding:2px"></label></div><label class="bs-f"><span>Secondary (labels, games)</span><input type="color" data-k="theme.maroon" value="'+M+'" style="height:44px;padding:2px"></label></div>';
}
function paneHome(){
  return '<div class="bs-card"><h3>Scrolling notice</h3><p class="bs-note">A moving banner on the home screen for something everyone should see.</p>'+chk('home.tickerOn','Show the scrolling notice',false)+inp('home.ticker','Notice text (new line = another message)',{area:1})+sel('home.tickerSpeed','Speed',[['slow','Slow'],['normal','Normal'],['fast','Fast']],'normal')+'</div>'+
  '<div class="bs-card"><h3>Quick links</h3><p class="bs-note">Pill buttons under the home buttons.</p>'+inp('home.quick','One per line:  Name | link   (link can be a tab, like #poll)',{area:1,ph:'Class GC | https://m.me/…\nPoll | #poll'})+'</div>'+
  '<div class="bs-card"><h3>Hide parts of the home screen</h3>'+chk('home.hideWeek','Hide the "this week" box',false)+chk('home.hideLive','Hide the "Real-time updates" badge',false)+chk('home.hidePens','Hide the pencil &amp; ruler picture',false)+'</div>';
}
function paneMotion(){
  return '<p class="bs-note">Gentle effects that sit on top of the site. Nothing here makes anything drift or float. People whose phone is set to “reduce motion” automatically get a calm version.</p>'+
  '<div class="bs-card"><h3>Effects</h3>'+chk('fx.splash','Intro splash with the class logo (once per visit)',true)+sel('fx.splashLen','Splash length',[['short','Short'],['normal','Normal'],['long','Long']],'normal')+chk('fx.trans','Soft fade when you change tab',true)+chk('fx.prog','Scroll progress line at the top',true)+chk('fx.spot','Soft light that follows the mouse (computers)',true)+chk('fx.ripple','Tap rings and press feedback',true)+chk('fx.swipe','Swipe left / right to change tab (phones)',true)+'</div>';
}
function paneBackup(){
  return '<p class="bs-note">Copy this text somewhere safe to keep a backup of every setting. To restore, paste it into the second box.</p>'+
  '<div class="bs-card"><h3>Export</h3><textarea readonly id="bsExp" style="min-height:130px">'+esc(JSON.stringify(draft))+'</textarea><div><button class="bs-b" data-a="copy">Copy</button></div></div>'+
  '<div class="bs-card"><h3>Import</h3><textarea id="bsImp" placeholder="Paste a backup here"></textarea><div><button class="bs-b" data-a="import">Load it</button></div></div>'+
  '<div class="bs-card"><h3>Start over</h3><p class="bs-note">Puts every Studio setting back to the original site (your announcements and data are not touched). Everyone only gets the reset after you press Save for everyone.</p><div><button class="bs-b dng" data-a="reset">Reset everything</button></div></div>';
}
function render(){
  if(!SECTIONS.some(x=>x[0]===view))view='menu';
  const sec=SECTIONS.find(x=>x[0]===view),c=editIdx!=null&&draft.tabs.custom[editIdx];
  $('#bsBack').hidden=view==='menu';
  $('#bsTitle').textContent=view==='menu'?'Site Studio':(c?'Editing: '+(c.label||'Untitled'):sec[2]);
  if(view==='menu'){
    pane.innerHTML='<p class="bs-hello">What would you like to change?</p>'+
      '<p class="bs-note">Pick a topic. Your changes show on this device right away: tap <b>Preview</b> to look at the site. Nobody else sees them until you press <b>Save for everyone</b>.</p>'+
      '<div class="bs-tiles">'+SECTIONS.map(x=>'<button type="button" class="bs-tile" data-a="pane" data-k="'+x[0]+'"><span class="ic">'+x[1]+'</span><span><b>'+esc(x[2])+'</b><span class="d">'+esc(x[3])+'</span></span></button>').join('')+'</div>';
    return;
  }
  pane.innerHTML=({tabs:paneTabs,words:paneWords,look:paneLook,home:paneHome,motion:paneMotion,backup:paneBackup}[view]||paneTabs)();
}
const top0=()=>{try{pane.parentElement.scrollTop=0;}catch(e){}};
let aT=0;
function touch(){dirty=true;$('#bsPub').disabled=false;status('Unsaved changes. Preview them, then press Save for everyone.');clearTimeout(aT);aT=setTimeout(()=>{try{applyAll(draft);}catch(e){console.warn(e);}},160);}
function openSt(){if(!document.body.classList.contains('admin'))return;draft=clone(saved);dirty=false;view='menu';editIdx=null;render();top0();ov.hidden=false;peek(false);status(ref?'No changes yet':'Connecting…');$('#bsPub').disabled=true;}
function closeSt(force){
  if(ov.hidden)return;if(dirty&&!force&&!confirm('Close without saving? Your changes will be lost.'))return;
  if(dirty){applyAll(saved);}ov.hidden=true;ov.classList.remove('peek');pk.hidden=true;document.documentElement.style.overflow='';dirty=false;draft=null;
}
async function publish(){
  if(!ref){status('Still connecting. Try again in a moment.');return;}
  status('Saving…');$('#bsPub').disabled=true;
  try{
    await fs.setDoc(ref,{data:JSON.stringify(draft),updatedAt:fs.serverTimestamp()});
    saved=clone(draft);cacheSave(saved);dirty=false;status('Saved ✓ everyone can see it now');
  }catch(e){
    console.error(e);$('#bsPub').disabled=false;
    status(e&&e.code==='permission-denied'?'Blocked by Firestore rules (see note below)':'Could not save: '+(e.code||e.message));
    if(e&&e.code==='permission-denied'&&!$('.bs-warn',pane))pane.insertAdjacentHTML('afterbegin','<div class="bs-warn"><b>Firestore blocked the save.</b> In Firebase Console › Firestore › Rules, allow admins to write the document <code>site_settings/studio</code> exactly like <code>site_settings/home_banner</code>, and allow everyone to read it. Then press Save for everyone again.</div>');
  }
}
/* quick edit from the page itself (used by the Partner picker's "Edit" button): saves like Studio > Save for everyone */
window.BW_QUICKEDIT=async function(changes){
  if(!document.body.classList.contains('admin')||!ref||!ov.hidden)return false;
  draft=clone(saved);Object.keys(changes).forEach(k=>setP(draft,k,changes[k]));
  let ok=false;
  try{applyAll(draft);await publish();ok=JSON.stringify(saved)===JSON.stringify(draft);if(!ok)applyAll(saved);}
  catch(e){console.warn(e);try{applyAll(saved);}catch(x){}}
  draft=null;dirty=false;return ok;
};
async function uploadImg(file){
  const c=CFG.cloudinary||{};if(!c.cloudName||!c.uploadPreset)throw new Error('Cloudinary is not set in config.js');
  const fd=new FormData();fd.append('file',file);fd.append('upload_preset',c.uploadPreset);
  const r=await fetch('https://api.cloudinary.com/v1_1/'+c.cloudName+'/image/upload',{method:'POST',body:fd});
  const j=await r.json();if(!r.ok||!j.secure_url)throw new Error((j.error&&j.error.message)||'Upload failed');
  return j.secure_url.replace('/upload/','/upload/f_auto,q_auto,w_1600/');
}
function pickFile(cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{if(i.files[0])cb(i.files[0]);};i.click();}

ov.addEventListener('input',e=>{
  const t=e.target,k=t.dataset&&t.dataset.k;if(!k)return;
  const v=t.type==='checkbox'?t.checked:t.value;
  if(t.type!=='checkbox'&&k.endsWith('.label')&&k.startsWith('tabs.builtin.')&&!v.trim()){const o=getP(draft,k.replace(/\.label$/,''));if(o)delete o.label;}else setP(draft,k,v);
  touch();
});
ov.addEventListener('click',e=>{
  const a=e.target.closest('[data-a]');if(!a)return;const act=a.dataset.a,id=a.dataset.id,i=+a.dataset.i;
  const cu=draft&&draft.tabs.custom;
  switch(act){
    case 'close':closeSt();return;
    case 'publish':publish();return;
    case 'pane':view=a.dataset.k;editIdx=null;render();top0();return;
    case 'back':if(editIdx!=null)editIdx=null;else view='menu';render();top0();return;
    case 'peek':peek(true);return;
    case 'up':case 'dn':{const o=orderedIds(draft),n=o.indexOf(id),m=act==='up'?n-1:n+1;if(m<0||m>=o.length)return;[o[n],o[m]]=[o[m],o[n]];draft.tabs.order=o;touch();render();return;}
    case 'edit':editIdx=cu.findIndex(c=>c.id===id);render();pane.parentElement.scrollTop=0;return;
    case 'addtab':{const c={id:uid(),label:'New page',icon:'📄',show:true,blocks:[{t:'text',text:''}]};cu.push(c);draft.tabs.order=orderedIds(draft);editIdx=cu.length-1;touch();render();pane.parentElement.scrollTop=0;return;}
    case 'deltab':{const c=cu.find(c=>c.id===id);if(!c||!confirm('Delete the page "'+(c.label||'Untitled')+'" and everything on it?'))return;draft.tabs.custom=cu.filter(x=>x.id!==id);draft.tabs.order=(draft.tabs.order||[]).filter(x=>x!==id);touch();render();return;}
    case 'addblock':{const t=a.dataset.t,b={t};cu[editIdx].blocks=cu[editIdx].blocks||[];cu[editIdx].blocks.push(b);touch();render();return;}
    case 'bup':case 'bdn':{const bl=cu[editIdx].blocks,m=act==='bup'?i-1:i+1;if(m<0||m>=bl.length)return;[bl[i],bl[m]]=[bl[m],bl[i]];touch();render();return;}
    case 'bdel':{if(!confirm('Remove this block?'))return;cu[editIdx].blocks.splice(i,1);touch();render();return;}
    case 'preset':{draft.theme=clone(PRESETS[i][1]);touch();render();return;}
    case 'upload':{const p=a.dataset.p;pickFile(async f=>{const o=a.textContent;a.textContent='Uploading…';a.disabled=true;try{const u=await uploadImg(f);setP(draft,p,u);touch();render();}catch(x){a.textContent=o;a.disabled=false;status('Upload failed: '+x.message);}});return;}
    case 'copy':{const t=$('#bsExp');t.select();try{navigator.clipboard.writeText(t.value);}catch(x){document.execCommand('copy');}status('Copied');return;}
    case 'import':{try{draft=norm(JSON.parse($('#bsImp').value));touch();render();status('Loaded. Press Save for everyone to keep it.');}catch(x){status('That is not a valid backup.');}return;}
    case 'reset':{if(confirm('Reset every Studio setting to the original site?')){draft=norm({});touch();render();}return;}
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden){if(ov.classList.contains('peek'))peek(false);else closeSt();}});
btn.addEventListener('click',openSt);
new MutationObserver(()=>{if(!document.body.classList.contains('admin')&&!ov.hidden)closeSt(true);}).observe(document.body,{attributes:true,attributeFilter:['class']});

/* ---------- storage + live sync ---------- */
function cacheSave(S){try{localStorage.setItem(CK,JSON.stringify(S));}catch(e){}}
function onRemote(S){
  if(!ov.hidden&&dirty)return;
  if(JSON.stringify(S)===JSON.stringify(saved))return;
  saved=S;cacheSave(S);
  if(!ov.hidden){draft=clone(S);render();status('Updated from the cloud');}
  applyAll(S);
}
async function initFb(){
  try{
    const am=await import(FB+'firebase-app.js');
    for(let i=0;i<75&&!am.getApps().length;i++)await sleep(200);
    if(!am.getApps().length)return;
    fs=await import(FB+'firebase-firestore.js');
    dbx=fs.getFirestore(am.getApp());ref=fs.doc(dbx,'site_settings','studio');
    fs.onSnapshot(ref,snap=>{if(!snap.exists())return;try{onRemote(norm(JSON.parse(snap.data().data)));}catch(e){console.warn('studio data',e);}},err=>console.warn('studio',err&&err.code));
  }catch(e){console.warn('site.js firebase',e);}
}

/* ---------- go ---------- */
applyAll(saved);
splash(saved);
/* the main script sets some texts after this file runs, so re-apply a few times */
['load'].forEach(ev=>addEventListener(ev,()=>{[0,600,2200].forEach(ms=>setTimeout(()=>{if(ov.hidden){try{applyText(saved);applyTabs(saved);}catch(e){}}},ms));}));
addEventListener('blockwall-auth',()=>{if(ov.hidden){try{applyText(saved);}catch(e){}}});
initFb();
})();

/* ---------- Night studio toggle (dark mode); the CSS lives in index.html ---------- */
(function(){
  const btn=document.getElementById('themeBtn');if(!btn)return;
  const root=document.documentElement;
  const meta=document.querySelector('meta[name="theme-color"]');
  function paint(){
    const dark=root.getAttribute('data-theme')==='dark';
    btn.textContent=dark?'☀️':'🌙';
    btn.setAttribute('aria-pressed',String(dark));
    btn.setAttribute('aria-label','Night mode: '+(dark?'on':'off'));
    if(meta)meta.setAttribute('content',dark?'#1b1f27':'#ece3d0');
  }
  btn.addEventListener('click',()=>{
    const dark=root.getAttribute('data-theme')==='dark';
    if(dark)root.removeAttribute('data-theme');else root.setAttribute('data-theme','dark');
    try{localStorage.setItem('bw_theme',dark?'light':'dark');}catch(e){}
    paint();
  });
  paint();
})();

/* ================= Extras (merged into site.js) ================= */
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
