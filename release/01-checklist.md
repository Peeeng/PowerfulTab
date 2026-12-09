# 01 · 发布检查清单

## A. 首次准备

- [ ] 使用 Chrome 商店开发者账号：https://chrome.google.com/webstore/devconsole。
- [ ] 完成 Google 当前要求的注册步骤。
- [ ] 确保公开仓库、README 和 LICENSE 准确。
- [ ] 将 [docs/privacy.md](../docs/privacy.md) 的完整内容部署为公开 HTTPS 页面，确认无需登录即可访问。
- [ ] 在账号设置中保存并验证发布者联系邮箱。

## B. 每次发布

- [ ] 选择严格递增的 manifest 版本号。
- [ ] 同步 `manifest.config.ts`、`package.json`、`package-lock.json`、CHANGELOG 和发布说明。
- [ ] 将已实现的 Unreleased 条目归入新版本，准确记录已准备／已提交／已上架状态。
- [ ] 发布说明、商店描述、软件包摘要和新增版本记录默认使用简体中文，`manifest.description` 与商店简短描述保持一致。
- [ ] 运行 `npm run release` 生成 `release/dist.zip`。
- [ ] 检查 ZIP 完整性和根目录 `manifest.json` 版本。
- [ ] 按需运行 `npm run promo` 生成现有英文商店图标和品牌宣传图。
- [ ] 拍摄反映当前实际界面、已检查隐私信息的产品截图。品牌图生成不会拍摄产品界面。
- [ ] 在 Chrome 中测试解压后的构建，包括切换界面语言和保留已保存设置。

## C. 商店上传

更新时打开已有的 PowerfulTab 条目；只有首次提交才创建新条目。

| 字段 | 内容来源 |
| --- | --- |
| 名称／简短描述／详细描述 | `02-store-listing.md` |
| 描述主语言 | 默认简体中文，其他语言可另行添加本地化描述 |
| 分类 | 生产力工具（Productivity） |
| 权限／单一用途／远程代码 | `03-permissions.md` |
| 隐私政策 | 已确认公开可访问的 `docs/privacy.md` 地址 |
| 图标 | `screenshots/icon-128.png` |
| 小型宣传图 | `screenshots/promo-small-440x280.png` |
| 大型宣传图 | `screenshots/promo-marquee-1400x560.png` |
| 产品截图 | 参见 `05-screenshots.md` |

- [ ] 如实披露本地浏览活动数据处理，不要盲目将所有数据类别标记为“否”。
- [ ] 根据实际实现和隐私政策核对数据使用声明。
- [ ] 提交前保存草稿。
- [ ] 在后台选择预期的分发范围和可见性。

## D. 审核与后续

- [ ] 验证完成后提交审核，审核时间由 Google 决定。
- [ ] 根据具体证据回复审核意见，参见 `06-faq.md`。
- [ ] 实际提交或上架后，再记录对应状态。
- [ ] 上架后在 README 中加入已确认的商店地址。
- [ ] 不索取虚假评价。
- [ ] 代码和商店信息更新均遵循开发者后台要求。
