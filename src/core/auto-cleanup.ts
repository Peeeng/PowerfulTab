import type { AutoCleanupSettings } from './types';
import { DEFAULT_RETENTION_INDEX, RETENTION_PERIODS } from './cleanup';

export const AUTO_CLEANUP_KEY = 'powerfultab.autoCleanup';
export const AUTO_CLEANUP_ALARM = 'powerfultab.autoCleanup';
export const AUTO_CLEANUP_INTERVAL_MINUTES = 10;

export function normalizeAutoCleanupSettings(value: unknown): AutoCleanupSettings {
  const stored = value && typeof value === 'object' ? value as Partial<AutoCleanupSettings> : {};
  const retentionHours = RETENTION_PERIODS.some((period) => period.hours === stored.retentionHours)
    ? stored.retentionHours! : RETENTION_PERIODS[DEFAULT_RETENTION_INDEX]!.hours;
  const windowIds = stored.windowIds == null ? null : Array.isArray(stored.windowIds)
    ? [...new Set(stored.windowIds.filter((id) => Number.isInteger(id) && id >= 0))].sort((a, b) => a - b) : [];
  return { enabled: stored.enabled === true, retentionHours, windowIds };
}
