# AUDIT v3.13.6

- 日期：2026-12-27
- 基线：v3.13.5（commit `f1e567b`，`reconcile/v3.12.3-main`）
- 目标：DSH 0.3.x Web 鉴权兼容（方法 1）

## 现场

- 环境：MacBook Air，TwinsEarth Harness 3.3.2（内置 `@deepseek-ai/dsh` 0.3.0-rc.5），瓮城 3.13.5。
- 报错：`即时提醒打开分身失败：fork-adapter-unavailable 2026/12/27 21:39:19`、`前端不可用：task_my5usbg0rvdk 2026/12/27 21:39:38`。
- `~/.Scaffold/fang/desktop/audit.jsonl`：任务 `task_my5usbg0rvdk`（联合舰队，20:57 创建）4 次 `adapter-handshake` 全 `ok:false http-401`（20:59/21:38/21:40/21:42）；`fork-open-health-refused` 记录 `fork-adapter-unavailable: http-401` 与 `fork-health-endpoint-unavailable: http-401`；`tasks.json` 中 `adapter: { ok:false, error:'http-401' }`。
- 分身子进程 pid 63443 监听 127.0.0.1:18000 正常。
- curl：
  - `/fang/api/health?token=<web token>` 无 cookie → 401 纯文本 `unauthorized`（DSH 核心拦的，不是瓮城 JSON）。
  - `GET /?token=<web token>` → 303 + `Set-Cookie: dsh-auth-<hash>=v1...`；带该 cookie → `/fang/api/health` 200，`adapter:{ok:true}`；带 cookie + `Authorization: Bearer <DSH_ADAPTER_TOKEN>` → `/fang/adapter/hello` 200（version 3.13.5，protocol 3）。

## 根因

- DSH 0.2.2-rc.5（11-18）的 `WebRoute` 无 `auth` 字段；DSH 0.3.0-alpha.1（12-11）/ rc.5（12-23）新增 `dsh-host-authentication-token` + `dsh-client-remote-connection`，`WebRoute.auth?: WebAuthenticationRule` 默认 `'required'`（`'anonymous' | 'required' | 'deny'` 或同步选择器）。
- DSH 0.3.0 的 `dsh-client-connection` `webserver/authorize`：先 `isTrustedApiRequest`（Host 必须 loopback/trusted、`sec-fetch-site` 非 cross-site、Origin 同 authority），再 `policy === 'anonymous'` 直接 allow，否则 `authentication.authenticate` 需 DSH cookie / Peer。
- 瓮城 3.13.5 的 node 侧客户端没有 DSH Web cookie：`src/lib/remote.mjs` 的 JSON 请求只带 `Authorization: Bearer <adapterToken>`；`src/lib/fork-health.mjs` 的 `probeForkHealth` 无凭证；`src/lib/decision-outbox.mjs` / `decision-center.mjs` 只带 `x-fang-auth`；`orchestrator.mjs` flush 只带 Bearer；分身子进程也拿不到母体 DSH launch token。DSH 0.2.x 下这些路由由瓮城自己的 `checkRequestAuth` 校验，0.3.x 起在宿主 routing 阶段就被 401。
- 两条提示对应：`inspectTaskOpenHealth` 见 `task.adapter.ok=false` → `fork-adapter-unavailable`；待批聚合把任务记进 failed → 客户端「前端不可用」。

## 范围

