# AUDIT v3.12.0

- 日期：2026-12-02
- 基线：v3.11.3
- 目标：v3.12.0

## 范围（本版改了什么，逐项可核对）

- `src/kernel/fsx.mjs`
  - 新增 `materializeDirectoryLink(dirPath, { preserveEntries })`：断链后建真实目录；子目录重建 junction / dir symlink，普通文件复制。
- `src/lib/stock-core.mjs`（新增）
  - `STOCK_CORE_PACKAGES` 29 个 stock 核心包；`STOCK_CORE_KEEP` 2 个 provider。
  - `scanStockCoreScope()` 只读比较版本，provider 不计 stale。
  - `pruneStockCoreModules()` 宿主版本未知即跳过；否则物化 scope、逐出异代核心、写 `.fang-core-archive/<timestamp>/removed.json`。
- `src/lib/profile-compat.mjs`
  - 新增 `stockCoreRoots()`；`resolveDshVersion()` 支持 `cliPath` / `env`，覆盖 app.asar、`DSH_RESOURCES_PATH`、`DSH_APP_ROOT` 与 `createRequire` 兜底。
- `src/plugins/forker.mjs`
  - stock spawn 调用 `pruneStockCoreModules()`；宿主版本从安装侧单独解析，避免 profile 本地旧包自证；`rec.stockCore` / meta 记录；加速核分支跳过。
- `src/plugins/orchestrator.mjs`
  - `startEssenceRuntime()` 显式启动传 `resetCrashLoop: true`。
- `src/lib/pnpm-store.mjs`
  - 运行态 pnpm 配置增加 `autoInstallPeers: false`。
- `tools/release/profile-diagnostics.mjs`
  - 新增 `inspectStockCoreSkew()`；无法解析宿主版本返回 `not-inspectable` + `ok:true`。
- `tools/fangctl.mjs`
  - `doctor` 增加 `core-skew`。
- 测试
  - `test/stock-core.test.mjs`（新增，5 例）。
  - `test/profile-compat.test.mjs`（app.asar/CLI 解析）。
  - `test/profile-diagnostics.test.mjs`（core-skew）。
  - `test/orchestrator.test.mjs`（`resetCrashLoop` 断言）。
  - `test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs` 版本断言更新到 3.12.0。
- 文档
  - `docs/ERROR-BOOK.md`：EB-38、EB-39、EB-40。
  - `docs/CHANGELOG.md`、`docs/RELEASES.md`、`docs/INSTALL.md`、`docs/ACCELERATED-FORK.md`、`docs/RELEASE-v3.12.0.md`、`docs/github-release-notes-v3.12.0.md`。

## 验证（粘贴真实数字，不写“已测试”）

- `stock-core`：5/5 pass
- `profile-compat`：9/9 pass
- `profile-diagnostics`：6/6 pass
- `forker`：30/30 pass
- `orchestrator` 的 `startEssenceRuntime`：1/1 pass
- `node --check`：8 个改动源文件 + 新增测试全部 OK
- 全量测试：**1698 pass / 0 fail / 3 skip**（813.8s，`dist/preflight.json`）
- e2e：**126/126**（111.1s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：grade=A / blockers=0
- 构建：`dist/dsh-fang-3.12.0.tgz`，982989 bytes / 214 entries，sha256 `bbd1dfb62ed8246cecd7ec4ab653732f84e2455ef0ca61c853c7b473fffdf25b`；package smoke / crash-safety / allow-list / main-city package 均 PASS
- preflight：**GREEN**（`dist/preflight.json`）

## 故障链（Mac 现场）

1. runtime profile 的 `node_modules` 是真实目录，只有 `node_modules/@deepseek-ai` 指向 `essences/essence-official-dev/merged/profile/node_modules/@deepseek-ai`。
2. 该模板装 29 个 `0.2.1-rc.5` 旧核心；app.asar 自带 `0.2.2-rc.5`。
3. `ensureModuleMirror()` 只处理整树链接，真实 `node_modules` 直接返回 `changed:false`；旧 `@deepseek-ai` 原样保留。
4. Node 优先解析运行态本地 0.2.1，核心服务行被旧包 disabled 状态覆盖，67 个插件 pending，2 个 required 插件失败。
5. `resolveDshVersion()` 在 app.asar 场景返回空，engines 检查被跳过；显式启动又没有 `resetCrashLoop`，第二次启动仍被 crash-loop 闩锁挡住。

## 风险与边界

- 未修改 Mac 现场 profile、未重启、未热加载；现场恢复需另行明确授权。
- 逐出只针对 app.asar 也提供的核心包；provider 保留，避免误删用户能力。
- 宿主版本解析不到时 prune 明确跳过，不猜测、不删除；`doctor` 可能显示 `not-inspectable`。
- 旧 lock 的 peer 漂移不会在本版自动重写。
- 不改变加速核 3.5.0 包内容、1 GiB 体积门禁与 fail-closed 语义。

## 回滚演练

- 触发方式：安装 v3.12.0 后若出现 `stockCorePruneError`、核心包缺失或启动失败，停止使用该 tarball，回退 v3.11.3。
- 恢复耗时：约 1 分钟（npm 重新安装上一版 + 重开分身）。
- 逐出恢复：按 `<profile>/.fang-core-archive/<timestamp>/removed.json` 的记录恢复链接或目录；不要直接删除归档。
