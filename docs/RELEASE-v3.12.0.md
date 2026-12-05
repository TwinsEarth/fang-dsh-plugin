# RELEASE v3.12.0

## 主题

修复「元主 Web」启动失败：运行态 profile 里 0.2.1 旧核心覆盖 app.asar 自带的 0.2.2 核心，导致 `tool-executor-native`、`agent-loop` 两个 required 插件无法激活；同时补齐 app.asar/CLI 场景的宿主版本解析、显式启动的 crash-loop 复位，以及只读 `core-skew` 诊断。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.12.0` |
| tarball | `dist/dsh-fang-3.12.0.tgz` |
| 大小 | 982989 bytes |
| 条目数 | 214 |
| sha256 | `bbd1dfb62ed8246cecd7ec4ab653732f84e2455ef0ca61c853c7b473fffdf25b` |
| manifest | `dist/manifest.json` |
| preflight | `dist/preflight.json`（GREEN） |

## 修复

### 1. stock spawn 前逐出与宿主不同代的旧核心

- `src/kernel/fsx.mjs` 新增 `materializeDirectoryLink(dirPath, { preserveEntries })`：`@deepseek-ai` 是指向共享模板的 symlink / Junction 时，先断链，再建 fork 自己的真实目录；原有子目录逐项重建链接，普通文件复制。后续删除只影响该 fork 的 scope，不会穿透模板。
- 新增 `src/lib/stock-core.mjs`：
  - `STOCK_CORE_PACKAGES` 列出 29 个 stock 核心包；`STOCK_CORE_KEEP` 保留 `dsh-subagent-claude-code`、`dsh-subagent-codex` 两个本地 provider。
  - `scanStockCoreScope()` 只读比较 profile `@deepseek-ai` 各包版本与宿主版本，只把核心包标记为 `stale`，provider 不计入。
  - `pruneStockCoreModules()` 在宿主版本未知时返回 `{ok:false, skipped:'host-version-unknown'}`，不修改文件；有宿主版本时先物化 scope，再逐出 `version !== hostVersion` 的核心包。
  - 被逐出的链接只删除 fork 自己的链接；真实目录优先 `rename` 到 `<profile>/.fang-core-archive/<timestamp>/`，失败则 `copyTree` + `removeTree`；同时写 `removed.json` 证据，可回滚。
- `src/plugins/forker.mjs` 在 stock spawn 的 `ensureModuleMirror()` 之后、兼容性归一化之前调用 `pruneStockCoreModules()`；`rec.stockCore` 与 `writeForkMetaOf` 记录结果；加速核分支跳过。审计事件为 `stockCorePruned` / `stockCorePruneSkipped` / `stockCorePruneError`。

### 2. 宿主版本必须来自安装，不能来自 profile 本地包

- `src/lib/profile-compat.mjs` 新增 `stockCoreRoots({ cliPath, env })`，扩展 `resolveDshVersion({ roots, cliPath, env })`：候选根包括 `process.resourcesPath/app.asar/dsh/node_modules`、`DSH_RESOURCES_PATH`、`DSH_APP_ROOT`，以及 CLI 路径上推的 `resources/app.asar/dsh/node_modules`；最后用 `createRequire(cliPath).resolve('@deepseek-ai/dsh/package.json')` 与 `dsh-base` 兜底。
- `forker.spawn()` 的 stock 分支用 `resolveDshVersion({ roots: [], cliPath, env })` 单独求宿主版本，再交给 prune；profile 本地的旧 `@deepseek-ai/dsh` 不会再“自证同代”而跳过清理。兼容性归一化仍可用 profile roots 兜底，但 prune 只认宿主版本。
- Mac 现场：runtime 本地 `@deepseek-ai` 31 个包，`older=29`、`same=0`、`localOnly=2`；app.asar 340 个包，`dsh-base` 为 `0.2.2-rc.5`。

### 3. 显式启动复位 crash-loop

- `src/plugins/orchestrator.mjs` 的 `startEssenceRuntime()` 调 `f.spawn()` 时新增 `resetCrashLoop: true`：用户显式点“启动元主 Web”会清掉该 fork 的 `crashTimes/crashCount/quarantined`，只给一次干净启动机会；自动重启仍走原退避策略。
- 回归测试在 `test/orchestrator.test.mjs` 断言 `lastSpawn.resetCrashLoop === true`。

### 4. 运行态 pnpm 不再自动装回旧 peer

- `src/lib/pnpm-store.mjs` 的 `ensureEssenceRuntimePnpmConfig()` 增加 `autoInstallPeers: false`，避免运行态下一次插件安装把 `@deepseek-ai/*` 0.2.1 重新装回；只影响运行态 profile，不改母体供应链策略。

### 5. 只读 `core-skew` 诊断

- `tools/release/profile-diagnostics.mjs` 新增 `inspectStockCoreSkew(profileDir, {cliPath, hostVersion, env})`：报告 core generation mismatch；无法解析宿主版本时返回 `code:'not-inspectable'` 且 `ok:true`，避免 CLI 场景误报。
- `tools/fangctl.mjs` 的 `doctor` 增加 `core-skew` 检查项。

## 定向验证

- `test/stock-core.test.mjs`：5/5 pass（linked scope 物化、同代保留、真实旧目录归档、无宿主版本不变更、provider 不误判）。
- `test/profile-compat.test.mjs`：9/9 pass（含 app.asar/CLI 路径解析）。
- `test/profile-diagnostics.test.mjs`：6/6 pass（含 core-skew）。
- `test/forker.test.mjs`：30/30 pass。
- `test/orchestrator.test.mjs` 的 `startEssenceRuntime` 定向：1/1 pass。
- `node --check`：fsx、profile-compat、stock-core、forker、orchestrator、profile-diagnostics、fangctl 与新增测试全部 OK。

## 门禁

- 全量 `node --test`：**1698 pass / 0 fail / 3 skip**（813.8s）
- e2e：**126/126**（111.1s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：grade=A / blockers=0
- 构建：`dist/dsh-fang-3.12.0.tgz`，982989 bytes / 214 entries，sha256 `bbd1dfb6...df25b`；package smoke / crash-safety / allow-list / main-city package 均 PASS
- preflight：**GREEN**（`dist/preflight.json`）

## 资产

- npm：`https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.12.0`；latest=`3.12.0`；shasum `f8c11cfcd1c9335a445ff86a994e9ec764d7d79b`；下载复核 982989 bytes / 214 entries，sha256 与本地一致。
- GitHub Release：`https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.12.0`；资产 `dsh-fang-3.12.0.tgz` digest `sha256:bbd1dfb6…df25b`。
- 本地交付：`E:\DBH\Fang-v3.12.0`。

## 使用

```powershell
npm install @twinsearth/fang-dsh-plugin@3.12.0
node node_modules/@twinsearth/fang-dsh-plugin/tools/fangctl.mjs doctor --profile desktop
```

`doctor` 的 `core-skew` 应 PASS；若报告 stale 核心，重启对应分身或元主运行态，让 stock spawn 执行逐出与归档。

## 风险与边界

- 未修改 Mac 现场 profile、未重启、未热加载；现场恢复需另行明确授权或在发布后单独验证。
- 逐出只针对 app.asar 也提供的 29 个核心包；`dsh-subagent-claude-code` / `dsh-subagent-codex` 0.2.1 provider 被有意保留。
- 旧 `pnpm-lock.yaml` 仍可能锁旧 fang/w2m/peer 版本；本版只加 `autoInstallPeers:false`，不自动重写历史 lock。
- 不改变加速核 3.5.0 包内容、1 GiB 体积门禁与 fail-closed 语义。

## 回滚锚点

- 上一稳定发布：v3.11.3（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.11.3.tgz` 重新部署；逐出记录在 `<profile>/.fang-core-archive/<timestamp>/removed.json`，可按记录恢复。
