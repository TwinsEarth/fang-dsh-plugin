# AUDIT v3.10.6

- 日期：2026-11-30
- 基线：v3.10.4（`fc05d99`）
- 目标：v3.10.6
- 执行环境：macOS（Mac mini，Bash / Node `node --test`）

> **版本号说明**：原计划的 `3.10.5` 在 npmjs 上因残留 staged 记录损坏（版本元数据存在但 tarball 404，内容为 424 文件整仓包），按 npm 规则不可复用；本次以 `3.10.6` 发布，代码与门禁内容与 3.10.5 工作树一致。

## 范围（本版改了什么，逐项可核对）

- `src/lib/browser-guard.mjs`：`EDGE_CANDIDATES` / `CHROME_CANDIDATES` 合并为 `WIN_BROWSER_CANDIDATES`，新增 `MAC_BROWSER_CANDIDATES` / `LINUX_BROWSER_CANDIDATES` 与 `managedBrowserCandidates(platform)`；新增 `buildSystemBrowserCommand(url, platform)` 与 `openInSystemBrowser(url, {platform, spawnImpl})`（detached spawn、unref、`spawn` 事件或 2s 兜底、失败返回 `{ok:false}`），`findBrowserPath(configured, platform)` 改为按平台候选查找。
- `src/plugins/orchestrator.mjs`：配置新增 `browserSystemFallback`（默认 `true`）；`launchTaskBrowser()` 在 `!exe` 时按开关走系统通道或保留 `browser-unavailable`；`openRuntimeManagedBrowser()` 识别 `external` 并从 `runtimeBrowsers` 删除防幽灵条目；`openEssenceRuntime()` 透传 `external/managed:false/mode:'system'`；`/api/tasks/open` 成功响应显式区隔 `managed` / `external`。
- `client.js`：`FAILURE_HINTS` 的 `browser-unavailable` / `managed-browser-disabled` / `browser-open-failed` 改写，新增 `system-browser-open-failed`；`openTask()` 增加 external 分支；`openEssenceRuntimeView()` 先判 `external`，成功提示注明「不在瓮城内存看门狗内」；失败标题去掉「没有可用的托管浏览器」。
- `queue-journal/package.json`：0.1.8 → 0.1.9（该目录是独立 npm 包 `@twinsearth/dsh-fang-queue-journal`，插件以 `optionalDependencies: ^0.1.8` 引用；`^0.1.8` 已覆盖 0.1.9，无需改依赖范围）。
- `queue-journal/client.js`：删除「历史 N」按钮、`showHistory` 快照面板、`journalHistory()` 拉取、`history` 状态、`snapshotLabel()`；`if (!hasEntry) return null` 收紧渲染条件；`QUEUE_ACTION_LABELS` 移除 `历史 \d+`；文件头说明同步。
- `src/plugins/forker.mjs`：`stalePidMatchesRecord()` 增加 POSIX `ps -p <pid> -o command=` 分支；`killTree()` 在 POSIX 且无 child 句柄时按指纹核对后 `SIGTERM`（指纹不符仍放过）。
- 测试：新增 `test/browser-system-fallback.test.mjs`（7）、`test/queue-journal-no-history-button.test.mjs`（3）；重写 `test/browser-open-refusal.test.mjs`（4，保留「关闭托管 = 显式错误」「客户端永不 `window.open`」两条底线，同时覆盖 external 语义）。
- 版本与文档：`package.json` / `package-lock.json` / `src/kernel/types.mjs` 统一 `3.10.6`；新增 `docs/BROWSER-OPEN-POLICY.md`、`docs/RELEASE-v3.10.6.md`、本文件；更新 `docs/CHANGELOG.md`、`docs/RELEASES.md`、`docs/ERROR-BOOK.md`（EB-27/28/29）。

## 根因（为什么之前必然拒绝）

