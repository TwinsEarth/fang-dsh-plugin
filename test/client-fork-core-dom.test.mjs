// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
// 真机回归（v3.5.2，v3.12.3 更名为「内核引擎加速ing」）：面板按钮在 accelerated.installed=true 时
// 必须真正发出 POST /fang/api/fork-core 并更新按钮状态；未安装时必须先弹确认，
// 用户确认后才允许在同一次切档请求里安装加速核并修复。
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

let JSDOM = null
try { ({ JSDOM } = await import('jsdom')) } catch { /* optional */ }
if (!JSDOM) {
  test('client-fork-core-dom: skipped (jsdom not installed)', (t) => t.skip('jsdom not installed'))
} else {

const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')

const jsonResponse = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: () => 'application/json' },
  async text() { return JSON.stringify(body) },
  async json() { return body },
})

function makeHarness({
  tasks = [],
  installStats = { ok: true, online: 3, sevenDay: 5, history: 9, updatedAt: '2026-12-01T00:00:00.000Z', lease: { enabled: true, identity: { source: 'token', degraded: false } } },
} = {}) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true })
  const { window } = dom
  window.TextDecoder = TextDecoder
  window.TextEncoder = TextEncoder
  if (typeof window.requestAnimationFrame !== 'function') {
    window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(Date.now()), 0)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  }
  const calls = []
  const baseView = {
    ok: true, mode: 'stock', sessionMode: 'new', effectiveMode: 'stock', blocked: null,
    accelerated: { installed: true, version: '3.5.0', cliPath: 'D:\\ToFuture\\accel\\cli\\node_modules\\@twinsearth\\dsh\\lib\\bin.js', source: 'state', error: null, searched: [], installedAt: null, sizeBytes: 1, limitBytes: 2, requiresConfirmation: false, root: null },
    forks: { stock: 0, accelerated: 0 }, essence: 'stock', updatedAt: null, updatedBy: null,
  }
  window.fetch = async (url, init = {}) => {
    const u = String(url)
    const method = String(init.method ?? 'GET').toUpperCase()
    let body = null
    try { body = init.body ? JSON.parse(init.body) : null } catch { body = null }
    calls.push({ url: u, method, body })
    if (u.includes('/fang/api/install-stats')) return jsonResponse(installStats)
    if (u.includes('/fang/api/fork-core') && method === 'POST') {
      return jsonResponse({ ...baseView, mode: body?.mode ?? 'stock', effectiveMode: body?.mode ?? 'stock', changed: true, updatedAt: new Date().toISOString(), updatedBy: 'panel' })
    }
    if (u.includes('/fang/api/fork-core')) return jsonResponse(baseView)
    if (u.includes('/fang/api/status')) return jsonResponse({ ok: true, version: '3.5.3', role: 'mother', profileTag: 'test', restart: { available: true, redLineAutoAllowed: false }, tasks: { ready: 0, total: 0, max: 8, list: [], capacity: { slots: 7, limit: 5, used: 0 } }, forks: { total: 0, running: 0, max: 8, list: [] }, mother: { profile: 'desktop' } })
    if (u.includes('/fang/api/tasks')) return jsonResponse({ ok: true, tasks })
    if (u.includes('/fang/api/essence/list')) return jsonResponse({ ok: true, officialId: null, defaultId: null, essences: [], staleCount: 0 })
    if (u.includes('/fang/api/sessions')) return jsonResponse({ ok: true, sessions: [], total: 0, degraded: [] })
    if (u.includes('/fang/api/auth-token')) return jsonResponse({ token: 't' })
    if (u.includes('/fang/api/decisions/events')) return jsonResponse({ ok: false }, 404)
    if (u.includes('/fang/api/decisions/ai')) return jsonResponse({ ok: true, configured: false, providers: [] })
    if (u.includes('/fang/api/decisions')) return jsonResponse({ ok: true, items: [], rev: 1, counts: {} })
    return jsonResponse({ ok: true })
  }
  const ReactStub = { useRef: (v) => ({ current: v }), useEffect: () => {}, createElement: (type, props, ...children) => ({ type, props: props || {}, children }) }
  const registrations = []
  const ctx = {
    slots: { inject(_name, callback) { callback(); return () => {} }, register(meta, render) { registrations.push({ meta, render }); return () => {} } },
    layout: { selectPanel() {} },
  }
  window.__ModuleLoader__ = { load({ factory }) { window.__plugin = factory((name) => { if (name === 'react') return ReactStub; throw new Error(`unexpected require: ${name}`) }) } }
  window.__FANG_TEST_HOOK__ = true
  window.eval(source)
  window.__plugin.apply(ctx)
  return { dom, window, registrations, calls }
}

