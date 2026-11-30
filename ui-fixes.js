/* Progressive UI fixes for the BSID noticeboard. */
(() => {
  const styles = `
    /* Password-only admin login */
    #loginDlg label[for="email"], #loginDlg #email { display:none !important; }

    /* Comments are displayed directly inside Partners, with no drawer or shadow. */
    body[data-active-tab="partners"] #chatFab,
    body[data-active-tab="partners"] #chatBack,
    body[data-active-tab="partners"] #chatClose { display:none !important; }
    body[data-active-tab="partners"] #chat.chat {
      position:relative !important;
      inset:auto !important;
      width:100% !important;
      height:520px;
      max-height:70vh;
      z-index:1;
      display:flex !important;
      visibility:visible !important;
      transform:none !important;
      border:1px solid var(--line);
      border-radius:var(--radius);
      background:var(--paper);
      box-shadow:none;
    }
    body[data-active-tab="partners"] #chat.chat:not(.open) { }
    body[data-active-tab="partners"] #chat .chat-head { display:flex; }
    body[data-active-tab="partners"] .chat-list { flex:1; }

    /* Block bulletin/links are shown on Home only. */
    body:not([data-active-tab="home"]) #swatchDock,
    body:not([data-active-tab="home"]) #moodboardBanner { display:none !important; }

    /* Social Suggestions feed. */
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
      .brand { font-size:1.2rem; gap:8px; } .brand .logo { width:40px; height:40px; }
      .tabs { order:3; flex:1 0 100%; width:100%; justify-content:flex-start; gap:4px; }
      .tabs button { padding:9px 11px; font-size:.72rem; }
      .wrap { padding-inline:14px; }
      .grid { grid-template-columns:minmax(0,1fr); gap:14px; }
      .pgrid { grid-template-columns:minmax(0,1fr); gap:12px; }
      body[data-active-tab="partners"] #chat.chat { height:480px; max-height:none; }
      [data-panel="feedback"] { max-width:100%; }
      #sgForm.fbox { padding:14px; border-radius:10px; }
      #sgList .card { padding:14px; border-radius:10px; }
    }
  `;

  function placeCommentsDirectly() {
    if (document.body.dataset.activeTab !== 'partners') return;
    const panel = document.querySelector('[data-panel="partners"]');
    const chat = document.getElementById('chat');
    if (!panel || !chat || chat.parentElement === panel) return;
    chat.removeAttribute('hidden');
    chat.classList.remove('open');
    chat.setAttribute('aria-hidden', 'false');
    panel.appendChild(chat);
  }

  function renameAdminText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest('script,style')) continue;
      node.nodeValue = node.nodeValue.replace(/P\.R\.O\.?/gi, 'Admin');
    }
    const heading = document.querySelector('#loginDlg h3');
    if (heading) heading.textContent = 'Admin login';
  }

  function syncActiveTab() {
    const selected = document.querySelector('.tabs [role="tab"][aria-selected="true"]');
    document.body.dataset.activeTab = selected?.dataset.tab || location.hash.slice(1) || 'home';
    placeCommentsDirectly();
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
    renameAdminText();

    document.addEventListener('click', event => {
      if (event.target.closest('.tabs [data-tab], [data-go]')) setTimeout(syncActiveTab, 0);
    });
    window.addEventListener('hashchange', syncActiveTab);
    const tabs = document.querySelector('.tabs');
    if (tabs) new MutationObserver(syncActiveTab).observe(tabs, {subtree:true, attributes:true, attributeFilter:['aria-selected']});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
  else install();
})();
