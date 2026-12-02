// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  pruneStockCoreModules,
  scanStockCoreScope,
  STOCK_CORE_KEEP,
} from '../src/lib/stock-core.mjs'

function tempRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'fang-stock-core-'))
}

function writePackage(root, name, version) {
  const dir = path.join(root, ...name.split('/'))
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name, version }, null, 2))
  fs.writeFileSync(path.join(dir, 'index.js'), 'export default 1\n')
}

function linkDir(target, link) {
  fs.mkdirSync(path.dirname(link), { recursive: true })
  fs.symlinkSync(target, link, process.platform === 'win32' ? 'junction' : 'dir')
}

function lstat(p) {
  try { return fs.lstatSync(p) } catch { return null }
}

test('v3.12.0/EB-38: linked scope is detached and stale core is evicted, shared template stays intact', () => {
  const root = tempRoot()
  try {
    const templateScope = path.join(root, 'merged', '@deepseek-ai')
    writePackage(templateScope, 'dsh-tools', '0.2.1-rc.5')
    writePackage(templateScope, 'dsh-session', '0.2.1-rc.5')
    writePackage(templateScope, 'dsh-subagent-claude-code', '0.2.1-rc.5')
    writePackage(templateScope, 'dsh-extra', '0.2.1-rc.5')
    const profile = path.join(root, 'runtime', 'profiles', 'essence-runtime')
    fs.mkdirSync(path.join(profile, 'node_modules'), { recursive: true })
    const scope = path.join(profile, 'node_modules', '@deepseek-ai')
    linkDir(templateScope, scope)

    const result = pruneStockCoreModules(profile, { hostVersion: '0.2.2-rc.5' })

    assert.equal(result.ok, true)
    assert.equal(result.changed, true)
    assert.equal(lstat(scope).isSymbolicLink(), false, 'scope must become a real directory')
    assert.equal(fs.existsSync(path.join(scope, 'dsh-tools')), false, 'stale core removed from profile')
    assert.equal(fs.existsSync(path.join(scope, 'dsh-session')), false, 'stale session removed from profile')
    assert.equal(fs.existsSync(path.join(scope, 'dsh-subagent-claude-code')), true, 'local provider preserved')
    assert.equal(fs.existsSync(path.join(scope, 'dsh-extra')), true, 'non-core package preserved')
    assert.equal(fs.existsSync(path.join(templateScope, 'dsh-tools', 'package.json')), true, 'template untouched')
    assert.equal(fs.existsSync(path.join(templateScope, 'dsh-session', 'package.json')), true, 'template session untouched')
    assert.deepEqual(result.removed.map((item) => item.short).sort(), ['dsh-session', 'dsh-tools'])
    assert.equal(fs.existsSync(path.join(result.archive, 'removed.json')), true, 'archive evidence written')
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.12.0/EB-38: matching host generation keeps core packages', () => {
  const root = tempRoot()
  try {
    const templateScope = path.join(root, 'merged', '@deepseek-ai')
    writePackage(templateScope, 'dsh-tools', '0.2.2-rc.5')
    const profile = path.join(root, 'profile')
    fs.mkdirSync(path.join(profile, 'node_modules'), { recursive: true })
    const scope = path.join(profile, 'node_modules', '@deepseek-ai')
    linkDir(templateScope, scope)

    const result = pruneStockCoreModules(profile, { hostVersion: '0.2.2-rc.5' })
    assert.equal(result.ok, true)
    assert.equal(result.changed, true, 'scope was detached but nothing evicted')
    assert.equal(result.removed.length, 0)
    assert.equal(fs.existsSync(path.join(scope, 'dsh-tools', 'package.json')), true)
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.12.0/EB-38: a real stale core directory is archived, not deleted', () => {
  const root = tempRoot()
  try {
    const profile = path.join(root, 'profile')
    const scope = path.join(profile, 'node_modules', '@deepseek-ai')
    writePackage(scope, 'dsh-tools', '0.2.1-rc.5')
    writePackage(scope, 'dsh-subagent-codex', '0.2.1-rc.5')

    const result = pruneStockCoreModules(profile, { hostVersion: '0.2.2-rc.5' })
    assert.equal(result.ok, true)
    assert.equal(result.removed.length, 1)
    assert.equal(result.removed[0].archived, true)
    assert.equal(fs.existsSync(path.join(scope, 'dsh-tools')), false)
    assert.equal(fs.existsSync(path.join(result.archive, 'dsh-tools', 'package.json')), true)
    assert.equal(fs.existsSync(path.join(scope, 'dsh-subagent-codex', 'package.json')), true)
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.12.0/EB-38: no host version means no mutation', () => {
  const root = tempRoot()
  try {
    const profile = path.join(root, 'profile')
    const scope = path.join(profile, 'node_modules', '@deepseek-ai')
    writePackage(scope, 'dsh-tools', '0.2.1-rc.5')
    const result = pruneStockCoreModules(profile, { hostVersion: '' })
    assert.equal(result.ok, false)
    assert.equal(result.skipped, 'host-version-unknown')
    assert.equal(fs.existsSync(path.join(scope, 'dsh-tools', 'package.json')), true)
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.12.0/EB-38: scan reports core skew but never reports providers as stale', () => {
  const root = tempRoot()
  try {
    const profile = path.join(root, 'profile')
    const scope = path.join(profile, 'node_modules', '@deepseek-ai')
    writePackage(scope, 'dsh-tools', '0.2.1-rc.5')
    writePackage(scope, 'dsh-subagent-claude-code', '0.2.1-rc.5')
    const scan = scanStockCoreScope(profile, { hostVersion: '0.2.2-rc.5' })
    assert.equal(scan.ok, true)
    assert.deepEqual(scan.stale.map((item) => item.short), ['dsh-tools'])
    assert.equal(scan.packages.find((item) => item.short === 'dsh-subagent-claude-code').kept, true)
    assert.deepEqual([...STOCK_CORE_KEEP].sort(), ['dsh-subagent-claude-code', 'dsh-subagent-codex'])
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})


