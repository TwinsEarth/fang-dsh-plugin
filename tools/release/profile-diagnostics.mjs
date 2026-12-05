// SPDX-License-Identifier: AGPL-3.0-or-later
// tools/release/profile-compat.mjs — 只读检查 profile 的两类兼容问题：
//   1) 加速核替身包（0.0.0-fang-alias）是否还留在 @deepseek-ai scope；
//   2) @deepseek-ai/dsh-tool-subagent 是否仍停在 0.2.1，而核心已是 0.2.2。
// 本模块不写任何文件、不改 profile；只给 doctor / 发布说明提供可核对结论。
import fs from 'node:fs'
import path from 'node:path'

import { resolveDshVersion } from '../../src/lib/profile-compat.mjs'
import { scanStockCoreScope } from '../../src/lib/stock-core.mjs'

export const ALIAS_STUB_VERSION = '0.0.0-fang-alias'
export const KNOWN_SUBAGENT_MISMATCH = Object.freeze({
  '0.2.1-rc.5': '0.2.2-rc.5',
})

const SUBAGENT_PROVIDERS = [
  '@deepseek-ai/dsh-subagent-claude-code',
  '@deepseek-ai/dsh-subagent-codex',
]

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null }
}

function installedVersion(profileDir, name) {
  const pkg = readJson(path.join(profileDir, 'node_modules', ...name.split('/'), 'package.json'))
  return typeof pkg?.version === 'string' ? pkg.version : ''
}

function majorMinor(version) {
  const m = String(version ?? '').match(/^(\d+)\.(\d+)\.(\d+)/)
  return m ? `${m[1]}.${m[2]}.${m[3]}` : ''
}

/** 返回 profile 里仍存在的 fang 替身包（只认 0.0.0-fang-alias）。 */
export function findAliasStubs(profileDir) {
  const scope = path.join(profileDir, 'node_modules', '@deepseek-ai')
  let entries = []
  try { entries = fs.readdirSync(scope, { withFileTypes: true }) } catch { return [] }
  const found = []
  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue
    const dir = path.join(scope, entry.name)
    const pkg = readJson(path.join(dir, 'package.json'))
    if (pkg?.version !== ALIAS_STUB_VERSION) continue
    found.push({ name: pkg.name || `@deepseek-ai/${entry.name}`, version: pkg.version, dir })
  }
  return found.sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * 检查 subagent provider / tool-subagent 与核心 dsh 的 0.2.x 代际是否同代。
 * 只读；不执行 pnpm/npm，只给升级命令文本。
 */
