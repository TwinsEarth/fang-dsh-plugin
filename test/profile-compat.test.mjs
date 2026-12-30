// SPDX-License-Identifier: AGPL-3.0-or-later
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  compareDshVersions,
  normalizeProfileBundles,
  resolveCoreScope,
  resolveDshVersion,
  resolveInstalledPackage,
  satisfiesDshRange,
  scopeVariant,
  stockCoreRoots,
} from '../src/lib/profile-compat.mjs'

function tempRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'fang-profile-compat-'))
}

function writePackage(root, name, pkg = {}) {
  const dir = path.join(root, ...name.split('/'))
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name, version: '1.0.0', ...pkg }, null, 2))
}

test('v3.10.2: scope variants only swap @deepseek-ai and @twinsearth', () => {
  assert.equal(scopeVariant('@deepseek-ai/dsh-base', '@twinsearth'), '@twinsearth/dsh-base')
  assert.equal(scopeVariant('@twinsearth/dsh-web-app', '@deepseek-ai'), '@deepseek-ai/dsh-web-app')
  assert.equal(scopeVariant('@local/dsh-fang', '@twinsearth'), '@local/dsh-fang')
  assert.equal(scopeVariant('dshmarket', '@twinsearth'), 'dshmarket')
})

test('v3.10.2: core scope follows the profile core bundle before module roots', () => {
  const root = tempRoot()
  try {
    const profile = path.join(root, 'profile')
    fs.mkdirSync(profile, { recursive: true })
    fs.writeFileSync(path.join(profile, 'package.json'), JSON.stringify({
      dsh: { profile: { bundles: ['@twinsearth/dsh-base', '@twinsearth/dsh-web-app'] } },
    }))
    writePackage(root, '@deepseek-ai/dsh-base')
    assert.equal(resolveCoreScope({ profileDir: profile, roots: [root] }), '@twinsearth')
    assert.equal(resolveCoreScope({ profileDir: path.join(root, 'empty'), roots: [root] }), '@deepseek-ai')
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.10.2: engines.dsh exact and range checks cover the known incompatible plugins', () => {
  assert.equal(satisfiesDshRange('3.5.0', '0.2.2-rc.5'), false)
  assert.equal(satisfiesDshRange('3.5.0', '>=0.2.0 <0.3.0'), false)
  assert.equal(satisfiesDshRange('3.5.0', '>=3.5.0 <4.0.0'), true)
  assert.equal(satisfiesDshRange('3.5.0', '^3.5.0'), true)
  assert.equal(satisfiesDshRange('3.5.0', '~3.5.0'), true)
  assert.equal(satisfiesDshRange('3.5.0', '3.5.0'), true)
  assert.equal(satisfiesDshRange('3.5.0', '0.2.2-rc.5 || >=3.5.0'), true)
  assert.equal(compareDshVersions('3.5.0', '3.4.9'), 1)
  assert.equal(compareDshVersions('0.2.2-rc.5', '0.2.2'), -1)
})

test('v3.10.2: bundles are remapped to installed scope and engines-incompatible ones are dropped', () => {
  const root = tempRoot()
  try {
    writePackage(root, '@twinsearth/dsh-base')
    writePackage(root, '@twinsearth/dsh-web-app')
    writePackage(root, '@twinsearth/dsh-experimental-auto-review')
    writePackage(root, '@twinsearth/dsh-im2a-plugin', { engines: { dsh: '0.2.2-rc.5' } })
    writePackage(root, '@twinsearth/w2m-dsh-plugin', { engines: { dsh: '>=0.2.0 <0.3.0' } })
    writePackage(root, '@twinsearth/dsh-compatible-plugin', { engines: { dsh: '>=3.0.0 <4.0.0' } })
    writePackage(root, '@twinsearth/fang-dsh-plugin')

    const result = normalizeProfileBundles({
      bundles: [
        '@deepseek-ai/dsh-base',
        '@deepseek-ai/dsh-web-app',
        '@deepseek-ai/dsh-experimental-auto-review',
        '@twinsearth/dsh-im2a-plugin',
        '@twinsearth/w2m-dsh-plugin',
        '@twinsearth/dsh-compatible-plugin',
        '@twinsearth/fang-dsh-plugin',
        '@twinsearth/dsh-cua-bundle',
      ],
      roots: [root],
      dshVersion: '3.5.0',
      coreScope: '@twinsearth',
      trustedNames: ['@deepseek-ai/dsh-experimental-auto-review'],
    })
    assert.deepEqual(result.kept, [
      '@twinsearth/dsh-base',
      '@twinsearth/dsh-web-app',
      '@twinsearth/dsh-experimental-auto-review',
      '@twinsearth/dsh-compatible-plugin',
      '@twinsearth/fang-dsh-plugin',
    ])
    assert.deepEqual(result.dropped.map((item) => item.name), [
      '@twinsearth/dsh-im2a-plugin',
      '@twinsearth/w2m-dsh-plugin',
      '@twinsearth/dsh-cua-bundle',
    ])
    assert.equal(result.dropped[0].reason, 'engines-incompatible')
    assert.equal(result.dropped[2].reason, 'bundle-not-installed')
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.10.2: stock official bundles stay trusted when app.asar hides their manifests', () => {
  const result = normalizeProfileBundles({
    bundles: ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', '@deepseek-ai/dsh-experimental-auto-review'],
    roots: [],
    dshVersion: '3.5.0',
    coreScope: '@deepseek-ai',
    trustedNames: ['@deepseek-ai/dsh-experimental-auto-review'],
  })
  assert.deepEqual(result.kept, [
    '@deepseek-ai/dsh-base',
    '@deepseek-ai/dsh-web-app',
    '@deepseek-ai/dsh-experimental-auto-review',
  ])
  assert.equal(result.dropped.length, 0)
})

test('v3.10.2: a stock profile never resolves official bundles from the accelerated scope', () => {
  const root = tempRoot()
  try {
    writePackage(root, '@twinsearth/dsh-base')
    writePackage(root, '@twinsearth/dsh-web-app')
    writePackage(root, '@twinsearth/dsh-experimental-auto-review')
    const result = normalizeProfileBundles({
      bundles: ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', '@deepseek-ai/dsh-experimental-auto-review'],
      roots: [root],
      dshVersion: '3.5.0',
      coreScope: '@deepseek-ai',
      trustedNames: ['@deepseek-ai/dsh-experimental-auto-review'],
    })
    assert.deepEqual(result.kept, [
      '@deepseek-ai/dsh-base',
      '@deepseek-ai/dsh-web-app',
      '@deepseek-ai/dsh-experimental-auto-review',
    ])
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.10.2: preferred scope never cross-resolves a different core package', () => {
  const root = tempRoot()
  try {
    writePackage(root, '@twinsearth/dsh-client-ui-settings-general')
    assert.equal(resolveInstalledPackage('@deepseek-ai/dsh-client-ui-settings-general', [root], { preferScope: '@deepseek-ai' }), null)
    assert.equal(resolveInstalledPackage('@deepseek-ai/dsh-client-ui-settings-general', [root], { preferScope: '@twinsearth' })?.name, '@twinsearth/dsh-client-ui-settings-general')
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.10.2: runtime version comes from DSH_VERSION or the installed dsh package', () => {
  const root = tempRoot()
  try {
    assert.equal(resolveDshVersion({ roots: [root], env: { DSH_VERSION: '3.5.0' } }), '3.5.0')
    writePackage(root, '@twinsearth/dsh', { version: '3.6.1' })
    assert.equal(resolveDshVersion({ roots: [root], env: {} }), '3.6.1')
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('v3.12.0/EB-39: version resolves from the stock app.asar through the CLI path', () => {
  const root = tempRoot()
  try {
    const resources = path.join(root, 'resources')
    const cli = path.join(resources, 'runtime', 'cli', 'bin', 'dsh')
    fs.mkdirSync(path.dirname(cli), { recursive: true })
    fs.writeFileSync(cli, '')
    const appModules = path.join(resources, 'app.asar', 'dsh', 'node_modules')
    writePackage(appModules, '@deepseek-ai/dsh-base', { version: '0.2.2-rc.5' })
    assert.equal(stockCoreRoots({ cliPath: cli, env: {} }).includes(appModules), true)
    assert.equal(resolveDshVersion({ roots: [], cliPath: cli, env: {} }), '0.2.2-rc.5')
    assert.equal(resolveDshVersion({ roots: [], cliPath: cli, env: { DSH_VERSION: '0.2.3-alpha.3' } }), '0.2.3-alpha.3')
  } finally { fs.rmSync(root, { recursive: true, force: true }) }
})

test('2026-12-30: stockCoreRoots includes app.asar root node_modules for dsh-agentos-bundle', () => {
  const resources = '/opt/TwinsEarth Harness.app/Contents/Resources'
  const roots = stockCoreRoots({ env: { DSH_RESOURCES_PATH: resources } })
  assert.ok(roots.includes(path.join(resources, 'app.asar', 'dsh', 'node_modules')))
  assert.ok(roots.includes(path.join(resources, 'app.asar', 'node_modules')))
})
