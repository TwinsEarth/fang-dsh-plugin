# RELEASE v3.11.1（发布）

## 主题

分身 Core 加速核一键安装修复 + 瓮城面板安装统计第二行「在线 / 7日 / 历史」。

## 版本说明

v3.11.0 从未创建 tag、从未发布 npm、也没有发布记录。3.11 线首个发布由用户明确指定为 v3.11.1；跳号豁免见 `docs/RELEASE-WAIVER-v3.11.1.md`。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.11.1` |
| tarball | `dist/dsh-fang-3.11.1.tgz` |
| 大小 | 970220 bytes |
| 条目数 | 212 |
| sha256 | `3895bd7436650e5574eab7a77338290115845d33d92c49cf30f5ae4275e77396` |
| manifest | `dist/manifest.json` |

## 修复

### 分身 Core 加速核一键安装

- `src/plugins/forker.mjs`：新增 `installAccelerated(options)`，在同一个 `FANG_HOME` 下调用 `installAcceleratedCore()` 安装/修复加速核；安装失败返回结构化错误，不切换 `fork-core` 设置。
- `src/plugins/orchestrator.mjs`：`POST /fang/api/fork-core` 在 `accelerated-cli-missing` 时保持 fail-closed。只有请求同时带 `install:true` 与 `confirmInstall:true` 才允许安装；安装后重新读取 `coreStatus()`，验证 `accelerated.installed===true` 后才持久化 `mode:'accelerated'`。体积超限返回 `accelerated-install-too-large`，需 `confirmOversize:true` 才继续。
- `client.js`：点击「分身Core核心加速引擎」遇到 `accelerated-cli-missing` 时弹出确认，用户确认后在同一次切档请求里带 `install:true` / `confirmInstall:true` 安装并修复；失败保持原设置并显示错误，不再只弹警告。

## 新增

### 安装统计第二行

- `src/lib/install-stats.mjs`：首次运行懒生成 32 字节随机 token，写入包根 `.fang-install.json`（`0600`，临时文件 + rename）；包根不可写时降级为 `sha256("path:"+realpath(packageRoot)+"|host:"+hostname)`，标记 `source:'path-host'` / `degraded:true`。这是唯一不重复计数的降级情况。
- 统计口径：在线 = 最近 399 分钟内有租约回执的安装数；7日 = `lastSeen` 落在最近 7 天内的安装数；历史 = 安装事件累计、单调只增，同一 token 重启不重复，重装换新 token 再计一次。
- `GET /fang/api/install-stats`：返回 `online / sevenDay / history` 与租约状态；租约不可达仍返回 200，面板显示 `—`。
- `client.js`：瓮城 Header 改为纵向 `.fh-stats-stack`。第一行原 `.fh-stats` 胶囊内容完全不变；第二行 `.fh-install-stats` 显示「在线 X · 7日 Y · 历史 Z」，带小圆点、`title` 口径说明和 `data-state=ready/stale/unavailable`。
- `tools/lease-server/server.py` + `fang-lease.service`：SQLite 租约服务，`POST /v1/lease`、`GET /v1/stats`、`GET /health`；`Store` 使用 `isolation_level=None` + 显式 `BEGIN IMMEDIATE`。
- 配置：`installStatsEnabled`（默认 true）、`installStatsLeaseUrl`（默认 `http://43.142.74.71:38080`）、`installStatsHeartbeatMs`（默认 30 分钟）、`installStatsCacheMs`（默认 60 秒）；`FANG_LEASE_URL` 可覆盖地址，`FANG_INSTALL_STATS_DISABLED=1` 可完全关闭。
- `.npmignore`：排除运行时 `.fang-install.json` 与临时 token 文件。

## 门禁

- preflight --e2e：**GREEN**（2026-12-01T00:31:10.923Z，Node 22.23.2）
- 全量测试：**1675 pass / 0 fail / 3 skip**（1688 tests，446.5s）
- e2e：**126/126**（44.0s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：grade=A / blockers=0
- 定向测试：`install-stats` 4/4、`fork-core-install-route` 1/1、`client-fork-core-dom` 7/7；8 个定向文件合计 56/56 pass
- 构建产物：`dist/dsh-fang-3.11.1.tgz`，970220 bytes / 212 entries，sha256 `3895bd7436650e5574eab7a77338290115845d33d92c49cf30f5ae4275e77396`
- 包内确认：`package/src/lib/install-stats.mjs` 存在；未包含 `.fang-install.json`

## 资产

- npm：`@twinsearth/fang-dsh-plugin@3.11.1`（`latest`）— https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.11.1
- GitHub Release：`v3.11.1`（annotated tag；资产含 tarball、`.sha256`、manifest、preflight）— https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.11.1
- 本地交付：`E:\DBH\fang-3.10.10-release\dist\dsh-fang-3.11.1.tgz` 与 `.sha256`

## 使用

```powershell
# 安装/升级
npm install @twinsearth/fang-dsh-plugin@3.11.1

# 只看安装统计路由（需要宿主 auth token）
curl -H "Authorization: Bearer <token>" http://127.0.0.1:<port>/fang/api/install-stats

# 关闭安装统计（完全不写 token、不访问租约服务）
$env:FANG_INSTALL_STATS_DISABLED='1'
```

- 面板第二行在瓮城 Header 第一行下方，第一行五个胶囊不变。
- 租约服务不可达时第二行显示 `—`，不影响面板其他功能。

## 风险与边界

- 租约服务当前为公网 HTTP、无鉴权；任何客户端可 POST 伪造 token 抬高 `history`。该计数只用于面板展示，不作为计费、权限或可信审计依据。后续版本应加共享密钥、签名或来源限制。
- 在线口径依赖客户端心跳；宿主停机超过 399 分钟后自然离线，不发送“下线”事件。
- 历史口径按 token 单调累加；删除 `.fang-install.json` 会被视为一次新安装（与“重装换新 token”一致）。
- 不改第一行胶囊内容与顺序；不改会话日志写入、压缩、保留策略；不移动、不删除会话文件。
- 不触碰 DSH 宿主原生「队列 N」入口、其他插件或 DSH 客户端 profile；本地交付只提供 tarball，不热替换正在运行的宿主。

## 回滚锚点

- 上一稳定发布：v3.10.10（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 v3.10.10 tarball 重新部署；不删除 v3.11.1 产物，保留对照。
- 数据回滚：`.fang-install.json` 可删除，下一次启动会生成新 token（历史计数会再 +1，按“重装”语义处理）。
