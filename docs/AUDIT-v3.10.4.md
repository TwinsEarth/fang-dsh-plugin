# AUDIT v3.10.4

- 日期：2026-11-30
- 基线：v3.10.3
- 目标：v3.10.4

## 范围（本版改了什么，逐项可核对）

- `src/lib/browser-guard.mjs`：三个读取 CDP targets 的入口新增 `null` 防护；不把 `null` 归一成空数组，保留“不可用”与“无页面”的区别。
- `src/plugins/orchestrator.mjs`：`listForkSessions()` 返回扫描结果已有的 `bytes`，单位是压缩会话日志文件字节数。
- `client.js`：新增 `formatSessionMB()` 与会话行 `.fork-session-size`；固定 MB、两位小数，不使用 B/KB 自动切换。
- `test/browser-guard.test.mjs`：覆盖 HTTP 非成功、非数组响应、网络异常及正常空数组；未修复基线可复现同一 `TypeError`。
- `test/orchestrator.test.mjs`：断言 API 的 `bytes` 等于真实临时文件 `stat.size`。
- `test/client-layout-dom.test.mjs`： mock API 返回 `1572864` bytes，真实 DOM 断言显示 `1.50 MB`。
- `docs/ERROR-BOOK.md`：新增 EB-25 / EB-26；`README.md`、`docs/CHANGELOG.md`、`docs/RELEASES.md` 同步 v3.10.4。
- `package.json`、`package-lock.json`、`src/kernel/types.mjs` 及版本断言统一为 `3.10.4`。

## 验证（粘贴真实数字，不写“已测试”）

- preflight --e2e：**GREEN**（`dist/preflight.json`，2026-11-29T22:45:41Z）
- 全量测试：1656 pass / 0 fail / 3 skip（588.7s）
- e2e：125/125（43981 ms）
- 路由契约：129（allowlist，findings=0）；crash-safety：10 项全通过；main-city source/package/publish：A、0 blocker / 0 warning
- 针对性：browser-guard 13/13；`listForkSessions` 真实字节测试 1/1；MB DOM 1/1
- 构建：962372 bytes，212 entries，SHA-256 `2db57eb1d0d57f3a254b8c0e82144398ae426add2b186bcec69fe6c88dfc2f45`
- 三个运行时修改文件 `node --check`：全部通过

## 风险与边界

- 本版修复代码路径已通过故障注入与相关回归；真实桌面宿主的 CDP 瞬时故障复验仍需在升级后观察。
- 体积只表示压缩日志文件，不代表会话解压大小或分身总目录大小；MB 固定两位小数，极小文件可能显示 `0.00 MB`。
- CDP 不可用不会被误报为成功；后续采样是否恢复取决于真实浏览器/CDP 状态。
- 不改变既有通知、看护、浏览器多页、profile 兼容或公开插件契约；升级后需重启 DSH。

## 回滚演练

- 触发方式：`git revert` 本版提交，或使用 `Fang-v3.10.3` 交付目录按停宿主流程回退到 3.10.3。
- 恢复耗时：代码回滚即时；桌面安装态需停宿主后重装并重启。
- 证据：`dist/preflight.json` / `dist/preflight-tests.log` / `dist/preflight-e2e.log` / 本版三个回归文件。
