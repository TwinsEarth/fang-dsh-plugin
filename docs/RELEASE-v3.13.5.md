# RELEASE v3.13.5

## 主题

加速核安装器把 npm 所用 node 的目录前置进子进程 `PATH`，修掉依赖包 postinstall 裸调 `node` 时 `command not found`（exit 127）导致安装失败、`accel` 目录被清空的问题。

## 为什么发这个版本

macOS 桌面面板点「安装加速核」：

```
[19:14:39] warn · 正在安装加速核… 首次安装约 738 MB
[19:19:39] bad  · 加速核安装失败 · http-0
[19:19:39] bad  · 网络请求失败：/fang/api/fork-core  Failed to fetch
```

现场（`<fangHome>/accel` 已变 0 B，即失败路径清空）：

| 证据 | 内容 |
| --- | --- |
| `~/.npm/_logs/2026-12-07T11_14_39_242Z-debug-0.log` | `koffi … postinstall: sh -c node ./cnoke.cjs -P . -D src/koffi --prebuild --release` → `sh: node: command not found` → `code 127` |
| 进程 | npm 子进程由 Doubao sandbox runtime 的 node 执行，母体 PATH 无 node |
| 安装器代码 | `installAcceleratedCore` 的 `childEnv = { ...env, npm_config_* }`，只继承、不补 PATH |

结论：不是体积、不是网速、也不是 registry 隔离问题；是安装子进程环境里没有 `node`，依赖的构建脚本必然失败。

## 变更

1. `src/lib/accelerated-install.mjs`
   - 新增 `nodeDirForNpm(npm, { platform })`：node-cli 形态取 `dirname(command)`，bin 形态取 `dirname(npmPath)`；目录中必须真有 `node`/`node.exe`，否则返回空串。
   - 新增 `withNodeOnPath(env, nodeDir, { platform })`：把目录前置到 `PATH`，幂等、不改入参；Windows 上沿用已有的 `Path` 键。
   - `installAcceleratedCore()` 用两者构造子进程 env。
2. 版本钉：`package.json`、`package-lock.json`、`src/kernel/types.mjs`、`test/kernel.test.mjs`、`test/plugins-shape.test.mjs`、`test/role-extensions.test.mjs`、`test/install-docs.test.mjs`、`README.md`。

## 验证

- 定向：`test/accelerated-install.test.mjs` 18/18（含 3 条新增）；`accelerated-install-budget` + `kernel` + `plugins-shape` + `role-extensions` + `install-docs` 合计 59/59。
- preflight（构建内嵌记录，`dist/preflight.json` 2026-12-07T11:54:40Z）：**GREEN**
  - 全量 `node --test`：pass=1733 / fail=0 / skip=3（540.0s）
  - e2e（真 dsh 母体 + 分身）：126/126（68.6s）
  - 源码门禁：main-city grade=A，blockers=0
- 打包门禁：package smoke / crash-safety（package）/ allow-list（package）/ main-city（package）全 PASS。
- 产物：`dist/dsh-fang-3.13.5.tgz` 992,465 B、215 entries、sha256 `da6841bf7caa12524fab01f90d78c34f9da6a7740f2a0deee6f46b95ce928c8f`。

## 边界

- 不改 npm 解析顺序、registry 隔离（仍 `registry.npmjs.org` + `replace-registry-host=never`）和体积门禁。
- 失败清空 `accel` 的行为保留；变化在于失败原因会是真实原因。
- 600 s 安装超时与慢链路未处理：本机实测 8 分钟写出约 921 MB，738 MB 在慢速网络下仍可能超时，另案评估。
- 与 v3.13.4 的启动器自愈互不依赖，两条改动各自独立。
