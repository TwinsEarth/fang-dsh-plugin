# RELEASE v3.13.3

## 主题

代码级加固 + Bug 修复：`modules`（客户端模块系统）的禁用位不再被原样重放，启动失败路径必须留下可回溯证据。

## 为什么发这个版本

用户报告「启动元主 Web 失败」，错误为：

```
runtime-failed · runtime-spawn-failed: exited
(forkId=rt-official-dev, homeDir=D:\ToFuture\FangData\sessions\essence-official-dev\home, profile=essence-runtime)
```

两个独立问题在一次排查里被拆开：

| 现象 | 结论 |
| --- | --- |
| 页面 `Failed to load plugins` / `bootstrap facade is missing` | 确定根因：profile 的 `modules` 行 `disabled: true`，index 不注入 |
| `runtime-spawn-failed: exited` | 未复现；三处日志（fork-startup.log / audit.jsonl / job-object.log）均无该时刻记录，但源码确认陈旧退出分支根本不写日志 |

`modules` 就是注入 `__ModuleLoader__` / `__DSH_BOOT__` 的客户端模块系统。同一 home、同一 profile、只改这一位：

| modules | index 体积 | `__ModuleLoader__` | `__DSH_BOOT__` | 未激活告警 |
| --- | --- | --- | --- | --- |
| `disabled: true` | 2,877 B | 无 | 无 | 4 条（含 `client-hmr pending: clientModules`） |
| `disabled: false` | 47,826 B | 有 | 有 | 3 条 |

该位在运行态 profile 建立时（23:57 那次运行）就已经是 `true`，来自元主 overlay 的早期捕获；`applyForkStagedLoadingSurface` 以前只合并 `config.stagedLoading`、原样保留 `disabled`，因此每次启动都把"模块系统关闭"重放一遍。

## 变更

- **加固：`modules` 禁用位强制修复**（`src/plugins/forker.mjs`）
  - `applyForkStagedLoadingSurface` 在写入分阶段加载配置前先检查 `modules.disabled === true`，命中即改回 `false`，返回值带 `modulesRepaired`。
  - 原先 `staged.stages.length === 0` 会提前返回、连修复机会都没有；现在提前返回前也会修复并落盘。
  - 审计 `fork-created` 增记 `modulesDisabledRepaired: true`，便于事后确认修过谁。
- **修复：陈旧退出 / spawn 异常落盘**（`forker.mjs`）
  - `finishStale`（上一个子进程在 stop+respawn 后迟到退出）此前直接结算，不写 `run/fork-startup.log`；现在写入 `# stale-exit code=… childPid=… currentChildPid=…`，并返回 `staleExit`、`pid`、`currentChildPid`、`outputBytes`。
  - `child.once('error')` 同样落盘（`spawn-error` / `stale-spawn-error`）。
  - `dumpStartupLog` 头部固定加 `# output-bytes=N tails=M`：即使子进程一个字都没输出，日志也自证"零输出"，而不是让人误以为是没写日志。
- **修复：错误信息带证据**（`src/plugins/orchestrator.mjs`）
  - `runtime-spawn-failed` 追加 `pid=…`、`stale-exit=true`、`output-bytes=…`；此前这三项都不存在，用户端只有一个裸 `exited`。

## 实测

- 手工直跑同一 home/profile（端口 18999）：`modules` 禁用 → 页面 2,877 B、零注入；启用 → 47,826 B、注入齐全，`client-hmr` 告警消失。
- 正常路径 168 秒长跑：进程不退出，页面体积恒定 47,826 B。
- 正式接口启动（`POST /fang/api/essence/runtime`，修正 overlay 后）：19 秒返回 `ok:true, pid=16940, port=18000`，页面 47,826 B、`__ModuleLoader__` / `__DSH_BOOT__` 齐全。
- 运行态随后消失的原因已查清：DSH 桌面端在 05:46 退出，运行态子进程挂在 Job Object（`kill-on-close`）上被连带清理，`D:\DSH\*` 进程数为 0、58694 无监听；不是崩溃，也不是本版本修复对象。

## 门禁

- preflight GREEN（3.13.3）：版本三处一致、许可与分层、`node --check client.js`、crash-safety 10/10、allow-list、main-city source gate **grade=A / blockers=0**。
- 全量串行回归：**pass 1719 / fail 0 / skipped 3（493.3s）**；e2e 实机（真实 dsh mother + fork）**126/126（35.3s）**。
- 打包后复验：package smoke、crash-safety、allow-list、main-city package gate 全部 PASS。
- 产物：`dist/dsh-fang-3.13.3.tgz` —— 988,334 bytes / 214 entries / sha256 `c8396db8e48cce6d6d5e46ad492294f41a90c65bb833dee696c75adab0322afc`。

## 风险与边界

- 只修复"模块系统被关闭"这一确定红屏的状态；不碰分阶段加载的包清单与延迟阈值，也不改宿主编发 index 的策略。
- 仅在失败路径增加落盘与字段；成功路径、端口分配、Job Object 语义、鉴权与路由均不变。
- `modules` 被强制启用后，profile 里若确有"故意关掉模块系统"的诉求，会在下次启动被覆盖；这是有意取舍（关掉它等于必然红屏）。
- 本次按用户指定直接以 `v3.13.3` 发布，`3.13.2` 未被占用（无对应 tag / npm 版本）。

## 回滚锚点

- 上一稳定发布：v3.13.1（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.13.1.tgz` 重新部署；本次无数据迁移、无新增配置项。
