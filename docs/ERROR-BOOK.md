# 错误本（ERROR-BOOK）— 瓮城 dsh-fang

> 目的：同一个错误不许犯第二次。
> 规则：**接手任务前先读本文件；每修完一个错误必须当场登记一条**（不许事后补、不许删旧条目）。
> 本文件是 `AGENTS.md` 的强制配套；与代码同等重要。条目只增不改，修正写在「后续」里。

## 0. 开工前自检（30 秒，必须做）

| # | 检查 | 命令 / 位置 |
|---|---|---|
| 1 | 读 `Fang/AGENTS.md` + 本文件 | — |
| 2 | 确认项目边界：只做瓮城，`dsh-master` 冻结 | `AGENTS.md §1.2` |
| 3 | 涉及分身（fork）操作前，先看有没有会话被搬走 | `forks/<task>/quarantine-sessions/`、`storages/workspace.json` |
| 4 | 涉及 UI 前，先确认 `sidebar.panellist` 里 `fang` 还在 | 见 EB-02 的核查命令 |
| 5 | 涉及部署/安装前，先确认宿主是否在跑 | `Get-Process 'DeepSeek Harness'`；宿主在跑 → **禁止**替换 profile |
| 6 | 报「已修好」前，必须给出一条**真机/真实数据**的验证证据，不接受「代码看起来对」 | — |

## 0.1 红线清单（2026-12-01 增补，违反即停手）

| # | 红线 | 判定 |
|---|---|---|
| R1 | 禁止热加载/热替换 DSH 客户端 profile；宿主在跑时只读 | 见 EB-03 / EB-15 |
| R2 | 任何 profile 写入（含清理替身包、改 `cordis.patch.yml`、升依赖）必须先拿到用户明确授权 | 见 EB-34 / EB-36 |
| R3 | 禁止把跨平台写入路径 bug 未取证就判定为「某 OS 独有」 | 见 EB-34 / EB-35 |
| R4 | 改代码前必须核对源码树身份（`package.json` 版本 + git 分支/HEAD），旧树只读 | 见 EB-36 |
| R5 | 每定位/修复一个错误，必须当场登记本文件；不得等用户提醒、不得事后补 | 见 EB-37 |

---

## EB-01 · 2026-11-22 · 重开分身时把会话静默搬进隔离区（用户会话「丢失」）

**现象**：用户的分身（`task_mwram4u9ylki`，DSH：瓮城Plus）重开后，侧栏里只剩 3 个会话；
被置顶的 `session-65beee95`（DSH：瓮城Plus）等 4 个会话消失，用户完全不知情。

**根因**：`src/plugins/orchestrator.mjs` 的 `restoreTask()` 每次重开都调用
`applyForkSessionGuard(task)`；该函数把按 mtime 排序后第 4 个起的会话
**rename 到 `quarantine-sessions/<stamp>/…`**。这是「分身最多 3 个会话」规格的实现，
但规格说的是「上限」，不是「重开时静默清场」。

**防线（已落地/待落地）**：
1. 立刻：把隔离区会话复制回 `sessions/<workspaceKey>/`，并用
   `tools/session/workspace.mjs` 的 `attachSessionsToWorkspace()` 重新登记 `workspace.json`
   （脚本：`scratch/attach-fork-sessions.mjs`）。
2. 代码：`restoreTask()` 不得再做会话搬移；超额只在面板显示 `violation` 警告，
   搬移只能由用户显式动作（`enforceSingleSession` / 归档）触发。
3. 回归：任何改动后跑 `node --test test/*fork*session*.test.mjs`，并断言
   「restore 前后 `sessions/` 目录数量不变」。
4. 内容取证/交付：`scratch/export-transcript.mjs` 把任意会话逐帧解压成
   `session.v4.jsonl`（官方明文）+ `*-转录.md`（可读，用户/助手正文逐字保留、工具输出折叠）。
   2026-11-22 用它救回「DSH：瓮城Plus」：40,859 事件 / 1,934 条用户消息 / 11-16 → 11-22 18:32。

**教训**：任何「自动整理用户数据」的逻辑，默认都是错的；要么只警告，要么必须可撤销且有日志。

---

## EB-02 · 2026-11-22 · 左侧栏「瓮城」入口消失（复发项）

**现象**：DSH Web 左侧导航看不到「瓮城」图标，点不进控制面板。

**历史根因（已发生过一次）**：v3.0.10 发布包把 `package.json` 的 `dsh.client` 字段删掉了，
client half 不加载，侧栏与主面板整体不出现（见 `docs/CHANGELOG.md` v3.0.10 条）。

**排查顺序（照做，别猜）**：
1. 活体槽位：`cordis_inspect_query platform=client provider=Slots method=listSubTree root=sidebar.panellist`
   → 期望 `registrant` 有 `fang`、`active: true`。有 → 前端已注册，问题在渲染/窗口；没有 → client half 没加载。
2. 装的是哪一版：`profiles/<profile>/node_modules/@twinsearth/fang-dsh-plugin/package.json`
   → 必须有 `dsh.client`（`platform: web`），且 `client.js` 存在、与预期版本一致（比对 sha256）。
3. 哪个窗口：母体 Desktop 窗口 vs 分身 Web（`http://127.0.0.1:<fork port>`）——两者是**不同页面**，
   排查前先确认用户看的是哪一个。
4. 构建缓存：分身/母体 profile 的 `cordis.patch.yml` 是否被「每次打开同步元主插件状态」改写。

**防线**：
- 发布门禁必须断言 `dsh.client` 存在且 `client.js` 打进包（`tools/release/build.mjs` 已有断言，别绕过）。
- 任何部署/发布后，必须用第 1 步的活体槽位查询验证一次「fang 在且 active」，再报完成。

**状态**：本次待定位（2026-11-22 19:20 活体查询显示 `fang` 已注册且 active，需确认用户看到的是哪个窗口）。

---

## EB-03 · 2026-11-22 · 宿主运行中替换母体 profile → fs.watch EPERM → 宿主崩溃

**现象**：DSH Desktop 弹出「DeepSeek Harness 无法使用」，host exit 1，日志
`fatal uncaught exception: EPERM: operation not permitted, watch`。

**根因**：部署时在宿主运行中对 `profiles/desktop/node_modules/@twinsearth/fang-dsh-plugin`
做 `Remove-Item` + `Robocopy`，watcher 在目录消失窗口报 EPERM，DSH 未捕获 → 进程退出。
完整报告：`docs/INCIDENT-2026-11-22-FORK-HOST-CRASH.md`。

**防线**：
1. 宿主运行中**禁止**写母体 profile；只用 `tools/release/deploy-profile.mjs`（宿主活着返回 409）。
2. 部署必须「临时目录落盘 → 校验 → 原子 rename」，并保留上一版备份。
3. 报「已部署」前，验证 `/fang/api/status` 的 version 与新版本一致、宿主 PID 未变。

**教训**：安装态是共享层，不是隔离层；对它的任何写操作都按「可能杀死宿主」对待。

---

## EB-04 · 2026-11-22 · `restore-session.mjs --attach-only` 实际不可用

**现象**：`node tools/session/restore-session.mjs --attach-only --session-id … --workspace …`
只打印 usage，不执行。

**根因**：`main()` 第 96 行的 `if (args.help || (!args.fromDsh && !args.snapshot))` 在
`--attach-only` 分支之前就 return 了。

**防线**：修 `main()` 的判定顺序（`--attach-only` 优先级最高），补一条 CLI 回归；
在修好之前用 `scratch/attach-fork-sessions.mjs` 直接调 `attachSessionsToWorkspace()`。

---

## EB-05 · 反复 · 不读 AGENTS.md 就动手 / 越界碰 dsh-master

**现象**：历史上出现过把范围写成「本会话只做房主 dsh-master」的错误版本文件，以及未确认就改 master。

**防线**：任何涉及 `dsh-master` 的请求 → 立即停止 + 提醒 + 要二次确认；
只有用户明确回复「确认在本会话继续 dsh-master」才可继续，且仅限该项。

---

## 登记模板（复制用）

```md
## EB-XX · YYYY-MM-DD · 一句话标题
**现象**：
**根因**：
**证据**（命令/日志/文件行号）：
**防线**（代码/测试/流程，写明谁来验证）：
**教训**：
```

---

## EB-06 · 2026-11-22 · node-compat 选了 bundle 但包被 profile 剪掉 → inspector 仍报错

**现象**：profile 的 `dsh.profile.bundles[0]` 已是 `@twinsearth/dsh-fang-node-compat`，但 `node_modules/@twinsearth/dsh-fang-node-compat` 不存在；DSH 启动时跳过该 bundle，`experimental-inspector` 仍报 `fetch is an accessor`。

**根因**：只把包名写进 `bundles`，没有同时写进 profile `package.json` 的 `dependencies`；DSH 启动时按依赖树清理 extraneous 包，node-compat 被剪掉。

**防线**：
- 代码：`repairOfficialEssence` / forker / orchestrator 写 bundle 时必须同时写 `dependencies['@twinsearth/dsh-fang-node-compat']='^0.1.0'`。
- 本地：`tools/repair-profile-node-compat.mjs` 在宿主**退出后**补依赖 + 包 + 首 bundle + client.js；宿主活着会拒绝（EB-03）。
- 回归：`preflight --e2e` 125/125；重启后检查 profile `node_modules` 包存在且 `/fang/api/status` 3.7.3。

**教训**：profile 里“选中 bundle”不等于“包已安装”；两者必须同一事务写入。

## EB-07 · 2026-11-22 · restoreTask 仍自动搬移用户会话（EB-01 未真正修复）

**现象**：`restoreTask()` 仍调用 `applyForkSessionGuard(task)`；重开分身时第 4 个起会话被 rename 到 `quarantine-sessions/`，用户不知情。

**根因**：EB-01 防线要求 restore 不再搬会话，但代码只改了一部分；restore 路径仍执行 guard。

**防线**：restore 改为 `{ skipped:'restore-never-moves-sessions', violation }`，只告警不移动；移动仅由显式 `enforceSingleSession`/归档触发。`orchestrator` 79 tests 通过。

**教训**：用户数据整理默认是错的；同类错误第二次必须变成回归测试。

## EB-08 · 2026-11-22 · `restore-session.mjs --attach-only` 只打印 usage

**现象**：`--attach-only` 被 `main()` 的 `!args.fromDsh && !args.snapshot` 判定提前 return。

**根因**：usage 门禁在 attach-only 分支之前。

**防线**：条件改为 `!args.attachOnly && !args.fromDsh && !args.snapshot`；真机命令已能进入 attach 分支。

**教训**：CLI 新分支必须放在 usage 门禁之前并加回归。

## EB-09 · 2026-11-22 · 热替换 client.js 触发 duplicate factory / 标签回退

**现象**：宿主运行时替换 profile `client.js`，页面报 `client-modules: duplicate factory registration for "@local/dsh-fang"`；重启后旧标签又回来。

**根因**：HMR 重复执行 client bundle；且 profile 包由安装态覆盖，手工 client.js 不持久。

**防线**：client 标签必须走源码 + 版本发布/部署；宿主运行中不热改 profile；完整重启后再验收。

**教训**：UI 修复不能靠热替换 profile 文件，必须按 EB-03 的部署路径。

## EB-10 · 2026-11-22 · open-url GET 有副作用，点「打开」会 stop/rebuild 分身

**现象**：GET `/fang/api/tasks/open-url` 触发 `syncTaskOnOpen`，12s 超时；分身 failed→ready、端口 18000→18002，客户端只看到失败。
**根因**：把同步/重建塞进 GET；客户端超时后服务端仍在执行。
**防线**：GET 只读返回 URL；新增 `POST /fang/api/tasks/open` 执行显式同步；客户端打开改 POST。e2e 125/125，routes 无重复。
**教训**：GET 永远不能产生重启/写盘副作用。

## EB-11 · 2026-11-22 · fork 内复制 node-compat 包破坏 derive（fork-bundle-unavailable）

**现象**：在 forker spawn 前把 node-compat 复制到 fork profile node_modules，e2e derive 报 `fork-bundle-unavailable`，121/122。
**根因**：fork 的 `node_modules/@twinsearth` 是指向母体的 symlink；复制写穿/扰乱解析，`forkBundlePath()` 找不到 fang。关闭复制后 e2e 125/125。
**防线**：复制默认关闭（仅 `DSH_FANG_NODE_COMPAT_COPY=1` 显式开启）；node-compat 通过 profile `dependencies` + `tools/repair-profile-node-compat.mjs` 安装；不再在 spawn 热复制。
**教训**：symlink 共享层禁止 copyTree 写入；安装态由依赖/部署工具负责。

## EB-12 · 2026-11-22 · 存量分身没有 fingerprint → 永远不同步

**现象**：18000/18001 无 `essenceId/syncSourceId/configSourceFingerprint`，`changed=false`，每次打开只取 URL。
**根因**：`syncTaskOnOpen` 要求旧 fingerprint 存在；`normalizeTask` 没补默认同步源。
**防线**：`normalizeTask` 补 `syncSourceId=OFFICIAL_ESSENCE_ID`；无旧 fingerprint 视为 changed，首次打开重建并写入新指纹。`orchestrator` 73/73。
**教训**：旧数据迁移必须显式，不要用“字段为空=不变”。

## EB-13 · 2026-11-22 · 失败任务僵尸端口/PID，面板「进行中」把 failed 算进去，超额会话无提示

**现象**：failed 任务保留 port 18000/pid 6276（已死），与运行中的 18000 撞车；面板进行中=3（实际 running=2）；10/3 会话无警告。
**根因**：taskView 无 running 判定；active 统计只排除 archived；client 不读 `sessions.violation`。
**防线**：非 running 的 pid/port/url 置 null；进行中只数非 failed/stopped/archived；卡片显示 `会话 N/M 超限` warn chip。orchestrator 73/73。
**教训**：状态投影必须服从真实进程，不服从持久化字段。

