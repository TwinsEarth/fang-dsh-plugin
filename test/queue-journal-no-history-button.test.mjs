// SPDX-License-Identifier: AGPL-3.0-or-later
// v3.10.5：输入框下方不再出现「历史 N」按钮（快照面板一并移除）。
// 服务端 append-only 历史与 /fang/api/composer/journal/history 保留，只撤掉 UI 入口。
import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const read = (name) => fs.readFileSync(new URL(`../${name}`, import.meta.url), 'utf8')

test('queue journal UI: no 历史 button, no snapshot panel, no history fetch', () => {
  const client = read('queue-journal/client.js')
  assert.doesNotMatch(client, /`历史 \$\{/)
  assert.doesNotMatch(client, /'历史'/)
  assert.doesNotMatch(client, /showHistory/)
  assert.doesNotMatch(client, /snapshotLabel/)
  assert.doesNotMatch(client, /fetch\([^)]*journal\/history/)
  // 只有真草稿/真排队时才渲染恢复条。
  assert.match(client, /if \(!hasEntry\) return null/)
  // 动作文案白名单里不再有「历史 N」，避免把按钮文字误当成排队消息。
  assert.doesNotMatch(client, /历史 \\d\+/)
})

test('queue journal server: append-only history route stays available for manual fallback', () => {
  const orchestrator = read('src/plugins/orchestrator.mjs')
  assert.match(orchestrator, /\/composer\/journal\/history/)
})

test('queue journal UI: 恢复草稿 / 恢复全部 / 清除 remain', () => {
  const client = read('queue-journal/client.js')
  assert.match(client, /恢复全部/)
  assert.match(client, /恢复草稿/)
  assert.match(client, /'清除'/)
})
