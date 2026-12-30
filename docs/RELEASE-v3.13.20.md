# RELEASE v3.13.20

## 主题

按用户当次指定版本 `3.13.20` 完成三方发布：在已发布 npm `3.13.9` 的基础上，包含 v3.13.9 的 `DSH_PLATFORM_VERSION` 继承修复与 `engines.dsh` 保留修复，并修复 TwinsEarth Harness 3.4.5 beta / 官方 DSH v0.4.0-rc.2 下 EB-46 七项现场故障。

## 变更

- `src/lib/profile-compat.mjs`：`stockCoreRoots()` 同时返回 `app.asar/dsh/node_modules` 与 `app.asar/node_modules`；新增 `readOfficialBundleCatalog()` / `officialExperimentalBundles()` 动态读取官方实验/退役 bundle 目录。
- `src/lib/essence.mjs` / `src/plugins/orchestrator.mjs` / `src/plugins/forker.mjs`：不再回灌退役 bundle，清理旧 `official-exp-*` 行；发现旧 `dsh-cua-bundle` 时还原 `ui-cua.config.enabled=false`。
- `src/plugins/forker.mjs`：stock 分身新增 `healIgnoredProfileModules()`（还原 `.ignored` 包、补齐/链接缺失顶层包）与 `ensureForkPnpmConfig()`（写入 hoisted / `autoInstallPeers: false` 等 pnpm 配置）；保留 `DSH_PLATFORM_VERSION` 白名单继承。
- `src/plugins/orchestrator.mjs`：`syncProfileModulesFromMother()` 枚举母体 `node_modules` 全部顶层包与 scope 子包，修复元主 Web 缺包崩溃。
- `src/lib/rule-registry.mjs`：`parseYamlSubset` 支持 `- { ...多行 JSON... }` flow 序列项。
- 版本钉：`package.json` → `3.13.20`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-46）、`docs/AUDIT-v3.13.20.md`、`docs/RELEASE-v3.13.20.md`。

## 验证

- 定向回归：252/252 pass。
- 全量测试（vm，Node v22.24.0）：`tests 1761 / pass 1737 / fail 1 / skipped 13 / todo 10`（474.6s）；唯一 fail 为既有 `launcher-probe` Windows 路径用例在 Linux 的平台性失败。
- main-city source 门禁（vm）：`GREEN / blockers=0 / warnings=0 / grade=A`；workflows 门禁同 GREEN。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → 四项 PASS；`dist/dsh-fang-3.13.20.tgz`（1,889,477 B，223 entries，sha256 `3a40300af80b8a2d84fac18f7712742e90a1d7b53b236d7a088720d277d98e1f`）。
- 真实 Harness 3.4.5 beta / DSH 0.4.0-rc.2 隔离克隆验证：元主与 fork 克隆启动无 `Cannot find package` / `failed to import`；未改写真实 profile。

## 三方发布记录（2026-12-30）

- **GitHub Release / tag**：✅ annotated tag `v3.13.20`（commit `abc229795c01463067867ea9a89eb56a782c5a25`，分支 `reconcile/v3.12.3-main`）；Release id `503232962`，`https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.13.20` 已发布，资产 3 个：`dsh-fang-3.13.20.tgz`（1,889,477 B，223 entries，sha256 `3a40300af80b8a2d84fac18f7712742e90a1d7b53b236d7a088720d277d98e1f`，与上传前本地构建 byte 一致）、`dsh-fang-3.13.20.tgz.sha256`（87 B）、`manifest.json`（12,612 B）。
- **GitHub Packages**：✅ Release published 自动触发 `publish-github-packages.yml` run `52647669171`（event=release，headBranch `v3.13.20`，headSha `abc2297`，success，2026-12-30T00:39:34Z–00:39:52Z）发布到 `npm.pkg.github.com`；版本 `3.13.20`（GitHub version id `1869776240`，创建于 2026-12-30T00:39:49Z），`dist-tags.latest=3.13.20`。已下载包核验：1,898,829 B / 223 entries / sha256 `723017a7c9da7d9467ca2d2a634ebfd1ebc73493d9c766766bc37a8ab38621b3`（npm publish 重打包，shasum `335c61b99e6eefc489a66633634577bba900cefe`），223 个文件内容与本地构建/Release 资产逐文件 sha256 一致；`package.json` 为 `3.13.20`，`dsh.client.platform="web"`，`engines.dsh=">=0.3.0-rc.1 <0.5.0"`，含内嵌 `@twinsearth/dsh-layerfs@0.1.1`。
- **npm（registry.npmjs.org）**：✅ 已发布 — 通过 registry REST API `PUT` 提交 HTTP 202，轮询确认 `https://registry.npmjs.org/@twinsearth%2Ffang-dsh-plugin/3.13.20` 就绪（registry time `2026-12-30T00:48:00.485Z`）；`dist-tags.latest=3.13.20`，`fileCount=223`，unpackedSize 7,341,912 B，npm shasum `8e4b12856cb3d46a97c6ab01390aac349bbe617a`，integrity `sha512-lPu6idREWO2F8VnOb1Od781pVJZ9w/++Z3bBEOINaSzsdYL+LG9GNcmFcaVx9K2RLZ5MNIwlvdoVyntFUg8CEw==`；下载 npm tarball 核验 1,889,477 B / 223 entries，sha256 `3a40300af80b8a2d84fac18f7712742e90a1d7b53b236d7a088720d277d98e1f`，与本地构建及 GitHub Release 资产 byte 一致，且包含内嵌 `@twinsearth/dsh-layerfs@0.1.1`。发布页：`https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.13.20`。
- **`@twinsearth/dsh-layerfs@0.1.1`**：不单独发布 npm；随 fang tarball 内置（`bundledDependencies` 路径 `node_modules/@twinsearth/dsh-layerfs/`，npm/GitHub Packages 同一内容自带）。

## 边界

- 不改真实 DSH profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。