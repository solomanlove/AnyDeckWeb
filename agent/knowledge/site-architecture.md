# 官网技术架构页

帮助中心目录末尾与可搜索卡片、首页页脚的社区栏均提供「技术架构」入口。中文访问 `architecture.html`，英文访问 `en/architecture.html`。两页沿用官网的导航、语言和主题入口。

两种语言的交互图位于各自页面下的 `architecture/diagram.html`，可以嵌入阅读或在新标签页打开。图表使用独立 HTML，缩放、节点源码和导出由图表提供，官网构建直接复制文件。

当前图对应 AnyDeck v1.0.3（`a1d30dd6920ea13ee85329b83bf4e04f1eadd333`）。更新图时以页面标注的发布版本为准，同步两种语言的关系、版本标注与 GitHub 源码行链接。

`npm test` 覆盖帮助入口、首页页脚、语言切换、图表源码链接与发布路径。`npm run build` 生成 Pages 发布目录。
