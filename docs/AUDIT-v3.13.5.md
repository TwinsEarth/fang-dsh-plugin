# AUDIT v3.13.5

- 日期：2026-12-07
- 基线：v3.13.4（commit `90c42f5`，`reconcile/v3.12.3-main`）
- 目标：加速核安装子进程补 node PATH

## 现场

- macOS，DSH 桌面宿主 pid 36209，fang 实际运行版本 1.1.1（见另一案：profile 被旧文件覆盖）。
- 19:14:39 触发安装（`~/.npm/_logs/2026-12-07T11_14_39_242Z-debug-0.log`）。
- 19:19:39 面板 http-0（5 分钟客户端超时），服务端 npm 仍在跑；随后 `koffi` postinstall 失败 → `code 127` → `accel` 被清空（0 B）。
- 安装执行的是 Doubao sandbox runtime 的 `node`（`…/sandbox_runtime/bases/986…/bin/node`），母体 PATH 只有系统目录。

## 范围

- `src/lib/accelerated-install.mjs`
  - `nodeDirForNpm()`：`kind === 'node-cli'` → `dirname(npm.command)`；否则 `dirname(npm.npmPath ?? npm.command)`；`isFile(<dir>/node[.exe])` 为真才返回。
  - `withNodeOnPath()`：`PATH`（Windows 若只有 `Path` 则沿用该键）前置 nodeDir，大小写不敏感的重复项在 Windows 上去重；返回新对象。
  - `installAcceleratedCore()`：`childEnv` 改为 `withNodeOnPath({...env, npm_config_registry, npm_config_replace_registry_host}, nodeDirForNpm(npm, {platform}), {platform})`。
- 版本钉：`package.json` / `package-lock.json`（2 处）/ `src/kernel/types.mjs` / `test/kernel.test.mjs` / `test/plugins-shape.test.mjs` / `test/role-extensions.test.mjs` / `test/install-docs.test.mjs` / `README.md`。

## 测试

- `test/accelerated-install.test.mjs` 新增 3 条：
  1. `nodeDirForNpm`：node-cli / bin 两种形态都指向 node 目录；`ok:false` 与目录内无 node 时返回空串。
  2. `withNodeOnPath`：只前置一次、保留其余目录、不改入参；空 nodeDir 原样返回副本。
  3. 装配点：以 JS 形态 npm 触发 `installAcceleratedCore`，捕获 spawn 的 env，断言 PATH 第一段就是 `dirname(process.execPath)`。
- 定向运行：18 pass / 0 fail。

## 门禁

- preflight（node 26.13.0，构建内嵌）：GREEN
  - 全量 `node --test --test-concurrency=1`：pass=1733 / fail=0 / skip=3（540.0s）
  - e2e：126/126（68.6s）
  - 源码门禁 grade=A、0 blocker；allow-list 130 路由 0 发现；crash-safety 10 项 0 失败
- 打包：`dist/dsh-fang-3.13.5.tgz` 992,465 B / 215 entries / sha256 `da6841…28c8f`；package smoke、crash-safety、allow-list、main-city 四项 package 门禁全 PASS。

## 风险与边界

- `nodeDirForNpm` 以「目录里真有 node」为唯一判据，避免把无关目录塞进 PATH；若宿主 node 与 npm 不同源（例如 npm 来自 Homebrew 而 node 来自 nvm），仍以 npm 实际调用的那个 node 为准。
- 未改超时（600 s）与失败清理；慢网络下 738 MB 仍可能超时，属于另一问题。
- 与「打开分身 401」无关：那条是 profile 里 fang 版本被旧文件覆盖导致，不在本版本范围。
