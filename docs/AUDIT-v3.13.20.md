# AUDIT v3.13.20

- 日期：2026-12-30
- 基线：v3.13.9（commit `455bbd3` 对应的 v3.13.9 提交，父基线 `32f95b5` v3.13.8，分支 `reconcile/v3.12.3-main`）
- 目标：适配官方 DSH v0.4.0-rc.2 与 TwinsEarth Harness 3.4.5 beta；修复 EB-46 七项现场故障；按用户当次指定版本 `3.13.20` 完成三方发布

## 现场故障（EB-46，Harness 3.4.5 beta + DSH 0.4.0-rc.2）

1. 启动分身导致 `@twinsearth/w2m-dsh-plugin` 崩溃（`node_modules/.ignored` 被搬空，100 秒延迟加载解析失败）。
2. 分身 Web 缺「智能体宇宙 OS」权限模式（`dsh-agentos-bundle` 等被 `stockCoreRoots()` 漏判为未安装并从 fork 丢弃）。
3. 分身内 AI 监狱解析失败：`cannot resolve profile bundle "@twinsearth/ai-prison-dsh-plugin"`（`@twinsearth/*` 被 pnpm 11 移入 `.ignored`）。
4. 元主 Web 打开瞬间崩溃（`syncProfileModulesFromMother()` 只复制直接依赖，漏掉母体 hoisted 顶层传递包；混合 `cordis.patch.yml` flow 行解析失败）。
5. pnpm 报 `ERR_PNPM_NO_MATCHING_VERSION @deepseek-ai/dsh-settings@>=0.3.0 <0.4.0`（fork 缺 pnpm 配置，pnpm 11 `autoInstallPeers=true` 自动安装旧 peer 依赖）。
6. `cuaAccess/systemStatus: Service "cuaAccess" is unavailable`（旧 `dsh-cua-bundle` 回灌被 DSH 迁移为 `ui-cua.config.enabled=true`，Harness 缺 `dsh-cua-macos` 签名 helper）。
7. 中国大陆镜像源报 `@twinsearth/w2m-dsh-plugin@3.13.6` 无匹配版本（同上，`node_modules/.ignored` 导致已安装模块不可见）。

## 根因

1. **fork 缺 pnpm 配置被搬空（#1/#3/#5/#7）**：`cloneProfileConfig()` 只克隆 `package.json/cordis*.yml`，stock `forker.spawn` 未调用 `ensureEssenceRuntimePnpmConfig()`；真实 fork profile 没有 `pnpm-workspace.yaml`/`.npmrc`，pnpm 11 按默认 `autoInstallPeers=true` + 非 hoisted 布局把镜像来的 `@twinsearth/*`、`dshmarket` 等移入 `node_modules/.ignored`，并因第三方 peerDeps 自动安装旧 `@deepseek-ai/dsh-settings@>=0.3.0 <0.4.0` 失败中断。
2. **模板/模块树同步不完整（#3/#4）**：`syncProfileModulesFromMother()` 只复制 `package.json` 的 bundles/dependencies/optionalDependencies 顶层名字，漏掉母体 hoisted 顶层但未直接声明的传递包（`@twinsearth/dsh-fang-web-entry`、`@deepseek-ai/schemastery`、`js-yaml`、`argparse`、`undici` 等）。
3. **官方实验 bundle 列表过时 + stock 根缺失（#2/#4/#6）**：`OFFICIAL_EXPERIMENTAL_BUNDLES` 仍是 2026-11-22 的旧 15 个，包含 DSH 0.4 已退役的 `dsh-personalized-recommendations`/`dsh-cua-bundle`/`dsh-experimental-ralph-bundle`/`dsh-deepseek-chat-import`；`stockCoreRoots()` 只返回 `app.asar/dsh/node_modules`，漏了 Harness 自己的 `app.asar/node_modules`（含 `dsh-agentos-bundle` 等）。
4. **patch 解析器不识别 `- { ...多行 JSON... }`（#4 加剧）**：真实 fork/runtime `cordis.patch.yml` 是 `- {` 多行 JSON flow 项与 `- id:` 块项混合，`parseYamlSubset` 把 `- {` 当普通标量，整份 patch `errors>0, entries=0`，启动前清理/兼容归一化看不到任何现有行。

