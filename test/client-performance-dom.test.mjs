// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

let JSDOM = null
try { ({ JSDOM } = await import('jsdom')) } catch { /* optional */ }
if (!JSDOM) {
  test('client-performance-dom: skipped (jsdom not installed)', (t) => t.skip('jsdom not installed'))
} else {
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  const jsonResponse = (body, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => 'application/json' },
    async text() { return JSON.stringify(body) },
    async json() { return body },
  })
  const makeWindow = () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true })
    const { window } = dom
    window.TextDecoder = TextDecoder
    window.TextEncoder = TextEncoder
    if (typeof window.requestAnimationFrame !== 'function') {
      window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(Date.now()), 0)
      window.cancelAnimationFrame = (id) => window.clearTimeout(id)
    }
    window.__FANG_TEST_HOOK__ = true
    return { dom, window }
  }
  const waitFor = async (fn, { timeout = 2500, interval = 20 } = {}) => {
    const deadline = Date.now() + timeout
    while (Date.now() < deadline) {
      const value = await fn()
      if (value) return value
      await new Promise((resolve) => setTimeout(resolve, interval))
    }
    throw new Error('waitFor timeout')
  }

  function makeHarness(mode = 'mother') {
    const { window } = makeWindow()
    const counts = new Map()
    window.fetch = async (url) => {
      const path = new URL(String(url), window.location.href).pathname
      counts.set(path, (counts.get(path) || 0) + 1)
      if (path === '/fang/api/status') {
        if (mode === 'fork') return jsonResponse({ ok: false, error: 'mother-api-unavailable' }, 404)
        return jsonResponse({ ok: true, version: '3.12.3', role: 'mother', profileTag: 'test', tasks: { ready: 0, total: 0, max: 8, list: [] }, forks: { total: 0, running: 0, max: 8, list: [] }, mother: { profile: 'desktop' } })
      }
      if (path === '/fang/adapter/hello') return jsonResponse({ ok: true, role: 'fork' })
      if (path === '/fang/api/tasks') return jsonResponse({ ok: true, tasks: [] })
      if (path === '/fang/api/essence/list') return jsonResponse({ ok: true, essences: [], staleCount: 0 })
      if (path === '/fang/api/sessions') return jsonResponse({ ok: true, sessions: [], total: 0, degraded: [] })
      if (path === '/fang/api/fork-core') return jsonResponse({ ok: true, mode: 'accelerated', marker: 'keep-core' })
      if (path === '/fang/api/install-stats') return jsonResponse({ ok: true, marker: 'keep-install' })
      if (path === '/fang/api/auth-token') return jsonResponse({ token: 't' })
      if (path === '/fang/api/decisions/events') return jsonResponse({ ok: false }, 404)
      if (path === '/fang/api/decisions/ai') return jsonResponse({ ok: true, configured: false, providers: [] })
      if (path === '/fang/api/decisions') return jsonResponse({ ok: true, items: [], rev: 1, counts: {} })
      return jsonResponse({ ok: true })
    }
    const ReactStub = {
      useRef: (v) => ({ current: v }), useEffect: () => {},
      createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    }
    window.__ModuleLoader__ = { load({ factory }) { window.__plugin = factory((name) => { if (name === 'react') return ReactStub; throw new Error(`unexpected require: ${name}`) }) } }
    window.eval(source)
    const host = window.document.createElement('div')
    window.document.body.append(host)
    const app = window.__fangTestHooks.__createConsole(host)
    return { window, host, counts, getApp: () => app }
  }

  test('background polling uses the 60s slow lane and manual refresh still fetches all', async () => {
    const { window, counts, getApp } = makeHarness()
    try {
      const app = getApp()
      await waitFor(() => app.__state.lastRefreshAt > 0 && app.__state.forkCore.state === 'ready')
      const originalCore = app.__state.forkCore
      const originalInstall = app.__state.installStats
      counts.clear()
      for (let i = 0; i < 3; i += 1) await app.__refresh({ silent: true })
      assert.equal(counts.get('/fang/api/fork-core') || 0, 0)
      assert.equal(counts.get('/fang/api/install-stats') || 0, 0)
      assert.equal(counts.get('/fang/api/status'), 3)
      assert.equal(counts.get('/fang/api/tasks'), 3)
      assert.equal(counts.get('/fang/api/safe-mode'), 3)
      assert.equal(app.__state.forkCore, originalCore, 'skipped response must not overwrite core state')
      assert.equal(app.__state.installStats, originalInstall, 'skipped response must not overwrite install state')
      await app.__refresh({ silent: true })
      assert.equal(counts.get('/fang/api/fork-core'), 1)
      assert.equal(counts.get('/fang/api/install-stats'), 1)
      assert.equal(counts.get('/fang/api/status'), 4)
      counts.clear()
      await app.__refresh({ manual: true })
      assert.equal(counts.get('/fang/api/fork-core'), 1)
      assert.equal(counts.get('/fang/api/install-stats'), 1)
      assert.equal(counts.get('/fang/api/status'), 1)
      app.destroy()
    } finally { window.close() }
  })

  test('fork Web keeps the no-mother-API boundary during background refresh', async () => {
    const { window, counts, getApp } = makeHarness('fork')
    try {
      const app = getApp()
      await waitFor(() => app.__state.role.value === 'fork' && app.__state.role.at > 0)
      counts.clear()
      await app.__refresh({ silent: true })
      const motherRequests = [...counts.keys()].filter((path) => path.startsWith('/fang/api/'))
      assert.deepEqual(motherRequests, [])
      app.destroy()
    } finally { window.close() }
  })

  test('destroy clears archive timers and task-session caches', async () => {
    const { window, host, getApp } = makeHarness()
    try {
      const app = getApp()
      await waitFor(() => app.__state.lastRefreshAt > 0)
      app.notify('warn', 'timer retention check', { sticky: true })
      app.armTopNotice('test-notice', 'title', 'body', () => {})
      app.__state.forkSessions.set('task-1', { state: 'ready', items: [{ sessionId: 'secret-free' }] })
      assert.ok(app.__state.noticeTimers.size >= 1)
      const cleared = []
      const clearTimeout = window.clearTimeout.bind(window)
      window.clearTimeout = (id) => { cleared.push(id); return clearTimeout(id) }
      app.destroy()
      assert.ok(cleared.length >= 3, 'toast, archive and notice timers are cleared')
      assert.equal(app.__state.noticeTimers.size, 0)
      assert.equal(app.__state.forkSessions.size, 0)
      assert.equal(host.children.length, 0)
    } finally { window.close() }
  })
}