export function inspectSubagentCompat(profileDir) {
  const profilePkg = readJson(path.join(profileDir, 'package.json')) ?? {}
  const deps = { ...(profilePkg.dependencies ?? {}), ...(profilePkg.devDependencies ?? {}) }
  const coreVersion = installedVersion(profileDir, '@deepseek-ai/dsh')
    || installedVersion(profileDir, '@deepseek-ai/dsh-base')
    || String(deps['@deepseek-ai/dsh'] ?? deps['@deepseek-ai/dsh-base'] ?? '').replace(/^[^\d]*/, '')
  const toolVersion = installedVersion(profileDir, '@deepseek-ai/dsh-tool-subagent')
  // 核心在 stock 安装里通常藏在 app.asar，profile 里读不到版本；对已确认
  // 不兼容的精确组合（tool-subagent 0.2.1-rc.5 / dsh 0.2.2-rc.5）直接按已知目标代际判定。
  const inferredCore = !coreVersion && KNOWN_SUBAGENT_MISMATCH[toolVersion]
    ? KNOWN_SUBAGENT_MISMATCH[toolVersion]
    : ''
  const effectiveCore = coreVersion || inferredCore
  const providers = SUBAGENT_PROVIDERS
    .filter((name) => Object.prototype.hasOwnProperty.call(deps, name) || installedVersion(profileDir, name))
    .map((name) => ({
      name,
      declared: String(deps[name] ?? ''),
      installed: installedVersion(profileDir, name),
    }))
  const coreMM = majorMinor(effectiveCore)
  const toolMM = majorMinor(toolVersion)
  const stale = Boolean(coreMM && toolMM && toolMM !== coreMM && toolMM.startsWith('0.2.'))
  const staleProviders = providers.filter((p) => {
    const mm = majorMinor(p.installed || p.declared)
    return Boolean(coreMM && mm && mm !== coreMM && mm.startsWith('0.2.'))
  })
  const upgrade = effectiveCore
    ? providers.length
      ? `pnpm add ${providers.map((p) => `${p.name}@${effectiveCore}`).join(' ')}`
      : `pnpm add @deepseek-ai/dsh-subagent-claude-code@${effectiveCore} @deepseek-ai/dsh-subagent-codex@${effectiveCore}`
    : ''
  if (!toolVersion && providers.length === 0) {
    return { ok: true, code: 'not-installed', coreVersion: effectiveCore, toolVersion, providers, detail: '未安装 subagent provider / tool-subagent' }
  }
  if (stale || staleProviders.length > 0) {
    const parts = []
    if (stale) parts.push(`dsh-tool-subagent ${toolVersion || '(missing)'} != 核心 ${effectiveCore}`)
    for (const p of staleProviders) parts.push(`${p.name} ${p.installed || p.declared} != 核心 ${effectiveCore}`)
    return {
      ok: false,
      code: 'subagent-generation-mismatch',
      coreVersion: effectiveCore,
      toolVersion,
      providers,
      upgrade,
      detail: `${parts.join('；')}；需在 profile 内升级到同一 0.2.x 代际（只读检查，不自动改 profile）`,
    }
  }
  return {
    ok: true,
    code: 'compatible',
    coreVersion: effectiveCore,
    toolVersion,
    providers,
    detail: `核心 ${coreVersion || '(unknown)'} / tool-subagent ${toolVersion || '(none)'} 同代`,
  }
}

/**
 * Read-only stock core-generation check (v3.12.0/EB-38). A profile may carry
 * `@deepseek-ai/dsh-*` packages from an older generation; those shadow app.asar and
 * disable required core rows. This reports the mismatch; it never prunes.
 * @param {string} profileDir Profile directory.
 * @param {{cliPath?:string, hostVersion?:string, env?:NodeJS.ProcessEnv}} [options]
 * @returns {{ok:boolean, code:string, hostVersion:string, stale:Array<object>, detail:string, error?:string}}
 */
export function inspectStockCoreSkew(profileDir, { cliPath = '', hostVersion = '', env = process.env } = {}) {
  const host = String(hostVersion ?? '').trim()
    || resolveDshVersion({ roots: [], cliPath, env })
  if (!host) {
    return {
      ok: true,
      code: 'not-inspectable',
      hostVersion: '',
      stale: [],
      detail: '未能从 DSH_VERSION / app.asar / CLI 解析宿主核心版本；跳过 core-skew 判定',
    }
  }
  const scan = scanStockCoreScope(profileDir, { hostVersion: host })
  if (scan.ok !== true) {
    return { ok: true, code: 'no-stock-scope', hostVersion: host, stale: [], detail: '无 @deepseek-ai scope，走 app.asar 解析' }
  }
  const stale = scan.stale
  if (stale.length === 0) {
    return { ok: true, code: 'compatible', hostVersion: host, stale, detail: `@deepseek-ai 与宿主 ${host} 同代` }
  }
  return {
    ok: false,
    code: 'core-generation-mismatch',
    hostVersion: host,
    stale,
    detail: `${stale.length} 个旧代核心包覆盖 app.asar：${stale.slice(0, 8).map((pkg) => `${pkg.short}@${pkg.version}`).join(', ')}${stale.length > 8 ? '…' : ''}；stock 启动会自动物化 scope 并逐出`,
  }
}
