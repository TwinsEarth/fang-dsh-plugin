# RELEASE v3.13.1

## 主题

启动路径去同步阻塞：文件桥 ACL 检查与 AI key 的 DPAPI 恢复移出宿主事件循环关键路径，并新增启动预算门禁，防止后续把同步子进程加回 `apply()`。

## 为什么发这个版本

用户报告「3.13.0 元主 Web 启动失败」，红屏为 `HARNESS / Failed to load plugins` 与 `web boot: window.__ModuleLoader__ bootstrap facade is missing`。

排查结论（实测，非推测）：

| 同一套 15-bundle profile，隔离 DSH_HOME | 启动到 web URL |
| --- | --- |
| fang 3.13.0 | 19.1 s |
| fang 3.12.3 | 51.2 s |
| 移除 fang | 17.0 s |

3.13.0 不是回归源；3.12.3 在该 profile 下更慢。发布包本身在干净 profile 与完整桌面插件集里都能正常启动，首页包含 `__ModuleLoader__` 与 `__DSH_BOOT__`，无插件加载错误。

真正的机制是：宿主启动期间的同步阻塞会冻结事件循环，此时首页以无注入的裸 HTML 返回，DSH 前端随即报 facade missing。该文案与"未就绪是否放行 index"属于宿主，插件包改不到；本版本消除 fang 自身的两处同步子进程。

## 变更

- **文件桥 ACL 检查异步化**（`src/plugins/approver.mjs`）：`execFileSync('icacls')` → `execFile` + Promise；判定逻辑（宽主体写授权拒绝、继承只读条目不判危险）原样保留。轮询定时器与子进程均 `unref`。
- **失败关闭不变**：探测未完成或失败时文件桥保持关闭；`status().bridge.checked` 由异步结果回填，`dispose` 后不再执行桥命令。
- **AI key 恢复移出 apply**（`src/plugins/decision-center.mjs`）：持久化 key 的恢复改为 `setTimeout(0)` 后的 `loadAsync()`；`apply()` 保持同步，路由与服务注册不再等待 PowerShell。
- **backend 探测异步 + 缓存**（`src/lib/ai-secret-store.mjs`）：新增 `asyncRunner`、`detectSecretBackendAsync`、`ensureBackendAsync`、`warm()`、`peekCapabilities()`、`loadAsync()`；探测结果回填缓存，后续同步 getter 不再拉起子进程。
- **状态接口零探测**：`aiStatus().persistence` 用 `peekCapabilities()`，未完成时如实返回 `{ backend: 'probing', pending: true }`；未保存过 key 的宿主不做任何探测。

## 新增测试

- `test/boot-budget.test.mjs`（新增）：关键函数体禁止同步子进程；14 个插件 × 2 角色实测 `apply()` 同步且单个 < 500 ms；AI key 恢复为延迟执行。
- `test/approver.test.mjs`：默认 ACL 检查下 apply 立即返回；探测未完成前桥命令不得执行。
- `test/ai-secret-store.test.mjs`：`peekCapabilities` 不触发同步探测；`loadAsync` 不走同步 runner 且结果与 `load()` 一致；无元数据不探测。

## 门禁

- preflight GREEN：版本三处一致、许可与分层、`node --check client.js`、crash-safety 10/10、allow-list 130 路由 0 findings、main-city source gate grade=A / blockers=0。
- 全量串行回归：pass 1717 / fail 0 / skipped 3（495.5s）。
- e2e 实机（真实 dsh mother + fork）：126/126（49.4s）。
- 打包后复验：package smoke、crash-safety、allow-list、main-city package gate 全部 PASS。
- 产物：`dist/dsh-fang-3.13.1.tgz`；因构建含打包时间戳，sha256 以最终一次 GREEN 构建的 `.tgz.sha256` 为准。

## 风险与边界

- 只消除 fang 自身在启动路径上的同步阻塞，不承诺宿主整体启动时间；`bootstrap facade is missing` 的彻底治理需宿主在插件图就绪前不放行 index，属上游改动。
- 文件桥在 ACL 结论出来前不消费命令，极端情况下首次桥命令会比 3.13.0 晚一个探测周期，安全性不降低。
- AI key 恢复为异步，宿主打开后极短时间内 `persistence` 可能显示 `probing`；恢复失败只意味着本次不用持久化 key，不影响内存态配置。
- 不改采样间隔、内存阈值、Safe Mode、鉴权与路由；不修改 DSH 客户端 profile、不热加载、不重启宿主。

## 回滚锚点

- 上一稳定发布：v3.13.0（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.13.0.tgz` 重新部署；无数据迁移、无新增配置项。
