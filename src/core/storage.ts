import type { AutoCleanupSettings, Settings, Whitelist, LastAccessedMap } from './types';
import { migrateStorage } from './storage-migration';
import { normalizeLanguage } from './i18n';
import { resolveLastAccessed } from './last-accessed';
import { AUTO_CLEANUP_KEY, normalizeAutoCleanupSettings } from './auto-cleanup';
import { DEFAULT_CUSTOM_THEME_COLOR, normalizeTheme, normalizeThemeColor } from './theme';

const SETTINGS_KEY = 'powerfultab.settings';
const WHITELIST_KEY = 'powerfultab.whitelist';
const LAST_ACCESSED_KEY = 'powerfultab.lastAccessed';
const SEARCH_HISTORY_KEY = 'powerfultab.searchHistory';

export async function getAutoCleanupSettings(): Promise<AutoCleanupSettings> {
  await migrateStorage();
  const stored = await chrome.storage.local.get(AUTO_CLEANUP_KEY);
  return normalizeAutoCleanupSettings(stored[AUTO_CLEANUP_KEY]);
}

export async function setAutoCleanupSettings(settings: AutoCleanupSettings): Promise<AutoCleanupSettings> {
  await migrateStorage();
  const next = normalizeAutoCleanupSettings(settings);
  await chrome.storage.local.set({ [AUTO_CLEANUP_KEY]: next });
  return next;
}

export async function getSearchHistory(count = 1): Promise<string[]> {
  await migrateStorage();
  const stored = (await chrome.storage.local.get(SEARCH_HISTORY_KEY))[SEARCH_HISTORY_KEY];
  return Array.isArray(stored) ? stored.filter((item): item is string => typeof item === 'string' && !!item.trim()).slice(0, count) : [];
}

export async function setSearchHistory(history: string[], count = 1): Promise<void> {
  await migrateStorage();
  await chrome.storage.local.set({ [SEARCH_HISTORY_KEY]: history.slice(0, count) });
}

const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  groupMode: 'domain',
  sortScope: 'perWindow',
  theme: 'light',
  customThemeColor: DEFAULT_CUSTOM_THEME_COLOR,
  pathDomainWhitelist: [],
  domainPathWhitelist: [],
  maxGroupCount: 15,
  minGroupTabs: 3,
  groupTabSort: 'accessed',
  recentTabCount: 8,
  searchHistoryCount: 1,
  searchClearTimeoutSeconds: 60,
};

export async function getCreatedAtMap(): Promise<LastAccessedMap> {
  await migrateStorage();
  const stored = await chrome.storage.local.get('powerfultab.createdAt');
  return (stored['powerfultab.createdAt'] as LastAccessedMap | undefined) ?? {};
}

let creationWrite = Promise.resolve();
export function recordTabCreation(tabId: number): Promise<void> {
  creationWrite = creationWrite.catch(() => undefined).then(async () => {
    const map = await getCreatedAtMap();
    if (map[tabId] == null) {
      map[tabId] = Date.now();
      await chrome.storage.local.set({ 'powerfultab.createdAt': map });
    }
  });
  return creationWrite;
}

export function normalizeMaxGroupCount(value: number): number {
  if (!Number.isFinite(value)) return 15;
  return Math.max(1, Math.floor(value));
}

export function normalizeMinGroupTabs(value: number): number {
  if (!Number.isFinite(value)) return 3;
  return Math.max(1, Math.floor(value));
}

export function normalizeSearchClearTimeout(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 60;
}

export function normalizeRecentTabCount(value: number): number {
  return Number.isFinite(value) ? Math.max(1, Math.floor(value)) : 8;
}

/** 接受 hostname、URL，以及逗号/空格/换行分隔的输入，返回规范化后的 hostname。 */
export function parseDomainWhitelist(input: string): string[] {
  const hosts = new Set<string>();
  for (const raw of input.split(/[\s,，;；]+/)) {
    const value = raw.trim().toLowerCase();
    if (!value) continue;
    try {
      const candidate = value.includes('://') ? value : `https://${value}`;
      const hostname = new URL(candidate).hostname.toLowerCase();
      if (hostname) hosts.add(hostname);
    } catch {
      // 忽略无效项，让用户可以边输入边保存有效域名。
    }
  }
  return [...hosts].sort();
}

