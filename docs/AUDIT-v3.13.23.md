# AUDIT v3.13.23

- 日期：2026-12-31
- 基线：v3.13.22（发布文档提交 `9331aef`，分支 `reconcile/v3.12.3-main`）
- 目标：修复 Windows IM2A 实机分身 `task_mya96ztbh8e4` 的 `fs.watch` EPERM 未捕获崩溃及由此引发的「前端不可用 / fork-health-endpoint-unavailable / Safe Mode」，按用户当次指定版本 `3.13.23` 完成三方发布

## 现场故障（EB-49）

- 现场：Windows IM2A，Harness 3.4.5 Beta，fang 3.13.22；Fang 数据根 `D:\ToFuture\FangData`。
- 分身 `task_mya96ztbh8e4` 的 `run/fork-startup.log` 记录：`dsh web: http://127.0.0.1:18000/...` 之后 `dsh: fatal uncaught exception: Error: EPERM: operation not permitted, watch`，栈顶 `FSWatcher._handle.onchange (node:internal/fs/watchers:269:21)`，`syscall:'watch', code:'EPERM'`，进程以 `exit code=1 signal=null kind=crash` 退出。
- 随后 `browser-health.jsonl` 记录 `fork-health-endpoint-unavailable` / `connect ECONNREFUSED 127.0.0.1:18000`；浏览器日志记录 `Failed to fetch`、`[connection] connection lost`、`sessions service unavailable`。
- 同期 `browser-events.jsonl` 记录 `host-commit-low-browser-memory-limit`（可用 commit 2185MB < 阈值 2345MB）；这是浏览器被关闭的次生结果，不是分身服务端死亡的原因。

## 根因

1. `src/lib/rule-registry.mjs` 的 `watchRuleConfigFiles()` 对规则文件与目录调用 `fs.watch()` 后没有挂 `error` 监听；Windows 上 profile 文件在分身启动窗口被替换/权限变化时，watcher 异步发出 EPERM，Node 升级为未捕获异常并杀死分身进程。
2. 既有 `src/lib/watch-guard.mjs` 只由 `orchestrator.mjs` 在 `DSH_FANG_WATCH_GUARD === '1'` 时安装，但全仓库无任何入口设置该变量，止损层从未启用；且 `cordis.patch.yml` 中 `fang-umbrella` 先于 `fang-orchestrator` 挂载，原安装时机也赶不上 umbrella watcher。

## 变更

- `src/lib/rule-registry.mjs`：`watchRuleConfigFiles()` 新增 `track()`，为文件 watcher 与目录回退 watcher 统一挂 `error` 监听；错误时记录 `[umbrella-rules] watcher error on <target>: ...`、关闭并从列表移除该 watcher，保留已加载规则，不抛出。
- `src/lib/watch-guard.mjs`：新增 `activeLogger` 与 `warnGuard()`；`installWatchGuard({ logger })` 支持后补 logger，无 logger 时降级告警写 stderr。
- `src/plugins/orchestrator.mjs`：`installWatchGuard()` 改为默认启用（仅 `DSH_FANG_WATCH_GUARD=0` 关闭），在模块加载阶段先安装、`apply()` 时补挂 `ctx.logger`。
- `test/rule-config.test.mjs`：新增 `watchRuleConfigFiles attaches error listeners so fs.watch EPERM cannot crash the host`，验证文件 watcher 与目录回退 watcher 收到 `error(EPERM)` 时不抛出、各关闭一次并记录 2 条告警。
- 版本钉：`package.json` → `3.13.23`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-49）、`docs/AUDIT-v3.13.23.md`、`docs/RELEASE-v3.13.23.md`。

## 验证

- 定向测试（vm，Node v22.24.0）：`test/rule-config.test.mjs` + `test/watch-guard.test.mjs` 39/39 pass；加入版本钉测试后 `rule-config` + `watch-guard` + `kernel` + `plugins-shape` + `role-extensions` 70/70 pass。
- 全量测试（vm，Node v22.24.0）：`npm test` → `tests 1767 / pass 1743 / fail 1 / skipped 13 / todo 10`；唯一 fail 为既有 `test/launcher-probe.test.mjs` 的 `pickHostExe` Windows 路径用例在 Linux 上的平台性失败（单跑同文件 10/11，与本次改动无关）。
- main-city 门禁（vm）：`--target source` 46 项 checks、blockers 0 / warnings 0 / grade A；`--target workflows` blockers 0 / warnings 0；`--target publish`（`--tag v3.13.23 --npm-latest 3.13.22`）20 项 checks、blockers 0 / warnings 0 / grade A。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` exit 0，package smoke / crash-safety / allow-list / main-city gate (package) 四项 PASS；产出 `dist/dsh-fang-3.13.23.tgz`（1,892,591 B / 223 entries / sha256 `03d0bb16df5fab0e8453e4cf31753cdf476d3a709a257d8c860efa8c1ab2ddbf`）。
- 三方发布校验（GitHub Release / GitHub Packages / npm）记录见 `docs/RELEASE-v3.13.23.md`。

## 已知边界

- 不改 DSH 宿主源码、真实 profile 或已安装插件目录；Windows 实机验证需用户安装 `3.13.23` 后进行。
- `fs.watch` guard 是止损层，不替代 DSH 上游 watcher 自身修复；不处理主机 commit 内存阈值导致的浏览器关闭（独立资源策略）。
