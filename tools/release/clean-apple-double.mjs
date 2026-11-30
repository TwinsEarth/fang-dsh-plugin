// SPDX-License-Identifier: AGPL-3.0-or-later
// Find and remove macOS AppleDouble / Finder sidecars from a plugin tree.
// They are metadata forks, never part of the plugin. `npm pack` must not ship
// them; `prepack` cleans the source tree before the tarball is assembled, while
// user installs run no lifecycle scripts. `fangctl appledouble` reuses the
// finder/quarantine helpers for an already-installed profile.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SKIP_DIRS = new Set(['node_modules', '.git', '.hg', '.svn', 'dist', 'archive', 'scratch', '.cache', 'coverage', '.fang-quarantine'])

export function isAppleDoubleName(name) {
  return name === '.DS_Store' || name.startsWith('._')
}

/**
 * List AppleDouble / Finder sidecars under `rootDir`.
 * Symlinks are never followed or removed; only regular files inside the root
 * are returned. Paths are relative to `rootDir` (native separators).
 * @returns {{path:string, bytes:number}[]}
 */
export function findAppleDouble(rootDir) {
  const root = path.resolve(rootDir)
  if (!fs.existsSync(root)) return []
  const found = []
  const walk = (dir) => {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name)
      if (entry.isSymbolicLink()) continue
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full)
        continue
      }
      if (!entry.isFile() || !isAppleDoubleName(entry.name)) continue
      let bytes = 0
      try { bytes = fs.statSync(full).size } catch { /* keep 0 */ }
      found.push({ path: path.relative(root, full), bytes })
    }
  }
  walk(root)
  return found.sort((a, b) => a.path.localeCompare(b.path))
}

/**
 * Move AppleDouble / Finder sidecars under `rootDir` into `destRoot`,
 * preserving relative paths. The destination is a reversible quarantine:
 * nothing is deleted, so the operator can inspect or restore the files.
 * @returns {{found:number, moved:{path:string, bytes:number}[], failed:{path:string, error:string}[], destRoot:string}}
 */
export function quarantineAppleDouble(rootDir, destRoot) {
  const root = path.resolve(rootDir)
  const dest = path.resolve(destRoot)
  const found = findAppleDouble(root)
  const moved = []
  const failed = []
  for (const item of found) {
    const src = path.join(root, item.path)
    const dst = path.join(dest, item.path)
    try {
      fs.mkdirSync(path.dirname(dst), { recursive: true })
      fs.rmSync(dst, { force: true })
      try {
        fs.renameSync(src, dst)
      } catch {
        // Different volume (for example profile on C:, quarantine on D:).
        fs.copyFileSync(src, dst)
        fs.unlinkSync(src)
      }
      moved.push(item)
    } catch (error) {
      failed.push({ path: item.path, error: String(error?.message ?? error) })
    }
  }
  return { found: found.length, moved, failed, destRoot: dest }
}

/**
 * Recursively remove AppleDouble sidecars under `rootDir`.
 * Kept for the prepack hook; profile repair should use quarantineAppleDouble.
 */
export function cleanAppleDouble(rootDir) {
  const root = path.resolve(rootDir)
  const removed = []
  for (const item of findAppleDouble(root)) {
    try {
      fs.rmSync(path.join(root, item.path), { force: true })
      removed.push(item.path)
    } catch {
      // Best effort: a locked sidecar must not fail the install.
    }
  }
  return removed
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
  const removed = cleanAppleDouble(packageRoot)
  for (const name of removed) console.log(`removed AppleDouble sidecar: ${name}`)
  console.log(`cleaned ${removed.length} AppleDouble sidecar(s)`)
}
