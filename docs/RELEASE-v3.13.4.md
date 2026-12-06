# RELEASE v3.13.4

## 主题

启动器自愈：Windows `.cmd` 启动器的目标 exe 不存在时，先校验、再回退直连宿主 exe，而不是让 cmd 以 9009 秒退。

## 为什么发这个版本

用户报告「启动元主 Web 失败」，错误为：

```
请求失败：runtime-failed · runtime-spawn-failed: exited
(forkId=rt-official-dev, homeDir=D:\ToFuture\FangData\sessions\essence-official-dev\home,
 profile=essence-runtime) pid=1644 output-bytes=117
```

现场（IM2A，安装根 `E:\Weng`）：

| 证据 | 内容 |
| --- | --- |
| `run/fork-startup.log`（262 B） | `# exit code=9009 signal=null kind=crash` / `# output-bytes=117 tails=2` / `'"E:\Weng\resources\runtime\cli\bin\..\..\..\..\DeepSeek Harness.exe"' 不是内部或外部命令…` |
| `run/job-object.log` | 14:00:50、14:01:20、14:01:28 三次 `child exited: 9009` |
| 安装根 | 宿主 exe 实际名 `脚手架+.exe`（235 MB）；`dsh.cmd` 仍写死 `DeepSeek Harness.exe` |
| 直接执行 `dsh.cmd` | 稳定复现同一句 117 字节输出、退出码 9009 |

结论：fang 通过安装自带的 `.cmd` 起分身，cmd 在 node 启动之前就退出，分身从未运行；不是 profile、不是端口、也不是 fang 的启动参数问题。

修好 shim 后同一 home/profile 手工起 `dsh web`：页面 HTTP 200、54,184 B、`__ModuleLoader__` 与 `__DSH_BOOT__` 齐全 —— 证明业务侧本来就能起，只差一个可执行的入口。

## 变更

1. 新增 `src/lib/launcher-probe.mjs`
   - `parseLauncherTarget()`：取 `.cmd` 里第一个非控制行的宿主 exe 与其入口参数（跳过 `set`/`if`/`rem`/`exit` 等），支持 `%~dp0` 展开。
   - `inspectLauncher()`：判断目标是否存在；非 shell 启动器、读不到、解析不出时返回 `ok:true`，保持原行为（不猜）。
   - `pickHostExe()`：优先 `DeepSeek Harness.exe`，否则取安装根内 ≥20 MB 的最大 exe，跳过 `Uninstall*` / `*elevate*` 助手。
   - `resolveHostDirectLaunch()`：拼出 `shell:false`、`directHost:true` 的直连 spec。
2. `src/plugins/forker.mjs`
   - 新增并导出 `planLauncherFallback()`；spawn 前调用，仅在目标确定缺失且回退可构建时替换 spec。
   - 直连时补 `ELECTRON_RUN_AS_NODE=1`。
   - 回退结果写入 fork 记录 `launcher` 字段，并审计 `fork-launcher-fallback`。
3. `src/kernel/types.mjs`
   - `AUDIT.FORK_LAUNCHER_FALLBACK = 'fork-launcher-fallback'`。
   - `FANG_VERSION` → `3.13.4`。

## 验证

- 定向：`test/launcher-probe.test.mjs` 11/11；`test/forker.test.mjs` 30/30。
- preflight（构建内嵌记录，`dist/preflight.json` 2026-12-06T07:52:28Z）：**GREEN**
  - 全量 `node --test`：pass=1730 / fail=0 / skip=3（514.0s）
  - e2e（真 dsh 母体 + 分身）：126/126（68.4s）
  - 源码门禁：main-city grade=A，blockers=0
- 打包门禁：package smoke / crash-safety（package）/ allow-list（package）/ main-city（package）全 PASS。
- 产物：`dist/dsh-fang-3.13.4.tgz` 991,812 B、215 entries、sha256 `a8e8dcdffe9b45d05de16732b84a7f45756760a4ff7dfec5bde5c5962492a846`。
- 噪声说明：首次全量在本机（CPU 负载 76%，另有一个 11:38 起占用一个核的旧扫描进程）出现 1 次 `boot-budget` 毛刺 —— `orchestrator.apply()` 752.1ms > 500ms 预算；单独重跑该文件 8 次中 1 次同样毛刺，之后两次全量均通过。该门禁按墙上时间判定，与本次改动无关，未修改其阈值。

## 边界

- 不修改客户端 profile，不修改安装里的 `dsh.cmd`；只在内存里换启动方式。
- 仅 Windows shell 启动器（`.cmd`/`.bat`）生效；`.exe`、`.mjs` 脚本入口与加速核路径不变。
- 回退失败（安装根 / 宿主 exe 缺失）不改动原 spec，错误仍走既有 `runtime-spawn-failed` 落盘路径。
- 端口分配、Job Object `kill-on-close`、鉴权、路由与退出码语义均未改动。
