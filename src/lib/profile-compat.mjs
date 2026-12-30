// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
//
// Fork-profile scope/engines compatibility (v3.10.2).
//
// DSH ships its core either as @deepseek-ai/* (desktop stock/asar) or as
// @twinsearth/* (accelerated CLI). A fork profile must name the scope that the
// installation it will actually run against can resolve. Third-party bundles
// may also declare engines.dsh ranges that the installed runtime rejects.
//
// These helpers are deliberately file-system tolerant: a package that cannot
// be inspected (for example stock DSH packages inside app.asar) is not treated
// as missing when it is a known official bundle and the profile already names
// that scope. Third-party packages are always verified.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

export const DEEPSEEK_SCOPE = '@deepseek-ai'
export const TWINSEARTH_SCOPE = '@twinsearth'
export const DSH_SCOPES = Object.freeze([DEEPSEEK_SCOPE, TWINSEARTH_SCOPE])

export function packageScope(name) {
  const text = String(name ?? '').trim()
  if (!text.startsWith('@')) return ''
  const slash = text.indexOf('/')
  return slash > 1 ? text.slice(0, slash) : ''
}

export function packageBasename(name) {
  const text = String(name ?? '').trim()
  const slash = text.indexOf('/')
  return slash >= 0 ? text.slice(slash + 1) : text
}

/** Swap only the two DSH scopes; any other scope is returned unchanged. */
export function scopeVariant(name, scope = '') {
  const text = String(name ?? '').trim()
  if (!text || !DSH_SCOPES.includes(packageScope(text))) return text
  const target = String(scope ?? '').trim()
  if (!target || !DSH_SCOPES.includes(target)) return text
  return `${target}/${packageBasename(text)}`
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null }
}

function packageManifest(root, name) {
  const file = path.join(String(root ?? ''), ...String(name ?? '').split('/'), 'package.json')
  const pkg = readJson(file)
  return pkg ? { name, root: String(root), file, pkg } : null
}

/** Find a package in root order, trying both DSH scopes (or only the preferred one). */
export function resolveInstalledPackage(name, roots = [], { preferScope = '' } = {}) {
  const text = String(name ?? '').trim()
  if (!text) return null
  const preferred = String(preferScope ?? '').trim()
  const variants = []
  if (DSH_SCOPES.includes(packageScope(text)) && DSH_SCOPES.includes(preferred)) {
    variants.push(scopeVariant(text, preferred))
    // When a scope is authoritative, never cross-resolve to the other core's package.
  } else {
    variants.push(text)
    if (DSH_SCOPES.includes(packageScope(text))) {
      for (const scope of DSH_SCOPES) {
        const variant = scopeVariant(text, scope)
        if (!variants.includes(variant)) variants.push(variant)
      }
    }
  }
  for (const root of Array.isArray(roots) ? roots : []) {
    for (const variant of variants) {
      const found = packageManifest(root, variant)
      if (found) return found
    }
  }
  return null
}

/**
 * Resolve which scope the fork profile must use for dsh-base/dsh-web-app.
 * A profile's own core bundle is authoritative; installed package roots are the
 * fallback. @deepseek-ai remains the last-resort default for stock app.asar.
 */
export function resolveCoreScope({ profileDir = '', roots = [], fallback = DEEPSEEK_SCOPE } = {}) {
  const pkg = profileDir ? readJson(path.join(String(profileDir), 'package.json')) : null
  const bundles = Array.isArray(pkg?.dsh?.profile?.bundles) ? pkg.dsh.profile.bundles : []
  for (const bundle of bundles) {
    const scope = packageScope(bundle)
    const base = packageBasename(bundle)
    if (DSH_SCOPES.includes(scope) && (base === 'dsh-base' || base === 'dsh-web-app')) return scope
  }
  for (const root of Array.isArray(roots) ? roots : []) {
    for (const scope of DSH_SCOPES) {
      if (packageManifest(root, `${scope}/dsh-base`)) return scope
    }
  }
  return fallback
}

/**
 * Node module roots that belong to the stock app.asar installation.
 *
 * A packaged DSH keeps every `@deepseek-ai/*` core package inside `app.asar`, not in
 * the profile. `packageRoots()` intentionally lists profile/CLI roots only, so before
 * v3.12.0 `resolveDshVersion()` returned `''` on a normal macOS/Windows install and the
 * engines compatibility check was silently skipped (EB-39). These roots are read-only
 * hints for version resolution; they are never used as a module mirror source.
 */
