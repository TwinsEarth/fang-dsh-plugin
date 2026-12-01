# AUDIT v3.10.10（发布）

## 范围

修复「分身工作区」卡片体积长期显示 `—` 的问题，改为显示该分身全部会话日志的真实 MB；并修正 `FANG_VERSION` 与包版本不一致。

## 变更

| 项 | 变更 |
| --- | --- |
| `src/lib/fork-sessions.mjs` | 新增并导出 `sumForkSessionBytes(homeDir)`，递归累加 `sessions/**/session.v4.jsonl.zstd` |
| `src/plugins/orchestrator.mjs` | `taskView.projectBytes` 改为真实会话字节和 |
| `client.js` | 卡片体积改用 `formatSessionMB()`；0 → `0.00 MB`，非零两位小数 MB |
| `src/kernel/types.mjs` | `FANG_VERSION` 改为 `3.10.10` |
| `test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs` | 版本断言改为 `3.10.10` |
| `test/fork-sessions.test.mjs` | 新增 `sumForkSessionBytes` 用例 |
| `test/client-fork-core-dom.test.mjs` | 新增 `体积 0.00 MB` / `体积 2.50 MB` 用例 |
| `test/orchestrator.test.mjs` | 新增 `task view reports the fork conversation bytes as projectBytes` |
| `package.json` / `package-lock.json` | 版本统一为 `3.10.10` |

## 行为

- `GET /fang/api/tasks` 返回的每个 task 的 `projectBytes` 现在是该分身全部压缩会话日志的字节和；没有会话时为 0。
- 客户端展开分身卡片时显示「体积 x.xx MB」；折叠时不显示该行（原有布局）。
- 版本徽标读取 `FANG_VERSION`，本版与包版本一致，显示 `v3.10.10`。

## 门禁

- preflight：**GREEN**，2026-11-30T16:43:56.454Z；Windows，Node 22.23.2。
- 全量测试：1666 pass / 0 fail / 3 skip（515.5s）；e2e 125/125（101.9s）。
- package smoke、crash-safety 10/10、allow-list routes=129 findings=0、main-city package grade=A blockers=0 全部 PASS。
- 构建产物：`dist/dsh-fang-3.10.10.tgz`，965053 bytes / 211 entries，sha256 `55c56c41f63ad14257381714d622cbeb333162133a01eade783f224981c74cb0`。
- 定向回归：42/42 pass + orchestrator 1/1 pass。

## 边界

- 只改统计与显示，不改会话日志写入、压缩、保留策略；不移动、不删除会话文件。
- 体积为压缩日志文件字节和，不是解压后内存占用；按分身独立统计。
- 不触碰 DSH 宿主原生「队列 N」入口、其他插件或 DSH 客户端 profile。