## 变更

- `src/lib/profile-compat.mjs`：`stockCoreRoots()` 同时返回 `app.asar/dsh/node_modules` 与 `app.asar/node_modules`；新增 `readOfficialBundleCatalog()` / `officialExperimentalBundles()`，从已安装 `@deepseek-ai/dsh-official-bundles` 读取当前 `EXPERIMENTAL_BUNDLES`（18 个）与 `RETIRED_BUNDLES`，并剔除未安装项；静态回退更新为 0.4.x 的 18 个并保留退役名单。
- `src/lib/essence.mjs`：`OFFICIAL_EXPERIMENTAL_BUNDLES` 改为来自 `CURRENT_OFFICIAL_EXPERIMENTAL_BUNDLES`；`repairOfficialEssence` 用动态 `officialExperimentalBundles({})`，清理退役旧 bundle 与旧官方实验项。
- `src/plugins/forker.mjs`：
  - 新增 `collectTopLevelPackages()`、`healIgnoredProfileModules()`（把 `.ignored` 中包移回原位，并从模板/母体补齐/链接缺失顶层包）、`ensureForkPnpmConfig()`（写 `pnpm-workspace.yaml` 的 `nodeLinker: hoisted`、`autoInstallPeers: false`、`storeDir`、`minimumReleaseAge: 0`，以及 `.npmrc` / `node_modules/.modules.yaml`）。
  - stock spawn 在兼容归一化前执行 `healIgnoredProfileModules()` 并把模板/母体 `node_modules` 加入 `compatRoots`；在 `applyForkProfileCompatibility` 后执行 `ensureForkPnpmConfig()`；`applyForkExperimentalSurface()` 提升为模块级并改用动态官方目录，清理 `official-exp-*` 与 retired 行，发现旧 `dsh-cua-bundle` 时把 `ui-cua.config.enabled` 从 true 还原 false。
  - 保留 v3.13.9 的 `buildForkChildEnv()` 白名单 `DSH_PLATFORM_VERSION` 传递。
  - `_internals` 暴露 `applyForkExperimentalSurface`、`healIgnoredProfileModules`、`ensureForkPnpmConfig` 供回归测试。
- `src/plugins/orchestrator.mjs`：`syncProfileModulesFromMother()` 改为枚举母体 `node_modules` 全部顶层包及 scope 子包；`applyOfficialExperimentalSurface()` 动态读官方目录并清理退役/旧 `official-exp-*` 行；旧 `dsh-cua-bundle` 存在时还原 `ui-cua.config.enabled=false`。
- `src/lib/rule-registry.mjs`：`parseYamlSubset` 新增 `- { ...多行 JSON... }` flow 序列项聚合解析（括号/引号平衡后 `JSON.parse`）。
- `tools/release/build.mjs`：保留 v3.13.9 修复，发布包 `engines` 同时含 `engines.node: ">=22"` 与 `engines.dsh: ">=0.3.0-rc.1 <0.5.0"`。
- 回归测试：`test/official-essence.test.mjs`（experimental 18、retired 不出现）、`test/profile-compat.test.mjs`（stock 双根）、`test/forker-profile-compat.test.mjs`（`.ignored` 还原/链接、pnpm 配置、退役清理 + ui-cua 关闭）、`test/yaml-folded-scalar.test.mjs`（多行 JSON flow 行）。
- 版本钉：`package.json` → `3.13.20`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-46）、`docs/AUDIT-v3.13.20.md`、`docs/RELEASE-v3.13.20.md`。

## 验证

