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
- main-city 门禁（vm）：`source` / `workflows` 均 `GREEN / blockers=0 / warnings=0 / grade=A`；`--target publish`（`--tag v3.13.22 --npm-latest 3.13.21`）全部通过。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → package smoke（含内嵌 `@twinsearth/dsh-layerfs@0.1.1`）/ crash-safety / allow-list / main-city package 四项 PASS；产出 `dist/dsh-fang-3.13.22.tgz`（1,891,984 B，223 entries，sha256 `aaebf30250ef99246408ee4fc62a76da64a8eb706e0b773cb3d775bb5663738f`）。

## 三方发布记录（2026-12-30）

- **GitHub Release / tag**：✅ annotated tag `v3.13.22`（object `3b50796051efc492440216f7c16aca6403aaab2c`，指向 commit `fe7ff66ca4a9a683a8f24378fe27b0509888a1a0`，分支 `reconcile/v3.12.3-main`）；Release id `504133614`，`https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.13.22` 已发布（2026-12-30T15:32:39Z），资产 3 个：`dsh-fang-3.13.22.tgz`（1,891,984 B，223 entries，sha256 `aaebf30250ef99246408ee4fc62a76da64a8eb706e0b773cb3d775bb5663738f`，与上传前本地构建 byte 一致）、`dsh-fang-3.13.22.tgz.sha256`（87 B，sha256 `fdb9e07048127d2288ff3018bc12f5f1e23d3187ff6b797c9bdd1c4a670c9e66`）、`manifest.json`（12,612 B，sha256 `efef9b576c1b7ab24bcb25cc13da161601a72da91308448ee8a416c10fdc53ce`）。
- **GitHub Packages**：✅ Release published 自动触发 `publish-github-packages.yml` run `52781698125`（event=release，headBranch `v3.13.22`，headSha `fe7ff66c`，success，2026-12-30T15:32:41Z–15:33:02Z）发布到 `npm.pkg.github.com`；版本 `3.13.22`（GitHub version id `1873905265`，创建于 2026-12-30T15:32:59Z），`dist-tags.latest=3.13.22`。已下载包核验：1,901,512 B / 223 entries / sha256 `eb0b509fcc87e898008b07fb49db254e1bcae99c3fb8763fb3cbb48808e6bef2`（npm publish 重打包，shasum `d10e5484ee535c4c2d46416c0776259696123a35`，integrity `sha512-Cqxn3zFUAbzVZf19OBnp/ztjOpoQmGenhVpvsUKX2LGq6BuSfT5kEP99adKnK8r4iFu4bSLnC3fckStuw/GKUw==`），223 个文件内容与本地构建/Release 资产逐文件 sha256 一致；`package.json` 为 `3.13.22`，`dsh.client.platform="web"`，`engines.dsh=">=0.3.0-rc.1 <0.5.0"`，含内嵌 `@twinsearth/dsh-layerfs@0.1.1`。
- **npm（registry.npmjs.org）**：✅ 已发布 — 通过 registry REST API `PUT` 提交 HTTP 202，轮询确认 `https://registry.npmjs.org/@twinsearth%2Ffang-dsh-plugin/3.13.22` 就绪（registry time `2026-12-30T15:55:04.112Z`）；`dist-tags.latest=3.13.22`，`fileCount=223`，unpackedSize 7,350,748 B，npm shasum `70c5c2ec9db5ab963c2df0e891c7af1ca65bae69`，integrity `sha512-MVUoSXfFWBZsncFAPyKQKcjBkZ92Gwe6yRR+UjDNST3Psozypu6ymjLmllROaxbg1nrp+DLZEAZn4L0URc9RTw==`；下载 npm tarball 核验 1,891,984 B / 223 entries，sha256 `aaebf30250ef99246408ee4fc62a76da64a8eb706e0b773cb3d775bb5663738f`，与本地构建及 GitHub Release 资产 byte 一致，且包含内嵌 `@twinsearth/dsh-layerfs@0.1.1` 与 EB-48 同步修复（`sourceDerived` / `profileSourceFingerprint` / `runtimeCaptureSignature` 内容哈希）。发布页：`https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.13.22`。
- **`@twinsearth/dsh-layerfs@0.1.1`**：不单独发布 npm；随 fang tarball 内置（`bundledDependencies` 路径 `node_modules/@twinsearth/dsh-layerfs/`）。

## 边界

- 不改真实 DSH profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
