# 更新日志

这里记录 **PowerfulTab** 的重要变更，新增版本条目默认使用简体中文。

格式参考 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)，版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

新变更先记入 Unreleased，确定版本号后归入对应版本。“发布材料已准备”表示打包与文档准备完成，不代表已上传、提交审核或上架。历史日期和功能沿用已有项目记录。

## [Unreleased] - 尚未发布

### 发布素材

- 基于 0.1.21 当前代码新增六张 1280×800 核心功能效果图、六张浏览器风格图片和约 52 秒的中文演示视频，全部使用独立浏览器与公开示例数据。浏览器外框和侧边栏位置属于展示合成，插件操作画面来自正式构建。
- 新增独立 Remotion 工程，保留捕获脚本、可编辑分镜、原创合成背景音乐与素材导出脚本。
- 准备 YouTube 中文标题、简介与公开上传设置；视频尚未上传。

## [0.1.22] - 发布材料已准备，尚未上传商店

### 修复

- 窗口筛选手动选满所有窗口后归一为“全部”；此时再次点击某个窗口只展示点击的窗口，避免把该窗口从全选中排除。部分选中时继续支持多选和取消选择。

## [0.1.21] - 发布材料已准备，尚未上传商店

### 新增

- 清理旧标签弹窗增加“每 10 分钟自动清理”开关及独立保存按钮，默认关闭；保存后按所选保留时长与窗口范围在后台执行，关闭弹窗或侧边栏后仍生效。开启后首次执行约在 10 分钟后，可随时保存关闭。
- 自动清理复用访问时间与保护规则，并保留各窗口正在使用的标签；每轮关闭前重新核对开关、范围、访问时间和白名单。只选部分窗口的计划在浏览器重启后暂停，避免窗口编号变化导致误清理。新增 `alarms` 权限用于后台定时任务。

### 修复

- 标签列表、分组时间和最近访问列表合并扩展记录与浏览器提供的真实访问时间，修复本地记录缺失时仍显示 `—` 或不进入最近访问的问题；取较新的有效时间，两者均未知时仍显示 `—`。
- 访问记录的更新、删除和初始化合并改为顺序读写，避免同时创建、切换或关闭多个标签时相互覆盖；后台启动时用浏览器真实记录补缺，不再按标签索引生成假定访问时间。悬停或键盘焦点停留时仍由操作按钮替代时间显示。

## [0.1.20] - 发布材料已准备，尚未上传商店

### 新增

- 点击去重按钮先弹出去重范围选择框，采用与移动窗口弹窗一致的上下排列长方形卡片，各卡片显示名称和说明，并用边框与背景突出选中项。默认“同窗口去重”，也可选择“跨窗口去重”；确认后执行，取消、Esc 或点击外部关闭不会去重。管理页、侧边栏和备用弹窗使用相同行为。
- 选择去重范围后在按钮上显示“去重 N 个标签”，并采用警示色样式；统计中或数量为 0 时禁用，切换范围重新统计。

### 变更

- 去重和清理旧标签弹窗的数量仅显示在确认按钮上，移除重复的“将去重／将关闭”提示，保留加载、执行中和错误状态。
- 优化工具栏卡通小狗的奶油色造型、眼睛、垂耳、爪子和项圈，新增自然眨眼、呼吸、摇尾巴与耳朵轻摆；悬停时更活泼，支持减少动态效果设置。
- 手动选中所有窗口时，“全部”按钮同步显示选中状态；取消任一窗口后恢复未选中状态。
- 同窗口去重在各窗口内分别保留一份相同完整网址的标签，跨窗口去重在全部窗口中统一保留一份；继续保留最近访问的一项，并跳过固定标签和白名单链接。
- 去重关闭失败时显示错误并保留选择框，避免将失败操作报告为成功。
- 确认去重前重新核对当前重复项与保护规则，仅关闭预览中的标签，避免关闭预览后新增的重复标签。

## [0.1.19] - 发布材料已准备，尚未上传商店

