import { AUTO_CLEANUP_ALARM, AUTO_CLEANUP_INTERVAL_MINUTES, AUTO_CLEANUP_KEY } from '../core/auto-cleanup';
import { selectStaleTabIds } from '../core/cleanup';
import { getAutoCleanupSettings, getLastAccessedMap, getWhitelist, setAutoCleanupSettings } from '../core/storage';
import { queryAllTabs } from '../core/tabs';

export function registerAutoCleanup(): void {
  let synchronizing = Promise.resolve();
  let startup = Promise.resolve();
  let running = false;

  const synchronize = (): Promise<void> => {
    const next = synchronizing.catch(() => undefined).then(async () => {
      const settings = await getAutoCleanupSettings();
      if (!settings.enabled) {
        await chrome.alarms.clear(AUTO_CLEANUP_ALARM);
        return;
      }
      const alarm = await chrome.alarms.get(AUTO_CLEANUP_ALARM);
      // 后台被唤醒时保留已有计划，避免每次启动都把下一次清理推迟。
      if (!alarm || alarm.periodInMinutes !== AUTO_CLEANUP_INTERVAL_MINUTES) {
        await chrome.alarms.create(AUTO_CLEANUP_ALARM, {
          delayInMinutes: AUTO_CLEANUP_INTERVAL_MINUTES,
          periodInMinutes: AUTO_CLEANUP_INTERVAL_MINUTES,
        });
      }
    });
    synchronizing = next;
    return next;
  };

  const clean = async (): Promise<void> => {
    if (running) return;
    running = true;
    try {
      await startup;
      const settings = await getAutoCleanupSettings();
      if (!settings.enabled) return;
      const scope = settings.windowIds === null ? null : new Set(settings.windowIds);
      const cutoff = Date.now() - settings.retentionHours * 3_600_000;
      const [tabs, visits, whitelist] = await Promise.all([queryAllTabs(), getLastAccessedMap(), getWhitelist()]);
      const candidates = new Set(selectStaleTabIds(tabs.filter((tab) => !tab.active), visits, cutoff, scope, new Set(whitelist.urls)));
      if (candidates.size === 0) return;
      // 关闭前复查开关、范围、访问时间及保护规则，只处理本轮已选出的候选。
      const [latest, liveTabs, liveVisits, liveWhitelist] = await Promise.all([
        getAutoCleanupSettings(), queryAllTabs(), getLastAccessedMap(), getWhitelist(),
      ]);
      if (JSON.stringify(latest) !== JSON.stringify(settings)) return;
      const ids = selectStaleTabIds(liveTabs.filter((tab) => !tab.active), liveVisits, cutoff, scope, new Set(liveWhitelist.urls))
        .filter((id) => candidates.has(id));
      if (ids.length > 0) await chrome.tabs.remove(ids);
    } finally {
      running = false;
    }
  };

  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === AUTO_CLEANUP_ALARM) void clean().catch(console.warn);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[AUTO_CLEANUP_KEY]) void synchronize().catch(console.warn);
  });
  chrome.runtime.onStartup.addListener(() => {
    // 窗口编号不能跨浏览器会话识别同一窗口，指定窗口的计划在重启后暂停。
    startup = getAutoCleanupSettings().then(async (settings) => {
      if (settings.enabled && settings.windowIds !== null) await setAutoCleanupSettings({ ...settings, enabled: false });
      await synchronize();
    });
    void startup.catch(console.warn);
  });
  void synchronize().catch(console.warn);
}
