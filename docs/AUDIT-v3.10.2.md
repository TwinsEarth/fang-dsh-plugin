# Fang v3.10.2 审计记录

日期：2026-11-29
基线：v3.10.1
范围：fork profile 的 `@deepseek-ai` / `@twinsearth` scope 与第三方插件 `engines.dsh` 兼容归一化；浏览器同一 app 窗口多页面并行与无 pagefile 5 页上限。

## 1. 现场

- 源码基线：`v3.10.1` 发布树；本轮在 `release/v3.10.2` 分支收口。
- 工作树保留 `docs/RELEASE-v3.9.2.md` 的既有修改与未跟踪 `archive/`，不纳入本版提交。
- 当前真实 fork：`task_mwqmo94y7lca`，profile `D:\\ToFuture\\FangData\\forks\\task_mwqmo94y7lca\\profiles\\fang-mwqmo94y7lca`；修复前快照 `.pre-profile-scope-fix-20261129T043318`。
- 当前桌面 profile：`C:\\Users\\fangw\\.dsh\\profiles\\desktop`；浏览器多页 patch 的前后快照分别为 `.pre-browser-multi-page-20261129T045701` / `.post-browser-multi-page-20261129T045701`。

## 2. 根因

1. **scope 硬编码**：`forker.mjs` 的干净模板、welcome notice、headless picker overlay 写死 `@deepseek-ai/*`；DSH 3.5.0 accelerated 安装只解析 `@twinsearth/*`，新生成/重放的 accelerated profile 会在 bundle 解析阶段找不到包。
2. **无条件补实验 bundle**：每次 stock 分身 spawn 都补 15 个官方实验 bundle 与 `cua` / `chat-import`，其中部分包在 3.5.0 安装态不存在；`seed` 又默认 activate `@twinsearth/dsh-im2a-plugin@3.3.3` 与 `@twinsearth/w2m-dsh-plugin@3.5.6`，二者分别声明 `engines.dsh: "0.2.2-rc.5"` 与 `">=0.2.0 <0.3.0"`，在 3.5.0 下必然启动失败。
3. **patch 行同源**：`cordis.patch.yml` 的 `name:` 行也可能指向另一 scope 的包；只归一化 bundles 不足以覆盖所有启动失败路径。
4. **浏览器运行时引用错误**：`launchTaskBrowser` 在 `browserSingleAppWindow=false` 分支引用不在作用域的 `pagefileMissing`，会触发 `ReferenceError`。

## 3. 改动

### 3.1 profile scope / engines 归一化

- 新增 `src/lib/profile-compat.mjs`：
  - `resolveCoreScope()` 先读 profile `dsh.profile.bundles` 中的 `dsh-base` / `dsh-web-app` scope，再查 module roots，最后回退 `@deepseek-ai`；stock app.asar 不因 manifest 不可见被误判为缺失。
  - `resolveInstalledPackage()` 支持按 `@deepseek-ai` / `@twinsearth` 双 scope 探测；传入 `preferScope` 时只解析目标 scope，禁止跨核心误映射第三方包。
  - `resolveDshVersion()` 先读 `DSH_VERSION`，再读 roots 里的 `@twinsearth/dsh` / `@deepseek-ai/dsh` 的 `package.json`。
  - `satisfiesDshRange()` 覆盖 exact、`>= <`、`^`、`~`、`||`、hyphen range；无法识别时 fail-closed。
  - `normalizeProfileBundles()` 把 bundle 映射到实际安装 scope；未安装 bundle 丢弃并标记 `bundle-not-installed`；可读取 manifest 的第三方包检查 `engines.dsh`，不兼容丢弃并标记 `engines-incompatible`；stock 官方实验 bundle 在 app.asar 不可见时按 `trustedNames` 保留。
  - `normalizeProfilePackage()` 只在 bundles 变化时写回，保留依赖和其余字段。
