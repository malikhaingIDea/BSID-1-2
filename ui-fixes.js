/* Progressive UI fixes for the BSID noticeboard. */
(() => {
  const styles = `
    /* Keep class comments out of the announcement banner and expose them only on Partners. */
    .chat-fab { left: max(16px, env(safe-area-inset-left)); bottom: calc(24px + env(safe-area-inset-bottom)); z-index: 60; }
    body:not([data-active-tab="partners"]) .chat-fab { display: none !important; }
    body[data-active-tab="partners"] .chat-fab { display: flex !important; }
    #chatBack { z-index: 1499; }
    .chat { z-index: 1500; }

    /* The notification token belongs to this browser/device; make its copy action public. */
    body:not(.admin) .js-pushcopy { display: inline-flex !important; }

    /* A calmer, social-feed layout for the Suggestions wall. */
    [data-panel="feedback"] { max-width: 860px; margin-inline: auto; }
    [data-panel="feedback"] > .section-title { margin-top: 24px; }
    [data-panel="feedback"] > .note { max-width: 720px !important; margin: 0 0 18px; }
    #sgForm.fbox { max-width: 760px; margin: 0 0 22px; border-radius: 14px; padding: 18px; border-color: #c9d5e6; box-shadow: 0 4px 16px rgba(34,55,85,.09); }
    #sgForm textarea { min-height: 100px; border-radius: 12px; background: #fff; }
    #sgForm .sg-opts { border-top: 1px solid var(--line); padding-top: 8px; }
    #sgList { display: flex; flex-direction: column; gap: 14px; }
    #sgList .card { width: 100%; max-width: 760px; border: 1px solid #d5deea; border-top: 1px solid #d5deea; border-radius: 14px; padding: 17px 18px; background: #fff; background-image: none; box-shadow: 0 4px 14px rgba(34,55,85,.08); }
    #sgList .card::before { display: none; }
    #sgList .card .tagrow { margin-bottom: 5px; }
    #sgList .card p { font-size: 1rem; line-height: 1.6; }

    /* Keep the bulletin banner in normal flow; reserve room for partner controls. */
    #fbTopBar { position: relative; z-index: 31; }
    .tabpanel[data-panel="partners"] { padding-bottom: 100px; }
    .pgrid { align-items: start; }
    @media (max-width: 760px) {
      #sgForm.fbox, #sgList .card { border-radius: 10px; }
      .chat-fab { bottom: calc(16px + env(safe-area-inset-bottom)); }
    }
  `;

  function install() {
    if (!document.getElementById("blockwall-ui-fixes")) {
      const style = document.createElement("style");
      style.id = "blockwall-ui-fixes";
      style.textContent = styles;
      document.head.append(style);
    }

    const activeTab = () => {
      const selected = document.querySelector('.tabs [role="tab"][aria-selected="true"]');
      document.body.dataset.activeTab = selected?.dataset.tab || location.hash.slice(1) || "home";
    };
    activeTab();
    document.addEventListener("click", (event) => {
      if (event.target.closest(".tabs [data-tab], [data-go]")) setTimeout(activeTab, 0);
    });
    window.addEventListener("hashchange", activeTab);
    const tabs = document.querySelector(".tabs");
    if (tabs) new MutationObserver(activeTab).observe(tabs, { subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install, { once: true });
  else install();
})();
