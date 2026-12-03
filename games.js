/* Studio Games: Block Blast, Crossword, Design Dash. Self-contained, works offline (cached by sw.js). */
(function(){
if(window.__bwGames)return;window.__bwGames=1;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ls=(k,d)=>{try{const v=localStorage.getItem('bw_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem('bw_'+k,JSON.stringify(v))}catch(e){}};
const dn=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const PAL=['#a3452b','#6b2b3a','#4f677d','#3f7a5c','#c78100','#b99b6b'];

/* ---------- styles ---------- */
const st=document.createElement('style');
st.textContent=`
#gmBtn{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:21;display:flex;align-items:center;gap:6px;background:var(--paper);color:var(--maroon);border:1.5px solid var(--maroon);border-radius:6px;padding:8px 14px;font:600 .78rem var(--mono);letter-spacing:.06em;cursor:pointer;box-shadow:3px 3px 0 var(--ink)}
#gmBtn{width:76px;height:auto;padding:0;gap:0;flex-direction:column;justify-content:flex-start;align-items:stretch;border-radius:12px;overflow:hidden;font-size:1.9rem;line-height:1}
#gmBtn>span{display:flex;align-items:center;justify-content:center;height:76px}
#gmBtn .gm-lbl{display:block;font:700 .6rem var(--mono);font-style:normal;letter-spacing:.04em;text-transform:uppercase;text-align:center;line-height:1.15;padding:5px 4px 6px;background:var(--maroon);color:var(--paper)}
#gmBtn img{display:none;width:100%;height:76px;aspect-ratio:1/1;object-fit:cover;border-radius:0;flex:none}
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
.bb-grid{--cs:min(calc((100vw - 108px)/8),44px);display:grid;grid-template-columns:repeat(8,var(--cs));grid-auto-rows:var(--cs);gap:2px;padding:6px;background:var(--wood-2);border:2px solid var(--ink);border-radius:8px;position:relative}
.bb-grid div{background:var(--paper);border-radius:3px;box-shadow:inset 0 0 0 1px var(--line)}
.bb-grid div.pv{background:rgba(79,103,125,.35)}
.bb-grid div.bad{background:rgba(163,69,43,.3)}
.bb-tray{display:flex;gap:clamp(8px,3vw,18px);justify-content:center;align-items:center;min-height:110px;margin-top:14px;width:100%}
.bb-slot{min-width:min(84px,26vw);min-height:min(84px,26vw);display:flex;align-items:center;justify-content:center;touch-action:none;cursor:grab}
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
/* effects */
.gm-pop{position:fixed;z-index:5002;transform:translate(-50%,-50%);font:700 1.35rem var(--display);color:var(--rust);text-shadow:0 2px 0 var(--paper),0 0 8px var(--paper);pointer-events:none;white-space:nowrap;animation:gmPop .95s forwards}
@keyframes gmPop{to{transform:translate(-50%,-190%) scale(1.15);opacity:0}}
.shake{animation:gmShake .4s}
@keyframes gmShake{20%{transform:translate(-5px,2px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-4px,-2px)}80%{transform:translate(3px,3px)}}
.bb-grid div.pl{animation:gmPl .28s}
@keyframes gmPl{0%{transform:scale(.55)}60%{transform:scale(1.14)}100%{transform:scale(1)}}
.gm-snd{min-width:42px}
/* dash */
.ds{width:min(640px,100%);display:flex;flex-direction:column;align-items:center}
.ds canvas{width:100%;border:2px solid var(--ink);border-radius:8px;background:var(--paper);touch-action:none;cursor:pointer}

/* ===== look & feel pass: drafting-table styling ===== */
#gmOv{background-color:var(--board);background-image:linear-gradient(rgba(79,103,125,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(79,103,125,.10) 1px,transparent 1px),linear-gradient(rgba(79,103,125,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(79,103,125,.05) 1px,transparent 1px);background-size:120px 120px,120px 120px,24px 24px,24px 24px}
.gm-top{position:relative;padding-bottom:16px;background:rgba(248,243,231,.94);backdrop-filter:blur(6px)}
.gm-top::after{content:"";position:absolute;left:0;right:0;bottom:0;height:8px;pointer-events:none;background:repeating-linear-gradient(90deg,var(--ink) 0 1px,transparent 1px 40px) bottom/100% 8px no-repeat,repeating-linear-gradient(90deg,var(--ink) 0 1px,transparent 1px 8px) bottom/100% 4px no-repeat;opacity:.7}
.gm-title{font-weight:700;letter-spacing:-.01em}
.gm-top button{box-shadow:2px 2px 0 var(--ink);transition:transform .1s,box-shadow .1s}
.gm-top button:active{transform:translate(2px,2px);box-shadow:none}
.gm-body{position:relative;padding:20px 16px 40px;overflow-x:hidden}
.gm-hero{text-align:center;margin:4px 0 22px;position:relative;z-index:1}
.gm-hero h2{margin:0;font:700 clamp(1.9rem,7vw,2.7rem)/1.05 var(--display);letter-spacing:-.02em}
.gm-hero h2 em{font-style:italic;color:var(--rust)}
.gm-hero p{margin:6px 0 0;color:var(--muted);font-size:.9rem}
.gm-hero::after{content:"";display:block;width:150px;height:8px;margin:12px auto 0;background:repeating-linear-gradient(90deg,var(--ink) 0 1px,transparent 1px 10px);opacity:.5}
.gm-menu{position:relative;z-index:1;gap:22px}
.gm-card{position:relative;--c:var(--rust);border-left:8px solid var(--c);padding:16px 16px 16px 14px;transform:rotate(var(--r,-.5deg));animation:gmIn .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*100ms);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s}
.gm-card:nth-child(even){--r:.6deg}
.gm-card::before{content:"";position:absolute;top:-9px;right:28px;width:54px;height:18px;background:rgba(216,194,154,.85);transform:rotate(4deg);box-shadow:0 1px 2px rgba(0,0,0,.15)}
.gm-card:hover,.gm-card:focus-visible{transform:rotate(0) translate(-2px,-3px);box-shadow:6px 8px 0 var(--ink)}
.gm-card:active{transform:scale(.98)}
.gm-card i.gm-ic{flex:none;width:60px;height:60px;display:grid;place-items:center;border-radius:10px;background:var(--c);box-shadow:inset 0 -4px 0 rgba(0,0,0,.2),0 3px 0 var(--ink);transform:rotate(-6deg);transition:transform .25s}
.gm-card:hover i.gm-ic{transform:rotate(6deg) scale(1.1)}
.gm-card > div{flex:1;min-width:0}
.gm-card div>span:not(.gm-chip){display:block}
.gm-card em{font:600 .72rem var(--mono);font-style:normal;letter-spacing:.08em;color:var(--c);border:1.5px solid var(--c);border-radius:999px;padding:4px 10px;white-space:nowrap}
.gm-card .gm-chip{display:inline-block;margin-top:7px;font:600 .72rem var(--mono);background:var(--board);border:1px solid var(--line);border-radius:999px;padding:2px 9px;color:var(--ink)}
.gm-pens{position:absolute;right:-30px;bottom:-10px;width:min(260px,50vw);opacity:.35;pointer-events:none;transform:rotate(-12deg);filter:drop-shadow(4px 6px 6px rgba(60,40,20,.25));animation:gmFloat 7s ease-in-out infinite}
@keyframes gmFloat{50%{transform:rotate(-12deg) translateY(-10px)}}
@keyframes gmIn{from{opacity:0;transform:translateY(18px) scale(.97)}}
.gm-sheet{position:relative;width:min(var(--w,600px),100%);display:flex;flex-direction:column;align-items:center;background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;padding:40px 14px 18px;box-shadow:5px 6px 0 var(--ink);animation:gmIn .4s cubic-bezier(.2,.8,.2,1) both;margin-bottom:20px}
.gm-sheet::before{content:attr(data-t);position:absolute;left:12px;top:-1.5px;font:600 .66rem var(--mono);letter-spacing:.1em;color:var(--paper);background:var(--maroon);padding:5px 10px;border-radius:0 0 6px 6px}
.gm-sheet::after{content:"";position:absolute;top:-9px;right:30px;width:60px;height:18px;background:rgba(216,194,154,.85);transform:rotate(3deg);box-shadow:0 1px 2px rgba(0,0,0,.15)}
.gm-hud span{background:var(--board);border:1.5px solid var(--ink);border-radius:999px;padding:3px 12px;box-shadow:2px 2px 0 var(--ink)}
.bump{display:inline-block;animation:gmBump .3s}
@keyframes gmBump{50%{transform:scale(1.4);color:var(--rust)}}
.gm-btn{background:var(--maroon);color:var(--paper);border-color:var(--ink);box-shadow:3px 3px 0 var(--ink);transition:transform .1s,box-shadow .1s}
.gm-btn:hover{background:var(--rust)}
.gm-btn:active{transform:translate(3px,3px);box-shadow:none}
.bb-grid div.f,.bb-p div.f,.bb-ghost div.f{box-shadow:inset 0 3px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.28),0 1px 0 rgba(0,0,0,.25)}
.bb-slot{border:1.5px dashed var(--line);border-radius:8px;transition:transform .15s,background .15s}
.bb-slot:hover{background:rgba(216,194,154,.25);transform:translateY(-3px)}
.cw-kb button{box-shadow:0 3px 0 var(--ink);transition:transform .08s,box-shadow .08s}
.cw-kb button:active{transform:translateY(3px);box-shadow:none;background:var(--wood)}
.cw-bar{box-shadow:3px 3px 0 var(--ink)}
.cw-c{transition:background .15s,transform .15s}.cw-c.cur{transform:scale(1.08)}
.ds canvas{box-shadow:3px 4px 0 var(--ink)}
/* leaderboards */
.lb{width:100%;display:flex;flex-direction:column;align-items:center}
.lb-tabs{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:8px}
.lb-tabs button{border:1.5px solid var(--ink);background:var(--board);border-radius:999px;padding:6px 12px;font:600 .76rem var(--mono);cursor:pointer;box-shadow:2px 2px 0 var(--ink);transition:transform .1s,box-shadow .1s}
.lb-tabs button.on{background:var(--maroon);color:var(--paper)}
.lb-tabs button:active{transform:translate(2px,2px);box-shadow:none}
.lb-h{margin:6px 0 10px;font:700 1.05rem var(--display)}
.lb-list{list-style:none;margin:0;padding:0;width:100%}
.lb-r{display:flex;align-items:center;gap:10px;padding:9px 10px;border-bottom:1.5px dashed var(--line);animation:gmIn .35s both;animation-delay:calc(var(--i,0)*45ms)}
.lb-r.me{background:rgba(199,129,0,.16);border-radius:6px;border-bottom-color:transparent;font-weight:600}
.lb-n{width:34px;text-align:center;font:700 1.05rem var(--mono)}
.lb-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lb-r b{font:700 .95rem var(--mono);color:var(--maroon)}
.lb-r small{display:block;font:500 .68rem var(--mono);color:var(--muted)}
.lb-e{padding:26px 10px;text-align:center;color:var(--muted)}
.gm-modal{position:absolute;inset:0;z-index:5003;background:rgba(44,52,64,.6);display:grid;place-items:center;padding:16px}
.gm-modal>div{background:var(--paper);border:1.5px solid var(--ink);border-radius:8px;padding:20px;width:min(380px,100%);box-shadow:5px 6px 0 var(--ink);display:flex;flex-direction:column;gap:10px;animation:gmIn .3s both}
.gm-modal select{width:100%;padding:10px;border:1.5px solid var(--ink);border-radius:6px;background:var(--board);font:inherit}
/* ===== bento layout, end cards, inline leaderboard ===== */
.gm-wrap{width:min(1080px,100%);display:flex;flex-direction:column;align-items:center}
.bento{width:100%;display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"bb cw" "ds ds" "rail rail"}
@media (min-width:860px){.bento{grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:repeat(2,minmax(230px,1fr));grid-template-areas:"bb bb bb bb cw cw cw cw rail rail rail rail" "ds ds ds ds ds ds ds ds rail rail rail rail"}}
.bt-bb{grid-area:bb}.bt-cw{grid-area:cw}.bt-ds{grid-area:ds}.gm-brail{grid-area:rail;display:flex;flex-direction:column;gap:16px;min-width:0}
.gm-brail .lbp{flex:1}
.bt{position:relative;isolation:isolate;overflow:hidden;text-align:left;color:var(--paper);background:var(--c);border:1.5px solid var(--ink);border-radius:16px;padding:18px;min-height:160px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;box-shadow:4px 5px 0 var(--ink);transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s;animation:gmIn .5s both;animation-delay:calc(var(--i,0)*90ms)}
.bt::before{content:"";position:absolute;z-index:-1;right:-44px;top:-44px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.12);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.bt::after{content:"";position:absolute;z-index:-1;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.22) 50%,transparent 65%);transform:translateX(-120%);transition:transform .7s ease}
.bt:hover,.bt:focus-visible{transform:translate(-2px,-4px);box-shadow:6px 9px 0 var(--ink)}
.bt:hover::before{transform:scale(1.35) translate(-8px,8px)}
.bt:hover::after{transform:translateX(120%)}
.bt:active{transform:scale(.985)}
.bt .tag{display:block;font:600 .66rem var(--mono);letter-spacing:.14em;opacity:.8}
.bt .ttl{display:block;font:700 1.45rem/1.1 var(--display);margin:6px 0 4px}
.bt .d{display:block;font-size:.84rem;opacity:.92;max-width:26ch;line-height:1.35}
.bt .ic{position:absolute;right:16px;top:12px;font-size:2.6rem;filter:drop-shadow(0 3px 0 rgba(0,0,0,.2));transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.bt:hover .ic{transform:rotate(-10deg) scale(1.15) translateY(-3px)}
.bt .foot{display:flex;justify-content:space-between;align-items:center;margin-top:14px}
.bt .chip{font:600 .72rem var(--mono);background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:3px 10px}
.bt .go{font:700 1.15rem var(--mono);transition:transform .25s}
.bt:hover .go{transform:translateX(6px)}
.bt .sq{position:absolute;z-index:-1;width:26px;height:26px;border-radius:6px;background:rgba(255,255,255,.18);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.bt .sq:nth-of-type(1){right:40px;bottom:64px;transform:rotate(12deg)}
.bt .sq:nth-of-type(2){right:78px;bottom:38px;width:18px;height:18px;transform:rotate(-8deg)}
.bt:hover .sq:nth-of-type(1){transform:rotate(42deg) translate(-6px,-8px)}
.bt:hover .sq:nth-of-type(2){transform:rotate(-34deg) translate(-4px,6px)}
.bt .run{position:absolute;z-index:-1;left:0;right:0;bottom:0;height:5px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.5) 0 14px,transparent 14px 28px)}
.bt:hover .run{animation:gmRun .7s linear infinite}
@keyframes gmRun{to{background-position:-28px 0}}
.lbp,.gm-side{background:var(--paper);border:1.5px solid var(--ink);border-radius:16px;box-shadow:4px 5px 0 var(--ink);padding:16px;display:flex;flex-direction:column;min-width:0;animation:gmIn .5s both;animation-delay:270ms}
.lb{align-items:stretch;flex:1;display:flex;flex-direction:column;width:100%}
.lb-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.lb-head b{font:700 1.2rem var(--display)}
.lb-ref{border:1.5px solid var(--ink);background:var(--board);border-radius:999px;width:32px;height:32px;cursor:pointer;transition:transform .35s}
.lb-ref:hover{transform:rotate(180deg)}
.lb-me{margin-top:auto;padding-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;font:600 .74rem var(--mono);color:var(--muted)}
.gm-btn.sm{padding:5px 10px;font-size:.72rem;margin:0}
.lb-tabs{justify-content:flex-start}
.lb-h{text-align:left}
.gm-stage{display:grid;grid-template-columns:minmax(0,var(--w,600px)) minmax(280px,320px);gap:18px;justify-content:center;align-items:start;width:min(1040px,100%)}
.gm-stage .gm-sheet{width:100%;max-width:none;flex:none;margin-bottom:0}
.gm-rail{display:flex;flex-direction:column;gap:16px;min-width:0}
.gm-rail .gm-side{flex:none;min-width:0}
@media (max-width:860px){.gm-stage{grid-template-columns:minmax(0,1fr)}}
.gm-end{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;background:rgba(44,52,64,.88);color:var(--paper);border-radius:inherit;animation:gmIn .35s both;padding:16px}
.gm-end h3{margin:0;font:700 1.6rem var(--display)}
.gm-end .sc{font:700 2.6rem var(--mono);line-height:1.1}
.gm-end .bs{font:600 .8rem var(--mono);opacity:.85}
.gm-end .row{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;justify-content:center}
.gm-end .gm-btn{background:var(--rust);color:var(--paper);border-color:var(--paper);box-shadow:3px 3px 0 rgba(0,0,0,.35)}
.gm-end .gm-btn.ghost{background:transparent}
.ds-wrap{position:relative;width:100%;border:2px solid var(--ink);border-radius:8px;overflow:hidden;box-shadow:3px 4px 0 var(--ink)}
.ds canvas{display:block;border:0!important;border-radius:0!important;box-shadow:none!important}

/* ===== v1.4: tile icons, presence, lock, swatch book ===== */
.bt .ic{display:grid;place-items:center;width:64px;height:64px;font-size:2.8rem;right:14px;top:12px}
.bt .ic img{display:none;width:64px;height:64px;aspect-ratio:1/1;object-fit:cover;border-radius:14px}
.bt .chip.lock{background:rgba(0,0,0,.28)}
.bt-ds .d{max-width:40ch}
@media (min-width:860px){.bt{padding:22px}.bt .ttl{font-size:1.7rem}.bt .d{font-size:.9rem}}
.who{animation:gmIn .5s both;animation-delay:340ms}
.who-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font:700 1.05rem var(--display)}
.who-h small{font:600 .7rem var(--mono);color:var(--muted)}
.who-l{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.who-p{display:flex;align-items:center;gap:8px;background:var(--board);border:1.5px solid var(--ink);border-radius:999px;padding:3px 12px 3px 3px;font:600 .74rem var(--mono);animation:gmIn .3s both;transition:transform .15s}
.who-p:hover{transform:translateY(-2px)}
.who-p i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:var(--paper);font-size:.74rem;background:var(--c,#4f677d)}
.who-p small{display:block;font:500 .62rem var(--mono);color:var(--muted)}
.who-p.me{background:rgba(199,129,0,.18)}
.who-dot{width:8px;height:8px;border-radius:50%;background:#3f7a5c;display:inline-block;margin-right:6px;animation:whoPulse 1.8s infinite}
@keyframes whoPulse{50%{opacity:.3}}
.gm-modal.lockm>div{text-align:center;align-items:center}
.sb{width:100%;display:flex;align-items:center;gap:10px;margin-top:10px;font:600 .74rem var(--mono)}
.sb i{flex:1;height:10px;border:1.5px solid var(--ink);border-radius:999px;background:var(--board);overflow:hidden;position:relative;min-width:60px}
.sb u{position:absolute;inset:0 auto 0 0;background:#c78100;transition:width .4s;text-decoration:none}
.gm-ver{font:500 .64rem var(--mono);color:var(--muted)}
.lb-r small.rk{display:block;font:500 .64rem var(--mono);color:var(--muted)}
@media (max-width:560px){.bt{padding:14px;min-height:170px}.bt .ic{width:38px;height:38px;font-size:1.7rem;right:10px;top:10px}.bt .ic img{width:38px;height:38px}.bt .ttl{font-size:1.2rem;padding-right:34px}.bt .tag{padding-right:34px}.bt .d{font-size:.78rem}.bt .chip{font-size:.64rem;padding:3px 8px;white-space:nowrap}.bt .foot{margin-top:10px;gap:6px}}
@media (prefers-reduced-motion:reduce){#gmOv *{animation:none!important;transition:none!important}}
/* mobile: small icon-only games button, tucked just above the round + button (no overlap) */
@media (max-width:760px){
#gmBtn{width:48px;right:14px;bottom:calc(78px + env(safe-area-inset-bottom,0px));border-radius:10px;box-shadow:2px 2px 0 var(--ink)}
#gmBtn>span,#gmBtn img{height:48px}
#gmBtn>span{font-size:1.4rem}
#gmBtn .gm-lbl{display:none}
body:not(.admin) #gmBtn{bottom:calc(18px + env(safe-area-inset-bottom,0px))}
body.admin:has(.ptab:not([hidden])) #gmBtn{bottom:calc(18px + env(safe-area-inset-bottom,0px))}
}
`;
document.head.appendChild(st);

/* ---------- launcher + overlay ---------- */
const btn=document.createElement('button');btn.id='gmBtn';btn.type='button';btn.setAttribute('aria-label','Open games');
/* ICON: assets/game-icon-512.png (512 x 512). It replaces the emoji once it loads. */
btn.innerHTML='<img src="assets/game-icon-512.png" width="512" height="512" alt="" decoding="async" onload="this.style.display=\'block\';this.nextElementSibling.style.display=\'none\'"><span>🧩</span><em class="gm-lbl"></em>';
const GLBL=()=>((window.BW_SITE&&window.BW_SITE.gamesLabel)||'Entertainment Zone');
const setLbl=()=>{const l=btn.querySelector('.gm-lbl');if(l)l.textContent=GLBL();};setLbl();addEventListener('bw-studio',setLbl);
document.body.appendChild(btn);
const ov=document.createElement('div');ov.id='gmOv';ov.hidden=true;
ov.innerHTML='<div class="gm-top"><button class="gm-back" hidden>‹ Games</button><b class="gm-title">Studio Games</b><small class="gm-ver"></small><button class="gm-snd" aria-label="Sound on/off">🔊</button><button class="gm-x" aria-label="Close">✕</button></div><div class="gm-body"></div>';
document.body.appendChild(ov);
const body=$('.gm-body',ov),back=$('.gm-back',ov),title=$('.gm-title',ov);
const gver=$('.gm-ver',ov);const pv=()=>{gver.textContent=window.BW_VERSION?'v'+window.BW_VERSION:'';};pv();addEventListener('bw-version',pv);
let cur=null;

/* ---------- effects: synthesized sound (no audio files) + particles ---------- */
let muted=ls('mute',false),AC=null;
function audio(){if(muted)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){return null}return AC;}
function tone(f,d,type,v,to,at){const a=audio();if(!a)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v||.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);}
function noise(d,v){const a=audio();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v||.15;s.connect(g);g.connect(a.destination);s.start();}
const SFX={
  tap:()=>tone(520,.05,'triangle',.06),
  place:()=>tone(220,.09,'square',.07,140),
  clear:n=>[523,659,784,1047,1319].slice(0,Math.min(5,2+n)).forEach((f,i)=>tone(f,.14,'triangle',.09,0,i*.07)),
  over:()=>[392,330,262,196].forEach((f,i)=>tone(f,.25,'sawtooth',.07,0,i*.18)),
  key:()=>tone(700,.04,'triangle',.05),
  back:()=>tone(400,.04,'triangle',.05),
  lock:()=>{tone(660,.1,'triangle',.09);tone(990,.18,'triangle',.09,0,.09);},
  wrong:()=>tone(160,.2,'sawtooth',.07,110),
  hint:()=>tone(880,.12,'sine',.08,1320),
  win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',.1,0,i*.09)),
  jump:()=>tone(280,.16,'square',.06,620),
  coin:()=>{tone(988,.07,'square',.06);tone(1319,.12,'square',.06,0,.07);},
  bonus:()=>[523,784,1047,1568].forEach((f,i)=>tone(f,.12,'square',.07,0,i*.06)),
  room:()=>[392,523,659].forEach((f,i)=>tone(f,.15,'triangle',.08,0,i*.08)),
  crash:()=>{noise(.35,.2);tone(180,.3,'sawtooth',.1,40);}
};
const sfx=(n,a)=>{try{SFX[n](a)}catch(e){}};
const sndB=$('.gm-snd',ov);sndB.textContent=muted?'🔇':'🔊';
sndB.onclick=()=>{muted=!muted;sv('mute',muted);sndB.textContent=muted?'🔇':'🔊';sfx('tap');};
const fxc=document.createElement('canvas');fxc.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5001';ov.appendChild(fxc);
const fx=fxc.getContext('2d');let ps=[],fxr=0;
function fit(){fxc.width=innerWidth;fxc.height=innerHeight;}fit();addEventListener('resize',fit);
function burst(x,y,cols,n,o){o=o||{};for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=(o.s||4)*(.3+Math.random()),l=(o.l||40)*(.7+Math.random()*.5);ps.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(o.up||0),g:o.g==null?.18:o.g,l,m:l,z:o.z||4,c:cols[Math.random()*cols.length|0]});}if(!fxr)fxr=requestAnimationFrame(fxLoop);}
function fxLoop(){fx.clearRect(0,0,fxc.width,fxc.height);ps=ps.filter(p=>p.l>0);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.l--;fx.globalAlpha=Math.max(0,p.l/p.m);fx.fillStyle=p.c;fx.fillRect(p.x,p.y,p.z,p.z);});fx.globalAlpha=1;fxr=ps.length?requestAnimationFrame(fxLoop):0;}
function pop(t,x,y){const d=document.createElement('div');d.className='gm-pop';d.textContent=t;d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1000);}
const ctr=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];};
const bump=(el,v)=>{if(el.textContent!=v){el.textContent=v;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');}};
const shake=el=>{el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');};

/* ---------- leaderboards (Firebase Firestore; works with the same project as the site) ---------- */
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const to=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
const RANKS=[[0,'Intern','#a3452b','#6b2b3a','✎'],[25,'Drafter','#4f677d','#2c3440','📏'],[100,'Junior Designer','#3f7a5c','#2b5a42','🎨'],[250,'Senior Designer','#c78100','#8a5a00','🏅'],[600,'Creative Director','#d8b04a','#6b2b3a','👑']];
const rankIdx=n=>{let r=0;RANKS.forEach((k,i)=>{if(n>=k[0])r=i;});return r;};
const lsRaw=k=>{try{return localStorage.getItem(k)||''}catch(e){return ''}};
/* Signed-in check that also works offline: the site sets body.member when online; we remember it so a reload without signal still lets members play. */
const bodyMember=()=>document.body.classList.contains('member');
function syncAuth(){
  if(bodyMember()){const n=document.body.classList.contains('admin')?(lsRaw('blockwall-me')||'P.R.O.'):lsRaw('blockwall-me');if(n)sv('member',{name:n});}
  else if(navigator.onLine&&!lsRaw('blockwall-me'))sv('member',null);
}
const canPlay=()=>bodyMember()||(!!ls('member',null)&&!!lsRaw('blockwall-me'));
const myName=()=>{if(!canPlay())return '';const m=ls('member',null);return lsRaw('blockwall-me')||(m&&m.name)||'';};
const keyOf=n=>String(n).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const disp=n=>{const i=n.indexOf(', ');return i>0?n.slice(i+2)+' '+n.slice(0,i):n;};
let FB=null,flushing=false,warned=false;
async function fb(){
  if(FB)return FB;
  const cfg=(window.BLOCKWALL||{}).firebaseConfig;if(!cfg||!cfg.apiKey)throw new Error('no config');
  const[A,F]=await Promise.all([import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')]);
  /* use the SAME app as the website so the signed-in login is attached to score writes */
  const dflt=()=>A.getApps().find(a=>a.name==='[DEFAULT]');
  for(let i=0;i<30&&!dflt();i++)await new Promise(r=>setTimeout(r,150));
  const app=dflt()||A.initializeApp(cfg);
  return FB={F,db:F.getFirestore(app)};
}
const Q=()=>ls('lbq',[]);
function enq(c,id,d,mk){const q=Q().filter(x=>!(x.c===c&&x.id===id));q.push({c,id,d,mk});sv('lbq',q);flush();}
async function flush(){
  if(flushing||!navigator.onLine||!Q().length||!canPlay())return;flushing=true;
  try{for(const it of Q()){
    const drop=()=>sv('lbq',Q().filter(x=>!(x.c===it.c&&x.id===it.id)));
    try{
      const{F,db}=await fb();
      await to(F.setDoc(F.doc(db,it.c,it.id),Object.assign({},it.d,{updatedAt:F.serverTimestamp()})),10000);
      if(it.mk)sv(it.mk[0],it.mk[1]);
      drop();pop('🏆 Posted to the leaderboard!',innerWidth/2,innerHeight*.3);setTimeout(()=>LBS.forEach(f=>f()),800);
    }catch(e){
      if(e&&e.code==='permission-denied'){console.warn('Leaderboard write blocked by Firestore rules',e);if(!warned){warned=true;pop('⚠ Score saved on this phone, but the server refused it',innerWidth/2,innerHeight*.3);}}
      break;
    }
  }}finally{flushing=false;}
}
addEventListener('online',flush);setTimeout(flush,3000);
addEventListener('blockwall-auth',()=>{syncAuth();flush();});
setTimeout(syncAuth,2500);
function lbPost(game,v){
  const n=myName();if(!n)return;
  if(game==='cw'){if(ls('lb_cw','')===v.day)return;enq('scores_cw',v.day+'_'+n,{name:n,day:v.day,score:v.score,time:v.time,hints:v.hints},['lb_cw',v.day]);}
  else if(game==='ds'){const sc=Math.floor(v.score);if(sc<=ls('lb_ds',0)&&v.sw<=ls('lb_ds_sw',0))return;enq('scores_ds',n,{name:n,score:Math.max(sc,ls('lb_ds',0)),sw:v.sw},['lb_ds',Math.max(sc,ls('lb_ds',0))]);sv('lb_ds_sw',v.sw);}
  else{const sc=Math.floor(v);if(sc<=ls('lb_'+game,0))return;enq('scores_'+game,n,{name:n,score:sc},['lb_'+game,sc]);}
}
async function topScores(game){
  const{F,db}=await fb();
  const q=game==='cw'?F.query(F.collection(db,'scores_cw'),F.where('day','==',String(dn(new Date())))):F.query(F.collection(db,'scores_'+game),F.orderBy('score','desc'),F.limit(10));
  const sn=await to(F.getDocs(q),8000);
  const rows=sn.docs.map(d=>d.data()).sort((a,b)=>b.score-a.score).slice(0,10).map(r=>({name:r.name,score:r.score,time:r.time,sw:r.sw}));
  sv('lbc_'+game,rows);return rows;
}

/* ---------- who's playing (presence): each signed-in player writes a heartbeat; everyone can read it ---------- */
let curView='menu',pIv=0;
async function pWrite(game){
  const n=myName();if(!n||!navigator.onLine)return;
  try{const{F,db}=await fb(),ref=F.doc(db,'presence',keyOf(n));
    if(game==null)await to(F.deleteDoc(ref),5000);else await to(F.setDoc(ref,{name:n,game,ts:F.serverTimestamp()}),8000);}catch(e){}
}
function pStart(){if(pIv)return;pWrite(curView);pIv=setInterval(()=>pWrite(curView),20000);}
function pStop(){if(pIv){clearInterval(pIv);pIv=0;}pWrite(null);}
addEventListener('pagehide',()=>{if(pIv)pWrite(null);});
const GN={menu:['🏠','in the lobby'],bb:['🧱','Block Blast'],cw:['📐','Crossword'],ds:['✏️','Design Dash']};
const hue=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return h;};
function whoView(box){
  box.innerHTML='<div class="who-h"><span><span class="who-dot"></span>Playing now</span><small id="whN"></small></div><ul class="who-l" id="whL"></ul><p class="gm-note" id="whM"></p>';
  let alive=true;
  async function load(){
    if(!alive)return;const L=$('#whL',box),M=$('#whM',box),N=$('#whN',box);
    try{
      const{F,db}=await fb();const sn=await to(F.getDocs(F.collection(db,'presence')),8000);
      const rows=sn.docs.map(d=>{const x=d.data({serverTimestamps:'estimate'});return{name:x.name,game:x.game,t:x.ts&&x.ts.toMillis?x.ts.toMillis():0};}).filter(r=>r.name&&r.t);
      const ref=Math.max(0,...rows.map(r=>r.t));
      const on=rows.filter(r=>ref-r.t<70000).sort((a,b)=>a.name.localeCompare(b.name));
      const me=myName();
      N.textContent=on.length?on.length+(on.length==1?' player':' players'):'';
      L.innerHTML=on.map((r,i)=>{const g=GN[r.game]||GN.menu;return`<li class="who-p ${r.name===me?'me':''}" style="--i:${i};--c:hsl(${hue(r.name)} 38% 38%)"><i>${esc(disp(r.name).charAt(0))}</i><span>${esc(disp(r.name).split(' ')[0])}${r.name===me?' (you)':''}<small>${g[0]} ${g[1]}</small></span></li>`;}).join('');
      M.textContent=on.length?'':(canPlay()?'Just you for now. Tell a classmate to join! 🎮':'Nobody is playing right now.');
    }catch(e){L.innerHTML='';N.textContent='';M.textContent=e&&e.code==='permission-denied'?'Playing-now list is waiting for the Firestore rules update.':'Offline: can\'t see who\'s playing.';}
  }
  load();const iv=setInterval(load,15000);
  return()=>{alive=false;clearInterval(iv);};
}
const LBS=new Set();
function endCard(o){
  const d=document.createElement('div');d.className='gm-end';
  d.innerHTML=`<h3>${o.title}</h3><div class="sc">${o.score}</div><div class="bs">${o.sub||''}</div><div class="row"><button class="gm-btn" data-a="r">↻ ${o.retryLabel||'Retry'}</button><button class="gm-btn ghost" data-a="q">⌂ Quit</button></div>`;
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx('tap');if(b.dataset.a==='r'){d.remove();o.retry();}else o.quit();};
  return d;
}
function lbView(box,opt){
  opt=opt||{};let tab=opt.tab||'bb',alive=true,first=true;
  const T=[['bb','🧱 Blocks'],['cw','📐 Crossword'],['ds','✏️ Dash']];
  const NM={bb:'Block Blast',cw:'Crossword',ds:'Design Dash'};
  const H={bb:'All-time top 10',cw:"Today's puzzle",ds:'All-time top 10'};
  box.innerHTML=`<div class="lb"><div class="lb-head"><b>🏆 Leaderboard</b><button class="lb-ref" id="lbR" title="Refresh" aria-label="Refresh">↻</button></div>${opt.fixed?'':`<div class="lb-tabs">${T.map(t=>`<button data-t="${t[0]}">${t[1]}</button>`).join('')}</div>`}<h3 class="lb-h" id="lbH"></h3><ol class="lb-list" id="lbL"></ol><p class="gm-note" id="lbN"></p><div class="lb-me"><span id="lbMe"></span></div></div>`;
  const fm=t=>(t/60|0)+':'+String(t%60).padStart(2,'0');
  function paint(rows,off){
    const me=myName();
    $('#lbL',box).innerHTML=rows.length?rows.map((r,i)=>`<li class="lb-r ${r.name===me?'me':''}" style="--i:${i}"><span class="lb-n">${['🥇','🥈','🥉'][i]||i+1}</span><span class="lb-nm">${esc(disp(r.name))}${tab==='ds'&&r.sw!=null?`<small class="rk">${RANKS[rankIdx(r.sw)][4]} ${RANKS[rankIdx(r.sw)][1]}</small>`:''}</span><b>${r.score}${tab==='cw'&&r.time!=null?`<small>${fm(r.time)}</small>`:''}</b></li>`).join(''):'<li class="lb-e">No scores yet. Be the first! 🎉</li>';
    $('#lbN',box).textContent=off?"Offline: showing the last saved list. Scores post once you're back online.":'';
  }
  async function load(quiet){
    if(!alive)return;
    $('#lbH',box).textContent=(opt.fixed?NM[tab]+' · ':'')+H[tab];
    $$('.lb-tabs button',box).forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    $('#lbMe',box).textContent=myName()?'Playing as '+disp(myName()):'🔒 Sign in to play and join the board';
    const t=tab,cached=ls('lbc_'+t,[]);
    if(first||!quiet){first=false;paint(cached,false);if(!cached.length)$('#lbL',box).innerHTML='<li class="lb-e">Loading…</li>';}
    let rows,off=false;
    try{rows=await topScores(t);}catch(e){rows=cached;off=true;}
    if(alive&&t===tab)paint(rows,off);
  }
  box.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b)return;sfx('tap');
    if(b.dataset.t){tab=b.dataset.t;load();}
    else if(b.id==='lbR')load();
  });
  const hook=()=>load(true);LBS.add(hook);addEventListener('blockwall-auth',hook);
  const iv=setInterval(hook,30000);
  load();
  return()=>{alive=false;clearInterval(iv);LBS.delete(hook);removeEventListener('blockwall-auth',hook);};
}

