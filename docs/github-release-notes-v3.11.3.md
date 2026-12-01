## v3.11.3 — 三平台修复：替身包不再穿透母 profile

### 修复

- **写桩前先断链**：`@deepseek-ai` scope 在分身 profile 里可能是指向母 profile 的 symlink / Junction。v3.11.3 先 `lstat`，是链接就断链并建 fork 自己的真实目录；原有 `cosmokit`、`schemastery` 等真包以逐项链接/复制保留。
- **stock 无 reprovision 也清理**：`syncForkCoreMode(stock)` 在早退判断之前，对母 profile 与分身 profile 各跑一次 `pruneAliasStubs()`；即使 `desired === current === stock && !force` 也先清掉 `0.0.0-fang-alias`。
- **替身包 default 导出**：有 default 的模块生成 `export { default } from …`；无 default 的库才回退命名空间导出。坏桩最多不可用，不再变成 `invalid plugin` 炸启动。
- **subagent 兼容检测**：`fangctl doctor` 新增 `alias-stubs` / `subagent-compat`；识别 `dsh-tool-subagent@0.2.1-rc.5` 与 dsh `0.2.2-rc.5` 代际差，并给出 `pnpm add @deepseek-ai/dsh-subagent-claude-code@0.2.2-rc.5 @deepseek-ai/dsh-subagent-codex@0.2.2-rc.5`。不自动改 profile。

### 证据

- macOS：母 profile 14 个替身包（6 核心 + 8 库）已移入 `~/.dsh/_trash/alias-stubs-20261201/`；真 profile 模块树复跑 `dsh web` 正常。
- Windows TOFUTURE：71 个替身包已隔离到 `.alias-quarantine-desktop-20261201-001055`；当前 profile 的 `@deepseek-ai` 只剩真包。
- 定向测试 56/56 + stock 控制流 1/1；全量与构建结果见 Release 正文。

**完整安装/升级**：`npm install @twinsearth/fang-dsh-plugin@3.11.3`

**注意**：本版不会自动清理你的真实 profile，也不会自动升级 subagent 依赖；请先运行 `node node_modules/@twinsearth/fang-dsh-plugin/tools/fangctl.mjs doctor --profile desktop`，按报告处理。
