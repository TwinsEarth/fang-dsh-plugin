# 瓮城 v3.12.3：元主 & 分身 Web 性能、内存与参数优化报告

- 日期：2026-12-05
- 仓库：`E:\DB\Fang\v3.12.3`
- 基线提交：`e620081887207bd2ae56d255f10971dfe5fc55c1`
- 运行环境：Windows、Node.js `v22.23.2`
- 版本：保持 `3.12.3`，未修改版本号
- 交付状态：本地源码、测试与测量材料；未提交、未 push、未发布

## 1. 结论先行

本轮实际落地了三组优化：

1. **Windows 进程树统计改为单次共享索引**：同一份新进程表只建立一次 PID/parent 索引，分身、托管浏览器和 Commit 汇总共同复用；最终生产源码微基准达到预登记门槛。
2. **内存与 Host 看门狗增加异步防重入**：慢 PowerShell/CIM、CDP 或关闭流程跨越下一个周期时，同一看门狗返回 `skipped: busy`，不叠加执行；成功和异常都会释放门闩。
3. **母体 Web 慢变接口进入 60 秒慢通道**：仅 `fork-core`、`install-stats` 每 4 个后台周期请求一次；首次/手动刷新仍拉全量，其余七类母体接口仍按 15 秒周期刷新。四个后台周期的九类接口请求数由 36 降为 30，减少 6 次（16.67%），且 DOM 等价、渲染非劣性通过。

同时补全面板销毁清理，失效旧刷新序号，清理提醒、归档、弹层定时器及分身会话/序号缓存。

两项候选经测量后**未并入最终源码**：

- Windows 完整内存探针的慢变缓存：区间下界未过预登记 50 ms 门槛。
- SVG 图标模板缓存：渲染改善区间下界未过预登记 1 ms 门槛；已撤回，最终源码不包含该候选。

本轮没有降低安全采样频率、没有收紧内存阈值、没有做整树 DOM diff，也没有把合成微基准结果换算成真实 DSH 端到端提升百分比。

## 2. 平台边界：Windows 与 macOS 不混用结论

| 路径 | 本轮代码作用面 | 已有证据 | 不能外推的内容 |
|---|---|---|---|
| 元主/分身 Web 通用 `client.js` | 慢变接口降频、销毁清理；母体与分身角色边界保持不变 | Node/JSDOM、模拟 API、DOM 完整标记哈希、请求计数 | 不是浏览器布局/绘制、Web Vitals 或真实 DSH 页面收益 |
| Windows 托管浏览器 | 共享进程树索引、内存/Host 防重入；既有 CDP heap/DOM/visibility 采样保持 | Windows Node 微基准、真实 PowerShell/CIM 探针、静态接线与单元测试 | 未执行真实 DSH 托管浏览器集成、内存曲线或页面回收验证 |
| macOS 官方原浏览器 | 不把 Windows CDP 控制面套到 macOS；通用 Web 修改不新增 CDP 依赖 | 系统浏览器命令的 mock 回归通过，包含 macOS `open` 路径 | 未做 macOS 真机、官方原浏览器性能/内存实测，不声称跨平台一致已验证 |

分身 Web 仍有独立回归：角色识别为分身后，后台刷新不得请求任何 `/fang/api/*` 母体接口。

Chrome DevTools 连接器本轮调用 `list_pages` 时未在默认路径找到稳定版 Chrome，因此隔离 fixture 的 CDP trace/heap snapshot **未执行**。临时回环 fixture 服务已停止；没有生成或声称 Chrome trace、heap snapshot 或真机 Web Vitals。

## 3. 已采用的真实代码变更

### 3.1 `src/lib/memory-guard.mjs`

- 新增 `createProcessTreeIndex(rows)`：一次建立 `byParent`、`byPid`。
- `selectProcessTree(rows, rootPid, index = null)` 新增可选索引参数；不传时保持原有用法，自行创建索引。
- `byPid` 保留重复 PID 的第一行，匹配旧 `rows.find()` 语义。
- 保持原有深度优先顺序、缺失根节点、环去重和汇总语义。
- 新增 `createAsyncOverlapGuard(run)`：重叠调用返回 `{ ok: true, skipped: 'busy' }`，`finally` 保证异常后释放。

