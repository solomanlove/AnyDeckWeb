# macOS 与 Windows 下载入口和安装说明

## 需求与范围

当前 v1.0.5 下载页分别提供 Apple Silicon（arm64）与 Intel（x86_64）的固定版本 DMG 按钮和 ZIP 链接，并提供共用 SHA-256 与 Release 入口。要求 macOS 12 或更新，用户按“关于本机”的芯片或处理器选择对应版本。Windows x64 提供未签名的安装程序和便携版，Linux 仍需从源码构建。

下载入口更新限于下载页；后续 scrcpy 依赖纠错同步覆盖首页、帮助页与下载页。不改截图或图片资源。

## 安装路径

新增 `download.html#macos-installation`：打开 DMG 并拖入 Applications，或解压 ZIP 后将 App 放入“应用程序”；尝试打开后，如遇未验证开发者提示，确认来源后通过“系统设置 → 隐私与安全性 → 仍要打开”允许首次启动。说明本版本使用 ad-hoc 签名、未经 Apple 公证，以及系统虚拟摄像头无法激活的边界。

安装包已包含 Rust 引擎，无需用户安装 Flutter/Rust；设备连接仍需 ADB/HDC/go-ios 及手机授权。布局复用现有公共样式，不新增脚本或修改 CSS。

内嵌投屏无需安装外部 scrcpy。首页、快速开始与下载页统一移除其必装表述；仅“电脑本地录制”等仍调用外部 scrcpy 的录制模式保留按需安装说明。该修正仅调整文字，不更换截图。

## 验证与发布

`tests/download.test.mjs` 覆盖固定版本链接、架构与系统要求、未发布平台禁用状态、过期文案移除、安装说明锚点与关键操作步骤。测试接入 `npm test`，现有 deployment tests 继续检查打包资源和截图文件完整性。

```bash
npm test
npm run build
git push origin main
```

推送后由既有 GitHub Pages Workflow 发布；检查公网下载页文案与链接，并在桌面和手机宽度预览安装步骤。

2026-11-09 本地验证：5 个页面内容检查、5 项 Node tests 与静态打包均通过，本地 HTTP 预览可返回页面。内置浏览器初始化连续超时，桌面与手机宽度的视觉验收尚未完成；本次复用公共样式，没有修改 CSS 或图片。

## v1.0.1 双架构更新

复用现有 macOS 卡片与公共按钮样式，增加 Intel DMG 与 ZIP，不改 CSS 或截图。下载链接切换到 v1.0.1；需等待两种架构原生 CI、签名与启动检查及正式 Release 成功后才上线。

本地 `npm test`（5 页内容检查、6 项 Node tests）与 `npm run build` 通过；现有 Chrome 标签页的桌面及 390px 手机宽度预览中，两个 DMG 按钮正常显示，临时 viewport 已恢复。

2026-11-09 v1.0.1 正式 Release 已确认公开（非 Draft / Pre-release），包含两架构 DMG/ZIP、安装说明与 SHA256SUMS 共 6 项附件，公开附件 digest 与校验清单一致。[发布恢复 CI](https://github.com/solomanlove/AnyDeck/actions/runs/42639483206) 从与 Tag 完全相同 commit 的[成功双架构构建](https://github.com/solomanlove/AnyDeck/actions/runs/42630601956)取得产物，重新通过校验和、35 个 Mach-O/架构/签名校验及 Intel 启动检查后发布。官网仅推送本次下载入口改动，保留另一项尚未推送的局域网共享本地提交。

## v1.0.2 下载更新

- 下载页的版本文案、Apple Silicon（arm64）与 Intel（x86_64）的 DMG 按钮、备用 ZIP、校验清单和 Release 链接统一固定到 v1.0.2。 [AnyDeck v1.0.2 Release](https://github.com/solomanlove/AnyDeck/releases/tag/v1.0.2)
- 应用发布后的公开下载验证已完整取回两种架构的 DMG 和 ZIP，文件与发布校验清单一致。 [安装包公开下载验证](https://github.com/solomanlove/AnyDeck/actions/runs/45829260160)
- 官网回归检查两个架构的 DMG 按钮文案和目标文件一一对应。GitHub Pages 部署后，从公网下载页提取两个按钮的目标并验证可匿名读取安装包字节。

## v1.0.3 下载更新

中英文下载页的 Apple Silicon、Intel 安装包、备用 ZIP、SHA-256 清单与发布说明均指向 [AnyDeck v1.0.3](https://github.com/solomanlove/AnyDeck/releases/tag/v1.0.3)。

## v1.0.4 下载更新

中英文下载页的 Apple Silicon、Intel 安装包、备用 ZIP、SHA-256 清单与发布说明均指向 [AnyDeck v1.0.4](https://github.com/solomanlove/AnyDeck/releases/tag/v1.0.4)。

## v1.0.5 下载更新

中英文下载页在原有 macOS 双架构入口旁提供 [Windows x64 安装版和便携版](https://github.com/solomanlove/AnyDeck/releases/tag/v1.0.5)。每次发布同步更新版本文案、六个安装包、两份安装说明、SHA-256 清单及 Release 链接。便携版须完整解压后运行 `any_deck.exe`。
