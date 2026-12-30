# AUDIT v3.13.21

- 日期：2026-12-30
- 基线：v3.13.20（commit `abc2297`，分支 `reconcile/v3.12.3-main`；发布文档提交 `0092d97`）
- 目标：修复本机 Safari 打开元主 Web 时「开启瞬间闪一下白屏无法使用」；按用户当次指定版本 `3.13.21` 完成三方发布

## 现场故障（EB-47，元主 Web 白屏）

- 现象：本机元主 Web 打开瞬间闪一下白屏、整页不可用；Safari 27.3 页面全白，但标题为 `TwinsEarth HARNESS`、URL 为 `http://127.0.0.1:18001/`。
- 现场：AppleScript `do JavaScript` 读取 `document.documentElement`，属性含 `style="... display: none !important;"`、`data-fang-essence-hidden="1"`、`hidden=""`、`aria-hidden="true"`；root DOM 已完整渲染（约 18 万字符）。Safari 页面存在豆包扩展注入元素（`DOUBAO-AI-CSUI`、`doubao-ai-translate-image-assistant…`、`doubao-ai-assistant`、`textarea` 等）。
- 触发链路：Fang 本机无 Chromium 候选时点击打开元主 Web 走系统默认浏览器 Safari（`audit.jsonl` 记录 `essence-runtime-browser-external`）。

## 根因

豆包 Safari 扩展在 `<body>` 末尾直接注入一个没有 `.composer` 包裹层的游离 `<textarea>`。`client.js` 的 `hideComposer()` 兜底：

```js
const box = textarea.closest('[class*="composer"],[class*="Composer"]') || textarea.parentElement?.parentElement
```

对这个 textarea 取到 `parentElement = body`、`parentElement.parentElement = <html>`，于是把 `<html>` 当作 composer 容器，打上 `data-fang-essence-hidden="1"`、`hidden`、`aria-hidden="true"` 与 `display: none !important`，整页被隐藏。刷新后扩展再次注入，所以表现为「开启瞬间闪一下白屏」。Chrome / 内置 Chromium 无该注入元素，因此未复发。

## 变更

- `client.js`：`hideComposer()` 先取 `parent`、`grand`，兜底 `fallback = [grand, parent].find((node) => node && node !== doc.body && node !== doc.documentElement) ?? null`，`box = textarea.closest(...) || fallback`，并 `if (!box || box === doc.body || box === doc.documentElement) continue`。仍在 body 内的一层/两层真实 composer 包裹容器会被正常隐藏，但不会再把 body/html 当作 composer。
- `test/client-essence-locks.test.mjs`：新增回归用例，在 body 末尾追加游离 textarea，断言 html/body 不被 `hidden` 或标记 `data-fang-essence-hidden`、游离 textarea 不被隐藏，真实 composer 仍被隐藏。
- 版本钉：`package.json` → `3.13.21`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-47）、`docs/AUDIT-v3.13.21.md`、`docs/RELEASE-v3.13.21.md`。

## 验证

- Playwright WebKit（macOS，webkit v2413）端到端复现：旧客户端 + 注入游离 textarea → `htmlStyle` 含 `display: none !important`、`hiddenAttr=1`；用修复后 `client.js` 片段替换 combo JS 后 → `htmlStyle` 仅 `--dsh-hairline-width: 1px; color-scheme: light;`、`htmlDisplay=block`、`hiddenAttr=null`，页面正常显示插件管理页。
- 定向回归（vm）：`test/client-essence-locks.test.mjs` 5/5 pass；`node --test --test-concurrency=1 test/client-essence-locks.test.mjs test/browser-open-refusal.test.mjs test/kernel.test.mjs test/plugins-shape.test.mjs test/role-extensions.test.mjs` → 40/40 pass；`test/install-docs.test.mjs` → 4/4 pass。
- 全量测试（vm，Node v22.24.0）：`npm test` → `tests 1762 / pass 1737 / fail 2 / skipped 13 / todo 10`（475.9s）。2 个 fail 中：`test/install-docs.test.mjs` 的版本号正则已同步为 `v3.13.21`，单文件复跑 4/4 pass；剩余 1 个为既有 `test/launcher-probe.test.mjs` 的 `pickHostExe` Windows 路径用例在 Linux 上的平台性失败（同 v3.13.20 记录，非本轮回归）。
- main-city source / workflows 门禁（vm）：`GREEN / blockers=0 / warnings=0 / grade=A`。
- 构建（vm）：tag 提交后执行 `node tools/release/build.mjs --skip-preflight` → package smoke（含内嵌 `@twinsearth/dsh-layerfs@0.1.1`）/ crash-safety / allow-list / main-city package 四项 PASS；产出 `dist/dsh-fang-3.13.21.tgz`（1,889,567 B，223 entries，sha256 `f4863b830fa121fb874e4e0a8a95aee8fb48631bf8256437fd296827a91e8dad`）；staged `package.json` 含 `version=3.13.21`、`engines.node=">=22"`、`engines.dsh=">=0.3.0-rc.1 <0.5.0"`、`bundledDependencies=["@twinsearth/dsh-layerfs"]`、`dsh.client.platform="web"`。
- 三方发布校验（GitHub Release / GitHub Packages / npm）记录见 `docs/RELEASE-v3.13.21.md`。

## 已知边界

- 不改豆包扩展、DSH 宿主、真实 DSH/Scaffold profile；不修改本机已安装的 3.13.20 插件文件。
- 修复只收窄 `hideComposer()` 的兜底目标范围，不改变元主锁定其他 UI 的行为。
