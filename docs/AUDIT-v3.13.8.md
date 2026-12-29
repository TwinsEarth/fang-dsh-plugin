# AUDIT v3.13.8

- 日期：2026-12-29
- 基线：v3.13.7（commit `d3a814a`，`reconcile/v3.12.3-main`）
- 目标：新增 `dsh-layerfs` 子插件（默认关闭）并适配 DSH v0.4.0-rc.1；完成 v3.13.8 三方发布

## 上游与适配

- 上游仓库 `https://github.com/Ephemeral-AI-Lab/dsh-layerfs`，基线 commit `7aa9eaa050440d6f39289774661fa749f4d0c5f9`（main，MIT）。
- vendored 到 `layerfs/`：`package.json`、`package-lock.json`、`tsconfig.json`、`cordis.patch.yml`、`README.md`、`LICENSE`、`scripts/build.mjs`、`src/**`、`lib/{index,client,sandbox-policy}.js`（不含 docs/demo/dev/test/tools/AGENTS.md）。
- DSH 0.4 兼容修改：
  - `layerfs/src/host/sessions/service.ts`：新增 `workspacePathOf`，优先 `w.path`，否则 `w.defaultEnvironmentId` → `registry.environments.get(id).resources[0].path`；`attachSession` 失败日志同步改为路径/工作区 id。
  - `layerfs/package.json`：`version=0.1.1`、`private=false`、`engines.dsh=">=0.3.0-rc.1 <0.5.0"`；peer/dev 依赖对齐 `0.4.0-rc.1` / cordis `~4.3.0`；移除 0.4 无顶层包的 devDep `@deepseek-ai/dsh-client-store`。
  - 在 `/tmp/dsh-layerfs` 用 Node 24.22.3 执行 `npm run typecheck`（通过）与 `node scripts/build.mjs`（通过）后复制构建产物 `lib/*.js`。
- 集成方式：
  - `cordis.patch.yml`：新增 `layerfs` 行（`name: '@twinsearth/dsh-layerfs'`，`disabled: true`）与 `fang-layerfs-sandbox-policy` 行（`name: '@twinsearth/fang-dsh-plugin/layerfs-sandbox-policy'`），并新增顶层 `- id: sandbox-policy` + `disabled: true` 替换 stock 行。
  - `src/plugins/layerfs-sandbox-policy.mjs`：动态 import `@twinsearth/dsh-layerfs/sandbox-policy`；缺失/失败时退化动态 import `@deepseek-ai/dsh-sandbox-policy`；默认 config 采用 `DSH_PERMISSION_MODE ?? 'workspace-write'` 与 `process.cwd()`。始终注册策略服务，layerfs 关闭时其 `resolve` 走 stock。
  - `package.json`：`optionalDependencies["@twinsearth/dsh-layerfs"]="0.1.1"` + `bundledDependencies: ["@twinsearth/dsh-layerfs"]`（内嵌进 fang tarball，不依赖单独发布 npm 包）；`peerDependencies["@deepseek-ai/dsh-sandbox-policy"]=">=0.3.0-rc.1 <0.5.0"`（让 DSH 0.4 profile 运行时解析器路由 stock 策略包）；`exports["./layerfs-sandbox-policy"]`；`engines.dsh`。
  - `tools/release/package-smoke.mjs`：行数断言更新为 21 个 `- id`（20 insert 行 + 1 sandbox-policy disable）。

## 瓮城自身 DSH 0.4 workspace v3 适配

- `src/lib/session-format.mjs`：新增 `workspaceDomainIsV3` / `workspaceRecordPath` / `ensureWorkspaceDocShape` / `putWorkspaceRecord` / `setWorkspaceRecordPath` / `deleteWorkspaceRecord`；`parseWorkspaceIndex` 读取 v2/v3 路径。
- `src/lib/fork-sessions.mjs`、`src/lib/lsp-provider.mjs`、`src/lib/workspace-mapping.mjs`、`src/plugins/session-sync.mjs`：改用 helper 读写路径，v2 输入保持 v2，v3 保持 v3。
- `src/plugins/orchestrator.mjs`：`importSessionIntoFork`、`exportTask`、`mergeWorkspaceIndexFor` 兼容 v3（保留 `defaultWorkspaceId/workspaceIds/archivedSessionIds/pinnedSessionIds`，v3 生成 environments 表）。
- 新增 `test/workspace-v3.test.mjs` 5 条。