### 变更

- “关闭旧标签页”每次打开时的默认保留范围从 3 天调整为 5 天。

## [0.1.18] - 发布材料已准备，尚未上传商店

### 新增

- 新增“自定义”主题，支持颜色选择器和十六进制背景色输入。选色时无需保存即可在当前视图实时预览，文字与控件配色随背景调整；保存后各视图共用，取消、Esc 或点击外部关闭时恢复已保存主题。

### 变更

- 工具栏主题按钮按明亮、深色、自定义循环切换；自定义模式使用简洁按钮和统一背景。已有明亮／深色主题设置继续保留。
- 清理项目文档、源码注释和发布材料中的外部代码托管平台字样与链接，反馈统一使用联系邮箱，隐私政策改为通用 HTTPS 部署指引。
- 清理依赖锁文件中的可选赞助字段，保留必要依赖包名、版本和下载地址；将生成的应用缓存移出版本管理，本地缓存保留。

## [0.1.17] - 发布材料已准备，尚未上传商店

### 变更

- 搜索框下方的窗口筛选和标签页／分组数量固定显示，滚动管理页或侧边栏列表时保持可见。
- 发布说明、商店描述和软件包摘要默认使用简体中文，软件包摘要与商店简短描述保持一致。

## [0.1.16] - Release materials prepared

### Added

- A green dot at the upper-left of the window filter button marks the window hosting the extension view. The marker and current-window tooltip follow the hosting window rather than browser focus, in both dashboard and side-panel views.

## [0.1.15] - Release materials prepared

### Changed

- Removed the optional manifest homepage URL, so Chrome no longer uses the source repository as the extension website. Chrome may fall back to the store listing for store-installed versions.

## [0.1.14] - Release materials prepared

### Added

- Configurable Recent tab count in settings, defaulting to eight. Saved values apply across dashboard and side-panel views.
- Close old tabs from the toolbar with a discrete retention slider (1h, 2h, 6h, 12h, 1d, 2d, 3d, 5d, 7d, 15d), defaulting to 3d, and a count preview before confirming. Cleanup uses the selected windows independently of search, keeps pinned/protected/extension/unknown-visit tabs, and rechecks visits before closing only previewed candidates. Existing Undo is available within Chrome's session-history limits.
- Multi-select window filters to the left of the tab/group summary below search, using compact window icons with the same stable window colors as active tabs. Window IDs and tab counts appear on hover instead of in the buttons. Defaults to all windows; All resets the selection. Group lists, recent tabs, and counts follow both window selection and search, while preserving existing group membership. Filters remain available for empty search results; closed windows are removed from the selection, falling back to all when none remain.

### Fixed

- Capped Undo session queries at Chrome's supported maximum and included closed-window sessions for bulk closing.
- Window colors now allocate unused entries from the ten-color palette before repeating, instead of taking the window ID modulo ten. Existing live windows keep their colors during the view session, and closed windows release their colors for reuse. Window filters and active-tab highlights share the allocation.

## [0.1.13] - Release materials prepared

### Changed

- Debounced title, favicon, loading-status, and other presentation-driven tab refreshes by 500ms. URL, pinning, and native group changes still refresh immediately.
- After tab deletion, removed rows and counts update immediately while remaining tabs keep their displayed group membership and group order until 3s after the last deletion. Ordinary refreshes, activation, and search do not reset this delay; structural additions, navigation, moves, grouping-rule changes, and explicit Organize still apply immediately.
- Move now skips the window picker when only one eligible destination exists (including the usual two-window case); multiple destinations retain the picker. Destination mode is rechecked and its active tab remains selected.
- After moving a tab to another window, the destination window now activates and focuses the moved tab so it is shown immediately.
- Moved toolbar status text to a separate full-width row below the puppy and controls, preventing grouping results from pushing action buttons down. Long messages wrap instead of truncating.
- Removed the puppy's downward offset in both dashboard and sidebar toolbars so it aligns vertically with the controls and status text.
- Kept the Organize button label unchanged while busy in both languages, preventing label-driven width changes; disabled state and separate status text remain.
- Restored the four screenshots to plain proportional conversions from originals; removed added card framing, shadows, rounded corners, and decorative background. Dimensions remain 1280×800, 24-bit RGB PNG without alpha.