### 3.2 `src/plugins/orchestrator.mjs`

- fresh process table 上只创建一次 `processIndex`。
- 同一索引传入 `recordForkMemory()`、`browserWatchdogTick()`、`currentForkCommitMB()`。
- cached-table tick 不创建新索引；原有“中间 tick 只做 liveness/到期 CDP”的逻辑不变。
- 原执行体重命名为 `runMemoryWatchdogTick`、`runHostWatchdogTick`，对外名称由防重入 guard 包装；定时器仍调用原名称。

### 3.3 `client.js`

- 新增 `SLOW_POLL_EVERY = 4`，只影响后台 `silent` 刷新。
- `options.manual`、非 silent 首次刷新及每第 4 个 silent 周期仍请求 `fork-core`、`install-stats`。
- 慢通道未请求的周期使用 `null` 占位，且**不覆盖**现有 `S.forkCore`、`S.installStats`，不会把跳过误写成网络错误。
- `destroy()` 增加：
  - `refreshSeq += 1`，使未完成响应失效；
  - 清理 toast、提醒归档、modal 归档和 derive ticker；
  - 清理 `S.noticeTimers` 中全部定时器；
  - 清空 `S.forkSessions`、`forkSeq`。
- 测试钩子仅在既有 `__FANG_TEST_HOOK__` 模式下暴露，不影响正常页面入口。

### 3.4 回归测试

- `test/memory-guard.test.mjs`：重复 PID、环、缺失根、顺序、共享索引；防重入成功、异常释放、重叠跳过。
- `test/client-performance-dom.test.mjs`：慢通道请求计数与状态保留、手动全量刷新、分身零母体 API、销毁清理。
- `test/memory-watch-sampling.test.mjs`：共享索引贯穿调用链、两个看门狗 guard 接线。
- `test/v3810-host-redline.test.mjs`：保留 15 秒 Host 采样与紧急安全断言，同时匹配新的执行体 + guard 结构。

## 4. 参数配置取舍

| 参数/常量 | 当前值 | 本轮处理 |
|---|---:|---|
| Web 主轮询 `POLL_MS` | 15000 ms | 不变 |
| Web 慢通道 `SLOW_POLL_EVERY` | 4 个后台周期，即 60000 ms | 新增；仅两个慢变接口 |
| 图标模板缓存 | 无 | 候选未过门槛，最终不加入 |
| `memoryWatchIntervalMs` | 15000 ms | 不变 |
| `memoryProcessScanIntervalMs` | 30000 ms | 不变 |
| `browserCdpSampleIntervalMs` | 15000 ms | 不变 |
| Host JS heap warn/critical/emergency | 1024/1536/2048 MB | 不变 |
| session footprint 总阈值 | 3000/3600/3900 MB | 不变 |
| 单 session 文件阈值 | 200/300/500 MB | 不变 |

参数优化的原则是减少重复工作，而不是通过少采样或放宽阈值制造“性能提升”。本轮没有新增用户侧配置项，避免为单一固定策略扩大配置面。

## 5. A/B 证据与裁决

### 5.1 最终生产进程树索引：ACCEPT

测量直接导入当前 `src/lib/memory-guard.mjs` 的 `createProcessTreeIndex` 和 `selectProcessTree`，不再使用内联候选。

- 工作负载：4096 行确定性合成进程表、64 棵树、每树深度 32。
- 采样：预热 3 对，正式 21 对，AB/BA 交错。
- oracle：逐节点顺序、重复 PID 第一行、缺失根、环、count/commitMB 全部一致；错误 mutant 被拒绝。
- 预登记门槛：配对中位改善的 95% percentile bootstrap 区间下界 > 1 ms；10000 次重采样，seed 3123。

| 指标 | 结果 |
|---|---:|
| 基线中位耗时 | 17.9739 ms |
| 最终生产中位耗时 | 0.7842 ms |
| 配对中位改善 | 16.9979 ms |
| 95% bootstrap 区间 | [15.4462, 18.0110] ms |
| 裁决 | ACCEPT |