## EB-14 · 2026-11-22 · 来源插件面默认关闭导致“已同步”假阳性

**现象**：`applySourcePluginSurface` 因 derive 回归被 env 默认关闭，存量分身打开仍只补 15 实验性，不复制元主 bundles/dependencies；标记 fingerprint 却显示已同步。
**根因**：把 node-compat 复制与来源面复制混为一谈；关闭前者后 derive 已恢复，来源面不必关闭。
**防线**：来源面默认开启（`DSH_FANG_SOURCE_SURFACE=0` 才跳过）；e2e 125/125、orchestrator 73/73。
**教训**：回归隔离要精确到被测因子，不要因一个 copy 失败关掉整条同步链。

## EB-15 · 2026-11-22 · 装母体/profile 必须宿主停止（热替换 = 红线）

**红线**：宿主进程存活时，禁止写 `C:\Users\<user>\.dsh\profiles\desktop`、`node_modules/@twinsearth/fang-dsh-plugin`、`client.js`、任何 profile；热替换 100% 触发 fs.watch EPERM 崩溃（EB-03）。
**强制**：
- `tools/release/deploy-profile.mjs` 宿主存活返回 409；
- `tools/repair-profile-node-compat.mjs` 用 `tasklist` 检测 `DeepSeek Harness.exe`，存活直接 REFUSED；
- 任何手工验收都先 `Get-Process 'DeepSeek Harness'`，确认无进程才写。
**教训**：安装态是共享层；只允许「停宿主 → 部署 → 启动」。

## EB-16 · 2026-11-22 · 加速核 team/mode 修复被“header-frame-changed”静默中止

**现象**：切到“分身 Core 加速引擎”后历史加载失败：`team/mode (seq 9220) unknown ... not marked ignorable`；会话看似丢失。
**根因**：加速核 3.5.0 不识别 stock DSH 的 `team/mode`；旧 sanitizer 把**所有** unknown（包括 header 帧里的 `session`）都标 `ignorable`，随后 header 校验失败返回 `header-frame-changed`，整个修复被放弃，日志保持未标记。
**证据**：`accelerated-fork.mjs` sanitize 结果 `changedEvents:0, files:[...error:header-frame-changed]`；原始日志 2 条 `team/mode` 未带 ignorable。
**修复**：
- 只标记明确的新事件类型（`team/mode`、`team/task`、`team/status`、`deliverables/presented`），绝不改 header/已知事件；
- 修复后对现有会话执行：2 条 `team/mode` → `ignorable:true`，header 字节不变，备份 `.bak-catalogv3-*`；
- 回归测试把 header 类型从 known 集合移除，仍必须 `ok:true` 且只标 1 条 team/mode。
**教训**：修复“未知事件”不能碰 header 帧；sanitize 的 header 校验失败必须升级为错误，而不是静默返回。

## EB-17 · 2026-11-24 · 用 write 覆盖 CHANGELOG 导致 3000 行历史丢失

**现象**：写 v3.8.0 变更时直接用 `write` 覆盖 `docs/CHANGELOG.md`，文件从 3142 行缩成 30 行。
**根因**：把“新增一节”误当成“替换全文”；写前没有先读目标文件。
**修复**：用 `git show HEAD:docs/CHANGELOG.md` 取回字节，与新的 v3.8.0 节拼接恢复；已核对 3190 行。
**防线**：改任何历史文档前必须先 `read`；只允许 `edit`/定点插入，禁止整文件 `write`，除非确认是新建文件或用户明确要求重建。
**教训**：文档不是草稿；覆盖前先证明目标内容。

## EB-18 · 2026-11-24 · 看门狗 sidecar 被测试/预检反复拉起，泄漏 178 个 node 进程

**现象**：`npm test`/preflight/e2e 后残留 178 个 `node.exe watchdog-sidecar.mjs`，每个约 50MB；共享同一个 `watchdog.json`，旧 sidecar 一直看到“新宿主还活着”，永不退出。
**根因**：sidecar 在每次插件 apply 时无条件 spawn；测试/预检每个进程都 apply，且所有 sidecar 共用一个 hostPid 文件，互相覆盖导致无法判定宿主死亡。
**修复**：
- sidecar 文件名改为 `watchdog-<hostPid>.json`，每个宿主独立；
- 测试/预检环境（`NODE_TEST_CONTEXT`、`DSH_FANG_E2E=1`、argv 含 test/e2e）不 spawn；
- `globalThis.__fangWatchdogSidecar` 单例，防同进程重载重复 spawn；
- 已清理 178 个泄漏进程，e2e 后 sidecars=0。
**防线**：任何后台守护进程必须有单例锁 + 每宿主唯一状态文件 + 测试门禁；每次 e2e 后检查残留进程数。
**教训**：防崩溃进程本身不能变成崩溃源。

## EB-19 · 2026-11-24 · v3.8.0 sidecar 用 process.execPath 拉起第二个 DSH 宿主

**现象**：安装 v3.8.0 后母体 `Failed to load plugins`，全部客户端服务 pending waiting theme/layout；分身打开报 `handler-threw`。
**根因**：独立看门狗用 `spawn(process.execPath, [watchdog-sidecar.mjs], { ELECTRON_RUN_AS_NODE:1 })`。打包后的 `process.execPath` 是 `DeepSeek Harness.exe`，RunAsNode 被 fuse 关闭时会启动**第二个 DSH 宿主**，同时读写同一 profile，导致插件加载/路由崩溃。
**修复**：
- 只允许用 DSH 自带 Node：`resources/runtime/primary-runtime/dependencies/node/bin/node.exe`；
- 找不到 Node 时**不启动 sidecar**，写 `watchdog-sidecar-unavailable`，绝不回退到 `process.execPath`；
- `/fang/api/tasks/open` 的托管浏览器调用加 try/catch，任何浏览器异常返回 JSON，不再让路由抛出 `handler-threw`；
- 回归测试断言源码不得出现 `spawn(process.execPath`，必须保留 bundled-node 检测。
**防线**：后台 helper 只能用明确的 runtime 可执行文件；禁止把宿主 Electron 当成 Node。
**教训**：守护进程如果自己启动第二个宿主，比没有守护更危险。

## EB-20 · 2026-11-25 · DSH 客户端启动崩溃：keep-alive 连接被重置后复用（红色）

**错误等级**：红（客户端无法启动，主进程 / web-boot 崩溃；属于启动不可用级故障）

**现象**：安装 DSH `0.2.2-rc.5` 后客户端启动崩溃；日志先出现 `fetch failed` / `read ECONNRESET`，随后插件 bundle 加载失败并触发 web-boot 崩溃。测试实例可启动，但不作为验收依据。

**根因**：启动时的遥测请求和欢迎页请求共用同一条到本地 Host 的 keep-alive 连接；1 秒超时取消响应后，这条连接被重置，后续请求仍复用该连接，于是出现 `ECONNRESET`，再引发插件 bundle 加载失败和 web-boot 崩溃。

**修复**：
- 只修改本地 Host 请求的三处逻辑：认证、欢迎页 RPC、插件及页面转发请求统一加 `Connection: close`；
- 每次请求使用独立连接，不再复用被超时取消重置的连接；
- 没有跳过遥测，没有改动用户配置。

**验证**：
- 从开始菜单正式入口启动成功，显示 DSH 欢迎/登录界面；
- 主进程 PID `10856`，窗口标题正常；
- 启动后没有生成新的 `main` 或 `web-boot` 崩溃日志；
- 启动日志无 `ECONNRESET`，stderr 为空；
- 安装包已恢复为原始大小 `209,083,008` 字节；当前安装仍为 `0.2.2-rc.5`。

**文件与回滚**：
- 已安装：`D:\DSH\resources\app.asar`
- SHA-256：`43B2298D91F1C0A7D1A8C2ED6F65CABBEF4F603CA84520057F2E14CA3FF3960E`
- 原始备份：`C:\Users\AU\AppData\Local\Temp\dsh-rc5-fix\app-original.asar`，可随时回滚。

**未执行 / 数据保留**：
- 未执行删除 `.dsh`、AppData、updater 目录的脚本；
- `.credentials.yaml`、profile、插件配置、崩溃日志均保留；
- 系统无可用 `dsh` CLI，因此没有创建 `safe` profile；
- 临时构建文件未自动清理，避免误删证据或用户数据。

**防线**：
1. 启动故障禁止先用“删用户目录 / AppData / updater”止损；任何删除必须显式确认，并先保留证据。
2. 可取消的本地 Host 请求不得复用可能被重置的 keep-alive 连接；对认证、欢迎页、插件/页面转发使用 `Connection: close` 或独立连接，并补一条“超时取消后下一次请求不报 ECONNRESET”的回归测试。
3. 验收必须从正式开始菜单入口跑，不以测试实例代替；保留原始 `app.asar`、记录 SHA-256 与回滚路径后再报“已修复”。

**教训**：连接池复用不是免费的；一次超时取消可能污染共享连接。启动链路宁可每请求独立连接，也不要让一个被重置的连接拖垮整个 web-boot。

---

## EB-21 · 2026-11-25 · Host 运行期退出：1 / 0xFFFFFFFF / 0xE0000008（红色，未定论）

**错误等级**：红（Host 已正常运行后退出，属于运行期不可用级故障；根因尚未定论，不能按“已修复”关闭）

**现象**：
- 三份新增 Host 日志属于一个**独立于 EB-20 启动崩溃**的新问题组；
- 版本均为 `0.2.2-rc.5`，阶段均为 `running`，退出码分别为 `1`、`0xFFFFFFFF`、`0xE0000008`；
- 三份日志都伴随 Crashpad 管道错误 `0xEA`；
- 没有 JS 异常，也没有插件调用栈；
- 三份日志未出现在现有 HSD 和附件机的日志目录中，因此没有强行绑定到某一台安装实例。

**关键判断（未定论）**：
- 这不是 EB-20 的 `ECONNRESET` 连接复用问题。EB-20 发生在 `startup` / `web-boot` 阶段；这三次发生时 Host 已正常运行。
- Crashpad `0xEA` 表示命名管道读取的数据超过当前缓冲区，属于崩溃上报链路的异常信息；出现时间早于父进程记录的退出时间，**不能直接当作死因**。
- `0xE0000008` 可以作为 native 崩溃或内存分配失败的排查线索，但公开案例中的解释并不唯一，必须靠 dump、WER 记录和内存曲线确认。
- `0xFFFFFFFF` 和 `1` 目前不足以单独定位；缺少 JS/插件栈时，不能把三条退出码直接归为同一个根因。可以按“同一现象组”管理，但不能假定同一故障机制。

**合并报告**：
- 用户提供的报告已合并前面 5 份 Host 日志和主进程记录；
- 报告区分了：YAML 配置错误、W2M API 不兼容、连接复用 `ECONNRESET`、以及这组尚未定论的 Host `running` 退出问题；
- 该报告给出了取证和排查优先级；本条目只登记事实与待证项，不把推测写成结论。

**取证优先级（待执行）**：
1. **先保留现场**：保留三份 Host 日志原文、Crashpad 日志、WER 记录/队列、`%LOCALAPPDATA%\CrashDumps` 与 DSH 崩溃目录中的 dump；记录文件哈希、采集时间和来源路径。
2. **补内存证据**：采集 Host 及子进程的 Private/Commit、系统 CommitLimit/CommitFree、页面文件使用曲线；重点核对退出前是否出现内存分配失败或 Commit 耗尽。`0xE0000008` 不能只凭退出码解释。
3. **对齐时间线**：把 Crashpad `0xEA` 的时间戳、Host 父进程退出时间、WER/Event Log 记录放在同一时间轴上；`0xEA` 早于退出记录，只能作为上报链路异常，不作为死因。
4. **确认安装身份**：用安装路径、profile、`app.asar` SHA-256、版本号绑定日志与实例；在拿到证据前，不把日志强行归到 HSD、TOFUTURE 或某一台机器。
5. **隔离复现**：用干净 profile / 禁用第三方插件做对照，分别记录“有无 W2M/YAML 配置”的退出码；不要用删除 `.dsh`、AppData、updater 或崩溃日志的方式“止损”。

**防线（待落地）**：
1. Host `running` 阶段退出必须保留 dump/WER/退出码/内存曲线，禁止只记录一句“崩溃了”就关闭。
2. 报告“已修复”前必须给出 native 崩溃或内存分配失败的直接证据；仅有 Crashpad `0xEA` 或 `0xE0000008` 不足以结案。
3. 该条保持**红色未定论**；在拿到 dump/WER 和内存证据前，不并入 EB-20，也不标记为已解决。

**教训**：启动崩溃修好，不等于运行期崩溃修好；`0xEA` 是上报链路的噪声，不是死因。退出码相同的现象可以分组，根因必须分开证明。





---

## EB-22 · 2026-11-25 · 元主运行态 web boot 失败：`ui-theme` 被显式禁用（已定位，代码已修，真机待重启）

**错误等级**：红（元主 Web 完全不可用；不是插件崩溃、不是 OOM）

**现象**：
- 打开元主运行态（`--profile essence-runtime --port 18000`）后，页面显示
  `HARNESS / Failed to load plugins / web boot: 3 required entries did not activate`；
- 列表里大量插件显示 `pending (waiting for service: theme)`；
- 派生/打开分身随之走不干净的状态链路。

**根因**：
- 实际 profile 的 `cordis.patch.yml` 保留了
  `@deepseek-ai/dsh-client-ui-theme` 的 `disabled: true`（字号配置仍在）；
- theme 服务因此不启动 → `ui-layout` 等 theme → `ui-sidebar`/`ui-chat` 等 layout；
- 这三项是 required entries，全部 pending，web boot 必然失败；
- 来源是官方元主/插件面同步时保留了非官方行，没有过滤核心 UI 必需插件的禁用行。

