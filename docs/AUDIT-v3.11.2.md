# AUDIT v3.11.2

- 日期：2026-12-01
- 基线：v3.11.1（tag object `9d0d0851680b17677c89c031cf12a00c60b2c6e6`，commit `89609565d694d392e562b44ce82bc4cb168acdd6`）
- 目标：v3.11.2

## 范围（本版改了什么，逐项可核对）

1. `src/lib/accelerated-install.mjs`
   - 新增 `ACCEL_REGISTRY`、`buildInstallArgs()`、`resolveNpmInvocation()`。
   - npm 解析顺序：显式 `FANG_NPM_BIN`（绝对路径硬覆盖）→ Node 自带 npm（`node_modules/npm/bin/npm-cli.js` 或 `../lib/node_modules/...`）→ Doubao 沙箱 runtime（macOS `bases/*/bin/node` + `lib/node_modules/...`；Windows `bases/*/node/node.exe` + `node/node_modules/...` 等布局）→ 常见 Homebrew/系统/Node 路径 → PATH。
   - 命中 `npm-cli.js` 时使用 `process.execPath` + `[npm-cli.js, ...args]`，避免 macOS PATH 无 npm 和 Windows `.cmd` shim 问题。
   - 安装参数固定 `--registry=https://registry.npmjs.org/`、`--@twinsearth:registry=https://registry.npmjs.org/`、`--replace-registry-host=never`；子进程 env 同步 `npm_config_registry` / `npm_config_replace_registry_host`。
   - 解析失败返回 `npm-not-found` + `searched`；安装成功 `state.json` 写入 `registry` / `npmSource`。
2. `client.js`
   - `installAcceleratedCoreFlow()` 对 `npm-not-found` 显示「找不到可用的 npm」及解析范围；仍保留原 `detail || error` 兜底。
   - 瓮城 Header `.fh-sub` 增加 `hidden:true`，隐藏「母体 × 分身 · 三区控制台」，保留节点便于回溯。
3. `tools/release/accelerated-install.mjs`
   - `npm-not-found` 输出安装建议与 `searched`；成功输出 `npm` 来源。
4. 测试
   - `test/accelerated-install.test.mjs`：新增 npm 解析优先级、Node 自带 npm、macOS/Windows 沙箱回退、PATH 回退、`npm-not-found`、安装参数/环境隔离、显式 npm 失败不 spawn 等断言。
   - `test/fork-core-settings.test.mjs`：新增 `npm-not-found` 客户端提示源码守卫。
   - 版本硬编码断言同步 `3.11.2`：`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`。
5. 文档
   - `docs/ACCELERATED-FORK.md` 新增 §3.1「npm 解析与 registry 隔离（v3.11.2）」；`docs/CHANGELOG.md`、`docs/RELEASES.md`、`docs/RELEASE-v3.11.2.md`、`docs/github-release-notes-v3.11.2.md` 同步。

## 验证（粘贴真实数字，不写“已测试”）

- `node --check src/lib/accelerated-install.mjs` / `node --check client.js`：通过。
- 定向 9 文件：74/74 pass（kernel、plugins-shape、role-extensions、accelerated-install、accelerated-install-budget、forker-accelerated-discovery、fork-core-install-route、fork-core-settings、client-fork-core-dom）。
- `npm run acceptance`：GREEN；最终 `dist/preflight.json` tests pass=1682 / fail=0 / skip=3 / 597.7s；e2e=126/126 / 93.9s；allow-list routes=130 findings=0；main-city source grade=A / blockers=0；crash-safety 10/10；client `node --check` green。
- `npm run build`：`dist/dsh-fang-3.11.2.tgz`，972809 bytes / 212 entries；sha256 `5ea76585ad6f29c670ab658cb47d8e352ddeaab8e4287170094e566615753580`；package smoke / crash-safety / allow-list / main-city package 均 PASS。
- 重建一致性：提交后重建的最终包与首轮验证包逐文件内容一致；SHA 差异仅来自 tar 元数据，最终发布以 `5ea76585...3580` 为准。
- macOS 真机（MacMini，环境 `client:582478:3182448052014924`，2026-12-01）：
  - 从最终发布 tarball 下载并解包，SHA-256 与构建一致 `5ea76585...3580`；解包内容与首轮验证包 `diff -qr` 无差异。
  - `PATH=/usr/bin:/bin:/usr/sbin:/sbin` 下 `resolveNpmInvocation()` 命中 `node-bundled`：Doubao 沙箱 `.../bases/98670218.../bin/node` + `lib/node_modules/npm/bin/npm-cli.js`；`npm --version` = 10.9.8。
  - 模拟 `execPath=/Applications/DSH.app/Contents/MacOS/DSH` 时命中 `doubao-sandbox`，证明 DSH 宿主自身不带 npm 也能回退。
  - `npm view @twinsearth/dsh@3.5.0 dist.tarball`（带三项 registry 参数）返回 `https://registry.npmjs.org/@twinsearth/dsh/-/dsh-3.5.0.tgz`。
  - 模拟 DSH 宿主执行 `installAcceleratedCore()`，fake spawn 捕获：`command` 为沙箱 node，args 含 `--registry=https://registry.npmjs.org/`、`--@twinsearth:registry=https://registry.npmjs.org/`、`--replace-registry-host=never`；子进程 env 为 npmjs；state 写入 `npmSource:'doubao-sandbox'`、`registry:'https://registry.npmjs.org/'`。
  - 现有 `~/.dsh/fang/accel` 仍为 `@twinsearth/dsh@3.5.0`（761,738,310 B），CLI `--version` = 3.5.0；`~/.dsh/profiles/desktop` 仍为 3.11.1，未改 profile、未热加载、未重启宿主。

## 风险与边界

- 未修改用户全局/项目 npm 配置；registry 隔离只作用于 `installAcceleratedCore()` 的本次子进程。其他 npm 命令仍按用户原配置执行。
- 解析器优先使用 Node 自带 npm；若用户显式设置 `FANG_NPM_BIN` 为绝对路径，则该路径为硬覆盖，路径不可用直接 `npm-not-found`，不会静默回退。
- Windows `.cmd`/`.bat` 仍需 `shell:true`；JS npm CLI 直接由 node 启动，不走 shell。macOS 的 `.local/bin/npm` 手工转发器不再是必需依赖，但保留不影响解析。
- 未改变加速核包内容、1 GiB 体积门禁、`accelerated-cli-missing` fail-closed 语义；未在 macOS 重新下载 738 MB 安装包（已有 3.5.0 安装保留），真实安装参数由 fake spawn 与 `npm view` 验证。
- 未部署 v3.11.2 到 macOS desktop profile；按既有红线等待用户明确部署指令。

## 回滚演练

- 触发方式：若 v3.11.2 在真实宿主出现 npm 解析异常或安装回归，停止使用该版本 tarball，回退到 v3.11.1。
- 恢复步骤：`npm install @twinsearth/fang-dsh-plugin@3.11.1` 或使用 `dist/dsh-fang-3.11.1.tgz` 重新部署；保留 `~/.dsh/fang/accel` 现有 3.5.0 安装，不删除用户数据。
- 恢复耗时：包安装约 1–2 分钟；无需迁移数据。
- 证据：`dist/preflight.json`、`dist/manifest.json`、`docs/RELEASE-v3.11.2.md`、macOS 真机探针输出。
