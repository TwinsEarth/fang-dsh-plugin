// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { applyForkStagedLoadingSurface, buildStagedLoadingConfig } from '../src/plugins/forker.mjs'

function writeFile(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text, 'utf8')
}

function writeBundle(profileDir, bundleName, names, clientNames = []) {
  const patch = names.map(name => `    - id: ${name}\n      name: '${name}'\n`).join('')
  writeFile(path.join(profileDir, 'node_modules', bundleName, 'cordis.patch.yml'), patch)
  for (const name of clientNames) {
    writeFile(path.join(profileDir, 'node_modules', name, 'package.json'), JSON.stringify({
      name,
      dsh: { client: { platform: 'web' } },
    }))
  }
}

test('staged loading groups Fang, experimental and third-party client packages without server rows', () => {
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-staged-'))
  try {
    writeBundle(profileDir, '@twinsearth/fang-dsh-plugin',
      ['@twinsearth/fang-dsh-plugin', '@twinsearth/fang-dsh-plugin/forker', '@twinsearth/dsh-fang-web-entry'],
      ['@twinsearth/fang-dsh-plugin', '@twinsearth/dsh-fang-web-entry'])
    writeBundle(profileDir, '@twinsearth/dsh-experimental-plugin-market-bundle',
      ['@twinsearth/dsh-plugin-market', '@twinsearth/dsh-client-ui-plugin-market'],
      ['@twinsearth/dsh-client-ui-plugin-market'])
    writeBundle(profileDir, 'dshmarket', ['dshmarket'], ['dshmarket'])
    writeFile(path.join(profileDir, 'package.json'), JSON.stringify({ name: 'fixture-profile' }))
    writeFile(path.join(profileDir, 'cordis.patch.yml'), JSON.stringify([
      { id: 'existing', name: '@twinsearth/dsh-client-ui-theme' },
      { id: 'modules', config: { keep: true } },
    ]))

    const built = buildStagedLoadingConfig(profileDir)
    assert.deepEqual(built.counts, [4, 2, 1])
    assert.equal(built.stages[0].delayMs, 30000)
    assert.equal(built.stages[1].delayMs, 60000)
    assert.equal(built.stages[2].delayMs, 100000)
    assert.ok(built.stages[0].packages.includes('@twinsearth/fang-dsh-plugin'))
    assert.ok(!built.stages[0].packages.includes('@twinsearth/fang-dsh-plugin/forker'))
    assert.ok(built.stages[1].packages.includes('@twinsearth/dsh-client-ui-plugin-market'))
    assert.ok(!built.stages[1].packages.includes('@twinsearth/dsh-plugin-market'))
    assert.ok(built.stages[2].packages.includes('dshmarket'))

    const applied = applyForkStagedLoadingSurface(profileDir)
    assert.equal(applied.ok, true)
    assert.equal(applied.modulesRepaired, false)
    const entries = JSON.parse(fs.readFileSync(path.join(profileDir, 'cordis.patch.yml'), 'utf8'))
    assert.equal(entries.filter(entry => entry.id === 'modules').length, 1)
    const modules = entries.find(entry => entry.id === 'modules')
    assert.equal(modules.config.keep, true)
    assert.deepEqual(modules.config.stagedLoading.map(stage => stage.delayMs), [30000, 60000, 100000])
    assert.ok(entries.some(entry => entry.id === 'existing'))
  } finally {
    fs.rmSync(profileDir, { recursive: true, force: true })
  }
})

// v3.13.3：历史 profile 捕获可能带着 modules 的 disabled:true，被原样重放就会得到
// 只有 2,877 字节裸壳的 index —— 没有 __ModuleLoader__，前端必然红屏。
test('applyForkStagedLoadingSurface repairs a disabled modules row instead of replaying it', () => {
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-staged-repair-'))
  try {
    writeBundle(profileDir, '@twinsearth/fang-dsh-plugin',
      ['@twinsearth/fang-dsh-plugin'],
      ['@twinsearth/fang-dsh-plugin'])
    writeFile(path.join(profileDir, 'package.json'), JSON.stringify({ name: 'fixture-profile' }))
    writeFile(path.join(profileDir, 'cordis.patch.yml'), JSON.stringify([
      { id: 'existing', name: '@twinsearth/dsh-client-ui-theme' },
      { id: 'modules', config: { stagedLoading: [{ delayMs: 1, packages: ['old'] }] }, disabled: true },
      { id: 'other', disabled: true },
    ]))

    const applied = applyForkStagedLoadingSurface(profileDir)
    assert.equal(applied.ok, true)
    assert.equal(applied.modulesRepaired, true)

    const entries = JSON.parse(fs.readFileSync(path.join(profileDir, 'cordis.patch.yml'), 'utf8'))
    const modules = entries.find(entry => entry.id === 'modules')
    assert.equal(modules.disabled, false, 'modules must be enabled: a disabled row ships a bare index')
    assert.deepEqual(modules.config.stagedLoading, applied.stagedLoading.stages)
    assert.equal(entries.find(entry => entry.id === 'other').disabled, true, 'unrelated rows stay untouched')
    assert.ok(entries.some(entry => entry.id === 'existing'))
  } finally {
    fs.rmSync(profileDir, { recursive: true, force: true })
  }
})

test('applyForkStagedLoadingSurface repairs modules even when no stage bundles resolve', () => {
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-staged-empty-'))
  try {
    writeFile(path.join(profileDir, 'package.json'), JSON.stringify({ name: 'fixture-profile' }))
    writeFile(path.join(profileDir, 'cordis.patch.yml'), JSON.stringify([
      { id: 'modules', config: { keep: true }, disabled: true },
    ]))

    const applied = applyForkStagedLoadingSurface(profileDir)
    assert.equal(applied.ok, true)
    assert.equal(applied.skipped, 'no-stage-packages')
    assert.equal(applied.modulesRepaired, true)

    const entries = JSON.parse(fs.readFileSync(path.join(profileDir, 'cordis.patch.yml'), 'utf8'))
    const modules = entries.find(entry => entry.id === 'modules')
    assert.equal(modules.disabled, false)
    assert.equal(modules.config.keep, true, 'repair must not drop the existing config')
  } finally {
    fs.rmSync(profileDir, { recursive: true, force: true })
  }
})
