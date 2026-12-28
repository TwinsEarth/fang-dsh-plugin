# RELEASE v3.13.7

## 主题

修掉 v3.13.6 在 TOFUTURE 现场的两个回归：

1. 母体补丁 `cordis.patch.yml` 中带冒号的合法 YAML 键（`include:mnemon-source-mneko:` 等）解析失败，导致「生成元主失败」与「元主合并冲突：all」（同一根因）。
2. Windows 宿主继承的 `__COMPAT_LAYER=DetectorsAppHealth` 让托管 `msedge.exe` 自重启并退出 0，`fang-job-host.exe` 随即关闭 Job Object 杀掉真正浏览器，报 `browser-cdp-timeout` /「分身未能打开」。

## 现场证据（TOFUTURE）

| 证据 | 内容 |
| --- | --- |
| 母体 profile | `%USERPROFILE%\.dsh\profiles\desktop\cordis.patch.yml`，L91–L96 含 `include:mnemon-source-mneko:` 等键 |
| 元主冲突 | `D:\ToFuture\FangData\essence\essence-official-dev\conflicts.json` 记 `patch 解析错误：line 92: unexpected indentation / content`；meta `status=conflicted` |
| 分身审计 | `D:\ToFuture\FangData\mirror\desktop\audit.jsonl`：`fork-browser-exit` 为 `exitCode=0, exitKind=normal`，随后 `fork-browser-launch-failed` 为 `browser-cdp-timeout`，`fork-browser-open-refused` |
| 浏览器进程 | `run/job-object.json` 记录 helper/child pid；任务 `browser-profile` 与 `browser-logs` 无本次写入 |
| 宿主环境 | DSH 主进程 pid 4500 PEB 环境含 `__COMPAT_LAYER=DetectorsAppHealth` |
| 复现 | 带该变量经 job host 启动 Edge：初始进程退出 0、无 CDP、无日志、profile 0 项 |

## 变更

1. `src/lib/rule-registry.mjs`：`parseYamlSubset` 的 `inlineKey`、sequence 续行正则、`KEY_LINE`、`parseMapping` 4 处键字符集从 `[A-Za-z0-9_$.-]+` 改为 `[A-Za-z0-9_$.:-]+`；分隔冒号后仍要求空白或行尾，`include:mnemon-source-mneko:` 作为完整 key，`config: {}` 正常折叠。
2. `src/lib/browser-guard.mjs`：新增 `buildManagedBrowserEnv(env)`，复制 env 并大小写不敏感去除 `__compat_layer`，不改源对象；`launchManagedBrowser` 两处 `spawn`（helper 与直启 exe）均传清洗后的 env。
3. 回归测试：`test/yaml-folded-scalar.test.mjs` 2 条、`test/browser-guard.test.mjs` 1 条。
4. 文档：`docs/CHANGELOG.md`、`docs/ERROR-BOOK.md`（EB-44/EB-45）、`docs/RELEASE-v3.13.7.md`、`docs/AUDIT-v3.13.7.md`；版本钉同步 3.13.7。

## 验证

- 定向测试（vm）：`node --test test/yaml-folded-scalar.test.mjs test/browser-guard.test.mjs test/essence.test.mjs test/rule-config.test.mjs` → **87/87 pass**。
- 真机只读复验（TOFUTURE，临时副本，不改真实 profile）：
  - `parsePatchEntries(母体 cordis.patch.yml)` → `errors=0 entries=20`。
  - 带 `__COMPAT_LAYER=DetectorsAppHealth` 调 `launchManagedBrowser` → `ok=true pid=18084`，CDP `/json/version` HTTP 200，`browser-profile` 57 项。
