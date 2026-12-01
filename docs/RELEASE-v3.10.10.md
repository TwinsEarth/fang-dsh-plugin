# RELEASE v3.10.10（发布）

## 主题

「分身工作区」每张分身卡片显示该分身全部对话日志的真实体积（MB）；同时修正 `FANG_VERSION` 与包版本不一致，避免 UI 版本号滞后。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.10.10` |
| tarball | `dist/dsh-fang-3.10.10.tgz` |
| 大小 | 965053 bytes |
| 条目数 | 211 |
| sha256 | `55c56c41f63ad14257381714d622cbeb333162133a01eade783f224981c74cb0` |
| manifest | `dist/manifest.json` |

## 修复

- `src/lib/fork-sessions.mjs`：新增 `sumForkSessionBytes(homeDir)`，递归遍历 `<home>/sessions/**/session.v4.jsonl.zstd` 并累加 `bytes`；目录或会话缺失返回 0。
- `src/plugins/orchestrator.mjs`：`taskView()` 的 `projectBytes` 从恒为 0 的 `t.projectBytes ?? 0` 改为 `sumForkSessionBytes(t.homeDir)`。
- `client.js`：卡片体积改用 `formatSessionMB()`，0 显示 `0.00 MB`，非零保留两位小数 MB；不再走 `formatBytes()` 的 `<=0 → —` 分支。体积行仍在 `bodyWrap` 展开区，折叠时不显示。
- `src/kernel/types.mjs`：`FANG_VERSION` 改为 `3.10.10`；`kernel.test.mjs`、`plugins-shape.test.mjs`、`role-extensions.test.mjs` 的版本断言同步。

## 门禁

- preflight --e2e：**GREEN**（Windows，Node 22.23.2，2026-11-30T16:43:56.454Z）
- 全量测试：**1666 pass / 0 fail / 3 skip**（515.5s）
- e2e：**125/125**（101.9s）
- package smoke、crash-safety（10/10）、allow-list（routes=129 / findings=0）、main-city package gate（grade=A / blockers=0）：全部 PASS
- 定向回归：42/42 pass（kernel、plugins-shape、role-extensions、fork-sessions、client-fork-core-dom）+ orchestrator 1/1 pass
- 构建产物：`dist/dsh-fang-3.10.10.tgz`，965053 bytes / 211 entries，sha256 `55c56c41f63ad14257381714d622cbeb333162133a01eade783f224981c74cb0`

## 使用

- 升级到 `@twinsearth/fang-dsh-plugin@3.10.10` 后，展开分身卡片即可看到「体积 x.xx MB」。
- 体积为压缩会话日志文件字节和；未产生会话的分身显示 `0.00 MB`。

## 边界

- 不改会话日志写入、压缩、保留策略；不移动、不删除任何会话文件。
- 体积为压缩日志字节和，不是解压后内存占用；按分身独立统计。
- 不触碰 DSH 宿主原生「队列 N」入口、其他插件或 DSH 客户端 profile。
