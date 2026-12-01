# AUDIT v3.11.3

- 日期：2026-12-01
- 基线：v3.11.2
- 目标：v3.11.3

## 范围（本版改了什么，逐项可核对）

- `src/lib/accelerated-fork.mjs`
  - 新增 `samePath()` / `removeDirectoryLink()` / `ensureRealDirectory()`；`ensureRealDirectory(dir, {preserveEntries})` 断链后可保留非桩条目。
  - 新增 `hasDefaultExport()`。
  - `writeAliasStubs()` 写前断链 `@deepseek-ai` scope，逐 stub 根目录再断链；有 default 用 `export { default } from`，无 default 回退命名空间。
  - `writeAcceleratedForkProfile()` 创建 `profileDir/node_modules` 后先 `ensureRealDirectory(moduleDir)`，旧整树 Junction 先断链。
- `src/plugins/orchestrator.mjs`
  - 新增 `pruneStockCoreAliasStubs(profileDir, reason)`；有删除时写 `fang/fork-core-alias-pruned`。
  - `syncForkCoreMode()` 在 `desired === 'stock'` 时、早退判断之前清理母 profile 与分身 profile。
- `tools/release/profile-diagnostics.mjs`（新增）
  - `findAliasStubs()` 只认 `0.0.0-fang-alias`。
  - `inspectSubagentCompat()` 识别 0.2.1/0.2.2 代际差与已知 `0.2.1-rc.5` 组合，给 `pnpm add` 命令；只读。
- `tools/fangctl.mjs`
  - `doctor` 新增 `alias-stubs`、`subagent-compat`。
- 测试
  - `test/accelerated-alias.test.mjs`：scope 断链、sentinel 真包保留、root default 对象、条件式 stub。
  - `test/forker-accelerated-sync.test.mjs`：整树 `node_modules` Junction 防穿透。
  - `test/orchestrator.test.mjs`：stock autostart 无 reprovision 仍 prune 母 profile。
  - `test/profile-diagnostics.test.mjs`：alias 识别、代际差、已知组合推断、同代通过、未安装静默。
- 文档
  - `docs/ERROR-BOOK.md`：红线清单 R1–R5，EB-34–EB-37。
  - `docs/CHANGELOG.md`、`docs/RELEASES.md`、`docs/ACCELERATED-FORK.md`、`docs/RELEASE-v3.11.3.md`、`docs/github-release-notes-v3.11.3.md`。

## 验证（粘贴真实数字，不写“已测试”）

- 定向 6 文件：**56/56 pass / 0 fail / 0 skip**（`E:\DBH\_fang3113_targeted.log`）
- stock autostart 控制流：**1/1 pass**
- `node --check`：8 个改动文件全部 OK
- 全量测试：**1691 pass / 0 fail / 3 skip**（696.3s，`dist/preflight.json`）
- e2e：**126/126**（91.6s）
- allow-list：routes=130 / findings=0
- 路由契约 / 插件行数：130 / 16
- preflight：**GREEN**（`E:\DBH\_fang3113_build.log` / `E:\DBH\_fang3113_acceptance2.log`）

## 三平台复核

| 平台 | 证据 | 当前状态 |
|---|---|---|
| macOS MacMini | 母 profile 14 个 `0.0.0-fang-alias`，12-01 18:47 写入 | 已移入 `~/.dsh/_trash/alias-stubs-20261201/`；真 profile 模块树复跑 `dsh web` 正常 |
| Windows TOFUTURE | 71 个替身包，11-30 23:49 写入 | 已隔离到 `.alias-quarantine-desktop-20261201-001055`；当前 `@deepseek-ai` 只剩 `cosmokit`、`schemastery` |
| Windows HSD | 无 forks 目录 | 无 `@deepseek-ai`，未受影响 |
| Linux 云主机 | 无 desktop profile | 暂无实例；POSIX 机制同 macOS |

## 风险与边界

- 未修改任何真实 DSH profile；Mac 的 14 个替身包清理、`cordis.patch.yml` 恢复、subagent 依赖升级均需用户另行明确授权。
- 未热加载/热替换 DSH；本版只做 npm / GitHub Release / 本地交付。
- `preserveEntries` 对原有非桩包采用逐项链接/复制；若链接目标后续被删除，fork 该包会不可解析，属预期（母 profile 本身已丢包）。
- `fangctl doctor` 的 `subagent-compat` 只读；升级命令需用户在 profile 内执行，宿主运行时禁止改 profile。

## 回滚演练

- 触发方式：安装 v3.11.3 后若出现 fork profile 构建失败、`alias-scope-*` / `alias-stub-*` 错误，停止使用该 tarball，回退 v3.11.2。
- 恢复耗时：约 1 分钟（npm 重新安装上一版 + 重开分身）。
- 证据：`dist/preflight.json` / `tools/e2e.mjs` 输出 / `E:\DBH\_fang3113_acceptance.log`。
