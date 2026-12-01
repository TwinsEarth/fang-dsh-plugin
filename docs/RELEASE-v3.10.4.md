# Fang v3.10.4 — Host CDP 空值防崩溃与分身会话体积 MB 显示版

版本：`@twinsearth/fang-dsh-plugin@3.10.4`
日期：2026-11-30

## 主题

修复一份真实 Host 崩溃日志暴露的 CDP nullable 契约漏洞：当浏览器 CDP `/json` 暂时不可用或返回异常时，目标列表为 `null`，原采样入口直接读取 `.length`，把一次可降级的采样失败放大成 DSH Host exit 1。本版同时补齐「分身会话」的体积数据链路，让压缩会话日志的真实文件大小以 MB 显示。

## 改动

- **Host 防崩溃**：`sampleManagedBrowser()`、`flushManagedBrowser()`、`setManagedBrowserLifecycle()` 在读取目标数量前统一处理 `targets === null`，返回 `browser-cdp-unavailable`；空数组仍保留 `no-page` / `browser-cdp-no-page`。
- **会话字节字段**：`scanSessionDirs()` 已通过 `stat.size` 返回 `bytes`，`listForkSessions()` 现在把该字段保留到 API 响应，不再在映射时丢弃。
- **MB 展示**：`renderForkSessions()` 新增 `.fork-session-size`，固定使用 `bytes / 1048576`，保留两位小数；示例 `1572864 bytes → 1.50 MB`。
- **回归与错误本**：新增 CDP HTTP 非成功、非数组、网络异常与空数组测试；真实临时会话文件断言 API 字节数；DOM 断言 MB 节点。EB-25 / EB-26 分别记录两项独立缺陷。

## 兼容性与边界

- 体积口径是 `session.v4.jsonl.zstd` 压缩日志文件本身的磁盘大小，不是解压后的正文大小，也不是分身 home、项目目录或全部会话的总占用。
- CDP 不可用只形成可观测的降级结果，由后续看门狗周期重试；不伪造采样成功，不改变浏览器关闭、内存与页面数量策略。
- API 仅新增 `bytes`，既有会话标题、预览、更新时间、工作区、归档与置顶字段不变。
- 桌面 profile 升级后需要重启 DSH，才能同时加载新的 server 与 client half。

## 验证

- preflight --e2e：**GREEN**（2026-11-29T22:45:41Z）
- 全量测试：1656 pass / 0 fail / 3 skip（588.7s）
- e2e：125/125（44.0s）
- 路由契约：129（allowlist）；crash-safety 10/10；main-city source/package/publish 均 A、0 blocker
- 针对性：browser-guard 13/13；真实会话文件字节断言通过；MB DOM `1572864 → 1.50 MB` 通过
- 构建：`dist/dsh-fang-3.10.4.tgz`，962372 bytes，212 entries，SHA-256 `2db57eb1d0d57f3a254b8c0e82144398ae426add2b186bcec69fe6c88dfc2f45`

细节见 `AUDIT-v3.10.4.md`。产物 `dist/dsh-fang-3.10.4.tgz`，SHA-256 见同目录 `.sha256` 与交付目录 `SHA256SUMS-3.10.4.txt`。

## 资产（发布后回填）

- npm：`@twinsearth/fang-dsh-plugin@3.10.4`
- GitHub Release：`v3.10.4`
- 交付目录：`Fang-v3.10.4/`
- tarball：`dsh-fang-3.10.4.tgz`；SHA-256 见交付目录 `SHA256SUMS-3.10.4.txt`
