# 发布记录索引（版本链）

只列当前发布线附近的记录；更早版本见 `docs/RELEASE-*.md` 与 `docs/AUDIT-*.md`。

> **v3.8.5–v3.8.12 tag 说明**：仓库为 shallow clone，早期无逐版 commit；本次按各版 tarball 重建了独立源码快照 commit（不含 `test/` 与 release tooling），并让它们成为 `main` 的线性祖先。v3.8.13 为完整开发树。每个 tag 对应唯一 commit，详见 [RELEASE-v3.8.13](RELEASE-v3.8.13.md)。

> **发布门禁状态（2026-11-26）**：v3.8.5–v3.9.1 的 tarball 均走 `--skip-preflight`；`dist/manifest.json` 的 `preflight` 必须记录 `skipped:true / green:false`，不得被解读为“preflight GREEN / 发布门禁通过”。v3.8.14 未单独打 tag/发布，已作为 v3.9.0 的源码基线提升发布。真实 Windows DSH 宿主的 flush 3s 端到端、`browser-health.jsonl` 真机采样、健康预检/单 app 窗口/崩溃闩锁 E2E 仍待补跑。native helper 分版本：v3.8.5–v3.8.9 仍是 28KB/24KB 旧二进制；v3.8.10–v3.8.13 为 82KB/54KB 新 helper，其 kill-on-close 与 64MB Job/进程内存上限已于 2026-11-26 Windows 11 真机三例 PASS（证据 `docs/evidence/job-object-e2e-2026-11-26.md`）；browser Job Object 也已用 headless Edge 真机验证 root + 13 子进程全部随 helper 退出（证据 `docs/evidence/browser-job-e2e-2026-11-26.md`）。仍差的是 DSH orchestrator 拉起 browser/fork 的完整链路；Windows 上的 `E:\DB\Fang` 是独立 v3.8.3 脏工作树，不能代表 3.8.13/3.9.0 发布包。

> **v3.10.5 作废**：npm 残留 staged 记录导致版本元数据存在但 tarball 404，且内容为从仓库根误打的 424 文件整仓包；该版本号不可复用，已 `npm deprecate`，全部改动以 v3.10.6 发布。

> **v3.10.6 / v3.10.7 弃用**：两者 npm tarball 实际为 424 entries（212 个 AppleDouble `._*`），包含 `locale/._en.json`，会触发 DSH 包元信息错误；`fileCount=424` 不是 ghost 元数据。修复版为 v3.10.8（构建时 `COPYFILE_DISABLE=1` + 原始 tar 头门禁），3.10.6 / 3.10.7 在 npm 上标记 deprecated，GitHub `v3.10.7` tag 仅保留为历史。

> **v3.11.0 未发布 / v3.11.1 跳号豁免**：3.11 线没有 v3.11.0 tag、npm 版本或发布记录。用户明确指定 3.11 线首个发布为 v3.11.1；豁免记录见 [RELEASE-WAIVER-v3.11.1](RELEASE-WAIVER-v3.11.1.md)。v3.11.1 承载加速核一键安装修复与安装统计第二行。

