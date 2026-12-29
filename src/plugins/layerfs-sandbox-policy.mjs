// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
//
// fang 子插件 dsh-layerfs 的 sandbox-policy 托管行（默认随 fang 启用，layerfs 本体默认关闭）。
// 设计目标：
//   * 始终替换 dsh-base 的 stock `sandbox-policy` 行，避免 layerfs 本体开关切换时
//     整个 sandboxPolicy 服务出现/消失；
//   * dsh-layerfs 已安装（optionalDependencies）时注册其 LayerfsSandboxPolicy
//     子类（layerfs 关闭时 ctx.get('layerfs') 为空 → resolve 结果与 stock 完全一致）；
//   * @twinsearth/dsh-layerfs 缺失或加载失败时退化为 stock SandboxPolicyService，不能把沙箱打崩。

export const name = 'fang-layerfs-sandbox-policy'

/** 组装与 dsh-base stock 行一致的 config（fang patch 里不写 !!js 表达式，避免静态解析器不识别）。 */
function normalizeConfig(config = {}) {
  const envMode = process.env.DSH_PERMISSION_MODE
  const mode = typeof config?.mode === 'string' && config.mode
    ? config.mode
    : (typeof envMode === 'string' && envMode ? envMode : 'workspace-write')
  const workspaceRoot = typeof config?.workspaceRoot === 'string' && config.workspaceRoot
    ? config.workspaceRoot
    : process.cwd()
  const additionalWritableRoots = Array.isArray(config?.additionalWritableRoots) ? config.additionalWritableRoots : []
  return { ...config, mode, workspaceRoot, additionalWritableRoots }
}

export async function apply(ctx, config = {}) {
  let Policy = null
  let source = 'stock'
  try {
    const mod = await import('@twinsearth/dsh-layerfs/sandbox-policy')
    if (typeof mod?.default === 'function') { Policy = mod.default; source = 'dsh-layerfs' }
  } catch { /* dsh-layerfs 不可用 → 退化 stock */ }
  if (!Policy) {
    const mod = await import('@deepseek-ai/dsh-sandbox-policy')
    Policy = mod?.default ?? mod?.SandboxPolicyService
  }
  if (typeof Policy !== 'function') throw new Error('sandbox-policy unavailable: neither dsh-layerfs nor @deepseek-ai/dsh-sandbox-policy loaded')
  try { ctx.logger?.('fang')?.debug?.('layerfs sandbox policy: %s', source) } catch { /* logger optional */ }
  ctx.plugin(Policy, normalizeConfig(config))
}
