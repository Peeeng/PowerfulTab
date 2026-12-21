// 核心类型定义

export interface TabInfo {
  id: number;
  windowId: number;
  url: string;
  title: string;
  favIconUrl?: string;
  pinned: boolean;
  active: boolean;
  groupId: number;
  index: number;
  /** Chrome 提供的真实最近访问时间，可用于清理前重新核对。 */
  lastAccessed?: number;
}

export interface DomainGroup {
  /** 稳定的分组键；按一级路径分组时包含 hostname 与首段 path。 */
  key: string;
  hostname: string;
  /** Chrome 标签组及 Dashboard 展示的名称。 */
  label: string;
  tabs: TabInfo[];
}

export type SortMode = 'lastAccessed' | 'domain';
export type SortScope = 'perWindow' | 'merged';
export type GroupMode = 'domain' | 'path';
export type DedupeScope = 'perWindow' | 'allWindows';
export type Theme = 'light' | 'dark' | 'custom';
export type Language = 'en' | 'zh-CN';

export interface Settings {
  language: Language;
  groupMode: GroupMode;
  sortScope: SortScope;
  theme: Theme;
  /** 自定义主题背景色，使用六位十六进制颜色。 */
  customThemeColor: string;
  /** Path 模式下仅按域名分组的 hostname，不改变去重规则。 */
  pathDomainWhitelist: string[];
  /** 域名模式下改按一级 Path 分组的 hostname，不改变去重规则。 */
  domainPathWhitelist: string[];
  /** 最大最终分组数（包含 other）。 */
  maxGroupCount: number;
  /** 预分组达到此标签数量才独立成组，否则归入 other。 */
  minGroupTabs: number;
  groupTabSort: 'created' | 'accessed';
  recentTabCount: number;
  searchHistoryCount: number;
  /** 最后一次输入后自动清空搜索的秒数；0 表示关闭。 */
  searchClearTimeoutSeconds: number;
}

export type ThemePreview = Pick<Settings, 'theme' | 'customThemeColor'>;

export interface AutoCleanupSettings {
  enabled: boolean;
  retentionHours: number;
  /** null 表示全部窗口，空数组表示没有选中的窗口，不能扩大为全部窗口。 */
  windowIds: number[] | null;
}

export interface Whitelist {
  /** 用户手动锁定不参与整理的 url 列表 */
  urls: string[];
}

export interface OrganizeSummary {
  closed: number;
  grouped: number;
  groupsCreated: number;
}

export type LastAccessedMap = Record<number, number>;

export type RuntimeMessage =
  | { type: 'getLastAccessed' }
  | { type: 'organizeAll' }
  | { type: 'dedupeOnly'; payload?: { scope: DedupeScope; previewIds?: number[] } }
  | { type: 'sortOnly'; payload: { sortScope: SortScope } }
  | { type: 'groupOnly' };

export interface RuntimeResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}