**修复**：
- 新增 `src/lib/core-ui-plugins.mjs`：识别 `dsh-client-ui-theme/layout/sidebar/chat`，
  `enforceCoreUiEntries()` 只把 `disabled: true` 翻成 `false`，保留 config；
- `EssenceManager.repairOfficialEssence()`：官方 overlay 合并后统一强制启用核心 UI 行，
  即使旧行 id 是 `official-*` 也保留其字号配置；返回/审计 `coreUiForced`；
- `applySourcePluginSurface()`：来源元主 patch 拷进分身之前强制启用核心 UI 行，
  防止把 `ui-theme disabled: true` 复制给新分身；
- `startEssenceRuntime()`：provision 克隆出运行态 `cordis.patch.yml` 后再自愈一次，
  直接修正在盘上的旧运行态 profile；审计 `runtime-core-ui-enabled` /
  `runtime-core-ui-repair-failed`。

**回归**：
- `test/core-ui-plugins.test.mjs`：3/3；
- `test/official-essence.test.mjs`：7/7（含 `official-ui-theme disabled:true` 保留配置后强制启用）；
- 组合 27/27 通过（含 accelerated alias）。
- 修复工具：`tools/repair-core-ui-profile.mjs --profile <dir> [--apply]`（默认 dry-run，apply 先写 `.bak-<ts>`）；
- 待：TOFUTURE 在线后停 13100、重启元主运行态，确认页面加载；再打开分身。

**防线**：
1. `dsh-client-ui-*` 的 `disabled: true` 不得作为“用户偏好”保留在任何官方/分身/运行态 patch；
2. 任何 profile merge 路径都要经过 `enforceCoreUiEntries`；
3. 验收不能只看“进程起来了”，必须看到 theme 服务启动、required entries 全激活。


## EB-23：打开分身后 `handler-threw`（task / fang-meta / 18000 三方状态冲突）

**现象**：
- `task_mwram4u9ylki` 是 `failed`、`pid=null`、`port=null`，`adapter.error=auto-paused-memory`；
- 同时 `fang-meta.json` 仍写 `status=running`、`pid=19444`（已死）、`port=18000`；
- 18000 实际属于元主运行态（PID 13100，`--profile essence-runtime`）；
- 点“打开分身”只看到 `500 { error:'handler-threw', code:'handler-threw' }`。

**根因**：
- `syncTaskOnOpen()` 检测官方 fingerprint 变化后先置 failed，再 `restoreTask()`；
- `restoreTask()` 的 `f.spawn` / `handshake` / `applySourcePluginSurface` / `syncForkCoreMode`
  等步骤没有逐段兜底，异常被路由统一 catch 成 `handler-threw`；
- task、`fang-meta`、端口所有权三份状态没有先归位，UI 可能继续拿旧 pid/18000 操作。

**修复**：
- `reconcileOpenState()`：打开/还原前检查 task pid 是否存活、旧 port 是否已归别人；
  只清理 stale 状态（task/fang-meta pid/port/url），关闭旧托管窗口，绝不杀 forker 仍认为活着的进程；
- `syncTaskOnOpen()` / `restoreTask()` 每个关键步骤返回 `{ok:false, step, error, detail}`，
  审计 `fork-open-step-failed` / `fork-restore-step-failed`；HTTP 路由不再统一吞成 `handler-threw`；
- `forker.stop()` / 子进程退出 / recover 时把 `fang-meta` 的 pid/port/url 清空；
  `syncTaskMeta()` 在 task 状态变化时补写/清除旧身份；
- 回归 `test/open-fork-preflight.test.mjs`：构造“task 旧 port 被别的进程占用 + fang-meta 残留 running”，
  断言 open 返回 `spawn-threw` + `step=spawn`，task/fang-meta 不再保留旧 pid/port，且 restore 不显式请求旧端口。

**回归**：
- `test/open-fork-preflight.test.mjs`：1/1；Windows HSD 组合 **57/57**；
- `test/forker.test.mjs`：29/29（含 stop 后 `fang-meta` pid/port/url 清空）；
- 待真机：TOFUTURE 上线后按 open-fork 链路复测。

**v3.8.11 补强**：
- `taskView()` 每次读任务同时对账 task 与 `fang-meta`：task 留死 pid/port，或 meta 仍写 running，都会清成 failed/null；
- `reconcileOpenState()` 把 meta 端口也纳入占用探测，18000 被元主运行态占用时标 `stale-port-conflict`；
- `route` / `routeMethods` 的 catch 返回 `route`、`method`、`requestId`，并审计 `http-handler-threw` + stack；UI 的 `detail` 不再只有通用 code；
- `pauseOtherForks()` await `f.stop()`，关浏览器与停进程分别兜底，`fork-auto-paused` 记录 `browserCloseOk/stopOk/metaSynced`。
- 真机 TOFUTURE 现状：`tasks.json` 该 task 仍留 `pid=20800, port=18000`，而 `fang-meta.json` 已是 `stopped/null`；v3.8.11 的 taskView 对账会在下次列表/打开时清掉这两个残留。

**防线**：
1. 打开分身前先做状态归位；被别的进程占用的端口不得复用；
2. 任何 open/restore 的异常都必须带 `step` 和 `detail`，不允许只剩 `handler-threw`；
3. task 状态变化必须同步 `fang-meta`，旧 pid/port 不能留给 UI；
4. 500 必须能在审计链按 `requestId` 找到 route 与 stack。

---

## EB-24 · 2026-11-25 · 页面文件缺失打穿 Host 启动链；迁移报告按钮 `openMigrationReport` 独立 TypeError（红色）

**错误等级**：红（Host/客户端启动不可用；本条目包含两条**独立**故障，禁止合并归因）

**现场时间线（用户核对版）**：
- `13:12:47–55` Host 连续启动失败 → profile patch 被清空/重建；
- `13:20:16–53` 插件管理器重新启用 include/bundle → `13:21:48` 记录一次 `unclean-shutdown`；
- `13:41:19` Renderer 报 `app.openMigrationReport is not a function`；触发条件是页面文件缺失使 migration/pagefile banner 出现，点击“查看迁移报告”调用未定义函数；
- `13:41` 左右 Safe Mode 显示 `commit-free-critical` → Host 内存守卫把上一宿主标为紧急熔断；
- `13:45:56` 新 Host 启动 → `13:45:58 safe-mode.json` 重置为 `false` → `13:46:02` 记录 `pagefile-missing`，Commit 余量 `25,310 MB`。

**故障 A：Host 启动阶段被 Commit 打穿（不是 Fang 看门狗没防住）**
- 现象：DSH 启动时对几乎所有核心插件行报
  `dsh: disabling profile plugin row "tool-bash": its declared dsh requirements cannot be validated: UNKNOWN: unknown error, read`；
  随后核心插件逐行被禁用，renderer 崩溃；下一次启动才由 Safe Mode 检测到 `commit-free-critical`。
- 根因：系统没有页面文件（`Win32_PageFileUsage` 为空，`AutomaticManagedPagefile=False`，`SizeStoredInPagingFiles=0`），Commit 上限等于物理内存约 `31.7 GB`（`TotalVirtualMemorySize=33,255,604 KB`）。Windows 在 Commit 压力下连 profile 文件都读不出来，DSH 只能把插件逐行禁用。
- 关键边界：崩溃发生在 DSH 自己加载 profile/插件阶段，**Fang 插件尚未获得执行机会**；3.8.3 的看门狗不可能事前阻止，Safe Mode 是事后检测，不是事前拦截。
- 现场证据：当前 `/fang/api/memory/probe` 返回 `commitLimitMB=32476`、`commitFreeMB=20735`、`physicalFreeMB=19855`、`hasPageFile=false`；用户只读核对 `FreeVirtualMemory=22,820,836 KB`，页面文件为空。
- 真正修复：启用页面文件，或持续释放 Commit 压力；任何“内存阈值/杀进程”只能降低概率，不能替代页面文件。

**故障 B：Renderer 点击“查看迁移报告”报 `app.openMigrationReport is not a function`**
- 现象：`Uncaught TypeError: app.openMigrationReport is not a function`；页面文件缺失使 migration/pagefile banner 出现，点击按钮时触发。
- 根因（Fang 3.8.3）：`client.js` 第 2077 行定义了 `function openMigrationReport()`，第 3576 行 `const app = {...}` 未挂载该函数，第 4098 行按钮调用 `app.openMigrationReport()`；安装版路径 `<profile>\node_modules\@twinsearth\fang-dsh-plugin\client.js`。
- 归属核对：在 TOFUTURE 整个 profile `node_modules` 执行 `findstr /S /M /C:"openMigrationReport" *.js`，**只有** `@twinsearth\fang-dsh-plugin\client.js` 命中；`@deepseek-ai` 及其他 DSH 插件没有该函数。`3.8.2` 没有该功能，`3.8.3` 新增后漏挂。因此这条是 **Fang 3.8.3 的客户端 API 漏挂**，不是 DSH 0.2.2-rc.5 自带 API；用户此前按 3.8.2 搜索得出“不属于 Fang”的结论，在 3.8.3 上不成立。
- 与故障 A 的边界：Renderer TypeError 只影响迁移报告按钮/面板，不是 Host `commit-free-critical` 的根因；两者都出现在 13:41，但一个是 renderer 点击异常，一个是 Host 内存守卫，必须分开修、分开验收。

**修复（本次已写代码，TOFUTURE 尚未部署）**：
- `client.js` 的 `app` 对象补挂 `openMigrationReport`；`test/client-migration-report.test.mjs` 断言 `probeMemory, openPagefileHelp, openMigrationReport, openDiskHygiene`，3/3 pass。
- Safe Mode 解除改为**硬门**：
  - `src/plugins/orchestrator.mjs` 的 `resetSafeMode` 改为 async，每次强制 `readSystemMemory({ force: true })`，不再依赖缓存；
  - 探测异常 → `memory-probe-threw`；`memory.ok !== true` → `memory-probe-unavailable`；`hasPageFile !== true` → `pagefile-missing`；`commitFreeMB < cfg.memoryMinFreeMB` → `commit-low`；全部 409 拒绝，且不修改 `safeMode`；
  - `POST /fang/api/safe-mode/reset` 改为 `await service.resetSafeMode()`，`ok ? 200 : 409`；
  - 客户端 `reviewSafeMode()` 识别 `pagefileMissing`，`confirmSafeModeReset()` 直接拒绝；弹窗在页面文件缺失时禁用 checkbox 并显示“页面文件缺失/被禁用，不能解除”，按钮 title 同步；
  - `test/client-safe-mode.test.mjs` 增加 pagefile-missing 客户端/服务端硬门断言；组合 8/8 pass。
- 构建：`node tools/release/build.mjs --skip-preflight` 通过 package smoke / crash-safety / allow-list / main-city gate；产物 `dist/dsh-fang-3.8.3.tgz`，835,527 bytes，SHA-256 `38549f08a3b3d3d1e39b136e251200bb9b0aec72e00e0c10570c696daff49d1b`。
- 未执行：未安装/未重启 TOFUTURE；未改系统页面文件；未 commit/push/tag/publish。

**防线**：
1. Safe Mode 解除必须有服务端硬校验：页面文件不存在或 Commit 余量低于启动阈值时，客户端勾选不能绕过，HTTP 必须 409；
2. 看到 `disabling profile plugin row ... UNKNOWN: unknown error, read` 先查 `Win32_PageFileUsage`、`SizeStoredInPagingFiles`、Commit 余量，禁止先归因“插件声明错误”；
3. 页面文件缺失属于系统级前置条件，Fang 看门狗无法覆盖 DSH 启动加载阶段；不得再报“3.8.3 已防住本次 Host 崩溃”；
4. renderer 的 `openMigrationReport` TypeError 与 Host `commit-free-critical` 必须各自建回归、各自验收，不允许因为同一分钟出现就合并成一条根因；
5. 页面文件变更按 G2 处理，必须有用户明确授权、回滚方案和重启验证；不得静默改系统配置。

**教训**：没有页面文件时，Windows 的 Commit 上限就是物理内存；内存压力首先表现为“文件读不出来”，不是漂亮的 OOM 提示。看门狗只能在插件加载后生效，救不了加载前的 Host；客户端按钮报错也不能拿来解释 Host 崩溃。

---

## EB-25 · 2026-11-30 · CDP 目标列表为 null 时读取 length，打穿 DSH Host

**现象**：`crash-2026-11-29T16-12-15-356Z-host.log` 记录 Host 在 running 阶段 exit 1，首个致命异常为 `TypeError: Cannot read properties of null (reading 'length')`，堆栈是 `memoryWatchdogTick → browserWatchdogTick → sampleManagedBrowser`。

**根因**：`cdpTargets()` 在 CDP HTTP 非成功、响应不是数组、fetch 异常或超时时返回 `null`；`sampleManagedBrowser()` 直接读取 `targets.length`，把一次可降级的采样失败变成未捕获异常。`flushManagedBrowser()` 与 `setManagedBrowserLifecycle()` 存在同一空值机制。

**证据**：原日志命中 `src/lib/browser-guard.mjs:595`；未修复基线测试在 HTTP 503 下于 `flushManagedBrowser` 抛出同一 `TypeError`。修复后 `test/browser-guard.test.mjs` 13/13 通过，覆盖 HTTP 非成功、非数组响应、网络异常和正常空数组。

**防线**：三个入口均在读取长度前显式处理 `targets === null`，返回 `browser-cdp-unavailable`；空数组仍保持原有 `no-page` / `browser-cdp-no-page` 语义，不合并两种状态。看门狗可记录采样失败并进入下一轮，而不是让 Host 退出。

**状态**：代码与针对性回归已完成；尚未部署、重启、提交或发布。