export function stockCoreRoots({ cliPath = '', env = process.env } = {}) {
  const roots = new Set()
  const addAsar = (asarPath) => {
    // Harness/Scaffold packs DSH core under app.asar/dsh/node_modules and its own
    // AgentOS/desktop bundles under app.asar/node_modules. Both are readable through
    // Electron's asar-aware fs in the host/fork process; excluding the second root made
    // dsh-agentos-bundle look missing and get dropped from fork profiles.
    if (!asarPath) return
    roots.add(path.join(asarPath, 'dsh', 'node_modules'))
    roots.add(path.join(asarPath, 'node_modules'))
  }
  const resources = String(env?.DSH_RESOURCES_PATH ?? '').trim()
    || (typeof process.resourcesPath === 'string' ? process.resourcesPath : '')
  if (resources) addAsar(path.join(resources, 'app.asar'))
  const appRoot = String(env?.DSH_APP_ROOT ?? '').trim()
  if (appRoot) addAsar(appRoot.endsWith('app.asar') ? appRoot : path.join(appRoot, 'app.asar'))
  const cli = String(cliPath ?? '').trim()
  if (cli) {
    const dir = path.dirname(path.resolve(cli))
    // resources/runtime/cli/bin/dsh[.cmd] -> resources/app.asar/{dsh/node_modules,node_modules}
    addAsar(path.resolve(dir, '..', '..', '..', 'app.asar'))
    // Older/short layouts: resources/runtime/bin/dsh -> resources/app.asar/{...}
    addAsar(path.resolve(dir, '..', '..', 'app.asar'))
  }
  return [...roots]
}

/**
 * Official DSH bundles offered by the plugin manager as optional/experimental in
 * DSH 0.4.0-rc.x (read from @deepseek-ai/dsh-official-bundles when the installation
 * exposes it).  Retired bundles such as dsh-cua-bundle / personalized-recommendations /
 * ralph / deepseek-chat-import must never be re-injected: DSH removes them itself and
 * re-adding dsh-cua-bundle makes its migration force ui-cua enabled=true, which then
 * fails on Harness installations without the signed CUA helper (cuaAccess unavailable).
 */
export const CURRENT_OFFICIAL_EXPERIMENTAL_BUNDLES = Object.freeze([
  '@deepseek-ai/dsh-timeline',
  '@deepseek-ai/dsh-office-frame-forwarding-bundle',
  '@deepseek-ai/dsh-experimental-session-search',
  '@deepseek-ai/dsh-experimental-terminal-bundle',
  '@deepseek-ai/dsh-experimental-badge-skill-bundle',
  '@deepseek-ai/dsh-experimental-session-titles-bundle',
  '@deepseek-ai/dsh-experimental-voice-input-bundle',
  '@deepseek-ai/dsh-read-aloud-bundle',
  '@deepseek-ai/dsh-experimental-cot-translation-bundle',
  '@deepseek-ai/dsh-experimental-auto-review',
  '@deepseek-ai/dsh-experimental-inspector-profile',
  '@deepseek-ai/dsh-experimental-liveshare',
  '@deepseek-ai/dsh-experimental-plugin-market-bundle',
  '@deepseek-ai/dsh-experimental-tool-worktree',
  '@deepseek-ai/dsh-experimental-forge-bundle',
  '@deepseek-ai/dsh-session-auto-resume',
  '@deepseek-ai/dsh-client-ui-connectors',
  '@deepseek-ai/dsh-client-ui-exec-host',
])

export const RETIRED_OFFICIAL_BUNDLES = Object.freeze([
  '@deepseek-ai/dsh-experimental-schedule-bundle',
  '@deepseek-ai/dsh-experimental-agent-team-profile',
  '@deepseek-ai/dsh-experimental-ralph-bundle',
  '@deepseek-ai/dsh-personalized-recommendations',
  '@deepseek-ai/dsh-cua-bundle',
  '@deepseek-ai/dsh-deepseek-chat-import',
])

function parseQuotedConstSet(text, constantName) {
  const source = String(text ?? '')
  const pattern = new RegExp(`const\\s+${constantName}\\s*=\\s*new Set\\(\\[([\\s\\S]*?)\\]\\)`)
  const match = pattern.exec(source)
  if (!match) return null
  const names = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((item) => item[1])
  return names.length > 0 ? names : null
}