- `forker.mjs` 新增 `applyForkProfileCompatibility()`，在每次 spawn 的 `applyForkExperimentalSurface` 之后、`applyForkStagedLoadingSurface` 之前执行；新生成、重放、恢复、stock、accelerated 共用同一入口。
- `applyForkExperimentalSurface()` 重写：只补实际安装的 `@twinsearth/dsh-fang-node-compat`；官方实验 bundle 按实际安装变体映射；stock `@deepseek-ai` 无 manifest 时保留原 scope；accelerated 缺包则丢弃；先清理所有 `official-exp-*` 与 canonical 条目，再按实际集合重建，避免重复与 `patch entry not found`。
- 新增 `normalizeProfilePatchScope()`：对 `cordis.patch.yml` 的顶层与 `insert` 子条目 `name:` 做同一 scope/engines 归一化；目标 scope 不存在的包丢弃，第三方包保留其实际安装 scope；`engines.dsh` 不兼容行丢弃。
- 干净模板按 `coreMode` 决定 core scope：stock 固定 `@deepseek-ai`，accelerated 固定 `@twinsearth`；`buildWelcomeNoticePatch(scope)`、`buildTemplatePackageJson({coreScope})`、`buildHeadlessPickerOverlay({hostScope,clientScope})` 全部参数化。
- `writeHeadlessPickerOverlay()` 按 `headlessPickerScopes({coreScope})` 探测实际安装 scope，只写存在的 browse-picker 对。
- `applyForkStagedLoadingSurface()` 接收 core scope；`bundlePackageNames()` 过滤掉另一核心 scope 的官方客户端包，避免 stock/accelerated 混装。
- `dependencies` 与已安装包不因 bundle 归一化被删除；im2a / w2m 的依赖、`compatibility.json` exact 豁免保留，但不再进入 bundles。

### 3.2 浏览器多页面并行

- `browserSingleAppWindow` 默认 `true → false`：同一 app 窗口允许多个页面并行，每页 renderer 常驻。
- 新增 `BROWSER_NO_PAGEFILE_MAX_PAGES=5` 与 `resolveBrowserPageLimit({singleAppWindow,pagefileMissing,hasPageFile})`：
  - `singleAppWindow=true` → 1；
  - `singleAppWindow=false` 且有 pagefile → 无上限；
  - 无 pagefile / `hasPageFile=false` → 5。
- 修复 `launchTaskBrowser` 的 `pagefileMissing` 未定义引用：启动前 `await readSystemMemory()` 取快照并计算 `pageLimit`，启动与 watchdog 共用同一上限；`enforceSinglePageTarget` 的 `maxPages` 为 1 / 5 / 无上限，审计带 `maxPages`。
- 页面全部关闭后仍保留 5 秒宽限回收整棵浏览器树；CDP 不可用继续返回 `browser-cdp-unavailable`，不误判 0 页。
- 桌面 profile `cordis.patch.yml` 增加 `fang-orchestrator` 的 `browserSingleAppWindow: false`；该 profile 由 Electron 独占管理，CLI 不能 `--dump-config` 验证。

### 3.3 fork 启动超时与取证件

- e2e `derive` 在 60s 起始超时后返回 `spawn-failed`；同次留下 `fang-meta` 的 `lastError=timeout`，Job 日志显示 child 在母体触发超时后仍存活数秒，再用同一 profile 手工启动可正常输出 `dsh web:`。说明不是 scope/engines 启动失败，而是重载下启动窗口不足。
- `startTimeoutMs` 默认从 60000 提升到 120000；仍可由 profile 显式覆盖。超时与异常退出写 `run/fork-startup.log`，写入前把 `token=` 替换为 `<redacted>`，不落盘凭据。
- preflight 全量套件为 208 个文件、串行执行；本机实测从首次 900s 超时到完整跑完约 903s，因此把 preflight 内部超时提升到 1800000ms，build 对外等待提升到 2400000ms。测试内容与阈值不变，只避免慢盘/高负载下被外层误杀。

## 4. 验证

