# Fang v3.10.6 — macOS/Safari 打开回退与「历史」按钮撤除版

版本：`@twinsearth/fang-dsh-plugin@3.10.6`
日期：2026-11-30

> **版本号说明**：原计划的 `3.10.5` 在 npmjs 上因残留 staged 记录损坏（版本元数据存在但 tarball 404，内容为 424 文件整仓包），按 npm 规则不可复用。本版以 `3.10.6` 发布，`3.10.5` 已弃用。

## 主题

让瓮城在**没有可托管 Chromium 的 macOS** 上也能正常打开分身与元主 Web：托管优先，找不到托管内核时改用系统默认浏览器（Safari），并如实标注「非托管、不在内存看门狗内」。同时撤掉输入框下方长期占位的「历史 N」按钮，恢复条只在真有草稿/排队时出现。附带修复 macOS 上孤儿分身无法回收的问题。

## 改动

- **平台浏览器候选**：`findBrowserPath()` 从「只认 Windows Edge/Chrome」改为按平台候选（macOS 的 Chrome/Edge/Chromium/Brave，Linux 的 google-chrome/chromium 等）；显式 `browserPath` 仍然是权威且 fail-closed。
- **系统默认浏览器通道**：新增 `openInSystemBrowser()`（`open` / `explorer.exe` / `xdg-open`，detached、unref、失败返回 `ok:false`），`launchTaskBrowser()` 在托管候选全空时调用它；新增配置 `browserSystemFallback`（默认 `true`），关闭即恢复旧的 503 拒绝。
- **不再拒绝打开**：删除客户端「托管浏览器不可用，已拒绝用外部浏览器打开」的硬失败路径，改为「已在系统默认浏览器中打开分身 / 元主 Web」；`/api/tasks/open` 与 `essence/runtime/open` 显式返回 `managed` / `external`，系统通道不进 `runtimeBrowsers`、不参与 CDP 采样、内存看门狗与页面配额。
- **历史按钮（独立包 0.1.9）**：队列日志是独立的 `@twinsearth/dsh-fang-queue-journal`（插件 optionalDependency，不属于 3.10.6 tarball）。本版把源码改成 0.1.9，并已 `npm pack` 出 `dist/twinsearth-dsh-fang-queue-journal-0.1.9.tgz`；**只有该包被安装（或发布后 `npm update`）才能让已装应用撤掉按钮**。`queue-journal/client.js` 删除「历史 N」按钮、快照面板、`journalHistory()` 拉取、`snapshotLabel()` 与动作文案白名单中的 `历史 \d+`；服务端 append-only 历史与 `/fang/api/composer/journal/history` 保留。
- **macOS 孤儿分身**：`stalePidMatchesRecord()` 增加 `ps -p <pid> -o command=` 分支，并在指纹核对通过后 `SIGTERM`；陌生 PID 仍按 fail-closed 放过。
- **回归**：新增 `test/browser-system-fallback.test.mjs`（7 例）、`test/queue-journal-no-history-button.test.mjs`（3 例），改写 `test/browser-open-refusal.test.mjs`（4 例）；`test/forker.test.mjs` 的 stale-PID 用例在 macOS 由红转绿。
- **文档**：新增 `docs/BROWSER-OPEN-POLICY.md`（三通道矩阵、配置、错误码、macOS 验证清单），更新 CHANGELOG / RELEASES / ERROR-BOOK（EB-27/28/29）。

## 兼容性与边界

- Safari 无 CDP，系统通道只能「打开」：无法采样页面/内存、无法被 panic 或看门狗关闭、不占托管页数配额。界面与文档都按此表述，不伪装成托管。
- 机器上有 Chrome/Edge 时仍优先托管；`browserSystemFallback` 只决定「一个托管内核都没有」时的行为，本版不提供「强制外部打开」开关。
- 撤掉「历史」按钮不等于删除历史：journal 落盘格式、服务端路由与既有快照文件都不变。
- `browserSystemFallback` 默认值为 `true`，这是对 v3.8.3 起「managed browser only」决策的显式修订，回滚只需置回 `false` 或回退版本。

## 验证

- preflight --e2e：**GREEN**（`dist/preflight.json`，2026-11-30T05:51:11Z，macOS）
- 全量测试：1657 pass / 0 fail / 13 skip（206.5s）
- e2e：125/125（5.8s）；路由契约 129（findings=0）；crash-safety 10/10；main-city source A、0 blocker
- 针对性：`browser-system-fallback` 7/7；`browser-open-refusal` 4/4；`queue-journal-no-history-button` 3/3；`queue-journal-dom` 1/1（安装 jsdom 后不再 skip）；`forker` stale-PID 1/1（修复前在 macOS 为 0/1 且挂住进程，见 EB-29）
- 五个改动文件（含 `src/plugins/forker.mjs`、`tools/e2e.mjs`）`node --check` 全部通过
- 构建：`dist/dsh-fang-3.10.6.tgz`，992887 bytes，212 entries，SHA-256 `82696a4888bdf87ea9fc953897025f23b80d43189cfc251617e5a2d8ef80e191`
- **本版已完成 npm 与 GitHub 发布**（npm `latest`=3.10.6，GitHub tag/Release `v3.10.6`）；桌面 profile 仍加载 3.10.3，需显式安装并重启 DSH 才会生效

细节与风险见 `AUDIT-v3.10.6.md`。

## 资产

- npm：`@twinsearth/fang-dsh-plugin@3.10.6`（`latest`，shasum `7786d8a29ee877e4e30488ef39770c99012d5479`）
- GitHub Release：`v3.10.6`（tag 指向本版源码提交；资产含 tarball 与 `.sha256`）
- tarball：`dist/dsh-fang-3.10.6.tgz`（SHA-256 见 `dist/dsh-fang-3.10.6.tgz.sha256`）
- 子包：`@twinsearth/dsh-fang-queue-journal@0.1.9`（已发布，shasum `cab3ca7a5b44dbdec16230b823cf46221ee21da7`）
- 交付目录：工作树 `fang-dsh-plugin-3.10.4/`（目录名为历史基线名，版本已升至 3.10.6）
