# AUDIT v3.10.7

> **3.10.8 复核注记（2026-11-30）**：本版 npm / GitHub Release 主包 tarball 实际为 **424 entries / 212 个 AppleDouble `._*`**，包含 `locale/._en.json`；macOS `bsdtar -t` 隐藏了这些条目，发布记录中的“212 entries / sidecar 0”不成立。`fileCount=424` 不是 ghost 元数据。3.10.7 已弃用，安装请使用 3.10.8；根因与修复见 `ERROR-BOOK.md` EB-32。


## 范围与目标

- 目标：把 macOS AppleDouble `._*` 残留清理做成 `fangctl` 的只读检查 / 隔离修复命令，避免其他机器再次触发 DSH 包元信息错误。
- 版本链：`v3.10.6`（2026-11-30 已发布）→ `v3.10.7`。
- 不在范围：发布 3.10.6 之前已发生的 profile 污染自动回滚、第三方包内部文件修复、DSH 宿主自身扫描策略修改。

## 变更审计

| 文件 | 变更 | 风险判断 |
|---|---|---|
| `tools/fangctl.mjs` | 新增 `appledouble` / `apple-double`、`--check`、`--fix`、`--json`；`doctor` 增加检查项 | 只新增命令与检查，不改既有命令语义 |
| `tools/release/clean-apple-double.mjs` | 新增 `findAppleDouble()`、`quarantineAppleDouble()`；共享 `isAppleDoubleName()`；扫描跳过构建/归档目录 | 不删除文件；跨盘符 `copy + unlink` 保留回滚路径 |
| `test/fangctl-appledouble.test.mjs` | 3 个新测试 | 覆盖只读、修复、doctor 三条主路径 |
| `docs/ERROR-BOOK.md` | EB-31 | 记录事故根因与防线 |
| `docs/INSTALL.md` | 新增 §6 macOS 元数据残留 | 使用说明 |
| `package.json` / lock / `src/kernel/types.mjs` | 3.10.6 → 3.10.7 | 版本一致 |
| `test/kernel.test.mjs` / `plugins-shape` / `role-extensions` | 版本断言更新 | 防止版本漂移 |

## 门禁证据

- 全量测试：1660 pass / 0 fail / 13 skip / 10 todo（1683 tests，206.8s）
- 针对性：`kernel` + `plugins-shape` + `role-extensions` + `fangctl-appledouble` 34/34 pass
- 最终构建（preflight GREEN）：`dist/dsh-fang-3.10.7.tgz`，994700 bytes，212 entries，SHA-256 `bdfb370161670b4816b4e1cf26242df5d512680ae16660bf5055c59d6418921d`；包烟测 / crash-safety / allow-list / main-city package 全 PASS
- tarball 检查：`package/tools/fangctl.mjs`、`package/tools/release/clean-apple-double.mjs` 存在；`locale/` 仅 `en.json`、`zh.json`；`._*` / `.DS_Store` 计数 0
- preflight --e2e：GREEN（2026-11-30T09:58:32Z）
- e2e：125/125（5.8s）；路由契约 129（findings=0）；crash-safety 10/10；main-city source A、0 blocker
- npm / GitHub / GitHub Packages：PENDING

## 风险与边界

- **只读默认**：默认路径不写任何文件；只有显式 `--fix` 才移动，且移动到隔离区而非删除。
- **扫描范围**：只扫 `@twinsearth/*`、`@local/*` 已安装包；不扫用户数据目录。若用户把包安装在非标准路径，需要显式传 `--profile`。
- **符号链接**：扫描不跟随 symlink，避免把仓库源码树误当包内容；`@local/dsh-fang` 若是指向仓库的链接，可能只扫描链接目录本身，需要在真实包目录执行检查。
- **隔离区可回滚**：保留包名与相对路径；跨盘符 `copy + unlink` 失败时命令返回 1，不会静默删除源文件。
- **不改变运行时**：浏览器、分身、队列、插件加载逻辑均未改动；本版是工具与文档版本。

## 结论

代码、测试、包内容与文档已完成；待全量 preflight + e2e 转 GREEN 后进入提交、Tag、npm、GitHub Release 与 GitHub Packages 发布。
