# RELEASE v3.11.3

## 主题

三平台修复加速内核替身包穿透母 profile：`@deepseek-ai` scope 断链物化、`syncForkCoreMode(stock)` 无 reprovision 也清理、替身包改用 `export { default } from …`；同时给 `subagent` 0.2.1/0.2.2 代际差补只读检测与升级命令。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.11.3` |
| tarball | `dist/dsh-fang-3.11.3.tgz` |
| 大小 | 977173 bytes |
| 条目数 | 213 |
| sha256 | `85e6719471f4ebafedd473f3f85a9b95a10828e55453089bedc5ea4ea46de86c` |
| manifest | `dist/manifest.json` |
| preflight | `dist/preflight.json`（GREEN） |

## 修复

### 1. 写替身包前先物化 `@deepseek-ai` scope

- `src/lib/accelerated-fork.mjs` 新增 `ensureRealDirectory()`：`lstat` 判断 `profile/node_modules/@deepseek-ai`；若是指向母 profile 的 symlink（POSIX）或 Junction（Windows），先断链，再建 fork 自己的真实目录。
- `preserveEntries:true` 将原有非替身包（如 `cosmokit`、`schemastery`）以逐项链接/复制保留，fork 仍能解析真包。
- `writeAliasStubs()` 对每个 stub 根目录再检查一次；命中同名链接先断链再写。
- `writeAcceleratedForkProfile()` 对旧 profile 的整棵 `node_modules` Junction 同样先断链，避免 fang junction、插件复制、替身包写入穿透。

### 2. stock 模式无 reprovision 也清理母 profile

- `src/plugins/orchestrator.mjs` 新增 `pruneStockCoreAliasStubs()`。
- `syncForkCoreMode()` 在计算 `desired/current` 后、早退判断之前，只要 `desired === 'stock'`，就对母 profile（`templateDir()`）与分身 profile 各执行一次 `pruneAliasStubs()`。
- 即使 `desired === current === stock && !force` 直接返回，也会先清掉 `0.0.0-fang-alias`；有删除时写审计 `fang/fork-core-alias-pruned`。

### 3. 替身包条件式 default 导出

- 目标模块有 `export default`：生成 `export { default } from …` + `export * from …`，Cordis 拿到真实插件对象。
- 目标无 default（`dsh-scope`、`dsh-brand`、`dsh-mcp-client`、`dsh-skill-filesystem`、`dsh-timeout`、`dsh-typert-protocol`）：回退 `import * as NS` + `export default NS`，避免 `export { default }` 的 ESM link 错误。
- 坏桩最多不可用，不再变成 `invalid plugin … received object` 炸启动。

### 4. subagent 兼容项只读检测

- 新增 `tools/release/profile-diagnostics.mjs`；`fangctl doctor` 增加 `alias-stubs` 与 `subagent-compat`。
- 识别 `@deepseek-ai/dsh-tool-subagent@0.2.1-rc.5` 与 dsh `0.2.2-rc.5` 的代际差；stock 安装读不到 core 版本时按已知组合推断。
- 给出 `pnpm add @deepseek-ai/dsh-subagent-claude-code@0.2.2-rc.5 @deepseek-ai/dsh-subagent-codex@0.2.2-rc.5`；**不自动修改 profile**。

## 三平台状态（2026-12-01 复核）

| 平台 | 事故证据 | 当前状态 |
|---|---|---|
| macOS MacMini | 母 profile 14 个 `0.0.0-fang-alias`，12-01 18:47 写入、18:48 崩溃 | 14 个已移入 `~/.dsh/_trash/alias-stubs-20261201/`；真 profile 模块树复跑 `dsh web` 正常 |
| Windows TOFUTURE | 71 个替身包，11-30 23:49 写入、12-01 00:10 隔离；含 5 个核心插件行 | 已隔离到 `.alias-quarantine-desktop-20261201-001055`；当前 `@deepseek-ai` 只剩 `cosmokit`、`schemastery` |
| Windows HSD | 装 fang 但无 forks 目录 | 无 `@deepseek-ai` 目录，未受影响 |
| Linux 云主机 | 无 DSH desktop profile | 暂无实例；POSIX symlink 机制同 macOS |

## 门禁

- 定向：`56/56 pass`（alias / forker-sync / profile-diagnostics / kernel / plugins-shape / role-extensions）
- stock autostart 控制流：`1/1 pass`
- 全量：**1691 pass / 0 fail / 3 skip**（`dist/preflight.json`，696.3s）
- e2e：**126/126**（91.6s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：grade=A / blockers=0
- 构建：`dist/dsh-fang-3.11.3.tgz`，977173 bytes / 213 entries，sha256 `85e67194...de86c`；package smoke / crash-safety / allow-list / main-city package 均 PASS

## 资产

- npm：`待发布`
- GitHub Release：`待发布`
- 本地交付：`E:\DBH\Fang-v3.11.3`（待生成）

## 使用

```powershell
npm install @twinsearth/fang-dsh-plugin@3.11.3
node node_modules/@twinsearth/fang-dsh-plugin/tools/fangctl.mjs doctor --profile desktop
```

`doctor` 的 `alias-stubs` 必须 PASS；若 `subagent-compat` FAIL，按输出命令在 profile 内升级两个 provider 包（本版不代执行）。

## 风险与边界

- 未修改任何真实 DSH profile；Mac 的 14 个替身包清理与 subagent 依赖升级均需用户另行明确授权。
- 未热加载/热替换 DSH；本版只做 npm / GitHub Release / 本地三方发布。
- 不改变加速核 3.5.0 包内容、1 GiB 体积门禁与 fail-closed 语义。

## 回滚锚点

- 上一稳定发布：v3.11.2（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.11.2.tgz` 重新部署；不删除 `~/.dsh/fang/accel` 现有 3.5.0 安装与用户数据。
