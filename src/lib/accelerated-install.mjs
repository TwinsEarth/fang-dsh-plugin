// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
//
// Accelerated core installation (P0): installs @twinsearth/dsh into
// <FANG_HOME>/accel/cli and remembers where the CLI entry lives.
//
// Design rules (see docs/ACCELERATED-FORK.md):
//   * The accelerated core only ever runs FORKS; mother/essence stay stock.
//   * Only a JavaScript entry (`lib/bin.js`) is accepted: spawning a `.cmd`
//     shim from Node on Windows fails with EINVAL/EPERM.
//   * Missing install is a hard, explicit failure — never a silent stock
//     fallback.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'

export const ACCEL_PACKAGE = '@twinsearth/dsh'
export const DEFAULT_ACCEL_VERSION = '3.5.0'
/** Public npm registry used only for the accelerated-core install. */
export const ACCEL_REGISTRY = 'https://registry.npmjs.org/'
/** Hard budget for the install directory: above this the operator must confirm explicitly. */
export const ACCEL_INSTALL_LIMIT_BYTES = 1024 * 1024 * 1024
export const ACCEL_ENTRY_REL = path.join('node_modules', '@twinsearth', 'dsh', 'lib', 'bin.js')
const SCRIPT_RE = /\.(?:mjs|cjs|js)$/i
const NPM_CLI_REL = path.join('lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')
const NPM_CLI_REL_WIN = path.join('node_modules', 'npm', 'bin', 'npm-cli.js')

/** Install root layout under <FANG_HOME>/accel. */
export function acceleratedLayout(fangHome) {
  const root = path.join(String(fangHome ?? '').trim(), 'accel')
  const cliDir = path.join(root, 'cli')
  return {
    root,
    cliDir,
    stateFile: path.join(root, 'state.json'),
    cliPath: path.join(cliDir, ACCEL_ENTRY_REL),
    packageFile: path.join(cliDir, 'node_modules', ACCEL_PACKAGE, 'package.json'),
  }
}

/** Read the persisted install state (null when never installed). */
export function readAcceleratedState(fangHome) {
  const { stateFile } = acceleratedLayout(fangHome)
  try {
    const raw = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
    if (!raw || typeof raw !== 'object') return null
    return raw
  } catch {
    return null
  }
}