/** Read the installed DSH's own official bundle catalog (source text, no module import). */
export function readOfficialBundleCatalog({ cliPath = '', env = process.env } = {}) {
  for (const root of stockCoreRoots({ cliPath, env })) {
    const candidates = [
      path.join(root, '@deepseek-ai', 'dsh-official-bundles', 'lib', 'index.js'),
      path.join(root, '@deepseek-ai', 'dsh-official-bundles', 'src', 'index.ts'),
    ]
    for (const file of candidates) {
      let text = ''
      try { text = fs.readFileSync(file, 'utf8') } catch { continue }
      const experimental = parseQuotedConstSet(text, 'EXPERIMENTAL_BUNDLES')
      if (!experimental) continue
      const retired = parseQuotedConstSet(text, 'RETIRED_BUNDLES') ?? [...RETIRED_OFFICIAL_BUNDLES]
      return { source: file, experimental, retired }
    }
  }
  return { source: '', experimental: [...CURRENT_OFFICIAL_EXPERIMENTAL_BUNDLES], retired: [...RETIRED_OFFICIAL_BUNDLES] }
}

/**
 * Official experimental/optional bundle names that the running install actually carries.
 * Uses the installed catalog when readable and filters out packages absent from the
 * inspected stock roots; falls back to the verified 0.4.x list for offline/unit use.
 */
export function officialExperimentalBundles({ roots = [], cliPath = '', env = process.env } = {}) {
  const catalog = readOfficialBundleCatalog({ cliPath, env })
  const stock = stockCoreRoots({ cliPath, env })
  const inspect = [...new Set([...(Array.isArray(roots) ? roots : []), ...stock])]
  const inspectable = inspect.some((root) =>
    fs.existsSync(path.join(root, '@deepseek-ai', 'dsh-official-bundles', 'package.json'))
    || fs.existsSync(path.join(root, '@deepseek-ai', 'dsh-base', 'package.json'))
    || fs.existsSync(path.join(root, '@deepseek-ai', 'dsh-agentos-bundle', 'package.json')))
  const retired = new Set(catalog.retired)
  const names = catalog.experimental.filter((name) => !retired.has(name))
  if (!inspectable) return names
  return names.filter((name) => Boolean(resolveInstalledPackage(name, inspect, { preferScope: DEEPSEEK_SCOPE })))
}

/** Installed runtime version, from DSH_VERSION, profile roots, or the stock app.asar. */
export function resolveDshVersion({ roots = [], cliPath = '', env = process.env } = {}) {
  const fromEnv = String(env?.DSH_VERSION ?? '').trim()
  if (/^\d+\.\d+\.\d+(?:[-+].*)?$/.test(fromEnv)) return fromEnv
  const candidates = [...(Array.isArray(roots) ? roots : []), ...stockCoreRoots({ cliPath, env })]
  for (const root of candidates) {
    for (const scope of DSH_SCOPES) {
      for (const name of [`${scope}/dsh`, `${scope}/dsh-base`]) {
        const found = packageManifest(root, name)
        if (found && typeof found.pkg.version === 'string' && found.pkg.version.trim()) return found.pkg.version.trim()
      }
    }
  }
  // Electron's asar-aware resolver can read a manifest that plain fs cannot. This is
  // the last resort for packaged installs where `app.asar` is not a real directory.
  const cli = String(cliPath ?? '').trim()
  if (cli) {
    try {
      const requireFromCli = createRequire(path.resolve(cli))
      const file = requireFromCli.resolve('@deepseek-ai/dsh/package.json')
      const pkg = readJson(file)
      if (pkg && typeof pkg.version === 'string' && pkg.version.trim()) return pkg.version.trim()
    } catch { /* fall through */ }
    try {
      const requireFromCli = createRequire(path.resolve(cli))
      const file = requireFromCli.resolve('@deepseek-ai/dsh-base/package.json')
      const pkg = readJson(file)
      if (pkg && typeof pkg.version === 'string' && pkg.version.trim()) return pkg.version.trim()
    } catch { /* fall through */ }
  }
  return ''
}

function parseVersion(value) {
  const match = String(value ?? '').trim().match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/)
  if (!match) return null
  return {
    major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  }
}