function mountConsole(harness) {
  const { window } = harness
  const reg = harness.registrations.find((item) => item.meta?.name === 'main' && item.meta?.key === 'fang')
  assert.ok(reg, 'main slot registered')
  const element = typeof reg.render === 'function' ? reg.render({}) : reg.render
  const doc = window.document
  const shell = doc.createElement('div')
  shell.style.cssText = 'display:flex;flex-direction:column;min-height:0;height:900px;overflow:hidden;'
  const host = doc.createElement('div')
  for (const [key, value] of Object.entries(element.props.style ?? {})) host.style[key] = value
  shell.append(host)
  doc.body.append(shell)
  element.props.mount(host)
  return { host }
}

const waitFor = async (fn, { timeout = 3000, interval = 20 } = {}) => {
  const deadline = Date.now() + timeout
  while (Date.now() < deadline) {
    const value = await fn()
    if (value) return value
    await new Promise((resolve) => setTimeout(resolve, interval))
  }
  throw new Error('waitFor timeout')
}

test('fork-core button: installed accelerated core → click sends POST and flips the label', async () => {
  const harness = makeHarness()
  mountConsole(harness)
  const doc = harness.window.document
  await waitFor(() => doc.querySelector('[data-fk="fork-core"]'))
  await waitFor(() => harness.calls.some((call) => call.url.includes('/fang/api/fork-core') && call.method === 'GET'))
  // 等 fork-core 数据落地（installed=true 时 title 以“当前：”开头）；整棵视图会重建，
  // 必须在落地后重新取节点，否则点到的是首帧旧节点（handler 里的闭包仍是 installed=false）。
  await waitFor(() => /^当前：/.test(doc.querySelector('[data-fk="fork-core"]')?.title ?? ''), { timeout: 5000 })
  const button = doc.querySelector('[data-fk="fork-core"]')
  assert.equal(button.getAttribute('data-fork-core-mode'), 'stock', 'stock mode must be exposed first')
  button.click()
  const post = await waitFor(() => harness.calls.find((call) => call.url.includes('/fang/api/fork-core') && call.method === 'POST'))
  assert.equal(post.body?.mode, 'accelerated', 'click must request the accelerated core')
  await waitFor(() => doc.querySelector('[data-fk="fork-core"]')?.getAttribute('data-fork-core-mode') === 'accelerated')
  harness.window.close()
})

test('fork-core button: no accel install → warn, confirm, then install and switch', async () => {
  const harness = makeHarness()
  const missing = {
    ok: true, mode: 'stock', sessionMode: 'new', effectiveMode: 'stock', blocked: null,
    accelerated: { installed: false, version: null, cliPath: null, source: null, error: 'accelerated-cli-missing', searched: [], installedAt: null, sizeBytes: 0, limitBytes: 1073741824, requiresConfirmation: false, root: 'D:\\ToFuture\\FangData\\accel' },
    forks: { stock: 0, accelerated: 0 }, essence: 'stock', updatedAt: null, updatedBy: null,
  }
  const installed = {
    ...missing, mode: 'accelerated', effectiveMode: 'accelerated', blocked: null,
    accelerated: { ...missing.accelerated, installed: true, version: '3.5.0', cliPath: 'D:\\ToFuture\\FangData\\accel\\cli\\node_modules\\@twinsearth\\dsh\\lib\\bin.js', source: 'layout', error: null },
  }
  const original = harness.window.fetch
  harness.window.fetch = async (url, init = {}) => {
    const method = String(init.method ?? 'GET').toUpperCase()
    let body = null
    try { body = init.body ? JSON.parse(init.body) : null } catch { body = null }
    if (String(url).includes('/fang/api/fork-core') && method === 'GET') {
      harness.calls.push({ url: String(url), method, body: null })
      return jsonResponse(missing)
    }
    if (String(url).includes('/fang/api/fork-core') && method === 'POST') {
      harness.calls.push({ url: String(url), method, body })
      if (body?.install === true) return jsonResponse(installed)
      return jsonResponse(missing, 409)
    }
    return original(url, init)
  }
  mountConsole(harness)
  const doc = harness.window.document
  await waitFor(() => doc.querySelector('[data-fk="fork-core"]'))
  await waitFor(() => harness.calls.some((call) => call.url.includes('/fang/api/fork-core') && call.method === 'GET'))
  await waitFor(() => /加速核未安装/.test(doc.querySelector('[data-fk="fork-core"]')?.title ?? ''), { timeout: 5000 })
  doc.querySelector('[data-fk="fork-core"]').click()
  const modal = await waitFor(() => doc.querySelector('[data-confirm]'))
  assert.match(modal.textContent, /安装加速核（accelerated-cli）/i, 'confirm dialog must name the accelerated CLI')
  assert.match(modal.textContent, /安装并修复/, 'confirm dialog must offer the repair action')
  assert.equal(harness.calls.some((call) => call.url.includes('/fang/api/fork-core') && call.method === 'POST'), false, 'must not install before explicit confirmation')
  doc.querySelector('[data-fk="confirm-ok"]').click()
  const post = await waitFor(() => harness.calls.find((call) => call.url.includes('/fang/api/fork-core') && call.method === 'POST'))
  assert.equal(post.body?.mode, 'accelerated', 'install must request the accelerated core')
  assert.equal(post.body?.install, true, 'install must be explicit')
  assert.equal(post.body?.confirmInstall, true, 'install must carry the user confirmation')
  await waitFor(() => doc.querySelector('[data-fk="fork-core"]')?.getAttribute('data-fork-core-mode') === 'accelerated')
  harness.window.close()
})

