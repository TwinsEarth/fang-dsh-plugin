# RELEASE v3.13.21

## 主题

按用户当次指定版本 `3.13.21` 完成三方发布：修复元主 Web 在 Safari 等宿主被页面级游离 `<textarea>` 触发整页隐藏白屏的问题；在 v3.13.20 的 DSH 0.4.0-rc.2 与 TwinsEarth Harness 3.4.5 beta 适配及 EB-46 七项修复基础上增量发布。

## 变更

- `client.js`：`hideComposer()` 兜底只接受位于 `<body>` 内的 parent/grand 容器，并显式跳过 `body`/`documentElement`；不再把页面级注入的游离 `<textarea>` 的 `parentElement.parentElement`（`<html>`）当作 composer 隐藏，避免整页 `display: none !important` 白屏。
- `test/client-essence-locks.test.mjs`：新增游离 textarea 回归测试，断言 html/body 不被隐藏或标记、真实 composer 仍正常隐藏。
- 版本钉：`package.json` → `3.13.21`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-47）、`docs/AUDIT-v3.13.21.md`、`docs/RELEASE-v3.13.21.md`。

## 验证

- 定向回归：`test/client-essence-locks.test.mjs` 5/5 pass；`test/browser-open-refusal.test.mjs` + `test/kernel.test.mjs` + `test/plugins-shape.test.mjs` + `test/role-extensions.test.mjs` 合并 40/40 pass；`test/install-docs.test.mjs` 4/4 pass。
- Playwright WebKit 端到端：旧客户端复现 `<html>` 被隐藏白屏；修复后客户端页面正常显示插件管理页。
- 全量测试（vm，Node v22.24.0）：`tests 1762 / pass 1737 / fail 2 / skipped 13 / todo 10`（475.9s）；`install-docs` 版本正则失败已修正并单文件复跑 4/4 pass，唯一剩余 fail 为既有 `launcher-probe` Linux 平台性失败。
- main-city source / workflows 门禁：`GREEN / blockers=0 / warnings=0 / grade=A`。
- 构建（vm）：tag 提交后执行 `node tools/release/build.mjs --skip-preflight` → package smoke / crash-safety / allow-list / main-city package 四项 PASS；产出 `dist/dsh-fang-3.13.21.tgz`（1,889,567 B，223 entries，sha256 `f4863b830fa121fb874e4e0a8a95aee8fb48631bf8256437fd296827a91e8dad`）；staged `package.json` 含 `version=3.13.21`、`engines.node=">=22"`、`engines.dsh=">=0.3.0-rc.1 <0.5.0"`、`bundledDependencies=["@twinsearth/dsh-layerfs"]`、`dsh.client.platform="web"`。

## 三方发布记录（2026-12-30）

- **GitHub Release / tag**：✅ annotated tag `v3.13.21`（object `5da41b00b0c9a80cd7c2ab6e12fd30816d5ffd34`，指向 commit `0509a28bf583da5e1799cb4acd0c5eeb3ad125e7`，分支 `reconcile/v3.12.3-main`）；Release id `504023436`，`https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.13.21` 已发布（2026-12-30T14:09:30Z），资产 3 个：`dsh-fang-3.13.21.tgz`（1,889,567 B，223 entries，sha256 `f4863b830fa121fb874e4e0a8a95aee8fb48631bf8256437fd296827a91e8dad`，与上传前本地构建 byte 一致）、`dsh-fang-3.13.21.tgz.sha256`（87 B，sha256 `dd87155597dd32e951f903319ecf7508143f20cd885a5300966f34d1588db5a6`）、`manifest.json`（12,612 B，sha256 `4f84e2b4a81e1dff99a94fe4640a6f8a8e027140166aa902e580ac196450009a`）。
- **GitHub Packages**：✅ Release published 自动触发 `publish-github-packages.yml` run `52766777936`（event=release，headBranch `v3.13.21`，headSha `0509a28b`，success，2026-12-30T14:09:32Z–14:09:47Z）发布到 `npm.pkg.github.com`；版本 `3.13.21`（GitHub version id `1873404771`，创建于 2026-12-30T14:09:44Z），`dist-tags.latest=3.13.21`。已下载包核验：1,899,080 B / 223 entries / sha256 `bdabf83f3428b9c66fddb4e26275e032d738f71da57125b90719caf597f6f6c0`（npm publish 重打包，shasum `f65285074ffd602ea74042588c03be9fda89f65d`，integrity `sha512-qseBRVW6XGYDFtQkFXEC5MzeZpzDVkWxxmC4oS9nt7m0HAa0YPks5pEeMib/907g1oSSCTOT4Yc+09HI1gIKJQ==`），223 个文件内容与本地构建/Release 资产逐文件 sha256 一致；`package.json` 为 `3.13.21`，`dsh.client.platform="web"`，`engines.dsh=">=0.3.0-rc.1 <0.5.0"`，含内嵌 `@twinsearth/dsh-layerfs@0.1.1`。
- **npm（registry.npmjs.org）**：✅ 已发布 — 通过 registry REST API `PUT` 提交 HTTP 202，轮询确认 `https://registry.npmjs.org/@twinsearth%2Ffang-dsh-plugin/3.13.21` 就绪（registry time `2026-12-30T14:22:44.016Z`）；`dist-tags.latest=3.13.21`，`fileCount=223`，unpackedSize 7,342,377 B，npm shasum `8aec00e1b678247baeac1df14cc27147eb141a73`，integrity `sha512-FwoJLqBFUQUnvZk+tlLsoF5pIBN4ZStWh/LShtVBqvb7LwID7bleSpDXYIkiBA9VJqdro49xwaeEVHoje07slg==`；下载 npm tarball 核验 1,889,567 B / 223 entries，sha256 `f4863b830fa121fb874e4e0a8a95aee8fb48631bf8256437fd296827a91e8dad`，与本地构建及 GitHub Release 资产 byte 一致，且包含内嵌 `@twinsearth/dsh-layerfs@0.1.1` 与白屏修复。发布页：`https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.13.21`。
- **`@twinsearth/dsh-layerfs@0.1.1`**：不单独发布 npm；随 fang tarball 内置（`bundledDependencies` 路径 `node_modules/@twinsearth/dsh-layerfs/`）。

## 边界

- 不改真实 DSH profile、TOFUTURE 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
