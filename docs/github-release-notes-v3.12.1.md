## v3.12.1 — 修复 macOS 角色探测卡死

### 问题

安装 v3.12.0 后，母体宿主已正常启动（`/api/health` 返回 `role:mother`、`version:3.12.0`），但 Fang 面板停在“正在探测宿主角色…”，`audit.jsonl` 反复记录 `auth-token-host-owner-refused` / `peer-connection-not-found`。

### 根因

macOS `verifyDarwin()` 用 `lsof -Fpcun` 查找 `/fang/api/auth-token` 的 peer。同一浏览器进程会同时持有多个到宿主的 TCP 连接，lsof 在同一 PID 下输出多条 `n`；旧 `parseLsofOwners()` 只保留最后一条，导致当前请求的 `remotePort` 经常匹配不到，auth-token 403，客户端角色探测落为 `unknown`。

### 修复

- `parseLsofOwners()` 改为每条 `n` 输出一行，保留同一 PID 的全部连接。
- `findLsofPeer()` 仍精确匹配 peer 方向；无匹配继续 fail-closed。
- 新增多连接回归：同一 PID 三条连接，首条/中间/末条端口都必须命中。
- Windows stale PID 回收改用 System32 绝对路径的 `taskkill` / `powershell`，PATH 被裁剪时不再静默留下孤儿进程。

### 界面

- 移除宿主侧栏左下角重复的「浮窗」按钮；控制台面板头的「隐藏浮窗 / 显示浮窗」开关保留，隐藏/显示与偏好持久化不变。

### 验证

- `peer-owner` 7/7；`peer-owner + profile-compat + stock-core` 21/21。
- `client-inbox-dom` 20/20（含侧栏入口移除断言）。
- `forker` 30/30（含 PATH 无 taskkill 的 stale PID 回收）。
- 全量门禁：1699 pass / 0 fail / 3 skip。
- e2e：126/126。
- tarball：983297 bytes / 214 entries / sha256 `7088b35f…d6373`。

### 边界

- 只影响 macOS lsof 路径；Windows netstat、Linux `/proc` 不变。
- 未修改 Mac 现场 profile、未重启、未热加载；现场恢复需用户明确授权。