function comparePrerelease(a, b) {
  if (a.length === 0 && b.length === 0) return 0
  if (a.length === 0) return 1
  if (b.length === 0) return -1
  const count = Math.max(a.length, b.length)
  for (let i = 0; i < count; i += 1) {
    const left = a[i]
    const right = b[i]
    if (left === undefined) return -1
    if (right === undefined) return 1
    const leftNumber = /^\d+$/.test(left)
    const rightNumber = /^\d+$/.test(right)
    if (leftNumber && rightNumber) {
      const delta = Number(left) - Number(right)
      if (delta !== 0) return delta < 0 ? -1 : 1
    } else if (leftNumber !== rightNumber) {
      return leftNumber ? -1 : 1
    } else {
      const delta = left.localeCompare(right)
      if (delta !== 0) return delta < 0 ? -1 : 1
    }
  }
  return 0
}

export function compareDshVersions(left, right) {
  const a = parseVersion(left)
  const b = parseVersion(right)
  if (!a || !b) return null
  for (const key of ['major', 'minor', 'patch']) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1
  }
  return comparePrerelease(a.prerelease, b.prerelease)
}

/** Expand a simple partial version into the bounds semver ranges imply. */
function bounds(token, operator) {
  const parsed = parseVersion(token)
  if (parsed) {
    const exact = `${parsed.major}.${parsed.minor}.${parsed.patch}${parsed.prerelease.length ? `-${parsed.prerelease.join('.')}` : ''}`
    if (operator === '^') {
      const upper = parsed.major === 0
        ? (parsed.minor === 0 ? `0.0.${parsed.patch + 1}` : `0.${parsed.minor + 1}.0`)
        : `${parsed.major + 1}.0.0`
      return { lower: exact, upper, upperExclusive: true }
    }
    if (operator === '~') return { lower: exact, upper: `${parsed.major}.${parsed.minor + 1}.0`, upperExclusive: true }
    return { lower: exact, upper: exact, upperExclusive: false }
  }
  const partial = String(token ?? '').trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/)
  if (!partial) return null
  const major = Number(partial[1])
  const minor = partial[2] === undefined ? null : Number(partial[2])
  const patch = partial[3] === undefined ? null : Number(partial[3])
  if (minor === null) {
    if (operator === '^' || operator === '~' || operator === '') return { lower: `${major}.0.0`, upper: `${major + 1}.0.0`, upperExclusive: true }
    return { lower: `${major}.0.0`, upper: `${major}.0.0`, upperExclusive: false }
  }
  if (patch === null) {
    if (operator === '^') {
      const upperMajor = major === 0 ? `0.${minor + 1}.0` : `${major + 1}.0.0`
      return { lower: `${major}.${minor}.0`, upper: upperMajor, upperExclusive: true }
    }
    if (operator === '~' || operator === '') return { lower: `${major}.${minor}.0`, upper: `${major}.${minor + 1}.0`, upperExclusive: true }
    return { lower: `${major}.${minor}.0`, upper: `${major}.${minor}.0`, upperExclusive: false }
  }
  return { lower: `${major}.${minor}.${patch}`, upper: `${major}.${minor}.${patch}`, upperExclusive: false }
}

function satisfiesGroup(version, group) {
  const text = String(group ?? '').trim()
  if (!text || text === '*' || text === 'x') return true
  const hyphen = text.match(/^([^\s]+)\s+-\s+([^\s]+)$/)
  if (hyphen) {
    return (compareDshVersions(version, hyphen[1]) ?? -1) >= 0 && (compareDshVersions(version, hyphen[2]) ?? 1) <= 0
  }
  for (const token of text.split(/\s+/)) {
    const match = token.match(/^(>=|<=|>|<|=|\^|~)?\s*(v?\d+(?:\.\d+){0,2}(?:-[0-9A-Za-z.-]+)?|\*|x)$/)
    if (!match) return false
    const operator = match[1] ?? ''
    const value = match[2]
    if (value === '*' || value === 'x') continue
    if (operator === '>=') { if ((compareDshVersions(version, value) ?? -1) < 0) return false; continue }
    if (operator === '<=') { if ((compareDshVersions(version, value) ?? 1) > 0) return false; continue }
    if (operator === '>') { if ((compareDshVersions(version, value) ?? -1) <= 0) return false; continue }
    if (operator === '<') { if ((compareDshVersions(version, value) ?? 1) >= 0) return false; continue }
    if (operator === '=') { if ((compareDshVersions(version, value) ?? -1) === 0) continue; return false }
    const range = bounds(value, operator)
    if (!range) return false
    if (range.lower && (compareDshVersions(version, range.lower) ?? -1) < 0) return false
    if (range.upper) {
      const delta = compareDshVersions(version, range.upper)
      if (delta === null) return false
      if (range.upperExclusive ? delta >= 0 : delta > 0) return false
    }
  }
  return true
}

