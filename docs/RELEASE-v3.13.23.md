# RELEASE v3.13.23

## 主题

按用户当次指定版本 `3.13.23` 完成三方发布：修复 Windows 分身启动后 `fs.watch` EPERM 未被捕获杀死进程，以及由此引发的「前端不可用 / fork-health-endpoint-unavailable / Safe Mode」连锁故障（EB-49）。

## 变更

- `src/lib/rule-registry.mjs`：`watchRuleConfigFiles()` 为文件 watcher 与目录回退 watcher 统一挂 `error` 监听，出错时告警、关闭并移除该 watcher，保留已加载规则。
- `src/lib/watch-guard.mjs`：支持后补 logger，无 logger 时降级告警写到 stderr。
- `src/plugins/orchestrator.mjs`：`installWatchGuard()` 默认启用（仅 `DSH_FANG_WATCH_GUARD=0` 关闭），模块加载阶段提前安装，`apply()` 时补挂 `ctx.logger`。
- `test/rule-config.test.mjs`：新增 `watchRuleConfigFiles` watcher `error(EPERM)` 回归用例。
- 版本钉：`package.json` → `3.13.23`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`README.md`。
- 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-49）、`docs/AUDIT-v3.13.23.md`、`docs/RELEASE-v3.13.23.md`。

## 验证

- 定向回归：`rule-config` + `watch-guard` 39/39 pass；加入版本钉测试后 5 个测试文件 70/70 pass。
- 全量测试（vm，Node v22.24.0）：`tests 1767 / pass 1743 / fail 1 / skipped 13 / todo 10`（489.5s）；唯一 fail 为既有 `test/launcher-probe.test.mjs` 的 `pickHostExe` Windows 路径用例在 Linux 上的平台性失败。
- main-city 门禁（vm）：<待回填>
- 构建（vm）：<待回填>

## 三方发布记录（2026-12-31）

- **GitHub Release / tag**：<待回填>
- **GitHub Packages**：<待回填>
- **npm（registry.npmjs.org）**：<待回填>

## 边界

- 不改真实 DSH profile、`D:\ToFuture\FangData` 数据或其他仓库；不修改 DSH 宿主代码；凭据不落盘、不在文档或日志中回显。
