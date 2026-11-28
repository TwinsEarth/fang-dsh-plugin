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
