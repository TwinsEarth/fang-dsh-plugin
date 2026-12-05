# AUDIT v3.12.3

- 日期：2026-12-03
- 基线：v3.12.1
- 目标：v3.12.3

## 范围

- `client.js`
  - `ICON.gate` 替换为红拱 / 黑拱 / 灰基座填充路径，viewBox `0 0 64 60`。
  - `renderHeader()` 删除版本号节点与旧内联加速核控件；`重启母体`、`释放全部内存` 收进 `.fh-danger-group`，位于绿色 `派生新分身` 之后。
  - 新增 `renderForkCoreControl(S, app)`，固定文案「内核引擎加速ing」，插入 `renderForkPanel()` 的 `.panel-tools` 中 `进行中 N` 之后。
  - `mountInboxSeat()` 对 `sidebar.footer.action` 的收件箱按钮设置 `hidden` 与 `display:none`。
  - 新增 `.fh-danger-group` 与 1241–1500px 头部响应式规则。
- `icon.svg`
  - 替换为 64×64 白底圆角、红拱 / 黑拱 / 灰基座 SVG，颜色与 `ICON.gate` 一致。
- `test/client-fork-core-dom.test.mjs`
  - 新增 4 个 v3.12.3 UI 回归；fork-core 档位断言从文案改为 `data-fork-core-mode`。
- `test/fork-core-settings.test.mjs`
  - 断言源码包含「内核引擎加速ing」，不再包含旧文案「分身Core核心加速引擎：」。
- 版本与文档
  - `package.json`、`package-lock.json`、`src/kernel/types.mjs` 升至 `3.12.3`。
  - 新增本审计、v3.12.3 发布记录；`docs/ACCELERATED-FORK.md` 更新入口位置与文案；`docs/CHANGELOG.md` 追加 v3.12.3。

## 设计依据

- 参考 logo：`D:\fang\家庭共济金\DeepDeek\瓮城\logo.jpg`，667×627；实测红色外拱边界约 x=71..593、y=15..578，黑色内拱约 x=197..466、y=201..578，灰色基座约 x=7..660、y≈575..617。
- 参考色：红 `#C81A1C`（200,26,28）、灰 `#8E8E8E`、黑 `#1D1D1F`。
- 参考 UI：1995×113 头部截图；原布局为上排品牌 / 统计 / 操作，下排 `收件箱 / 刷新 / Mother / 绿色 派生新分身 / v3.12.1`，旧加速核在头部操作区。

## 验证

- `node --check client.js`：通过。
- `test/client-fork-core-dom.test.mjs`：12/12 pass。
- `client-fork-core-dom + client-inbox-dom + client-layout-dom + client-panic-confirm + fork-core-settings`：47/47 pass（37.9s）。
- 视觉：真实 `client.js` 经 jsdom 渲染后，以 Edge headless 在 1440 / 1995 宽度截图；1440 下统计换第二行、红按钮仍紧接绿色按钮右侧；1995 下头部单行、无版本号；分身区均显示「进行中 3 / 内核引擎加速ing」；侧栏底部无信封。
- 全量测试：pass=1703 / fail=0 / skip=3（807.5s）；e2e 126/126（94.9s）；allow-list routes=130 / findings=0；crash-safety 10/10；main-city source A；构建 983807 bytes / 214 entries / sha256 `62a0c5507c6968a0d1e2c77e5c27639a1d4c55d71e5743af96e5d06da62fcdc0`；preflight GREEN。

## 风险与边界

- 收件箱 seat 只是视觉隐藏，DOM 仍存在且可被脚本点击；这是为保留现有 `client-inbox-dom` 行为与后续恢复能力，不是安全边界。
- 头部在 ≤1240px 会换行，在 1241–1500px 统计胶囊独占一行；这是布局取舍，不改变按钮可用性。
- `内核引擎加速ing` 文案固定，档位不再直接写在按钮文字里；用户需通过视觉样式/提示确认当前档位。原有切换确认、409 `accelerated-cli-missing` 与安装逻辑未改。
- 未修改 Safe Mode 判定、`重启母体` / `释放全部内存` 的可用条件与后端路由。

## 回滚

- 回退 `dist/dsh-fang-3.12.1.tgz`；UI 恢复旧 logo、头部版本号、旧加速核位置与可见信封入口，后端无数据迁移。