test('fork-core button: stale installed view + 409 missing → offers install repair', async () => {
  const harness = makeHarness()
  const missing = {
    ok: false, error: 'accelerated-cli-missing', unchanged: true, detail: '加速核未安装：设置未修改',
    accelerated: { installed: false, version: null, cliPath: null, source: null, error: 'accelerated-cli-missing', searched: [], installedAt: null, sizeBytes: 0, limitBytes: 1073741824, requiresConfirmation: false, root: 'D:\\ToFuture\\FangData\\accel' },
  }
  const installed = {
    ok: true, mode: 'accelerated', sessionMode: 'new', effectiveMode: 'accelerated', blocked: null,
    accelerated: { installed: true, version: '3.5.0', cliPath: 'D:\\ToFuture\\FangData\\accel\\cli\\node_modules\\@twinsearth\\dsh\\lib\\bin.js', source: 'state', error: null, searched: [], installedAt: null, sizeBytes: 1, limitBytes: 1073741824, requiresConfirmation: false, root: 'D:\\ToFuture\\FangData\\accel' },
    forks: { stock: 0, accelerated: 0 }, essence: 'stock', updatedAt: null, updatedBy: null,
  }
  const original = harness.window.fetch
  harness.window.fetch = async (url, init = {}) => {
    const method = String(init.method ?? 'GET').toUpperCase()
    let body = null
    try { body = init.body ? JSON.parse(init.body) : null } catch { body = null }
    if (String(url).includes('/fang/api/fork-core') && method === 'POST') {
      harness.calls.push({ url: String(url), method, body })
      return body?.install === true ? jsonResponse(installed) : jsonResponse(missing, 409)
    }
    return original(url, init)
  }
  mountConsole(harness)
  const doc = harness.window.document
  await waitFor(() => /^当前：/.test(doc.querySelector('[data-fk="fork-core"]')?.title ?? ''), { timeout: 5000 })
  doc.querySelector('[data-fk="fork-core"]').click()
  const post = await waitFor(() => harness.calls.find((call) => call.url.includes('/fang/api/fork-core') && call.method === 'POST' && call.body?.install !== true))
  assert.equal(post.body?.mode, 'accelerated')
  const modal = await waitFor(() => doc.querySelector('[data-confirm]'))
  assert.match(modal.textContent, /安装加速核（accelerated-cli）/i)
  doc.querySelector('[data-fk="confirm-ok"]').click()
  const install = await waitFor(() => harness.calls.find((call) => call.url.includes('/fang/api/fork-core') && call.method === 'POST' && call.body?.install === true))
  assert.equal(install.body?.confirmInstall, true)
  await waitFor(() => doc.querySelector('[data-fk="fork-core"]')?.getAttribute('data-fork-core-mode') === 'accelerated')
  harness.window.close()
})