function place(){ /* admin: sit just left of the Decorate button; others: bottom-right corner */
  const d=$('#decoBtn');
  if(document.body.classList.contains('admin')&&d&&d.offsetWidth&&innerWidth>760){
    const r=d.getBoundingClientRect();
    btn.style.bottom=(innerHeight-r.bottom)+'px';btn.style.right=(innerWidth-r.left+10)+'px';
  }else{btn.style.bottom='';btn.style.right='';}
}
new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']});
addEventListener('resize',place);setTimeout(place,600);setTimeout(place,2500);

function stop(){if(cur&&cur.stop)cur.stop();cur=null;}
const icn=(f,e)=>`<span class="ic"><img src="assets/game-${f}.png" alt="" onload="this.style.display='block';this.nextElementSibling.style.display='none'"><span>${e}</span></span>`;
function menu(){
  stop();curView='menu';back.hidden=true;title.textContent=GLBL();
  const s=ls('cwStreak',{n:0}),ok=canPlay(),lk='<span class="chip lock">🔒 Sign in to play</span>';
  body.innerHTML=`<div class="gm-wrap"><div class="gm-hero"><h2>Studio <em>Break</em></h2><p>${ok?'Pick a game · climb the class leaderboard':'Sign in to play · everyone can watch the leaderboard'}</p></div>
  <div class="bento">
  <button class="bt bt-bb" data-g="bb" style="--c:#a3452b;--i:0"><i class="sq"></i><i class="sq"></i>${icn('bb','🧱')}<span><span class="tag">PLATE 01</span><span class="ttl">Block Blast</span><span class="d">Drag furniture tiles into the room and clear the lines.</span></span><span class="foot">${ok?`<span class="chip">★ Best ${ls('bbBest',0)}</span>`:lk}<span class="go">→</span></span></button>
  <button class="bt bt-cw" data-g="cw" style="--c:#4f677d;--i:1"><i class="sq"></i><i class="sq"></i>${icn('cw','📐')}<span><span class="tag">PLATE 02</span><span class="ttl">Crossword</span><span class="d">A fresh daily puzzle of design terms.</span></span><span class="foot">${ok?`<span class="chip">🔥 ${s.n} day streak</span>`:lk}<span class="go">→</span></span></button>
  <button class="bt bt-ds" data-g="ds" style="--c:#3f7a5c;--i:2"><i class="sq"></i><i class="sq"></i><i class="run"></i>${icn('ds','✏️')}<span><span class="tag">PLATE 03</span><span class="ttl">Design Dash</span><span class="d">Run the studio, dodge furniture, collect swatches to rank up your Swatch Book: new pencil colours, longer Moodboard bonus and a title on the leaderboard.</span></span><span class="foot">${ok?`<span class="chip">${RANKS[rankIdx(ls('swTotal',0))][4]} ${RANKS[rankIdx(ls('swTotal',0))][1]} · ★ ${ls('dsBest',0)}</span>`:lk}<span class="go">→</span></span></button>
  <div class="gm-brail"><section class="lbp" id="lbMenu"></section><section class="lbp who" id="whMenu"></section></div>
  </div></div>`;
  const a=lbView($('#lbMenu',body),{tab:'bb'}),b=whoView($('#whMenu',body));
  cur={stop:()=>{a();b();}};
}
function lockModal(){
  if($('.lockm',ov))return;
  const m=document.createElement('div');m.className='gm-modal lockm';
  m.innerHTML='<div><b style="font:700 1.25rem var(--display)">🔒 Sign in to play</b><p class="gm-note" style="margin:0">Games are for signed-in classmates, so every score belongs to a real name. After you sign in once, the games keep working offline too.</p><div><button class="gm-btn" id="lkGo">Sign in</button><button class="gm-btn" id="lkNo" style="background:var(--paper);color:var(--maroon)">Not now</button></div></div>';
  ov.appendChild(m);
  $('#lkNo',m).onclick=()=>m.remove();
  $('#lkGo',m).onclick=()=>{m.remove();stop();ov.hidden=true;pStop();const b=document.getElementById('signBtn');if(b)b.click();};
}
function openGame(g){
  if(!canPlay()){lockModal();return;}
  stop();curView=g;pWrite(g);back.hidden=false;body.innerHTML='';
  const f={bb:blocks,cw:cross,ds:dash}[g];
  title.textContent={bb:'Block Blast',cw:'Design Crossword',ds:'Design Dash'}[g];
  const stage=document.createElement('div');stage.className='gm-stage';
  stage.style.setProperty('--w',{bb:'470px',cw:'600px',ds:'680px'}[g]);
  const sh=document.createElement('div');sh.className='gm-sheet';
  sh.dataset.t={bb:'PLATE 01 · BLOCK BLAST',cw:'PLATE 02 · CROSSWORD',ds:'PLATE 03 · DESIGN DASH'}[g];
  const rail=document.createElement('aside');rail.className='gm-rail';
  const side=document.createElement('section');side.className='gm-side';
  const wh=document.createElement('section');wh.className='gm-side who';
  rail.append(side,wh);stage.append(sh,rail);body.appendChild(stage);body.scrollTop=0;
  const sg=f(sh),sl=lbView(side,{tab:g,fixed:true}),sw2=whoView(wh);
  cur={stop:()=>{if(sg)sg();if(sl)sl();if(sw2)sw2();}};
}
btn.onclick=()=>{ov.hidden=false;syncAuth();menu();pStart();};
$('.gm-x',ov).onclick=()=>{stop();ov.hidden=true;pStop();};
back.onclick=menu;
body.addEventListener('click',e=>{const c=e.target.closest('.bt[data-g]');if(c){sfx('tap');openGame(c.dataset.g);}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden){stop();ov.hidden=true;pStop();}});
addEventListener('blockwall-auth',()=>{if(!ov.hidden&&curView==='menu'){const l=$('.lockm',ov);if(l&&canPlay())l.remove();menu();}});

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
  function reset(){B=Array(N*N).fill(0);score=0;over=false;tray=[rnd(),rnd(),rnd()];const o=$('.gm-end',G);if(o)o.remove();draw();}
  function draw(){
    cells.forEach((c,i)=>{c.style.background=B[i]||'';c.className=B[i]?'f':'';});
    bump($('#bbS',box),score);$('#bbB',box).textContent=best;
    T.innerHTML='';
    tray.forEach((p,i)=>{
      const s=document.createElement('div');s.className='bb-slot';
      if(p){const g=document.createElement('div');g.className='bb-p';g.style.gridTemplateColumns=`repeat(${p.m[0].length},20px)`;
        p.m.forEach(r=>r.forEach(v=>{const d=document.createElement('div');if(v)d.className='f';d.style.cssText='width:20px;height:20px;'+(v?`background:${p.c}`:'');g.appendChild(d);}));
        s.appendChild(g);s.onpointerdown=e=>down(e,i);}
      T.appendChild(s);
    });
  }
  const fits=(p,r,c)=>p.m.every((row,y)=>row.every((v,x)=>!v||(r+y>=0&&r+y<N&&c+x>=0&&c+x<N&&!B[(r+y)*N+c+x])));
  function down(e,i){
    if(over)return;e.preventDefault();
    const p=tray[i],g=G.getBoundingClientRect(),cs=g.width/N-0.5;
    const gh=document.createElement('div');gh.className='bb-ghost';gh.style.gridTemplateColumns=`repeat(${p.m[0].length},${cs}px)`;
    p.m.forEach(r=>r.forEach(v=>{const d=document.createElement('div');if(v)d.className='f';d.style.cssText=`width:${cs}px;height:${cs}px;`+(v?`background:${p.c}`:'');gh.appendChild(d);}));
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
      const pl=[];
      p.m.forEach((row,y)=>row.forEach((v,x)=>{if(v){B[(r+y)*N+c+x]=p.c;pl.push((r+y)*N+c+x);score++;}}));
      tray[i]=null;
      const kill=new Set();let lines=0;
      for(let k=0;k<N;k++){
        if([...Array(N)].every((_,j)=>B[k*N+j])){lines++;for(let j=0;j<N;j++)kill.add(k*N+j);}
        if([...Array(N)].every((_,j)=>B[j*N+k])){lines++;for(let j=0;j<N;j++)kill.add(j*N+k);}
      }
      kill.forEach(k=>{const[cx,cy]=ctr(cells[k]);burst(cx,cy,[B[k],'#f8f3e7','#c78100'],4,{s:5,l:36});B[k]=0;});
      if(lines){const add=lines*10*lines;score+=add;const[gx,gy]=ctr(G);pop('+'+add+(lines>1?'  COMBO x'+lines+'!':''),gx,gy);sfx('clear',lines);if(lines>1)shake(G);}else sfx('place');
      if(tray.every(t=>!t))tray=[rnd(),rnd(),rnd()];
      if(score>best){best=score;sv('bbBest',best);}
      draw();pl.forEach(k=>cells[k].classList.add('pl'));
      const ok=tray.some(t=>t&&(()=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(fits(t,y,x))return true;return false;})());
      if(!ok){over=true;sfx('over');lbPost('bb',best);setTimeout(()=>{if(over&&!$('.gm-end',G))G.appendChild(endCard({title:'Room full!',score,sub:score>0&&score>=best?'🎉 New best!':'Best '+best,retry:reset,quit:menu}));},450);}
    }else draw();
  }
  $('#bbR',box).onclick=reset;reset();
  return()=>{lbPost('bb',best,true);if(drag){drag.gh.remove();drag=null;}removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);};
}

