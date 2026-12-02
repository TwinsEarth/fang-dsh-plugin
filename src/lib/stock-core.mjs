// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
//
// Stock-core hygiene for fork profiles (EB-38).
//
// A stock DSH installation keeps its authoritative `@deepseek-ai/*` packages inside
// `app.asar`. A fork profile is allowed to resolve its own copies first, but when a
// profile (or an essence merged template it links to) carries an older generation,
// those copies shadow the application core. The failure is not a load error: the older
// `include:session` / `include:agent` rows are disabled, so required consumers such as
// `agent-loop` and `tool-executor-native` stay pending and DSH aborts startup.
//
// This module never deletes through a directory link. It materializes the linked
// `@deepseek-ai` scope first, then evicts only packages whose version differs from the
// host core, keeping the optional subagent providers that stock app.asar does not ship.
import fs from 'node:fs'
import path from 'node:path'

import { copyTree, ensureDir, exists, materializeDirectoryLink, readJson, removeTree, writeJsonAtomic } from '../kernel/fsx.mjs'
import { compareDshVersions } from './profile-compat.mjs'

/** Local-only providers: app.asar does not ship them, so never evict them as core skew. */
export const STOCK_CORE_KEEP = Object.freeze([
  'dsh-subagent-claude-code',
  'dsh-subagent-codex',
])

/**
 * DSH core packages that stock app.asar owns. Kept explicit so a user-installed
 * `@deepseek-ai/<plugin>` package is never evicted just because its version differs.
 * Matches the 29-package generation observed on macOS (EB-38).
 */
export const STOCK_CORE_PACKAGES = Object.freeze([
  'cordis',
  'cosmokit',
  'schemastery',
  'dsh-agent',
  'dsh-attachment',
  'dsh-brand',
  'dsh-chunked-list',
  'dsh-fs',
  'dsh-http-proxy',
  'dsh-llm',
  'dsh-ptc-runtime',
  'dsh-sandbox',
  'dsh-sandbox-policy',
  'dsh-scope',
  'dsh-sdk-protocol',
  'dsh-session',
  'dsh-session-projection',
  'dsh-subagent',
  'dsh-subprocess',
  'dsh-system-prompt',
  'dsh-timeout',
  'dsh-tool-subagent',
  'dsh-tools',
  'dsh-typert-protocol',
  'dsh-user-approval',
  'dsh-util-crypto',
  'dsh-util-time',
  'dsh-util-values',
  'dsh-working-directory',
])

const KEEP = new Set(STOCK_CORE_KEEP)
const CORE = new Set(STOCK_CORE_PACKAGES)

function scopeDir(profileDir) {
  return path.join(String(profileDir ?? ''), 'node_modules', '@deepseek-ai')
}

function packageVersion(dir) {
  const pkg = readJson(path.join(dir, 'package.json'), null)
  return pkg && typeof pkg.version === 'string' ? pkg.version.trim() : ''
}

/**
 * Read the `@deepseek-ai` scope without changing it.
 * @param {string} profileDir Profile directory.
 * @param {{hostVersion?:string}} [options]
 * @returns {{ok:boolean, scope:string, hostVersion:string, packages:Array<{name:string,short:string,version:string,mismatch:boolean,kept:boolean}>, stale:Array<object>, error?:string}}
 */
export function scanStockCoreScope(profileDir, { hostVersion = '' } = {}) {
  const scope = scopeDir(profileDir)
  const host = String(hostVersion ?? '').trim()
  let entries = []
  try {
    entries = fs.readdirSync(scope, { withFileTypes: true })
  } catch (error) {
    return { ok: false, scope, hostVersion: host, packages: [], stale: [], error: 'scope-unreadable', detail: String(error?.message ?? error) }
  }
  const packages = []
  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue
    const short = entry.name
    const version = packageVersion(path.join(scope, short))
    const comparison = host && version
      ? compareDshVersions(version.split('+')[0], host.split('+')[0])
      : null
    const mismatch = comparison !== null && comparison !== 0
    const core = CORE.has(short)
    packages.push({ name: `@deepseek-ai/${short}`, short, version, mismatch, core, kept: KEEP.has(short) })
  }
  packages.sort((a, b) => a.name.localeCompare(b.name))
  return { ok: true, scope, hostVersion: host, packages, stale: packages.filter((pkg) => pkg.mismatch && pkg.core && !pkg.kept) }
}

