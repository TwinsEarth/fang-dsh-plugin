# AUDIT v3.13.7

- 日期：2026-12-28
- 基线：v3.13.6（commit `14a25fa`，`reconcile/v3.12.3-main`）
- 目标：修母体补丁 YAML 带冒号键解析失败（元主 capture/recompute 同源故障）与 Windows `__COMPAT_LAYER` 致托管浏览器 CDP 超时

## 现场

- 环境：TOFUTURE（Windows），DSH 主进程 pid 4500，安装瓮城 `@twinsearth/fang-dsh-plugin@3.13.6`，数据根 `D:\ToFuture\FangData`。
- 报错：
  - `生成元主失败：从母体生成元主失败：母体 profile 不可读或补丁解析失败（capture: mother patch parse failed: line 92: unexpected indentation / content）`。
  - `元主合并冲突：all · system · EssenceManager · orchestrator · essence=all; conflicts=2`。
  - `bad · 分身未能打开 · 托管浏览器启动后没有暴露 CDP 端点，已拒绝打开；请检查浏览器进程与端口。`
- 证据：母体 `cordis.patch.yml` L85–L98 含 `include:mnemon-source-mneko:` 键；`essence-official-dev/conflicts.json` 为 fatal `patch 解析错误：line 92: unexpected indentation / content`；`audit.jsonl`（任务 `task_mwucxhevih6j`）`fork-browser-exit exitCode=0 normal` → `fork-browser-launch-failed browser-cdp-timeout`；主进程 PEB 环境 `__COMPAT_LAYER=DetectorsAppHealth`。
- 排除项：手动直启 Edge（headless/--app）CDP 正常；复制旧 profile 直启或 Node 直调 `launchManagedBrowser`（无 compat env）正常；job 内存限制组合测试正常；`ELECTRON_RUN_AS_NODE=1` 不影响。旧 profile、Edge 159、端口 18000 均非根因。

## 根因

1. **YAML 子集解析器**：`parseYamlSubset` 键正则只接受 `[A-Za-z0-9_$.-]+`，无法识别合法 YAML 纯量键内的冒号（如 `include:mnemon-source-mneko:`），误拆后下一行 `config: {}` 缩进错位成 leftover token，产生解析错误。`essence.mjs` 的 `parsePatchEntries` 把该错误带回 `captureFromProfile`（抛 `capture: mother patch parse failed`）与 `recompute`（写 fatal `missing-plugin` conflict / `conflicted`），因此现场两处报错同源。
2. **浏览器 Job 生命周期**：`__COMPAT_LAYER=DetectorsAppHealth` 让 Edge 初始进程自重启：初始进程约 0.3s 内 exit 0，同命令行真实浏览器子进程继续运行；`fang-job-host.exe` 以初始进程退出为结束信号关闭 Job handle，`KILL_ON_JOB_CLOSE` 把同 Job 内真实浏览器整树杀掉，导致 CDP 永远不监听、profile 未初始化、无日志，`launchManagedBrowser` 超时返回 `browser-cdp-timeout`。

## 范围

- `src/lib/rule-registry.mjs`：4 处键字符类追加 `:`。
- `src/lib/browser-guard.mjs`：新增 `buildManagedBrowserEnv`；两处 `spawn` 传清洗 env。
- 测试：`test/yaml-folded-scalar.test.mjs`（2 条）、`test/browser-guard.test.mjs`（1 条）。
- 版本钉与文档：`package.json`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`、`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-44/EB-45）、`docs/RELEASE-v3.13.7.md`、本文件。
- 未改：原生 `native/win32/fang-job-host.c`、DSH 宿主、TOFUTURE profile / `D:\ToFuture\FangData`。

## 真机验证（TOFUTURE，临时副本，不改真实数据）

- 将已装插件的 `src` 复制到 `%TEMP%`，应用同样补丁后：
  - `parsePatchEntries` 读取真实母体 `%USERPROFILE%\.dsh\profiles\desktop\cordis.patch.yml` → `PATCH errors=0 entries=20`。
  - 在 `__COMPAT_LAYER=DetectorsAppHealth` 环境调用 `launchManagedBrowser`（真实 Edge，临时 home/profile，port 19670，真实 jobObject 参数）→ `BROWSER ok=true pid=18084`，`CDP=200`，`profileEntries=57`，无提前 `ONEXIT`。
- 临时目录与临时 msedge 进程在探针后清理。

## 验证与门禁（vm）

- 定向测试：`node --test test/yaml-folded-scalar.test.mjs test/browser-guard.test.mjs test/essence.test.mjs test/rule-config.test.mjs` → **87/87 pass**。
- 全量测试（vm，Node v22.24.0）：`npm test` → `tests 1750 / pass 1726 / fail 1 / skipped 13 / todo 10`（471.6s）；唯一 fail 为既有 `launcher-probe` 的 `pickHostExe` Windows 路径用例在 Linux 上因 `path.join` 语义失败（测试平台假设，非本轮回归；CI 在 windows-latest）。
- 真实 DSH 0.3.0-rc.5 宿主 e2e：`node tools/e2e.mjs --timeout=180000` → **126/126 pass（27.9s）**；`/fang/api/status` 返回 `version=3.13.7`。
- main-city source 门禁：`GREEN / blockers=0 / warnings=0 / grade=A`。
- 构建：待回填。