const DEFAULT_WHITELIST: Whitelist = { urls: [] };

export async function getSettings(): Promise<Settings> {
  await migrateStorage();
  const res = await chrome.storage.local.get(SETTINGS_KEY);
  const stored = res[SETTINGS_KEY] as (Partial<Settings> & { dedupeMode?: string }) | undefined;
  const settings = { ...DEFAULT_SETTINGS, ...(stored ?? {}) };
  settings.language = normalizeLanguage(settings.language);
  settings.theme = normalizeTheme(settings.theme);
  settings.customThemeColor = normalizeThemeColor(settings.customThemeColor);
  settings.groupMode = stored?.groupMode ?? (stored?.dedupeMode === 'path' ? 'path' : 'domain');
  settings.maxGroupCount = normalizeMaxGroupCount(settings.maxGroupCount);
  settings.minGroupTabs = normalizeMinGroupTabs(settings.minGroupTabs);
  settings.recentTabCount = normalizeRecentTabCount(settings.recentTabCount);
  settings.searchHistoryCount = Number.isFinite(settings.searchHistoryCount) ? Math.max(0, Math.floor(settings.searchHistoryCount)) : 1;
  settings.searchClearTimeoutSeconds = normalizeSearchClearTimeout(settings.searchClearTimeoutSeconds);
  return settings;
}

export async function setSettings(patch: Partial<Settings>): Promise<Settings> {
  const next = { ...(await getSettings()), ...patch };
  next.language = normalizeLanguage(next.language);
  next.theme = normalizeTheme(next.theme);
  next.customThemeColor = normalizeThemeColor(next.customThemeColor);
  next.minGroupTabs = normalizeMinGroupTabs(next.minGroupTabs);
  next.recentTabCount = normalizeRecentTabCount(next.recentTabCount);
  next.searchClearTimeoutSeconds = normalizeSearchClearTimeout(next.searchClearTimeoutSeconds);
  await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  return next;
}

export async function getWhitelist(): Promise<Whitelist> {
  await migrateStorage();
  const res = await chrome.storage.local.get(WHITELIST_KEY);
  const stored = res[WHITELIST_KEY] as Whitelist | undefined;
  return stored ?? DEFAULT_WHITELIST;
}

export async function setWhitelist(wl: Whitelist): Promise<void> {
  await migrateStorage();
  await chrome.storage.local.set({ [WHITELIST_KEY]: wl });
}

export async function getLastAccessedMap(): Promise<LastAccessedMap> {
  await migrateStorage();
  const res = await chrome.storage.local.get(LAST_ACCESSED_KEY);
  const stored = res[LAST_ACCESSED_KEY] as LastAccessedMap | undefined;
  return stored ?? {};
}

let lastAccessedWrite = Promise.resolve();

/** 所有访问记录的读改写共用队列，避免同时创建、切换、关闭标签时互相覆盖。 */
function mutateLastAccessed(change: (map: LastAccessedMap) => boolean): Promise<void> {
  const write = lastAccessedWrite.catch(() => undefined).then(async () => {
    const map = await getLastAccessedMap();
    if (change(map)) await chrome.storage.local.set({ [LAST_ACCESSED_KEY]: map });
  });
  lastAccessedWrite = write;
  return write;
}

export function mergeLastAccessedMap(records: LastAccessedMap): Promise<void> {
  return mutateLastAccessed((map) => {
    let changed = false;
    for (const [id, value] of Object.entries(records)) {
      const tabId = Number(id);
      const timestamp = resolveLastAccessed(map[tabId], value);
      if (timestamp > 0 && timestamp !== map[tabId]) {
        map[tabId] = timestamp;
        changed = true;
      }
    }
    return changed;
  });
}

export function updateLastAccessed(tabId: number, ts: number = Date.now()): Promise<void> {
  return mergeLastAccessedMap({ [tabId]: ts });
}

export function removeLastAccessed(tabId: number): Promise<void> {
  return mutateLastAccessed((map) => {
    if (!(tabId in map)) return false;
    delete map[tabId];
    return true;
  });
}
