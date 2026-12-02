// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { ALIAS_STUB_VERSION, findAliasStubs, inspectStockCoreSkew, inspectSubagentCompat } from '../tools/release/profile-diagnostics.mjs'

function write(file, text = 'x') {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}

function profile(pkg = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-profile-diagnostics-'))
  write(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2))
  return dir
}

function pkgAt(dir, name, version) {
  write(path.join(dir, 'node_modules', ...name.split('/'), 'package.json'), JSON.stringify({ name, version }))
}

test('findAliasStubs only reports 0.0.0-fang-alias packages', () => {
  const dir = profile()
  pkgAt(dir, '@deepseek-ai/dsh-llm', ALIAS_STUB_VERSION)
  pkgAt(dir, '@deepseek-ai/dsh-session', ALIAS_STUB_VERSION)
  pkgAt(dir, '@deepseek-ai/cosmokit', '1.0.0')
  const found = findAliasStubs(dir)
  assert.deepEqual(found.map((item) => item.name), ['@deepseek-ai/dsh-llm', '@deepseek-ai/dsh-session'])
})

test('inspectSubagentCompat flags 0.2.1 tool against 0.2.2 core and prints upgrade command', () => {
  const dir = profile({
    dependencies: {
      '@deepseek-ai/dsh': '0.2.2-rc.5',
      '@deepseek-ai/dsh-subagent-claude-code': '0.2.1-rc.5',
      '@deepseek-ai/dsh-subagent-codex': '0.2.1-rc.5',
    },
  })
  pkgAt(dir, '@deepseek-ai/dsh', '0.2.2-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-tool-subagent', '0.2.1-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-subagent-claude-code', '0.2.1-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-subagent-codex', '0.2.1-rc.5')
  const out = inspectSubagentCompat(dir)
  assert.equal(out.ok, false)
  assert.equal(out.code, 'subagent-generation-mismatch')
  assert.match(out.detail, /0\.2\.1/)
  assert.match(out.upgrade, /dsh-subagent-claude-code@0\.2\.2-rc\.5/)
  assert.match(out.upgrade, /dsh-subagent-codex@0\.2\.2-rc\.5/)
})

test('inspectSubagentCompat accepts matching 0.2.2 generation', () => {
  const dir = profile({
    dependencies: {
      '@deepseek-ai/dsh': '0.2.2-rc.5',
      '@deepseek-ai/dsh-subagent-claude-code': '0.2.2-rc.5',
    },
  })
  pkgAt(dir, '@deepseek-ai/dsh', '0.2.2-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-tool-subagent', '0.2.2-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-subagent-claude-code', '0.2.2-rc.5')
  const out = inspectSubagentCompat(dir)
  assert.equal(out.ok, true)
  assert.equal(out.code, 'compatible')
})

test('inspectSubagentCompat infers 0.2.2 core for the known stock 0.2.1-rc.5 mismatch', () => {
  const dir = profile({
    dependencies: {
      '@deepseek-ai/dsh-subagent-claude-code': '0.2.1-rc.5',
      '@deepseek-ai/dsh-subagent-codex': '0.2.1-rc.5',
    },
  })
  pkgAt(dir, '@deepseek-ai/dsh-tool-subagent', '0.2.1-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-subagent-claude-code', '0.2.1-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-subagent-codex', '0.2.1-rc.5')
  const out = inspectSubagentCompat(dir)
  assert.equal(out.ok, false)
  assert.equal(out.coreVersion, '0.2.2-rc.5')
  assert.match(out.upgrade, /@0\.2\.2-rc\.5/)
})

test('inspectSubagentCompat stays quiet when subagent packages are absent', () => {
  const dir = profile({ dependencies: { '@deepseek-ai/dsh': '0.2.2-rc.5' } })
  pkgAt(dir, '@deepseek-ai/dsh', '0.2.2-rc.5')
  const out = inspectSubagentCompat(dir)
  assert.equal(out.ok, true)
  assert.equal(out.code, 'not-installed')
})

test('inspectStockCoreSkew reports old core but excludes local subagent providers', () => {
  const dir = profile()
  pkgAt(dir, '@deepseek-ai/dsh-tools', '0.2.1-rc.5')
  pkgAt(dir, '@deepseek-ai/dsh-subagent-claude-code', '0.2.1-rc.5')
  const out = inspectStockCoreSkew(dir, { hostVersion: '0.2.2-rc.5' })
  assert.equal(out.ok, false)
  assert.equal(out.code, 'core-generation-mismatch')
  assert.deepEqual(out.stale.map((item) => item.short), ['dsh-tools'])
  const same = inspectStockCoreSkew(dir, { hostVersion: '0.2.1-rc.5' })
  assert.equal(same.ok, true)
  assert.equal(same.code, 'compatible')
})