- 全量测试：1600 pass / 0 fail / 13 skip。
- e2e：125/125。
- 路由契约：129（allowlist）；插件行数：16。
- 构建：`node tools/release/build.mjs`，preflight GREEN；tarball `dsh-fang-3.10.2.tgz` 的 bytes、entries 与 SHA-256 见 `dist/manifest.json`、`dist/dsh-fang-3.10.2.tgz.sha256`。
- profile 兼容专项：`test/profile-compat.test.mjs` 9 pass、`test/forker-profile-compat.test.mjs` 3 pass；覆盖 scope 互换、profile core 优先、stock 不跨 scope、第三方 scope 保留、`0.2.2-rc.5` / `>=0.2.0 <0.3.0` 在 3.5.0 下不兼容、`^`/`~`/`||`、bundle 映射与丢弃、patch 行映射与丢弃。
- 浏览器专项：`test/browser-renderer-policy.test.mjs` 2 pass、`test/package-metadata.test.mjs` 9 pass；`browserSingleAppWindow=false` 默认值与 1/5/无上限策略均有断言。
- fork 全量：`test/forker.test.mjs` 30 pass；`test/staged-loading.test.mjs` 1 pass。
- 真实 profile dry-run：当前 accelerated fork 归一化后保留 19 个 bundle，`@twinsearth/dsh-im2a-plugin@3.3.3` 与 `@twinsearth/w2m-dsh-plugin@3.5.6` 因 `engines-incompatible` 丢弃；`@twinsearth/fang-dsh-plugin`、`dshmarket`、OpenViking、官方实验 bundle 保留；patch 无丢弃。stock 桌面 profile 归一化保留 `@deepseek-ai/dsh-base`、`@deepseek-ai/dsh-web-app`、`@twinsearth/fang-dsh-plugin`，不把第三方包误映射到 `@deepseek-ai`。

## 5. 风险与边界

- **第三方功能取舍**：im2a 3.3.3 / w2m 3.5.6 当前 engines 与 3.5.0 不兼容，归一化默认丢弃其 bundle（依赖和安装保留），因此这两个插件不会激活；需要插件方发布兼容 3.5.0 的版本后重新加入 bundles，不能靠 Fang 侧 exact-version 豁免绕过。
- `compatibility.json` 的 exact-version 豁免仍可能存在于旧 profile；Fang 不再依赖它把不兼容 bundle 强行拉起。
- stock app.asar 内 manifest 不可读取时，官方实验 bundle 采用“信任 canonical scope”策略；若实际安装缺失，DSH 仍可能报 bundle 不存在。该分支未在真实 desktop app.asar 上做全量启动验证，只做了 profile 归一化 dry-run。
- 无 pagefile 的 5 页上限只有纯函数与单元测试覆盖，尚未在真实无 pagefile 环境跑多页；本机 `D:\\pagefile.sys` 存在，实际走“不主动关闭额外页面”。
- 桌面 profile 的 `browserSingleAppWindow=false` 需要重启 Fang/DSH 才加载；当前安装态 Fang 仍是 3.10.0，本版发布后需升级插件并重启宿主。
- 当前真实 fork 的 `fang-meta.json` 仍可能是 stale `running/pid`；本版不修改运行态元数据，启动前由既有对账逻辑处理。

## 6. 回滚

- 版本回滚锚点：升级前 `active-v3.10.2-pre`（母体）、`merged-v3.10.2-pre`（原身）、`plugin-snapshot-<ts>`（插件层）。
- 已发布标签不移动；若需回退，发布下一个补丁版本并记录替代关系。
- 浏览器策略回退：把 `fang-orchestrator.config.browserSingleAppWindow` 改回 `true`，或删除该行恢复默认；单页上限逻辑仍保留。
- profile 归一化回退：恢复 profile 备份的 `package.json` / `cordis.patch.yml`；已丢弃的第三方 bundle 需要重新安装并确认 engines 兼容后再加入。
