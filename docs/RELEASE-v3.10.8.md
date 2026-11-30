# Fang v3.10.8 — 构建侧 AppleDouble 修复版

版本：`@twinsearth/fang-dsh-plugin@3.10.8`
日期：2026-11-30

## 主题

修复 macOS 构建 tarball 的 AppleDouble 污染：`tar` 不再把 `com.apple.provenance` 等扩展属性写成 `._*`，发布门禁也不再被 macOS `bsdtar -t` 的隐藏行为骗过。3.10.6 / 3.10.7 的 npm 包与 GitHub Release 主包资产因此弃用，安装目标改为 3.10.8。

## 根因

- macOS 上 `fs.copyFileSync()` 把源文件的 `com.apple.provenance` 扩展属性复制到 `dist/npm/package`。
- `tar -czf` 归档时把 xattr 写成 AppleDouble `._*` 成员；3.10.6 / 3.10.7 各有 212 个，`locale/._en.json` 也在包内。
- `build.mjs` 用 `tar -tzf` 统计成员；Apple `bsdtar` 在列表时隐藏 AppleDouble，424 entries 被误读成 212，sidecar 门禁失效。
- npm packument 的 `fileCount=424` 是真实值，不是 ghost 元数据；安装后 DSH 报 `locale/._en.json must use a language id as its filename`。

## 修复

- `build.mjs` 创建 tarball 时设置 `COPYFILE_DISABLE=1`，阻止 xattr 变 AppleDouble。
- 发布门禁改为直接解析 gzip 后的 tar 头，跳过 PAX/GNU 扩展头，按 npm 安装器看到的真实成员统计；发现 `._*` / `.DS_Store` 直接失败。
- `fangctl appledouble` 保留，用于已安装 profile 的存量残留只读检查与隔离修复；默认只读，`--fix` 移入 `<dataDir>/archive/appledouble/<timestamp>/<package>/...`，不删除。

## 使用

```powershell
# 升级后只读检查（有残留退出码 1）
node tools/fangctl.mjs appledouble --profile desktop

# 隔离修复（可回滚）
node tools/fangctl.mjs appledouble --profile desktop --fix

# 机读
node tools/fangctl.mjs appledouble --profile desktop --json
```

## 验证

- preflight --e2e：**GREEN**（2026-11-30T10:31:17Z，macOS）
- 全量测试：**1660 pass / 0 fail** / 13 skip / 10 todo（1683 tests，约 206.7s）
- e2e：**125/125**（5.8s）；allow-list 129 routes / 0 findings；crash-safety 10/10；main-city source A / 0 blocker
- 构建：`dist/dsh-fang-3.10.8.tgz`，**983300 bytes / 212 entries / 0 sidecars**
- SHA-256：`2efb4fe41976e321712117e5ffbc409c799293e022b2fe202446946fe273d207`
- 包内 `locale/` 仅 `en.json`、`zh.json`；`package/locale/._en.json` 计数 0；`tools/fangctl.mjs`、`tools/release/clean-apple-double.mjs` 均在包内

## 资产

- npm：`@twinsearth/fang-dsh-plugin@3.10.8`（`latest`；983300 bytes / 212 entries / 0 sidecars；shasum `744e412f5940e3499fefea5044ac89e57362af91`；SHA-256 `2efb4fe41976e321712117e5ffbc409c799293e022b2fe202446946fe273d207`）
- GitHub Release：`v3.10.8`（annotated tag；资产含 clean tarball、`.sha256`、queue-journal 0.1.9）
- GitHub Packages：`@twinsearth/fang-dsh-plugin@3.10.8`（由 Release published workflow 发布，成员数见 Actions 日志）
- 子包：`@twinsearth/dsh-fang-queue-journal@0.1.9`（本版不重复发布）

## 边界

- 不改浏览器、分身、队列、插件加载等运行时逻辑。
- 不删除任何已安装 profile 的 `._*`；`--fix` 只隔离。
- 不重写 3.10.7 历史 tag；3.10.7 弃用。