- `src/plugins/adapter.mjs`：4 处 `webServer.register`（identity 1393 / client-report 1406 / `/fang/api/health` 1427 / `route()` helper 1443）加 `auth: 'anonymous'`。
- `src/plugins/orchestrator.mjs`：3 处（`route()` 7613 / `routeMethods()` 7653 / `/fang/api` 前缀兜底 9109）加 `auth: 'anonymous'`。
- `src/plugins/session-bridge.mjs`（2 处）、`src/plugins/session-router.mjs`、`src/plugins/session-sync.mjs`、`src/plugins/session-catalog.mjs` 各 `webServer.register` 加 `auth: 'anonymous'`。
- 不改任何 `checkRequestAuth` / `authGuard` 调用与参数。
- 版本钉：`package.json`、`package-lock.json`（2 处）、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/RELEASE-v3.13.6.md`、本文件、`docs/ERROR-BOOK.md`（EB-43）。

## 测试

- `test/helpers.mjs`：`makeWebServerStub().register()` 记录 `auth`。
- `test/adapter.test.mjs`：全部 15 条路由断言 `auth === 'anonymous'`（保留既有无 token → 401 用例）。
- `test/http-contract.test.mjs`：session-bridge / session-sync / session-router 每条路由断言 `auth === 'anonymous'`（保留 Host/Origin/token 401/403 用例）。
- `test/session-catalog.test.mjs`：3 条路由断言 `auth === 'anonymous'`。
- `test/orchestrator.test.mjs`：新增「every /fang route declares auth:anonymous」用例，断言全部 exact 路由 + `/fang/api` prefix 兜底。
- 定向运行：`adapter` + `http-contract` + `session-catalog` + `orchestrator` 合计 154/154 pass（136.6s）。

## 验证与门禁（2026-12-27，云主机 vm / Linux，Node v22.24.0）

- 定向测试：`node --test --test-concurrency=1 test/adapter.test.mjs test/http-contract.test.mjs test/session-catalog.test.mjs test/orchestrator.test.mjs` → 154/154 pass（136.6s）。
- 全量测试：`node --test --test-concurrency=1 test/*.test.mjs` → `tests 1747 / pass 1721 / fail 3 / skipped 13 / todo 10`（455.1s，`EXIT=1`）。3 条 fail 逐一核对：
  1. `README indexes the v3.8.2 migration guide and key docs`（`test/install-docs.test.mjs`）：全量运行期间 README 已改 3.13.6 而断言仍是 3.13.5；断言同步为 3.13.6 后重跑通过。
  2. `main gate: real source tree passes (A grade)`（`test/main-gate.test.mjs`）：全量运行期间 `docs/AUDIT-v3.13.6.md` 尚未补齐；补文档后重跑通过（`main-city --target source` → ok true / grade A / blockers 0）。
  3. `pickHostExe prefers the documented name, otherwise the largest real host`（`test/launcher-probe.test.mjs`）：测试用 Windows 路径 `R:\install` 调 `pickHostExe`，Linux 下 `path.join` 为 POSIX 语义导致断言不成立；属该测试的 Windows 平台假设，非产品代码回归，本次不改（仓库 test job 在 windows-latest）。
  - 上述第 1、2 项修正后重跑 `node --test --test-concurrency=1 test/install-docs.test.mjs test/main-gate.test.mjs` → 14/14 pass（0.63s）。
- 真实 DSH 0.3.0-rc.5 宿主 e2e：vm 上以 npm 包 `@deepseek-ai/dsh@0.3.0-rc.5`（Node v24.22.3）运行 `node tools/e2e.mjs --timeout=180000` → **126/126 checks passed in 22.7s**。e2e 的 `api()` 只带瓮城安装 token（`?token=`）、不带 DSH cookie，实际走通 `/fang/api/status`（`version=3.13.6`）、`/fang/api/route`、`compat gate`（routeCount=89 / expectedRouteCount=89 / findings=[]）、派生真分身 + adapter 握手、四色决策、flush 与归档全链路；修复前同类无 cookie 请求在 DSH 0.3.0 下由 DSH 核心直接返回纯文本 401。e2e 结束后清理了遗留的 `dsh` 测试进程（Linux 无 `taskkill`）与 `/tmp/fang-e2e-*`。
- 构建：`node tools/release/build.mjs --skip-preflight`（Linux vm 上 `preflight` 全量会命中上面第 3 条 Windows 路径测试假设，故跳过其内嵌 preflight，manifest 如实记 `preflight.skipped=true`；preflight 的实质项已分项真实执行：main-city source A / 全量 1747 条 / 真实 DSH 0.3.0-rc.5 e2e 126/126）。打包后四项内置校验（package smoke、crash-safety packaged、allow-list package、main-city package）全部 PASS。
- 产物与发布：见 `docs/RELEASE-v3.13.6.md`「验证」一节（发布后回填 tarball 大小/sha256、npm 与 GitHub Release 版本）。

## 风险与边界

- `auth: 'anonymous'` 只是让开 DSH 宿主 cookie 闸门；DSH connection 的来源校验（loopback/trusted Host、非 cross-site、Origin 同 authority）仍生效，瓮城 `checkRequestAuth`/`authGuard` 的 token 校验也仍在，未放宽成真正公开。
- DSH 0.2.x 旧 `WebRoute` 忽略多余的 `auth` 字段（`WebServer.register` 直接存整个 route 对象，不校验额外键）。
- 未改 DSH 宿主源码/配置/profile；用户升级插件即可。
- 浏览器中原先靠 DSH cookie 可访问的瓮城路由，现在改由瓮城自己的 token 校验把关——与 0.2.x 时代一致（面板本就带 `x-fang-auth`）。
- 未做方法 2（客户端接 DSH cookie）：需改 remote/fork-health/decision-outbox 等多条链路，且分身→母体缺母体 launch token。