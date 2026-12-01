// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {
  createInstallStats,
  INSTALL_TOKEN_FILE,
  INSTALL_TOKEN_RE,
  resolveInstallIdentity,
} from '../src/lib/install-stats.mjs'

function tmpRoot(prefix = 'fang-install-stats-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix))
}

test('install identity: a token is written once and survives restarts', () => {
  const root = tmpRoot()
  try {
    const first = resolveInstallIdentity({ packageRoot: root, hostname: 'host-a', now: 1000 })
    assert.equal(first.source, 'token')
    assert.equal(first.degraded, false)
    assert.match(first.token, INSTALL_TOKEN_RE)
    assert.equal(fs.existsSync(path.join(root, INSTALL_TOKEN_FILE)), true)

    const second = resolveInstallIdentity({ packageRoot: root, hostname: 'host-a', now: 2000 })
    assert.equal(second.token, first.token)
    assert.equal(second.createdAt, first.createdAt)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('install identity: read-only package root falls back to stable path+host digest', () => {
  const dir = tmpRoot()
  const notADir = path.join(dir, 'package-root-is-a-file')
  fs.writeFileSync(notADir, 'not a directory', 'utf8')
  try {
    const first = resolveInstallIdentity({ packageRoot: notADir, hostname: 'host-b', now: 1000 })
    const second = resolveInstallIdentity({ packageRoot: notADir, hostname: 'host-b', now: 2000 })
    assert.equal(first.source, 'path-host')
    assert.equal(first.degraded, true)
    assert.equal(first.tokenPath, null)
    assert.match(first.token, INSTALL_TOKEN_RE)
    assert.equal(second.token, first.token, 'restart keeps the same fallback identity')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('install client: heartbeat posts the token and stats are cached', async () => {
  const root = tmpRoot()
  const calls = []
  const statsBody = { ok: true, online: 7, sevenDay: 23, history: 41, updatedAt: '2026-12-01T00:00:00.000Z' }
  const fakeFetch = async (url, init = {}) => {
    calls.push({ url, init })
    if (url.endsWith('/v1/lease')) return { ok: true, status: 200, json: async () => ({ ...statsBody, ok: true, newToken: true }) }
    return { ok: true, status: 200, json: async () => statsBody }
  }
  try {
    const client = createInstallStats({
      packageRoot: root, pluginVersion: '3.10.10', leaseUrl: 'http://lease.test',
      heartbeatMs: 60_000, cacheMs: 60_000, timeoutMs: 1000, hostname: 'host-c', fetchImpl: fakeFetch,
    })
    const beat = await client.heartbeat()
    assert.equal(beat.ok, true)
    assert.equal(beat.online, 7)
    assert.equal(calls[0].init.method, 'POST')
    const posted = JSON.parse(calls[0].init.body)
    assert.match(posted.token, INSTALL_TOKEN_RE)
    assert.equal(posted.host, 'host-c')

    const read = await client.stats()
    assert.equal(read.cached, true, 'heartbeat primed the cache')
    assert.equal(read.online, 7)
    assert.equal(calls.length, 1)

    const forced = await client.stats({ force: true })
    assert.equal(forced.online, 7)
    assert.equal(calls[1].url, 'http://lease.test/v1/stats')
    assert.equal(JSON.stringify(client.status()).includes(posted.token), false, 'status never exposes the token')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('install client: disabled mode neither writes a token nor calls the network', async () => {
  const root = tmpRoot()
  let calls = 0
  try {
    const client = createInstallStats({
      packageRoot: root, enabled: false, leaseUrl: 'http://lease.test',
      hostname: 'host-d', fetchImpl: async () => { calls += 1; throw new Error('must-not-fetch') },
    })
    const result = await client.stats()
    assert.equal(result.ok, false)
    assert.equal(result.error, 'install-stats-disabled')
    assert.equal(fs.existsSync(path.join(root, INSTALL_TOKEN_FILE)), false)
    assert.equal(calls, 0)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
