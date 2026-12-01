# RELEASE v3.10.9（候选，未发布）

## 主题

移除 `@twinsearth/dsh-fang-queue-journal` 子插件，隐藏输入框下方红框整组 `恢复全部 / 队列 N / 历史 N / 清除` 恢复条。DSH 宿主原生「队列 N」入口不受影响。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.10.9` |
| tarball | `dist/dsh-fang-3.10.9.tgz` |
| 大小 | 981081 bytes |
| 条目数 | 211 |
| sha256 | `9806d83f22954bf45dbd34e13e4f209909c11444ce118d34f7a8745fcdc13f43` |
| manifest | `dist/manifest.json` |

## 门禁

- preflight：**GREEN**（macOS，Node 22.23.2，2026-11-30T13:33:36Z）
- 全量测试：1653 pass / 0 fail / 13 skip（206.3s）
- e2e：125/125（5.8s）
- package smoke：PASS；crash-safety：PASS；allow-list：routes=129 findings=0；main-city source：grade=A blockers=0
- 隔离 `npm install`：added 3 packages；安装树内 `@twinsearth/dsh-fang-queue-journal` 不存在；主包版本 3.10.9
- tarball 内 `queue-journal` / `recover-queue` 条目：0
- 包内 `optionalDependencies`：只剩 `@twinsearth/dsh-fang-web-entry: 0.1.1`
- 包内 `cordis.patch.yml`：18 行，无 `fang-queue-journal`

## 兼容面

- 服务端 `/fang/api/composer/journal`、`/history`、`/composer/queue` 仍注册；缺少 `fangQueueJournal` provider 时统一 503 `queue-journal-disabled`，属于 fail-closed 兼容，不会重新引入 UI。
- 不删除用户目录里的 `composer-journal.json` / `composer-journal-history.jsonl`。

## 状态

- 四方发布：git tag `v3.10.9`、GitHub Release、GitHub Packages、npm。
- 发布结果以 tag、GitHub Release、npm registry 与 GitHub Packages 远端为准。
- 本机 profile 未修改；当前运行中的 DSH 仍可能显示红框，安装 3.10.9 并移除 profile 内的 queue-journal 依赖/配置、重载或重启后才会消失。

## 构建备注

- 首次构建在 package smoke 失败：`cordis rows = 19` 的硬编码期望未随子插件行移除而更新（实际 18）。已将 `tools/release/package-smoke.mjs` 期望改为 18，重建通过。
