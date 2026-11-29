# AUDIT v3.10.3

- 日期：2026-11-29
- 基线：v3.10.2
- 目标：v3.10.3

## 范围（本版改了什么，逐项可核对）
- `client.js`：新增 `TOP_NOTICE_INBOX_DELAY_MS=3000`、`renderTopNotice(S, app)` 单槽；原本分别 append 的 `renderNotices`、`renderApprovals`、`renderForkSupervision` 统一收集，按首次出现序号只显示最新一条。
- `client.js`：`armNoticeArchive()` 的置顶归档改为 3 秒；toast/modal 继续使用 30 秒常量。所有置顶候选（含 Safe Mode、页面文件、宿主压力、磁盘卫生、迁移、待批、派生/错误卡）到点写入 `S.messageInbox` 并加入 `S.hiddenNotices`。
- `client.js`：`.fang-supervision-bar` 单行布局；`renderForkSupervision` 去掉两行 `.notice-main`，标题、两个 checkbox、持久化状态、多开确认、收起同排。
- `client.js`：新增 `S.forkSupervisionCollapsed`、`S.forkSupervisionAutoHideDone`、`app.setForkSupervisionCollapsed()` 与 `fang:fork-supervision-ui` 事件；`mountDiagnostics` 新增 `#fang-bottom-dock`，收起后的 `#fang-fork-supervision-pill` 位于 `#fang-diag-btn` 左侧。
- `client.js`：手动 pill 展开设置 `manual:true`，清除旧计时器并阻止再次自动收起；手动收起同样清除计时器。
- `test/client-top-notice-dom.test.mjs`（新增，2 tests）；`package.json` 的 `test:dom` 纳入新文件；`docs/FORK-SUPERVISION-UI.md`、`docs/DOM-TESTING.md`、`README.md`、`docs/CHANGELOG.md`、`docs/RELEASES.md` 同步 v3.10.3。

## 验证（粘贴真实数字，不写“已测试”）
- preflight --e2e：GREEN（2026-11-29T01:38:23.961Z）
- 全量测试：1666 tests / 1653 pass / 0 fail / 3 skip / 10 todo（393.4s）
- e2e：125/125（38.0s）
- 路由契约 / 插件行数：129 / 16
- DOM：`client-top-notice-dom` 2/2；`node --check client.js` 通过

## 风险与边界
- 按用户“所有置顶消息”要求，Safe Mode、页面文件、宿主压力等 critical 横幅也会在 3 秒后收起；若需要常驻入口，需后续增加显式 critical 例外。
- 极窄面板下单行栏会裁剪次要状态文本；右侧「多开确认/收起」优先保留，pill 仍可从右下角展开。
- 单槽按首次出现序号判定最新，不对候选做 tone 优先级排序；新出现的 key 会替换旧通知。
- 没有改服务端 API、profile 兼容归一化、浏览器多页策略；桌面 profile 需重启 DSH 才加载新 client half。

## 回滚演练
- 触发方式：`git revert` 本版提交（或恢复 `plugin-snapshot-<ts>` / `Fang-v3.10.2` 交付目录）；桌面 profile 回退到 `3.10.2`。
- 恢复耗时：代码回滚即时；桌面需停宿主后重装/重启。
- 证据：dist/preflight.json / tools/e2e.mjs 输出 / test/client-top-notice-dom.test.mjs
