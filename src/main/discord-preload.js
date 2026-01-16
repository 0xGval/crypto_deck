// Discord preload: anti-logout patch and CSS injection to hide sidebars

// Patch localStorage to prevent Discord from removing the auth token
(function patchLocalStorage() {
  if (window.dlitePatchApplied) return;

  const originalRemoveItem = window.localStorage.removeItem;
  window.localStorage.removeItem = function(key) {
    if (key === 'token') return;
    originalRemoveItem.apply(this, arguments);
  };

  window.dlitePatchApplied = true;
})();

// CSS to hide server/channel sidebars and expand chat
function injectDiscordCSS() {
  if (document.querySelector('#cryptodeck-discord-css')) return;

  const style = document.createElement('style');
  style.id = 'cryptodeck-discord-css';
  style.textContent = `
    nav[aria-label="Servers sidebar"],
    div[class*="guilds-"],
    div[class*="guilds"],
    ul[class*="listItem"] {
      display: none !important;
    }

    div[class*="sidebar-"],
    div[class*="sidebar"],
    div[class*="channels-"],
    div[aria-label="Channels & roles"],
    nav[class*="container-"][class*="sidebar"] {
      display: none !important;
    }

    div[class*="base-"],
    div[class*="chat-"],
    div[class*="content-"],
    div[class*="app-"],
    div[class*="content"],
    main[class*="content-"] {
      left: 0 !important;
      width: 100% !important;
      max-width: 100vw !important;
    }
  `;

  (document.head || document.documentElement).appendChild(style);
}

// DOM manipulation fallback
function hideDiscordSidebars() {
  document.querySelectorAll(
    'nav[aria-label="Servers sidebar"], div[class*="sidebar"], div[class*="guilds"]'
  ).forEach(el => {
    el.style.setProperty('display', 'none', 'important');
  });

  document.querySelectorAll(
    'div[class*="app-"], div[class*="base-"], div[class*="content"]'
  ).forEach(el => {
    el.style.setProperty('left', '0', 'important');
    el.style.setProperty('width', '100%', 'important');
  });
}

// Execute CSS injection
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectDiscordCSS);
} else {
  injectDiscordCSS();
}

window.addEventListener('load', () => {
  setTimeout(hideDiscordSidebars, 2000);
  setTimeout(hideDiscordSidebars, 5000);
});

// Re-apply on DOM changes
const cssObserver = new MutationObserver(() => injectDiscordCSS());

if (document.body) {
  cssObserver.observe(document.body, { childList: true, subtree: true });
} else {
  document.addEventListener('DOMContentLoaded', () => {
    cssObserver.observe(document.body, { childList: true, subtree: true });
  });
}
