# RELEASE v3.12.3

## 主题

瓮城品牌标识与母体/分身头部布局收敛：替换为红拱 / 黑拱 / 灰基座 logo，头部不再显示版本号，`重启母体` / `释放全部内存` 移到绿色 `派生新分身` 右侧，加速核改名为「内核引擎加速ing」并移入分身区 `进行中` 之后，隐藏右下角信封入口。

## 产物

| 项 | 值 |
| --- | --- |
| 包名 | `@twinsearth/fang-dsh-plugin` |
| 版本 | `3.12.3` |
| tarball | `dist/dsh-fang-3.12.3.tgz` |
| 大小 | 983,807 bytes |
| 条目数 | 214 |
| sha256 | `62a0c5507c6968a0d1e2c77e5c27639a1d4c55d71e5743af96e5d06da62fcdc0` |
| preflight | `dist/preflight.json`（GREEN，2026-12-03T12:33:48.302Z） |

## 变更

- **品牌 logo**：`icon.svg` 与 `client.js` 的 `ICON.gate` 统一为 64×60 红拱 / 黑拱 / 灰基座标识；红色 `#C81A1C`、黑色 `#1D1D1F`、灰色 `#8E8E8E`。品牌标题不换行、不收缩。
- **头部去版本号**：`renderHeader()` 删除 `.fh-version` 与旧版本节点；运行时版本仍由状态接口提供。
- **危险操作归组**：`重启母体`、`释放全部内存` 移入 `.fh-danger-group`，作为 `.fh-actions` 末尾、绿色 `派生新分身` 之后的连续按钮组；Safe Mode 下 `解除 Safe Mode` 仍在顶部 chip，危险组不显示 `释放全部内存`。
- **加速核入口**：旧头部 `分身Core核心加速引擎：官方 / 一键加速` 改为固定文案 `内核引擎加速ing`，移到分身区 `.panel-tools` 的 `进行中 N` 之后；档位由 `data-fork-core-mode` 与视觉样式表达，点击逻辑复用原切换/安装确认逻辑。
- **隐藏信封**：`sidebar.footer.action` 的收件箱 seat 保留 DOM 与 `data-fang-entry="decision-inbox"`，但 `hidden` + `display:none`；Header 的 `消息 (n)` / `收件箱` 仍是可见入口。
- **响应式**：1241–1500px 下统计胶囊独占一行，品牌与操作按钮留在首行，红色按钮仍在绿色按钮右侧；≤1240px 维持原换行策略。

## 定向验证

- `test/client-fork-core-dom.test.mjs`：12/12 pass。
- `client-fork-core-dom + client-inbox-dom + client-layout-dom + client-panic-confirm + fork-core-settings`：47/47 pass。
- 视觉：1440 / 1995 宽度截图核对；1440 下红按钮紧接绿色按钮右侧，1995 下头部单行、无版本号，分身区显示「进行中 3 / 内核引擎加速ing」，侧栏底部无信封。

## 门禁

- 全量测试：pass=1703 / fail=0 / skip=3（807.5s）
- e2e：126/126（94.9s）
- allow-list：routes=130 / findings=0；crash-safety：10/10；main-city source：A
- 构建：`dist/dsh-fang-3.12.3.tgz`，983,807 bytes / 214 entries / sha256 `62a0c5507c6968a0d1e2c77e5c27639a1d4c55d71e5743af96e5d06da62fcdc0`
- preflight：GREEN（`dist/preflight.json`，2026-12-03T12:33:48.302Z）

## 资产

- npm：https://www.npmjs.com/package/@twinsearth/fang-dsh-plugin/v/3.12.3 （shasum `2f5d5bcca697ac144747f0c2bc372be695d36d17`）
- GitHub Release：https://github.com/TwinsEarth/fang-dsh-plugin/releases/tag/v3.12.3 （tarball + `.sha256`）
- 本地交付：`E:\DB\Fang\v3.12.3\dist`（`dsh-fang-3.12.3.tgz` 与 `dsh-fang-3.12.3.tgz.sha256`）

## 风险与边界

- 只改前端入口的位置、文案与视觉；`/fang/api/fork-core` 的切档、持久化、安装确认与 409 `accelerated-cli-missing` 语义不变。
- 收件箱 seat 仅视觉隐藏，DOM/脚本入口仍在；不作为权限或安全边界。
- 不修改 Safe Mode 判定、`重启母体` / `释放全部内存` 的启用条件与后端路由。
- 不修改 DSH 客户端 profile、不热加载、不重启宿主。

## 回滚锚点

- 上一稳定发布：v3.12.1（npm / GitHub tag / Release 均保留）。
- 本地回滚：使用 `dist/dsh-fang-3.12.1.tgz` 重新部署。