/** Conservative evaluator for engines.dsh. Unsupported syntax fails closed. */
export function satisfiesDshRange(version, range) {
  if (!parseVersion(version)) return false
  const text = String(range ?? '').trim()
  if (!text) return true
  return text.split('||').some((group) => satisfiesGroup(version, group))
}

export function engineRangeOf(pkg) {
  const value = pkg?.engines?.dsh
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Normalize one bundle list against installed packages and the runtime version.
 * `trustedNames` is the set of stock official bundles that may live in app.asar
 * and therefore cannot be inspected from the profile module tree.
 */
export function normalizeProfileBundles({
  bundles = [],
  roots = [],
  dshVersion = '',
  coreScope = DEEPSEEK_SCOPE,
  trustedNames = [],
} = {}) {
  const trusted = new Set([...trustedNames, `${coreScope}/dsh-base`, `${coreScope}/dsh-web-app`])
  const kept = []
  const dropped = []
  const mapped = []
  for (const raw of Array.isArray(bundles) ? bundles : []) {
    const name = String(raw ?? '').trim()
    if (!name) continue
    const installed = resolveInstalledPackage(name, roots, { preferScope: coreScope })
    const basename = packageBasename(name)
    const coreBundle = basename === 'dsh-base' || basename === 'dsh-web-app'
    const official = coreBundle || trusted.has(name)
    let actual = installed?.name ?? (
      coreBundle
        ? `${coreScope}/${basename}`
        : trusted.has(name) && coreScope === DEEPSEEK_SCOPE
          ? scopeVariant(name, DEEPSEEK_SCOPE)
          : ''
    )
    let inspected = installed
    if (!actual && !official) {
      // Third-party packages keep the scope they were installed under; a stock
      // fork can use @twinsearth/fang-dsh-plugin as long as it is really present.
      const own = resolveInstalledPackage(name, roots, { preferScope: packageScope(name) })
      if (own) {
        actual = own.name
        inspected = own
      }
    }
    if (!actual) {
      dropped.push({ name, reason: 'bundle-not-installed' })
      continue
    }
    if (inspected) {
      const range = engineRangeOf(inspected.pkg)
      if (range && dshVersion && !satisfiesDshRange(dshVersion, range)) {
        dropped.push({ name, reason: 'engines-incompatible', version: inspected.pkg.version ?? '', range, dshVersion })
        continue
      }
    }
    if (!kept.includes(actual)) kept.push(actual)
    if (actual !== name) mapped.push({ from: name, to: actual })
  }
  return { kept, dropped, mapped }
}

export function normalizeProfilePackage({
  profileDir = '',
  roots = [],
  dshVersion = '',
  coreScope = DEEPSEEK_SCOPE,
  trustedNames = [],
  write = true,
} = {}) {
  const file = path.join(String(profileDir), 'package.json')
  const pkg = readJson(file)
  if (!pkg) return { ok: false, error: 'profile-package-missing' }
  pkg.dsh = pkg.dsh && typeof pkg.dsh === 'object' ? pkg.dsh : {}
  pkg.dsh.profile = pkg.dsh.profile && typeof pkg.dsh.profile === 'object' ? pkg.dsh.profile : {}
  const result = normalizeProfileBundles({
    bundles: pkg.dsh.profile.bundles,
    roots,
    dshVersion,
    coreScope,
    trustedNames,
  })
  const before = JSON.stringify(pkg.dsh.profile.bundles ?? [])
  const after = JSON.stringify(result.kept)
  if (before !== after) {
    pkg.dsh.profile.bundles = result.kept
    if (write) fs.writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8')
  }
  return { ok: true, changed: before !== after, ...result, package: pkg }
}
