# AUDIT v3.12.1

- 日期：2026-12-02
- 基线：v3.12.0
- 目标：v3.12.1

## 范围

- `src/lib/peer-owner.mjs`
  - `parseLsofOwners()` 从“每个 PID 一条记录”改为“每条 `n` 一条记录”。
  - 保留 `findLsofPeer()` 的精确方向匹配与 fail-closed 语义。
- `test/peer-owner.test.mjs`
  - 新增同一 PID 多连接回归，覆盖首条/中间/末条 peer 端口。
- `client.js`
  - 移除 `sidebar.footer.action` 的 `fang-overlay-toggle` 注册；面板头 `M-07` 开关保留。
- `src/plugins/forker.mjs`
  - Windows `taskkill` / `powershell` 改为 System32 绝对路径，避免 PATH 被裁剪时 stale PID 回收静默失败。
- `test/forker.test.mjs`
  - stale PID 用例在 `finally` 强制清理 fake CLI，杜绝全量套件因子进程未退出而挂起。
- `test/client-inbox-dom.test.mjs`
  - 改为断言 footer 无「浮窗」入口，并直接通过测试钩子验证总开关行为。
- 版本与文档
  - `package.json`、`package-lock.json`、`src/kernel/types.mjs` 升至 `3.12.1`。
  - 新增 EB-41、本审计与发布记录。

## 问题证据

- 母体 `/api/health`：`ok:true, role:mother, version:3.12.0`；说明宿主本身已启动。
- `audit.jsonl`：`auth-token-host-owner-refused` / `peer-connection-not-found` 每 2–3 秒重复。
- 真实 lsof：

```text
p970 / cDeepSeek Harness / u501
f62 / n127.0.0.1:62083->127.0.0.1:51416
f64 / n127.0.0.1:62151->127.0.0.1:51416
f66 / n127.0.0.1:62152->127.0.0.1:51416
f85 / n127.0.0.1:62449->127.0.0.1:51416
```

旧 `parseLsofOwners()` 只产出 pid 970 的 `62449` 一条，`62083/62151/62152` 被丢弃；新实现逐条保留。

## 验证

- 定向：`peer-owner` 7/7；`peer-owner + profile-compat + stock-core` 21/21；`client-inbox-dom` 20/20；`forker` 30/30（51.9s，PATH 无 taskkill）。
- 全量：1699 pass / 0 fail / 3 skip（527.4s）。
- e2e：126/126（40.5s）。
- 构建：`dsh-fang-3.12.1.tgz` 983297 bytes / 214 entries / sha256 `7088b35f…d6373`；preflight GREEN。

## 风险与边界

- 这是 macOS 专属路径；Windows/Linux 的 peer-owner 实现未改。
- 修复不改变 auth token 的鉴权强度；只修正 peer 映射的完整性。
- 未修改 Mac 现场 profile、未重启、未热加载；现场恢复需用户明确授权。
- 仍需在 Mac 上用 v3.12.1 真实包验证一次 `/fang/api/auth-token` 200 与角色探测完成。

## 回滚

- 回退 v3.12.0 tarball；旧版本会重新出现 macOS 多连接误判，但不影响 Windows/Linux。
