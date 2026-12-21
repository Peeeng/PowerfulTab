import type { LastAccessedMap, TabInfo } from './types';

function validTimestamp(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 8_640_000_000_000_000
    ? value : 0;
}

/** 取扩展记录与浏览器记录中较新的有效时间；0 表示未知。 */
export function resolveLastAccessed(recorded?: number, browser?: number): number {
  return Math.max(validTimestamp(recorded), validTimestamp(browser));
}

/** 仅合并当前标签的真实访问时间，不用当前时间或标签索引补造记录。 */
export function getTabLastAccessedMap(
  tabs: readonly Pick<TabInfo, 'id' | 'lastAccessed'>[],
  recorded: LastAccessedMap,
): LastAccessedMap {
  const result: LastAccessedMap = {};
  for (const tab of tabs) {
    const timestamp = resolveLastAccessed(recorded[tab.id], tab.lastAccessed);
    if (timestamp > 0) result[tab.id] = timestamp;
  }
  return result;
}