1. `findBrowserPath()` 只扫 Windows 的 `msedge.exe` / `chrome.exe` → macOS 恒返回空。
2. `launchTaskBrowser()` 对空路径直接 `browser-unavailable` → `/fang/api/tasks/open` 503（`managed:false`）。
3. 客户端 `openTask()` 命中「P0：托管浏览器不可用绝不回退外部浏览器」分支，报「已拒绝用外部浏览器打开分身」。
4. 元主 Web 走 `openEssenceRuntime()` → `openRuntimeManagedBrowser()` → 同一个 `launchTaskBrowser()`，于是报「没有可用的托管浏览器（Edge/Chrome）」。
5. 即便 macOS 装了 Safari，也不在候选里，且 Safari 没有 CDP，无法被「托管」——所以修复必须是显式的非托管通道，而不是把 Safari 塞进托管候选。

## 验证（真实数字）

- 针对性回归（macOS，Node 自带 test runner）：
  - `test/browser-system-fallback.test.mjs`：7 pass / 0 fail
  - `test/browser-open-refusal.test.mjs`：4 pass / 0 fail
  - `test/queue-journal-no-history-button.test.mjs`：3 pass / 0 fail
  - `test/queue-journal-dom.test.mjs`：1 pass（安装 `jsdom` 后不再 skip）
  - `test/forker.test.mjs --test-name-pattern="stale registry PID"`：1 pass（修复前 1 fail）
- 全量测试：见下方「全量结果」。
- `node --check`：`src/lib/browser-guard.mjs`、`src/plugins/orchestrator.mjs`、`src/plugins/forker.mjs`、`client.js`、`queue-journal/client.js` 全部通过。

## 全量结果（本轮真实输出）

- preflight --e2e：**GREEN**（`dist/preflight.json`，`at=2026-11-30T03:06:25Z`，macOS）
- 全量测试：**1657 pass / 0 fail / 13 skip**（`dist/preflight-tests.log`，206.5s；`npm test` 单独跑同样 1657/0/13，206.7s）
- e2e：**125/125**（`dist/preflight-e2e.log`，5.8s）——必须先 `DSH_CLI_PATH=/Users/fang/.local/bin/dsh`，否则 e2e 以 `SKIP: dsh CLI not found` 退出 2
- 路由契约：129（allowlist，findings=0）；crash-safety：10/10；main-city source gate：A、0 blocker
- 构建：`dist/dsh-fang-3.10.6.tgz`，992887 bytes，212 entries，SHA-256 `82696a4888bdf87ea9fc953897025f23b80d43189cfc251617e5a2d8ef80e191`（`dist/manifest.json` 一致，`.sha256` sidecar 校验 match）
- 既存失败说明：本版第一次全量跑时 `test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs` 因硬编码 `3.10.4` 而红，已随版本收口改为 `3.10.6`；`test/forker.test.mjs` 的 stale-PID 用例原在 macOS 红且挂住进程，已由 EB-29 修复转绿。

## 风险与边界

- **Safari 不可托管**：external 通道没有 CDP，页面/内存指标缺失，panic 与看门狗管不到它；UI 已明示，不能把 external 计入托管配额或 PID 统计，否则会出现「幽灵浏览器」。
- **安全语义变化**：v3.8.3 的「绝不外部回退」是有意决策，本版按用户要求修订为「默认回退、可配置关闭」。默认值变化会影响所有平台（Windows 上若连 Edge/Chrome 都没有，也会走 `explorer.exe`）。
- **macOS 孤儿回收**：`ps` 返回的命令行可能因权限受限为空 → 按 fail-closed 不杀；这是保守选择，代价是极少数场景仍留孤儿。
- 未修改页面并发上限（`BROWSER_NO_PAGEFILE_MAX_PAGES`）与浏览器 OOM 退出码逻辑。
- 未构建、未提交、未打 tag、未发布；桌面 profile 仍加载 3.10.3。

## 回滚

- `browserSystemFallback:false` 即可恢复拒绝语义（无需回滚代码）；完整回滚用 `git revert` 或回到 `Fang-v3.10.4` 交付目录。
- 「历史」按钮如需恢复，从 v3.10.4 的 `queue-journal/client.js` 取回对应片段即可，服务端与历史文件未变。
