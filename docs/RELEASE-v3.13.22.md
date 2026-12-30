# RELEASE v3.13.22

## 主题

按用户当次指定版本 `3.13.22` 完成三方发布：修复分身 Web 与派生它的元主 Web 插件、版本、设置不一致，以及元主升级、更新插件、更改设置后分身不同步的问题。

## 变更

- `src/lib/runtime-capture.mjs`：运行态捕获签名改为内容 SHA-256 摘要（含递归 settings、pnpm 辅助文件、`.modules.yaml` 内容与 mtime）。
- `src/lib/essence.mjs`：`saveOverlay` 清理当前 overlay 中已不存在的旧 settings YAML。
- `src/plugins/orchestrator.mjs`：新增来源 merged profile 复合指纹 `profileSourceFingerprint`/`sourceStateFingerprint`，任务创建/重置/导入/打开统一使用；来源派生 stock 分身在 `syncForkCoreMode`/`createTask`/`restoreTask` 使用来源 `merged/profile` 与来源 `node_modules`，跳过旧实验性行重写。
- `src/plugins/forker.mjs`：持久化 `sourceDerived`/`forkSeedDisabled`；spawn 对来源派生分身跳过旧 forkSeed 与 `applyForkExperimentalSurface`，保留来源 patch 原始 id/config，并强制启用核心 UI 条目。
- 版本钉：`package.json` → `3.13.22`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-48）、`docs/AUDIT-v3.13.22.md`、`docs/RELEASE-v3.13.22.md`。

## 验证

- 定向回归：`runtime-capture` + `essence` 38/38 pass；`forker` + `fork-seed` 37/37 pass；`official-essence` / `essence-crud` / `open-fork-preflight` / `forker-profile-compat` / `fork-config-lock` / `core-ui-profile` / `client-essence-locks` 33/33 pass；新增 orchestrator 同步用例 1/1 pass。
- 全量测试（vm，Node v22.24.0）：`tests 1766 / pass 1742 / fail 1 / skipped 13 / todo 10`（486.2s）；唯一 fail 为既有 `test/launcher-probe.test.mjs` 的 `pickHostExe` Windows 路径用例在 Linux 上的平台性失败。
- 门禁与构建：待记录。
- 构建产物：待记录。

## 三方发布记录（2026-12-30）

- **GitHub Release / tag**：待记录。
- **GitHub Packages**：待记录。
- **npm（registry.npmjs.org）**：待记录。
- **`@twinsearth/dsh-layerfs@0.1.1`**：不单独发布 npm；随 fang tarball 内置（`bundledDependencies` 路径 `node_modules/@twinsearth/dsh-layerfs/`）。

## 边界

- 不改真实 DSH profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
