// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
// v3.1.31 回归：折行纯量（plain scalar continuation）不得再让 patch 解析失败。
import test from 'node:test'
import assert from 'node:assert/strict'
import { parseYamlSubset } from '../src/lib/rule-registry.mjs'

test('yaml subset: folded plain scalar continues across deeper-indented lines', () => {
  const src = [
    '- insert:',
    '    - id: x',
    '      config:',
    '        description: Stronger agentic coding; suited',
    '          to complex tasks at higher cost.',
    '        contextWindow: 1048576',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  const cfg = r.value[0].insert[0].config
  assert.equal(cfg.description, 'Stronger agentic coding; suited to complex tasks at higher cost.')
  assert.equal(cfg.contextWindow, 1048576, 'sibling key after a folded scalar must still parse')
})

test('yaml subset: multi-fold scalar joins with single spaces', () => {
  const src = [
    'root:',
    '  note: line one',
    '    line two',
    '    line three',
    '  after: 1',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  assert.equal(r.value.root.note, 'line one line two line three')
  assert.equal(r.value.root.after, 1)
})

test('yaml subset: folded scalar must not swallow a sibling key', () => {
  // 续行若其实是结构行（key:），不能被吃掉
  const src = [
    'a:',
    '  b: hello',
    '    world',
    '  c: sibling',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  assert.equal(r.value.a.b, 'hello world')
  assert.equal(r.value.a.c, 'sibling')
})

test('yaml subset: sequence item inline key also folds', () => {
  const src = [
    '- id: y',
    '  name: a very long name that',
    '    continues on the next line',
    '  disabled: true',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  assert.equal(r.value[0].name, 'a very long name that continues on the next line')
  assert.equal(r.value[0].disabled, true)
})

test('yaml subset: quoted and folded scalars coexist', () => {
  const src = [
    'a:',
    '  quoted: "keep: this"',
    '  plain: fold me',
    '    please',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  assert.equal(r.value.a.quoted, 'keep: this')
  assert.equal(r.value.a.plain, 'fold me please')
})

test('yaml subset: plain mapping keys may contain colons without following spaces', () => {
  // v3.13.7 回归：dsh-mnemon 的配置键带冒号（合法 YAML 纯量 key），
  // 过去被当成 `include` + 值 `mnemon-source-mneko:`，下一行缩进错位报
  // `line 92: unexpected indentation / content`，打挂母体元主 capture/recompute。
  const src = [
    '- insert:',
    '    - id: mnemon',
    '      name: dsh-mnemon',
    '      config:',
    '        entries:',
    '          include:mnemon-source-mneko:',
    '            config: {}',
    '          include:mnemon-strategy-auto-capture:',
    '            config: {}',
    '          plain: tail',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  const entries = r.value[0].insert[0].config.entries
  assert.deepEqual(entries['include:mnemon-source-mneko'], { config: {} })
  assert.deepEqual(entries['include:mnemon-strategy-auto-capture'], { config: {} })
  assert.equal(entries.plain, 'tail')
})

test('yaml subset: sibling key with colon after value still splits at first separator colon', () => {
  const src = [
    'name: "@dsh/session"',
    'url: http://127.0.0.1:18000/?token=abc:def',
    'include:mnemon-x:',
    '  config: {}',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  assert.equal(r.value.name, '@dsh/session')
  assert.equal(r.value.url, 'http://127.0.0.1:18000/?token=abc:def')
  assert.deepEqual(r.value['include:mnemon-x'], { config: {} })
})

test('yaml subset: multi-line JSON flow sequence rows (- { ... }) parse without errors', () => {
  // 2026-12-30 回归：DSH/Fang 写出的 cordis.patch.yml 为 `- { ...多行 JSON... }` 与
  // `- id:` 块项混合；旧解析器把 `- {` 当标量，整份 patch errors>0，启动前清理会把
  // ui-chat/theme/ai-prison 等全部配置行丢掉。
  const src = [
    '- {',
    '    "id": "ui-chat",',
    '    "name": "@deepseek-ai/dsh-client-ui-chat",',
    '    "config": { "transcriptView": "compact" },',
    '    "disabled": false',
    '  }',
    '- {',
    '    "id": "modules",',
    '    "config": {',
    '      "stagedLoading": [',
    '        { "delayMs": 30000, "packages": ["@twinsearth/fang-dsh-plugin"] }',
    '      ]',
    '    }',
    '  }',
    '- id: ui-cua',
    '  name: "@deepseek-ai/dsh-cua"',
    '  config:',
    '    enabled: false',
    '',
  ].join('\n')
  const r = parseYamlSubset(src)
  assert.deepEqual(r.errors, [])
  assert.equal(r.value.length, 3)
  assert.equal(r.value[0].id, 'ui-chat')
  assert.equal(r.value[0].config.transcriptView, 'compact')
  assert.equal(r.value[1].config.stagedLoading[0].delayMs, 30000)
  assert.equal(r.value[2].id, 'ui-cua')
  assert.equal(r.value[2].config.enabled, false)
})
