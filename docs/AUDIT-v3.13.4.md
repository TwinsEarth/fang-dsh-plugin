# AUDIT v3.13.4

- 日期：2026-12-06
- 基线：v3.13.3（tag `v3.13.3` → `3e3b1ac`）
- 目标：v3.13.4 —— 启动前校验 `.cmd` 启动器目标，缺失时回退直连宿主 exe

## 现场

- IM2A，安装根 `E:\Weng`，母体 fang 3.13.3（pid 12812，56018）。
- `D:\ToFuture\FangData\sessions\essence-official-dev\home\run\fork-startup.log`：262 B，`# exit code=9009`、`# output-bytes=117 tails=2`，正文为 cmd 的"不是内部或外部命令"。
- `job-object.log`：14:00:50 / 14:01:20 / 14:01:28 三次 `child exited: 9009`。
- 安装根 `*.exe`：`脚手架+.exe`（246,523,904 B）、`Uninstall 脚手架+.exe`（301,887 B）、`性能模式—启动器.exe`（96,256 B）。
- `resources\runtime\cli\bin\dsh.cmd`（243 B）写死 `%~dp0..\..\..\..\DeepSeek Harness.exe`。

## 范围

- `src/lib/launcher-probe.mjs`（新增）
  - `expandLauncherToken()`：只展开 `%~dp0` 前缀与路径型 token，普通开关（`--expose-internals`）原样保留。
  - `parseLauncherTarget()`：跳过 `@echo/rem/::/set/setlocal/if/for/goto/call/exit/chcp/title/cd/pushd/popd` 行；首个含 `.exe` 的行即宿主启动行；去掉 `%*`。
  - `inspectLauncher()`：非 `.cmd/.bat`、非 win32、读失败、解析失败 → `ok:true`（不阻塞）；目标不存在 → `ok:false, error:'launcher-target-missing'`，并回传 `entryArgs` 供回退复用。
  - `installRootOfLauncher()`：`<root>\resources\runtime\cli\bin\dsh.cmd` 上溯四级，与 `install-snapshot.mjs` 的 `installRootOf()` 同构。
  - `pickHostExe()`：`DeepSeek Harness.exe` 优先；否则 `readdir + stat` 取 ≥ `MIN_HOST_EXE_BYTES`(20 MB) 的最大 exe，排除 `Uninstall*` 与 `*elevate*`。
  - `resolveHostDirectLaunch()`：要求 `<root>\resources\app.asar` 存在（安装快照同样满足：快照按顶层条目 hardlink 整棵安装）；入口参数优先用启动器解析结果，缺失时回落到 `--expose-internals <root>\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh-desktop-host\lib\cli.js`。
- `src/plugins/forker.mjs`
  - 新增 `planLauncherFallback({spec, cliPath, profile, port, patchPaths, deps})`：`spec.shell !== true` → 原样返回；`inspectLauncher` 通过 → 原样返回；目标缺失且 `resolveHostDirectLaunch` 成功 → 换 direct spec；失败 → 保留原 spec 并回传 `fallbackError`。
  - spawn 前调用：`const planned = planLauncherFallback({ spec: buildLaunchSpec(...), ... })`；`planned.launcher` 存在时写 `rec.launcher` 并 `audit(AUDIT.FORK_LAUNCHER_FALLBACK, ...)`。
  - `ELECTRON_RUN_AS_NODE=1` 的补写条件由 `spec.nodeScript` 扩为 `spec.nodeScript || spec.directHost`（直连宿主 exe 跑 `cli.js` 必须带该变量）。
- `src/kernel/types.mjs`
  - `AUDIT` 增 `FORK_LAUNCHER_FALLBACK`；`FANG_VERSION` → `3.13.4`。
- 版本钉：`package.json`、`package-lock.json`（2 处）、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`（README 发布线）、`README.md`。

## 测试

- 新增 `test/launcher-probe.test.mjs`（11 条）
  1. 真实 shim 解析出 `DeepSeek Harness.exe` + 两项入口参数，`%*` 被剔除。
  2. 控制行 / 非 exe 行不被误判。
  3. 目标缺失 → `ok:false` + `launcher-target-missing`；目标存在 → `ok:true`。
  4. 无法判断的启动器（未解析、读不到、非 `.cmd`、非 win32）一律 `ok:true`。
  5. 宿主 exe 选择：默认名优先 / 否则最大 / 拒绝小助手。
  6. 直连 spec 形状：`shell:false`、`directHost:true`、入口参数在前、spawn 参数在后。
  7. 安装根缺失 → `install-root-missing`；非 win32 → `unsupported-platform`。
  8. 装配点：健康保持原 spec、缺失时切换直连、回退失败保留原 spec 并带 `fallbackError`。

## 门禁

- preflight（node 26.13.0，构建内嵌）：GREEN
  - 全量 `node --test --test-concurrency=1`：pass=1730 / fail=0 / skip=3（514.0s）
  - e2e：126/126（68.4s）
  - 源码门禁：grade=A，blockers=0；allow-list 130 路由 0 发现；crash-safety 10 项 0 失败
- 打包：`dist/dsh-fang-3.13.4.tgz` 991,812 B / 215 entries / sha256 `a8e8dc…a846`；package smoke、crash-safety、allow-list、main-city 四项 package 门禁全 PASS。
- 定向：`test/launcher-probe.test.mjs` 11/11、`test/forker.test.mjs` 30/30。
- 已知噪声（非本次改动）：`test/boot-budget.test.mjs` 的 500ms 墙上时间预算在本机高负载时出现过 2 次毛刺（`orchestrator.apply()` 752.1ms、单文件重跑 8 次中 1 次），阈值为既有基线，本次未调整。

## 风险与边界

- 体积阈值 20 MB 只用于排除安装目录里的卸载/提权助手；若某发行版宿主二进制小于 20 MB，回退会失败并保持原有 9009 现场（失败关闭，不误选）。
- 解析失败时不做任何替换：宁可维持现状，也不猜一个 exe。
- 直连路径仍在同一 Job Object 语义内（helper 以 `shell:false` 直接 `CreateProcessW`），因为 `spec.shell` 变为 false 后 `buildJobHostArgs` 不再追加 `--shell`。
- 未改动客户端 profile、未改动安装内的 `dsh.cmd`、未改动鉴权与路由。