## 验证（vm）

- 定向测试（`node --test test/session-format... test/workspace-v3.test.mjs` 等 15 个文件）：195/195 pass；`test/workspace-v3.test.mjs` 5/5 pass；`test/install-docs.test.mjs` 4/4 pass。
- 全量测试（vm，Node v22.24.0，`npm test`）：`tests 1755 / pass 1731 / fail 1 / skipped 13 / todo 10`（478.0s）；唯一 fail 为既有 `launcher-probe` 的 `pickHostExe` Windows 路径用例在 Linux 上因 `path.join` 语义失败（测试平台假设，非本轮回归）。
- 上游 `dsh-layerfs` 测试（/tmp 适配副本，Node 24.22.3）：`tests 1647 / pass 1617 / fail 1 / skipped 29`；唯一 fail 为 Playwright 浏览器可执行文件缺失（`/opt/vm/preinstall/ms-playwright/chromium_headless_shell-1260/...` 不存在）的环境性失败，非代码失败。
- 真实 DSH 0.4.0-rc.1 宿主 e2e：`PATH=/tmp/node-v24.22.3-linux-x64/bin:/tmp/dsh040-bin:$PATH DSH_CLI_PATH=/tmp/dsh040-bin/dsh node tools/e2e.mjs --timeout=90000` → **126/126 checks passed in 27.6s**。
- 真实 DSH 0.4.0-rc.1 profile 手工验证（`/tmp/dsh040-fang-home`，Chromium headless + Playwright）：
  - 默认关闭：启动日志无 warning；页面显示「母体 / 瓮城」，client boot entries 与页面无 LayerFS；无 pageerror（仅既有 405 resource 日志）。
  - 用户层 `$DSH_HOME/cordis.patch.yml` 写 `- id: layerfs` + `disabled: false`：启动日志无 warning；boot entries 出现 `dsh-layerfs`；页面出现 LayerFS 入口，点击进入 LayerFS 面板（`LayerFS isn't set up yet / Set up LayerFS / ~/.layerfs`），无新报错。
  - 另以独立 `dsh-layerfs` bundle profile 验证 0.4.0-rc.1 下 LayerFS 客户端正常加载。
- main-city source 门禁（vm）：`GREEN main-city gate source blockers=0 warnings=0 grade=A`（46 checks）。
- 真实 tarball 安装（DSH 0.4.0-rc.1，`dsh plugin --profile web add dist/dsh-fang-3.13.8.tgz`）：profile 仅声明 `@twinsearth/fang-dsh-plugin`，pnpm 自动解包并保留内嵌 `node_modules/@twinsearth/dsh-layerfs/package.json`；默认关闭无 LayerFS 入口，用户层启用后 LayerFS 面板正常加载，启动无 warning。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → package smoke（含内嵌 `@twinsearth/dsh-layerfs@0.1.1` 检查）/ crash-safety / allow-list / main-city package 四项 PASS，产出 `dist/dsh-fang-3.13.8.tgz`（1,883,860 B，223 entries，sha256 `c852b1cd8d7299099a952c679267b970ae08b9808919a1045ab0e77d2849d196`）。

## 已知边界

- `@twinsearth/dsh-layerfs@0.1.1` 不单独发布 npm，而是通过 `bundledDependencies` 内嵌进 fang tarball（`node_modules/@twinsearth/dsh-layerfs/`）；仓库 `layerfs/` 保留完整源码与构建脚本。
- 未在 Windows TOFUTURE 实机验证；不修改 TOFUTURE profile / `D:\ToFuture\FangData`。
- 上游 `dsh-layerfs` 的测试/构建工具链需要 Node >=24.22.3；瓮城主包仍兼容 Node >=22。
