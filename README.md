# Notion 实时字数（notion-word-count）

在 Notion 网页右下角显示 `字数 1,234`。打字、粘贴、删除或切换页面后会自动更新。

## 安装

1. 克隆本仓库，或下载源码 ZIP 后解压。把包含 `manifest.json` 的文件夹留在固定位置。
2. 在 Brave 地址栏输入 `brave://extensions`。Chrome 使用 `chrome://extensions`，Edge 使用 `edge://extensions`。
3. 打开「开发者模式」，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的文件夹。
4. 刷新已经打开的 Notion 页面。

如果 Brave 已加载这个 Git 项目所在的文件夹，更新代码后，在 `brave://extensions` 点击对应扩展的刷新图标，再刷新 Notion 页面。如果 Brave 加载的是另一份副本，先把新版文件复制到 Brave 已加载的文件夹。

## 统计口径

- 按当前已渲染、已展开的正文统计。汉字逐字计，英文按词计，连续数字及小数按一组计，标点、空白和表情符号不计。例如 `你好，Notion 3.5！` 计 4。
- 折叠内容展开后计入。页面标题、侧栏、内嵌数据库视图和未加载的内容不计入。包含特殊内容的页面可能与 Notion 菜单里的统计有差异。
- 扩展在 Notion 官方域名上运行，整个计数过程都在浏览器内完成。
