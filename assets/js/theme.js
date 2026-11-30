// 在页面样式加载前应用主题，刷新时直接使用上次选择的配色。
(() => {
  const key = 'anydeck.home.theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let preference;
  let button;

  function readPreference() {
    try {
      const saved = localStorage.getItem(key);
      preference = saved === 'light' || saved === 'dark' ? saved : undefined;
    } catch {
      // 浏览器限制本地存储时保留当前页面的选择。
    }
  }

  function renderTheme() {
    const theme = preference ?? (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    themeColor.content = theme === 'dark' ? '#101a16' : '#10b981';
    if (button) {
      const labels = root.lang === 'en'
        ? { dark: 'Switch to light theme', light: 'Switch to dark theme' }
        : { dark: '切换到白天主题', light: '切换到暗黑主题' };
      const label = labels[theme];
      button.setAttribute('aria-label', label);
      button.title = label;
    }
  }

  function restoreTheme() {
    readPreference();
    renderTheme();
  }

  restoreTheme();
  // 返回缓存页面，或其他标签页更新偏好时，也要反映最近的选择。
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restoreTheme();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) restoreTheme();
  });
  system.addEventListener('change', renderTheme);
  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('[data-theme-toggle]');
    renderTheme();
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      renderTheme();
      try {
        localStorage.setItem(key, preference);
      } catch {
        // 存储不可用时保留内存中的选择。
      }
    });
    button.hidden = false;
  });
})();