**教训**：内部 helper 的 nullable 返回类型是全调用点契约，不能只修日志命中的一个入口，也不能把 `null` 改成 `[]` 来掩盖“CDP 不可用”和“没有页面”的区别。

---

## EB-26 · 2026-11-30 · 分身会话已有字节数却被 API 丢弃，面板没有 MB 体积

**现象**：Fang 面板「分身会话」只显示标题、更新时间和打开按钮，看不到会话体积。

**根因**：`scanSessionDirs()` 已通过 `stat.size` 返回压缩会话日志的 `bytes`，但 `listForkSessions()` 的响应映射没有携带该字段；`renderForkSessions()` 同时没有体积节点。不是 CSS 遮挡，也不能只改前端。

**证据**：未修复基线中，真实临时会话日志为 303 bytes，而 API 返回 `bytes=undefined`；DOM 回归等待 `.fork-session-size` 超时。修复后 API 返回真实字节数，1572864 bytes 在 DOM 中显示为 `1.50 MB`；对应两项测试均通过。

**防线**：API 保留原始 `bytes`；前端固定按 `bytes / 1048576` 转为 MB，保留两位小数，0 bytes 也可显示为 `0.00 MB`，不混用 B/KB 自动单位。后端真实文件大小断言与前端 DOM 断言必须同时存在。

**状态**：代码与针对性回归已完成；尚未部署、重启、提交或发布。

**教训**：UI 缺字段时必须沿“磁盘数据 → 扫描器 → API 映射 → 前端渲染”逐段核实；只补一个格式化函数无法显示被后端丢弃的数据。

## EB-27 · 2026-11-30 · macOS 上「没有可用的托管浏览器」，分身与元主 Web 都打不开

**现象**：macOS 点击「打开分身」或「打开元主 Web」，报「没有可用的托管浏览器（Edge/Chrome）」/「已拒绝用外部浏览器打开分身；请安装浏览器，或把 browserPath 指向可执行文件」。机器上明明有 Safari。

**根因**：`findBrowserPath()` 只扫描 Windows 的 `msedge.exe` / `chrome.exe` 路径，macOS 恒返回空；`launchTaskBrowser()` 对空路径直接判 `browser-unavailable`，路由转 503，客户端命中「托管浏览器不可用绝不回退外部浏览器」分支。元主 Web 复用同一个 `launchTaskBrowser()`，所以两条入口同时失败。Safari 没有 CDP，不能塞进托管候选，只能作为显式的非托管通道。

**证据**：修复前后端代码路径逐段核对（`findBrowserPath` → `launchTaskBrowser` → `/api/tasks/open` → `openTask()`）；新增 `test/browser-system-fallback.test.mjs` 覆盖候选矩阵、`open`/`explorer.exe`/`xdg-open` 三种命令与 spawn 失败；`test/browser-open-refusal.test.mjs` 改写后仍锁住「关闭托管 = 显式错误」「客户端永不 `window.open`」。

**防线**：托管与外部两条通道必须用 `managed` / `external` 字段显式区分，external 结果禁止写入 `runtimeBrowsers`、PID 表与看门狗统计；`browserSystemFallback:false` 可一键回到拒绝语义。任何「平台相关候选」都必须同时有平台矩阵测试。

**状态**：代码与回归完成；未构建、未提交、未发布。

**教训**：把平台假设写死在候选列表里，会把「没装某浏览器」放大成「功能整体不可用」；回退通道必须设计成可观测、可关闭、且不污染托管统计。

## EB-28 · 2026-11-30 · 输入框下方长期显示「历史 N」按钮

**现象**：瓮城输入框下方一直挂着「历史 N」小按钮，点开是草稿快照列表；用户不需要这个入口。

**根因**：`queue-journal/client.js` 的 composer dock 无条件渲染历史按钮与快照面板，数据来自 `/fang/api/composer/journal/history`；它属于 Fang 自己的队列日志插件，不是 DSH 宿主 UI。

**证据**：全仓库检索「历史」定位到该插件（`历史 ${history.length}`）；宿主 `app.asar` 内只有文档命中，无该 UI 标签。删除后 `test/queue-journal-no-history-button.test.mjs` 断言无按钮、无面板、无 `fetch(...journal/history)`，同时 `test/queue-journal-dom.test.mjs` 仍通过。

**防线**：服务端 append-only 历史与路由保留（可手动兜底），只撤 UI 入口；恢复条渲染收紧为 `if (!hasEntry) return null`，避免空态占位。

**状态**：代码与回归完成；未构建、未提交、未发布。

**教训**：UI 冗余入口要先定位到真正渲染方，别在宿主包里猜；撤入口时保留数据面，回滚成本才低。

## EB-29 · 2026-11-30 · macOS 上 stale 分身不回收，测试假失败并挂住整个测试进程

**现象**：`test/forker.test.mjs` 的「stale registry PID」用例在 macOS 失败（`stopped.killed` 为 false），且失败后遗留的 fake CLI 子进程让 `node --test` 长时间不退出。

**根因**：`stalePidMatchesRecord()` 只实现 PowerShell `Get-CimInstance`（Windows-only），macOS 上 spawn 失败被 catch 成 false → `staleAlive=false` → 既不回收也不计入 `killed`；`killTree()` 也没有 POSIX 的 stale 分支。

**证据**：修复前单测 1 fail（`false !== true`）；补 `ps -p <pid> -o command=` 分支 + 指纹核对后 `SIGTERM`，同一用例 1 pass；陌生命令行的 PID 仍被放过（用例内含）。

**防线**：任何「用命令行指纹证明身份再杀进程」的实现必须给出 Windows 与 POSIX 两套取数方式，且共用同一个 `matchesProcessIdentity` 判定；取不到命令行时 fail-closed。

**状态**：代码与回归完成；未构建、未提交、未发布。

**教训**：平台分支缺失不只让功能静默失效，还会把测试挂死——失败用例必须清理自己拉起的子进程。

## EB-30 · 2026-11-30 · e2e 在 macOS 上「125/125 全绿」却不退出，预检只能等超时判红

**现象**：`node tools/e2e.mjs` 打印 `125/125 checks passed` 后进程不退出；外层 `timeout` 280s 后以 124 结束，`preflight --e2e` 因此判 RED，尽管所有检查都通过了。

**根因**：e2e 只设置 `process.exitCode` 就结束，没有强制退出；macOS 上被 `killTree` 杀掉的母体仍留下一个未关闭的 socket 句柄，事件循环不空转，进程只能等外部超时。Windows 上没有该句柄，所以历史上未暴露。

**证据**：修复前 `timeout 280 node tools/e2e.mjs` → 输出 `125/125`、`EXIT=124`；在 `main()` 结束后加 `setTimeout(() => process.exit(code), 500)` → `EXIT=0`；随后 `preflight --e2e` 变 GREEN（e2e=125/125，5.8s）。

**防线**：e2e 与任何“跑完就该退出”的验收脚本必须在清理后显式退出，不能依赖句柄自然释放；另需 `DSH_CLI_PATH` 指向真实 CLI（macOS 在 `~/.local/bin/dsh`），否则脚本会以 `SKIP: dsh CLI not found`（退出码 2）静默跳过。

**状态**：已修复并随 v3.10.6 通过 preflight GREEN；未发布。

**教训**：「测试全绿」不等于「测试进程退出」；验收脚本的退出码本身也是证据的一部分。

## EB-31 · 2026-11-30 · 安装目录残留 `locale/._en.json`，DSH 报包元信息错误

**现象**：装上 `@twinsearth/fang-dsh-plugin@3.10.6` 后，插件页报 `Plugin metadata ... Error: @twinsearth/fang-dsh-plugin/locale/._en.json must use a language id as its filename`。

**根因**：安装目录里混入了 macOS AppleDouble 元数据文件。该文件 163 bytes，头部是 `00 05 16 07 4D 61 63 20 4F 53 20 58`（Mac OS X），不是 JSON；同一包里共有 212 个 `._*`，与 212 个包文件一一对应，时间戳早于本次安装。它们来自更早一次 macOS → Windows 的目录复制；之后 npm 覆盖安装只会替换已知文件，**不会删除包目录里的未知 `._*` 残留**。DSH 会扫描 `locale/*.json`，把 `._en.json` 当成语言文件名而拒绝整个插件元信息。

**证据**：npm 3.10.6 tarball 只有 `package/locale/en.json` 与 `package/locale/zh.json`，`tar -tzf` 无任何 `._*`；安装目录的 `client.js`、`locale/en.json` SHA-256 与 tarball 完全一致；移动 212 个 `._*` 后 `locale/` 只剩 `en.json`、`zh.json`。包内 `prepack` 与 `build.mjs` 早已会清理/拒绝 sidecar，事故点是旧 profile 的存量污染。

**防线**：新增 `fangctl appledouble`：默认只读扫描 profile 内 `@twinsearth/*`、`@local/*` 的 `._*` / `.DS_Store`，有残留时退出 1；`--fix` 把文件按相对路径移入 `<dataDir>/archive/appledouble/<timestamp>/`（可回滚，不直接删除）。`fangctl doctor` 增加 `appledouble` 检查项。`findAppleDouble()` / `quarantineAppleDouble()` 与 `prepack` 共用同一套判定。

**状态**：代码、3 个新测试与全量测试完成（1683 tests / 1660 pass / 0 fail / 13 skip / 10 todo）；已提交，未发版。

**教训**：跨 macOS/Windows 复制插件目录后，必须检查 `._*`；npm 覆盖安装不会清理未知文件。

> **2026-11-30 复核修正**：上面“npm 3.10.6 tarball 干净”的结论错误。用 Python `tarfile` / Windows GNU tar 复核，3.10.6 tarball 实际是 **424 entries / 212 个 `._*`**，`locale/._en.json` 就在包内；macOS `bsdtar -t` 会隐藏 AppleDouble，才让 `tar -tzf` 看起来只有 212。profile 里的 212 个文件是安装 tarball 解包产物，不是旧目录复制。npm 的 `fileCount=424` 是真实值，不是 ghost 元数据。根因与修复见 EB-32。

## EB-32 · 2026-11-30 · macOS tar 把扩展属性写成 AppleDouble，npm 包变成 424 entries

**现象**：3.10.6 / 3.10.7 的 npm packument 显示 `fileCount=424`，但本地 `tar -tzf` 只列 212 个成员；安装后 `locale/._en.json` 触发 DSH 包元信息错误。3.10.7 的 GitHub Release 主包资产同样受影响。

**根因**：macOS 上 `fs.copyFileSync()` 把源文件的 `com.apple.provenance` 扩展属性复制到 `dist/npm/package`；`tar -czf` 归档时把 xattr 写成 AppleDouble `._*` 成员。`build.mjs` 又用 `tar -tzf` 统计成员，而 Apple `bsdtar` 在列表时隐藏 AppleDouble，于是 424 被误读成 212，sidecar 检查完全失效。

**证据**：
- Python `tarfile.getnames()` / Windows GNU tar：3.10.6 与 3.10.7 均 424 entries / 212 sidecars，含 `package/locale/._en.json`。
- macOS `tar -tzf`：同文件只列 212；`tar -tvzf` 也不显示 sidecar。
- 3.10.8 构建设置 `COPYFILE_DISABLE=1` 后：983121 bytes / 212 entries / 0 sidecars（3.10.8 最终值以 `dist/manifest.json` 为准）。

**防线**：
- `build.mjs` 的 tar 调用设置 `COPYFILE_DISABLE=1`，从源头阻止 xattr 变 AppleDouble。
- 发布门禁改为直接解析 gzip 后的 tar 头，跳过 PAX/GNU 扩展头，按 npm 安装器看到的真实成员统计；发现 `._*` / `.DS_Store` 直接失败。
- `fangctl appledouble` 继续用于已安装 profile 的存量残留检查 / 隔离，但不再被当作构建门禁的替代品。

**状态**：3.10.8 修复并发布。

**教训**：macOS `tar -t` 不是 npm 解包视角的 ground truth；发布门禁必须用能看见 AppleDouble 的解析器。registry 的 `fileCount` 异常要先当真实信号排查，不能轻易归因于 ghost 元数据。

## EB-33 · 2026-11-30 · 输入框下方整组队列恢复条无法关闭

**现象**：Fang 输入区下方出现红框整组 `恢复全部 (2) / 队列 2 / 历史 6 / 清除`；上方 DSH 原生 `队列 8` 是另一个入口。

**根因**：这组 UI 来自独立子插件 `@twinsearth/dsh-fang-queue-journal`，不是 DSH 宿主队列。主包虽然把 bundle 行写成 `disabled: true`，但 profile 仍安装并可能在自己的 `cordis.patch.yml` 里显式 `disabled: false`，client half 依旧注册；同时主包 `optionalDependencies` 会在安装时把它带回来。只改默认开关无法让已装 profile 消失。

**修复**：v3.10.9 直接移除子插件——删除 `queue-journal/`、`optionalDependencies`、bundle 行与 `tools/recover-queue.mjs`；加速分身 child junction 与发布 workflow 同步去掉。服务端 journal/queue 路由保留为 503 fail-closed 兼容面。

**证据**：`cordis.patch.yml` 无 `fang-queue-journal` 行；`package.json` 无该包；e2e `POST/GET /fang/api/composer/journal` 均返回 503 `queue-journal-disabled`；Windows preflight GREEN（1663 pass / 0 fail / 3 skip；e2e 125/125）。

**状态**：v3.10.9 候选构建完成，未发布。

**教训**：可选子插件的“默认关闭”不等于“已安装 profile 会关闭”；要彻底下线，必须同时处理依赖、bundle 行、profile 显式覆盖和发布产物。

## EB-34 · 2026-12-01 · 把「替身包穿透 profile」误判为 macOS 独有（红色）

