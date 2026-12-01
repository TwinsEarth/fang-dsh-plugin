// SPDX-License-Identifier: AGPL-3.0-or-later
// POST /fang/api/fork-core: a missing accelerated core is installed only after
// the panel forwards the user's explicit install confirmation.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { makeCtx, makeWebServerStub, makeReq, makeRes, TEST_AUTH_TOKEN } from './helpers.mjs'
import { SERVICE } from '../src/kernel/index.mjs'
import * as orchestrator from '../src/plugins/orchestrator.mjs'

test('POST /fang/api/fork-core: install runs only with install+confirmInstall', async () => {
  const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-fork-core-install-'))
  const webServer = makeWebServerStub()
  let installed = false
  const installs = []
  const forker = {
    coreStatus() {
      return {
        installable: true,
        accelerated: { installed, version: installed ? '3.5.0' : null, searched: [] },
        forks: {},
      }
    },
    async installAccelerated(options = {}) {
      installs.push(options)
      installed = true
      return { ok: true, version: '3.5.0', reused: false }
    },
    status() { return { running: false } },
    list() { return [] },
    async spawn() { throw new Error('no-spawn') },
  }
  const ctx = makeCtx({ services: { [SERVICE.forker]: forker, webServer } })
  try {
    orchestrator.apply(ctx, {
      dataRoot,
      forksRoot: path.join(dataRoot, 'forks'),
      routes: { enabled: true, prefix: '/fang' },
      authToken: TEST_AUTH_TOKEN,
      maxForks: 1,
    })
    const handler = webServer.find('POST', '/fang/api/fork-core').handler

    // No confirmation: keep the fail-closed contract and do not touch npm.
    let res = makeRes()
    await handler(makeReq({ mode: 'accelerated' }, 'POST'), res)
    assert.equal(res.statusCode, 409)
    assert.equal(res.json()?.error, 'accelerated-cli-missing')
    assert.equal(res.json()?.unchanged, true)
    assert.equal(installs.length, 0)
    assert.equal(fs.existsSync(path.join(dataRoot, 'fork-core.json')), false)

    // Install flag without the separate user confirmation is still refused.
    res = makeRes()
    await handler(makeReq({ mode: 'accelerated', install: true }, 'POST'), res)
    assert.equal(res.statusCode, 409)
    assert.equal(installs.length, 0)

    // Explicit confirmation: install, verify, then persist the accelerated mode.
    res = makeRes()
    await handler(makeReq({ mode: 'accelerated', install: true, confirmInstall: true }, 'POST'), res)
    assert.equal(res.statusCode, 200)
    assert.equal(installs.length, 1)
    assert.equal(res.json()?.mode, 'accelerated')
    assert.equal(res.json()?.accelerated?.installed, true)
    assert.equal(JSON.parse(fs.readFileSync(path.join(dataRoot, 'fork-core.json'), 'utf8')).mode, 'accelerated')

    // A later click no longer reinstalls.
    res = makeRes()
    await handler(makeReq({ mode: 'accelerated' }, 'POST'), res)
    assert.equal(res.statusCode, 200)
    assert.equal(installs.length, 1)
  } finally {
    try { ctx.dispose() } catch { /* ignore */ }
    fs.rmSync(dataRoot, { recursive: true, force: true })
  }
})