| 版本 | 主题 | 发布记录 | 审计 |
|---|---|---|---|
| v3.12.1 | 修复 macOS auth-token 宿主属主校验：lsof 同一进程多连接逐条解析，角色探测不再卡在“正在探测宿主角色…” | [RELEASE-v3.12.1](RELEASE-v3.12.1.md) | [AUDIT-v3.12.1](AUDIT-v3.12.1.md) |
| v3.12.0 | 修复元主 Web 启动：运行态旧核心覆盖 app.asar、宿主版本解析为空、显式启动不复位 crash-loop；stock spawn 物化 scope + 逐出异代核心，`fangctl doctor` 增加 `core-skew` | [RELEASE-v3.12.0](RELEASE-v3.12.0.md) | [AUDIT-v3.12.0](AUDIT-v3.12.0.md) |
| v3.11.3 | 三平台修复加速核替身包穿透母 profile：`@deepseek-ai` scope 断链物化、stock 无 reprovision 清理、替身包 default 导出；`fangctl doctor` 增加 alias/subagent 只读检测 | [RELEASE-v3.11.3](RELEASE-v3.11.3.md) | [AUDIT-v3.11.3](AUDIT-v3.11.3.md) |
| v3.11.2 | 根治 macOS 加速核安装：跨平台 npm 解析 + npmjs registry 隔离；隐藏瓮城 Header 副标题 | [RELEASE-v3.11.2](RELEASE-v3.11.2.md) | [AUDIT-v3.11.2](AUDIT-v3.11.2.md) |
| v3.11.1 | 分身 Core 加速核一键安装修复；瓮城 Header 第二行安装统计「在线 / 7日 / 历史」 | [RELEASE-v3.11.1](RELEASE-v3.11.1.md) | [AUDIT-v3.11.1](AUDIT-v3.11.1.md) |
| v3.10.10 | 分身卡片显示真实会话日志体积（MB）；修正 `FANG_VERSION` 与包版本不一致 | [RELEASE-v3.10.10](RELEASE-v3.10.10.md) | [AUDIT-v3.10.10](AUDIT-v3.10.10.md) |
| v3.10.8 | 修复 macOS 构建 tarball 的 AppleDouble 污染：构建设置 `COPYFILE_DISABLE=1`，发布门禁改用原始 tar 头解析；3.10.6 / 3.10.7 弃用 | [RELEASE-v3.10.8](RELEASE-v3.10.8.md) | [AUDIT-v3.10.8](AUDIT-v3.10.8.md) |
| v3.10.7 | `fangctl appledouble`：只读检查 `._*` / `.DS_Store`，`--fix` 隔离到可回滚目录；doctor 接入；EB-31 | [RELEASE-v3.10.7](RELEASE-v3.10.7.md) | [AUDIT-v3.10.7](AUDIT-v3.10.7.md) |
| v3.10.6 | macOS/Safari 打开回退：无托管 Chromium 时改用系统默认浏览器，external 不污染托管统计；撤掉输入框下方「历史 N」按钮；macOS 孤儿分身按 `ps` 指纹回收 | [RELEASE-v3.10.6](RELEASE-v3.10.6.md) | [AUDIT-v3.10.6](AUDIT-v3.10.6.md) |
| v3.10.4 | Host CDP 空值防护：采样/flush/生命周期入口安全降级；分身会话返回压缩日志字节数并以 MB 显示 | [RELEASE-v3.10.4](RELEASE-v3.10.4.md) | [AUDIT-v3.10.4](AUDIT-v3.10.4.md) |
| v3.10.3 | 顶部置顶通知单槽 3 秒归档；分身看护单行并收起为右下角「日志」旁入口 | [RELEASE-v3.10.3](RELEASE-v3.10.3.md) | [AUDIT-v3.10.3](AUDIT-v3.10.3.md) |
| v3.10.2 | fork profile scope/engines 归一化：按实际核心映射 bundle/patch、丢弃未安装与 engines 不兼容包；浏览器同窗多页并行、无 pagefile 5 页上限 | [RELEASE-v3.10.2](RELEASE-v3.10.2.md) | [AUDIT-v3.10.2](AUDIT-v3.10.2.md) |
| v3.10.1 | 客户端加载与浏览器回收：分阶段加载配置、每页独立 renderer 与页关闭回收、Job 内存阈值 3000/6666 | [RELEASE-v3.10.1](RELEASE-v3.10.1.md) | [AUDIT-v3.10.1](AUDIT-v3.10.1.md) |
| v3.10.0 | 安装链修复：移除 pnpm 11 下会被拦截的 `postinstall`，清理脚本改到 `prepack`，升级不再触发 `approve-builds` / 卸载重装 | [RELEASE-v3.10.0](RELEASE-v3.10.0.md) | [AUDIT-v3.10.0](AUDIT-v3.10.0.md) |
| v3.9.10 | 分身 Web 配额分层：普通版 5、专业版 20（预留）、团队版 100（预留）；修复内存充足仍被压成单 Web，区分并发配额关闭与内存保护关闭 | [RELEASE-v3.9.10](RELEASE-v3.9.10.md) | [AUDIT-v3.9.10](AUDIT-v3.9.10.md) |
| v3.9.9 | 安全收口：权限第二道门接入生产；内存/身份回收 fail-closed；npm 202/tag 门修复；compose/watchdog smoke + 461 空 catch 基线门 | [RELEASE-v3.9.9](RELEASE-v3.9.9.md) | [AUDIT-v3.9.9](AUDIT-v3.9.9.md) |
| v3.9.8 | 打开分身热修：adapter 提供 fork 公开 `/fang/api/health`；restore/一键修复在 provision 后复查 bundle，修复 `fork-bundle-unavailable` | [RELEASE-v3.9.8](RELEASE-v3.9.8.md) | [AUDIT-v3.9.8](AUDIT-v3.9.8.md) |
| v3.9.7 | 宿主压力阈值对齐版：宿主压力横幅与准入改用 200/300/500 MB、3000/3600/3900 MB | [RELEASE-v3.9.7](RELEASE-v3.9.7.md) | [AUDIT-v3.9.7](AUDIT-v3.9.7.md) |
| v3.9.6 | 会话健康阈值版：多帧 zstd 崩溃修复；单文件 200/300/500 MB、合计 3000/3600/3900 MB；二次确认 | [RELEASE-v3.9.6](RELEASE-v3.9.6.md) | [AUDIT-v3.9.6](AUDIT-v3.9.6.md) |
| v3.9.5 | crash-loop Safe Mode 永久闩锁热修；资源型崩溃才封门；准入前自动恢复 | [RELEASE-v3.9.5](RELEASE-v3.9.5.md) | [AUDIT-v3.9.5](AUDIT-v3.9.5.md) |
| v3.9.4 | 元主 3/6、分身 8/62、Commit 2345 自动解除 SafeMode、<999 硬禁止、取消页面文件强制单分身、消息收件箱、元主 bundle 修复 | [RELEASE-v3.9.4](RELEASE-v3.9.4.md) | [AUDIT-v3.9.4](AUDIT-v3.9.4.md) |
| v3.9.3 | 迁移报告“查看/关闭”按钮闭包作用域修复 + 15s 心跳测试断言校准 | [RELEASE-v3.9.3](RELEASE-v3.9.3.md) | [AUDIT-v3.9.3](AUDIT-v3.9.3.md) |
| v3.9.1 | 包元信息热修（maxForks / locale sidecar）+ B2 单文件 session 64 MB + C1–C6 收口 | [RELEASE-v3.9.1](RELEASE-v3.9.1.md) | [AUDIT-v3.9.1](AUDIT-v3.9.1.md) |
| v3.9.0 | 将 v3.8.14 宿主守卫提升为正式发布版本：Host JS heap + session 文件体量 + 全盘 pagefile | [RELEASE-v3.9.0](RELEASE-v3.9.0.md) | [AUDIT-v3.9.0](AUDIT-v3.9.0.md) |
| v3.8.14 | 宿主守卫改看 Host JS heap + session 文件体量；pagefile/commit 全盘探测（基线，已提升为 v3.9.0，不单独发布） | [RELEASE-v3.8.14](RELEASE-v3.8.14.md) | [AUDIT-v3.8.14](AUDIT-v3.8.14.md) |
| v3.8.13 | 三条宿主红线收口：maxForks 硬拒 >1 / fork 总 Commit 4 GB 余量 / sidecar spawn 当刻 PID；页面文件改为 advisory | [RELEASE-v3.8.13](RELEASE-v3.8.13.md) | [AUDIT-v3.8.13](AUDIT-v3.8.13.md) |
| v3.8.12 | 页面文件缺失时 Safe Mode 解除硬门：服务端下发 canReset / 客户端 fail-closed / 解除前二次探测 | [RELEASE-v3.8.12](RELEASE-v3.8.12.md) | [AUDIT-v3.8.12](AUDIT-v3.8.12.md) |
| v3.8.11 | 状态对账：meta 自动修复 / 旧端口拒绝复用 / 暂停等待停止 / handler-threw 带 route+requestId | [RELEASE-v3.8.11](RELEASE-v3.8.11.md) | [AUDIT-v3.8.11](AUDIT-v3.8.11.md) |
| v3.8.10 | 严禁把宿主搞崩：5s 常驻采样 / 2GB 熔断与准入闸门 / sidecar 卡死判定 / maxForks=1 / 40% commit / flush 去猜测 | [RELEASE-v3.8.10](RELEASE-v3.8.10.md) | [AUDIT-v3.8.10](AUDIT-v3.8.10.md) |
| v3.8.9 | 不惜关闭：托管浏览器八条强制关闭 / 2 GB + 1.5 GB + 200k + 4 GB 硬阈值 / autoClose=true | [RELEASE-v3.8.9](RELEASE-v3.8.9.md) | [AUDIT-v3.8.9](AUDIT-v3.8.9.md) |
| v3.8.8 | 三条红线：browser/fork Job Object / 聚合 commit 30-35-40 分级 / Panic 路由与崩溃循环 JSONL / auth-token 宿主属主准入 | [RELEASE-v3.8.8](RELEASE-v3.8.8.md) | [AUDIT-v3.8.8](AUDIT-v3.8.8.md) |
| v3.8.7 | 防崩溃 P0/P1 收口：健康 20MB/20000 + latency/health 日志 / 无 pagefile 单活跃 / 真实 flush 3s / browser-crashes 退避 / 关闭原因 | [RELEASE-v3.8.7](RELEASE-v3.8.7.md) | [AUDIT-v3.8.7](AUDIT-v3.8.7.md) |
| v3.8.6 | 分身 Web 端防崩溃 8 项：CommitFree 6GB / pagefile 证据 / 健康预检 / 崩溃日志与根因 / 10 分钟闩锁 / 单 app 窗口 / flush / exit code | [RELEASE-v3.8.6](RELEASE-v3.8.6.md) | [AUDIT-v3.8.6](AUDIT-v3.8.6.md) |
| v3.8.5 | 闭环子集：CDP 15s / 懒渲染 / 缓存上限 / 隐藏暂停实验 / Job Object 内存上限 | [RELEASE-v3.8.5](RELEASE-v3.8.5.md) | [AUDIT-v3.8.5](AUDIT-v3.8.5.md) |
| v3.8.4 | 页面文件硬门禁 + 启动前 Safe Mode 预检 + 迁移报告防护 | [RELEASE-v3.8.4](RELEASE-v3.8.4.md) | [AUDIT-v3.8.4](AUDIT-v3.8.4.md) |
| v3.8.3 | P0 加固：Job Object / workspace 映射 / 拒绝浏览器回退（并入 v3.8.4） | [RELEASE-v3.8.3](RELEASE-v3.8.3.md)（未单独发布） | [AUDIT-v3.8.3](AUDIT-v3.8.3.md) |
| v3.8.2 | 数据根隔离：默认 `D:\ToFuture\FangData` | [RELEASE-v3.8.2](RELEASE-v3.8.2.md) | [AUDIT-v3.8.2](AUDIT-v3.8.2.md) |
| v3.8.1 | 修复 sidecar 拉起第二宿主 | [RELEASE-v3.8.1](RELEASE-v3.8.1.md) | [AUDIT-v3.8.1](AUDIT-v3.8.1.md) |
| v3.8.0 | 母体/原身/分身边界 | [RELEASE-v3.8.0](RELEASE-v3.8.0.md) | [AUDIT-v3.8.0](AUDIT-v3.8.0.md) |
| v3.7.8 | 上一稳定线 | [RELEASE-v3.7.8](RELEASE-v3.7.8.md) | [AUDIT-v3.7.8](AUDIT-v3.7.8.md) |
| v3.7.7 | 稳定性修复 | [RELEASE-v3.7.7](RELEASE-v3.7.7.md) | [AUDIT-v3.7.7](AUDIT-v3.7.7.md) |