**现象**：处理“带替身包必崩”时，结论一度写成“Mac 独有”。实际 Windows TOFUTURE 已发生同类事故：`C:\Users\<user>\.dsh\profiles\.alias-quarantine-desktop-20261201-001055` 下有 **71 个** `0.0.0-fang-alias` 替身包，写入时间是 **2026-11-30 23:49**，**12-01 00:10** 被整体隔离。71 个里含 5 个核心插件行：`dsh-llm`、`dsh-session`、`dsh-agent`、`dsh-tools`、`dsh-system-prompt`（只缺 `dsh-user-approval`）。只要再以 stock 模式启动一次，就会以完全相同的方式 `invalid plugin` → `startup abort`。

**根因**：这不是 OS 特性，是**目录链接透明穿透**。macOS 上分身的 `node_modules/@deepseek-ai` 是指向母 profile 的目录软链；Windows 上是 Junction（实测 `task_mwqmo94y7lca`、`task_mwucxhevih6j` 的 `@deepseek-ai` 都是 Junction → `C:\Users\<user>\.dsh\profiles\desktop\node_modules\@deepseek-ai`）。`writeAliasStubs()` 只做 `path.join(profileNodeModules, '@deepseek-ai', name)` 再 `mkdirSync(recursive)` + 写文件，两种链接都会被跟着走，写入直接落进母 profile。

