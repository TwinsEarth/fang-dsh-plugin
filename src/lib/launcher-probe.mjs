// SPDX-License-Identifier: AGPL-3.0-or-later
// src/lib/launcher-probe.mjs — v3.13.4: verify a Windows shell launcher before spawn.
//
// Measured failure (2026-12-06, E:\Weng install): `<root>\resources\runtime\cli\bin\dsh.cmd`
// shipped with the build still points at `..\..\..\..\DeepSeek Harness.exe`, but that install
// renamed the Electron binary to `脚手架+.exe`. Every fork died at cmd.exe with exit code 9009
// and 117 bytes of output ("... is not recognized as an internal or external command") before
// node ever started, i.e. the fork never had a chance to report anything else.
//
// This module keeps the judgement pure and cheap:
//   * parse the `.cmd` body down to the executable token + the args that precede `%*`;
//   * check whether that executable still exists;
//   * when it does not, build a direct host launch (host exe + the same entry args) that
//     needs no shell at all.
//
// Nothing here invents an install layout: the install root is derived from the launcher path
// (`<root>\resources\runtime\cli\bin\dsh.cmd`), and the entry args are taken from the
// launcher itself unless it could not be parsed.

import fs from 'node:fs'
import path from 'node:path'

/** A renamed Electron binary is still the host; smaller exes are helpers (uninstall/elevate). */
export const MIN_HOST_EXE_BYTES = 20 * 1024 * 1024
export const DEFAULT_HOST_EXE_NAME = 'DeepSeek Harness.exe'
const SHELL_LAUNCHER = /\.(cmd|bat)$/i
// Lines that never launch the host: `set` assignments, control flow, comments.
const SKIP_LINE = /^(?:@?echo\b|rem\b|::|setlocal\b|endlocal\b|set\s|if\b|for\b|goto\b|call\b|exit\b|chcp\b|title\b|cd\b|pushd\b|popd\b)/i

/** Expand the leading `%~dp0` (launcher directory) of one token and normalize it. */
export function expandLauncherToken(token, launcherDir = '') {
  let value = String(token ?? '').trim()
  if (!value) return ''
  while (/^"|"$/u.test(value)) value = value.slice(1, -1)
  if (/^%~dp0/i.test(value)) value = path.join(String(launcherDir ?? ''), value.slice(5).replace(/^[\\/]+/u, ''))
  if (!value) return ''
  if (!path.isAbsolute(value)) value = path.resolve(String(launcherDir ?? ''), value)
  return path.normalize(value)
}

function splitArgs(text, launcherDir) {
  const out = []
  const re = /"([^"]*)"|(\S+)/gu
  const isPathToken = (token) => /^%~dp0/iu.test(token)
    || /^[A-Za-z]:[\\/]/u.test(token)
    || /^[\\/]/u.test(token)
    || /^\.{1,2}[\\/]/u.test(token)
    || /[\\/]/u.test(token)
  let match = re.exec(String(text ?? ''))
  while (match) {
    const token = (match[1] ?? match[2] ?? '').trim()
    if (token && token !== '%*' && !/^%\*$/u.test(token)) {
      out.push(isPathToken(token) ? expandLauncherToken(token, launcherDir) : token)
    }
    match = re.exec(String(text ?? ''))
  }
  return out
}

/**
 * Extract `{exe, entryArgs}` from a `.cmd` body.
 *
 * Pure. The first non-control line that starts with an executable is the host launch line;
 * everything quoted after the exe and before `%*` belongs to the entry (usually
 * `--expose-internals <app.asar>\...\cli.js`).
 *
 * @param {string} text launcher file body
 * @param {string} [launcherPath] used to resolve `%~dp0`
 * @returns {{exe:string, entryArgs:string[], line:string}}
 */
export function parseLauncherTarget(text, launcherPath = '') {
  const dir = launcherPath ? path.dirname(path.resolve(String(launcherPath))) : ''
  for (const raw of String(text ?? '').split(/\r?\n/u)) {
    const line = raw.trim()
    if (!line || SKIP_LINE.test(line)) continue
    const quoted = /^"([^"]+\.exe)"(.*)$/iu.exec(line)
    const bare = quoted ? null : /^([^\s"]+\.exe)(.*)$/iu.exec(line)
    const match = quoted ?? bare
    if (!match) continue
    const exe = expandLauncherToken(match[1], dir)
    if (!exe) continue
    return { exe, entryArgs: splitArgs(match[2] ?? '', dir), line }
  }
  return { exe: '', entryArgs: [], line: '' }
}

function defaultExists(file) {
  try { return fs.existsSync(file) } catch { return false }
}

function defaultStat(file) {
  try { return fs.statSync(file) } catch { return null }
}

function defaultReaddir(dir) {
  try { return fs.readdirSync(dir) } catch { return [] }
}

