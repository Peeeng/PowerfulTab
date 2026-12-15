import type { DedupeScope, LastAccessedMap, TabInfo } from './types';

/** 仅完整 URL 字符串完全一致才去重，包含 path、参数顺序和 hash。 */
export function dedupe(tabs: TabInfo[], lastAccessed: LastAccessedMap, scope: DedupeScope = 'perWindow'): number[] {
  const buckets = new Map<string, TabInfo[]>();
  for (const tab of tabs) {
    const key = scope === 'allWindows' ? tab.url : JSON.stringify([tab.windowId, tab.url]);
    const bucket = buckets.get(key) ?? [];
    bucket.push(tab);
    buckets.set(key, bucket);
  }
  const toClose: number[] = [];
  for (const bucket of buckets.values()) {
    bucket.sort((a, b) => (lastAccessed[b.id] ?? 0) - (lastAccessed[a.id] ?? 0));
    toClose.push(...bucket.slice(1).map((tab) => tab.id));
  }
  return toClose;
}
