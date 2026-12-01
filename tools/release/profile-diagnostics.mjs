// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
//
// v3.11.3: read-only diagnostics for the two failure modes that used to be
// invisible until the next DSH start:
//   1. `0.0.0-fang-alias` stub packages left in a profile;
//   2. @deepseek-ai/dsh-tool-subagent 0.2.1.x on a 0.2.2.x core (auto-disabled rows).
// Nothing here writes to a profile.
import fs from 'node:fs'
import path from 'node:path'

export const ALIAS_STUB_VERSION = '0.0.0-fang-alias'
export const SUBAGENT_PACKAGE = '@deepseek-ai/dsh-tool-subagent'
const CORE_CANDIDATES = ['dsh', 'dsh-core', 'dsh-host']

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null }
}

function packageDir(profileDir, name) {
  return path.join(profileDir, 'node_modules', ...String(name).split('/'))
}

/** List alias stubs written by writeAliasStubs() under a profile. */
export function findAliasStubs(profileDir) {
  const root = String(profileDir ?? '').trim()
  const names = []
  if (!root) return { count: 0, names }
  const scope = path.join(root, 'node_modules', '@deepseek-ai')
  let entries = []
  try { entries = fs.readdirSync(scope, { withFileTypes: true }) } catch { return { count: 0, names } }
  for (const entry of entries) {
    if (!entry?.isDirectory?.()) continue
    const pkg = readJson(path.join(scope, entry.name, 'package.json'))
    if (pkg?.version === ALIAS_STUB_VERSION) names.push(entry.name)
  }
  names.sort()
  return { count: names.length, names }
}

function readCoreVersion(profileDir) {
  for (const name of CORE_CANDIDATES) {
    const pkg = readJson(path.join(packageDir(profileDir, `@deepseek-ai/${name}`), 'package.json'))
    if (pkg?.version) return String(pkg.version)
  }
  return ''
}

function generation(version) {
  const match = String(version ?? '').match(/^(\d+\.\d+\.\d+)/)
  return match ? match[1] : ''
}

/**
 * Compare dsh-tool-subagent with the installed dsh core.
 *
 * The known stock combination 0.2.1-rc.5 on 0.2.2-rc.5 is inferred when the
 * profile does not expose a core package.json (the normal stock install shape).
 * @returns {{installed:boolean, toolVersion:string, coreVersion:string, compatible:boolean,
 *   inferred:boolean, reason:string, command:string}}
 */
export function inspectSubagentCompat({ profileDir = '', coreVersion = '' } = {}) {
  const root = String(profileDir ?? '').trim()
  const toolPkg = readJson(path.join(packageDir(root, SUBAGENT_PACKAGE), 'package.json'))
  if (!toolPkg) {
    return { installed: false, toolVersion: '', coreVersion: String(coreVersion ?? ''), compatible: true, inferred: false, reason: 'not-installed', command: '' }
  }
  const toolVersion = String(toolPkg.version ?? '')
  const detectedCore = String(coreVersion ?? '').trim() || readCoreVersion(root)
  const inferred = !detectedCore && /^0\.2\.1(?:[.-]|$)/.test(toolVersion)
  const effectiveCore = detectedCore || (inferred ? '0.2.2-rc.5' : '')
  const toolGen = generation(toolVersion)
  const coreGen = generation(effectiveCore)
  const compatible = !(toolGen && coreGen && toolGen !== coreGen)
  const reason = compatible
    ? (effectiveCore ? `tool-subagent ${toolVersion} 与 dsh ${effectiveCore} 同代` : '未检测到核心版本，按已安装组合放行')
    : `tool-subagent ${toolVersion} 与 dsh ${effectiveCore} 代际不匹配（0.2.x 子版本不同），会导致 3 行子代理插件被自动禁用`
  const command = compatible
    ? ''
    : `pnpm add ${SUBAGENT_PACKAGE}@${effectiveCore} @deepseek-ai/dsh-subagent-claude-code@${effectiveCore} @deepseek-ai/dsh-subagent-codex@${effectiveCore}`
  return { installed: true, toolVersion, coreVersion: effectiveCore, compatible, inferred, reason, command }
}
