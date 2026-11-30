/* Progressive UI fixes for the BSID noticeboard. */
(() => {
  const styles = `
    /* Password-only admin login. */
    #loginDlg label[for="email"], #loginDlg #email { display:none !important; }

    /* Hide comment controls and comments everywhere except Partners. */
    body:not([data-active-tab="partners"]) #chat,
    body:not([data-active-tab="partners"]) #chatFab,
    body:not([data-active-tab="partners"]) #chatBack { display:none !important; }
    body[data-active-tab="partners"] #chatFab,
    body[data-active-tab="partners"] #chatBack,
    body[data-active-tab="partners"] #chatClose { display:none !important; }

    /* Comments sit in the left column of the Partners tab as regular content, not a drawer. */
    .partners-layout {
      display:grid;
      grid-template-columns:minmax(280px, .8fr) minmax(0, 1.7fr);
      gap:22px;
      align-items:start;
    }
    .partners-comments { min-width:0; }
    .partners-main { min-width:0; }
    body[data-active-tab="partners"] #chat.chat {
      position:relative !important;
      inset:auto !important;
      width:100% !important;
      height:min(660px, calc(100vh - 190px));
      min-height:420px;
      max-height:72vh;
      display:flex !important;
      flex-direction:column;
      visibility:visible !important;
      transform:none !important;
      z-index:1;
      border:1px solid var(--line);
      border-radius:var(--radius);
      background:var(--paper);
      box-shadow:none !important;
    }
    body[data-active-tab="partners"] #chat .chat-head { display:flex; }
    body[data-active-tab="partners"] #chat .chat-list { flex:1; min-height:0; }

    /* Keep Block Bulletin/links exclusive to Home. */
    body:not([data-active-tab="home"]) #swatchDock,
    body:not([data-active-tab="home"]) #moodboardBanner { display:none !important; }

    /* Suggestions feed. */
    [data-panel="feedback"] { max-width:860px; margin-inline:auto; }
    [data-panel="feedback"] > .section-title { margin-top:24px; }
    [data-panel="feedback"] > .note { max-width:720px !important; margin:0 0 18px; }
    #sgForm.fbox { width:100%; max-width:760px; margin:0 0 22px; border-radius:14px; padding:18px; border-color:#c9d5e6; box-shadow:0 4px 16px rgba(34,55,85,.09); }
    #sgForm textarea { min-height:100px; border-radius:12px; background:#fff; }
    #sgList { display:flex; flex-direction:column; gap:14px; }
    #sgList .card { width:100%; max-width:760px; border:1px solid #d5deea; border-top:1px solid #d5deea; border-radius:14px; padding:17px 18px; background:#fff; background-image:none; box-shadow:0 4px 14px rgba(34,55,85,.08); }
    #sgList .card::before { display:none; }

    @media (max-width:760px) {
      :root { --nav-h:132px; }
      .nav { gap:8px; padding:10px 12px 14px; }
      .brand { font-size:1.2rem; gap:8px; }
      .brand .logo { width:40px; height:40px; }
      .tabs { order:3; flex:1 0 100%; width:100%; justify-content:flex-start; gap:4px; }
      .tabs button { padding:9px 11px; font-size:.72rem; }
      .wrap { padding-inline:14px; }
      .grid { grid-template-columns:minmax(0,1fr); gap:14px; }
      .partners-layout { grid-template-columns:minmax(0,1fr); gap:16px; }
      body[data-active-tab="partners"] #chat.chat { height:460px; min-height:360px; max-height:65vh; }
      [data-panel="feedback"] { max-width:100%; }
      #sgForm.fbox { padding:14px; border-radius:10px; }
      #sgList .card { padding:14px; border-radius:10px; }
    }
  `;

  function buildPartnersLayout() {
    const panel = document.querySelector('[data-panel="partners"]');
    const chat = document.getElementById('chat');
    if (!panel || !chat) return;

    let layout = panel.querySelector(':scope > .partners-layout');
    if (!layout) {
      const heading = panel.querySelector(':scope > .section-title');
      layout = document.createElement('div');
      layout.className = 'partners-layout';
      const comments = document.createElement('div');
      comments.className = 'partners-comments';
      comments.setAttribute('aria-label', 'Class comments');
      const main = document.createElement('div');
      main.className = 'partners-main';
      if (heading) heading.after(layout);
      else panel.prepend(layout);
      layout.append(comments, main);

      for (const child of [...panel.children]) {
        if (child === layout || child === heading) continue;
        if (child === chat || child.id === 'chatFab' || child.id === 'chatBack') continue;
        main.appendChild(child);
      }
    }

    const comments = layout.querySelector('.partners-comments');
    if (chat.parentElement !== comments) comments.appendChild(chat);
    chat.classList.add('open');
    chat.removeAttribute('hidden');
    chat.setAttribute('aria-hidden', 'false');
  }

  function syncActiveTab() {
    const selected = document.querySelector('.tabs [role="tab"][aria-selected="true"]');
    const tab = selected?.dataset.tab || location.hash.slice(1) || 'home';
    document.body.dataset.activeTab = tab;
    if (tab === 'partners') buildPartnersLayout();
  }

  function renameLoginHeading() {
    const heading = document.querySelector('#loginDlg h3');
    if (heading) heading.textContent = 'Admin login';
  }

  function install() {
    let style = document.getElementById('blockwall-ui-fixes');
    if (!style) {
      style = document.createElement('style');
      style.id = 'blockwall-ui-fixes';
      style.textContent = styles;
      document.head.appendChild(style);
    }
    syncActiveTab();
    renameLoginHeading();
    document.addEventListener('click', event => {
      if (event.target.closest('.tabs [data-tab], [data-go]')) setTimeout(syncActiveTab, 0);
    });
    window.addEventListener('hashchange', syncActiveTab);
    const tabs = document.querySelector('.tabs');
    if (tabs) new MutationObserver(syncActiveTab).observe(tabs, {
      subtree:true, attributes:true, attributeFilter:['aria-selected']
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
  else install();
})();