## [0.1.12] - Release materials prepared

### Changed

- Styled the four screenshots as floating window cards with rounded corners, stronger two-layer shadows, and a pale background. Output remains 1280×800 RGB PNG; originals are preserved and screenshot content is proportionally inset without distortion.
- Removed default-value wording from English / Chinese settings hints; current values remain visible in controls. Language and Theme no longer show hint markers or descriptions. Stored values and behavior are unchanged.
- Replaced the two previous screenshots with four supplied English UI captures, retaining originals and converting to 1280×800 24-bit RGB PNG. Removed redundant old size-suffixed files and stopped regenerating aliases. Captures still require privacy review before public upload.

## [0.1.11] - Release materials prepared

### Added

- Language selection: English by default, with Simplified Chinese available. Missing or invalid saved language values fall back to English; existing preferences remain intact.
- Typed, bundled English / Chinese messages for settings, hints, toolbar, search, tab actions, window picker, status / error messages, Undo, relative times, and fallback popup. No remote translation or new permissions.

### Changed

- Replaced the toolbar cat with a floppy-eared puppy: bright eyes, rosy cheeks, tiny tongue, and paws over the edge. Retains the existing footprint, light/dark colors, and reduced-motion-safe hover effect.
- Deduplicate is icon-only in the toolbar and fallback popup in both languages; localized hover hints and accessible labels are retained.
- English manifest description / action title, entry-page language / titles, README, release materials, permission explanations, privacy policy, and generated branding captions.
- Language selection previews settings labels; Save applies across views, while Cancel discards. Tab titles, URLs, group names, search queries / history, collapse state, and ordering / search-clear timers are preserved.
- Narrow toolbars wrap status text to fit English controls; the decorative puppy remains visible. Deduplicate removes its text only, preserving its icon and hover hint.
- Added local language-storage, translation-coverage, UI-switching, and timer regression checks.

## [0.1.10] - Release materials prepared

### Added

- Domain whitelist in Domain mode: listed hostnames use first-level path grouping. Path whitelist is shown only in Path mode and uses domain grouping for listed hosts. Independent lists use shared UI / native grouping rules and do not affect deduplication.
- Search clear delay, default 60 seconds; 0 disables it. Input or history selection restarts the timer; expiry clears the query but keeps history.
- IME composition pauses clearing until completion. Ordinary list refreshes do not restart the timer or steal search focus.

### Changed

- Settings hints moved to 12px non-focusable question marks at label upper-right corners.
- Renamed the Chinese search-retention setting without changing saved values.
- Path whitelist became an inline two-line input; both whitelist fields expanded to 220px with narrow-view shrinking.
- Removed the space in the Chinese Path-whitelist label.

## [0.1.9] - Release materials prepared

### Added

- Move a tab to another window, choosing by window ID, tab count, and active-page title.

### Changed

- Compacted move / duplicate / close actions to 58px to leave more title space.
- Recent visit updates debounced 500ms; search and active highlights remain immediate.
- Default minimum 3 tabs and maximum 15 groups (including other), preserving saved settings.
- Removed older branding and migrated local settings / search history.
- Removed extension shortcut functionality; opening the interface still attempts search focus.
- Local processing; no additional permissions.

## [0.1.8] - Release materials prepared

### Added

- Chinese-title pinyin-initial search, such as `bd` for Baidu and `wx` for WeChat.
- Space-separated keywords that must all match, regardless of order.
- Each keyword can match title, URL, or initials independently; repeated and outer whitespace is ignored.
- Local search with a bundled dictionary and no additional permissions.

## [0.1.4] - 2026-10-30