边界：这是 Node.js 合成 CPU 微基准，只支持“多根进程树统计算法本身改善”，不等于真实 DSH 每 15 秒端到端节省同样时间。

原始材料：

- `E:\DB\Fang\tmp\2026-12-05\1356\final-process-tree-ab.mjs`
- `E:\DB\Fang\tmp\2026-12-05\1356\process-tree-ab-final.json`
- 被测 `memory-guard.mjs` SHA-256：`5f995e96275a6a73d96f8d245351854b485797ce61b8ba3baf65c308123ebe8a`

### 5.2 最终 Web 慢通道 + 渲染非劣性：ACCEPT

最终源码不包含 SVG 缓存。两侧加载同一基线数据和 64 个模拟任务，使用相同测试导出；正式测量前后均核对 DOM。

- 工作负载：4099 个 DOM 节点、400 个 SVG、761 个按钮。
- oracle：完整 `innerHTML` SHA-256、文本哈希、节点/SVG/按钮数全部一致。
- 渲染：21 对 AB/BA；最终实验预登记为非劣性，配对改善区间下界必须 > -5 ms。
- 请求量：四个后台周期必须由 36 降为 30。

| 指标 | 结果 |
|---|---:|
| 基线渲染中位耗时 | 107.9018 ms |
| 最终生产渲染中位耗时 | 106.0654 ms |
| 配对中位改善 | 2.2926 ms |
| 95% bootstrap 区间 | [-0.7360, 6.3758] ms |
| 渲染非劣性 | PASS |
| 四周期请求量 | 36 → 30 |
| 慢变接口每路径请求量 | 4 → 1 |
| 其余七类接口每路径请求量 | 4 → 4，不变 |
| 裁决 | ACCEPT |

区间跨过 0，因此**不宣称渲染显著加速**；通过的结论是“请求量确定下降，且未检出超过预登记边界的渲染回退”。

原始材料：

- `E:\DB\Fang\tmp\2026-12-05\1356\final-web-ab.mjs`
- `E:\DB\Fang\tmp\2026-12-05\1356\web-jsdom-ab-final.json`
- `E:\DB\Fang\tmp\2026-12-05\1356\client-baseline-head.js`
- 最终 `client.js` SHA-256：`e72894b588f64c5a9279ef03e5a93071d7913f9a1e5a82462dd2e9c2b3f6e319`

边界：JSDOM + 模拟 API；不测量真实浏览器布局、绘制、交互延迟或 macOS 表现。

### 5.3 Windows 完整内存探针慢变缓存：REJECT，未采用

steady-state、慢变缓存已预热条件下，11 对交错样本：

| 指标 | 结果 |
|---|---:|
| 完整探针中位 | 794.7626 ms |
| 轻量探针中位 | 709.1962 ms |
| 配对中位改善 | 67.4725 ms |
| 95% bootstrap 区间 | [25.4195, 90.9841] ms |
| 预登记门槛 | 区间下界 > 50 ms |
| 裁决 | REJECT |

虽然点估计超过 50 ms，但区间下界未过门槛，因此没有新增慢变缓存配置，`readSystemMemory()` 的完整 PowerShell 查询保持原样。

原始材料：`probe-ab.mjs`、`windows-static-cache-ab.json`。

### 5.4 SVG 图标模板缓存：REJECT，已撤回

组合候选测量时：4099 DOM 节点、400 SVG、21 对 AB/BA。

| 指标 | 结果 |
|---|---:|
| 基线中位 | 117.0969 ms |
| 候选中位 | 109.1838 ms |
| 配对中位改善 | 6.5883 ms |
| 95% bootstrap 区间 | [0.6988, 10.3396] ms |
| 预登记门槛 | 区间下界 > 1 ms |
| 裁决 | REJECT |

完整 DOM 哈希一致，但下界 0.6988 ms 未过 1 ms，因此没有保留在最终 `client.js` 中。

可复测归档：

- `client-icon-cache-candidate.js`，SHA-256 `703ab6731085abf38b12213b3697693b5938fba92c1c84223025fce63689b9b9`
- `icon-cache-ab.mjs`
- `web-icon-cache-ab-rejected.json`

