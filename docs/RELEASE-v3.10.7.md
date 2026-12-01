# Fang v3.10.7 — `fangctl appledouble` 检查 / 隔离修复版

版本：`@twinsearth/fang-dsh-plugin@3.10.7`
日期：2026-11-30

> **3.10.8 复核注记（2026-11-30）**：本版 npm / GitHub Release 主包 tarball 实际为 **424 entries / 212 个 AppleDouble `._*`**，包含 `locale/._en.json`；macOS `bsdtar -t` 隐藏了这些条目，发布记录中的“212 entries / sidecar 0”不成立。`fileCount=424` 不是 ghost 元数据。3.10.7 已弃用，安装请使用 3.10.8；根因与修复见 `ERROR-BOOK.md` EB-32。


## 主题

把 macOS 目录复制留下的 AppleDouble `._*` 残留做成 `fangctl` 的一等命令：默认只读检查，发现即退出 1；`--fix` 按相对路径移入可回滚隔离区，不直接删除。目标不是修某一个已污染的 profile，而是让任何机器在安装后都能先查、再隔离，避免再次触发 DSH 的 `locale/._en.json must use a language id as its filename` 包元信息错误。

## 改动

- **新命令**：`fangctl appledouble`（别名 `apple-double`）。
  - 默认只读：扫描 profile 内 `@twinsearth/*`、`@local/*` 已安装包的 `._*` 与 `.DS_Store`，打印相对路径，发现残留时退出码 1。
  - `--fix`：移入 `<dataDir>/archive/appledouble/<timestamp>/<package>/...`；跨盘符自动 `copy + unlink` 兜底，保留相对路径，可原路回滚。
  - `--json`：机读结果；`--check` 与默认行为一致，便于脚本显式表达意图。
- **doctor 接入**：`fangctl doctor` 新增 `appledouble` 检查项；有残留时 FAIL，并提示 `fangctl appledouble --fix`。
- **共享实现**：`tools/release/clean-apple-double.mjs` 新增 `findAppleDouble()` / `quarantineAppleDouble()`，与包内 `prepack` 共用 `isAppleDoubleName()` 判定；扫描跳过 `node_modules`、`.git`、`dist`、`archive`、`scratch`、`.cache`、`coverage`、`.fang-quarantine`，不跟随 symlink。
- **文档**：`docs/ERROR-BOOK.md` 新增 EB-31（现象、根因、证据、防线、教训）；`docs/INSTALL.md` 新增「macOS 元数据残留」检查 / 隔离修复章节。
- **回归**：新增 `test/fangctl-appledouble.test.mjs` 3 例（finder + quarantine、CLI 只读与 `--fix`、doctor 前后状态），另复用版本/插件形状/角色扩展测试锁住 3.10.7 版本号。

## 使用

```powershell
# 只读检查
node tools/fangctl.mjs appledouble --profile desktop

# 隔离修复
node tools/fangctl.mjs appledouble --profile desktop --fix

# 机读
node tools/fangctl.mjs appledouble --profile desktop --json
```

## 边界

- 只处理 profile 内**已安装包**的 `._*` / `.DS_Store`；不扫描用户数据、不改包内业务文件、不自动删除。
- `--fix` 是隔离而非清理；隔离目录需用户确认后自行删除。
- 不改变运行时浏览器、分身、队列、插件加载逻辑；不修复已被污染的第三方包内部业务文件。
- 包内 `prepack` / `build.mjs` 仍负责阻止 sidecar 进入 tarball；本命令只负责已落地 profile 的存量污染。

## 验证

- preflight --e2e：**GREEN**（2026-11-30T09:58:32Z，macOS）
- 全量测试：1660 pass / 0 fail / 13 skip / 10 todo（1683 tests，206.8s）
- e2e：125/125（5.8s）；路由契约 129（findings=0）；crash-safety 10/10；main-city source A、0 blocker
- 构建：`dist/dsh-fang-3.10.7.tgz`，994700 bytes，212 entries，SHA-256 `bdfb370161670b4816b4e1cf26242df5d512680ae16660bf5055c59d6418921d`
- tarball 内 `package/tools/fangctl.mjs`、`package/tools/release/clean-apple-double.mjs` 均存在；`locale/` 仅 `en.json`、`zh.json`，sidecar 0
- 目标机已安装 3.10.6 的 Windows profile 在发版前已手工隔离 212 个 `._*`；本命令用于后续机器与回归

## 资产

- npm：PENDING
- GitHub Release：`v3.10.7`（tag 指向本版源码提交；资产含 tarball、`.sha256`）
- GitHub Packages：PENDING
- 子包：`@twinsearth/dsh-fang-queue-journal@0.1.9`（3.10.6 已发布，本版不重复发布）
- 本地交付目录：`E:\DBH\Fang-v3.10.7`
