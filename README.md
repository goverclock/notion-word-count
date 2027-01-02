# Notion 增强（notion-enhancements）

适用于 Brave、Chrome 和 Edge 的 Notion 网页扩展，安装后自动启用两项功能。

- **实时字数**　在页面右下角显示 `字数 1,234`，打字、粘贴、删除或切换页面后自动更新。
- **隐藏 Notion AI 悬浮按钮**　页面加载时隐藏右下角的 AI 入口。工作区的 AI 设置不受影响。

## 安装

1. 克隆本仓库，或[下载源码 ZIP](https://github.com/goverclock/notion-enhancements/archive/refs/heads/main.zip) 后解压。把包含 `manifest.json` 的文件夹留在固定位置。
2. 在 Brave 地址栏输入 `brave://extensions`。Chrome 使用 `chrome://extensions`，Edge 使用 `edge://extensions`。
3. 打开「开发者模式」，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的文件夹。
4. 刷新已经打开的 Notion 页面。

## 从旧版更新

已安装「Notion 实时字数」的用户可以保留原文件夹和路径。将新版文件覆盖到浏览器已加载的扩展文件夹，或在已加载的 Git 仓库中运行 `git pull`。在扩展管理页点击原扩展的「重新加载」，确认名称变为「Notion 增强」，再刷新 Notion 页面。

## 统计口径

- 按当前已渲染、已展开的正文统计。汉字逐字计，英文按词计，连续数字及小数按一组计，标点、空白和表情符号不计。例如 `你好，Notion 3.5！` 计 4。
- 折叠内容展开后计入。页面标题、侧栏、内嵌数据库视图和未加载的内容不计入。包含特殊内容的页面可能与 Notion 菜单里的统计有差异。
- 扩展在 Notion 官方域名上运行，整个计数过程都在浏览器内完成。
