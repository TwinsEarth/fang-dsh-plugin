# AUDIT v3.10.9（候选）

## 范围

移除 `@twinsearth/dsh-fang-queue-journal` 子插件，隐藏 Fang 输入框下方的队列日志恢复条；不触碰 DSH 宿主原生的「队列 N」入口。

## 变更

| 项 | 变更 |
| --- | --- |
| `package.json` / `package-lock.json` | 删除 `@twinsearth/dsh-fang-queue-journal` optionalDependency；删除 `tools/recover-queue.mjs` 的 `files` 条目 |
| `cordis.patch.yml` | 删除 `fang-queue-journal` bundle 行；不再加载其 host half / client half |
| `queue-journal/` | 子包源码移出仓库（隔离在任务目录 `_removed-3.10.9/`） |
| `tools/recover-queue.mjs` | 移出仓库；服务端 journal/queue 路由保留为 fail-closed 兼容面 |
| `src/lib/accelerated-fork.mjs` | 加速分身 child junction 只保留 `dsh-fang-web-entry` |
| `.github/workflows/release.yml` | 不再发布 queue-journal 子包 |
| 测试 | 删除 queue-journal 专用测试；新增通用 boot-guard 可选行覆盖；e2e journal 断言改为 503 |
| 版本 | `package.json`、`package-lock.json`、`src/kernel/types.mjs` 统一为 `3.10.9` |

## 行为

- DSH 客户端不会再注册 composer journal UI，因此红框中的 `恢复全部 / 队列 N / 历史 N / 清除` 整组消失。
- 服务端 `/fang/api/composer/journal`、`/history`、`/composer/queue` 仍然注册；缺少 `fangQueueJournal` 服务时返回 503 `queue-journal-disabled`。这是为了旧客户端/旧脚本 fail-closed，不重新引入 UI。
- 用户数据目录中的 `composer-journal.json` / `composer-journal-history.jsonl` 不删除。

## 门禁

- 全量测试（macOS，Node 22.23.2）：1653 pass / 0 fail / 13 skip（preflight 记录 206.3s）。
- e2e：125/125（5.8s）；`POST/GET /fang/api/composer/journal` 均返回 503 `queue-journal-disabled`。
- preflight：**GREEN**，2026-11-30T13:33:36.493Z；allow-list routes=129 findings=0；main-city source grade=A blockers=0。
- 构建产物：`dist/dsh-fang-3.10.9.tgz`，981081 bytes / 211 entries，sha256 `9806d83f22954bf45dbd34e13e4f209909c11444ce118d34f7a8745fcdc13f43`；package smoke、crash-safety、allow-list、main-city 均 PASS。
- 隔离 `npm install`：added 3 packages；`@twinsearth/dsh-fang-queue-journal` 不存在；主包 3.10.9。