test('task card: 4-state status bar + 启动/一键修复 buttons render without breaking the panel', async () => {
  const task = {
    taskId: 'task_statusbar1',
    forkId: 'task_statusbar1',
    title: '状态栏测试分身',
    status: 'failed',
    phase: 'failed',
    health: { adapter: 'n/a', error: '' },
    adapter: { ok: false, version: '', protocol: 0, error: 'exited' },
    port: 18000,
    pid: null,
    coreMode: 'stock',
    createdAt: Date.now() - 60000,
    updatedAt: Date.now(),
    projectBytes: 0,
    collaborators: [],
    actions: {},
  }
  const harness = makeHarness({ tasks: [task] })
  mountConsole(harness)
  const doc = harness.window.document
  const card = await waitFor(() => doc.querySelector('[data-task="task_statusbar1"]'))
  const status = card.querySelector('.fork-status')
  assert.ok(status, 'status bar must render on the fork card')
  assert.equal(status.getAttribute('data-state'), 'failed')
  assert.match(status.textContent, /故障/)
  assert.ok(card.querySelector('[data-fk="start:task_statusbar1"]'), '启动 action must render')
  assert.ok(card.querySelector('[data-fk="repair:task_statusbar1"]'), '一键修复 action must render')
  assert.match(card.textContent, /一键修复/)
  assert.match(card.textContent, /体积\s+0\.00 MB/, 'volume must render as MB even when the conversation is empty')
  assert.doesNotMatch(card.textContent, /体积\s+—/, 'volume must never fall back to a dash')
  harness.window.close()
})

test('task card: volume renders a non-empty conversation in MB', async () => {
  const task = {
    taskId: 'task_volume1',
    forkId: 'task_volume1',
    title: '有体积分身',
    status: 'failed',
    phase: 'failed',
    health: { adapter: 'n/a', error: '' },
    adapter: { ok: false, version: '', protocol: 0, error: 'exited' },
    port: 18001,
    pid: null,
    coreMode: 'stock',
    createdAt: Date.now() - 60000,
    updatedAt: Date.now(),
    projectBytes: 2.5 * 1048576,
    collaborators: [],
    actions: {},
  }
  const harness = makeHarness({ tasks: [task] })
  mountConsole(harness)
  const doc = harness.window.document
  const card = await waitFor(() => doc.querySelector('[data-task="task_volume1"]'))
  assert.match(card.textContent, /体积\s+2\.50 MB/)
  harness.window.close()
})

test('header: install stats second row renders online/7d/history and keeps the first capsule row intact', async () => {
  const harness = makeHarness()
  mountConsole(harness)
  const doc = harness.window.document
  const installRow = await waitFor(() => {
    const row = doc.querySelector('.fh-install-stats')
    return row?.getAttribute('data-state') === 'ready' ? row : null
  })
  const stack = doc.querySelector('.fh-stats-stack')
  assert.ok(stack, 'header stats stack must exist')
  assert.equal(stack.children.length, 2, 'exactly two rows: existing capsule row + install stats')
  const first = stack.children[0]
  assert.ok(first.classList.contains('fh-stats'), 'first row must stay the original .fh-stats capsule')
  for (const label of ['母体', '元主', '分身', '就绪', '未握手']) {
    assert.match(first.textContent, new RegExp(label), `first row must keep ${label}`)
  }
  assert.equal(installRow.getAttribute('data-state'), 'ready')
  assert.match(installRow.textContent, /在线\s*3/)
  assert.match(installRow.textContent, /7日\s*5/)
  assert.match(installRow.textContent, /历史\s*9/)
  assert.equal(doc.querySelectorAll('.fh-stats-stack').length, 1, 'no duplicate stack')
  harness.window.close()
})

test('header: subtitle is hidden so it cannot claim width from install stats', async () => {
  const harness = makeHarness()
  mountConsole(harness)
  const doc = harness.window.document
  const sub = await waitFor(() => doc.querySelector('.fh-sub'))
  assert.equal(sub.hidden, true, 'header subtitle must be hidden')
  assert.equal(sub.getAttribute('hidden'), '', 'hidden attribute must be reflected in DOM')
  assert.equal(harness.window.getComputedStyle(sub).display, 'none', 'hidden subtitle must not participate in layout')
  assert.ok(doc.querySelector('.fh-stats-stack'), 'install stats stack must remain')
  harness.window.close()
})

test('header: install stats unavailable renders em dashes instead of fake zeros', async () => {
  const harness = makeHarness({ installStats: { ok: false, error: 'lease-unreachable' } })
  mountConsole(harness)
  const doc = harness.window.document
  const installRow = await waitFor(() => doc.querySelector('.fh-install-stats'))
  assert.equal(installRow.getAttribute('data-state'), 'unavailable')
  const numbers = [...installRow.querySelectorAll('.istat b')].map((node) => node.textContent)
  assert.deepEqual(numbers, ['—', '—', '—'])
  assert.match(installRow.textContent, /在线/)
  assert.match(installRow.textContent, /7日/)
  assert.match(installRow.textContent, /历史/)
  harness.window.close()
})

