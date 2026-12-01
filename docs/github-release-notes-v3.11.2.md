## v3.11.2 — 根治 macOS 加速核安装：npm 解析与 registry 隔离

### 修复

- **`spawn npm ENOENT`**：不再假设 DSH 宿主 PATH 里有 npm。新增跨平台 npm 解析：显式 `FANG_NPM_BIN` → Node 自带 npm → Doubao 沙箱 runtime → 常见安装路径 → PATH。命中 `npm-cli.js` 时用 Node 直接启动，不依赖 PATH 或 Windows `.cmd` shim。
- **安装 404 / tarball 改写**：加速核安装子进程固定使用 `registry.npmjs.org`，并关闭 `replace-registry-host`；不修改用户全局/项目 npm 配置。用户级 `@twinsearth` 指向 GitHub Packages、默认 npmmirror 时不再中途 404。
- **可诊断失败**：解析不到 npm 时返回 `npm-not-found` + `searched`，面板显示可操作提示；`state.json` 记录 `registry` / `npmSource`。
- **瓮城 Header**：隐藏左上角副标题「母体 × 分身 · 三区控制台」，保留节点，右侧在线统计空间更充足。

### 验证

- 全量测试：1682 pass / 0 fail / 3 skip（597.7s）
- e2e：126/126（93.9s）
- 定向 9 文件：74/74 pass
- macOS 真机：空 PATH 下解析到 Doubao 沙箱 Node 22.23.2 + npm 10.9.8；`npm view` 返回 npmjs tarball；安装参数与 env 隔离验证通过；未改 DSH profile。
- 构建：`dsh-fang-3.11.2.tgz`，972826 bytes / 212 entries，sha256 `2320185b53e5764beb792ae9a1d575d207ed8dc6f20f75ed31a5564fb69e631b`

### 边界

- 只影响加速核安装；不改变加速核 3.5.0 包内容、1 GiB 体积门禁或 fail-closed 语义。
- 不修改用户全局 npm 配置；不触碰 DSH 客户端 profile。

**完整安装/升级**：`npm install @twinsearth/fang-dsh-plugin@3.11.2`