/* ================= CROSSWORD ================= */
/*GEN*/
const BANK=[["CHANDELIER","Hanging decorative light fixture"],["ELEVATION","Wall drawn straight on, not from above"],["FLOORPLAN","Top-down drawing of a room's layout"],["PROPORTION","Size relationship between parts"],["PERSPECTIVE","Technique that creates depth on flat paper"],["ERGONOMICS","Designing for comfort and body fit"],["SYMMETRY","Mirror-image balance"],["CONTRAST","Difference that makes elements stand out"],["EMPHASIS","Principle that creates a focal point"],["BALANCE","Even visual weight in a space"],["RHYTHM","Repeated elements that guide the eye"],["PALETTE","Set of chosen colors"],["TEXTURE","How a surface feels or looks like it feels"],["SKETCH","Quick rough drawing"],["DRAFTING","Technical drawing practice"],["RENDER","Realistic digital image of a design"],["SECTION","Drawing that slices through a building"],["SCALE","Ratio used to shrink drawings"],["MODULE","Standard repeating unit"],["SPACE","What interior designers shape"],["LINE","Basic element: a point in motion"],["FORM","Three-dimensional shape"],["HUE","Pure color name, like red or blue"],["TINT","Color mixed with white"],["SHADE","Color mixed with black"],["TONE","Color mixed with gray"],["FRESCO","Painting on wet plaster"],["MURAL","Painting directly on a wall"],["BAROQUE","Dramatic, ornate 1600s style"],["GOTHIC","Pointed arches and flying buttresses style"],["CUBISM","Picasso's fragmented-shapes movement"],["SCULPTURE","Carved or modeled 3D artwork"],["MOSAIC","Art made of tiny tiles"],["CANVAS","Painter's woven surface"],["PATRON","Person who funds an artist"],["MUSEUM","Place that preserves art"],["ARCH","Curved structure spanning an opening"],["COLUMN","Vertical supporting pillar"],["VAULT","Arched ceiling"],["WAINSCOT","Wall paneling on the lower half"],["VENEER","Thin decorative wood layer"],["MOTIF","Repeated decorative pattern"],["PLATE","Design submission sheet"],["GRID","Network of crossing lines"],["ACCENT","Small bold touch of contrast"]];
function rngf(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuf(a,R){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function gen(seed){
  let best=null;
  for(let tries=0;tries<400;tries++){
    const R=rngf(seed+tries*977);
    const pool=shuf(BANK,R).filter(b=>b[0].length<=9).slice(0,12).sort((a,b)=>b[0].length-a[0].length);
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
  let P,seed,daily,L,hints,el,sel,locked,timer,done=false,ans,ready=false;
  const K=(r,c)=>r+','+c;
  function load(s,dl){
    seed=s;daily=dl;P=gen(seed);ans={};
    P.words.forEach(w=>[...w.w].forEach((ch,i)=>ans[K(w.r+(w.d?i:0),w.c+(w.d?0:i))]=ch));
    L={};hints=0;el=0;done=false;ready=false;
    const sv0=ls('cw',null);
    if(dl&&sv0&&sv0.seed===seed&&sv0.v===2){L=sv0.L;hints=sv0.hints;el=sv0.el;}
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
  function save(){if(daily)sv('cw',{seed,v:2,L,hints,el});}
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
    const prevL=locked;locked=new Set();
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
    const nw=[...locked].filter(k=>!prevL.has(k));
    if(ready&&nw.length&&!done){stamp('✓ Approved');sfx('lock');nw.forEach(k=>{const[a,b]=k.split(',');const e=$(`[data-r="${a}"][data-c="${b}"]`,G);if(e){const[x,y]=ctr(e);burst(x,y,['#3f7a5c','#c78100','#f8f3e7'],6,{s:3.5,l:34,g:.1});}});}
    ready=true;
    save();
    if(!done&&Object.keys(ans).every(k=>L[k]===ans[k]))win();
  }
  function stamp(t){const s=document.createElement('div');s.className='cw-stamp';s.textContent=t;document.body.appendChild(s);setTimeout(()=>s.remove(),1200);}
  function win(){
    done=true;clearInterval(timer);sfx('win');
    {const cols=PAL.concat(['#f8f3e7','#d8c29a']);for(let i=0;i<6;i++)setTimeout(()=>burst(innerWidth*(.15+Math.random()*.7),innerHeight*.28,cols,40,{s:7,up:3,l:80,g:.12,z:6}),i*180);}
    const stars=hints<=1&&el<300?3:hints<=3?2:1;
    if(daily){const s=ls('cwStreak',{n:0,last:0});
      if(s.last!==seed){const y=new Date();y.setDate(y.getDate()-1);s.n=s.last===dn(y)?s.n+1:1;s.last=seed;sv('cwStreak',s);}}
    stamp('PLATE PASSED '+'★'.repeat(stars));
    const s=ls('cwStreak',{n:0});
    $('#cwC',box).innerHTML=`<b>Solved in ${fmt(el)}!</b> ${'★'.repeat(stars)}${'☆'.repeat(3-stars)} · Streak ${s.n} day${s.n==1?'':'s'}`;
    const pts=Math.max(50,Math.round(1000-el*2-hints*60));
    if(daily)lbPost('cw',{score:pts,day:String(seed),time:el,hints});
    setTimeout(()=>{if(done&&!$('.gm-end',box))box.appendChild(endCard({title:'Plate passed! '+'★'.repeat(stars)+'☆'.repeat(3-stars),score:pts,sub:fmt(el)+' · '+hints+' hint'+(hints==1?'':'s'),retryLabel:'Practice another',retry:()=>load(Math.floor(Math.random()*1e8),false),quit:menu}));},1500);
    sv('cw',null);
  }
  function step(n){ /* move within the word */
    const cs=cellsOf(curWord()),i=cs.findIndex(([r,c])=>r===sel.r&&c===sel.c),t=cs[i+n];
    if(t){sel.r=t[0];sel.c=t[1];}
  }
  function type(ch){
    if(done)return;sfx(ch==='⌫'?'back':'key');const k=K(sel.r,sel.c);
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
    if(c){sfx('tap');const r=+c.dataset.r,cc=+c.dataset.c;
      if(sel.r===r&&sel.c===cc){const o=wordsAt(r,cc).find(w=>w.d!==sel.d);if(o)sel.d=o.d;}
      else{sel={r,c:cc,d:sel.d};if(!wordsAt(r,cc).some(w=>w.d===sel.d))sel.d=wordsAt(r,cc)[0].d;}
      render();}
    else if(k)type(k.dataset.k);
    else if(p){const w=P.words[+p.dataset.w];sel={r:w.r,c:w.c,d:w.d};render();}
    else if(id==='cwP')jump(-1);else if(id==='cwN')jump(1);
    else if(id==='cwCk'){const bad=new Set();Object.keys(L).forEach(k=>{if(L[k]!==ans[k])bad.add(k);});sfx(bad.size?'wrong':'hint');render(bad);setTimeout(()=>{if(!done)render();},1400);}
    else if(id==='cwRl'&&!done){sfx('hint');const k=K(sel.r,sel.c);if(L[k]!==ans[k]){L[k]=ans[k];hints++;}step(1);render();}
    else if(id==='cwRw'&&!done){sfx('hint');cellsOf(curWord()).forEach(([r,c])=>{if(L[K(r,c)]!==ans[K(r,c)]){L[K(r,c)]=ans[K(r,c)];hints++;}});render();}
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
  box.innerHTML=`<div class="ds"><div class="gm-hud"><span>Score <b id="dsS">0</b></span><span>Best <b id="dsB">${ls('dsBest',0)}</b></span><span id="dsM"></span></div><div class="ds-wrap"><canvas id="dsC" width="${W}" height="${H}"></canvas></div><div class="sb"><span id="sbR"></span><i><u id="sbP"></u></i><span id="sbN"></span></div><p class="gm-note">Tap top / ↑ / Space to jump · tap bottom / ↓ to duck under lamps · every 5 swatches = Moodboard bonus. Swatches also fill your Swatch Book: rank up for new pencil colours, a longer bonus and a title on the leaderboard.</p></div>`;
  const cv=$('#dsC',box),x=cv.getContext('2d'),wrap=$('.ds-wrap',box);
  const cp=(a,b)=>{const r=cv.getBoundingClientRect();return[r.left+a*r.width/W,r.top+b*r.height/H];};
  const ROOMS=[['Living Room','#f8f3e7','#d8c29a'],['Studio','#e8efe8','#b9c7b0'],['Bedroom','#efe4ea','#cdb4bf'],['Gallery','#e4eaf2','#aebdd0'],['Library','#efe3d0','#b99b6b']];
  let p,obs,sw,speed,score,frames,room,banner,mood,got,state,best=ls('dsBest',0),raf,duck=false,next,swT=ls('swTotal',0);
  function paintSB(){const i=rankIdx(swT),R=RANKS[i],N=RANKS[i+1];$('#sbR',box).textContent=R[4]+' '+R[1];$('#sbP',box).style.width=(N?Math.min(100,(swT-R[0])/(N[0]-R[0])*100):100)+'%';$('#sbN',box).textContent=N?swT+' / '+N[0]+' → '+N[1]:swT+' · top rank';}
  function reset(){paintSB();p={y:0,vy:0};obs=[];sw=[];speed=5;score=0;frames=0;room=0;banner=90;mood=0;got=0;state='run';next=60;}
  const retry=()=>{const c=$('.gm-end',wrap);if(c)c.remove();reset();};
  const jump=()=>{if(state==='over'){retry();return;}if(p.y===0){p.vy=-12.5;sfx('jump');const[a,b]=cp(62,GY);burst(a,b,['#b99b6b','#f8f3e7'],7,{s:2.5,l:22,g:.04,z:3});}};
  function kd(e){if(ov.hidden)return;if(e.code==='Space'||e.key==='ArrowUp'){e.preventDefault();jump();}else if(e.key==='ArrowDown'){e.preventDefault();duck=true;}}
  function ku(e){if(e.key==='ArrowDown')duck=false;}
  cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();if(state==='over')return;if((e.clientY-r.top)/r.height<.5)jump();else duck=true;};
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
      const was=p.y<0;p.vy+=.7;p.y=Math.min(0,p.y+p.vy);if(p.y===0)p.vy=0;
      if(was&&p.y===0){const[a,b]=cp(62,GY);burst(a,b,['#b99b6b','#f8f3e7'],6,{s:2.2,l:20,g:.04,z:3});}
      if(frames>=next)spawn();
      obs.forEach(o=>o.x-=speed);sw.forEach(s=>s.x-=speed);
      obs=obs.filter(o=>o.x>-60);sw=sw.filter(s=>s.x>-20);
      score+=speed*.04*(mood>0?2:1);if(mood>0)mood--;
      const nr=Math.floor(score/300);if(nr>room){room=nr;speed+=.6;banner=100;sfx('room');}
      const ph=duck&&p.y===0?20:36,px=50,pw=24,py=GY+p.y-ph;
      obs.forEach(o=>{if(px+pw-4>o.x+3&&px+4<o.x+o.w-3&&py+ph-3>o.y&&py+3<o.y+o.h)state='over';});
      sw=sw.filter(s=>{if(px+pw>s.x&&px<s.x+14&&py+ph>s.y&&py<s.y+14){got++;score+=5;swT++;sv('swTotal',swT);paintSB();if(rankIdx(swT)>rankIdx(swT-1)){const[q,w]=cp(W/2,100);pop('RANK UP: '+RANKS[rankIdx(swT)][1]+'!',q,w);}const[a,b]=cp(s.x+7,s.y+7);burst(a,b,[s.c,'#fff3b0','#f8f3e7'],12,{s:4,l:28,g:.08});if(got%5===0){mood=480+rankIdx(swT)*60;banner=70;sfx('bonus');const[m,n]=cp(W/2,70);pop('MOODBOARD x2!',m,n);}else sfx('coin');return false;}return true;});
      if(state==='over'){sfx('crash');const[a,b]=cp(62,GY-18);burst(a,b,['#a3452b','#d8c29a','#6b2b3a','#f8f3e7'],28,{s:6,l:50});shake(cv);if(score>best){best=Math.floor(score);sv('dsBest',best);}lbPost('ds',{score:best,sw:swT});setTimeout(()=>{if(state==='over'&&!$('.gm-end',wrap))wrap.appendChild(endCard({title:'Plate rejected!',score:Math.floor(score),sub:Math.floor(score)>0&&Math.floor(score)>=best?'🎉 New best!':'Best '+best,retry,quit:menu}));},650);}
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
    const SK=RANKS[rankIdx(swT)];x.fillStyle=SK[2];x.fillRect(px,py+6,24,ph-14);x.fillStyle=SK[3];x.fillRect(px,py,24,6);
    x.fillStyle='#d8c29a';x.beginPath();x.moveTo(px,py+ph-8);x.lineTo(px+24,py+ph-8);x.lineTo(px+12,py+ph);x.fill();
    x.fillStyle='#f8f3e7';x.fillRect(px+13,py+10,5,5);x.fillStyle='#2c3440';x.fillRect(px+15,py+12,2,2);
    x.fillStyle='#2c3440';const lg=p.y<0?0:(frames>>2)%2*4;x.fillRect(px+5,py+ph-2,3,3+lg*0);x.fillRect(px+16,py+ph-2,3,3);
    x.fillStyle='#2c3440';x.font='600 12px IBM Plex Mono, monospace';x.textAlign='left';
    if(banner>0){banner--;x.fillText((mood>0&&banner>0&&got%5===0&&got?'MOODBOARD BONUS x2':R[0].toUpperCase()),W/2-60,40);}
    if(mood>0)x.fillText('x2 '+Math.ceil(mood/60)+'s',W-70,20);
    if(state==='over'){x.fillStyle='rgba(44,52,64,.35)';x.fillRect(0,0,W,H);}
    $('#dsS',box).textContent=Math.floor(score);$('#dsB',box).textContent=best;
    $('#dsM',box).textContent=mood>0?'🎨 Moodboard x2':'Swatches '+got%5+'/5';
  }
  reset();loop();
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);lbPost('ds',{score:best,sw:swT});};
}
})();
