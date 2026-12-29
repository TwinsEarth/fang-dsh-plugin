# RELEASE v3.13.8

## 主题

新增 `dsh-layerfs` 子插件（默认关闭），并适配 DSH v0.4.0-rc.1：

1. DSH 0.4 workspace 存储域 v3（`workspace.json` 目录改存 `tables.environments[defaultEnvironmentId].resources[0].path`）兼容。
2. 集成 `@twinsearth/dsh-layerfs@0.1.1`（上游 `Ephemeral-AI-Lab/dsh-layerfs` commit `7aa9eaa`，MIT；作为 `optionalDependencies` + `bundledDependencies` 内嵌进 fang tarball，不单独发 npm 包），`layerfs` 行默认 `disabled: true`；`fang-layerfs-sandbox-policy` 始终替换 stock `sandbox-policy`，按 layerfs 开关自动选择 LayerFS 子类或 stock 策略。

## 变更

- 新增 `layerfs/`（vendored `dsh-layerfs` 0.1.1：src、scripts/build.mjs、lib 构建产物、cordis.patch.yml、README/LICENSE、package.json/package-lock.json）。
- `layerfs/src/host/sessions/service.ts`：兼容 DSH 0.4 无 `Workspace.path` 的 workspace 实体（`defaultEnvironmentId` → `environments` 资源目录）。
- `src/plugins/layerfs-sandbox-policy.mjs` + `package.json` exports/peerDependencies/optionalDependencies/bundledDependencies + `cordis.patch.yml`（新增 `layerfs`（disabled）、`fang-layerfs-sandbox-policy` 行与 stock `sandbox-policy` disable 覆盖）。
- 发布打包：`tools/release/build.mjs` 将 `layerfs/` 7 个发布文件放入 staged `node_modules/@twinsearth/dsh-layerfs/` 并写入 tarball/manifest；`tools/release/allowlist.mjs`、`src/lib/main-gate.mjs`、`tools/release/package-smoke.mjs` 适配 bundled 路径与内嵌包检查。
- `src/lib/session-format.mjs`、`fork-sessions.mjs`、`lsp-provider.mjs`、`workspace-mapping.mjs`、`plugins/session-sync.mjs`、`plugins/orchestrator.mjs`：workspace v2/v3 双读写兼容。
- 测试：`test/workspace-v3.test.mjs` 新增 5 条；`test/install-docs.test.mjs` 等版本钉更新；`tools/release/package-smoke.mjs` 行数断言更新。
- 文档：`docs/CHANGELOG.md`、`docs/RELEASE-v3.13.8.md`、`docs/AUDIT-v3.13.8.md`、`README.md`。

## 启用 `dsh-layerfs`（默认关闭）

在用户层 `$DSH_HOME/cordis.patch.yml`（或 profile 补丁）加入：

```yaml
- id: layerfs
  disabled: false
```

重启 DSH 后侧栏出现 LayerFS 入口。默认不启用时 `fang-layerfs-sandbox-policy` 行为与 stock `sandbox-policy` 一致。

## 验证

- 定向测试：195/195 + workspace-v3 5/5 + install-docs 4/4。
- 全量测试（vm，Node v22.24.0）：`tests 1755 / pass 1731 / fail 1 / skipped 13 / todo 10`（478.0s）；唯一 fail 为既有 `launcher-probe` Windows 路径用例在 Linux 的平台性失败。
- 真实 DSH 0.4.0-rc.1 宿主 e2e：126/126 pass（27.6s，`version=3.13.8`）。
- DSH 0.4.0-rc.1 profile 手工验证：默认关闭无 LayerFS 入口；用户层启用后 LayerFS 入口与面板正常加载，启动日志无 warning。
- 上游 dsh-layerfs 测试：1647 tests / 1617 pass / 1 fail（vm 缺 Playwright 浏览器，环境性）/ 29 skipped。
- main-city source 门禁（vm）：`GREEN / blockers=0 / warnings=0 / grade=A`（46 checks）。
- 真实 tarball 安装（DSH 0.4.0-rc.1，`dsh plugin --profile web add dist/dsh-fang-3.13.8.tgz`）成功，内嵌 `@twinsearth/dsh-layerfs` 自动解包到 `node_modules/@twinsearth/dsh-layerfs/`；默认关闭无 LayerFS 入口，启用后面板正常加载。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → package smoke（含内嵌 layerfs 检查）/ crash-safety / allow-list / main-city package 四项 PASS，产出 `dist/dsh-fang-3.13.8.tgz`（1,883,860 B，223 entries，sha256 `c852b1cd8d7299099a952c679267b970ae08b9808919a1045ab0e77d2849d196`）。

## 三方发布记录

- **GitHub Release / tag**：PENDING_GITHUB
- **GitHub Packages**：PENDING_GHPKG
- **npm（registry.npmjs.org）**：PENDING_NPM
- **`@twinsearth/dsh-layerfs@0.1.1`**：不单独发布 npm；随 fang tarball 内置（`bundledDependencies` 路径 `node_modules/@twinsearth/dsh-layerfs/`，npm/GitHub Packages 同一 tarball 自带）。

## 边界

- 不改 TOFUTURE profile 与 `D:\ToFuture\FangData`；未在 Windows 实机验证。
- `dsh-layerfs` 默认关闭；内嵌包保留上游 MIT 许可与 README；仓库 `layerfs/` 保留源码与构建脚本。
- 不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
