// SPDX-License-Identifier: AGPL-3.0-or-later
// v3.10.5：没有可托管的 Chromium 时，用系统默认浏览器打开（macOS 即 Safari）。
// 这里只测纯函数与注入式 spawn，不真的拉起浏览器。
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import test from 'node:test'

import {
  buildSystemBrowserCommand,
  findBrowserPath,
  managedBrowserCandidates,
  openInSystemBrowser,
} from '../src/lib/browser-guard.mjs'

const URL_UNDER_TEST = 'http://127.0.0.1:18000/#token=abc'

test('managed candidates: macOS includes Chromium-family apps, never Safari', () => {
  const mac = managedBrowserCandidates('darwin')
  assert.ok(mac.some((item) => item.includes('Google Chrome.app')))
  assert.ok(mac.some((item) => item.includes('Microsoft Edge.app')))
  assert.ok(mac.every((item) => !/Safari/.test(item)), 'Safari has no CDP and must not be advertised as managed')
})

test('managed candidates: Windows keeps Edge first, Linux uses chromium binaries', () => {
  assert.match(managedBrowserCandidates('win32')[0], /msedge\.exe$/)
  assert.ok(managedBrowserCandidates('linux').includes('/usr/bin/google-chrome'))
})

test('system browser command: macOS uses `open`, Windows `explorer.exe`, Linux `xdg-open`', () => {
  assert.deepEqual(buildSystemBrowserCommand(URL_UNDER_TEST, 'darwin'), {
    command: 'open',
    args: [URL_UNDER_TEST],
    label: 'macOS 系统默认浏览器',
  })
  assert.equal(buildSystemBrowserCommand(URL_UNDER_TEST, 'win32').command, 'explorer.exe')
  assert.equal(buildSystemBrowserCommand(URL_UNDER_TEST, 'linux').command, 'xdg-open')
})

test('findBrowserPath: an explicitly configured but missing browser stays empty (fail closed)', () => {
  assert.equal(findBrowserPath('/definitely/not/a/browser', 'darwin'), '')
})

test('openInSystemBrowser: spawns the platform command detached and reports mode=system', async () => {
  const calls = []
  const spawnImpl = (command, args, options) => {
    calls.push({ command, args, options })
    const child = new EventEmitter()
    child.pid = 4242
    child.unref = () => { calls.push({ unref: true }) }
    process.nextTick(() => child.emit('spawn'))
    return child
  }
  const result = await openInSystemBrowser(URL_UNDER_TEST, { platform: 'darwin', spawnImpl })
  assert.equal(result.ok, true)
  assert.equal(result.mode, 'system')
  assert.equal(result.command, 'open')
  assert.equal(calls[0].command, 'open')
  assert.deepEqual(calls[0].args, [URL_UNDER_TEST])
  assert.equal(calls[0].options.detached, true)
  assert.equal(calls[0].options.stdio, 'ignore')
  assert.ok(calls.some((call) => call.unref === true), 'detached child must be unref-ed')
})

test('openInSystemBrowser: spawn errors surface as ok:false instead of a fake success', async () => {
  const spawnImpl = () => {
    const child = new EventEmitter()
    child.pid = undefined
    child.unref = () => {}
    process.nextTick(() => child.emit('error', new Error('no default browser')))
    return child
  }
  const result = await openInSystemBrowser(URL_UNDER_TEST, { platform: 'darwin', spawnImpl })
  assert.equal(result.ok, false)
  assert.equal(result.mode, 'system')
  assert.match(String(result.error), /no default browser/)
})

test('openInSystemBrowser: refuses an empty URL before touching the OS', async () => {
  let spawned = false
  const result = await openInSystemBrowser('', { platform: 'darwin', spawnImpl: () => { spawned = true } })
  assert.equal(result.ok, false)
  assert.equal(result.error, 'browser-url-required')
  assert.equal(spawned, false)
})
