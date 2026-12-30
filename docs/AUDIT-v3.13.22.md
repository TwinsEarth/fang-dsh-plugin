# AUDIT v3.13.22

- 日期：2026-12-30
- 基线：v3.13.21（发布文档提交 `247826e`，分支 `reconcile/v3.12.3-main`）
- 目标：修复用户报告的严重同步 Bug——分身 Web 与派生它的元主 Web 插件、版本、设置不一致；元主升级、更新插件、更改设置后分身不同步；按用户当次指定版本 `3.13.22` 完成三方发布

## 现场故障（EB-48，分身与元主不同步）

- 现象：分身 Web 安装的插件、版本、设置与元主 Web 不一致；元主 Web 升级、更新插件、更改设置后，分身不跟随更新。
- 真实 MacBook Air 只读取证（`/Users/twinsearth/.Scaffold/fang/desktop`，未写真实 profile）：
  - 元主源 `essences/essence-official-dev/merged/profile/package.json`：33 个精确版本依赖（fang `3.13.20`、w2m `3.13.6`、`ai-prison-dsh-plugin`、`timemachine-dsh-plugin`、`dsh-2xray` 等），24 个 bundles，存在 `settings/`。
  - 复现分身 `forks/task_my974a6tydnb/profiles/fang-my974a6tydnb`：`package.json` 仍是旧 seed 模板形态（fang/w2m `^3.13.1`、dsh-2xray `^1.0.1` 等范围），bundles 缺 `ai-prison-dsh-plugin`、`timemachine-dsh-plugin`、`dsh-agentos-bundle` 等；node_modules 实测 fang `3.13.9`、w2m `3.13.1`、dsh-2xray `1.0.1`、dsh-settings `0.3.7`、dsh-subagent-claude-code `0.2.0`。
  - 分身 forker 记录的 `template` 指向 `<fork-home>/templates/web-base` 干净模板；`audit.jsonl` 记录 `fork-created` 于 2026-12-30T13:26:00、`fork-config-reset` 于 13:27:56 与 13:28:57，无 `fork-source-surface-failed`。
  - 旧分身 `task_my5usbg0rvdk` 同样停在旧 seed 形态（w2m `^3.13.1`）。

## 根因

1. **变化检测不覆盖元主运行态**：`syncTaskOnOpen`/`resetForkConfig`/`createTask` 用 `meta.lastMergedFingerprint` 判定来源变化，该字段只记录冻结镜像树指纹；运行时捕获把插件、版本、settings 写入 `overlay/` 并重算 merged 后该指纹不变，导致 `changed` 恒为 false，旧进程直接 `openUrl`，既不重启也不重新 provision。
2. **运行态捕获签名不可靠**：`runtimeCaptureSignature` 只覆盖 `package.json`、`cordis.patch.yml` 的字符长度、`node_modules/.modules.yaml` mtime、`settings` 目录 mtime；原地修改已有 `settings/*.yaml` 不改目录 mtime，同长度 JSON/YAML 修改也不变，导致 `captureRuntimeProfileIntoEssence` 提前返回 `unchanged`，漏掉元主设置/插件变化。
3. **overlay settings 旧文件残留**：`EssenceManager.saveOverlay` 只写当前 `overlay.settings` 的 `<name>.yaml`，不删除已有旧 YAML 文件；设置在运行时被删除后旧文件仍被 `loadOverlay` 读回。
4. **restore 用干净模板覆盖来源元主**：`restoreTask` 先 `resetForkConfig` 从来源 merged 复制 package/patch/settings，但随后 `syncForkCoreMode(task,{force:true})` 的 stock 分支调用 `provision({ profileTemplate: templateDir(), cleanTemplate: true, nodeModulesSource: templateDir()/node_modules })`，用干净模板覆盖 package/patch、把 `rec.template` 设为干净模板，并用母体节点模块树重建分身。
5. **spawn 重放 + forkSeed 二次覆盖**：`forker.spawn` 先按 `rec.template`（干净模板）clone `package.json/cordis*.yml`，再 `applyForkExperimentalSurface` 重写 `official-exp-*` 为 `official-exp-<hash>`/`fork-exp-<hash>`（丢失原始 id/config），最后 `applyForkSeedToProfile` 无条件写回旧 `DEFAULT_FORK_SEED` 依赖（`^3.13.1`、`^1.0.1` 等）与 bundles，并用 hardlink 合入旧版本模块。

## 变更

