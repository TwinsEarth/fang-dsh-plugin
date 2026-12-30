// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { _internals } from '../src/plugins/forker.mjs'

function tempRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'fang-forker-compat-'))
}

function writePackage(root, name, pkg = {}) {
  const dir = path.join(root, ...name.split('/'))
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0', ...pkg }, null, 2))
}

function writeProfile(root, bundles) {
  const profile = path.join(root, 'profile')
  fs.mkdirSync(profile, { recursive: true })
  fs.writeFileSync(path.join(profile, 'package.json'), JSON.stringify({ dsh: { profile: { bundles } } }, null, 2))
  return profile
}

function writePatch(profile, entries) {
  fs.writeFileSync(path.join(profile, 'cordis.patch.yml'), JSON.stringify(entries, null, 2))
  return path.join(profile, 'cordis.patch.yml')
}

test('v3.10.2: accelerated fork remaps bundle and patch names, drops incompatible rows', () => {
  const root = tempRoot()
  try {
    writePackage(root, '@twinsearth/dsh-base')
    writePackage(root, '@twinsearth/dsh-web-app')
    writePackage(root, '@twinsearth/dsh-client-ui-settings-general')
    writePackage(root, '@twinsearth/dsh-fang-node-compat')
    writePackage(root, '@twinsearth/dsh-experimental-auto-review')
    writePackage(root, '@twinsearth/dsh-im2a-plugin', { engines: { dsh: '0.2.2-rc.5' } })
    writePackage(root, '@twinsearth/fang-dsh-plugin')
    const profile = writeProfile(root, [
      '@deepseek-ai/dsh-base',
      '@deepseek-ai/dsh-web-app',
      '@deepseek-ai/dsh-experimental-auto-review',
      '@twinsearth/dsh-im2a-plugin',
      '@twinsearth/fang-dsh-plugin',
    ])
    writePatch(profile, [
      { id: 'ui-settings-general', name: '@deepseek-ai/dsh-client-ui-settings-general', config: { welcomeNoticeVersion: 'x' } },
      { id: 'im2a', name: '@twinsearth/dsh-im2a-plugin' },
      { id: 'compat', name: '@twinsearth/dsh-fang-node-compat' },
      { id: 'disabled-only', disabled: true },
    ])
    const result = _internals.applyForkProfileCompatibility(profile, {
      roots: [root],
      dshVersion: '3.5.0',
      coreScope: '@twinsearth',
    })
    assert.equal(result.ok, true)
    assert.deepEqual(result.kept, [
      '@twinsearth/dsh-base',
      '@twinsearth/dsh-web-app',
      '@twinsearth/dsh-experimental-auto-review',
      '@twinsearth/fang-dsh-plugin',
    ])
    assert.deepEqual(result.dropped.map((item) => item.name), ['@twinsearth/dsh-im2a-plugin'])
    const patch = JSON.parse(fs.readFileSync(path.join(profile, 'cordis.patch.yml'), 'utf8'))
    assert.deepEqual(patch.map((entry) => entry.name ?? entry.id), [
      '@twinsearth/dsh-client-ui-settings-general',
      '@twinsearth/dsh-fang-node-compat',
      'disabled-only',
    ])
    assert.equal(result.patchDropped.length, 1)
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.10.2: stock fork keeps third-party packages under their installed scope', () => {
  const root = tempRoot()
  try {
    writePackage(root, '@twinsearth/fang-dsh-plugin')
    const profile = writeProfile(root, ['@twinsearth/fang-dsh-plugin'])
    const result = _internals.applyForkProfileCompatibility(profile, {
      roots: [root],
      dshVersion: '3.5.0',
      coreScope: '@deepseek-ai',
    })
    assert.deepEqual(result.kept, ['@twinsearth/fang-dsh-plugin'])
    assert.equal(result.dropped.length, 0)
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.10.2: stock fork keeps official stock names even when accelerated packages are present', () => {
  const root = tempRoot()
  try {
    writePackage(root, '@twinsearth/dsh-base')
    writePackage(root, '@twinsearth/dsh-web-app')
    writePackage(root, '@twinsearth/dsh-client-ui-settings-general')
    const profile = writeProfile(root, ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app'])
    writePatch(profile, [
      { id: 'ui-settings-general', name: '@twinsearth/dsh-client-ui-settings-general' },
      { id: 'exp', name: '@deepseek-ai/dsh-experimental-auto-review' },
    ])
    const result = _internals.applyForkProfileCompatibility(profile, {
      roots: [root],
      dshVersion: '3.5.0',
      coreScope: '@deepseek-ai',
    })
    assert.equal(result.ok, true)
    assert.deepEqual(result.kept, ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app'])
    const patch = JSON.parse(fs.readFileSync(path.join(profile, 'cordis.patch.yml'), 'utf8'))
    assert.equal(patch[0].name, '@deepseek-ai/dsh-client-ui-settings-general')
    assert.equal(patch[1].name, '@deepseek-ai/dsh-experimental-auto-review')
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('2026-12-30: healIgnoredProfileModules restores pnpm .ignored packages and links missing template packages', () => {
  const root = tempRoot()
  try {
    const profile = path.join(root, 'profile')
    const modules = path.join(profile, 'node_modules')
    writePackage(path.join(modules, '.ignored'), '@twinsearth/ai-prison-dsh-plugin')
    writePackage(path.join(modules, '.ignored'), 'dshmarket')
    const templateModules = path.join(root, 'template', 'node_modules')
    writePackage(templateModules, '@twinsearth/w2m-dsh-plugin')
    writePackage(templateModules, '@deepseek-ai/dsh-agentos-bundle')
    const result = _internals.healIgnoredProfileModules(profile, { sourceModulesDirs: [templateModules] })
    assert.equal(result.ok, true)
    assert.ok(result.restored.includes('@twinsearth/ai-prison-dsh-plugin'))
    assert.ok(result.restored.includes('dshmarket'))
    assert.ok(result.linked.includes('@twinsearth/w2m-dsh-plugin'))
    assert.ok(result.linked.includes('@deepseek-ai/dsh-agentos-bundle'))
    assert.ok(fs.existsSync(path.join(modules, '@twinsearth/ai-prison-dsh-plugin/package.json')))
    assert.ok(fs.existsSync(path.join(modules, 'dshmarket/package.json')))
    assert.ok(fs.existsSync(path.join(modules, '@twinsearth/w2m-dsh-plugin/package.json')))
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('2026-12-30: ensureForkPnpmConfig writes hoisted workspace, npmrc and modules manifest for fork', () => {
  const root = tempRoot()
  try {
    const profile = path.join(root, 'profile')
    const modules = path.join(profile, 'node_modules')
    fs.mkdirSync(modules, { recursive: true })
    const templateModules = path.join(root, 'template', 'node_modules')
    fs.mkdirSync(templateModules, { recursive: true })
    fs.writeFileSync(path.join(templateModules, '.modules.yaml'), JSON.stringify({
      nodeLinker: 'hoisted', storeDir: path.join(root, 'store'), virtualStoreDir: path.join(templateModules, '.pnpm'), packageManager: 'pnpm@11.0.0',
    }))
    const result = _internals.ensureForkPnpmConfig(profile, { sourceModulesDirs: [templateModules] })
    assert.equal(result.ok, true)
    const ws = fs.readFileSync(path.join(profile, 'pnpm-workspace.yaml'), 'utf8')
    assert.match(ws, /nodeLinker: hoisted/)
    assert.match(ws, /autoInstallPeers: false/)
    assert.match(fs.readFileSync(path.join(profile, '.npmrc'), 'utf8'), /store-dir=/)
    const manifest = JSON.parse(fs.readFileSync(path.join(modules, '.modules.yaml'), 'utf8'))
    assert.equal(manifest.virtualStoreDir, path.join(modules, '.pnpm'))
    assert.equal(manifest.storeDir, path.join(root, 'store'))
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('2026-12-30: applyForkExperimentalSurface drops retired bundles, cleans official-exp rows and disables migrated ui-cua', () => {
  const root = tempRoot()
  try {
    writePackage(root, '@deepseek-ai/dsh-base')
    writePackage(root, '@deepseek-ai/dsh-timeline')
    writePackage(root, '@twinsearth/fang-dsh-plugin')
    const profile = writeProfile(root, [
      '@deepseek-ai/dsh-base',
      '@deepseek-ai/dsh-cua-bundle',
      '@deepseek-ai/dsh-personalized-recommendations',
      '@twinsearth/fang-dsh-plugin',
    ])
    writePatch(profile, [
      { id: 'ui-chat', name: '@deepseek-ai/dsh-client-ui-chat', disabled: false },
      { id: 'official-exp-cua', name: '@deepseek-ai/dsh-cua-bundle', disabled: false },
      { id: 'official-exp-old', name: '@deepseek-ai/dsh-experimental-voice-input-bundle', disabled: false },
      { id: 'ui-cua', name: '@deepseek-ai/dsh-cua', config: { enabled: true } },
    ])
    const result = _internals.applyForkExperimentalSurface(profile, { roots: [root], coreScope: '@deepseek-ai', dshVersion: '0.4.0-rc.2' })
    assert.equal(result.ok, true)
    const pkg = JSON.parse(fs.readFileSync(path.join(profile, 'package.json'), 'utf8'))
    assert.ok(!pkg.dsh.profile.bundles.includes('@deepseek-ai/dsh-cua-bundle'))
    assert.ok(!pkg.dsh.profile.bundles.includes('@deepseek-ai/dsh-personalized-recommendations'))
    assert.ok(pkg.dsh.profile.bundles.includes('@deepseek-ai/dsh-timeline'))
    const patch = JSON.parse(fs.readFileSync(path.join(profile, 'cordis.patch.yml'), 'utf8'))
    assert.ok(patch.some((entry) => entry.id === 'ui-chat'))
    assert.ok(patch.some((entry) => entry.name === '@deepseek-ai/dsh-timeline'))
    assert.ok(!patch.some((entry) => entry.name === '@deepseek-ai/dsh-cua-bundle'))
    assert.ok(!patch.some((entry) => entry.name === '@deepseek-ai/dsh-experimental-voice-input-bundle'))
    const uiCua = patch.find((entry) => entry.id === 'ui-cua')
    assert.equal(uiCua.config.enabled, false)
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})