- Group-member ordering follows the configured Created (ascending) or Last visited (descending) mode with a 3-second debounce when order changes; visits do not reorder Created mode.
- Removed the side-panel toggle command, retaining the then-existing Ctrl+Shift+F focus command; removed the 10-second Recent and 30-second group-order delays.
- Replaced per-tab side-panel configuration with a global panel to avoid same-window remounts, sorting, and search-focus grabs.
- Compatibility logic no longer creates tabId-specific panels; reload / update clears old options.

## [0.1.3] - 2026-10-30

- Same-window activation no longer refocuses the window; active / visit changes update locally rather than repeatedly querying everything.
- Added the then-existing Ctrl+Shift+F search-focus command, independent of the side-panel toggle; macOS used Control.
- Recent membership / visit ordering updated after 10 seconds of inactivity.
- Unified npm / local project naming under PowerfulTab while retaining the then-existing storage keys.
- Fixed list jumping by keeping existing row order during a session and updating only timestamps / highlights; Organize or sort-setting changes reordered.

## [0.1.2] - 2026-10-29

- Updated product name and project links to PowerfulTab; contact Peeeng520@gmail.com.
- Organize became grouping-only, with domain / first-level path, hostname exceptions, minimum tabs, and maximum groups.
- Separate exact full-URL deduplication retained the most recently visited tab.
- Added title / URL search, configurable history, the then-existing side-panel shortcut, duplication, and new-tab group inheritance.
- Shortcuts were managed in Chrome's extension-shortcut settings without extension-defined defaults.
- Added window colors, active highlighting, group-member time sorting, and a 30-second reorder delay.
- Updated privacy policy, store text, permission explanations, and branding; prepared a package without submitting to review.

## [0.1.1] - 2026-06-12

Bugfix release focused on native-group correctness and visuals, as recorded in existing release notes.

### Fixed

- Ungrouped target tabs before rebuilding groups to prevent duplicate same-name chips.
- Adjusted the then-existing deduplicate → sort → group sequence to prevent tabs from entering another domain's group.
- Corrected manifest homepage_url to the Peeeng/PowerfulTab repository.

### Changed

- Group colors limited to blue, cyan, pink, and purple; gray reserved for special cases.
- Shortened group titles from hostnames to business labels:
  - `aidp.bytedance.net` → aidp.
  - `neeko-aidp.bytedance.net` → neeko.
  - `meego.larkoffice.com` → meego.
  - `bytedance.larkoffice.com` → lark via tenant fallback / alias.
  - `www.notion.so` → notion.
- The then-existing behavior left isolated single-domain tabs ungrouped rather than creating an Other chip.

### Tech

- Added clusterByDomain: clusters ordered by their most recent visit, members by lastAccessed descending.

## [0.1.0] - 2026-06-10

The existing historical record described this as the first public release submitted to Chrome Web Store.

### Added

- One-click domain grouping into native Chrome groups.
- Three historical deduplication modes: Strict (exact URL), Loose (ignore hash / tracking parameters), and Domain (keep one recently visited tab per domain).
- Recent-visit ordering using chrome.tabs.onActivated timestamps.
- Undo using chrome.sessions.
- Pinned-tab / whitelist protection.
- Side-panel view using chrome.sidePanel.
- Light / dark themes with system or manual selection.
- Hover-only single-tab close actions, separate from timestamps.
- Historical blue folder / sparkle icon assets.
- Hand-drawn cat and GSAP 3D toolbar parallax.
- Local-processing privacy policy, as recorded in the original release notes.

### Tech

- Manifest V3 + service worker.
- TypeScript 5 + React 18.
- Vite 7 + @crxjs/vite-plugin, as recorded in the historical notes.
- GSAP toolbar interactions.

### Known limitations recorded at the time

- Chromium-family browsers only (Chrome / Edge / Brave / Arc).
- No iframe-content support.
- The old Domain deduplication mode required caution with multiple-account tabs.
