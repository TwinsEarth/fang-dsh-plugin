# RELEASE v3.13.21

## 主题

按用户当次指定版本 `3.13.21` 完成三方发布：修复元主 Web 在 Safari 等宿主被页面级游离 `<textarea>` 触发整页隐藏白屏的问题；在 v3.13.20 的 DSH 0.4.0-rc.2 与 TwinsEarth Harness 3.4.5 beta 适配及 EB-46 七项修复基础上增量发布。

## 变更

- `client.js`：`hideComposer()` 兜底只接受位于 `<body>` 内的 parent/grand 容器，并显式跳过 `body`/`documentElement`；不再把页面级注入的游离 `<textarea>` 的 `parentElement.parentElement`（`<html>`）当作 composer 隐藏，避免整页 `display: none !important` 白屏。
- `test/client-essence-locks.test.mjs`：新增游离 textarea 回归测试，断言 html/body 不被隐藏或标记、真实 composer 仍正常隐藏。
- 版本钉：`package.json` → `3.13.21`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-47）、`docs/AUDIT-v3.13.21.md`、`docs/RELEASE-v3.13.21.md`。

## 验证

- 定向回归：`test/client-essence-locks.test.mjs` 5/5 pass；与 `test/browser-open-refusal.test.mjs` 合并 9/9 pass。
- Playwright WebKit 端到端：旧客户端复现 `<html>` 被隐藏白屏；修复后客户端页面正常显示插件管理页。
- 定向回归：`test/client-essence-locks.test.mjs` 5/5 pass；`test/browser-open-refusal.test.mjs` + `test/kernel.test.mjs` + `test/plugins-shape.test.mjs` + `test/role-extensions.test.mjs` 合并 40/40 pass；`test/install-docs.test.mjs` 4/4 pass。
- 全量测试（vm，Node v22.24.0）：`tests 1762 / pass 1737 / fail 2 / skipped 13 / todo 10`（475.9s）；`install-docs` 版本正则失败已修正并单文件复跑 4/4 pass，唯一剩余 fail 为既有 `launcher-probe` Linux 平台性失败。
- main-city source / workflows 门禁：`GREEN / blockers=0 / warnings=0 / grade=A`。
- 构建（vm）：tag 提交后执行 `node tools/release/build.mjs --skip-preflight` → 四项 PASS；最终 tarball 大小、sha256 与三方发布记录见下方（发布后回填）。

## 三方发布记录（2026-12-30）

- **GitHub Release / tag**：待发布。
- **GitHub Packages**：待发布。
- **npm（registry.npmjs.org）**：待发布。
- **`@twinsearth/dsh-layerfs@0.1.1`**：不单独发布 npm；随 fang tarball 内置（`bundledDependencies` 路径 `node_modules/@twinsearth/dsh-layerfs/`）。

## 边界

- 不改真实 DSH profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