/**
 * Evict stock core packages that shadow the host generation.
 *
 * A linked scope is first detached into a real directory whose child directories point
 * back at the original targets; evicting then removes only the fork's link, never the
 * shared template. Real package directories are moved into `archiveRoot` when possible.
 *
 * @param {string} profileDir Profile directory.
 * @param {{hostVersion?:string, archiveRoot?:string, keep?:string[]}} [options]
 * @returns {{ok:boolean, changed:boolean, skipped?:string, hostVersion:string, removed:Array<object>, failed:Array<object>, archive:string, materialized?:object, error?:string, detail?:string}}
 */
export function pruneStockCoreModules(profileDir, { hostVersion = '', archiveRoot = '', keep = STOCK_CORE_KEEP } = {}) {
  const profile = path.resolve(String(profileDir ?? ''))
  const host = String(hostVersion ?? '').trim()
  const base = { ok: true, changed: false, hostVersion: host, removed: [], failed: [], archive: '' }
  if (!host) return { ...base, ok: false, skipped: 'host-version-unknown' }
  const scope = scopeDir(profile)
  if (!exists(scope)) return { ...base, skipped: 'scope-missing' }
  const materialized = materializeDirectoryLink(scope, { preserveEntries: true })
  if (materialized.ok !== true) {
    return { ...base, ok: false, error: `scope-materialize-${materialized.error ?? 'failed'}`, detail: materialized.detail ?? '', materialized }
  }
  const keepSet = new Set([...(Array.isArray(keep) ? keep : []), ...STOCK_CORE_KEEP])
  const scan = scanStockCoreScope(profile, { hostVersion: host })
  if (scan.ok !== true) return { ...base, ok: false, error: scan.error, detail: scan.detail ?? '', materialized }
  const stale = scan.packages.filter((pkg) => pkg.mismatch && pkg.core && !keepSet.has(pkg.short))
  if (stale.length === 0) {
    return { ...base, changed: materialized.changed === true, materialized, packages: scan.packages }
  }
  const archive = path.resolve(String(archiveRoot ?? '').trim()
    || path.join(profile, '.fang-core-archive', `${Date.now()}-${process.pid}`))
  const removed = []
  const failed = []
  for (const pkg of stale) {
    const source = path.join(scope, pkg.short)
    const destination = path.join(archive, pkg.short)
    try {
      let link = ''
      try { if (fs.lstatSync(source).isSymbolicLink()) link = fs.readlinkSync(source) } catch { /* not a link */ }
      ensureDir(path.dirname(destination))
      if (link) {
        // A fork's link is the only thing that must disappear; the shared target stays.
        if (!removeTree(source)) throw new Error('link-remove-failed')
        removed.push({ name: pkg.name, short: pkg.short, version: pkg.version, link, archived: false })
        continue
      }
      try {
        fs.renameSync(source, destination)
      } catch {
        copyTree(source, destination)
        if (!removeTree(source)) throw new Error('source-remove-failed')
      }
      removed.push({ name: pkg.name, short: pkg.short, version: pkg.version, archived: true, archivePath: destination })
    } catch (error) {
      failed.push({ name: pkg.name, version: pkg.version, error: String(error?.message ?? error) })
    }
  }
  if (removed.length > 0) {
    writeJsonAtomic(path.join(archive, 'removed.json'), {
      hostVersion: host,
      at: new Date().toISOString(),
      profile,
      removed,
      failed,
    })
  }
  return {
    ...base,
    ok: failed.length === 0,
    changed: removed.length > 0,
    removed,
    failed,
    archive: removed.length > 0 ? archive : '',
    packages: scan.packages,
    materialized,
  }
}