test('v3.12.3 header: no version badge; danger actions sit right after the green derive button', async () => {
  const harness = makeHarness()
  mountConsole(harness)
  const doc = harness.window.document
  await waitFor(() => {
    const node = doc.querySelector('.fh-actions .fh-danger-group')
    return node?.querySelector('[data-fk="restart"]') ? node : null
  }, { timeout: 5000 })
  const head = doc.querySelector('.fang-head')
  const actions = doc.querySelector('.fh-actions')
  const danger = actions.querySelector('.fh-danger-group')
  assert.equal(head.querySelector('.fh-version'), null, 'header version badge must be removed')
  assert.doesNotMatch(head.textContent, /v?3\.5\.3/, 'header must not print the runtime version')
  const derive = actions.querySelector('[data-fk="derive"]')
  assert.ok(derive, 'green derive button must exist')
  assert.ok(danger, 'danger action group must exist')
  assert.equal(actions.lastElementChild, danger, 'danger group must be the last action cluster: ' + actions.outerHTML)
  assert.ok(
    derive.compareDocumentPosition(danger) & harness.window.Node.DOCUMENT_POSITION_FOLLOWING,
    'danger group must be after the green derive button',
  )
  assert.match(head.textContent, /重启守卫/, 'restart guard stats must see data.restart: ' + head.textContent.slice(0, 800))
  assert.ok(danger.querySelector('[data-fk="restart"]'), '重启母体 must live in the danger group: ' + danger.outerHTML)
  assert.ok(danger.querySelector('[data-fk="host-panic"]'), '释放全部内存 must live in the danger group')
  assert.deepEqual(
    [...danger.querySelectorAll('button')].map((node) => node.getAttribute('data-fk')),
    ['restart', 'host-panic'],
    'restart precedes panic; both are to the right of the green button',
  )
  harness.window.close()
})

test('v3.12.3 fork panel: 内核引擎加速ing sits immediately after 进行中, never in the header', async () => {
  const harness = makeHarness()
  mountConsole(harness)
  const doc = harness.window.document
  const tools = await waitFor(() => {
    const node = doc.querySelector('[data-zone="derived"] .panel-tools')
    return node?.querySelector('[data-fk="fork-core"]') ? node : null
  })
  assert.match(tools.firstElementChild.textContent, /进行中/)
  assert.equal(tools.children[1]?.getAttribute('data-fk'), 'fork-core', 'acceleration control must follow 进行中')
  assert.equal(tools.children[1]?.textContent, '内核引擎加速ing')
  assert.equal(tools.children[1]?.getAttribute('data-fork-core-mode'), 'stock')
  assert.equal(doc.querySelector('.fang-head [data-fk="fork-core"]'), null, 'old header control must be gone')
  assert.doesNotMatch(doc.querySelector('.fang-head').textContent, /分身Core核心加速引擎/)
  harness.window.close()
})

test('v3.12.3 inbox: footer envelope seat is visually hidden but remains addressable', async () => {
  const harness = makeHarness()
  const registration = harness.registrations.find((item) => item.meta?.name === 'sidebar.footer.action')
  assert.ok(registration, 'sidebar.footer.action slot must still be registered')
  const element = typeof registration.render === 'function' ? registration.render({}) : registration.render
  const host = harness.window.document.createElement('div')
  harness.window.document.body.append(host)
  element.props.mount(host)
  const seat = await waitFor(() => host.querySelector('[data-fang-entry="decision-inbox"]'))
  assert.equal(seat.hidden, true, 'envelope seat must be hidden')
  assert.equal(seat.style.display, 'none', 'inline display:none must beat .fang-inbox-seat display')
  assert.equal(harness.window.getComputedStyle(seat).display, 'none', 'seat must not paint')
  harness.window.close()
})

test('v3.12.3 brand logo: red outer arch, black inner arch, gray base', async () => {
  const harness = makeHarness()
  mountConsole(harness)
  const doc = harness.window.document
  const mark = await waitFor(() => doc.querySelector('.fh-mark svg'))
  assert.equal(mark.getAttribute('viewBox'), '0 0 64 60')
  const fills = [...mark.querySelectorAll('path, rect')].map((node) => node.getAttribute('fill'))
  assert.deepEqual(fills, ['#C81A1C', '#1D1D1F', '#8E8E8E'])
  const iconSvg = fs.readFileSync(new URL('../icon.svg', import.meta.url), 'utf8')
  assert.match(iconSvg, /#C81A1C/)
  assert.match(iconSvg, /#1D1D1F/)
  assert.match(iconSvg, /#8E8E8E/)
  assert.match(iconSvg, /viewBox="0 0 64 64"/)
  harness.window.close()
})

}
