# Fang v3.10.3 — 顶部置顶通知单槽 3 秒归档与分身看护单行版

版本：`@twinsearth/fang-dsh-plugin@3.10.3`
日期：2026-11-29

## 主题

把主面板顶部所有“置顶消息”收敛成一个单槽：`renderNotices`、`renderApprovals`、`renderForkSupervision` 的候选统一收集，同一时刻只显示一条最新通知；每条候选都从出现起 3 秒后收起，并归档到「消息收件箱」。同时把「分身看护」从两行压成一行，收起后固定为右下角「日志」按钮左侧的「分身看护」pill，点击可重新展开。

## 改动

- **置顶单槽**：`client.js` 新增 `TOP_NOTICE_INBOX_DELAY_MS=3000` 与 `renderTopNotice(S, app)`；按候选 key 的首次出现序号选出最新一条 append，其余候选不进入顶部 DOM，避免多条横幅同时占位。
- **3 秒统一归档**：所有置顶候选走 `armNoticeArchive(..., TOP_NOTICE_INBOX_DELAY_MS)`，到时写入 `S.messageInbox` / `fang.messageInbox.v1` 并加入 `S.hiddenNotices`；toast 与 modal 的 30 秒归档保留。
- **分身看护单行**：`.fang-supervision-bar` 把标题、两个 checkbox、持久化状态、多开确认与收起压到同一 flex 行；去掉原 `.notice-main` 纵向结构。
- **右下角收起入口**：`mountDiagnostics` 新增 `#fang-bottom-dock`，收起后的 `#fang-fork-supervision-pill` 位于 `#fang-diag-btn` 左侧；`S.forkSupervisionCollapsed` / `S.forkSupervisionAutoHideDone` 控制默认 3 秒收起、手动展开不再重复收起。
- **文案与测试**：收件箱/标题的“30 秒”改为“置顶提醒 3 秒”；新增 `test/client-top-notice-dom.test.mjs`，覆盖单槽、3 秒归档、单行栏、pill 与日志同 dock、手动展开不复收。

## 兼容性与边界

- 按“所有置顶消息”执行后，Safe Mode、页面文件、宿主压力、迁移报告等 critical 横幅也会 3 秒后收起；需要常驻的安全入口需要后续单独加 critical 例外。
- 单行布局在极窄面板下会裁剪次要状态文本，右侧「多开确认/收起」优先保留；pill 始终可从右下角展开。
- 单槽按首次出现序号判定“最新”，不按 tone 优先级排序；新 key 出现会替换旧通知。
- 不改变服务端 API、profile 兼容归一化、浏览器多页策略或公开插件契约；桌面 profile 仍需重启 DSH 才加载新 client half。

## 验证

- preflight --e2e：GREEN（2026-11-29T01:38:23.961Z）
- 全量测试：1666 tests / 1653 pass / 0 fail / 3 skip / 10 todo（393.4s）
- e2e：125/125（38.0s）
- 路由契约：129（allowlist）；插件行数：16
- 新增 DOM：`client-top-notice-dom` 2 pass；单行/3 秒/单槽/pill 均覆盖。

细节见 `AUDIT-v3.10.3.md`。产物 `dist/dsh-fang-3.10.3.tgz`，SHA-256 见同目录 `.sha256` 与交付目录 `SHA256SUMS-3.10.3.txt`。

## 资产（发布后回填）

- npm：`@twinsearth/fang-dsh-plugin@3.10.3`
- GitHub Release：`v3.10.3`
- 交付目录：`Fang-v3.10.3/`
- tarball：`dsh-fang-3.10.3.tgz`；SHA-256 见交付目录 `SHA256SUMS-3.10.3.txt`
