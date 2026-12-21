import {
  dedupeOnly,
  groupOnly,
  organizeAll,
  sortOnly,
} from '../core/tabs';
import {
  getLastAccessedMap,
  removeLastAccessed,
  mergeLastAccessedMap,
  updateLastAccessed,
  recordTabCreation,
} from '../core/storage';
import type { RuntimeMessage, RuntimeResponse } from '../core/types';
import { getTabLastAccessedMap } from '../core/last-accessed';
import { registerGroupInheritance } from './inherit-group';
import { registerAutoCleanup } from './auto-cleanup';

registerGroupInheritance();
registerAutoCleanup();

function notifySearch(windowId: number): void {
  const send = (): void => {
    void chrome.runtime.sendMessage({ type: 'focusSearch', windowId }).catch(() => undefined);
  };
  send();
  // 等待侧边栏页面挂载，避免首次消息早于搜索框监听器。
  [150, 400].forEach((delay) => setTimeout(send, delay));
}

chrome.action.onClicked.addListener((tab) => {
  if (tab.windowId != null) notifySearch(tab.windowId);
});

// One global configuration, shared across tabs in each window. Extension reload
// clears Chromium's old per-tab options; never recreate them on worker startup.
void chrome.sidePanel.setOptions({ enabled: true, path: 'sidepanel.html' }).catch(console.warn);

// 维护 lastAccessed
chrome.tabs.onActivated.addListener(({ tabId }) => {
  void updateLastAccessed(tabId);
});

// 让点击插件图标 = 打开侧边栏（不再弹 popup）
chrome.runtime.onInstalled.addListener(() => {
  void chrome.sidePanel
    ?.setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => undefined);
});

chrome.tabs.onCreated.addListener((tab) => {
  if (tab.id != null) {
    void updateLastAccessed(tab.id);
    void recordTabCreation(tab.id);
  }
});

// 首次遇到已有标签时按其 id 顺序兜底，创建时间未知，不伪造历史时间。
void chrome.tabs.query({}).then((tabs) => {
  for (const tab of [...tabs].sort((a, b) => (a.id ?? 0) - (b.id ?? 0))) {
    if (tab.id != null) void recordTabCreation(tab.id);
  }
});

chrome.tabs.onUpdated.addListener((tabId, info) => {
  // 只在用户真正激活/导航时更新；纯 status:complete 不更新（避免自动刷新页面被算成"刚刚访问"）
  if (info.url) {
    void updateLastAccessed(tabId);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  void removeLastAccessed(tabId);
});

/** 用浏览器提供的真实访问记录补缺；合并时保留较新的扩展事件记录。 */
async function bootstrapLastAccessed(): Promise<void> {
  const tabs = await chrome.tabs.query({});
  const known = tabs.flatMap((tab) => tab.id == null ? [] : [{ id: tab.id, lastAccessed: tab.lastAccessed }]);
  await mergeLastAccessedMap(getTabLastAccessedMap(known, {}));
}

// 后台每次启动都补齐已有标签，覆盖安装、浏览器重启及后台唤醒的情况。
void bootstrapLastAccessed().catch(console.warn);

// 消息桥
chrome.runtime.onMessage.addListener(
  (msg: RuntimeMessage, _sender, sendResponse: (r: RuntimeResponse) => void) => {
    (async () => {
      try {
        switch (msg.type) {
          case 'getLastAccessed': {
            const map = await getLastAccessedMap();
            sendResponse({ ok: true, data: map });
            return;
          }
          case 'organizeAll': {
            const summary = await organizeAll();
            sendResponse({ ok: true, data: summary });
            return;
          }
          case 'dedupeOnly': {
            const n = await dedupeOnly(msg.payload?.scope, msg.payload?.previewIds);
            sendResponse({ ok: true, data: { closed: n } });
            return;
          }
          case 'sortOnly': {
            await sortOnly(msg.payload.sortScope);
            sendResponse({ ok: true });
            return;
          }
          case 'groupOnly': {
            const n = await groupOnly();
            sendResponse({ ok: true, data: { groupsCreated: n } });
            return;
          }
          default: {
            sendResponse({ ok: false, error: 'unknown message' });
          }
        }
      } catch (e) {
        sendResponse({ ok: false, error: (e as Error).message });
      }
    })();
    return true; // 异步响应
  },
);
