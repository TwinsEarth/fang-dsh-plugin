# RELEASE v3.11.3

## 主题

彻底修复加速核替身包穿透母 profile 导致的 DSH 启动崩溃：macOS、Windows、Linux 走同一套修法；并处理 `@deepseek-ai/dsh-tool-subagent@0.2.1-rc.5` 与 dsh `0.2.2-rc.5` 不兼容造成的 3 行自动禁用告警。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.11.3` |
| tarball | `dist/dsh-fang-3.11.3.tgz` |
| 大小 | 992377 bytes |
| 条目数 | 213 |
| sha256 | `22714166d18a5ad2b84ab5741b5bac1c21eaacf611026bbca3f17b80afd56804` |
| manifest | `dist/manifest.json` |
| preflight | `dist/preflight.json`（GREEN） |

## 三项崩溃根因修复

### 1. 写替身包前物化 `@deepseek-ai` 目录

旧实现直接把 `0.0.0-fang-alias` 桩写进 `profile/node_modules/@deepseek-ai`。在分身/母 profile 共享目录链接时（macOS symlink、Windows NTFS Junction），写入会穿透到母 profile；母 profile 下次以 stock 核启动时，6 个核心插件行加载到命名空间对象桩，Cordis 报 `invalid plugin, expect function or object with an "apply" method, received object`，49 个插件 pending，最终 `startup failed: 2 required plugins did not activate`、Host exit 1。

修复：

- `ensureRealDirectory(dirPath, { preserveEntries })`：`lstat` 发现 symlink/junction 时先 `unlink`（Windows 回退 `rmdir`），再建真实目录。
- `preserveEntries:true` 时，把链接目标里的真实条目恢复到新目录：普通包目录用 junction/dir symlink，文件复制；`@deepseek-ai` 作用域按包子项逐个恢复；`0.0.0-fang-alias` 桩一律不恢复。
- `writeAliasStubs()` 在写任何桩前对 `profileNodeModules/@deepseek-ai` 执行一次，写每个 stub 根目录前再执行一次；失败返回 `alias-scope-not-real` / `alias-stub-not-real`，不落盘。
- `writeAcceleratedForkProfile()` 创建 `profile/node_modules` 后先执行一次，旧整树 junction 先断链，失败返回 `profile-node-modules-not-real`。

### 2. `syncForkCoreMode(stock)` 即使不 reprovision 也 prune 母 profile

旧实现只在真正 reprovision 时清理替身包；`desired === current === 'stock' && !force` 直接 return，上一次加速分身写进母 profile 的桩会一直留到下次启动才炸。

修复：

- 新增 `pruneStockCoreAliasStubs(profileDir, reason)`，只调用既有 `pruneAliasStubs()`（仅删 `version === 0.0.0-fang-alias`），有删除时审计 `fang/fork-core-alias-pruned`。
- `syncForkCoreMode()` 在算出 `desired/current` 后、早退判断之前，只要 `desired === 'stock'`，对母 profile（`templateDir()`）与分身 profile（`task.homeDir/profiles/<profile>`）各清理一次。

### 3. 替身包改为条件式 `export { default } from …`

旧实现无条件 `import * as NS` + `export default NS`，核心插件行拿到的是命名空间对象，不是 Cordis 期望的 function / 带 `apply` 的 object。

修复：

- `hasDefaultExport(file)` 检测加速入口是否有真实 `default`。
- 有 `default`：生成 `export { default } from "<target>"` + `export * from "<target>"`。
- 无 `default`：保留命名空间兜底。
- 已核实 8 个核心模块有 `default`：`dsh-llm`、`dsh-session`、`dsh-agent`、`dsh-tools`、`dsh-system-prompt`、`dsh-user-approval`、`dsh-attachment`、`dsh-subprocess`；6 个无 `default`：`dsh-scope`、`dsh-brand`、`dsh-mcp-client`、`dsh-skill-filesystem`、`dsh-timeout`、`dsh-typert-protocol`。

## 遗留项：subagent 0.2.1-rc.5 / dsh 0.2.2-rc.5 不兼容

- 该不兼容只产生告警，不是本次崩溃原因；被自动禁用的 3 行为 `subagent-model-selection-settings`、`tool-subagent`、`tool-subagent-fork`。
- `tools/release/profile-diagnostics.mjs` 新增 `inspectSubagentCompat()`：stock 安装读不到 core 版本时，按已知组合 `0.2.1-rc.5 → 0.2.2-rc.5` 推断代际差；输出建议命令：
  `pnpm add @deepseek-ai/dsh-subagent-claude-code@0.2.2-rc.5 @deepseek-ai/dsh-subagent-codex@0.2.2-rc.5`
- `fangctl doctor` 新增 `alias-stubs`、`subagent-compat` 两项只读检查；不在 doctor 中自动改 profile。

## 门禁

- 语法：`node --check` 全部通过。
- 定向：`accelerated-alias` 17/17、`forker-accelerated-sync` 3/3、`profile-diagnostics` 5/5、`orchestrator` stock 清理 1/1。
- 全量：**1681 pass / 0 fail / 13 skip**（217.0s）
- e2e：**126/126**（5.7s，macOS 真机 `/tmp/dsh-cli`）
- allow-list：routes=130 / findings=0；preflight GREEN。

## 三平台等效性

| 平台 | 链接类型 | 修复是否覆盖 |
| --- | --- | --- |
| macOS | POSIX symlink | `lstat` + `unlink`，`preserveEntries` 恢复真实包 |
| Windows | NTFS Junction | `lstat` + `unlink`，失败回退 `rmdir`（只删链接） |
| Linux | POSIX symlink | 与 macOS 同路径 |

Windows 现场证据：`C:\Users\<user>\.dsh\profiles\.alias-quarantine-desktop-20261201-001055` 曾隔离 71 个 `0.0.0-fang-alias` 替身包，含 5 个核心插件行；本次修法直接覆盖该场景，不依赖平台分支。

## 风险与边界

- 不修改用户 DSH profile、不热加载宿主、不重启宿主；`pruneAliasStubs` 只在 fang 自己的 `syncForkCoreMode(stock)` 路径发生。
- 不升级/降级用户 profile 里的 subagent 依赖；只报告建议命令。
- 不改变加速核 3.5.0 包内容、1 GiB 体积门禁与 fail-closed 语义。
- `ensureRealDirectory` 断链时会恢复真实包；若链接目标本身不可读，则返回失败，不写入任何桩。

## 回滚锚点

- 上一稳定发布：v3.11.2（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.11.2.tgz` 重新部署；已清理的替身包不恢复（它们本来就是错误产物）。

## 资产

（发布后回填）
