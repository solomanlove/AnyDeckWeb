// 在首页样式加载前应用主题，刷新时直接使用上次选择的配色。
(() => {
  const key = 'anydeck.home.theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let preference;
  let button;

  try {
    const saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {
    // 浏览器限制本地存储时，仍可在当前页面切换。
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

  renderTheme();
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
