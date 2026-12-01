# AUDIT v3.11.3

## 范围

- 修复加速核替身包（`0.0.0-fang-alias`）穿透母 profile 导致 DSH 启动崩溃。
- `syncForkCoreMode(stock)` 即使不 reprovision 也清理母/分身 profile 的替身包。
- 替身包改用条件式 `export { default } from …`，避免命名空间对象被 Cordis 判为非法插件。
- 处理 `dsh-tool-subagent 0.2.1-rc.5` / dsh `0.2.2-rc.5` 代际不兼容的 3 行自动禁用告警（只读诊断 + 建议命令）。

## 根因证据

- macOS：14 个替身包被写入母 profile；6 个核心插件行（`dsh-llm`、`dsh-session`、`dsh-agent`、`dsh-tools`、`dsh-system-prompt`、`dsh-user-approval`）加载到 `export default NS` 的命名空间对象，Cordis 报 `invalid plugin, expect function or object with an "apply" method, received object`；49 插件 pending；`startup failed: 2 required plugins did not activate`，Host exit 1。
- Windows：`C:\Users\<user>\.dsh\profiles\.alias-quarantine-desktop-20261201-001055` 隔离了 71 个替身包（2026-11-30 23:49 写入、12-01 00:10 隔离），含 5 个核心插件行；证明不是 macOS 独有，NTFS Junction 与 POSIX symlink 穿透语义相同。
- 隔离镜像复现：带 14 个桩必崩；剔除后正常启动。

## 代码审计

| 文件 | 变更 | 风险 |
| --- | --- | --- |
| `src/lib/accelerated-fork.mjs` | `samePath`、`removeDirectoryLink`、`ensureRealDirectory`、`hasDefaultExport`；`writeAliasStubs` 先物化 scope/stub；`writeAcceleratedForkProfile` 先物化 `node_modules` | 断链会短暂移除链接；失败即返回错误、不写桩；`preserveEntries` 恢复真实包，避免误删 `cosmokit`/`schemastery` |
| `src/plugins/orchestrator.mjs` | `pruneStockCoreAliasStubs`；`syncForkCoreMode` 在早退前按 `desired === 'stock'` 清理母/分身 | 只删 `version === 0.0.0-fang-alias`；真实包不受影响；审计可选失败不阻塞 |
| `tools/release/profile-diagnostics.mjs` | 新增只读诊断 | 不写 profile；只读 package.json |
| `tools/fangctl.mjs` | doctor 增加 `alias-stubs`、`subagent-compat` | 只读；失败只影响 doctor 输出 |

## 测试矩阵

| 测试文件 | 覆盖 | 结果 |
| --- | --- | --- |
| `test/accelerated-alias.test.mjs` | default 导出、scope junction 防穿透、整树 junction 防穿透 | 17/17 pass |
| `test/forker-accelerated-sync.test.mjs` | 加速分身同步、无加速树显式失败、minimal | 3/3 pass |
| `test/profile-diagnostics.test.mjs` | alias 识别、0.2.1/0.2.2 代际差、推断、同代、未安装 | 5/5 pass |
| `test/orchestrator.test.mjs` | stock autostart 无 reprovision 仍清理 | 1/1 pass |
| 全量 | `node --test` | 1681 pass / 0 fail / 13 skip（217.0s） |
| e2e | `npm run acceptance` | 126/126（5.7s） |

## 三平台

| 平台 | 链接类型 | 覆盖 |
| --- | --- | --- |
| macOS | POSIX symlink | 是（`lstat` + `unlink` + 恢复） |
| Windows | NTFS Junction | 是（`lstat` + `unlink`，失败 `rmdir`） |
| Linux | POSIX symlink | 是（同 macOS） |

本轮在 macOS 实机执行测试与构建；Windows/Linux 由同一份 ESM 代码与单测覆盖，未在各平台真机跑完整 DSH 切换（见“剩余风险”）。

## 剩余风险

- 未在 Windows/Linux 真机做完整 `stock ↔ accelerated` 切换复现；单测覆盖链接类型语义，但不等同于真实宿主。
- `ensureRealDirectory` 在 Windows 上若 `unlink`/`rmdir` 都失败，会返回 `unlink-failed`，不写入桩；需要用户手工处理占用。
- `inspectSubagentCompat` 对未知新版本组合只按三段版本比较，可能把兼容的新补丁判为不兼容；只输出告警，不自动改 profile。

## 回滚

- 代码回滚：`git revert` 本版 commit；`dist/dsh-fang-3.11.2.tgz` 可直接重装。
- 数据回滚：已删除的替身包不恢复；真实包由 `preserveEntries` 保留。