### 5.5 Windows 探针成本背景，不作为收益 claim

5 次强制实测中：完整内存探针约 780–919 ms；lite 全进程表约 617–722 ms，进程表当时为 281 行。它证明探针存在实际 I/O/进程启动成本，但不证明真实宿主已出现可感知卡顿。

原始材料：`baseline.mjs`、`windows-probe-baseline.json`。

## 6. 回归与静态检查

最终源码语法检查：

- `client.js`
- `src/lib/memory-guard.mjs`
- `src/plugins/orchestrator.mjs`

定向测试已覆盖并通过：

- 内存树索引与异步防重入。
- 母体慢通道、手动全量、分身零母体 API、销毁清理。
- Windows 看门狗 15 秒采样、30 秒进程表复用、CDP 到期采样。
- Host 紧急关单顺序、Safe Mode latch、Job Object 等既有安全契约。
- macOS 系统浏览器 `open` 命令的 mock 路径。

最终全量串行回归：**PASS**，命令退出码 0。

| 指标 | 结果 |
|---|---:|
| tests | 1722 |
| pass | 1709 |
| fail | 0 |
| cancelled | 0 |
| skipped | 3 |
| todo | 10 |
| duration_ms | 516809.0394（约 8 分 36.809 秒） |

最终日志：`E:\DB\Fang\tmp\2026-12-05\1356\full-regression-final.tap.log`

日志 SHA-256：`adef86b1805cbe04f1586ba4dd04306b3ed73b48e0434a25c91f9b5f04c1886d`。日志中无 `not ok`。

性能样本、复测脚本、拒绝候选与最终回归日志的哈希索引：`E:\DB\Fang\tmp\2026-12-05\1356\performance-evidence-index.json`。

说明：早先包含已撤回 SVG 候选的运行已主动停止，不计作最终回归证据。

## 7. 复测命令

在仓库 `E:\DB\Fang\v3.12.3` 中执行：

```powershell
node --test --test-concurrency=1 'test/*.test.mjs'
node --test 'test/memory-guard.test.mjs' 'test/client-performance-dom.test.mjs' 'test/browser-system-fallback.test.mjs'
node --test 'test/memory-watch-sampling.test.mjs' 'test/v3810-host-redline.test.mjs'
node 'E:\DB\Fang\tmp\2026-12-05\1356\final-process-tree-ab.mjs'
node 'E:\DB\Fang\tmp\2026-12-05\1356\final-web-ab.mjs'
```

复测脚本中的门槛、原始样本、bootstrap 种子、源码哈希和边界说明均随 JSON 保存。证据文件 SHA-256 见 `performance-evidence-index.json`。

## 8. 回滚与发布边界

- 本轮文件均为本地未提交改动；没有更新已发布 `v3.12.3` tag、Release、npm 包或 `dist` 资产。
- 回滚只应针对本报告列出的生产与测试文件逐份核对，不执行整树 `reset`，不覆盖其他工作。
- 生产回滚范围：`client.js`、`src/lib/memory-guard.mjs`、`src/plugins/orchestrator.mjs`。
- 测试回滚范围：本报告第 3.4 节列出的文件；新增 `client-performance-dom.test.mjs` 单独处理。
- 未经明确授权，不执行 commit、push、PR、npm publish、git tag、Release、市场索引或 DSH 热加载。

## 9. 尚未闭合的真实集成项

以下不是本轮已完成项：

1. 真实 DSH 元主/分身 Web 的 Chrome trace、长期 heap/DOM 曲线和交互延迟。
2. Windows CDP 托管浏览器在多分身压力下的进程树、页面回收和看门狗重叠事件实测。
3. macOS 官方原浏览器的真机性能、内存与跨平台一致性验证。
4. 真实接口慢响应下的慢通道 SLA；当前 60 秒是配置策略，真实网络耗时未测量。

后续若补做，应继续使用隔离实例/测试页面，分别形成 Windows CDP 与 macOS 官方原浏览器证据，不能互相替代。
