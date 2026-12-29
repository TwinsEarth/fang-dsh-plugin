# RELEASE v3.13.9

## 主题

适配官方 DSH v0.4.0-rc.2（`deepseek-ai/deepseek-harness` `dsh-v0.4.0-rc.2`）与 TwinsEarth Harness 3.4.5 beta，修复分身不可用 / 前端不可用（`fork-adapter-unavailable`）。

## 变更

- `src/plugins/forker.mjs`：Forker 子进程环境白名单放行 `DSH_PLATFORM_VERSION`，分身可读取 Harness 注入的平台版本 `0.4.0-rc.2`，避免插件兼容性检查回退到 Harness 产品版本 `3.4.5` 而跳过加载 fang bundle；保留对 API key / adapter token / `DSH_CLIENT_VERSION` 等变量的拒绝继承策略。
- `tools/release/build.mjs`：发布构建保留根 `package.json` 的 `engines.dsh`（原 staged 包只写 `engines.node`）；发布包 manifest 同时包含 `engines.node: ">=22"` 与 `engines.dsh: ">=0.3.0-rc.1 <0.5.0"`。
- `test/security-hardening.test.mjs`：新增 `DSH_PLATFORM_VERSION` 继承回归测试。
- 版本钉：`package.json` → `3.13.9`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/AUDIT-v3.13.9.md`、`docs/RELEASE-v3.13.9.md`。

## 验证

- 定向测试：79/79 pass。
- 官方 DSH 0.4.0-rc.2 真实宿主 e2e：126/126 pass（7.2s）。
- 真实 Harness 3.4.5 + `dist/dsh-fang-3.13.9.tgz` 隔离 `DSH_HOME` 实机验证：分身创建成功 `adapter.ok=true`、`/fang/api/health` 200、审计 `adapter-handshake ok`、无 fang bundle 被跳过。
- 构建：`node tools/release/build.mjs --skip-preflight` → 四项 PASS；`dist/dsh-fang-3.13.9.tgz`（1,900,785 B，223 entries，sha256 `9b4b47c733854362a04493cc83ac0f35cf7c3b76e691f4244134152076ac3fc7`）。
- main-city source 门禁：`GREEN / blockers=0 / warnings=0 / grade=A`。

## 三方发布记录（待回填）

- **GitHub Release / tag**：待发布。
- **GitHub Packages**：待发布。
- **npm（registry.npmjs.org）**：待发布。

## 边界

- 不改真实 DSH profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