/**
 * Inspect a launcher without running it.
 *
 * Returns `ok:true` for anything we cannot judge (not a shell launcher, unreadable, unparsed):
 * an unparsed launcher must keep working exactly as before rather than be replaced by a guess.
 *
 * @param {string} launcherPath
 * @param {{platform?:string, exists?:(file:string)=>boolean, readFile?:(file:string)=>string}} [deps]
 * @returns {{ok:boolean, kind:string, target:string, entryArgs:string[], error?:string}}
 */
export function inspectLauncher(launcherPath, deps = {}) {
  const entry = String(launcherPath ?? '').trim()
  const platform = String(deps.platform ?? process.platform)
  const exists = deps.exists ?? defaultExists
  const readFile = deps.readFile ?? ((file) => fs.readFileSync(file, 'utf8'))
  const empty = { target: '', entryArgs: [] }
  if (!entry || !SHELL_LAUNCHER.test(entry)) return { ok: true, kind: 'not-shell', ...empty }
  if (platform !== 'win32') return { ok: true, kind: 'not-win32', ...empty }
  let text = ''
  try { text = String(readFile(entry) ?? '') } catch { return { ok: true, kind: 'unreadable', ...empty } }
  const parsed = parseLauncherTarget(text, entry)
  if (!parsed.exe) return { ok: true, kind: 'unparsed', ...empty }
  if (exists(parsed.exe)) return { ok: true, kind: 'shell', target: parsed.exe, entryArgs: parsed.entryArgs }
  return { ok: false, kind: 'shell', error: 'launcher-target-missing', target: parsed.exe, entryArgs: parsed.entryArgs }
}

/** Derive `<root>` from `<root>\resources\runtime\cli\bin\dsh.cmd`. */
export function installRootOfLauncher(launcherPath) {
  const launcher = String(launcherPath ?? '').trim()
  if (!launcher) return ''
  return path.resolve(path.dirname(path.resolve(launcher)), '..', '..', '..', '..')
}

/**
 * Pick the Electron host inside an install root: the documented name first, otherwise the
 * largest `*.exe` that is big enough to be the host (uninstall/elevate helpers are tiny).
 */
export function pickHostExe(installRoot, deps = {}) {
  const root = String(installRoot ?? '').trim()
  if (!root) return ''
  const exists = deps.exists ?? defaultExists
  const stat = deps.stat ?? defaultStat
  const readdir = deps.readdir ?? defaultReaddir
  const preferred = path.join(root, DEFAULT_HOST_EXE_NAME)
  if (exists(preferred)) return preferred
  let best = ''
  let bestSize = 0
  for (const name of readdir(root)) {
    if (!/\.exe$/iu.test(String(name))) continue
    if (/^uninstall/iu.test(String(name)) || /elevate/iu.test(String(name))) continue
    const file = path.join(root, String(name))
    const info = stat(file)
    const size = Number(info?.size ?? 0)
    if (!Number.isFinite(size) || size < MIN_HOST_EXE_BYTES || size <= bestSize) continue
    best = file
    bestSize = size
  }
  return best
}

/**
 * Build a shell-free launch for the install that owns `launcherPath`.
 *
 * The entry args come from the launcher itself when they could be parsed — that keeps the
 * `--expose-internals <cli.js>` contract of the exact DSH build instead of hard-coding it.
 *
 * @param {{launcherPath:string, entryArgs?:string[], args?:string[], deps?:object}} options
 * @returns {{ok:true, installRoot:string, hostExe:string, spec:object} | {ok:false, error:string, installRoot?:string}}
 */
export function resolveHostDirectLaunch({ launcherPath = '', entryArgs = [], args = [], deps = {} } = {}) {
  const platform = String(deps.platform ?? process.platform)
  const exists = deps.exists ?? defaultExists
  if (platform !== 'win32') return { ok: false, error: 'unsupported-platform' }
  const launcher = String(launcherPath ?? '').trim()
  if (!launcher) return { ok: false, error: 'no-launcher' }
  const installRoot = installRootOfLauncher(launcher)
  if (!installRoot || !exists(path.join(installRoot, 'resources', 'app.asar'))) {
    return { ok: false, error: 'install-root-missing', installRoot }
  }
  const hostExe = pickHostExe(installRoot, deps)
  if (!hostExe) return { ok: false, error: 'host-exe-missing', installRoot }
  const entry = Array.isArray(entryArgs) && entryArgs.length > 0
    ? entryArgs.map(String)
    : ['--expose-internals', path.join(installRoot, 'resources', 'app.asar', 'dsh', 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'cli.js')]
  return {
    ok: true,
    installRoot,
    hostExe,
    spec: {
      command: hostExe,
      args: [...entry, ...args.map(String)],
      shell: false,
      windowsHide: true,
      nodeScript: false,
      directHost: true,
    },
  }
}
