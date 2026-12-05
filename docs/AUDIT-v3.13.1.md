# AUDIT v3.13.1

- 日期：2026-12-06
- 基线：v3.13.0（commit `cf125be`）
- 目标：v3.13.1

## 范围

- `src/plugins/approver.mjs`
  - 删除 `execFileSync` 引入，改为 `execFile`。
  - 原 `checkBridgeAcl(dir)` 拆为纯判定 `interpretBridgeAcl(dir, st, output)` 与异步 `probeBridgeAcl(dir)`；POSIX 分支语义不变，Windows 分支改为异步 `icacls`，超时仍 5000 ms，子进程 `unref`。
  - `ensureBridgeSecurity()` 改为"启动一次异步探测 + 同步返回当前结论"：探测未 settle 时返回 false（桥关闭），settle 后回填 `bridgeAcl` 与 `bridgeSecurityChecked`；新增 `disposedBridgeProbe`，dispose 后桥永久关闭。
  - 文件桥轮询 `setInterval` 增加 `unref`。
- `src/lib/ai-secret-store.mjs`
  - 新增 `asyncRunner(command, args, input, { timeoutMs })`：`spawn` + stdin 传 secret，stdout/stderr 收集，超时 kill，`unref`；secret 不进 argv。
  - 新增 `detectSecretBackendAsync()`，判定与同步版一致。
  - store 增加 `detectionPromise` / `ensureBackendAsync()` / `decryptAsync()`，异步结果写入与同步路径共享的 `detection` 缓存。
  - 新增 `peekCapabilities()`（未探测时返回 `probing`，非 win32/linux 直接走同步判定）、`warm()`、`loadAsync()`；原同步 `save()` / `load()` / `capabilities()` 保留，供显式用户动作使用。
- `src/plugins/decision-center.mjs`
  - `apply()` 尾部的持久化 key 恢复由同步 `load()` 改为 `setTimeout(0)` 触发的 `restorePersistedAi()`，内部使用 `loadAsync()`；`disposed` 或已有 env 配置时跳过。
  - `aiPersistence()` 改用 `peekCapabilities()`，首屏 `status()` 不再触发 PowerShell。
- 测试
  - 新增 `test/boot-budget.test.mjs`：静态禁止启动关键函数内的同步子进程 + 全插件 apply 实测耗时 + AI 恢复延迟断言。
  - `test/approver.test.mjs`、`test/ai-secret-store.test.mjs` 各补 2 / 3 条用例。
  - `test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs` 版本钉升至 `3.13.1`。
- 版本与文档
  - `package.json`、`package-lock.json`、`src/kernel/types.mjs` 升至 `3.13.1`；`README.md` 发布线同步。
  - `docs/CHANGELOG.md` 追加 v3.13.1；新增本审计与 `docs/RELEASE-v3.13.1.md`。

## 实测依据

- 同一套桌面 15-bundle profile 复制到隔离 `DSH_HOME`，用真实 `DeepSeek Harness.exe` 启动：
  - fang 3.13.0：`dsh web:` URL 于 19123 ms 出现，首个含 `__ModuleLoader__` 的 200 页面于 19330 ms 获得（48,302 bytes）。
  - fang 3.12.3：51190 ms / 51475 ms。
  - 移除 fang：16975 ms / 17132 ms。
- 结论：3.13.0 相对 3.12.3 无启动回归；宿主启动本身偏慢，同步阻塞是会放大该现象的实际因素。
- 定向回归：`approver` 25 项、`ai-secret-store` 6 项、`decision-center` 81 项，合计 112 项全绿；`boot-budget` 3 项全绿；`install-docs` 版本钉修正后 4 项全绿。

- 全量门禁（2026-12-06）：preflight GREEN，main-city source gate grade=A / blockers=0；全量串行回归 pass 1717 / fail 0 / skipped 3（495.5s）；e2e 实机 126/126（49.4s）；package smoke、crash-safety、allow-list、main-city package gate 全 PASS。

## 未做与原因

- **未修改宿主**：`window.__ModuleLoader__ bootstrap facade is missing` 的抛错点在 `app.asar` 的 web boot 流程，属于 DSH 上游。插件包不能可靠地阻止宿主编发未注入的 index，因此本版本只消除自身贡献，不宣称"宿主启动已提速到 X 秒"。
- **未把 apply 改为 async**：cordis 的 apply 契约是同步注册；改为 async 会推迟服务注册并破坏启动顺序，门禁已断言。
- **未删除同步 save()/load()**：显式用户动作（保存 AI key、CLI 读取）仍允许同步 DPAPI；只禁止它们出现在 apply 路径。

## 风险

- 文件桥首个命令可能延迟到 ACL 探测完成之后；安全语义为 fail-closed，不会因此放行危险目录。
- AI key 异步恢复期间 `persistence.backend` 为 `probing`，UI 需能显示该中间态。
- 启动预算 500 ms 是本机实测门槛，低性能机器上若被触发，应先排查新增同步 I/O，而不是放宽阈值。
