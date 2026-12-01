# Fang v3.10.2 — fork profile 兼容归一化与浏览器多页并行版

版本：`@twinsearth/fang-dsh-plugin@3.10.2`
日期：2026-11-29

## 主题

把 fork profile 的 `@deepseek-ai` / `@twinsearth` scope 与第三方插件 `engines.dsh` 兼容问题收敛到启动前唯一的归一化入口：新生成、重放、恢复、stock、accelerated、cleanTemplate 都先按实际运行核心映射 bundle 与 patch，再丢弃未安装或 engines 不兼容的第三方包，避免 DSH 在 staged loading 前就因 scope / engines 启动失败。同时把托管浏览器从默认单页改为同一 app 窗口多页面并行、每页 renderer 常驻；无 pagefile 时最多允许 5 页。

## 改动

- **profile scope 归一化**：新增 `src/lib/profile-compat.mjs`，提供 `resolveCoreScope()`、`resolveInstalledPackage()`、`resolveDshVersion()`、`satisfiesDshRange()`、`normalizeProfileBundles()`、`normalizeProfilePackage()`。stock 以 `@deepseek-ai` 为准，accelerated 以 `@twinsearth` 为准；`preferScope` 禁止跨核心误解析。
- **spawn 最终门**：`forker.mjs` 新增 `applyForkProfileCompatibility()`，在每次 spawn 的实验性 surface 之后、staged loading 之前执行；干净模板、重放、恢复、stock、accelerated 全部走同一入口。
- **实验性 surface 重写**：只补实际安装的 node-compat；官方实验 bundle 按实际安装变体映射；stock app.asar 无 manifest 时保留 canonical `@deepseek-ai`；accelerated 缺包直接丢弃；先清理 `official-exp-*` 与 canonical 条目再重建，避免重复和 `patch entry not found`。
- **patch 行归一化**：新增 `normalizeProfilePatchScope()`，对 `cordis.patch.yml` 顶层与 `insert` 子条目的 `name:` 做同一 scope / engines 检查；目标 scope 不存在的包丢弃，第三方包保留实际安装 scope。
- **cleanTemplate / welcome / headless picker 参数化**：`buildWelcomeNoticePatch(scope)`、`buildTemplatePackageJson({coreScope})`、`buildHeadlessPickerOverlay({hostScope,clientScope})` 不再硬编码 `@deepseek-ai/*`；core scope 由 `coreMode` 决定，settings / picker scope 由实际安装探测。
- **staged loading scope 过滤**：`applyForkStagedLoadingSurface()` 接收 core scope，只收录目标核心的官方客户端包，避免 stock / accelerated 混装。
- **浏览器多页并行**：`browserSingleAppWindow` 默认 `true → false`；同一 app 窗口允许多页面并行，每页 renderer 常驻；页面全部关闭 5 秒后回收整棵浏览器树。
- **无 pagefile 5 页上限**：新增 `BROWSER_NO_PAGEFILE_MAX_PAGES=5` 与 `resolveBrowserPageLimit()`；单 app 模式 1 页，有 pagefile 不主动关闭额外页面，无 pagefile 最多 5 页。同时修复 `launchTaskBrowser` 中 `pagefileMissing` 未定义的 `ReferenceError`。
- **fork 启动超时与诊断**：`startTimeoutMs` 默认 `60000 → 120000`。重载下分身可能仍在初始化，旧 60s 超时会误杀并向上返回 `spawn-failed`；超时/异常退出把带 token 脱敏的启动输出写入 `run/fork-startup.log`。

## 兼容性与边界

- im2a `3.3.3` / w2m `3.5.6` 声明 `engines.dsh: "0.2.2-rc.5"` / `">=0.2.0 <0.3.0"`，在 3.5.0 下不兼容。本版会把它们从 profile `bundles` 丢弃并记录 `engines-incompatible`；依赖和安装保留，但插件不会激活。需要插件方发布兼容 3.5.0 的版本后重新加入，不能再用 Fang 侧 exact-version 豁免强行拉起。
- stock app.asar 的官方包 manifest 不可读取时，按 profile 自身 core bundle 信任 canonical `@deepseek-ai`；accelerated 的 `@twinsearth` 官方包必须真实安装才保留。
- 无 pagefile 的 5 页上限只有纯函数与单元测试覆盖；本机有 `D:\\pagefile.sys`，实际走“不主动关闭额外页面”。
- 桌面 profile 由 Electron 独占管理，`dsh --dump-config --profile desktop` 不可用；`browserSingleAppWindow=false` 通过 `cordis.patch.yml` 加载，需重启 Fang/DSH 生效。
- 本版不改变 npm 包名、安装入口、DSH 插件契约或公开 API；`compatibility.json` 的既有 exact-version 豁免不被删除，但不再作为启动依赖。

## 验证

- 全量测试：1600 pass / 0 fail / 13 skip。
- e2e：125/125。
- 路由契约：129（allowlist）；插件行数：16。
- `node tools/release/build.mjs`：preflight GREEN，package smoke、crash-safety、allow-list、main-city 全部 PASS。
- profile 兼容专项：`test/profile-compat.test.mjs` 9 pass、`test/forker-profile-compat.test.mjs` 3 pass；覆盖 scope 互换、profile core 优先、stock 不跨 scope、第三方 scope 保留、im2a / w2m engines 不兼容、`^`/`~`/`||`、bundle 与 patch 映射/丢弃。
- 浏览器专项：`test/browser-renderer-policy.test.mjs` 2 pass、`test/package-metadata.test.mjs` 9 pass；`browserSingleAppWindow=false` 与 1 / 5 / 无上限策略均有断言。
- fork 全量：`test/forker.test.mjs` 30 pass；`test/staged-loading.test.mjs` 1 pass。
- 真实 profile dry-run：当前 accelerated fork 归一化保留 19 个 bundle，im2a 3.3.3 / w2m 3.5.6 因 engines 丢弃；stock 桌面 profile 保留 `@deepseek-ai/dsh-base`、`@deepseek-ai/dsh-web-app`、`@twinsearth/fang-dsh-plugin`，第三方包不被误映射到 `@deepseek-ai`。

细节见 `AUDIT-v3.10.2.md`。产物 `dist/dsh-fang-3.10.2.tgz`，SHA-256 见同目录 `.sha256` 与交付目录 `SHA256SUMS-3.10.2.txt`。

## 资产

- npm：`@twinsearth/fang-dsh-plugin@3.10.2`
  https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.10.2
- GitHub Release：`v3.10.2`
  https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.10.2
- 交付目录：`Fang-v3.10.2/`
- tarball：`dsh-fang-3.10.2.tgz`；SHA-256 见交付目录 `SHA256SUMS-3.10.2.txt`
