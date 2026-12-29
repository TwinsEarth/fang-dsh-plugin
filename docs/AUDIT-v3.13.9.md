# AUDIT v3.13.9

- 日期：2026-12-30
- 基线：v3.13.8（commit `32f95b5`，`reconcile/v3.12.3-main`）
- 目标：适配官方 DSH v0.4.0-rc.2 与 TwinsEarth Harness 3.4.5 beta；修复分身 `fork-adapter-unavailable` / 前端不可用；完成 v3.13.9 三方发布

## 上游依据

- 官方仓库 `https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-rc.2`（Release API 实测）：
  - 修复 write / apply_patch 等工具新建文件权限从 0600 改为 0644。
  - 修复已结束/手动停止的轮次在特定结果下不显示分叉按钮。
  - 无破坏性 API 变更；插件 `engines.dsh` 与 `@deepseek-ai/dsh-sandbox-policy` 兼容范围 `>=0.3.0-rc.1 <0.5.0` 覆盖 `0.4.0-rc.2`。
- TwinsEarth Harness 3.4.5 beta（基于官方 `dsh-v0.4.0-rc.2`，产品版本 `3.4.5`，平台版本 `0.4.0-rc.2`）。

## 现场根因（Harness 3.4.5 beta）

1. 分身启动日志 `fork-startup.log`：`skipping profile bundle "@twinsearth/fang-dsh-plugin": Error: Plugin @twinsearth/fang-dsh-plugin@3.13.8 is incompatible with dsh 3.4.5: requirements {"@deepseek-ai/dsh-sandbox-policy":">=0.3.0-rc.1 <0.5.0"}`。
2. Forker 的 `buildForkChildEnv()` 白名单未放行 `DSH_PLATFORM_VERSION`；Harness 主进程环境为 `DSH_PLATFORM_VERSION=0.4.0-rc.2`，分身缺失后 DSH 插件兼容性检查回退到 Harness 产品版本 `3.4.5`，将 `<0.5.0` 范围的 fang bundle 判为不兼容并跳过加载。
3. 分身缺少 `@twinsearth/fang-dsh-plugin` 的 `/fang/*` 路由：`/fang/api/health` 返回 404，适配器握手返回 404，审计记录 `fork-adapter-unavailable` / `http-401`。
4. 发布构建 `tools/release/build.mjs` 的 `stagedPkg.engines` 写死 `{ node: '>=22' }`，丢失仓库根 `package.json` 的 `engines.dsh`；已发布包内 `package.json` 因此只有 `engines.node` 与 `peerDependencies`。

## 变更

- `src/plugins/forker.mjs`：`buildForkChildEnv()` 的 `KEYS` 白名单新增 `DSH_PLATFORM_VERSION`（非机密平台版本，由宿主注入）；仍不继承 `DSH_CLIENT_VERSION`、API key、adapter token 等非白名单变量。
- `tools/release/build.mjs`：`stagedPkg.engines` 合并 `pkg.engines` 并固定 `node: '>=22'`，发布包保留 `engines.dsh: ">=0.3.0-rc.1 <0.5.0"`。
- `test/security-hardening.test.mjs`：新增回归测试（`DSH_PLATFORM_VERSION` 传递、`DSH_CLIENT_VERSION` 不传递）。
- 版本钉：`package.json`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/RELEASE-v3.13.9.md`、`docs/AUDIT-v3.13.9.md`。

## 验证

- 定向测试：`node --test test/security-hardening.test.mjs test/forker.test.mjs test/forker-profile-compat.test.mjs test/kernel.test.mjs test/plugins-shape.test.mjs test/role-extensions.test.mjs test/install-docs.test.mjs test/workspace-v3.test.mjs` → **79/79 pass**。
- 官方 DSH 0.4.0-rc.2 真实宿主 e2e：临时安装 `@deepseek-ai/dsh@0.4.0-rc.2`（Node v24.22.3），`DSH_CLI=/tmp/dsh0402/node_modules/.bin/dsh DSH_CLI_PATH=/tmp/dsh0402/node_modules/.bin/dsh node tools/e2e.mjs --timeout=90000` → **126/126 checks passed in 7.2s**（含母体启动、真分身派生、adapter 握手、四色决策、flush 与归档）。
- 真实 Harness 3.4.5（内置官方 DSH 0.4.0-rc.2）隔离 `DSH_HOME` + `dist/dsh-fang-3.13.9.tgz` 实机验证：
  - 母体启动成功，`POST /fang/api/tasks/create` 返回 `ok:true`、`adapter:{ok:true, version:"3.13.9"}`、`reachable:true`；
  - 分身 `/fang/api/health` 返回 **200**；
  - 审计记录 `adapter-handshake ok`、`task-ready`；
  - 分身启动目录无 `skipping profile bundle ... fang-dsh-plugin`。
- 构建：`node tools/release/build.mjs --skip-preflight` → package smoke（含内嵌 `@twinsearth/dsh-layerfs@0.1.1` 检查）/ crash-safety / allow-list / main-city package 四项 PASS；产出 `dist/dsh-fang-3.13.9.tgz`（1,900,785 B，223 entries，sha256 `9b4b47c733854362a04493cc83ac0f35cf7c3b76e691f4244134152076ac3fc7`）；staged `package.json` 含 `version=3.13.9`、`engines.node=">=22"`、`engines.dsh=">=0.3.0-rc.1 <0.5.0"`。
- main-city source 门禁：`node tools/gate/main-city.mjs --target source` → `GREEN / blockers=0 / warnings=0 / grade=A`。

## 已知边界

- 不改真实桌面 profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码。
- `@twinsearth/w2m-dsh-plugin`、`@openviking/dsh-memory-plugin` 等其他插件在 Harness 3.4.5 下的兼容跳过问题不在本轮范围。
- 本轮未在 Windows 实机验证；`@twinsearth/dsh-layerfs` 仍随 fang tarball 内嵌、版本保持 0.1.1，默认关闭。
