// SPDX-License-Identifier: AGPL-3.0-or-later
// Generic boot-guard coverage for optional child rows that are disabled.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { checkBundleRows } from '../src/lib/boot-guard.mjs'

test('boot-guard skips disabled rows instead of blocking on an optional missing package', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-optional-gate-'))
  const profile = path.join(home, 'profile')
  fs.mkdirSync(profile, { recursive: true })
  fs.writeFileSync(path.join(profile, 'package.json'), JSON.stringify({ name: 'profile', private: true }))
  try {
    const disabledOnly = checkBundleRows([
      { id: 'fang-optional-child', name: '@twinsearth/dsh-fang-optional-child', disabled: true },
    ], { profileDir: profile, ownPackage: '@twinsearth/fang-dsh-plugin' })
    assert.equal(disabledOnly.ok, true, 'a disabled optional row must not block boot')
    assert.equal(disabledOnly.findings.some((finding) => finding.id === 'fang-optional-child'), false)
    assert.equal(disabledOnly.checked, 0)
    const mixed = checkBundleRows([
      { id: 'fang-optional-child', name: '@twinsearth/dsh-fang-optional-child', disabled: true },
      { id: 'fang-good', name: '@twinsearth/fang-dsh-plugin', disabled: false },
    ], { profileDir: profile, ownPackage: '@twinsearth/fang-dsh-plugin' })
    assert.equal(mixed.findings.some((finding) => finding.id === 'fang-optional-child'), false)
    assert.equal(mixed.findings.some((finding) => finding.id === 'fang-good'), true)
  } finally {
    fs.rmSync(home, { recursive: true, force: true })
  }
})
