# RELEASE v3.12.1

## 主题

修复 macOS 上 `/fang/api/auth-token` 的宿主属主校验：`lsof -Fpcun` 在同一 PID 下会输出多条 `n` 记录，旧解析只保留最后一条，浏览器多连接时经常匹配不到 peer，403 后客户端角色探测停在“正在探测宿主角色…”。同时移除宿主侧栏左下角重复的「浮窗」按钮。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.12.1` |
| tarball | `dist/dsh-fang-3.12.1.tgz` |
| 大小 | 983297 bytes |
| 条目数 | 214 |
| sha256 | `7088b35f30ea798dc429a887a9533f5b02edc6c93c7febffcd01b6775f1d6373` |
| preflight | `dist/preflight.json`（GREEN，2026-12-02T07:40:35Z） |

## 修复

- `src/lib/peer-owner.mjs` 的 `parseLsofOwners()` 改为每条 `n` 记录输出一行 `{pid, uid, name}`。此前每个 PID 只保留最后一条，浏览器与宿主之间存在多条 established 连接时，早先的连接会被折叠掉。
- `findLsofPeer()` 语义不变：仍按 `remotePort -> localPort` 精确匹配 peer 方向；lsof 无匹配时继续保持 fail-closed，返回 `peer-connection-not-found`。
- 新增回归 `test/peer-owner.test.mjs`：同一 PID 下三条连接，分别用第一、中间、最后一条 peer 端口查找，均必须命中；旧实现会在前两条返回 `null`。
- 移除 `client.js` 中 `sidebar.footer.action` 的 `fang-overlay-toggle` 注册，侧栏左下角不再出现「浮窗」按钮；控制台面板头的 `M-07` 开关保留，隐藏/显示与偏好持久化不变。
- Windows stale PID 回收改用 `%SystemRoot%\System32\taskkill.exe` / `powershell.exe` 绝对路径，不依赖 PATH；forker 测试新增 `finally` 清理，避免失败用例留下 fake CLI 让全量套件挂起。

## 根因链

1. 面板加载 `client.js`，`detectRole()` 请求 `/fang/api/status`，该路由需要安装 token。
2. 客户端先请求 `/fang/api/auth-token`；这是唯一带 `peerOwner: true` 的 bootstrap 路由。
3. macOS `verifyDarwin()` 用 `lsof -nP -iTCP:<localPort> -sTCP:ESTABLISHED -Fpcun` 找 peer。
4. 同一浏览器进程通常同时持有多个到宿主的连接，lsof 在同一 PID 块里输出多条 `n`。
5. 旧 `parseLsofOwners()` 只保留最后一条 `n`，`findLsofPeer()` 用当前请求的 `remotePort` 匹配失败，返回 `peer-connection-not-found`。
6. auth-token 返回 403；`/fang/api/status` 401、`/fang/adapter/hello` 404，`detectRole()` 落为 `unknown`，界面停在“正在探测宿主角色…”。

## 定向验证

- `test/peer-owner.test.mjs`：7/7 pass，含新增多连接回归。
- `peer-owner + profile-compat + stock-core`：21/21 pass。
- 真实 Mac lsof 证据：同一 PID 输出 `62083 / 62151 / 62152 / 62449` 四条连接；旧解析只留 `62449`，新解析保留全部。
- `test/client-inbox-dom.test.mjs`：20/20 pass；断言侧栏 footer 不再注册「浮窗」，面板头开关仍可隐藏/恢复浮层。

## 门禁

- 全量测试：**1699 pass / 0 fail / 3 skip**（527.4s）
- e2e：**126/126**（40.5s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：grade=A / blockers=0
- 构建：`dist/dsh-fang-3.12.1.tgz`，983297 bytes / 214 entries / 0 sidecars
- preflight：**GREEN**（`dist/preflight.json`）

## 资产

- npm：https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.12.1（latest=3.12.1；shasum `d585b71a…f1f7`）
- GitHub Release：https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.12.1（Release ID `465969752`；tag `v3.12.1` -> `817e73d`）
- 本地交付：`E:\DBH\Fang-v3.12.1`

## 风险与边界

- 只修复 macOS lsof 多连接解析；Windows netstat、Linux `/proc` 路径不变。
- 不放宽宿主属主校验；lsof 无匹配时仍 fail-closed。
- 不修改 Mac 现场 profile、不重启、不热加载；现场恢复需用户明确授权。
- 不改变 v3.12.0 的 stock 核心逐出、crash-loop 复位、pnpm peer 策略。

## 回滚锚点

- 上一稳定发布：v3.12.0（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.12.0.tgz` 重新部署。
