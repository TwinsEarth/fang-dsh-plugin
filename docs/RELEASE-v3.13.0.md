# RELEASE v3.13.0

## 主题

元主与分身 Web 侧的性能、内存与参数优化：进程树改为单次共享索引，两个看门狗加异步防重入，母体慢变接口改走 60 秒慢通道，面板 `destroy()` 补齐清理。安全阈值与采样间隔全部未动。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.13.0` |
| tarball | `dist/dsh-fang-3.13.0.tgz` |
| 大小 | 984,511 bytes |
| 条目数 | 214 |
| sha256 | `6f8325144108b2e5dad3ab3bf33994d4c2622b750b63014d1fc9df4e96965cc8` |
| preflight | `dist/preflight.json`（GREEN，2026-12-05T08:24:44Z） |

## 变更

- **进程树单次共享索引**：`createProcessTreeIndex()` 一次建立 `byParent` / `byPid`，`selectProcessTree()` 支持外部索引复用；`byPid` 保留重复 PID 首行，与旧 `rows.find()` 一致。编排器在一个 fresh process table 上只建一次索引，贯穿内存记录、浏览器看门狗与 commit 汇总。
- **双看门狗异步防重入**：新增 `createAsyncOverlapGuard()`；重叠 tick 返回 `{ ok: true, skipped: 'busy' }`，异常经 `finally` 释放。目的是阻止慢 PowerShell/CIM、CDP 跨周期叠加，不降低采样频率。
- **慢变接口慢通道**：`SLOW_POLL_EVERY = 4`，仅 `fork-core` 与 `install-stats` 每 4 个后台周期（60 秒）请求一次；四周期九类接口请求 36→30（-16.67%）。首次进入与手动刷新仍拉全量，跳过的周期以 `null` 占位，不覆盖既有状态。
- **销毁清理**：`destroy()` 失效 `refreshSeq`，清理 toast、提醒归档、modal 归档、derive ticker、`S.noticeTimers`，清空 `S.forkSessions` 与 `forkSeq`。
- **未采用**：SVG 图标模板缓存（区间下界 0.6988 ms 未过 1 ms 门槛）与 Windows 完整探针慢变缓存（下界 25.4195 ms 未过 50 ms 门槛）均 REJECT，未进入生产树。

## 定向验证

- 进程树微基准（4096 行 / 64 树 / 深度 32，21 对）：基线 17.9739 ms → 生产 0.7842 ms，配对中位改善 16.9979 ms，95% 区间 `[15.4462, 18.0110]` ms。
- Web 慢通道（JSDOM，四周期）：请求 36→30；渲染配对中位改善 2.2926 ms，区间 `[-0.7360, 6.3758]` ms，优于 -5 ms 非劣性边界；DOM 完整哈希一致。
- `test/client-performance-dom.test.mjs`、`test/memory-guard.test.mjs`、`test/memory-watch-sampling.test.mjs`、`test/v3810-host-redline.test.mjs` 全绿。

## 门禁

- 全量测试：pass=1709 / fail=0 / skip=3（604.7s）
- e2e：126/126（139.4s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：A（blockers=0）
- 构建：`dist/dsh-fang-3.13.0.tgz`，984,511 bytes / 214 entries / sha256 `6f8325144108b2e5dad3ab3bf33994d4c2622b750b63014d1fc9df4e96965cc8`
- preflight：GREEN（`dist/preflight.json`，2026-12-05T08:24:44Z）

## 资产

- npm：https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.13.0 （shasum `e7ba5d6cb1ca3c6b918cdcb5834d91b603e94f6c`）
- GitHub Release：https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.13.0 （tarball + `.sha256`）
- 本地交付：`E:\DB\Fang\v3.12.3\dist`（`dsh-fang-3.13.0.tgz` 与 `dsh-fang-3.13.0.tgz.sha256`）

## 风险与边界

- 慢通道把 `fork-core` / `install-stats` 的后台陈旧度上限由 15 秒抬到 60 秒；首屏与手动刷新不受影响。
- `skipped: 'busy'` 是真实跳过而非成功，消费返回值时需区分。
- 索引复用只在单次 tick 内有效，跨表复用会读到旧快照。
- 采样间隔、Host JS heap / session footprint / 单 session 文件阈值、Safe Mode 判定与后端路由均未修改。
- 不修改 DSH 客户端 profile、不热加载、不重启宿主。

## 回滚锚点

- 上一稳定发布：v3.12.3（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.12.3.tgz` 重新部署；无数据迁移、无新增配置项。
