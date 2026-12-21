# 03 · Permission justifications

Use these English descriptions in the developer dashboard's Privacy practices section. They reflect implementation, not a guarantee of approval.

## Single purpose

```text
PowerfulTab manages open browser tabs: group by domain or path, search titles and URLs, remove exact URL duplicates, and move, duplicate, close, or sort tabs. Organize never closes tabs. All processing is local; tab data is not uploaded.
```

## Remote code

Select **No, I am not using remote code**. If a justification field is still required:

```text
PowerfulTab does not use remote code. All JavaScript, dependencies, pinyin dictionaries, and interface translations are bundled in the uploaded extension package. No JavaScript, WebAssembly, or other executable code is downloaded or executed from remote servers.
```

## tabs

```text
读取已打开标签页的网址、标题、图标和访问状态，用于展示、搜索、按域名或路径分组、精确去重和按访问时间排序。根据用户请求激活、复制、关闭或移动标签；仅在用户保存开启自动清理后，按所选保留时长和窗口范围定期关闭旧标签，并保护固定、白名单、正在使用及访问时间未知的标签。不读取网页正文或向网页注入脚本，数据在本地处理，不上传。
```

## tabGroups

```text
Creates and updates native Chrome tab groups in each window using the selected grouping mode, domain/path whitelists, and group-size limits. New tabs can inherit their source tab's group. Organizing does not close tabs.
```

## sessions

```text
Supports Undo after manual tab or group closing by querying recently closed sessions with chrome.sessions.getRecentlyClosed and restoring them with chrome.sessions.restore. Exact deduplication does not create an Undo prompt.
```

## storage

```text
使用 chrome.storage.local 保存语言、主题、分组模式、两份分组白名单、分组数量限制、标签排序、最近访问数量、搜索记录与清空时间、标签创建及访问时间，以及自动清理开关、保留时长和指定窗口编号。chrome.storage.session 临时保存新标签分组继承使用的活动标签编号历史。搜索历史可设为 0，所有已保存数据均不上传。
```

## sidePanel

```text
Displays the PowerfulTab tab manager in Chrome's side panel so users can browse, search, and manage open tabs alongside the current page.
```

## favicon

```text
Uses Chrome's extension /_favicon/ endpoint to display site icons in tab lists so users can identify websites. It does not read page bodies or upload tab data to the extension developer.
```

## alarms

```text
仅在用户保存开启自动清理后，每 10 分钟调度后台清理旧标签；关闭弹窗或侧边栏后仍可执行。按用户选择的保留时长与窗口范围处理，保留固定标签、白名单、正在使用的标签及未知访问时间。关闭自动清理后取消对应定时任务。所有处理均在本地完成。
```

## Data-use disclosure

| Data / use | Current behavior |
| --- | --- |
| Personally identifying information | Not collected by the developer |
| Health, financial, payment, authentication, communications, or location data | Not collected by the developer |
| Web browsing activity | Processed locally: open-tab URLs, titles, active state, and visit timestamps |
| Website content such as page bodies, screenshots, or forms | Not read |
| Unrelated uses, advertising, sale, transfer, credit / lending decisions | Not used |
| Upload to developer or third parties | None |
| Accuracy / compliance certifications | The publisher must verify the actual implementation and complete required certifications |

Local processing does not eliminate disclosure obligations. See [Chrome Web Store user data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq). Review restricted-use, transfer, and credit-use declarations individually, then save the draft.

## Publisher contact email

In developer account **Settings**, enter and save `Peeeng520@gmail.com`, start verification, and complete the email link. Confirm the verified state in the dashboard. Putting an email in README or the listing does not replace account verification.

## Host permissions

PowerfulTab does not request host permissions, including `<all_urls>`. The `web_accessible_resources.matches` entry is not a host-permission grant. Language support adds no permissions.
