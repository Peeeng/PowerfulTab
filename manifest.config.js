import { defineManifest } from '@crxjs/vite-plugin';
export default defineManifest({
    manifest_version: 3,
    name: 'PowerfulTab',
    version: '0.1.22',
    description: '按域名或路径整理标签页，清理重复网址，跨窗口搜索筛选；支持每 10 分钟自动清理旧标签、侧边栏管理，数据仅在本地处理，不上传。',
    action: {
        default_title: 'PowerfulTab · Open Side Panel',
    },
    background: {
        service_worker: 'src/background/index.ts',
        type: 'module',
    },
    side_panel: {
        default_path: 'sidepanel.html',
    },
    // Minimum permissions for local tab management:
    //   tabs        - Read metadata and perform requested tab actions
    //   tabGroups   - Manage native Chrome groups
    //   sessions    - Undo recent manual closing
    //   storage     - Local settings, language, history, and timestamps
    //   sidePanel   - Display the dashboard in Chrome's side panel
    //   favicon     - Display site icons in tab rows
    //   alarms      - 用户开启后每 10 分钟执行后台清理
    permissions: ['tabs', 'tabGroups', 'sessions', 'storage', 'favicon', 'sidePanel', 'alarms'],
    icons: {
        '16': 'src/assets/icons/icon-16.png',
        '32': 'src/assets/icons/icon-32.png',
        '48': 'src/assets/icons/icon-48.png',
        '128': 'src/assets/icons/icon-128.png',
    },
    web_accessible_resources: [
        {
            resources: ['index.html', '_favicon/*'],
            matches: ['<all_urls>'],
        },
    ],
});