- `src/lib/runtime-capture.mjs`：`runtimeCaptureSignature()` 改为 SHA-256 内容摘要，覆盖 `package.json`、`cordis.patch.yml`、`CAPTURED_AUX_FILES`（pnpm-lock/pnpm-workspace/.npmrc）、`node_modules/.modules.yaml` 内容+size+mtime、递归 `settings/**` 全部文件相对路径+内容。
- `src/lib/essence.mjs`：`saveOverlay` 写入当前 `overlay.settings` 前清理 settings 目录中已不在当前对象的旧 `.yaml`/`.yml` 文件。
- `src/plugins/forker.mjs`：`provision` 记录并持久化 `sourceDerived`（stock 且 `opts.sourceDerived === true`）与 `forkSeedDisabled`（`opts.disableForkSeed === true || opts.sourceDerived === true`）；`spawn` 在配置回放与配置锁后对 `sourceDerived` 分身执行 `enforceCoreUiEntries`；对 `sourceDerived`/`forkSeedDisabled` 分身跳过 `applyForkSeedToProfile`；对 `sourceDerived` 分身跳过 `applyForkExperimentalSurface`（记录 `{ok:true, skipped:'source-profile-authoritative'}`），保留来源 patch 原始 id/config。
- `src/plugins/orchestrator.mjs`：
  - 新增顶层 `profileSourceFingerprint(profileDir)`：对 merged profile 的 `package.json`、`cordis.patch.yml`、`cordis.yml`、pnpm 辅助文件、`node_modules/.modules.yaml`、递归 `settings/**` 内容、`node_modules` 顶层/`@scope` 包名+版本列表计算 SHA-256；无 `package.json` 返回 `''`。
  - `apply` 内新增 `sourceStateFingerprint(essenceId)`：优先 `profileSourceFingerprint(mergedProfileDir(id))`，失败回退 `meta.lastMergedFingerprint`。
  - `syncTaskOnOpen` 的 fingerprint、`resetForkConfig`/`createTask` 的 `task.configSourceFingerprint`、`importTask` 的 `configSourceFingerprint` 均改用 `sourceStateFingerprint(...)`，旧任务首次打开因指纹格式变化触发一次 restore 修复。
  - `syncForkCoreMode` stock 分支：来源 `essenceId` 的 merged `package.json` 存在时，以来源 merged profile 作为 `profileTemplate`，`cleanTemplate:false`，`nodeModulesSource` 指向来源 merged `node_modules`（缺失回退 `templateDir()/node_modules`），并传 `sourceDerived:true, disableForkSeed:true`；无来源 essence 的模板分身仍走 clean template 旧路径。
  - `createTask` 对 `sourceEssence` stock 模式传 `sourceDerived:true, disableForkSeed:true`，跳过 `applyOfficialExperimentalSurface`（记录 `{ok:true, skipped:'source-profile-authoritative'}`）。
  - `restoreTask` 对存在 `task.essenceId` 且 stock 模式跳过 `applyOfficialExperimentalSurface`。
- 版本钉：`package.json` → `3.13.22`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-48）、`docs/AUDIT-v3.13.22.md`、`docs/RELEASE-v3.13.22.md`。

## 验证

- 新增回归：
  - `test/orchestrator.test.mjs`：元主运行态更新插件版本、新增插件并原地修改 settings 后，打开分身触发重启并按来源元主重派；断言 merged 与 fork 的 `package.json`、bundles、settings 同步为新值。
  - `test/forker.test.mjs`：来源派生分身原样重放来源 merged profile，跳过 forkSeed，保留自定义实验行 `config`，不产生 `fork-exp-*`，`node_modules/@twinsearth/w2m-dsh-plugin` 版本与来源一致。
  - `test/runtime-capture.test.mjs`：同长度 `package.json` 修改与原地覆盖 `settings/general.yaml` 均改变签名。
  - `test/essence.test.mjs`：`saveOverlay` 清理过期 settings YAML。
- 定向测试（vm，Node v22.24.0）：
  - `test/runtime-capture.test.mjs` + `test/essence.test.mjs` → 38/38 pass。
  - `test/forker.test.mjs` + `test/fork-seed.test.mjs` → 37/37 pass。
  - `test/official-essence.test.mjs` + `test/essence-crud.test.mjs` + `test/open-fork-preflight.test.mjs` + `test/forker-profile-compat.test.mjs` + `test/fork-config-lock.test.mjs` + `test/core-ui-profile.test.mjs` + `test/client-essence-locks.test.mjs` → 33/33 pass。
  - `test/orchestrator.test.mjs` 新增同步用例 → 1/1 pass。
- 全量测试（vm，Node v22.24.0）：`npm test` → `tests 1766 / pass 1742 / fail 1 / skipped 13 / todo 10`（486.2s）；唯一 fail 为既有 `test/launcher-probe.test.mjs` 的 `pickHostExe` Windows 路径用例在 Linux 上的平台性失败，非本轮回归。
- main-city 门禁（vm）：`source` / `workflows` 均 `GREEN / blockers=0 / warnings=0 / grade=A`；`--target publish`（`--tag v3.13.22 --npm-latest 3.13.21`）通过。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → package smoke / crash-safety / allow-list / main-city package 四项 PASS；产出 `dist/dsh-fang-3.13.22.tgz`（1,891,984 B，223 entries，sha256 `aaebf30250ef99246408ee4fc62a76da64a8eb706e0b773cb3d775bb5663738f`）。
- 三方发布校验（GitHub Release / GitHub Packages / npm）记录见 `docs/RELEASE-v3.13.22.md`。

## 已知边界

- 修复范围限定为存在 `essenceId` 的来源元主派生分身（stock 模式）；无 `essenceId` 的 template/blank 分身保留原有 clean template + forkSeed 路径。
- 未修改真实 MacBook Air 上的 DSH profile 与已安装插件目录；真实设备升级验证需用户安装 `3.13.22` 后进行。
