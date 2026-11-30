// SPDX-License-Identifier: AGPL-3.0-or-later
// v3.10.5：托管浏览器优先，没有可托管的 Chromium 时回退「系统默认浏览器」（macOS 即 Safari）。
// 本文件锁住两条底线：① 关闭 managedBrowser 仍是显式错误；② 客户端永不 window.open 裸 URL。
import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const read = (name) => fs.readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')

test('managed browser: disabling it is still an explicit error, not a silent external path', () => {
  const orchestrator = read('src/plugins/orchestrator.mjs')
  assert.match(orchestrator, /if \(cfg\.managedBrowser !== true\) return \{ ok: false, error: 'managed-browser-disabled'/)
  assert.match(orchestrator, /fork-browser-open-refused/)
  assert.match(orchestrator, /return json\(res, 503, \{ \.\.\.out, ok: false, error, browserError: error, managed: false \}\)/)
  assert.doesNotMatch(orchestrator, /managed: false, browserError:.*\n.*return json\(res, 200/)
})

test('managed browser: system fallback is opt-out and clearly marked external', () => {
  const orchestrator = read('src/plugins/orchestrator.mjs')
  // 回退必须可关闭，默认开启（配置项在 Config 里默认为 true）。
  assert.match(orchestrator, /browserSystemFallback: z\.boolean\(\)\.default\(true\)/)
  assert.match(orchestrator, /if \(cfg\.browserSystemFallback === false\) return \{ ok: false, error: 'browser-unavailable'/)
  // 回退结果必须带 external/managed:false，不能伪装成受控窗口。
  assert.match(orchestrator, /openInSystemBrowser\(url\)/)
  assert.match(orchestrator, /return \{ ok: true, managed: false, external: true, mode: 'system'/)
  // 系统浏览器打开失败要另立错误码，不要混成 browser-unavailable。
  assert.match(orchestrator, /error: 'system-browser-open-failed'/)
})

test('client: never window.open the raw fork URL, but does surface the external fallback', () => {
  const client = read('client.js')
  assert.doesNotMatch(client, /window\.open\(result\.body\.url/)
  assert.match(client, /已在系统默认浏览器中打开分身/)
  assert.match(client, /已在系统默认浏览器中打开元主 Web/)
  assert.match(client, /result\.body\?\.external === true/)
  assert.match(client, /if \(result\.body\?\.managed === true\)/)
  assert.match(client, /if \(retryDepth >= 1\)/)
  assert.doesNotMatch(client, /window\.open\(retry\.body\.url/)
  assert.doesNotMatch(client, /window\.open\(body\.url/)
  assert.doesNotMatch(client, /window\.open\(/)
  assert.doesNotMatch(client, /没有可用的托管浏览器/)
  assert.doesNotMatch(client, /已拒绝用外部浏览器打开/)
  assert.match(client, /openEssenceRuntimeView/)
})

test('managed browser: essence runtime prefers a managed target and reports the system fallback', () => {
  const orchestrator = read('src/plugins/orchestrator.mjs')
  assert.match(orchestrator, /const runtimeBrowsers = new Map\(\)/)
  assert.match(orchestrator, /openRuntimeManagedBrowser/)
  assert.match(orchestrator, /essence-runtime-browser-refused/)
  assert.match(orchestrator, /essence-runtime-browser-external/)
  assert.match(orchestrator, /browser\.external === true \|\| browser\.managed === false/)
  assert.ok(orchestrator.includes("route('GET', `${prefix}/api/essence/runtime/open`, async"))
  assert.match(orchestrator, /if \(browser\.ok !== true\)/)
  assert.match(orchestrator, /runtimeBrowsers\.values\(\)/)
})
