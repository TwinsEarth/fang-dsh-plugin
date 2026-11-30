# 瓮城 · 浏览器打开策略（v3.10.5）

本文件说明 Fang 在「打开分身 / 打开元主 Web」时如何在**托管浏览器**与**系统默认浏览器**之间选择，以及每种结果的可见语义。历史上 v3.8.3 的策略是「只允许托管浏览器，不允许外部回退」；v3.10.5 起改为「托管优先，装机无 Chromium 时用系统默认浏览器打开」，因此以本文件为准。

## 1. 两条通道

| 通道 | 判定 | 能力 | 结果标记 |
|---|---|---|---|
| 托管（managed） | 配置 `managedBrowser:true`（默认）且 `findBrowserPath()` 找到可用 Chromium 内核（Edge/Chrome/Chromium/Brave） | 独立 user-data-dir、CDP 采样、页面数量上限、内存看门狗、panic 关闭、PID 回收 | `managed:true, external:false` |
| 系统默认浏览器（external） | 托管候选全空，且 `browserSystemFallback !== false` | 只能「打开」，无法 CDP 采样、无法被看门狗/panic 关闭、不占托管配额 | `managed:false, external:true, mode:'system'` |

**Safari 永远只能走 external**：Safari 不提供 CDP，不能做受控窗口；这不是本版可以绕过的限制，而是产品边界。

## 2. 平台候选

- `win32`：`msedge.exe`（Program Files / x86 / LocalAppData）、`chrome.exe`（Program Files / x86 / LocalAppData）。
- `darwin`：`/Applications/Google Chrome.app`、`Microsoft Edge.app`、`Chromium.app`、`Brave Browser.app`，以及 `/Users/Shared/...` 下的同名安装。
- `linux`：`/usr/bin/google-chrome`、`google-chrome-stable`、`chromium`、`chromium-browser`、`microsoft-edge`、`brave-browser`。
- 显式 `browserPath` 始终权威：指向的可执行文件不存在时直接判 `browser-unavailable`，**不会**被候选列表或系统通道悄悄替换。

## 3. 配置

```jsonc
{
  "managedBrowser": true,        // 关闭 = 直接返回 managed-browser-disabled（不再尝试任何通道）
  "browserPath": "",             // 显式指定 Chromium；为空时按平台候选自动找
  "browserSystemFallback": true  // v3.10.5 新增：找不到托管浏览器时是否用系统默认浏览器打开
}
```

- `browserSystemFallback:false` 恢复 v3.8.3–v3.10.4 的严格语义：缺托管浏览器即 503 拒绝。
- 系统通道**不**写入端口表、不登记 PID、不参与 `BROWSER_NO_PAGEFILE_MAX_PAGES` 或内存守卫统计，避免出现“幽灵浏览器”。

## 4. 接口与错误码

`POST /fang/api/tasks/open`、`GET /fang/api/essence/runtime/open` 成功时返回：

```json
{ "ok": true, "url": "http://127.0.0.1:PORT/...", "managed": false, "external": true, "mode": "system", "browserLabel": "macOS 系统默认浏览器" }
```

| error | 含义 | 客户端提示 |
|---|---|---|
| `managed-browser-disabled` | 配置关闭了托管浏览器 | 托管浏览器已关闭 |
| `browser-unavailable` | 托管候选与系统通道都不可用（或回退被关） | 未找到可用的 Chromium，且系统浏览器回退不可用 |
| `browser-open-failed` | 托管进程启动失败 | 托管浏览器启动失败 |
| `system-browser-open-failed` | 系统通道 spawn 失败（无默认浏览器等） | 系统默认浏览器打开失败 |

审计事件：`fork-system-browser-opened`、`essence-runtime-browser-external`；托管路径仍记原有事件。

## 5. macOS 验证清单

1. 不安装 Chrome/Edge，点击分身「打开」→ 应弹「已在系统默认浏览器中打开分身」，Safari 打开该 URL；`/fang/api/tasks` 里该分身状态正常，但 `managed` 统计不增加。
2. 点击「打开元主 Web」→ 应弹「已在系统默认浏览器中打开元主 Web」，并注明不在内存看门狗内。
3. 安装 Chrome 后重开 → 应回到托管通道（`managed:true`），CDP/页面数/内存指标恢复。
4. 把 `browserSystemFallback` 设为 `false` 再试第 1 步 → 应恢复旧的 503 拒绝与「未找到可用的 Chromium」提示。

## 6. 相关代码

- `src/lib/browser-guard.mjs`：`managedBrowserCandidates()`、`findBrowserPath()`、`buildSystemBrowserCommand()`、`openInSystemBrowser()`。
- `src/plugins/orchestrator.mjs`：`launchTaskBrowser()`、`openRuntimeManagedBrowser()`、`openEssenceRuntime()`、`/api/tasks/open`。
- `client.js`：`FAILURE_HINTS`、`openTask()`、`openEssenceRuntimeView()`。
- 回归：`test/browser-system-fallback.test.mjs`、`test/browser-open-refusal.test.mjs`。
