# AUDIT v3.11.1

- 日期：2026-12-01
- 基线：v3.10.10
- 目标：v3.11.1
- 版本豁免：3.10.10 → 3.11.1 跳号；v3.11.0 从未发布，见 `docs/RELEASE-WAIVER-v3.11.1.md`

## 范围（本版改了什么，逐项可核对）

### A. 分身 Core 加速核一键安装修复

- `src/plugins/forker.mjs` 新增 `installAccelerated(options)`，在 `FANG_HOME` 下调用 `installAcceleratedCore()`；安装返回 `{ok, version, reused, ...}` 或结构化错误。
- `src/plugins/orchestrator.mjs` 的 `POST /fang/api/fork-core` 新增确认闸：
  - 未安装且未带 `install+confirmInstall`：409 `accelerated-cli-missing`，`unchanged:true`，不落盘。
  - 只带 `install` 不带 `confirmInstall`：仍 409，不安装。
  - `install+confirmInstall`：安装 → 复查 `coreStatus()` → 只有 `accelerated.installed===true` 才写入 `fork-core.json` 的 `mode:'accelerated'`。
  - 体积超限：409 `accelerated-install-too-large`，需要 `confirmOversize:true`。
- `client.js` 遇到 `accelerated-cli-missing` 时调用 `confirmAcceleratedInstall()`，确认后重发带 `install:true` / `confirmInstall:true` 的请求；失败保持原设置。
- `test/fork-core-install-route.test.mjs` 覆盖四条路径；`test/forker-accelerated-discovery.test.mjs` 覆盖真实 `installAccelerated()` 在临时 `FANG_HOME` 下安装伪 CLI；`test/fork-core-settings.test.mjs` 断言确认文案与参数。

### B. 瓮城面板安装统计第二行

- 新增 `src/lib/install-stats.mjs`：
  - 身份：32 字节随机 token，包根 `.fang-install.json`，`0600`，临时文件 + rename。
  - 降级：包根不可写时 `sha256("path:"+realpath(packageRoot)+"|host:"+hostname)`，`source:'path-host'`，`degraded:true`。
  - 生命周期：`start/stop/heartbeat/stats/status/ensureIdentity`；默认心跳 30 分钟，统计缓存 60 秒，HTTP 超时 5 秒。
  - `status()` 不暴露 token。
- `src/plugins/orchestrator.mjs`：
  - 配置 `installStatsEnabled`、`installStatsLeaseUrl`、`installStatsHeartbeatMs`、`installStatsCacheMs`，默认值与边界已用 `.min().max()` 实现（兼容当前 zod，无 `.int()`）。
  - 宿主生命周期内启动/停止心跳；`GET /fang/api/install-stats` 只读返回统计与租约状态。
  - 租约不可达仍返回 200，面板显示 `—`；`FANG_INSTALL_STATS_DISABLED=1` 时 `lease.enabled=false`、`identity=null`。
- `client.js`：
  - Header 外层改为 `.fh-stats-stack`（纵向两行）。
  - 第一行 `.fh-stats` 的五个标签、顺序、文案、数据来源均未改。
  - 第二行 `.fh-install-stats` 显示「在线 X · 7日 Y · 历史 Z」，带小圆点、`title` 口径说明、`data-state=ready/stale/unavailable`。
- `tools/lease-server/server.py`：SQLite 三表/元数据；`POST /v1/lease` 首次 token 计入 `history`，重复 token 只更新 `last_seen`；`GET /v1/stats` 计算 online（399 分钟）/ sevenDay（7 天）/ history；`GET /health`。
- `tools/lease-server/fang-lease.service`：systemd 单元，`WorkingDirectory=/opt/fang-lease`，监听 `0.0.0.0:38080`。
- `tools/e2e.mjs`：e2e 环境设置 `FANG_INSTALL_STATS_DISABLED=1`，断言路由 200 且 `lease.enabled===false`、`identity===null`。
- `.npmignore`：排除 `.fang-install.json` 与 `.fang-install.json.tmp-*`。

### C. 版本收口

- `package.json` / `package-lock.json` / `src/kernel/types.mjs` 的 `FANG_VERSION` 同步为 `3.11.1`。
- `test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs` 的硬编码版本断言同步为 `3.11.1`。
- `docs/CHANGELOG.md`、`docs/RELEASES.md`、`docs/RELEASE-v3.11.1.md`、`docs/RELEASE-WAIVER-v3.11.1.md` 齐备。

## 验证（粘贴真实数字，不写“已测试”）

- 定向测试：`install-stats` 4/4；`fork-core-install-route` 1/1；`forker-accelerated-discovery` 1/1；`client-fork-core-dom` 7/7；`fork-core-settings`、`kernel`、`plugins-shape`、`role-extensions` 合计 56/56 pass（2026-12-01，release 树，Node 22.23.2）。
- preflight --e2e：**GREEN**（2026-12-01T00:31:10.923Z，Node 22.23.2）。
- 全量测试：**1675 pass / 0 fail / 3 skip**（1688 tests，446.5s）。
- e2e：**126/126**（44.0s）。
- 路由契约 / 插件行数：routes=130 / findings=0；plugins=16。
- crash-safety：10/10；main-city source：grade=A / blockers=0。
- 构建产物：`dist/dsh-fang-3.11.1.tgz`，970220 bytes / 212 entries，SHA-256 `3895bd7436650e5574eab7a77338290115845d33d92c49cf30f5ae4275e77396`。
- 隔离宿主验收：安装统计路由返回 `online:1, sevenDay:1, history:1`；面板第二行实际渲染「在线 1 · 7日 1 · 历史 1」，第一行五标签完整，`.fh-stats-stack` 两个子节点，第二行 `data-state=ready`（开发树构建包，非本版最终 tarball）。

## 风险与边界

- 租约服务是公网 HTTP、无鉴权；任何客户端可 POST 伪造 token 抬高 `history`。该计数只用于面板展示，不作为计费、权限或可信审计依据。发布记录必须保留此风险说明。
- 在线口径依赖客户端心跳；宿主停机超过 399 分钟后自然离线，不发送“下线”事件。
- 历史口径按 token 单调累加；用户删除 `.fang-install.json` 会被视为一次新安装（与“重装换新 token”一致），属于预期语义。
- 第一行胶囊不改；第二行不可用显示 `—`，不阻塞面板其他功能。
- 不改 DSH 宿主原生队列入口；不触碰其他插件或客户端 profile。
- 本地部署必须走 `deploy-profile.mjs`，宿主运行时拒绝热替换；部署后需重启 DSH Desktop 才生效。

## 回滚演练

- 触发方式：新版本宿主启动失败、面板 Header 异常、`/fang/api/install-stats` 500、或 npm 包安装后 DSH 报包元信息错误。
- 回滚目标：v3.10.10（npm `@twinsearth/fang-dsh-plugin@3.10.10` / GitHub tag `v3.10.10` / 本地部署脚本 `--source` 指向上一个 `dist/npm/package` 快照）。
- 恢复耗时：待实测。
- 证据：`dist/preflight.json`、`tools/e2e.mjs` 输出、`deploy-profile.mjs --json` 的 `previous` 字段。