/** Persist the install state atomically. */
export function writeAcceleratedState(fangHome, state) {
  const { root, stateFile } = acceleratedLayout(fangHome)
  fs.mkdirSync(root, { recursive: true })
  const tmp = `${stateFile}.tmp-${process.pid}`
  fs.writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`)
  fs.renameSync(tmp, stateFile)
  return state
}

/** Keep only JavaScript entries: `.cmd`/`.ps1` shims cannot be spawned safely. */
export function isScriptEntry(cliPath) {
  return SCRIPT_RE.test(String(cliPath ?? ''))
}

/**
 * Validate one candidate CLI path.
 * @returns {{ok:true, cliPath:string} | {ok:false, reason:string}}
 */
export function checkCliCandidate(cliPath) {
  const value = String(cliPath ?? '').trim()
  if (!value) return { ok: false, reason: 'empty' }
  if (!isScriptEntry(value)) return { ok: false, reason: 'not-a-js-entry' }
  try {
    if (!fs.statSync(value).isFile()) return { ok: false, reason: 'not-a-file' }
  } catch {
    return { ok: false, reason: 'missing' }
  }
  return { ok: true, cliPath: path.resolve(value) }
}

/**
 * Resolve the accelerated CLI entry with an explicit, auditable chain.
 * Sources, in order: config cliPath → FANG_ACCEL_CLI → install state →
 * <FANG_HOME>/accel/cli standard location. The global npm root is not probed
 * because a project must not accidentally pick a machine-wide install.
 * @returns {{ok:true, cliPath:string, source:string} | {ok:false, error:'accelerated-cli-missing', searched:Array<{source:string, value:string, reason:string}>}}
 */
export function resolveAcceleratedCore(options = {}) {
  const { cliPath = '', env = process.env, fangHome = '' } = options
  const layout = acceleratedLayout(fangHome)
  const state = readAcceleratedState(fangHome)
  const searched = []
  const candidates = [
    { source: 'config', value: String(cliPath ?? '').trim() },
    { source: 'env:FANG_ACCEL_CLI', value: String(env?.FANG_ACCEL_CLI ?? '').trim() },
    { source: 'state', value: String(state?.cliPath ?? '').trim() },
    { source: 'layout', value: layout.cliPath },
  ]
  for (const candidate of candidates) {
    if (!candidate.value) { searched.push({ ...candidate, reason: 'empty' }); continue }
    const checked = checkCliCandidate(candidate.value)
    if (checked.ok) return { ok: true, cliPath: checked.cliPath, source: candidate.source }
    searched.push({ ...candidate, reason: checked.reason })
  }
  return { ok: false, error: 'accelerated-cli-missing', searched }
}

/** Read installed version (null when absent). */
export function installedAcceleratedVersion(fangHome) {
  const { packageFile } = acceleratedLayout(fangHome)
  try {
    const pkg = JSON.parse(fs.readFileSync(packageFile, 'utf8'))
    return typeof pkg?.version === 'string' ? pkg.version : null
  } catch {
    return null
  }
}

/** Read-only view for the panel route. */
export function acceleratedCoreInfo(options = {}) {
  const { env = process.env, cliPath = '', fangHome = '' } = options
  const resolved = resolveAcceleratedCore({ cliPath, env, fangHome })
  const state = readAcceleratedState(fangHome)
  const sizeBytes = acceleratedInstallSize(fangHome)
  return {
    installed: resolved.ok === true,
    version: installedAcceleratedVersion(fangHome) ?? state?.version ?? null,
    cliPath: resolved.ok ? resolved.cliPath : null,
    source: resolved.ok ? resolved.source : null,
    error: resolved.ok ? null : resolved.error,
    searched: resolved.ok ? [] : resolved.searched,
    installedAt: state?.installedAt ?? null,
    sizeBytes,
    limitBytes: ACCEL_INSTALL_LIMIT_BYTES,
    requiresConfirmation: sizeBytes > ACCEL_INSTALL_LIMIT_BYTES,
    layout: acceleratedLayout(fangHome),
  }
}

/** Recursive size of a directory in bytes (0 when absent). */
export function dirSizeBytes(dir) {
  let total = 0
  const walk = (current) => {
    let entries
    try { entries = fs.readdirSync(current, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        walk(full)
      } else {
        try { total += fs.statSync(full).size } catch { /* vanished */ }
      }
    }
  }
  walk(String(dir ?? ''))
  return total
}

/** Measured install size for the current <FANG_HOME>/accel/cli (0 when absent). */
export function acceleratedInstallSize(fangHome) {
  return dirSizeBytes(acceleratedLayout(fangHome).cliDir)
}

/**
 * Node_modules root of the accelerated CLI: `<cli>/node_modules` (contains `@twinsearth/*`).
 * The CLI entry is `<cli>/node_modules/@twinsearth/dsh/lib/bin.js`, so walk up 3 dirs.
 */
export function accelNodeModulesRoot(cliPath) {
  const entry = String(cliPath ?? '').trim()
  if (!entry) return ''
  const resolved = path.resolve(entry)
  const dirname = path.dirname(resolved)
  if (!/\bnode_modules[\\/]@twinsearth[\\/]/.test(dirname)) {
    // tolerate arbitrary entry shapes: fall back to walking up until a node_modules dir exists
    let current = dirname
    for (let depth = 0; depth < 6; depth += 1) {
      if (path.basename(current) === 'node_modules') return current
      current = path.dirname(current)
    }
    return ''
  }
  return path.resolve(dirname, '..', '..', '..')
}

/**
 * Enforce the 1 GiB budget. Above it the caller must obtain an explicit second
 * confirmation (`confirmOversize`) or answer the interactive prompt.
 * @returns {Promise<{ok:boolean, sizeBytes:number, limitBytes:number, requiresConfirmation?:boolean,
 *   error?:string}>}
 */
export async function ensureInstallBudget(options = {}) {
  const { sizeBytes = 0, confirmOversize = false, promptImpl = null } = options
  const limitBytes = ACCEL_INSTALL_LIMIT_BYTES
  if (sizeBytes <= limitBytes) return { ok: true, sizeBytes, limitBytes }
  if (confirmOversize === true) return { ok: true, sizeBytes, limitBytes, confirmed: true }
  if (typeof promptImpl === 'function') {
    let accepted = false
    try { accepted = (await promptImpl({ sizeBytes, limitBytes })) === true } catch { accepted = false }
    if (accepted) return { ok: true, sizeBytes, limitBytes, confirmed: true }
  }
  return { ok: false, error: 'accelerated-install-too-large', sizeBytes, limitBytes, requiresConfirmation: true }
}

/**
 * Build the npm install arguments. The accelerated core is pinned to the public
 * npm registry and to `replace-registry-host=never`; a user-level
 * `@twinsearth:registry` pointing at GitHub Packages must not leak into this
 * install, and npm must not rewrite npmjs tarball URLs to a mirror.
 */
export function buildInstallArgs({ cliDir, version = DEFAULT_ACCEL_VERSION } = {}) {
  const spec = `${ACCEL_PACKAGE}@${String(version ?? '').trim() || DEFAULT_ACCEL_VERSION}`
  return [
    'install',
    '--prefix', path.resolve(cliDir),
    '--no-audit', '--no-fund', '--loglevel=error',
    `--registry=${ACCEL_REGISTRY}`,
    `--@twinsearth:registry=${ACCEL_REGISTRY}`,
    '--replace-registry-host=never',
    spec,
  ]
}

/** Build the npm install invocation (pure, unit-testable). */
export function buildInstallCommand({ cliDir, version = DEFAULT_ACCEL_VERSION, npmBin = 'npm', npmArgs = [] } = {}) {
  const spec = `${ACCEL_PACKAGE}@${String(version ?? '').trim() || DEFAULT_ACCEL_VERSION}`
  return {
    command: npmBin,
    args: [...npmArgs, ...buildInstallArgs({ cliDir, version })],
    spec,
    registry: ACCEL_REGISTRY,
  }
}

function isFile(file) {
  try { return fs.statSync(file).isFile() } catch { return false }
}

function npmInvocationFromFile(file, { nodeBin = process.execPath, platform = process.platform, source = '' } = {}) {
  const value = path.resolve(String(file ?? ''))
  if (!isFile(value)) return null
  const ext = path.extname(value).toLowerCase()
  if (ext === '.ps1') return null
  if (ext === '.js' || ext === '.mjs' || ext === '.cjs') {
    const command = String(nodeBin ?? '').trim() || process.execPath
    if (!isFile(command)) return null
    return { ok: true, command, argsPrefix: [value], shell: false, source, npmPath: value, kind: 'node-cli' }
  }
  return {
    ok: true,
    command: value,
    argsPrefix: [],
    shell: platform === 'win32' && /\.(?:cmd|bat)$/i.test(value),
    source,
    npmPath: value,
    kind: 'bin',
  }
}

function pathDirs(env, platform) {
  const raw = platform === 'win32' ? (env?.PATH ?? env?.Path ?? '') : (env?.PATH ?? '')
  const delimiter = platform === 'win32' ? ';' : ':'
  return String(raw ?? '').split(delimiter).map((item) => item.trim()).filter(Boolean)
}

/**
 * v3.13.5：安装子进程必须能找到 node。
 * 依赖包的生命周期脚本会直接调 `node`（koffi 的 postinstall：`sh -c node ./cnoke.cjs …`），
 * 而 GUI 启动的宿主 PATH 里常常没有 node；macOS 实测 `sh: node: command not found`、exit 127，
 * 安装被误判为 install-failed 并把 accel 目录清空。这里返回 npm 调用所用 node 的目录。
 */
export function nodeDirForNpm(npm = {}, { platform = process.platform } = {}) {
  if (!npm || npm.ok === false) return ''
  const raw = npm.kind === 'node-cli' ? npm.command : (npm.npmPath ?? npm.command)
  const dir = path.dirname(String(raw ?? '').trim() || '.')
  if (!dir || dir === '.' || dir === path.sep) return ''
  const exe = platform === 'win32' ? path.join(dir, 'node.exe') : path.join(dir, 'node')
  return isFile(exe) ? dir : ''
}

/** 把 node 目录前置到 PATH（幂等；Windows 兼容已有的 `Path` 键）。 */
export function withNodeOnPath(env = {}, nodeDir = '', { platform = process.platform } = {}) {
  const out = { ...env }
  const dir = String(nodeDir ?? '').trim()
  if (!dir) return out
  const delimiter = platform === 'win32' ? ';' : ':'
  const key = out.PATH === undefined && out.Path !== undefined ? 'Path' : 'PATH'
  const current = String(out[key] ?? '').split(delimiter).map((item) => item.trim()).filter(Boolean)
  const same = (a, b) => (platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b)
  out[key] = [dir, ...current.filter((item) => !same(item, dir))].join(delimiter)
  if (key !== 'PATH' && out.PATH !== undefined) delete out.PATH
  return out
}

function commonNpmPaths({ platform, env, home }) {
  if (platform === 'darwin') {
    return [
      '/opt/homebrew/bin/npm',
      '/usr/local/bin/npm',
      '/usr/bin/npm',
      path.join(home, '.local', 'bin', 'npm'),
    ]
  }
  if (platform === 'linux') {
    return [
      '/usr/local/bin/npm',
      '/usr/bin/npm',
      path.join(home, '.local', 'bin', 'npm'),
    ]
  }
  if (platform === 'win32') {
    const programFiles = env?.ProgramFiles || 'C:\\Program Files'
    const programFilesX86 = env?.['ProgramFiles(x86)'] || 'C:\\Program Files (x86)'
    const appData = env?.APPDATA || path.join(home, 'AppData', 'Roaming')
    return [
      path.join(programFiles, 'nodejs', 'npm.cmd'),
      path.join(programFilesX86, 'nodejs', 'npm.cmd'),
      path.join(appData, 'npm', 'npm.cmd'),
    ]
  }
  return []
}

function nodeBundledNpmCandidates({ execPath, platform }) {
  const binDir = path.dirname(String(execPath ?? '').trim() || process.execPath)
  if (!binDir) return []
  const candidates = platform === 'win32'
    ? [path.join(binDir, NPM_CLI_REL_WIN), path.join(binDir, '..', NPM_CLI_REL)]
    : [path.join(binDir, '..', NPM_CLI_REL), path.join(binDir, NPM_CLI_REL)]
  return candidates.map((value) => ({ source: 'node-bundled', value, nodeBin: execPath }))
}

function doubaoSandboxNpmCandidates({ home, platform, env }) {
  const bases = []
  if (platform === 'darwin') {
    bases.push(path.join(home, 'Library', 'Application Support', 'Doubao', 'sandbox_runtime', 'bases'))
  }
  if (platform === 'win32') {
    const localAppData = env?.LOCALAPPDATA || path.join(home, 'AppData', 'Local')
    bases.push(path.join(localAppData, 'Doubao', 'sandbox_runtime', 'bases'))
  }
  const out = []
  for (const base of bases) {
    let entries = []
    try { entries = fs.readdirSync(base, { withFileTypes: true }) } catch { entries = [] }
    const dirs = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
      .reverse()
    for (const name of dirs) {
      const root = path.join(base, name)
      const layouts = platform === 'win32'
        ? [
            { nodeBin: path.join(root, 'bin', 'node.exe'), npmCli: path.join(root, 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js') },
            { nodeBin: path.join(root, 'node', 'node.exe'), npmCli: path.join(root, 'node', 'node_modules', 'npm', 'bin', 'npm-cli.js') },
            { nodeBin: path.join(root, 'bin', 'node.exe'), npmCli: path.join(root, 'node_modules', 'npm', 'bin', 'npm-cli.js') },
          ]
        : [
            { nodeBin: path.join(root, 'bin', 'node'), npmCli: path.join(root, 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js') },
          ]
      for (const layout of layouts) {
        if (isFile(layout.nodeBin) && isFile(layout.npmCli)) {
          out.push({ source: 'doubao-sandbox', value: layout.npmCli, nodeBin: layout.nodeBin })
        }
      }
    }
  }
  return out
}

function npmSuffixes(platform) {
  return platform === 'win32' ? ['', '.cmd', '.exe', '.bat'] : ['']
}

/**
 * Resolve a runnable npm without assuming the DSH host PATH contains one.
 * The macOS GUI failure was `spawn npm ENOENT`: the host had no npm on PATH.
 * We prefer a Node-bundled npm CLI (spawn node + npm-cli.js), then the Doubao
 * sandbox runtime, then common install roots, then PATH. An explicit FANG_NPM_BIN
 * path is authoritative; a bare name is treated as a PATH hint.
 * @returns {{ok:true, command:string, argsPrefix:string[], shell:boolean, source:string, npmPath:string, kind:string}
 *   | {ok:false, error:'npm-not-found', searched:Array<{source:string,value:string,reason:string}>, detail:string}}
 */
export function resolveNpmInvocation(options = {}) {
  const {
    npmBin = '', env = process.env, execPath = process.execPath,
    platform = process.platform, home = os.homedir(),
  } = options
  const searched = []
  const note = (source, value, reason) => searched.push({ source, value: String(value ?? ''), reason })
  const explicit = String(npmBin ?? '').trim()

  // An explicit path is a hard override: use it or fail, never silently fall back.
  if (explicit && (path.isAbsolute(explicit) || explicit.includes('/') || explicit.includes('\\'))) {
    const candidate = npmInvocationFromFile(explicit, { nodeBin: execPath, platform, source: 'env:FANG_NPM_BIN' })
    if (candidate) return candidate
    note('env:FANG_NPM_BIN', explicit, isFile(explicit) ? 'not-a-node-cli-or-bin' : 'missing')
    return {
      ok: false,
      error: 'npm-not-found',
      searched,
      detail: `FANG_NPM_BIN is not a runnable npm: ${explicit}`,
    }
  }

  // A bare FANG_NPM_BIN is only a hint; look for that exact name first.
  if (explicit) {
    for (const dir of pathDirs(env, platform)) {
      for (const suffix of npmSuffixes(platform)) {
        const value = path.join(dir, explicit + suffix)
        const candidate = npmInvocationFromFile(value, { nodeBin: execPath, platform, source: 'env:FANG_NPM_BIN' })
        if (candidate) return candidate
        note('env:FANG_NPM_BIN', value, isFile(value) ? 'not-a-node-cli-or-bin' : 'missing')
      }
    }
  }

  for (const item of nodeBundledNpmCandidates({ execPath, platform })) {
    const candidate = npmInvocationFromFile(item.value, { nodeBin: item.nodeBin, platform, source: item.source })
    if (candidate) return candidate
    note(item.source, item.value, isFile(item.value) ? 'not-a-node-cli' : 'missing')
  }

  for (const item of doubaoSandboxNpmCandidates({ home, platform, env })) {
    const candidate = npmInvocationFromFile(item.value, { nodeBin: item.nodeBin, platform, source: item.source })
    if (candidate) return candidate
    note(item.source, item.value, isFile(item.value) ? 'not-a-node-cli' : 'missing')
  }

  for (const value of commonNpmPaths({ platform, env, home })) {
    const candidate = npmInvocationFromFile(value, { nodeBin: execPath, platform, source: 'common-path' })
    if (candidate) return candidate
    note('common-path', value, isFile(value) ? 'not-a-node-cli-or-bin' : 'missing')
  }

  for (const dir of pathDirs(env, platform)) {
    for (const suffix of npmSuffixes(platform)) {
      const value = path.join(dir, 'npm' + suffix)
      const candidate = npmInvocationFromFile(value, { nodeBin: execPath, platform, source: 'path' })
      if (candidate) return candidate
      note('path', value, isFile(value) ? 'not-a-node-cli-or-bin' : 'missing')
    }
  }

  return {
    ok: false,
    error: 'npm-not-found',
    searched,
    detail: `npm not found; searched ${searched.map((item) => `${item.source}:${item.value}`).join(', ')}`.slice(0, 2000),
  }
}

function runOnce(spec, { spawnImpl = spawn, timeoutMs = 600000, cwd, env, shell = process.platform === 'win32' } = {}) {
  return new Promise((resolve) => {
    let child
    try {
      child = spawnImpl(spec.command, spec.args, {
        cwd,
        env,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        // .cmd shims on Windows need a shell; a JS npm CLI is spawned by node directly.
        shell,
      })
    } catch (error) {
      resolve({ ok: false, error: 'spawn-failed', detail: String(error?.message ?? error) })
      return
    }
    let output = ''
    const timer = setTimeout(() => {
      try { child.kill() } catch { /* already gone */ }
      resolve({ ok: false, error: 'install-timeout', output: output.slice(-2000) })
    }, Math.max(1000, Number(timeoutMs) || 600000))
    child.stdout?.on('data', (chunk) => { output += String(chunk) })
    child.stderr?.on('data', (chunk) => { output += String(chunk) })
    child.once('error', (error) => {
      clearTimeout(timer)
      resolve({ ok: false, error: 'spawn-error', detail: String(error?.message ?? error), output: output.slice(-2000) })
    })
    child.once('exit', (code) => {
      clearTimeout(timer)
      resolve({ ok: code === 0, error: code === 0 ? null : 'install-failed', code, output: output.slice(-4000) })
    })
  })
}

/**
 * Install (or reuse) the accelerated core under <FANG_HOME>/accel/cli.
 * Reuses an existing install whose version matches, unless force.
 * @returns {Promise<{ok:boolean, version?:string, cliPath?:string, reused?:boolean, error?:string, output?:string}>}
 */
export async function installAcceleratedCore(options = {}) {
  const {
    fangHome = '', version = DEFAULT_ACCEL_VERSION, force = false,
    spawnImpl = spawn, npmBin = process.env.FANG_NPM_BIN || '',
    confirmOversize = false, promptImpl = null,
    env = process.env, execPath = process.execPath, platform = process.platform, home = os.homedir(),
  } = options
  const layout = acceleratedLayout(fangHome)
  if (!String(fangHome ?? '').trim()) return { ok: false, error: 'fang-home-missing' }
  const currentVersion = installedAcceleratedVersion(fangHome)
  if (!force && currentVersion) {
    const checked = checkCliCandidate(layout.cliPath)
    if (checked.ok && (!version || currentVersion === version)) {
      const budget = await ensureInstallBudget({ sizeBytes: acceleratedInstallSize(fangHome), confirmOversize, promptImpl })
      if (budget.ok !== true) return budget
      const state = writeAcceleratedState(fangHome, {
        version: currentVersion,
        cliPath: checked.cliPath,
        installedAt: readAcceleratedState(fangHome)?.installedAt ?? new Date().toISOString(),
        checkedAt: new Date().toISOString(),
      })
      return { ok: true, version: currentVersion, cliPath: checked.cliPath, reused: true, state, sizeBytes: budget.sizeBytes, limitBytes: budget.limitBytes }
    }
  }
  const npm = resolveNpmInvocation({ npmBin, env, execPath, platform, home })
  if (npm.ok !== true) {
    return { ok: false, error: npm.error, detail: npm.detail, searched: npm.searched }
  }
  fs.mkdirSync(layout.cliDir, { recursive: true })
  const spec = buildInstallCommand({
    cliDir: layout.cliDir,
    version,
    npmBin: npm.command,
    npmArgs: npm.argsPrefix,
  })
  const childEnv = withNodeOnPath({
    ...env,
    npm_config_registry: ACCEL_REGISTRY,
    npm_config_replace_registry_host: 'never',
  }, nodeDirForNpm(npm, { platform }), { platform })
  const run = await runOnce(spec, { spawnImpl, env: childEnv, shell: npm.shell })
  if (!run.ok) return { ok: false, error: run.error ?? 'install-failed', output: run.output, detail: run.detail, npm: { source: npm.source, command: npm.command } }
  const installed = installedAcceleratedVersion(fangHome)
  const checked = checkCliCandidate(layout.cliPath)
  if (!installed || !checked.ok) {
    return { ok: false, error: 'install-verify-failed', output: run.output, version: installed, cliPath: checked.ok ? checked.cliPath : null, npm: { source: npm.source, command: npm.command } }
  }
  // 体积门禁：>1 GiB 必须二次确认；未确认时不写 state（视为未安装），文件保留待人工处理。
  const budget = await ensureInstallBudget({ sizeBytes: acceleratedInstallSize(fangHome), confirmOversize, promptImpl })
  if (budget.ok !== true) return { ...budget, output: run.output, attemptedVersion: installed }
  const state = writeAcceleratedState(fangHome, {
    version: installed,
    cliPath: checked.cliPath,
    installedAt: new Date().toISOString(),
    spec: spec.spec,
    registry: ACCEL_REGISTRY,
    npmSource: npm.source,
    sizeBytes: budget.sizeBytes,
    limitBytes: budget.limitBytes,
  })
  return {
    ok: true,
    version: installed,
    cliPath: checked.cliPath,
    reused: false,
    state,
    output: run.output,
    sizeBytes: budget.sizeBytes,
    limitBytes: budget.limitBytes,
    npm: { source: npm.source, command: npm.command, registry: ACCEL_REGISTRY },
  }
}
