# v3.11.3 — 修复加速核替身包穿透母 profile 导致的 DSH 启动崩溃

## 修复

- **写替身包前先物化 `@deepseek-ai` 目录**：macOS symlink / Windows Junction 都先断链，再建真实目录；`preserveEntries` 把真实包（`cosmokit`、`schemastery` 等）恢复到新目录，绝不写穿母 profile。
- **`syncForkCoreMode(stock)` 即使不 reprovision 也清理**：在早退判断之前，对母 profile 与分身 profile 各执行一次 `pruneAliasStubs`，只删 `0.0.0-fang-alias`。
- **替身包改为条件式 `export { default } from …`**：加速模块有 `default` 时直接转发 default，不再用命名空间对象冒充 Cordis 插件，避免 `invalid plugin` 启动炸弹。

## 诊断

- `fangctl doctor` 新增 `alias-stubs`、`subagent-compat` 两项只读检查。
- `dsh-tool-subagent 0.2.1-rc.5` / dsh `0.2.2-rc.5` 不兼容会给出建议命令（不自动改 profile）。

## 验证

- 定向测试：alias 17/17、forker 3/3、诊断 5/5、orchestrator stock 清理 1/1。
- 全量 / e2e：见 `docs/RELEASE-v3.11.3.md`。

## 升级

```bash
npm install @twinsearth/fang-dsh-plugin@3.11.3
```

已安装旧版的用户升级后，下一次 `syncForkCoreMode(stock)` 会自动清掉母 profile 里的残留替身包；无需手工删目录。