- 全量测试（vm，Node v22.24.0）：`npm test` → `tests 1750 / pass 1726 / fail 1 / skipped 13 / todo 10`（471.6s）。唯一 fail 为既有 `launcher-probe` 的 `pickHostExe` Windows 路径用例在 Linux 上因 `path.join` 语义失败（测试平台假设，非本轮回归；CI 在 windows-latest）。
- 真实 DSH 0.3.0-rc.5 宿主 e2e（vm，Node v24.22.3 + 临时安装的 `@deepseek-ai/dsh@0.3.0-rc.5`）：`node tools/e2e.mjs --timeout=180000` → **126/126 checks passed in 27.9s**，覆盖 `/fang/api/status`（version=3.13.7）、真分身派生、adapter 握手、四色决策、flush 与归档。
- main-city `source` 门禁（vm）：`GREEN main-city gate source blockers=0 warnings=0 grade=A`。
- 构建（vm）：`node tools/release/build.mjs --skip-preflight` → package smoke / crash-safety / allow-list / main-city package 四项 PASS，产出 `dist/dsh-fang-3.13.7.tgz`（993,490 B，215 entries，sha256 `1978a81c1f424fb6dc28315524da7d223fd4809758b05940c585ecea5ff42ac6`）。

## 三方发布记录（2026-12-27/28 UTC）

- **GitHub Release / tag**：✅ `v3.13.7` annotated tag（commit `edf2aa2e67e25688a61abbc33d096469a65ba665`，分支 `reconcile/v3.12.3-main`）；Release `https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.13.7`，资产 `dsh-fang-3.13.7.tgz`（993,490 B）+ `dsh-fang-3.13.7.tgz.sha256`；下载 Release 资产复核 sha256 = `1978a81c1f424fb6dc28315524da7d223fd4809758b05940c585ecea5ff42ac6`，与本地构建字节一致。`release.yml` 的 Windows self-hosted runner 历史离线失败同 v3.13.x，不影响手工 Release。
- **GitHub Packages**：✅ Release published 事件自动触发 `publish-github-packages.yml`（run `52188277140`，ubuntu-latest / Node 24）success，日志 `+ @twinsearth/fang-dsh-plugin@3.13.7`（`Publishing to https://npm.pkg.github.com/ with tag latest and public access`，shasum `f3adad59134433e96cf58e5bc6fe1ba76563cc4a`）。
- **npm（registry.npmjs.org）**：✅ 已发布 — 用户提供的新 npm token（`whoami` 200 `twinsearth`）经 `RELEASE_TAG=v3.13.7 NPM_LATEST=3.13.6 node tools/release/publish-npm.mjs` 提交返回 HTTP 202，轮询 11 次后确认 `https://registry.npmjs.org/@twinsearth%2Ffang-dsh-plugin/3.13.7` 就绪；`dist-tags.latest=3.13.7`，`fileCount=215`，npm shasum `fb26b7df162fa1f1dfbc6b7eb8d48739a816b842`，integrity `sha512-2jvN5h+YC8FeMIGFJpxeupOQQMNAYe9usgu7Kcasrq15Udus4n555TtW9UYhgYjj10mons4FreOBnP53jeY5sg==`；下载 npm tarball 复核 993,490 B / 215 entries / sha256 `1978a81c1f424fb6dc28315524da7d223fd4809758b05940c585ecea5ff42ac6`，与本地构建及 GitHub Release 资产字节一致。发布页：`https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.13.7`。
  - 过程备注：此前 token 因 whoami 401 / 2FA OTP 要求阻塞；最终新 token 可直接发布，无需 OTP。发布后已清理临时凭据文件。

## 边界

- 不改 TOFUTURE 的 `%USERPROFILE%\.dsh\profiles\desktop` 与 `D:\ToFuture\FangData`；已落盘的 `conflicted` 状态需要升级后在界面重试（或重算）恢复。
- 不修改 DSH 宿主或原生 `fang-job-host.exe`；不改变瓮城鉴权。
- 仓库 GitHub secret `NPM_TOKEN` 已用本轮验证可用的 token 更新（`updated_at` `2026-12-28T08:12:59Z`）；凭据不落盘、不在文档或日志中回显。
