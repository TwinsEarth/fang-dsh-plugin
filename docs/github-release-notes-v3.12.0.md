## v3.12.0 — 修复元主 Web 启动：旧核心不再覆盖 app.asar

### 修复

- **stock spawn 前逐出旧核心**：新增 `pruneStockCoreModules()`。`@deepseek-ai` scope 是指向共享模板的 symlink / Junction 时，先断链物化成 fork 自己的真实目录，再逐出与宿主版本不一致的 29 个核心包；保留 `dsh-subagent-claude-code`、`dsh-subagent-codex` 两个本地 provider。
- **宿主版本从安装侧解析**：`resolveDshVersion()` 支持 app.asar、`DSH_RESOURCES_PATH`、`DSH_APP_ROOT` 与 CLI 路径推导，并用 `createRequire` 兜底；stock prune 不再用 profile 本地旧包“自证同代”。
- **显式启动复位 crash-loop**：`startEssenceRuntime()` 传 `resetCrashLoop: true`，用户第二次点“启动元主 Web”会获得一次干净启动机会；自动重启仍按原退避。
- **运行态 pnpm 不再自动装回旧 peer**：`autoInstallPeers: false`。
- **只读核心代际诊断**：`fangctl doctor` 新增 `core-skew`。

### 证据

- macOS runtime 本地 31 个 `@deepseek-ai` 包：`older=29`、`same=0`、`localOnly=2`；app.asar 340 个包、`dsh-base` 为 `0.2.2-rc.5`。
- 启动日志：2 个 required 插件未激活，67 个插件 pending；`tool-executor-native` 缺 `tools`，`agent-loop` 缺 `agents, sessions, tools, systemPrompt, sessionProjections`。
- 定向测试：stock-core 5/5、profile-compat 9/9、profile-diagnostics 6/6、forker 30/30、orchestrator 1/1。
- 全量门禁：1698 pass / 0 fail / 3 skip；e2e 126/126；preflight GREEN。tarball 982989 bytes / 214 entries，sha256 `bbd1dfb6…df25b`。

**完整安装/升级**：`npm install @twinsearth/fang-dsh-plugin@3.12.0`

**注意**：本版不会修改你现有的 Mac 现场 profile，也不会热加载 DSH；升级后先运行 `node node_modules/@twinsearth/fang-dsh-plugin/tools/fangctl.mjs doctor --profile desktop`，按 `core-skew` 报告处理。
