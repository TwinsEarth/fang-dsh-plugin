# AUDIT v3.13.3

- 日期：2026-12-06
- 基线：v3.13.1（commit `f85cf6e`）
- 目标：v3.13.3（按用户指定，跳过 3.13.2）

## 范围

- `src/plugins/forker.mjs`
  - `applyForkStagedLoadingSurface()`：在写 `stagedLoading` 之前检查 `modules` 行；`disabled === true` 时改回 `false` 并置 `modulesRepaired = true`。
  - 该函数原先在 `staged.stages.length === 0` 时提前返回（此时不会碰 `modules`）；现在提前返回分支也会在需要时写回修复结果。
  - 未命中 `modules` 行时行为不变（仍 push 一条带 `stagedLoading` 的启用态条目）。
  - spawn 审计：`fork-created` 事件在 `modulesRepaired === true` 时追加 `modulesDisabledRepaired: true`。
  - `dumpStartupLog()`：写盘内容头部追加 `# output-bytes=<采集字节数> tails=<行数>`，token 脱敏规则不变。
  - `child.once('exit')` 的陈旧分支（`rec.child !== child`）：写 `# stale-exit code=… signal=… kind=… childPid=… currentChildPid=…`，`finishStale` 结果新增 `staleExit / pid / currentChildPid / outputBytes`。
  - `child.once('error')`：陈旧分支写 `# stale-spawn-error …`；常规分支写 `# spawn-error message=…`，结果新增 `pid / outputBytes`。
  - 正常退出 `finish(...)` 结果补 `pid / outputBytes`（成功路径逻辑未改）。
- `src/plugins/orchestrator.mjs`
  - `startEssenceRuntime` 的失败分支：错误串追加 `pid`、`stale-exit=true`、`output-bytes`，与既有 `message / spec / log` 并列，长度仍受 400 字符截断约束（log 部分）。
- 测试
  - `test/staged-loading.test.mjs`：新增 2 条（禁用位修复；无 stage 包也修复），并在原用例断言 `modulesRepaired === false`。
  - `test/forker.test.mjs`：`spawn reports crash …` 用例新增 6 条断言（pid、outputBytes、`fork-startup.log` 存在且含 `# output-bytes=` 与子进程 stderr）。
  - `test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs` 版本钉升至 `3.13.3`。
- 版本与文档
  - `package.json`、`package-lock.json`（2 处）、`src/kernel/types.mjs` 升至 `3.13.3`；`README.md` 发布线同步。
  - `docs/CHANGELOG.md` 追加 v3.13.3；新增本审计与 `docs/RELEASE-v3.13.3.md`。

## 实测依据

- 元主运行态（`homeDir=D:\ToFuture\FangData\sessions\essence-official-dev\home`，`profile=essence-runtime`）：
  - `modules` 行禁用：`GET /?token=` 返回 HTTP 200 / **2,877 bytes**，`__ModuleLoader__` 与 `__DSH_BOOT__` 均不存在；stderr 4 条未激活告警，其中 `client-hmr (@deepseek-ai/dsh-client-hmr): pending (waiting for service: clientModules)`。
  - 仅把该位改为启用后（同 home、同 profile、端口 18999）：**47,826 bytes**，两者均存在，告警降为 3 条。
  - `modules` 启用的进程连续运行 168 秒，页面体积恒定 47,826 B，未退出。
  - 正式接口启动（修正 overlay 后）：`ok:true, pid=16940, port=18000`，19 秒返回；`merged/profile/cordis.patch.yml` 与运行态 profile 均为 `modules.disabled=false`。
- 失败现场三处日志交叉核对（05:31 那次 `exited`）：`run/fork-startup.log` mtime 停在 04:25:55、`run/job-object.log` 最后事件 04:25:54、`mirror/desktop/audit.jsonl` 最后写入 05:06:54 —— 均无 05:31 记录。源码确认该情形对应的 `finishStale` 分支不调用 `dumpStartupLog`，与日志缺失一致。
- 05:43 / 05:46 两次运行态消失：`D:\DSH\*` 进程数在 05:46 后为 0、58694 端口无监听，`run/job-object.json` 为 `mode: kill-on-close`，判定为宿主退出连带清理，不是运行态自身崩溃。

## 未做与原因

- **未改宿主编发 index 的策略**：`modules` 被禁用时下发裸壳属于宿主行为；插件侧能做的是不让这个禁用位出现，改不了"未注入也放行 index"。
- **未把 `finishStale` 改成忽略陈旧退出**：该分支存在的意义就是让"被替换掉的旧启动尝试"及时结算，改成立即忽略会让调用方等到超时；本次只补齐证据与字段，不动结算语义。
- **未补 `qrcode` / `js-yaml` / `@twinsearth/dsh-fang-web-entry` 三个缺失依赖**：它们只让可选插件 `failed to import` 告警，不参与 index 注入，也不影响页面；属元主 profile 的依赖安装问题，未在本次范围内。
- **未新增"modules 必须启用"的启动前硬校验**：当前修复点在 spawn 前的 patch 写入处，已经覆盖所有 fork 与元主运行态；再加一道校验属于重复防线，留待出现其他写入路径时再评估。

## 风险

- `modules` 被强制启用后，profile 里若有"故意关闭模块系统"的配置会在下次启动被覆盖 —— 该状态必然导致红屏，属有意取舍。
- 陈旧退出现在会多写一次 `fork-startup.log`（覆盖式写入），若同一 fork 短时间内多次失败，只保留最后一次现场；这是既有设计（单文件覆盖），未改。
- `output-bytes` 取自滚动缓冲区当前文本长度（上限 `SCAN_TEXT_LIMIT`），并非子进程累计输出总量；用于判断"有没有输出"足够，不能当作完整字节统计。
