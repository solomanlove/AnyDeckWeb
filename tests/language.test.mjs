// 核对每页的语言入口、章节和站内跳转，防止更新内容时遗漏英文版。
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const site = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, site), 'utf8');
const pages = readdirSync(site).filter((name) => name.endsWith('.html'));

for (const page of pages) {
  test(`${page} 的中英文版互通，且保留相同的章节、链接和技术命令`, () => {
    const zh = read(page);
    const en = read('en/' + page);
    assert.ok(en.includes('<html lang="en">'));
    assert.ok(zh.includes(`data-language-switch href="en/${page}" hreflang="en"`));
    assert.ok(en.includes(`data-language-switch href="../${page}" hreflang="zh-CN"`));
    const links = (html) => [...html.matchAll(/<a (?![^>]*data-language-switch)[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    const ids = (html) => [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    const commands = (html) => [...html.matchAll(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map((m) => m[1]);
    assert.deepEqual(ids(en), ids(zh));
    assert.deepEqual(links(en), links(zh));
    assert.deepEqual(commands(en), commands(zh));
    assert.doesNotMatch(en.replace(/<!--[\s\S]*?-->/g, '').replace('>中文</a>', '></a>'), /\p{Script=Han}/u);
  });
}

const script = read('assets/js/language.js');
function openPage(path, { saved, lang = 'zh-CN' } = {}) {
  const location = new URL(path, 'https://example.test');
  let redirectedTo;
  location.replace = (url) => { redirectedTo = url; };
  const targetLang = lang === 'en' ? 'zh-CN' : 'en';
  const file = location.pathname.split('/').pop() || 'index.html';
  const alternate = new URL((lang === 'en' ? '../' : 'en/') + file, location);
  const link = Object.assign(new EventTarget(), { hreflang: targetLang });
  const window = new EventTarget();
  const document = Object.assign(new EventTarget(), {
    documentElement: { lang },
    querySelector: (selector) => selector.startsWith('link') ? alternate : link,
  });
  const storage = new Map([['anydeck.web.language', saved]]);
  const localStorage = { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  runInNewContext(script, { URL, location, document, window, localStorage });
  document.dispatchEvent(new Event('DOMContentLoaded'));
  return { link, window, location, storage, redirectedTo };
}

test('从站点根目录进入时恢复英文，明确的中文网址仍可直接访问', () => {
  assert.equal(openPage('/AnyDeckWeb/').redirectedTo, undefined);
  assert.equal(openPage('/AnyDeckWeb/?ref=web#features', { saved: 'en' }).redirectedTo,
    'https://example.test/AnyDeckWeb/en/index.html?ref=web#features');
  assert.equal(openPage('/AnyDeckWeb/index.html', { saved: 'en' }).redirectedTo, undefined);
});

test('切换语言保留当前章节和查询参数，并保存手动选择', () => {
  const { link, location, window, storage } = openPage('/AnyDeckWeb/en/help.html?ref=web#airplay', { lang: 'en' });
  location.hash = '#console';
  window.dispatchEvent(new Event('hashchange'));
  assert.equal(link.href, 'https://example.test/AnyDeckWeb/help.html?ref=web#console');
  link.dispatchEvent(new Event('click'));
  assert.equal(storage.get('anydeck.web.language'), 'zh-CN');
});
