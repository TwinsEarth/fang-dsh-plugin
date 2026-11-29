// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
// Client DOM test: 顶部置顶区单槽、3 秒归档、分身看护单行/右下角收起入口。
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

let JSDOM = null
try { ({ JSDOM } = await import('jsdom')) } catch { /* optional */ }
if (!JSDOM) {
  test('client-top-notice-dom: skipped (jsdom not installed)', (t) => t.skip('jsdom not installed'))
} else {
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')

  const waitFor = async (fn, { timeout = 3000, interval = 20 } = {}) => {
    const deadline = Date.now() + timeout
    while (Date.now() < deadline) {
      const value = await fn()
      if (value) return value
      await new Promise((resolve) => setTimeout(resolve, interval))
    }
    throw new Error('waitFor timeout')
  }

  const jsonResponse = (body, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => null },
    async text() { return JSON.stringify(body) },
    async json() { return body },
  })

  function makeHarness() {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost/',
      runScripts: 'dangerously',
    })
    const { window } = dom
    window.TextDecoder = TextDecoder
    window.TextEncoder = TextEncoder
    window.requestAnimationFrame = (cb) => window.setTimeout(() => cb(Date.now()), 0)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
    const calls = []
    const supervision = {
      ok: true,
      effective: { autostartForks: true, supervise: false },
      persisted: { exists: true },
      forker: { enabled: true },
    }
    window.fetch = async (url, init = {}) => {
      const text = String(url)
      calls.push({ url: text, init })
      if (text.includes('/fang/api/auth-token')) return jsonResponse({ token: 'test-token' })
      if (text.includes('/fang/api/status')) {
        return jsonResponse({
          ok: true,
          role: 'mother',
          version: '3.10.3-test',
          services: { forker: true, approver: true },
          tasks: { ready: 0, max: 1, list: [] },
          sessions: { total: 0 },
          layout: {},
        })
      }
      if (text.includes('/fang/api/forks/supervision')) return jsonResponse(supervision)
      if (text.includes('/fang/api/approvals')) {
        return jsonResponse({
          ok: true,
          items: [{
            source: 'mother', approvalId: 'ap-1', taskId: 'task-1', kind: 'confirm',
            title: '置顶审批测试', risk: 'yellow', deadlineAt: Date.now() + 60000,
          }],
          failed: [],
        })
      }
      if (text.includes('/fang/api/decisions/events')) {
        return {
          ok: true, status: 200, headers: { get: () => null },
          body: {
            getReader() {
              return {
                async read() { return new Promise(() => {}) },
                async cancel() {},
              }
            },
          },
        }
      }
      if (text.includes('/fang/api/tasks')) return jsonResponse({ ok: true, list: [], ready: 0, max: 1 })
      if (text.includes('/fang/api/sessions')) return jsonResponse({ ok: true, sessions: [], total: 0 })
      if (text.includes('/fang/api/essence/list')) return jsonResponse({ ok: true, essences: [], defaultId: '' })
      if (text.includes('/fang/api/decisions')) return jsonResponse({ ok: true, items: [], rev: 1, counts: {} })
      return jsonResponse({ ok: true })
    }
    const ReactStub = {
      useRef: (value) => ({ current: value }),
      useEffect: () => {},
      createElement: (type, props, ...children) => ({ type, props, children }),
    }
    const registrations = []
    const ctx = {
      slots: {
        inject(_name, callback) { callback(); return () => {} },
        register(meta, render) { registrations.push({ meta, render }); return () => {} },
      },
      layout: { selectPanel() {} },
    }
    let plugin = null
    window.__ModuleLoader__ = {
      load({ factory }) {
        plugin = factory((name) => {
          if (name === 'react') return ReactStub
          throw new Error(`unexpected require: ${name}`)
        })
      },
    }
    window.__FANG_TEST_HOOK__ = true
    window.eval(source)
    assert.ok(plugin, 'client plugin factory must be captured')
    const dispose = plugin.apply(ctx)
    return { dom, window, plugin, registrations, calls, dispose }
  }

  function mountMain(harness) {
    const registration = harness.registrations.find((item) => item.meta?.name === 'main' && item.meta?.key === 'fang')
    assert.ok(registration, 'main fang slot must be registered')
    const element = typeof registration.render === 'function' ? registration.render({}) : registration.render
    const mount = element?.props?.mount
    assert.equal(typeof mount, 'function', 'main slot must expose a DOM mount')
    const host = harness.window.document.createElement('div')
    harness.window.document.body.append(host)
    mount(host)
    return host
  }

  test('client top notice: single latest, 3s archive, supervision one-line and bottom-right pill', async () => {
    const harness = makeHarness()
    try {
      const host = mountMain(harness)
      const doc = harness.window.document
      assert.ok(host, 'panel host must mount')

      // 两个候选：待批 + 分身看护；最新的是分身看护。
      const notice = await waitFor(() => doc.querySelector('[data-top-notice-key="fork-supervision"]'), { timeout: 4000 })
      assert.equal(doc.querySelectorAll('[data-top-notice-key]').length, 1, 'only one top notice may be appended')
      assert.ok(notice.classList.contains('fang-supervision-bar'), 'supervision must use compact one-line bar')
      assert.equal(notice.querySelector('.notice-main'), null, 'supervision bar must not keep the two-row notice-main')
      assert.equal(notice.querySelectorAll('input[data-supervision]').length, 2, 'both supervision toggles must stay in the bar')

      // 同一时刻只有一条：审批候选存在但不进入顶部 DOM。
      assert.equal(doc.querySelector('[data-top-notice-key="approvals"]'), null, 'older approval candidate must not render concurrently')

      // 3 秒后置顶消息收起，进入消息收件箱；右下角出现「分身看护」入口。
      await new Promise((resolve) => setTimeout(resolve, 3400))
      assert.equal(doc.querySelector('[data-top-notice-key="fork-supervision"]'), null, 'top notice must auto-hide after 3s')
      const pill = doc.querySelector('#fang-fork-supervision-pill')
      assert.ok(pill, 'bottom-right supervision pill must exist')
      assert.equal(pill.hidden, false, 'pill must become visible after collapse')
      assert.ok(doc.querySelector('#fang-bottom-dock'), 'pill and log button must share a bottom-right dock')
      assert.equal(pill.parentElement.id, 'fang-bottom-dock')
      assert.equal(doc.querySelector('#fang-diag-btn').parentElement.id, 'fang-bottom-dock')

      const inbox = JSON.parse(harness.window.localStorage.getItem('fang.messageInbox.v1') || '[]')
      assert.ok(inbox.some((row) => row.kind === 'fork-supervision' && row.text.includes('自动启动')), 'supervision notice must be archived')
      assert.ok(inbox.some((row) => row.kind === 'approvals'), 'other top candidates must also be archived, not silently dropped')

      // 点击右下角入口恢复单行栏；手动恢复后不再被 3 秒计时器强行收起。
      pill.click()
      const expanded = await waitFor(() => doc.querySelector('[data-top-notice-key="fork-supervision"]'), { timeout: 1500 })
      assert.ok(expanded.classList.contains('fang-supervision-bar'))
      assert.equal(pill.hidden, true, 'pill must hide while the bar is visible')
      await new Promise((resolve) => setTimeout(resolve, 1200))
      assert.ok(doc.querySelector('[data-top-notice-key="fork-supervision"]'), 'manual expand must not auto-collapse again')
    } finally {
      try { harness.dispose?.() } catch { /* ignore */ }
      harness.dom.window.close()
    }
  })

  test('client top notice: source contains 3s single-slot and compact supervision wiring', () => {
    assert.match(source, /TOP_NOTICE_INBOX_DELAY_MS = 3000/)
    assert.match(source, /function renderTopNotice\(S, app\)/)
    assert.match(source, /只需一条最新|置顶区只保留一条最新通知/)
    assert.match(source, /\.fang-supervision-bar\{display:flex;flex-wrap:nowrap/)
    assert.match(source, /id = 'fang-fork-supervision-pill'/)
    assert.match(source, /setForkSupervisionCollapsed\(true, \{ manual: true \}\)/)
    assert.match(source, /data-top-notice-key': 'fork-supervision'/)
  })
}
