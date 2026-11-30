/* Progressive UI fixes for the BSID noticeboard. */
(() => {
  const styles = `
    /* Password-only admin login hides the fixed Firebase account emails. */
    #loginDlg label[for="email"], #loginDlg #email { display:none !important; }

    /* Block bulletin/links are shown on Home only. */
    body:not([data-active-tab="home"]) #swatchDock,
    body:not([data-active-tab="home"]) #moodboardBanner { display:none !important; }

    /* Comments: left-side drawer with an elevated, consistent shadow. */
    body:not([data-active-tab="partners"]) #chatFab,
    body:not([data-active-tab="partners"]) #chat,
    body:not([data-active-tab="partners"]) #chatBack { display:none !important; }
    body[data-active-tab="partners"] #chatFab {
      display:flex !important; left:16px; right:auto; bottom:calc(18px + env(safe-area-inset-bottom)); z-index:60;
    }
    body[data-active-tab="partners"] #chatBack { z-index:1499; background:rgba(35,42,50,.34); }
    body[data-active-tab="partners"] #chat.chat {
      position:fixed !important; inset:0 auto 0 0 !important; right:auto !important;
      width:min(390px,94vw); z-index:1500; border-left:0;
      border-right:1px solid rgba(44,52,64,.18);
      box-shadow:16px 0 44px rgba(32,39,48,.26), 3px 0 10px rgba(32,39,48,.12);
    }
    body[data-active-tab="partners"] #chat.chat.open { transform:translateX(0) !important; }
    body[data-active-tab="partners"] .pgrid,
    body[data-active-tab="partners"] .stats,
    body[data-active-tab="partners"] .pcourses,
    body[data-active-tab="partners"] .pbar { position:relative; z-index:1; }

    /* Public notification token copy action. */
    body:not(.admin) .js-pushcopy { display:inline-flex !important; }

    /* Social Suggestions feed. */
    [data-panel="feedback"] { max-width:860px; margin-inline:auto; }
    [data-panel="feedback"] > .section-title { margin-top:24px; }
    [data-panel="feedback"] > .note { max-width:720px !important; margin:0 0 18px; }
    #sgForm.fbox { width:100%; max-width:760px; margin:0 0 22px; border-radius:14px; padding:18px; border-color:#c9d5e6; box-shadow:0 4px 16px rgba(34,55,85,.09); }
    #sgForm textarea { min-height:100px; border-radius:12px; background:#fff; }
    #sgForm .sg-opts { border-top:1px solid var(--line); padding-top:8px; }
    #sgList { display:flex; flex-direction:column; gap:14px; }
    #sgList .card { width:100%; max-width:760px; border:1px solid #d5deea; border-top:1px solid #d5deea; border-radius:14px; padding:17px 18px; background:#fff; background-image:none; box-shadow:0 4px 14px rgba(34,55,85,.08); }
    #sgList .card::before { display:none; }
    #sgList .card p { font-size:1rem; line-height:1.6; }

    [data-panel="announcement"] .card.stack { border-radius:12px; }
    [data-panel="announcement"] .srow { border-radius:8px; border-left-width:5px; background:rgba(255,255,255,.72); }
    #fbTopBar { position:relative; z-index:31; }
    .tabpanel[data-panel="partners"] { padding-bottom:100px; }
    .pgrid { align-items:start; }

    @media (max-width:760px) {
      :root { --nav-h:132px; }
      html { scroll-padding-top:var(--nav-h); }
      .nav { gap:8px; padding:10px 12px 14px; }
      .brand { font-size:1.2rem; gap:8px; } .brand .logo { width:40px; height:40px; }
      .tabs { order:3; flex:1 0 100%; width:100%; justify-content:flex-start; gap:4px; padding:2px 0 6px; }
      .tabs button { padding:9px 11px; font-size:.72rem; }
      .admin-btn { padding:8px 11px; font-size:.72rem; letter-spacing:.04em; }
      .wrap { padding-inline:14px; } .controls { top:var(--nav-h); padding-top:10px; }
      .grid { grid-template-columns:minmax(0,1fr); gap:14px; } .card { padding:23px 15px 13px; }
      .stats { gap:7px; } .stat { padding:9px 8px; } .stat b { font-size:1.45rem; } .stat span { font-size:.75rem; }
      .pgrid { grid-template-columns:minmax(0,1fr); gap:12px; } .pbox { padding:11px; }
      .phead { align-items:flex-start; flex-wrap:wrap; } .psearch { max-width:none; width:100%; }
      .pbar { position:static; padding:12px; } .radd { flex-wrap:wrap; } .radd .field { min-width:0; }
      .two { grid-template-columns:minmax(0,1fr); gap:0; } .actions { flex-wrap:wrap; } .actions .btn { flex:1 1 auto; }
      dialog { max-height:calc(100dvh - 20px); overflow:auto; } .dlg { padding:16px; }
      body[data-active-tab="partners"] #chat.chat { width:min(390px,94vw); }
      .chat-fab { bottom:calc(14px + env(safe-area-inset-bottom)); }
      [data-panel="feedback"] { max-width:100%; } #sgForm.fbox { padding:14px; border-radius:10px; } #sgList .card { padding:14px; border-radius:10px; }
      #swatchDock { left:10px !important; right:10px !important; bottom:calc(10px + env(safe-area-inset-bottom)) !important; max-width:none !important; }
    }
    @media (max-width:420px) {
      .pres { padding:5px 7px; } .admin-btn { padding:7px 8px; } .nav { gap:6px; }
      .tabs button { padding:8px 9px; font-size:.68rem; }
      .chat-row { align-items:stretch; flex-direction:column; } .chat-row .btn { align-self:flex-end; }
    }
  `;

  function renameProText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest('script,style')) continue;
      node.nodeValue = node.nodeValue.replace(/P\.R\.O\.?/gi, 'Admin');
    }
    document.querySelectorAll('[aria-label],[title]').forEach(element => {
      for (const attr of ['aria-label','title']) {
        if (element.hasAttribute(attr)) element.setAttribute(attr, element.getAttribute(attr).replace(/P\.R\.O\.?/gi, 'Admin'));
      }
    });
    const heading = document.querySelector('#loginDlg h3');
    if (heading) heading.textContent = 'Admin login';
  }

  function syncActiveTab() {
    const selected = document.querySelector('.tabs [role="tab"][aria-selected="true"]');
    document.body.dataset.activeTab = selected?.dataset.tab || location.hash.slice(1) || 'home';
    if (document.body.dataset.activeTab !== 'partners') {
      document.body.classList.remove('chat-open');
      document.getElementById('chat')?.classList.remove('open');
      document.getElementById('chat')?.setAttribute('aria-hidden', 'true');
    }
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
    renameProText();

    const loginForm = document.getElementById('loginForm');
    loginForm?.addEventListener('submit', async event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const password = document.getElementById('password')?.value || '';
      const error = document.getElementById('loginErr');
      const button = document.getElementById('loginGo');
      const emails = window.BLOCKWALL?.adminEmails || [];
      if (!password) { if (error) error.textContent = 'Enter the Admin password.'; return; }
      if (!emails.length) { if (error) error.textContent = 'Admin accounts are not configured.'; return; }
      if (button) button.disabled = true;
      if (error) error.textContent = '';
      try {
        const [{getAuth, signInWithEmailAndPassword}, {getApp}] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'),
          import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js')
        ]);
        const auth = getAuth(getApp());
        let signedIn = null;
        for (const email of emails) {
          try { signedIn = await signInWithEmailAndPassword(auth, email, password); break; }
          catch (_) {}
        }
        if (!signedIn) { if (error) error.textContent = 'Incorrect Admin password.'; return; }
        const emailInput = document.getElementById('email');
        if (emailInput) emailInput.value = signedIn.user.email || '';
        document.getElementById('password').value = '';
        document.getElementById('loginDlg')?.close();
      } catch (cause) {
        console.error(cause);
        if (error) error.textContent = 'Could not sign in. Try again.';
      } finally { if (button) button.disabled = false; }
    }, true);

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
