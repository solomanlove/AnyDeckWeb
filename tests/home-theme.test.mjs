import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../assets/js/home-theme.js', import.meta.url), 'utf8');

// 分别模拟首屏解析和 DOM 就绪，以便检查按钮出现前的配色。
function loadHome({ dark = false, storage = new Map() } = {}) {
  const root = { dataset: {} };
  const meta = {};
  const system = Object.assign(new EventTarget(), { matches: dark });
  const button = Object.assign(new EventTarget(), {
    setAttribute(name, value) { this[name] = value; },
  });
  const document = Object.assign(new EventTarget(), {
    documentElement: root,
    querySelector: (selector) => selector === '[data-theme-toggle]' ? button : meta,
  });
  runInNewContext(script, {
    document,
    window: { matchMedia: () => system },
    localStorage: storage && {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  });
  const initialTheme = root.dataset.theme;
  document.dispatchEvent(new Event('DOMContentLoaded'));
  return { root, system, button, initialTheme };
}

test('首次访问跟随系统，系统切换后更新主题和按钮名称', () => {
  const { root, initialTheme, system, button } = loadHome({ dark: true });
  assert.equal(initialTheme, 'dark');
  assert.equal(button['aria-label'], '切换到白天主题');
  system.matches = false;
  system.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.theme, 'light');
  assert.equal(button['aria-label'], '切换到暗黑主题');
});

test('手动选择优先于系统，并在下次首屏恢复', () => {
  const storage = new Map();
  const { button, system, root } = loadHome({ storage });
  button.dispatchEvent(new Event('click'));
  system.matches = true;
  system.dispatchEvent(new Event('change'));
  system.matches = false;
  system.dispatchEvent(new Event('change'));
  assert.equal(root.dataset.theme, 'dark');
  const reopened = loadHome({ storage });
  assert.equal(reopened.initialTheme, 'dark');
  reopened.button.dispatchEvent(new Event('click'));
  assert.equal(loadHome({ storage, dark: true }).initialTheme, 'light');
});

test('存储不可用时仍可手动切换主题', () => {
  const { root, button } = loadHome({ storage: null });
  button.dispatchEvent(new Event('click'));
  assert.equal(root.dataset.theme, 'dark');
});
