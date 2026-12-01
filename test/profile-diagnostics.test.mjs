// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { findAliasStubs, inspectSubagentCompat } from '../tools/release/profile-diagnostics.mjs'

function temp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix))
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`)
}

function profileWith(packages) {
  const root = temp('fang-diag-')
  for (const [name, meta] of Object.entries(packages)) writeJson(path.join(root, 'node_modules', ...name.split('/'), 'package.json'), meta)
  return root
}

test('findAliasStubs: only 0.0.0-fang-alias packages are reported', () => {
  const root = profileWith({
    '@deepseek-ai/dsh-llm': { name: '@deepseek-ai/dsh-llm', version: '0.0.0-fang-alias' },
    '@deepseek-ai/cosmokit': { name: 'cosmokit', version: '1.0.0' },
  })
  const found = findAliasStubs(root)
  assert.equal(found.count, 1)
  assert.deepEqual(found.names, ['dsh-llm'])
})

test('inspectSubagentCompat: 0.2.1-rc.5 on 0.2.2-rc.5 is incompatible and recommends the matching set', () => {
  const root = profileWith({ '@deepseek-ai/dsh-tool-subagent': { name: '@deepseek-ai/dsh-tool-subagent', version: '0.2.1-rc.5' } })
  const out = inspectSubagentCompat({ profileDir: root })
  assert.equal(out.installed, true)
  assert.equal(out.compatible, false)
  assert.equal(out.inferred, true)
  assert.equal(out.coreVersion, '0.2.2-rc.5')
  assert.match(out.command, /dsh-tool-subagent@0\.2\.2-rc\.5/)
  assert.match(out.command, /dsh-subagent-claude-code@0\.2\.2-rc\.5/)
  assert.match(out.command, /dsh-subagent-codex@0\.2\.2-rc\.5/)
})

test('inspectSubagentCompat: an explicit 0.2.2 core passes a 0.2.2 tool', () => {
  const root = profileWith({ '@deepseek-ai/dsh-tool-subagent': { name: '@deepseek-ai/dsh-tool-subagent', version: '0.2.2-rc.5' } })
  const out = inspectSubagentCompat({ profileDir: root, coreVersion: '0.2.2-rc.5' })
  assert.equal(out.compatible, true)
  assert.equal(out.command, '')
})

test('inspectSubagentCompat: an explicit generation mismatch is reported without inference', () => {
  const root = profileWith({ '@deepseek-ai/dsh-tool-subagent': { name: '@deepseek-ai/dsh-tool-subagent', version: '0.2.3-rc.1' } })
  const out = inspectSubagentCompat({ profileDir: root, coreVersion: '0.2.2-rc.5' })
  assert.equal(out.compatible, false)
  assert.equal(out.inferred, false)
  assert.match(out.reason, /代际不匹配/)
})

test('inspectSubagentCompat: missing tool is silent', () => {
  const root = temp('fang-diag-empty-')
  const out = inspectSubagentCompat({ profileDir: root })
  assert.equal(out.installed, false)
  assert.equal(out.compatible, true)
  assert.equal(out.command, '')
})
