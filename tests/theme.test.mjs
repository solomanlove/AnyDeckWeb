import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../assets/js/theme.js', import.meta.url), 'utf8');

// 分别模拟首屏解析和 DOM 就绪，以便检查按钮出现前的配色。
function loadPage({ dark = false, storage = new Map(), lang = 'zh-CN' } = {}) {
  const root = { dataset: {}, lang };
  const meta = {};
  const system = Object.assign(new EventTarget(), { matches: dark });
  const button = Object.assign(new EventTarget(), {
    setAttribute(name, value) { this[name] = value; },
  });
  const document = Object.assign(new EventTarget(), {
    documentElement: root,
    querySelector: (selector) => selector === '[data-theme-toggle]' ? button : meta,
  });
  const window = Object.assign(new EventTarget(), { matchMedia: () => system });
  runInNewContext(script, {
    document,
    window,
    localStorage: storage && {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  });
  const initialTheme = root.dataset.theme;
  document.dispatchEvent(new Event('DOMContentLoaded'));
  return { root, system, button, initialTheme, window };
}

test('首次访问跟随系统，系统切换后更新主题和按钮名称', () => {
  const { root, initialTheme, system, button } = loadPage({ dark: true });
  assert.equal(initialTheme, 'dark');
  assert.equal(button['aria-label'], '切换到白天主题');
  system.matches = false;
  system.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.theme, 'light');
  assert.equal(button['aria-label'], '切换到暗黑主题');
});

test('手动选择优先于系统，并在下次首屏恢复', () => {
  const storage = new Map();
  const { button, system, root } = loadPage({ storage });
  button.dispatchEvent(new Event('click'));
  system.matches = true;
  system.dispatchEvent(new Event('change'));
  system.matches = false;
  system.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.theme, 'dark');
  const reopened = loadPage({ storage });
  assert.equal(reopened.initialTheme, 'dark');
  reopened.button.dispatchEvent(new Event('click'));
  assert.equal(loadPage({ storage, dark: true }).initialTheme, 'light');
});

test('存储不可用时仍可手动切换主题', () => {
  const { root, button } = loadPage({ storage: null });
  button.dispatchEvent(new Event('click'));
  assert.equal(root.dataset.theme, 'dark');
});

test('所有中英文页面的导航均接入同一主题', () => {
  for (const dir of ['', 'en/']) {
    const assets = dir ? '../assets' : 'assets';
    const directory = new URL(`../${dir}`, import.meta.url);
    for (const page of readdirSync(directory).filter((file) => file.endsWith('.html'))) {
      const html = readFileSync(new URL(page, directory), 'utf8');
      const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
      const actions = html.match(/<div class="nav-actions">([\s\S]*?)<\/div>/)[1];
      assert.ok(head.includes(`src="${assets}/js/theme.js"`));
      assert.ok(head.includes(`href="${assets}/css/theme.css"`));
      assert.match(actions, /data-language-switch[\s\S]*data-theme-toggle[\s\S]*data-menu-toggle/);
    }
  }
});

test('英文页切换后，从浏览器缓存返回的中文页恢复同一主题', () => {
  const storage = new Map();
  const zh = loadPage({ storage });
  const en = loadPage({ storage, lang: 'en' });
  en.button.dispatchEvent(new Event('click'));
  assert.equal(en.button.title, 'Switch to light theme');
  zh.window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
  assert.equal(zh.root.dataset.theme, 'dark');
  assert.equal(zh.button.title, '切换到白天主题');
});
