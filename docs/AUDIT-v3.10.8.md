# AUDIT v3.10.8

## 范围与目标

- 目标：修复 macOS 构建 tarball 的 AppleDouble 污染，恢复 npm 包 212 entries / 0 sidecars。
- 版本链：`v3.10.6` / `v3.10.7`（均有 424 entries / 212 sidecars，弃用）→ `v3.10.8`。
- 不在范围：3.10.7 历史 tag 重写、运行时浏览器/分身/队列逻辑修改、第三方包内部文件修复。

## 变更审计

| 文件 | 变更 | 风险判断 |
|---|---|---|
| `tools/release/build.mjs` | tar 调用设置 `COPYFILE_DISABLE=1`；新增原始 tar 头解析；sidecar 门禁不再依赖 `tar -tzf` | 只影响构建产物成员统计与 sidecar 拦截，不放宽任何发布门禁 |
| `docs/ERROR-BOOK.md` | EB-31 增加复核修正；新增 EB-32（xattr → AppleDouble → bsdtar 隐藏） | 纠正错误根因，保留事故链 |
| `docs/INSTALL.md` | 标明 3.10.6 / 3.10.7 包内含 sidecar，3.10.8 已修复 | 安装指引 |
| `package.json` / lock / `src/kernel/types.mjs` / 三个版本测试 | 3.10.7 → 3.10.8 | 版本一致 |
| `fangctl appledouble` | 保留，不改变语义 | 旧 profile 清理工具 |

## 门禁证据

- preflight --e2e：**GREEN**（2026-11-30T10:31:17Z）；1660 pass / 0 fail / 13 skip；e2e 125/125；allow-list 129 / 0；crash-safety 10/10；main-city source A / 0 blocker。
- tarball 真实成员：**212 entries / 0 sidecars**；Python `tarfile` 复核通过，不能只用 macOS `tar -tzf`。
- 构建：`dist/dsh-fang-3.10.8.tgz`，**983300 bytes**，SHA-256 `2efb4fe41976e321712117e5ffbc409c799293e022b2fe202446946fe273d207`。
- npm 3.10.8：重新下载 983300 bytes / 212 entries / 0 sidecars，SHA-256 `2efb4fe4…d207` 与本地一致，shasum `744e412f…af91`，packument `fileCount=212`；`latest=3.10.8`。
- 3.10.6 / 3.10.7：npm deprecated 已生效，`fileCount=424` 仍为历史真实值。

## 风险与边界

- **构建环境差异**：`COPYFILE_DISABLE=1` 在 macOS 生效，Linux/Windows 无副作用；原始 tar 头解析跨平台。
- **历史版本**：3.10.6 / 3.10.7 的 npm 版本不可覆盖，只能 deprecate；3.10.8 是升级目标。
- **已安装 profile**：升级 3.10.8 不会自动删除旧的 `._*`；需运行 `fangctl appledouble --fix` 后再重启 DSH。
- **GitHub Packages**：由 workflow 在 Linux 重新打包，成员数应以运行日志与独立下载为准。

## 结论

构建侧根因已修复；3.10.8 通过 preflight 后发布，3.10.6 / 3.10.7 弃用。