**证据**：
- Mac：`forks/task_mwuqse2tqt0j/profiles/fang-mwuqse2tqt0j/node_modules/@deepseek-ai -> /Users/fang/.dsh/profiles/desktop/node_modules/@deepseek-ai`。
- Windows：上述两个分身的 `@deepseek-ai` 均为 Junction；隔离目录 71 个包，`package.json` 全部 `0.0.0-fang-alias`。
- 隔离后 TOFUTURE 的 `profiles\desktop\node_modules\@deepseek-ai\` 只剩 `cosmokit`、`schemastery` 两个真包，所以“当前干净”不等于“没发生过”。

**防线**：
1. 三平台同一套修法，禁止按 OS 分支：写桩前先把 `@deepseek-ai` 这个链接物化成真实目录（Windows junction、POSIX symlink 均先断链再建真实目录），绝不跟着链接写。
2. `pruneAliasStubs()` 必须在 `syncForkCoreMode(stock)` 的**早退路径之前**对母 profile 执行，不能只在 reprovision 分支里跑。
3. 替身包改成条件式 `export { default } from …`；目标无 default 时才回退命名空间导出，坏桩最多不可用，不能变成“非法插件”炸启动。
4. 测试必须同时覆盖 POSIX symlink 与 Windows junction 两种链接形态。

**状态**：代码修复已在发布树 `E:\DBH\fang-3.10.10-release` 落地；定向测试 20/20 通过；第 2 项已补 `orchestrator` 控制流测试，待随 v3.11.3 全量回归。

**教训**：目录链接不是平台特性；链接类型不同，穿透语义完全相同。把平台当根因，就会漏掉另一台机器上的同一颗雷。

## EB-35 · 2026-12-01 · 修复前未做三平台横向取证，漏掉 Windows 已发生的同一事故（红色）

**现象**：只查了 Mac 的 14 个替身包就下结论，未同时核对 Windows TOFUTURE / HSD 与 Linux 云主机，导致“macOS 独有”的错误范围判断和修复优先级偏差。

**根因**：取证以“当前出问题的机器”为中心，没有按“**写入路径 + 所有安装实例**”建矩阵；把“这台机器复现了”当成“其他平台不受影响”。

**证据（2026-12-01 横向表）**：

| 机器 | fork/profile 状态 | `@deepseek-ai` 替身包 | 结论 |
|---|---|---|---|
| Mac MacMini | 有 forks，母 profile 被写 | 14 个（6 核心 + 8 库），已移入 `~/.dsh/_trash/alias-stubs-20261201/` | 已中招，已清理 |
| Windows TOFUTURE | 有 forks，`@deepseek-ai` 为 Junction | 71 个，已隔离到 `.alias-quarantine-desktop-20261201-001055` | 已中招，已隔离 |
| Windows HSD | 装了 fang，无 forks 目录 | 连 `@deepseek-ai` 目录都没有 | 未受影响 |
| Linux 云主机 | 无 DSH desktop profile | 无实例 | 暂无实例，机制同样会中 |

**防线**：任何 `profile/node_modules` 写入类 bug，开工前必须填完这张三平台表（profile 路径、`@deepseek-ai` 是否存在、alias stub 数量、forks 数量、最近 mtime、隔离目录）；缺一列不得下“某平台独有”的结论。

**状态**：已按此表复核；代码修复进行中。

**教训**：“当前机器复现”不等于“其他平台不受影响”；平台差异只能由证据得出，不能由直觉得出。

## EB-36 · 2026-12-01 · 改代码前未核对源码树身份，误把旧树当发布树（红色）

**现象**：本轮修复被指向 `E:\DB\Fang`，但该树是 **v3.8.3**、分支 `docs/v3.8.2-release-record`、有大量未提交改动；真正的发布树是 `E:\DBH\fang-3.10.10-release`（**v3.11.2**，分支 `release/v3.11.2`，HEAD `50e79ea`）。两棵树的 `accelerated-fork.mjs` / `orchestrator.mjs` 行号、体积、内容都不同，按旧树行号改会改错文件或覆盖已发布修复。

**根因**：把“用户给的路径”当成“当前发布树”，没有先核对 `package.json` 版本、git 分支/HEAD、目标文件体积与行号是否与发布版本一致。

**证据**：
- `E:\DB\Fang\package.json` = `3.8.3`；`E:\DBH\fang-3.10.10-release\package.json` = `3.11.2`。
- `accelerated-fork.mjs`：旧树 37,889 bytes / 2026-11-24；发布树 41,877 bytes / 2026-12-01。
- `orchestrator.mjs`：旧树 386,205 bytes；发布树 496,186 bytes。

**防线**：开工前必须执行并记录：
1. `git -C <tree> status --short --branch`
2. `git -C <tree> log -1 --oneline`
3. `package.json` 的 `version`
4. 目标文件 `Length` + `LastWriteTime`

只有 `version` 等于目标版本、分支为 `release/vX.Y.Z` 的树才允许改；旧树/存档树只读。`E:\DB\Fang` 自本日起视为旧树，不再作为 v3.11.x 发布源。

**状态**：已确认；后续只在 `E:\DBH\fang-3.10.10-release` 修改。

**教训**：行号不是文件身份；版本 + 分支 + HEAD + 文件体积才是。

## EB-37 · 2026-12-01 · 修复完成后未当场登记错误本，靠用户提醒才补（红色）

**现象**：本轮已完成代码定位与修改，但没有在修复动作发生时登记错误本，直到用户明确说“写入错误本，不要再犯了”才补记。

**根因**：把错误本当成“发布文档的一部分/事后总结”，而不是“每次修复的强制前置产物”；执行时优先继续代码和测试，跳过了登记。

**防线**：
1. 每定位一个错误，**先加 ERROR-BOOK 条目，再改代码**；至少必须在提交前完成。
2. 提交信息带 `EB-XX` 编号；本版含 fix 时，发布 preflight 检查本版新增 EB 条目数 > 0。
3. 用户提醒登记 = 流程失败，按红色记录；不得以“忙/先跑测试”为由跳过。

**状态**：本条即登记；EB-34/35/36 同步补记。

**教训**：错误本不是事后总结，是修复的前置产物；等用户提醒才写，等于同一个流程错误又犯了一次。

## EB-38 · 2026-12-02 · 元主运行态 `@deepseek-ai` 旧核覆盖 app.asar，2 个 required 插件无法激活（红色）

**现象**：MacMini 上「元主 Web」启动约 1 秒即退出，界面只显示 `runtime-failed · runtime-spawn-failed: exited (forkId=rt-official-dev, ... profile=essence-runtime)`；启动日志为 `StartupError: dsh: startup failed: 2 required plugins did not activate`，67 个插件等待服务，`tool-executor-native` 缺 `tools`，`agent-loop` 缺 `agents, sessions, tools, systemPrompt, sessionProjections`，组合统计 140 active / 49 disabled / 67 pending / 0 failed。

**根因**：运行态 profile 的 `node_modules` 是真实目录，只有 `node_modules/@deepseek-ai` 是指向 `essences/essence-official-dev/merged/profile/node_modules/@deepseek-ai` 的符号链接；该模板里装着 **0.2.1-rc.5** 的 29 个核心包，而应用 app.asar 自带 **0.2.2-rc.5**。`src/kernel/fsx.mjs` 的 `ensureModuleMirror()` 只在 `node_modules` 本身是整树链接时才重建 per-entry mirror；真实目录直接 `changed:false` 返回，旧 `@deepseek-ai` 原样保留。Node 解析优先命中运行态本地 0.2.1，`include:session`、`include:agent`、`include:tools`、`include:system-prompt` 等核心行被 0.2.1 的 disabled 状态覆盖，消费者只能 pending，最终 required 插件无法激活。

**证据**：
- `fang-meta.json`：`status=crashed`、`pid=null`、`port=null`、`crashCount=2`、`restartCount=0`、`quarantined.reason=crash-loop`、`threshold=2`、`windowMs=600000`、`lastError=crash-loop-quarantined`。
- 启动日志：`dshVersion=0.2.2-rc.5`、`nodeVersion=v24.21.0`、`platform=darwin`、`arch=arm64`、`profile=essence-runtime`；67 个 waiting；`include:session`、`include:agent`、`include:working-directory`、`include:session-projection`、`include:sandbox-policy`、`include:approval`、`include:subagent`、`include:tool-subagent`、`include:tool-subagent-fork`、`include:tools`、`include:system-prompt` 全部 `0.2.1-rc.5 disabled`。
- 版本对比：runtime 本地 31 个包，`older=29`、`same=0`、`localOnly=2`；app.asar `@deepseek-ai` 340 个包，`dsh-base/package.json` 为 `0.2.2-rc.5`。
- 解析验证：从 runtime profile 用 `createRequire` 解析 `@deepseek-ai/dsh-tools`、`dsh-agent`、`dsh-session` 全部命中 `merged/profile/node_modules/@deepseek-ai/*` 的 0.2.1；从主 desktop profile 解析同模块 `MODULE_NOT_FOUND`，回落到 app.asar 0.2.2，所以母体正常、只有 runtime fork 失败。
- 模板：`merged/profile/package.json` 声明 `@deepseek-ai/dsh-subagent-claude-code` / `dsh-subagent-codex` 为 `0.2.1-rc.5`，`pnpm-lock.yaml` 的 peer `@deepseek-ai/dsh-tools` 也解析到 0.2.1。

**防线**：
1. 新增 `pruneStockCoreModules()`：stock spawn 前先把 `@deepseek-ai` 这个链接物化成真实目录（Windows junction / POSIX symlink 都先断链），再按宿主角逐出与宿主版本不一致的核心包；只移走 app.asar 也提供的核心包，保留 `dsh-subagent-claude-code` / `dsh-subagent-codex` 两个本地 provider，避免误删用户能力。
2. 被逐出的链接写 `removed.json` 证据；真实目录移入 `<profile>/.fang-core-archive/<timestamp>/`，可回滚。
3. 该步骤放在 `forker.spawn()` 的 stock 分支，普通分身与 `essence-runtime` 共用同一入口；加速核分支显式跳过。
4. `fangctl doctor` 增加 `core-skew` 只读检查，提前报告运行态/模板里的旧核。

**状态**：v3.12.0 已修复；定向测试（stock-core 5/5、forker 30/30、orchestrator 1/1）通过；全量门禁与三方发布进行中。未修改 Mac 现场 profile、未重启、未热加载。

**教训**：`@deepseek-ai` 是目录链接时，只修 `node_modules` 整树链接不等于修了 scope；链接里的旧包仍会透明穿透并覆盖应用自带核心。

## EB-39 · 2026-12-02 · `resolveDshVersion()` 在 app.asar 场景返回空，engines 兼容检查被整体跳过（红色）

**现象**：Mac `fork-created` 审计为 `profileCompatDshVersion: ""`、`profileCompatDropped: []`，只丢弃了 `@twinsearth/dsh-im2a-plugin`；`applyForkProfileCompatibility()` 因版本为空跳过了 engines 不兼容检查，旧 bundle / 旧 core 不会被按版本清理。

**根因**：`resolveDshVersion({ roots })` 只从 `DSH_VERSION` 或传入的 `roots` 里找 `@deepseek-ai/dsh`；`packageRoots()` 只包含 profile node_modules、`FANG_ROOT/node_modules`、`FANG_ROOT/cli/node_modules` 和 CLI root，**不包含 app.asar**。stock 安装的核心在 app.asar 内，profile 里又没有 `@deepseek-ai/dsh`，于是版本恒为空。

**证据**：Mac 审计 `profileCompatDshVersion=""`、`profileCompatCoreScope="@deepseek-ai"`；`forker.mjs` 的 `packageRoots()` 与 `resolveDshVersion({ roots: compatRoots })` 调用点；app.asar 内 `dsh-base/package.json` 实际为 `0.2.2-rc.5`。

**防线**：
1. `resolveDshVersion()` 增加 `cliPath` 参数，从 CLI 路径推导 `resources/app.asar/dsh/node_modules`、runtime package、`process.resourcesPath` 等 stock 核心根。
2. 增加 `createRequire(cliPath).resolve('@deepseek-ai/dsh/package.json')` 兜底，兼容 Electron 的 asar 解析。
3. `forker.spawn()` 调用时显式传 `cliPath`；审计继续记录解析结果，空值不再静默。
4. 单元测试用真实目录模拟 `resources/app.asar/dsh/node_modules`，覆盖 CLI 路径推导与 `dsh-base` 兜底。

**状态**：v3.12.0 已修复；`profile-compat` 9/9 通过；全量门禁与三方发布进行中。未修改 Mac 现场 profile、未重启、未热加载。

**教训**：版本解析不到时，兼容检查会“看起来通过”；空版本必须当作失败信号，而不是跳过条件。

## EB-40 · 2026-12-02 · 元主运行态显式启动不复位 crash-loop，第二次启动被隔离闩锁挡住（红色）

**现象**：第一次 `fork-crashed` 带 `restartGivenUp: "never-ready"`；第二次崩溃后 `fork-crashed` 带 `crashLoop=true, count=2, threshold=2`，`fang-meta.json` 进入 `quarantined.reason=crash-loop`。此后用户点“启动元主 Web”仍直接返回 `runtime-spawn-failed: exited`，没有重新获得一次干净启动机会。

**根因**：`forker.spawn()` 支持 `resetCrashLoop`，`restoreTask` 在 `clearingQuarantine` 时会传 `resetCrashLoop: clearingQuarantine`；但 `orchestrator.startEssenceRuntime()` 调 `f.spawn()` 时没有传该参数，显式启动沿用旧的 crashTimes/quarantined，第二次启动仍被闩锁判定为崩溃循环。

**证据**：`fang-meta.json` 的 `crashCount=2`、`crashTimes=[1796178628225,1796178634078]`、`quarantined.reason=crash-loop`、`lastError=crash-loop-quarantined`；`orchestrator.mjs` 的 `startEssenceRuntime` spawn 参数与 `restoreTask` 的 `resetCrashLoop` 差异。

**防线**：
1. `startEssenceRuntime()` 的显式启动传 `resetCrashLoop: true`，只复位该 fork 的 crashTimes/crashCount/quarantined，不改变自动重启的退避策略。
2. 审计记录 `resetCrashLoop` 与 `quarantined` 清除动作，便于区分“用户显式重试”和“自动重启”。
3. 回归测试断言显式启动参数包含 `resetCrashLoop: true`，自动重启路径不传。

**状态**：v3.12.0 已修复；`orchestrator` 的 `startEssenceRuntime` 定向 1/1 通过；全量门禁与三方发布进行中。未修改 Mac 现场 profile、未重启、未热加载。

**教训**：崩溃隔离是保护，不是永久封门；用户显式重试必须有且仅有一次干净的复位入口。

## EB-41 · 2026-12-02 · macOS lsof 多连接被解析成单条，auth-token 误判非宿主，客户端卡在“正在探测宿主角色…”（红色）

**现象**：安装 v3.12.0 后母体宿主已正常启动（`/api/health` 返回 `ok:true, role:mother, version:3.12.0`），但 Fang 面板一直显示“正在探测宿主角色…”；`audit.jsonl` 每 2–3 秒重复 `auth-token-host-owner-refused`，错误为 `peer-connection-not-found`，客户端因拿不到 `/fang/api/auth-token` 而无法完成角色探测。

**根因**：macOS 的 `verifyDarwin()` 调用 `lsof -nP -iTCP:<localPort> -sTCP:ESTABLISHED -Fpcun`，同一个浏览器进程（同一 PID）会同时持有到宿主的多个 TCP 连接，因此 lsof 在同一 `p/u` 块里输出多条 `n` 记录；`parseLsofOwners()` 每个 PID 只保留最后一条 `n`，`findLsofPeer()` 用当前请求的 `remotePort` 去匹配时经常命中不到。`/fang/api/auth-token` 是唯一带 `peerOwner: true` 的 bootstrap 路由，403 后客户端 `detectRole()` 得到 `status=401 / adapter=404`，角色落为 `unknown`，渲染分支停在“正在探测宿主角色…”。这是 macOS 专属路径；Windows 走 netstat、Linux 走 `/proc`，所以之前没有暴露。

**证据**：
- 真实 lsof：`p970 / u501 / f62 n127.0.0.1:62083->127.0.0.1:51416 / f64 n127.0.0.1:62151->... / f66 n62152->... / f85 n62449->...`；当前 `parseLsofOwners()` 只产出 3 行，pid 970 仅剩 `62449`，62083/62151/62152 全部丢失。
- `audit.jsonl`：`auth-token-host-owner-refused` / `peer-connection-not-found` 连续出现，`inst_mx5ps0kte30h` 对应 pid 1016、version 3.12.0。
- `client.js` 的 `renderApp()`：`S.role.value` 既非 `mother` 也非 `fork` 时渲染该提示；`detectRole()` 仅在 `/fang/api/status` 200 时判母体，adapter 200/401 时判 fork，401+404 落为 unknown。
- 复现：将真实 lsof 输出喂给 `parseLsofOwners()`，pid 970 多连接被折叠；`findLsofPeer(text, 51416, 62083)` 返回 null。

**防线**：
1. `parseLsofOwners()` 改为每条 `n` 记录输出一行 `{pid, uid, name}`，不再按 PID 折叠；`findLsofPeer()` 语义不变。
2. 新增多连接回归：同一 PID 下三条 `n`，分别匹配第一/中间/最后一条 peer 端口，都必须命中。
3. 保持 fail-closed：lsof 无匹配仍返回 `peer-connection-not-found`，不放宽宿主所有权校验。
4. macOS 真机验证必须用真实 `lsof` 多连接输出，不只跑单连接单测。

**状态**：v3.12.1 修复中；先登记本条，再改代码。

**后续（v3.12.1）**：`parseLsofOwners()` 已改为每条 `n` 输出一行；新增多连接回归 7/7 pass；待 v3.12.1 全量预检 GREEN 后关闭。Mac 现场仍待安装 v3.12.1 并观察 auth-token 200。

**教训**：命令输出是“多行记录”时，解析器不能假设“一个 PID 只有一个 name”；同一进程的多连接正是浏览器访问宿主时的常态。

## EB-42 · 2026-12-02 · Windows stale PID 回收依赖 PATH，fake CLI 变孤儿导致全量测试挂起（红色）

**现象**：v3.12.1 全量构建多次卡在 `test/forker.test.mjs`。进程树里能看到 `fake-dsh-cli.mjs --profile web --port 19999` 长时间存活；`node --test` 不退出，`dist/preflight.json` 不更新，构建无输出。

**根因**：测试环境（Doubao agent shell）的 PATH 被裁剪，`C:\Windows\System32` 不在 PATH，`taskkill` 不是可执行命令；`forker.mjs` 的 Windows stale PID 指纹读取用裸 `powershell.exe`，tree-kill 用裸 `taskkill`，在 PATH 缺失时 `spawnSync` 直接 ENOENT，`stalePidMatchesRecord()` 返回 false，`killTree()` 返回 false。测试断言失败后 fake CLI 未被回收，`node --test` 等待该子进程退出，形成“测试套件挂起”而非“明确失败”。

**证据**：`Get-Command taskkill` 在本机 agent shell 报 “not recognized”；`C:\Windows\System32\taskkill.exe` 与 `...\WindowsPowerShell\v1.0\powershell.exe` 均存在。卡住进程 `node ... fake-dsh-cli.mjs --profile web --port 19999` 的父进程是 `node --test ... forker.test.mjs`。

**防线**：
1. Windows 系统工具用 `%SystemRoot%\System32` 绝对路径解析：`taskkill.exe`、`WindowsPowerShell\v1.0\powershell.exe`；不在 PATH 也不影响 stale PID 识别与 tree-kill。
2. `test/forker.test.mjs` 的 stale PID 用例在 `finally` 中 `matching.kill('SIGKILL')`，断言失败也不留下子进程。
3. 全量测试若再次卡住，先查 `fake-dsh-cli` 子进程与 `--test` 进程树，不重复重启构建。

**状态**：v3.12.1 修复；`forker` 30/30 pass（51.9s，PATH 无 taskkill）；待全量预检 GREEN 后关闭。

**教训**：在 Windows 上调用系统工具不能假设 PATH 完整；测试清理必须放在 `finally`，否则失败会伪装成挂起。


## EB-43 · 2026-12-27 · DSH 0.3.x Web cookie 鉴权让瓮城 node 链路全 401：打开分身 `fork-adapter-unavailable` / 「前端不可用」（红色）

**现象**：用户升级到 DSH 3.3.2（内置 `@deepseek-ai/dsh` 0.3.0-rc.5）后，瓮城 3.13.5 弹两条错：`即时提醒打开分身失败：fork-adapter-unavailable`、`前端不可用：task_my5usbg0rvdk`。分身进程仍在监听（127.0.0.1:18000），但母体侧握手/健康探针全 401。

**根因**：DSH 0.2.2-rc.5 → 0.3.0-alpha.1 新增 `dsh-host-authentication-token` + `dsh-client-remote-connection`，`WebRoute.auth` 默认 `'required'`（要求 DSH Web cookie，`?token=` 只用于 `GET /` 换 cookie）；瓮城 3.13.5 发布早于 0.3.0，其 node 侧客户端（`remote.mjs` 只带 adapter Bearer；`probeForkHealth` 不带凭证；`decision-outbox`/`decision-center` 只带 `x-fang-auth`；orchestrator flush 只带 Bearer）都不带 DSH Web cookie，分身子进程也拿不到母体 launch token，于是 adapter-handshake、fork-health、decisions 等 /fang 路由在 DSH 0.3.x 被宿主在 routing 阶段直接 401（纯文本 `unauthorized`，还没进瓮城 `checkRequestAuth`）。

**证据**：
- MacBook Air `~/.Scaffold/fang/desktop/audit.jsonl`：`task_my5usbg0rvdk` 4 次 `adapter-handshake` 全 `ok:false http-401`；`fork-open-health-refused` 记录 `fork-adapter-unavailable: http-401` + `fork-health-endpoint-unavailable: http-401`；`tasks.json` 中任务 `adapter: { ok:false, error:'http-401' }`。
- curl 实测：无 cookie `GET /fang/api/health` → 401 `unauthorized`；`GET /?token=<web token>` → 303 + `Set-Cookie: dsh-auth-*`，带该 cookie → `/fang/api/health` 200 且 `adapter:{ok:true}`；带 cookie + `Authorization: Bearer <DSH_ADAPTER_TOKEN>` → `/fang/adapter/hello` 200。
- DSH 0.3.0-rc.5 源码：`WebAuthenticationRule = 'anonymous' | 'required' | 'deny'`，`authPolicy()` 缺省 `'required'`；`dsh-client-connection` 的 `webserver/authorize` 先 `isTrustedApiRequest()`（loopback/trusted Host、非 cross-site、Origin 同 authority），`policy === 'anonymous'` 才直接 allow。

**防线**：
1. 瓮城所有 `webServer.register(...)` 路由统一声明 `auth: 'anonymous'`（`adapter.mjs` 4、`orchestrator.mjs` 3、`session-bridge.mjs` 2、`session-router.mjs` 1、`session-sync.mjs` 1、`session-catalog.mjs` 1），把准入交回瓮城自己的 `checkRequestAuth`/`authGuard`（Host/Origin/Sec-Fetch-Site/CSRF/token）；DSH 层仍做连接来源检查，不放开浏览器跨站。
2. 回归测试强制断言：`test/helpers.mjs` 的 webServer 桩记录 `auth`，adapter / http-contract / session-catalog / orchestrator 测试逐条断言 `route.auth === 'anonymous'`；同时保留无 token → 401 的断言，防止变成真实裸奔。
3. 每次 DSH 大版本升级先核对 `WebRoute.auth` / `webserver/authorize` 契约；凡是「宿主先 401、瓮城代码没跑到」的报错要先怀疑宿主默认鉴权。
4. 修好后用真实 DSH 0.3.0-rc.5 宿主验证 /fang 路由无 cookie 可被瓮城 token 放行、无 token 仍 401。

**状态**：v3.13.6 修复中（方法 1：路由声明 anonymous）。

**教训**：插件把鉴权做在宿主路由「之后」时，宿主的默认鉴权策略升级会把整条插件路由链挡在门外；对宿主契约新增字段（auth）不能只做「旧宿主可忽略」，还要确认新宿主「默认值是否拦我们」。

## EB-44 · 2026-12-28 · 自写 YAML 子集把带冒号键误拆，母体补丁解析失败并连带打挂元主（红色）

**现象**：升级到 v3.13.6 后，TOFUTURE 上生成元主报 `从母体生成元主失败：母体 profile 不可读或补丁解析失败（capture: mother patch parse failed: line 92: unexpected indentation / content）`；同时界面报 `元主合并冲突：all · system · EssenceManager · orchestrator · essence=all; conflicts=2`。

**根因**：母体 `cordis.patch.yml` 中 dsh-mnemon 配置使用合法 YAML 纯量键（冒号后没有空格）：`include:mnemon-source-mneko:`、`include:mnemon-strategy-auto-capture:` 等。`parseYamlSubset` 的键字符集只有 `[A-Za-z0-9_$.-]+`，把 `include:mnemon-source-mneko:` 误拆成键 `include` + 值 `mnemon-source-mneko:`，随后下一行 `config: {}` 缩进比当前 mapping 深却无法归入，解析器把它留成 leftover，报 `line 92: unexpected indentation / content`。母体 profile 的镜像副本同源，所以 `captureFromProfile` 与官方元主 `recompute` 同时失败。

**证据**：
- `%USERPROFILE%\.dsh\profiles\desktop\cordis.patch.yml` L91–L96 为 `include:mnemon-*:` 键，L92 为 `config: {}`；`D:\ToFuture\FangData\essence\essence-official-dev\conflicts.json` 记录 `patch 解析错误：line 92: unexpected indentation / content`，meta 为 `conflicted`。
- 临时副本应用修复后，对真实母体文件调用 `parsePatchEntries`：`errors=0 entries=20`。

**防线**：
1. `src/lib/rule-registry.mjs` 的 mapping/sequence/KEY_LINE 键正则统一允许键内冒号（`[A-Za-z0-9_$.:-]+`），同时保持「分隔冒号后是空白或行尾」的 YAML 纯量键规则；`key:value` 这类旧兼容形态不变。
2. 新增 `test/yaml-folded-scalar.test.mjs` 两条回归：`include:mnemon-*:` 嵌套配置可解析、URL/带冒号值仍按首个分隔冒号切分。
3. 后续母体 profile 出现新 YAML 形态时，先用真实 `cordis.patch.yml` 过 `parsePatchEntries`（errors=0），再谈 capture/recompute。

**状态**：v3.13.7 已修复并三方发布，待用户升级后现场重试生成/重算恢复；未改 TOFUTURE 现有 profile。

**教训**：只覆盖 `[A-Za-z0-9_$.-]+` 的 YAML key 正则不是 YAML；冒号后无空格时冒号属于键本身，必须按“最后一个合法分隔冒号”切。

## EB-45 · 2026-12-28 · `__COMPAT_LAYER` 让 msedge 自重启，Job Object 把真浏览器杀掉（`browser-cdp-timeout`）

**现象**：点击打开分身失败，报 `bad · 分身未能打开 · 托管浏览器启动后没有暴露 CDP 端点，已拒绝打开；请检查浏览器进程与端口。`；`audit.jsonl` 记录 `fork-browser-exit` 为 `exitCode:0 exitKind:normal`，`fork-browser-launch-failed` 为 `browser-cdp-timeout`，任务 `browser-profile` 无任何本次写入、`browser-logs` 无本次日志。

**根因**：DSH 主进程环境继承了 Windows 注入的 `__COMPAT_LAYER=DetectorsAppHealth`。在该兼容层下，`msedge.exe --app=... --user-data-dir=... --remote-debugging-port=...` 的初始进程会拉起真正的浏览器子进程后立刻以 0 退出；瓮城 `fang-job-host.exe` 在初始进程退出时关闭 Job handle，`JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` 随即把同一个 Job 里刚拉起的真正浏览器进程一起杀掉，因此 profile 未初始化、端口未监听，`launchManagedBrowser` 等到 `browser-cdp-timeout`。

**证据**：
- TOFUTURE DSH 主进程（pid 4500）PEB 环境变量只读检查：`__COMPAT_LAYER=DetectorsAppHealth`。
- 复现：带该变量直接启动 `msedge.exe`，初始 pid 退出码 0，子进程（同命令行）继续监听 CDP；带该变量经 `fang-job-host.exe` 启动，helper 日志 `child exited: 0`，无 CDP、profile 0 项、无 browser 日志；用原 `launchManagedBrowser` 在带该变量环境下复现得到 `ok:false error:browser-cdp-timeout`，`ONEXIT code:0 kind:normal`。
- 修复后临时副本在带同一变量环境下运行 `launchManagedBrowser`：`ok:true pid=...`，`GET /json/version` 返回 200，profile 生成 57 项。

**防线**：
1. `src/lib/browser-guard.mjs` 新增 `buildManagedBrowserEnv()`：spawn `fang-job-host.exe` 或直启浏览器时删除宿主环境里的 `__COMPAT_LAYER`（大小写不敏感），托管浏览器不需要宿主兼容层。
2. 新增 `test/browser-guard.test.mjs` 回归断言：`__COMPAT_LAYER` 被剔除且不修改宿主 `process.env`。
3. 后续 Windows 托管浏览器若再出现「子进程 exit 0 + 无 profile/日志 + browser-cdp-timeout」，先对比宿主环境的 `__COMPAT_LAYER` 与直接启动 Edge 的进程树，不要先怀疑 Edge/端口/旧 profile。

**状态**：v3.13.7 已修复并三方发布，待用户升级后现场打开分身验证；未改 TOFUTURE 现有 profile。

**教训**：Job Object 的 `childPid` 必须是稳定的浏览器主进程；Chromium/Edge 在兼容层或去提权路径下可能“先起子进程、自己 exit 0”，宿主环境清理与 Job 生命周期设计都要考虑这种自重启。

## EB-46 · 2026-12-30 · Harness 3.4.5-beta + DSH 0.4.0-rc.2 分身/元主七连故障：退役 bundle 回灌、fork 缺 pnpm 配置被搬空、模板同步漏包（红色）

**现象**：在真实 Harness 3.4.5-beta（DSH 0.4.0-rc.2）上同时出现：① 启动分身导致 `@twinsearth/w2m-dsh-plugin` 崩溃；② 分身 Web 缺「智能体宇宙 OS」权限模式；③ 分身内 AI 监狱解析失败 `cannot resolve profile bundle "@twinsearth/ai-prison-dsh-plugin"`；④ 元主 Web 打开瞬间崩溃；⑤/⑦ pnpm 安装报 `ERR_PNPM_NO_MATCHING_VERSION @deepseek-ai/dsh-settings@>=0.3.0 <0.4.0`、`@twinsearth/w2m-dsh-plugin@3.13.6` 在镜像源无匹配；⑥ `cuaAccess/systemStatus: Service "cuaAccess" is unavailable`。

**根因**：
1. **fork 缺 pnpm 配置被搬空（#1/#3/#5/#7）**：`cloneProfileConfig()` 只克隆 `package.json/cordis*.yml`，stock `forker.spawn` 从未像元主运行态那样调用 `ensureEssenceRuntimePnpmConfig()`；真实 fork profile 没有 `pnpm-workspace.yaml`/`.npmrc`，pnpm 11 按默认 `autoInstallPeers=true` + 非 hoisted 布局把镜像来的 `@twinsearth/*`、`dshmarket` 等移入 `node_modules/.ignored`，并因第三方 peerDeps 自动安装旧 `@deepseek-ai/dsh-settings@>=0.3.0 <0.4.0` 失败中断。`@twinsearth` 被清空后 W2M（100 秒延迟加载）与 AI 监狱都解析不到。
2. **模板/模块树同步不完整（#3/#4）**：`syncProfileModulesFromMother()` 只复制 `package.json` 的 bundles/dependencies/optionalDependencies 顶层名字，漏掉母体 hoisted 顶层但未直接声明的传递包（`@twinsearth/dsh-fang-web-entry`、`@deepseek-ai/schemastery`、`js-yaml`、`argparse`、`undici` 等）；真实 merged/runtime profile 缺这些包，隔离启动实测 `fang-web-entry` 报 `Cannot find package '@twinsearth/dsh-fang-web-entry'`，`dshmarket` 报 `Cannot find package 'js-yaml'`，元主 Web 崩溃。
3. **官方实验 bundle 列表过时 + stock 根缺失（#2/#4/#6）**：`OFFICIAL_EXPERIMENTAL_BUNDLES` 仍是 2026-11-22 的旧 15 个，包含 DSH 0.4 已退役的 `dsh-personalized-recommendations`/`dsh-cua-bundle`/`dsh-experimental-ralph-bundle`/`dsh-deepseek-chat-import`；每次都回灌 `dsh-cua-bundle`，DSH `migrateCuaBundle` 将其转成 `ui-cua.config.enabled=true`，而 Harness 安装缺 `dsh-cua-macos` 签名 helper，于是 `cuaAccess` 不可用。`stockCoreRoots()` 只返回 `app.asar/dsh/node_modules`，漏了 Harness 自己的 `app.asar/node_modules`，`dsh-agentos-bundle`/`dsh-desktop-host`/`dsh-client-ui-connectors`/`dsh-office-frame-forwarding-bundle` 被判 `bundle-not-installed` 从 fork 丢弃，导致分身 Web 没有「智能体宇宙 OS」权限模式。
4. **patch 解析器不识别 `- { ...多行 JSON... }`（#4 加剧）**：真实 fork/runtime `cordis.patch.yml` 是 `- {` 多行 JSON flow 项与 `- id:` 块项混合，`parseYamlSubset` 把 `- {` 当普通标量，整份 patch `errors>0, entries=0`；启动前清理/兼容归一化看不到任何现有行，可能把 `ui-chat/ui-theme/ai-prison` 等全部覆盖丢失。

**证据**：
- 真实 fork profile 的 `.ignored` 创建于 05:06:59（fork 启动 05:06:05 后 54 秒），内有 `@twinsearth/{ai-prison,w2m,fang-node-compat,dsh-2xray}` 等；pnpm 日志 `operation-GpvzQP` 记录 `Moving <pkg> installed by different package manager to node_modules/.ignored` 与 `ERR_PNPM_NO_MATCHING_VERSION @deepseek-ai/dsh-settings@>=0.3.0 <0.4.0`。
- 隔离复现：同一组真实 dependencies 在 pnpm 11 下默认失败，加 `--config.auto-install-peers=false` 后生成 lockfile 成功。
- Electron asar 实测：`app.asar/node_modules/@deepseek-ai/dsh-agentos-bundle/package.json` 存在；`@deepseek-ai/dsh-official-bundles/lib/index.js` 的 `EXPERIMENTAL_BUNDLES` 为 18 个、`RETIRED_BUNDLES` 含 personalized/ralph/chat-import（`dsh-cua-bundle` 已由 `migrate-cua.ts` 退役）。
- 修复后隔离验证（真实 profile 克隆，未写真实 profile）：元主克隆补齐缺失顶层包并清理退役实验行后，`dsh --profile rt --port 18232 --no-open` 启动日志无 `Cannot find package`/`failed to import`；fork 克隆执行 `healIgnoredProfileModules`（还原 14、链接 8）+ `ensureForkPnpmConfig`（ok）+ `applyForkExperimentalSurface`（18）+ `applyForkProfileCompatibility`（27 个 bundle、0 丢弃），`dsh --profile fork --port 18233 --no-open` 启动无 warning/failed import，`ai-prison`、`w2m`、`dsh-fang-web-entry` 均存在。

**防线**：
1. `src/lib/profile-compat.mjs`：`stockCoreRoots()` 同时返回 `app.asar/dsh/node_modules` 与 `app.asar/node_modules`；新增 `readOfficialBundleCatalog()`/`officialExperimentalBundles()` 优先从安装内 `dsh-official-bundles` 读取当前实验/退役名单并剔除未安装项；静态回退更新为 0.4.x 的 18 个并单独保留退役名单。
2. `src/lib/essence.mjs`/`orchestrator.mjs`/`forker.mjs`：不再回灌退役实验 bundle，清理旧 `official-exp-*` 行；发现旧 `dsh-cua-bundle` 时把迁移产物 `ui-cua.config.enabled=true` 还原为 `false`；`repairOfficialEssence`、`applyForkExperimentalSurface`、`applyOfficialExperimentalSurface` 三处统一按动态目录重建。
3. `src/plugins/forker.mjs`：stock spawn 在兼容归一化前执行 `healIgnoredProfileModules()`（从 `.ignored` 移回镜像包、从模板/母体补齐缺失顶层包，并把模板/母体 node_modules 纳入 `compatRoots`），随后执行 `ensureForkPnpmConfig()` 写 `pnpm-workspace.yaml`（`nodeLinker: hoisted`、`autoInstallPeers: false`、`storeDir`、`minimumReleaseAge: 0`）、`.npmrc` 与 `node_modules/.modules.yaml`。
4. `src/plugins/orchestrator.mjs`：`syncProfileModulesFromMother()` 改为枚举母体 `node_modules` 全部顶层包（含 scope 子包），不再只复制直接依赖名。
5. `src/lib/rule-registry.mjs`：`parseYamlSubset` 支持 `- { ...多行 JSON... }` flow 序列项，混合 patch 解析 errors=0。
6. 回归测试：`test/profile-compat.test.mjs`（stock 双根）、`test/forker-profile-compat.test.mjs`（`.ignored` 还原、pnpm 配置、退役清理）、`test/yaml-folded-scalar.test.mjs`（flow JSON 行）；旧断言 `experimental=15` 更新为 18 并断言 retired 不出现。
7. 仍需留意：Harness 3.4.5 安装本身缺 `dsh-cua-macos` signed helper（`app.asar.unpacked/.../darwin-arm64/current.json` 不存在）时，CUA 功能不可用属于安装包缺件，本次已避免 Fang 再自动启用它；真实 profile 未改动，需用户升级插件并重启后由 Fang 启动流程自动自愈。

**状态**：已随 `v3.13.20` 三方发布（2026-12-30）：npm `@twinsearth/fang-dsh-plugin@3.13.20`（latest，tarball sha256 `3a40300af80b8a2d84fac18f7712742e90a1d7b53b236d7a088720d277d98e1f`）、GitHub Release `v3.13.20`（tag → commit `abc2297`）及 GitHub Packages `3.13.20` 均已上线；隔离克隆启动验证通过，未修改真实 profile，需用户升级插件并重启后由 Fang 启动流程自动自愈。

**教训**：升级 DSH 大版本时，三类“环境状态”必须与源码一起核对：宿主安装新增的 node_modules 根、官方 bundle 目录（含退役列表）、以及 pnpm 工作区/meta-master/profile 的模块树完整性；fork 不能只克隆 `package.json/cordis*.yml` 而漏掉 pnpm 配置，否则插件管理器第一次运行就会搬空镜像模块。

## EB-47 · 2026-12-30 · 元主 Web 在 Safari 打开瞬间闪白后整页不可用（红色）

**现象**：本机点击打开元主 Web 后页面闪一下白屏、整页无法使用；Safari 27.3 页面全白但标题为 `TwinsEarth HARNESS`、URL `http://127.0.0.1:18001/`。用 AppleScript 读取 DOM：`document.documentElement` 带 `data-fang-essence-hidden="1"`、`hidden=""`、`aria-hidden="true"`、`style="... display: none !important;"`，而 root DOM 已完整渲染（约 18 万字符）。`audit.jsonl` 记录本次走系统默认浏览器（`essence-runtime-browser-external`，label `macOS 系统默认浏览器`）。

**根因**：豆包 Safari 扩展在 `<body>` 末尾注入一个没有 `.composer` 包裹层的游离 `<textarea>`（页面中还可见 `DOUBAO-AI-CSUI`、`doubao-ai-translate-image-assistant…`、`doubao-ai-assistant` 等注入元素）。`client.js` 的 `hideComposer()` 兜底为 `textarea.closest('[class*="composer"],[class*="Composer"]') || textarea.parentElement?.parentElement`；对游离 textarea 取到 `parentElement=body`、`parentElement.parentElement=<html>`，于是把 `<html>` 当作 composer 容器打上隐藏标记与 `display: none !important`。刷新后扩展重新注入再次触发，表现为“开启瞬间闪一下白屏”。Chrome/内置 Chromium 无该注入元素，所以此前未复现。

**证据**：
- 真实 Safari DOM：`document.documentElement` 属性含上述隐藏标记，`root.innerHTML` 完整；Safari 中扩展注入元素与游离 `textarea` 存在。
- Playwright WebKit（webkit v2413）端到端复现：旧客户端 + body 末尾注入游离 textarea → `htmlStyle` 含 `display: none !important`、`hiddenAttr=1`；替换修复后的 `client.js` → `htmlStyle` 仅 `--dsh-hairline-width: 1px; color-scheme: light;`、`htmlDisplay=block`、`hiddenAttr=null`，页面正常显示插件管理页。
- 回归测试：修复前新增用例失败 `html must never be hidden`；修复后 `test/client-essence-locks.test.mjs` 5/5 pass，合并 `test/browser-open-refusal.test.mjs` 9/9 pass。

**防线**：
1. `client.js` 的 `hideComposer()` 兜底只允许落在 `<body>` 内的 parent/grand 容器（`fallback = [grand, parent].find((node) => node && node !== doc.body && node !== doc.documentElement) ?? null`），并在隐藏前显式跳过 `box === doc.body || box === doc.documentElement`。
2. 新增回归测试 `test/client-essence-locks.test.mjs`「stray page-level textarea must not hide html/body」，断言 html/body 不被 hidden 或标记、游离 textarea 不被当作 composer、真实 composer 仍正常隐藏。
3. 后续排查元主 Web 白屏时，先在真实宿主浏览器（含扩展环境）检查 `document.documentElement` 的 `hidden`/`data-fang-essence-hidden`/`style.display`；由宿主机外页面注入元素反推 `hideComposer()` 匹配范围，不要只测无扩展的内置 Chromium。

**状态**：已随 `v3.13.21` 三方发布（2026-12-30）：GitHub Release `v3.13.21`（tag → commit `0509a28`）、GitHub Packages `3.13.21` 与 npm `@twinsearth/fang-dsh-plugin@3.13.21`（latest，tarball sha256 `f4863b830fa121fb874e4e0a8a95aee8fb48631bf8256437fd296827a91e8dad`）均已上线；未改本机已安装的 3.13.20 插件文件，需用户升级插件并重启后生效。

**教训**：面向宿主页面的 DOM 隐藏逻辑必须防御“页面外注入元素”；用 `parentElement.parentElement` 做兜底前必须确认不会越过 `body`/`html`，任何可能隐藏 `documentElement` 的路径都要被硬性拒绝。

## EB-48 · 2026-12-30 · 分身 Web 与元主 Web 插件/版本/设置不一致，元主升级或改设置后分身不同步（红色）

**现象**：分身 Web 中安装的插件、版本、设置与派生它的元主 Web 不一致；元主 Web 升级、更新插件或更改设置后，分身不跟随更新。真实 MacBook Air 现场：元主 `essences/essence-official-dev/merged/profile/package.json` 有 33 个精确版本依赖（fang 3.13.20、w2m 3.13.6、ai-prison-dsh-plugin、timemachine-dsh-plugin、dsh-2xray 等）与 24 个 bundles；分身 `forks/task_my974a6tydnb/profiles/fang-my974a6tydnb/package.json` 仍停留在旧 seed 模板形态（fang/w2m `^3.13.1`、dsh-2xray `^1.0.1`），bundles 缺 `ai-prison-dsh-plugin`、`timemachine-dsh-plugin`、`dsh-agentos-bundle` 等；分身 node_modules 实测 fang 3.13.9、w2m 3.13.1、dsh-2xray 1.0.1、dsh-settings 0.3.7、dsh-subagent-claude-code 0.2.0。分身 forker 记录的 template 指向 `<fork-home>/templates/web-base` 干净模板，审计日志显示 `fork-created` 于 2026-12-30T13:26:00、`fork-config-reset` 于 13:27:56/13:28:57。

**根因**：
1. **变化检测不覆盖元主运行态**：`syncTaskOnOpen` / `resetForkConfig` / `createTask` 只比较冻结镜像的 `lastMergedFingerprint`；运行时捕获会把插件、版本与 settings 写入 `overlay/` 并重算 merged，但 `lastMergedFingerprint` 不变，因此 `changed` 恒为 false，旧进程直接 `openUrl`。
2. **运行态捕获签名不可靠**：`runtimeCaptureSignature` 只取 `package.json`/`cordis.patch.yml` 长度、`.modules.yaml` 与 `settings` 目录 mtime；原地修改已有 `settings/*.yaml` 不改目录 mtime，同长度配置修改也不变，导致捕获被误判 `unchanged` 跳过。
3. **overlay 旧 settings 残留**：`saveOverlay` 只写当前 settings 的 `<name>.yaml`，不删除旧 YAML，运行态删除的设置会被旧文件读回。
4. **restore 用干净模板覆盖来源元主**：`restoreTask` 先 `resetForkConfig` 从来源 merged 复制配置，但随后 `syncForkCoreMode(task,{force:true})` 的 stock 分支用 `templateDir()` 作为 `profileTemplate`、`cleanTemplate:true`、母体节点模块树重建分身，并把 `rec.template` 设为干净模板。
5. **spawn 重放 + forkSeed 二次覆盖**：`forker.spawn` 按 `rec.template`（干净模板）重放配置，`applyForkExperimentalSurface` 删除并重写 `official-exp-*` 行（丢失原始 id/config），`applyForkSeedToProfile` 再无条件写回旧 `DEFAULT_FORK_SEED` 依赖（`^3.13.1`、`^1.0.1` 等）与 bundles。

**证据**：
- 真实 MacBook Air 只读取证（未写真实 profile）：元主 merged 33 个精确依赖、24 个 bundles；复现分身依赖范围为 `^3.13.1`/`^1.0.1`，node_modules 实际版本 fang 3.13.9、w2m 3.13.1、dsh-2xray 1.0.1；`task_my5usbg0rvdk` 旧分身同样停在 `w2m ^3.13.1`。
- 回归测试新增前，构造来源元主更新的 orchestrator 用例无法触发重启与重派；修复后 `test/orchestrator.test.mjs` 新用例通过，断言来源合并配置、settings 与模块版本进入 merged 和 fork；`test/forker.test.mjs` 新用例断言来源派生分身跳过 forkSeed、保留自定义实验行 config，且 `node_modules/@twinsearth/w2m-dsh-plugin` 版本与来源一致。

**防线**：
1. `orchestrator.mjs` 新增 `profileSourceFingerprint`/`sourceStateFingerprint`（包配置、patch、pnpm 辅助文件、settings 递归内容、模块包版本集合的 SHA-256），任务创建/重置/导入/打开统一使用；打开前先捕获运行态，再比较指纹，变化即停旧进程并 `restoreTask`。
2. `runtimeCaptureSignature` 改为内容摘要；`saveOverlay` 清理不在当前 overlay settings 中的旧 `.yaml`/`.yml`。
3. 来源派生 stock 分身：`syncForkCoreMode` 使用来源 `merged/profile` 与来源 `node_modules`（`cleanTemplate:false`、`sourceDerived:true`、`disableForkSeed:true`）；`forker` 持久化 `sourceDerived`/`forkSeedDisabled`，spawn 跳过旧 forkSeed 与 `applyForkExperimentalSurface`，保留来源 patch 原始 id/config；`createTask`/`restoreTask` 跳过来源派生 stock 分身的 `applyOfficialExperimentalSurface`。
4. 后续新增分身持久化字段或模板回放路径时，必须同时验证「来源派生分身配置/设置/模块版本 = 来源 merged」回归，不得只测临时新建模板分身。

**状态**：已随 `v3.13.22` 三方发布（2026-12-30）：GitHub Release `v3.13.22`（tag → commit `fe7ff66`）、GitHub Packages `3.13.22` 与 npm `@twinsearth/fang-dsh-plugin@3.13.22`（latest，tarball sha256 `aaebf30250ef99246408ee4fc62a76da64a8eb706e0b773cb3d775bb5663738f`）均已上线；未修改真实 MacBook Air profile/已安装插件，需用户升级插件并重启后由打开分身流程自动触发修复同步。

**教训**：只要分身会从来源元主派生，判定「来源是否变化」就必须以来源运行态最终物化的 merged profile 为准，而不是冻结镜像指纹；spawn 阶段的 seed/实验性兼容处理不得无条件覆盖来源配置。


## EB-49 · 2026-12-31 · 分身启动后 fs.watch EPERM 杀死进程 → 前端不可用 / fork-health-endpoint-unavailable / Safe Mode（红色）

**现象**：Windows IM2A 实机（Harness 3.4.5 Beta，fang 3.13.22）分身 `task_mya96ztbh8e4` 启动后 Web 一度就绪，随后出现「前端不可用」「打开分身失败：fork-health-endpoint-unavailable」「connect ECONNREFUSED 127.0.0.1:18000」；日志记录 `dsh web: http://127.0.0.1:18000/...` 之后紧接 `dsh: fatal uncaught exception: Error: EPERM: operation not permitted, watch`，栈顶 `FSWatcher._handle.onchange (node:internal/fs/watchers:269:21)`，退出码 1。浏览器日志同时出现 `Failed to fetch`、`[connection] connection lost`、`sessions service unavailable`。

**根因**：
1. `src/lib/rule-registry.mjs` 的 `watchRuleConfigFiles()` 在 Windows 上对 `defaults/umbrella-rules.yaml` 等规则文件/目录调用 `fs.watch()` 后**没有挂 `error` 监听**；当 profile 文件在分身启动窗口被替换或权限变化时，watcher 异步发出 EPERM，Node 将其升级为未捕获异常并杀死分身进程。
2. 既有的 `src/lib/watch-guard.mjs` 止损层只由 `orchestrator.mjs` 在 `DSH_FANG_WATCH_GUARD === '1'` 时安装，但全仓库没有任何入口设置该变量，因此止损层实际从未启用；且 `cordis.patch.yml` 中 `fang-umbrella` 先于 `fang-orchestrator` 挂载，即使启用也赶不上 umbrella 自己的 watcher。
3. 同批出现的 `host-commit-low-browser-memory-limit`（主机 commit 可用 2185MB < 阈值 2345MB）只是关闭受控浏览器的次生结果；分身 Web 服务端已因未捕获 watcher 异常死亡，导致前端连接丢失与端口健康检查拒绝连接。

**证据**：
- `D:\ToFuture\FangData\forks\task_mya96ztbh8e4\run\fork-startup.log`：`# exit code=1 signal=null kind=crash`，`dsh web: ...` 后 `dsh: fatal uncaught exception: Error: EPERM: operation not permitted, watch`，`syscall:'watch', code:'EPERM'`。
- Windows 插件安装内所有 `fs.watch` 调用中，仅 `fang-dsh-plugin/src/lib/rule-registry.mjs` 的 `watchRuleConfigFiles()` 没有给 watcher 挂 `error` 监听；`buffer-keeper` 与 `watchRuleConfigFile()` 已有监听，DSH 内置 watcher（dsh-hmr/fs-local/credentials-local/exec-host-ssh-config/agentos 等）亦均带 `error` 处理。
- `grep DSH_FANG_WATCH_GUARD` 仅命中 `orchestrator.mjs` 条件判断与 `watch-guard` 测试/文档，无任何设置点。

**防线**：
1. `src/lib/rule-registry.mjs`：`watchRuleConfigFiles()` 为文件 watcher 与目录回退 watcher 统一挂 `error` 监听，出错时记录 `[umbrella-rules] watcher error ...` 告警、关闭并移除该 watcher，保留已加载规则，不再让单 watcher 异常杀死进程。
2. `src/lib/watch-guard.mjs`：支持后补 logger；无 logger 时降级日志写到 stderr，避免静默。
3. `src/plugins/orchestrator.mjs`：`installWatchGuard()` 改为默认启用（仅 `DSH_FANG_WATCH_GUARD=0` 关闭），并在模块加载时先安装、`apply()` 时补挂 `ctx.logger`，赶在子插件挂载前覆盖后续 `fs.watch`。
4. 回归测试：`test/rule-config.test.mjs` 新增 `watchRuleConfigFiles attaches error listeners so fs.watch EPERM cannot crash the host`，验证文件 watcher 与目录回退 watcher 在 `error(EPERM)` 下均不抛出且被关闭。

**状态**：已随 `v3.13.23` 完成三方发布（2026-12-31）：GitHub Release `504247316`、GitHub Packages run `52798476658`（latest `3.13.23`）、npm `2026-12-30T17:17:27.033Z`（latest `3.13.23`，tarball sha256 `03d0bb16df5fab0e8453e4cf31753cdf476d3a709a257d8c860efa8c1ab2ddbf`）；全量测试 1743 pass / 1 个既有环境无关失败（`launcher-probe.test.mjs` Windows 路径用例在 Linux 基线同样失败）；Windows IM2A 实机安装验证待用户执行。

**教训**：Windows 上任何长期 `fs.watch()` 都必须挂 `error` 监听或走统一 guard；安全止损开关不能只写条件判断而没有任何开启入口，且安装时机必须早于最先创建 watcher 的子插件。
