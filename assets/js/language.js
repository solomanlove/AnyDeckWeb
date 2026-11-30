// 两种语言各有独立网址。仅从站点根目录进入时恢复上次手动选择。
(() => {
  const key = 'anydeck.web.language';
  const alternate = document.querySelector('link[rel="alternate"][hreflang]');
  const target = new URL(alternate.href);
  target.search = location.search;
  target.hash = location.hash;
  if (document.documentElement.lang === 'zh-CN' && location.pathname.endsWith('/')) {
    try {
      if (localStorage.getItem(key) === 'en') {
        location.replace(target.href);
        return;
      }
    } catch {
      // 禁用存储时使用当前网址对应的语言。
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const link = document.querySelector('[data-language-switch]');
    function updateLink() {
      target.hash = location.hash;
      link.href = target.href;
    }
    updateLink();
    window.addEventListener('hashchange', updateLink);
    link.addEventListener('click', () => {
      try {
        localStorage.setItem(key, link.hreflang);
      } catch {
        // 普通链接在存储不可用时仍可切换。
      }
    });
  });
})();
