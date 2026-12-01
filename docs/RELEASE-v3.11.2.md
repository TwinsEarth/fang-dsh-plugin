# RELEASE v3.11.2

## 主题

根治 macOS 加速核「无法启动、无法修复、无法使用」：`spawn npm ENOENT` 的跨平台 npm 解析，以及 `@twinsearth` / npmmirror 导致的安装 404。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.11.2` |
| tarball | `dist/dsh-fang-3.11.2.tgz` |
| 大小 | 972809 bytes |
| 条目数 | 212 |
| sha256 | `5ea76585ad6f29c670ab658cb47d8e352ddeaab8e4287170094e566615753580` |
| manifest | `dist/manifest.json` |
| preflight | `dist/preflight.json`（GREEN） |

## 修复

### 1. `spawn npm ENOENT`

- 旧实现 `installAcceleratedCore()` 默认 `npmBin='npm'`，直接把命令名交给 `spawn`；macOS GUI 宿主的 PATH 没有 npm 时立即 ENOENT。
- 新增 `resolveNpmInvocation()`，按以下顺序找可执行 npm：
  1. 显式 `FANG_NPM_BIN`（绝对路径为硬覆盖；裸名称只作 PATH 提示）；
  2. 当前 Node 自带 npm（`node_modules/npm/bin/npm-cli.js` / `../lib/node_modules/...`）；
  3. Doubao 沙箱 runtime（macOS `bases/*/bin/node` + `lib/node_modules/...`；Windows `bases/*/node/node.exe` + `node/node_modules/...` 等布局）；
  4. 常见 Homebrew / 系统 / Node 安装路径；
  5. 宿主 PATH。
- 命中 `npm-cli.js` 时用 `process.execPath` + `[npm-cli.js, ...args]` 启动，不依赖 PATH，也不依赖 Windows `.cmd` shim。
- 解析失败返回 `npm-not-found` + `searched`，面板显示可操作提示，不再显示裸 `spawn npm ENOENT`。

### 2. registry 404 / tarball 改写

- 本次安装固定追加：
  - `--registry=https://registry.npmjs.org/`
  - `--@twinsearth:registry=https://registry.npmjs.org/`
  - `--replace-registry-host=never`
- 子进程 env 同步 `npm_config_registry=npmjs`、`npm_config_replace_registry_host=never`。
- 只影响 `installAcceleratedCore()` 的本次子进程；不修改用户全局/项目 npm 配置，也不替换用户 npm。
- `state.json` 新增 `registry` / `npmSource`；`tools/release/accelerated-install.mjs` 输出 npm 来源，便于后续排障。

### 3. 瓮城 Header 副标题

- `client.js` 的 `.fh-sub` 增加 `hidden:true`，隐藏「母体 × 分身 · 三区控制台」，保留文案节点便于回溯；右侧在线统计获得更多横向空间。
- `test/client-fork-core-dom.test.mjs` 断言 `hidden=true`、`getAttribute('hidden')===''`、`getComputedStyle(...).display==='none'`，且 `.fh-stats-stack` 仍存在。

## 门禁

- `node --check src/lib/accelerated-install.mjs` / `node --check client.js`：通过
- 定向 9 文件：74/74 pass
- 全量：**1682 pass / 0 fail / 3 skip**（dist/preflight.json，597.7s）
- e2e：**126/126**（93.9s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：grade=A / blockers=0
- 构建：`dist/dsh-fang-3.11.2.tgz`，972809 bytes / 212 entries，sha256 `5ea76585...3580`；package smoke / crash-safety / allow-list / main-city package 均 PASS

## macOS 真机验证

- 环境：MacMini，`client:582478:3182448052014924`，2026-12-01。
- 从发布 tarball 下载并解包，SHA-256 与构建一致。
- `PATH=/usr/bin:/bin:/usr/sbin:/sbin` 下：
  - 解析到 Doubao 沙箱 Node 22.23.2 + npm 10.9.8；
  - `npm view @twinsearth/dsh@3.5.0 dist.tarball` 返回 `https://registry.npmjs.org/@twinsearth/dsh/-/dsh-3.5.0.tgz`；
  - 模拟 DSH 可执行文件时回退 `doubao-sandbox`；
  - fake install 捕获的三项 registry 参数与 env 均正确，state 写入 `npmSource:'doubao-sandbox'`。
- 现有 `~/.dsh/fang/accel` 仍为 3.5.0（761,738,310 B），CLI `--version` = 3.5.0；`~/.dsh/profiles/desktop` 仍为 3.11.1。
- 未改 DSH profile、未热加载、未重启宿主。

## 资产

- npm：`@twinsearth/fang-dsh-plugin@3.11.2`，latest=`3.11.2`；页面 https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.11.2
  - registry shasum（SHA-1）：`5d47f35fa65414bf085764d7c8387311bc143bac`
  - registry integrity：`sha512-Z8j9Z20UFj+8aPnlNA/kkltUO2ooKtQB1oj8twwXbQ8PxybfzpWOls/btuDlUarywwo+8WGEGEkYe3gYFl3BTQ==`
  - unpackedSize=3,286,580 / fileCount=212
- GitHub Release：`v3.11.2`，ID `464600987`，非 draft / 非 prerelease；https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.11.2
  - tag object：`f088baab441d8ac82574f00a3745604ff6991121`；commit：`17d66dbd1a1371b8b7181b648fcdda0bfc5f52e2`
  - assets：`dsh-fang-3.11.2.tgz`（972,809 B，GitHub digest `sha256:5ea76585...3580`）、`dsh-fang-3.11.2.tgz.sha256`（86 B）
- 本地交付：`E:\DBH\Fang-v3.11.2`（tarball、校验、manifest、preflight、发布文档与补丁）

## 使用

```powershell
# 安装/升级
npm install @twinsearth/fang-dsh-plugin@3.11.2
```

- macOS 上如宿主 PATH 仍无 npm，v3.11.2 会自动查找 Node 自带/Doubao 沙箱 npm；无需手工放置 `~/.local/bin/npm`。
- 如系统确实没有 Node/npm，面板会提示「找不到可用的 npm」；安装 Node 或设置 `FANG_NPM_BIN` 后重试。

## 风险与边界

- 未修改用户全局/项目 npm 配置；registry 隔离只作用于加速核安装。
- 未改变加速核 3.5.0 包内容、1 GiB 体积门禁与 fail-closed 语义。
- 未部署到 DSH profile；本轮只做 npm / GitHub Release / 本地三方发布。
- 解析器优先 Node 自带 npm；显式 `FANG_NPM_BIN` 绝对路径不可用时直接失败，不静默回退。

## 回滚锚点

- 上一稳定发布：v3.11.1（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.11.1.tgz` 重新部署；保留 `~/.dsh/fang/accel` 现有 3.5.0 安装，不删除用户数据。
