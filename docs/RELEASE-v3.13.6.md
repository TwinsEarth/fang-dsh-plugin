# RELEASE v3.13.6

## 主题

DSH 0.3.x Web 鉴权兼容：瓮城注册的全部 Web 路由声明 `auth: 'anonymous'`（DSH 层让开 cookie 闸门），继续由瓮城自己的 token 守卫（`checkRequestAuth` / `authGuard`）鉴权，修掉打开分身 401（`fork-adapter-unavailable`）与「前端不可用」。

## 为什么发这个版本

DSH 3.3.2（内置 `@deepseek-ai/dsh` 0.3.0-rc.5）下，用户升级瓮城 3.13.5 后报：

```
即时提醒打开分身失败：fork-adapter-unavailable 2026/12/27 21:39:19
前端不可用：task_my5usbg0rvdk 2026/12/27 21:39:38
```

现场（MacBook Air，`~/.Scaffold/fang/desktop/audit.jsonl`）：

| 证据 | 内容 |
| --- | --- |
| `tasks.json` | 任务 `task_my5usbg0rvdk`（联合舰队）的 `adapter: { ok:false, error:'http-401' }` |
| `audit.jsonl` | 4 次 `adapter-handshake` 全 `ok:false http-401`；`fork-open-health-refused` 为 `fork-adapter-unavailable: http-401` + `fork-health-endpoint-unavailable: http-401` |
| 进程 | 分身 pid 63443 正在监听 `127.0.0.1:18000`（不是没起来） |
| curl（无 cookie） | `GET /fang/api/health` → 401 纯文本 `unauthorized`（DSH 核心拦的，没进瓮城 JSON） |
| curl（带 DSH cookie） | `GET /?token=<web token>` → 303 + `Set-Cookie: dsh-auth-*`；带 cookie → `/fang/api/health` 200 且 `adapter:{ok:true}`；带 cookie + `Authorization: Bearer <DSH_ADAPTER_TOKEN>` → `/fang/adapter/hello` 200 |

根因（版本断层）：DSH 0.2.2-rc.5 → 0.3.0-alpha.1 新增 `dsh-host-authentication-token` + `dsh-client-remote-connection`，`WebRoute.auth` 默认 `'required'`（除 DSH Web cookie 外一律 401；`?token=` 只在 `GET /` 换 cookie）。瓮城 3.13.5（12-07 发布，早于 0.3.0）的 node 侧客户端（adapter 握手只带 adapter Bearer、fork-health 探针不带凭证、decision-outbox/center 只带 `x-fang-auth`、orchestrator flush 只带 Bearer）都没有 DSH cookie，分身子进程也拿不到母体 launch token，于是这些链路在 0.3.x 全 401。

## 变更

1. 按用户选定的方法 1（路由声明 `auth: 'anonymous'`，瓮城自己的 token 鉴权不变），给全部 `webServer.register(...)` 路由加 `auth: 'anonymous'`：
   - `src/plugins/adapter.mjs` 4 处：identity、client-report、`/fang/api/health`、`route()` helper（覆盖全部 `/fang/adapter/*`）。
   - `src/plugins/orchestrator.mjs` 3 处：`route()`、`routeMethods()`、`/fang/api` 前缀兜底。
   - `src/plugins/session-bridge.mjs` 2 处（`route()`、`routeMethods()`）、`src/plugins/session-router.mjs` 1 处、`src/plugins/session-sync.mjs` 1 处、`src/plugins/session-catalog.mjs` 1 处。
2. 鉴权语义不放松：各路由的 `checkRequestAuth` / `authGuard`（Host / Origin / Sec-Fetch-Site / CSRF / token）原样保留；DSH connection 的 `webserver/authorize` 对 `anonymous` 仍然执行 `isTrustedApiRequest`（loopback/trusted Host、非 cross-site、Origin 同 authority）。
3. 版本钉：`package.json`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。

## 验证