- 定向回归：`node --test --test-concurrency=1 test/profile-compat.test.mjs test/forker-profile-compat.test.mjs test/official-essence.test.mjs test/pnpm-store.test.mjs test/staged-loading.test.mjs test/yaml-folded-scalar.test.mjs test/rule-config.test.mjs test/essence.test.mjs test/orchestrator.test.mjs test/forker.test.mjs test/core-ui-profile.test.mjs test/install-docs.test.mjs test/kernel.test.mjs test/plugins-shape.test.mjs test/role-extensions.test.mjs` → **252/252 pass**。
- 全量测试：`npm test`（vm，Node v22.24.0）→ `tests 1761 / pass 1737 / fail 1 / skipped 13 / todo 10`（474.6s）；唯一 fail 为既有 `test/launcher-probe.test.mjs` 的 `pickHostExe` Windows 路径用例在 Linux 上因路径语义失败（同 v3.13.8 记录，非本轮回归）。
- main-city source 门禁（vm）：`node tools/gate/main-city.mjs --target source` → `GREEN / blockers=0 / warnings=0 / grade=A`；`--target workflows` 同 `GREEN / blockers=0 / warnings=0 / grade=A`。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → package smoke（含内嵌 `@twinsearth/dsh-layerfs@0.1.1` 检查）/ crash-safety / allow-list / main-city package 四项 PASS；产出 `dist/dsh-fang-3.13.20.tgz`（1,889,477 B，223 entries，sha256 `3a40300af80b8a2d84fac18f7712742e90a1d7b53b236d7a088720d277d98e1f`）；staged `package.json` 含 `version=3.13.20`、`engines.node=">=22"`、`engines.dsh=">=0.3.0-rc.1 <0.5.0"`、`bundledDependencies=["@twinsearth/dsh-layerfs"]`、`dsh.client.platform="web"`。
- 真实 profile 克隆隔离启动（未写真实 profile）：
  - 元主克隆补齐缺失顶层包（`copied` 含 `@openai/codex`、`@openai/codex-darwin-arm64`、`argparse`、`undici`、`js-yaml`、`@standard-schema/spec`、`@deepseek-ai/dsh-tool-subagent`、`@deepseek-ai/dsh-sdk-protocol`、`@deepseek-ai/cosmokit`、`@deepseek-ai/schemastery`、`@deepseek-ai/dsh-brand`、`@twinsearth/dsh-fang-web-entry`）并清理退役实验行后，`dsh --profile rt --port 18232 --no-open` 无 `Cannot find package`/`failed to import`，仅 `@deepseek-ai/dsh-subagent-codex@0.3.0-rc.5` 不兼容警告（旧包被 DSH 跳过）。
  - fork 克隆执行 heal（还原 14、链接 8）+ pnpm config（ok）+ experimental surface（18）+ compat（27 kept、0 dropped），`ai-prison` / `w2m` / `dsh-fang-web-entry` 存在；`dsh --profile fork --port 18233 --no-open` 无 warning/failed import。
- Electron asar 实测：`readOfficialBundleCatalog` 读到真实安装目录（18 个 experimental，retired 含 personalized/ralph/chat-import）；`officialExperimentalBundles()` 返回 18 个实际可用包。

## 已知边界

- 不改真实桌面 profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码。
- 真实 Harness 3.4.5 安装缺 `dsh-cua-macos` signed helper 时，CUA 功能不可用属于安装包缺件；本版避免 Fang 再自动启用退役 `dsh-cua-bundle`，真实环境仍需用户升级插件并重启后由 Fang 启动流程自动自愈。
- `@twinsearth/w2m-dsh-plugin`、`@openviking/dsh-memory-plugin` 等其他插件在 Harness 3.4.5 下的兼容跳过问题不在本轮源码范围。
- 全量测试中既有 `launcher-probe` Windows 路径用例在 Linux 上为平台假设失败（如出现，同 v3.13.8 记录）。