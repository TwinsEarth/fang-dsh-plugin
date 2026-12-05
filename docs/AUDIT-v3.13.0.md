# AUDIT v3.13.0

- 日期：2026-12-05
- 基线：v3.12.3
- 目标：v3.13.0

## 范围

- `src/lib/memory-guard.mjs`
  - 新增 `createProcessTreeIndex(rows)`：一次扫描建立 `byParent`（子列表）与 `byPid`（首行）；`byPid` 保留重复 PID 的第一次出现，等价旧 `rows.find()`。
  - `selectProcessTree(rows, rootPid, depthLimit, index)` 新增可选第四参数复用索引；不传时按原逻辑自建，调用方行为不变。
  - 新增 `createAsyncOverlapGuard(run)`：`running` 期间重叠调用直接返回 `{ ok: true, skipped: 'busy' }`，成功与异常都经 `finally` 复位。
- `src/plugins/orchestrator.mjs`
  - `memoryWatchdogTick` / `hostWatchdogTick` 的执行体改名为 `runMemoryWatchdogTick` / `runHostWatchdogTick`，对外由 guard 包装导出。
  - fresh process table 路径只建一次 `processIndex`，同时用于 `recordForkMemory()`、`browserWatchdogTick()` 与 `currentForkCommitMB()`；cached-table tick 不再重复建索引。
  - 中间 tick 仍执行 liveness 心跳与到期 CDP 采样，仅进程树聚合按 `memoryProcessScanIntervalMs`（30s）节奏复用缓存。
- `client.js`
  - 新增 `SLOW_POLL_EVERY = 4`；仅 `fork-core` 与 `install-stats` 在后台 silent 周期每 4 次请求一次，跳过的周期以 `null` 占位，处理阶段跳过对 `S.forkCore` / `S.installStats` 的赋值。
  - 首次非 silent 刷新、手动刷新仍拉全量；其余七类母体接口周期不变。
  - `destroy()` 失效 `refreshSeq`、清理 toast / 提醒归档 / modal 归档 / derive ticker、遍历清理 `S.noticeTimers`、清空 `S.forkSessions` 与 `forkSeq`。
- 测试
  - `test/memory-guard.test.mjs`：索引等价性（重复 PID、缺失根、环去重、深度上限）与 guard 语义（`busy` 跳过、异常后释放）。
  - `test/memory-watch-sampling.test.mjs`：编排器共享索引接线与中间 tick 不重建索引。
  - `test/v3810-host-redline.test.mjs`：宿主机红线断言随实现调整。
  - `test/client-performance-dom.test.mjs`（新增）：慢通道请求计数与渲染非劣性。
  - `test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`：版本钉由 `3.12.3` 升至 `3.13.0`。
- 版本与文档
  - `package.json`、`package-lock.json`、`src/kernel/types.mjs` 升至 `3.13.0`。
  - 新增本审计、v3.13.0 发布记录与性能报告 `docs/PERFORMANCE-OPTIMIZATION-v3.12.3.md`；`docs/CHANGELOG.md` 追加 v3.13.0。

## 设计依据

- 基线：4096 行进程表 / 64 树 / 深度 32，21 对样本，生产进程树微基准基线 17.9739 ms。
- 预登记门槛（先定后测）：SVG 图标模板缓存要求配对中位改善 ≥ 1 ms；Windows 完整内存探针慢变缓存要求 ≥ 50 ms；Web 渲染非劣性边界为 -5 ms。
- 采样频率与安全阈值不是可交易项：`memoryWatchIntervalMs` 15000、`memoryProcessScanIntervalMs` 30000、`browserCdpSampleIntervalMs` 15000 全部不变；Host JS heap 1024/1536/2048 MB、session footprint 3000/3600/3900 MB、单 session 文件 200/300/500 MB 全部不变。

## 验证

- 全量串行回归：tests 1722 / pass 1709 / fail 0 / skipped 3 / todo 10（516.8s）。
- 进程树微基准：生产 0.7842 ms，配对中位改善 16.9979 ms，95% 区间 `[15.4462, 18.0110]` ms，ACCEPT。
- Web 慢通道：四周期九类接口请求 36→30（-16.67%）；渲染配对中位改善 2.2926 ms，区间 `[-0.7360, 6.3758]` ms，下界优于 -5 ms，PASS；DOM 哈希一致。
- 被拒候选：SVG 图标缓存区间 `[0.6988, 10.3396]` ms 下界未过 1 ms；Windows 探针慢变缓存区间 `[25.4195, 90.9841]` ms 下界未过 50 ms；两者均未进入生产树。
- `node --check client.js`：通过。
- e2e 实机：126/126。

## 风险与边界

- 慢通道使 `fork-core` 与 `install-stats` 的后台可见延迟由 15s 变为最长 60s；首次进入与手动刷新不受影响，属可接受的陈旧度换取请求量下降。
- guard 的 `skipped: 'busy'` 是真实跳过，不是成功；调用方若把返回值当结果消费需注意该字段。
- 索引复用依赖传入的 `rows` 与索引同源；跨表复用会得到旧快照，代码中仅在单次 tick 内复用。
- 进程树深度上限 32、树数上限 64、索引行数 4096 的既有截断语义未变，超限仍是局部视图而非错误。
- 未修改 Safe Mode 判定、内存阈值触发路径、`重启母体` / `释放全部内存` 的可用条件与后端路由。

## 回滚

- 回退 `dist/dsh-fang-3.12.3.tgz`；无数据迁移，无配置项新增，profile 与分身数据布局不变。