- 定向（vm，Node v22.24.0）：`adapter` + `http-contract` + `session-catalog` + `orchestrator` 共 154/154 pass（136.6s；含新增「每条已注册路由 auth === 'anonymous'」断言）。
- 全量（vm，`node --test --test-concurrency=1 test/*.test.mjs`）：1747 条 → `pass 1721 / fail 3 / skipped 13 / todo 10`（455.1s）。3 条 fail：`install-docs`（全量运行期间 README 已改 3.13.6 而断言未同步）与 `main-gate`（当时 AUDIT 文档未补）修正后重跑 14/14 pass；`launcher-probe` 的 `pickHostExe` 用 Windows 路径 `R:\install` 在 Linux 上测 POSIX `path.join` 不成立，属测试的 Windows 平台假设、非产品代码问题（CI 在 windows-latest）。
- 真实 DSH 0.3.0-rc.5 宿主 e2e（vm，npm `@deepseek-ai/dsh@0.3.0-rc.5` + Node v24.22.3）：`node tools/e2e.mjs` → **126/126 checks passed in 22.7s**，`GET /fang/api/status` 返回 `version=3.13.6`；全程不带 DSH cookie，仅带瓮城 token，覆盖真分身派生、adapter 握手、四色决策、flush/归档。
- main-city source 门禁：`ok true / grade A / blockers []`。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → 四项内置校验 PASS（package smoke / crash-safety packaged / allow-list package / main-city package）。Linux 下跳过内嵌 preflight 的原因见 AUDIT；manifest 如实记 `preflight.skipped=true`。
- 产物：`dist/dsh-fang-3.13.6.tgz` 993,059 B、215 entries、sha256 `fb532b1d00a8dcf58b38c8afebe06fc65052c631db7e4f1c74b48671f0d60632`。

## 三方发布记录（2026-12-27，UTC 15:08–15:35）

- **GitHub Release / tag**：✅ `v3.13.6`（annotated tag `2329debe…` → commit `eb75979`，`reconcile/v3.12.3-main`）；Release `https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.13.6`，资产 `dsh-fang-3.13.6.tgz`（993,059 B）+ `dsh-fang-3.13.6.tgz.sha256`。同 tag 触发的 `release.yml` 与此前 v3.13.x 一样在 guard/build（Windows self-hosted runner 离线）失败，不影响手工 Release。
- **GitHub Packages**：✅ 由 Release published 事件自动触发的 `publish-github-packages.yml`（run 52127812084，ubuntu-latest，Node 24）success，日志 `+ @twinsearth/fang-dsh-plugin@3.13.6`（`Publishing to https://npm.pkg.github.com/ with tag latest and public access`，215 files，shasum `c269628041119c1f5e178ef700a1394530638786`）。
- **npm（registry.npmjs.org）**：✅ 已发布 — 首次尝试时仓库 secret `NPM_TOKEN` 已失效（`GET /-/whoami` HTTP 401；`publish-npm.mjs` PUT HTTP 404；临时 workflow run 52126850094），四个环境也无有效凭据，OIDC Trusted Publishing 未配置（`ENEEDAUTH`，run 52127903927）。用户提供新 token 后，于 2026-12-27T15:35:03Z 在 vm 上执行 `RELEASE_TAG=v3.13.6 NPM_LATEST=3.13.5 node tools/release/publish-npm.mjs` 发布成功：`whoami` = `twinsearth`，`SUBMITTED` HTTP 202，第 11 次确认 `PUBLISHED @twinsearth/fang-dsh-plugin@3.13.6`。复核 registry：`dist-tags.latest = 3.13.6`（带 `?t=` 缓存穿透参数后可见；裸 packument 的 CDN 缓存滞后）、`fileCount = 215`、`shasum = b0a63b0f055ce674662ba7ae72d55e3f93fa2cf1`；从 registry 下载的 tarball sha256 `fb532b1d00a8dcf58b38c8afebe06fc65052c631db7e4f1c74b48671f0d60632`，与 GitHub Release 资产字节一致。临时 workflow 分支均已删除。**注意：仓库 secret `NPM_TOKEN` 仍是旧值，后续发版前需要更新（或改用可信发布）。**

## 边界

- 不改 DSH 宿主源码、配置或 profile；不要求用户重装 DSH。
- `auth` 字段在 DSH 0.2.x 旧 `WebRoute` 上会被忽略，旧宿主行为保持不变。
- 不放宽瓮城自身鉴权：无 token 请求仍由瓮城返回 401（fail-closed）。
- 不做方法 2（客户端接 DSH cookie）：需改 remote/fork-health/decision-outbox 等多条链路，且分身→母体缺母体 launch token，做不了。