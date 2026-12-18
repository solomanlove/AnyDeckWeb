// 下载入口与安装指引回归：macOS 和 Windows 入口直达正式版，Linux 保持禁用。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../download.html', import.meta.url), 'utf8');
const release = 'https://github.com/solomanlove/AnyDeck/releases';
const tag = 'v1.0.5';

test('macOS v1.0.5 展示当前版本并将两个架构的按钮链接到对应安装包', () => {
  const card = html.match(/<article\b[^>]*id="macos-download"[^>]*>[\s\S]*?<\/article>/)?.[0] ?? '';
  assert.match(card, /Apple Silicon（M1 或更新）/);
  assert.match(card, /macOS 12/);
  assert.match(card, /与 Intel Mac/);
  assert.match(card, /关于本机/);
  assert.ok(html.includes(`<strong>macOS ${tag} 已发布</strong>`));
  assert.ok(card.includes(`>${tag} · arm64 / x86_64</div>`));
  for (const [arch, label] of [['arm64', 'Apple Silicon'], ['x86_64', 'Intel']]) {
    assert.ok(card.includes(`href="${release}/download/${tag}/AnyDeck-macOS-${arch}.dmg">下载 ${label} DMG</a>`));
  }
  assert.doesNotMatch(card, /不适用于 Intel/);
  assert.doesNotMatch(card, /aria-disabled|class="button disabled"/);
  for (const asset of ['AnyDeck-macOS-arm64.zip', 'AnyDeck-macOS-x86_64.zip', 'SHA256SUMS']) {
    assert.ok(html.includes(`href="${release}/download/${tag}/${asset}"`));
  }
  assert.ok(html.includes(`href="${release}/tag/${tag}"`));
  assert.doesNotMatch(html, /公开安装包尚未发布|当前公开仓库尚未发布|截至 2026-10-26/);
});

test('中英文 Windows x64 安装版和便携版对应正确文件，Linux 保持禁用', () => {
  for (const page of [html, readFileSync(new URL('../en/download.html', import.meta.url), 'utf8')]) {
    const cards = [...page.matchAll(/<article class="download-card"[^>]*>[\s\S]*?<\/article>/g)].map((item) => item[0]);
    assert.equal(cards.length, 3);
    const windows = cards.find((item) => item.includes('id="windows-download"'));
    assert.ok(windows.includes(tag + ' · x64'));
    assert.doesNotMatch(windows, /aria-disabled|class="button disabled"/);
    assert.match(windows, /未签名|unsigned/);
    assert.match(windows, /any_deck\.exe/);
    for (const [asset, label] of [['AnyDeck-Windows-x64-Setup.exe', 'EXE'], ['AnyDeck-Windows-x64.zip', 'ZIP']]) {
      const href = release + '/download/' + tag + '/' + asset;
      assert.ok(windows.split('href="' + href + '">')[1]?.split('</a>')[0].includes(label));
    }
    for (const name of ['INSTALL-macOS.md', 'INSTALL-Windows.md', 'SHA256SUMS']) {
      assert.ok(page.includes(release + '/download/' + tag + '/' + name));
    }
    const linux = cards.find((item) => item.includes('Linux'));
    assert.match(linux, /aria-disabled="true"/);
    assert.doesNotMatch(linux, /href=/);
  }
});

test('首次打开说明覆盖 DMG、ZIP、开发者提示和系统安全设置路径', () => {
  const instructions = html.match(/<section class="section" id="macos-installation">[\s\S]*?<\/section>/)?.[0] ?? '';
  for (const copy of ['DMG', 'ZIP', 'Applications', '应用程序', '无法验证开发者',
    '系统设置 → 隐私与安全性', '仍要打开', '确认安装包来自上方官方 Release', '虚拟摄像头']) {
    assert.ok(instructions.includes(copy), `缺少安装指引：${copy}`);
  }
  assert.match(instructions, /<ol>[\s\S]*<li>/);
  assert.match(html, /ad-hoc 签名，未经 Apple 公证/);
  assert.ok(html.includes('href="#macos-installation"'));
  assert.doesNotMatch(instructions, /spctl|xattr|关闭.*安全保护/);
});

test('设备准备不将外部 scrcpy 列为内嵌投屏的必装依赖', () => {
  for (const page of ['index.html', 'help.html', 'download.html']) {
    const content = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.match(content, /内嵌投屏无需另外安装 scrcpy/);
    assert.doesNotMatch(content, /brew install android-platform-tools scrcpy/);
  }
  assert.match(html, /电脑本地录制/);
});
