# RELEASE v3.13.23

## 主题

按用户当次指定版本 `3.13.23` 完成三方发布：修复 Windows 分身启动后 `fs.watch` EPERM 未被捕获杀死进程，以及由此引发的「前端不可用 / fork-health-endpoint-unavailable / Safe Mode」连锁故障（EB-49）。

## 变更

- `src/lib/rule-registry.mjs`：`watchRuleConfigFiles()` 为文件 watcher 与目录回退 watcher 统一挂 `error` 监听，出错时告警、关闭并移除该 watcher，保留已加载规则。
- `src/lib/watch-guard.mjs`：支持后补 logger，无 logger 时降级告警写到 stderr。
- `src/plugins/orchestrator.mjs`：`installWatchGuard()` 默认启用（仅 `DSH_FANG_WATCH_GUARD=0` 关闭），模块加载阶段提前安装，`apply()` 时补挂 `ctx.logger`。
- `test/rule-config.test.mjs`：新增 `watchRuleConfigFiles` watcher `error(EPERM)` 回归用例。
- 版本钉：`package.json` → `3.13.23`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-49）、`docs/AUDIT-v3.13.23.md`、`docs/RELEASE-v3.13.23.md`。

## 验证

- 定向回归：`rule-config` + `watch-guard` 39/39 pass；加入版本钉测试后 5 个测试文件 70/70 pass。
- 全量测试（vm，Node v22.24.0）：`tests 1767 / pass 1743 / fail 1 / skipped 13 / todo 10`（489.5s）；唯一 fail 为既有 `test/launcher-probe.test.mjs` 的 `pickHostExe` Windows 路径用例在 Linux 上的平台性失败。
- main-city 门禁（vm）：`source` / `workflows` / `publish`（`--tag v3.13.23 --npm-latest 3.13.22`）均通过，blockers=0 / warnings=0 / grade=A（source 46 checks，publish 20 checks）。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` exit 0，四项检查 PASS；`dist/dsh-fang-3.13.23.tgz` 1,892,591 B / 223 entries / sha256 `03d0bb16df5fab0e8453e4cf31753cdf476d3a709a257d8c860efa8c1ab2ddbf`；`dsh-fang-3.13.23.tgz.sha256` sha256 `e68747085246d1e60a246581979d22f5304b43ae5b409b34c5fc93287df53ab1`；`manifest.json` sha256 `6363675b8eb36f507b67e312a8460dfb419b8bc8fd487cd6ce2851922a846fe5`。

## 三方发布记录（2026-12-31）

- **GitHub Release / tag**：✅ annotated tag `v3.13.23` 指向代码提交 `961383cc22696f871994bb88668d858b8f9eb1ad`（tag 对象 `0e8808ecb0ee9b5e38e7980abe2edc78dcc89acc`），Release id `504247316`（`https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.13.23`，draft=false，prerelease=false），3 个资产齐备并由 API digest 核验：`dsh-fang-3.13.23.tgz` 1,892,591 B sha256 `03d0bb16...1ab2ddbf`、`dsh-fang-3.13.23.tgz.sha256` 87 B sha256 `e6874708...df53ab1`、`manifest.json` 12,612 B sha256 `6363675b...2a846fe5`。tag push 触发的 `release.yml` run `52798442943` 仍按既有模式在 guard/build（Windows self-hosted runner 离线）失败，不影响手工 Release 资产。
- **GitHub Packages**：✅ Release published 自动触发 `publish-github-packages.yml` run `52798476658`（event=release，headBranch `v3.13.23`，headSha `961383cc`，success，2026-12-30T17:05:28Z–17:05:46Z）发布到 `npm.pkg.github.com`；`dist-tags.latest=3.13.23`，shasum `06b30640901a6239d519302fab090bad30fdecd0`。下载包核验：1,902,087 B / 223 entries / sha256 `ea3ba7dee9c080a5bf9e0f9af57851663c8dbf3faa7ba08ed6e1708e25125f14`（GitHub Packages 重打包），223 个文件内容与本地构建/Release 资产逐文件 sha256 一致；`package.json` 为 `3.13.23`，`dsh.client.platform="web"`，`engines.dsh=">=0.3.0-rc.1 <0.5.0"`。
- **npm（registry.npmjs.org）**：✅ 已发布 — 通过 registry REST API `PUT` 提交 HTTP 202，轮询确认 `https://registry.npmjs.org/@twinsearth%2Ffang-dsh-plugin/3.13.23` 就绪（registry time `2026-12-30T17:17:27.033Z`）；`dist-tags.latest=3.13.23`，`fileCount=223`，unpackedSize 7,352,124 B，npm shasum `106c4c245d1cc15ff856e3bcbd5902c222047b0d`，integrity `sha512-OlolXe3vWv0M+KUglj7Kqg9FZMK2rVQVnvLehN1ZohuerRvn+czhyqp2Sg04/WHr2PjUwiMpaCDZaHimah3rug==`；下载 npm tarball 核验 1,892,591 B / 223 entries，sha256 `03d0bb16df5fab0e8453e4cf31753cdf476d3a709a257d8c860efa8c1ab2ddbf`，与本地构建及 GitHub Release 资产 byte 一致，含 `@twinsearth/dsh-layerfs@0.1.1` 内嵌依赖与 EB-49 修复（`src/lib/rule-registry.mjs` watcher error 监听、`src/plugins/orchestrator.mjs` guard 默认启用）。发布页：`https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.13.23`。

## 边界

- 不改真实 DSH profile、`D:\ToFuture\FangData` 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
