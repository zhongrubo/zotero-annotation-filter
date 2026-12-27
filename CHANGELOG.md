# 更新日志 Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/) 规范，并使用 [语义化版本](https://semver.org/lang/zh-CN/) 进行版本号管理。

## [0.3] - 支持 Zotero 11

### 兼容性 Compatibility

- 将 `strict_max_version` 从 `10.9.9` 更新为 `11.*`，支持 Zotero 11.0。
- 已在 Zotero 11.0（macOS，Firefox 153 内核）实测：六种批注类型的单选 / 多选筛选、重置、筛选状态下新增批注、侧栏关闭后重新打开均正常。
- 继续兼容 Zotero 7.0 及以上；无功能变更，仅版本兼容性更新。

### 变更 Changed

- `manifest.json` 的版本号更新为 `0.3`；`update.json` 新增 `0.3` 更新条目并指向 `v0.3` 的 Release 附件。

## [0.2] - 类型按钮改用图标显示

### 变更 Changed

- 六个类型按钮由文字改为**图标**显示（沿用 Zotero 阅读器原生工具栏图标：高亮 / 下划线 / 笔记 / 文本 / 选区 / 手写），从根本上解决英文模式下文字过长被截断的问题。
- 修复「选区」按钮空白问题：图标表的键名与批注类型键名不一致（`area` → `image`）导致取不到图标；现已对齐，并将该图标改为更清晰的**虚线选框**。
- 图标使用 `currentColor`，自动适配浅色 / 深色主题与选中态。
- 鼠标悬停按钮时仍会显示对应类型的中英文提示（`title`）。
- 新增插件图标（`icons/icon.svg`）：蓝色系渐变背景 + 白色筛选漏斗，用于 Zotero 插件管理器与插件市场展示。

## [0.1] - 初始版本

### 新增 Added

- 在 Zotero 阅读器左侧侧栏「注释」列表底部添加筛选工具栏，标题为「按类型筛选批注」。
- 按批注类型筛选（多选）：高亮、下划线、笔记、文本（新增文字）、选区（图片）、手写标记。
- 多选组合：可同时选中多个类型，只显示匹配所选类型的批注。
- 未匹配批注仅隐藏（不删除），支持一键「重置」恢复。
- UI 复用 Zotero 阅读器侧栏原生 CSS 变量，自动适配浅色 / 深色主题。
- 类型按钮带等大线框，排列为 2×3 网格。

### 变更 Changed

- 移除颜色筛选功能（Zotero 阅读器已原生支持按颜色筛选，避免功能重复）。

### 兼容性 Compatibility

- Zotero 7.0 及以上（`strict_min_version: 7.0`，`strict_max_version: 10.9.9`），已在 Zotero 9.0.x 实测通过。
- 支持 Windows / macOS / Linux。

[0.3]: https://github.com/zhongrubo/zotero-annotation-filter/releases/tag/v0.3
[0.2]: https://github.com/zhongrubo/zotero-annotation-filter/releases/tag/v0.2
[0.1]: https://github.com/zhongrubo/zotero-annotation-filter/releases/tag/v0.1
