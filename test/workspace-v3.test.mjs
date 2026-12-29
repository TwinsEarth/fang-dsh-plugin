// SPDX-License-Identifier: AGPL-3.0-or-later
// v3.13.8 回归：DSH 0.4 workspace 存储域 v3（目录存在 environments[defaultEnvironmentId]，
// 工作区记录不再带 path），同时保持 DSH 0.3 v2 兼容。
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  parseWorkspaceIndex, workspaceDomainIsV3, workspaceRecordPath, ensureWorkspaceDocShape,
  putWorkspaceRecord, setWorkspaceRecordPath, deleteWorkspaceRecord,
} from '../src/lib/session-format.mjs'
import { migrateForkWorkspace } from '../src/lib/workspace-mapping.mjs'

function v3Doc() {
  return {
    unit: { name: 'workspace', version: 3 },
    global: { initialized: true, defaultWorkspaceId: 'ws-a', workspaceIds: ['ws-a'], archivedSessionIds: [], pinnedSessionIds: [] },
    tables: {
      workspaces: {
        'ws-a': { title: 'A', defaultEnvironmentId: 'env-a', sessionIds: ['session-1'], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
      },
      environments: {
        'env-a': { resources: [{ kind: 'dir', path: '/work/a' }], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
      },
    },
  }
}

test('workspace v3: parseWorkspaceIndex 从 environments 取目录，不丢 v3 字段', () => {
  const doc = v3Doc()
  assert.equal(workspaceDomainIsV3(doc), true)
  assert.equal(workspaceRecordPath(doc, doc.tables.workspaces['ws-a']), '/work/a')
  const idx = parseWorkspaceIndex(doc)
  assert.equal(idx.workspaces.length, 1)
  assert.equal(idx.workspaces[0].path, '/work/a')
  assert.equal(idx.workspaces[0].id, 'ws-a')
  assert.deepEqual(idx.workspaces[0].sessionIds, ['session-1'])
})

test('workspace v3: ensureWorkspaceDocShape/put 保持 v3 且写 environments', () => {
  const doc = v3Doc()
  ensureWorkspaceDocShape(doc)
  assert.equal(doc.unit.version, 3)
  const rec = putWorkspaceRecord(doc, 'ws-a', {
    path: '/work/a2', title: 'A2', sessionIds: ['session-1', 'session-2'], updatedAt: '2026-02-02T00:00:00.000Z',
  })
  assert.equal(rec.path, undefined)
  assert.equal(rec.defaultEnvironmentId, 'env-a')
  assert.equal(doc.tables.environments['env-a'].resources[0].path, '/work/a2')
  assert.equal(doc.tables.environments['env-a'].resources[0].kind, 'dir')
  assert.equal(doc.unit.version, 3)

  const created = putWorkspaceRecord(doc, 'ws-b', { path: '/work/b', title: 'B', sessionIds: [] })
  assert.equal(typeof created.defaultEnvironmentId, 'string')
  assert.equal(doc.tables.environments[created.defaultEnvironmentId].resources[0].path, '/work/b')
  assert.equal(parseWorkspaceIndex(doc).workspaces.length, 2)
})

test('workspace v3: setWorkspaceRecordPath 只改环境资源；delete 清掉孤立 environment', () => {
  const doc = v3Doc()
  setWorkspaceRecordPath(doc, 'ws-a', doc.tables.workspaces['ws-a'], '/work/a3')
  assert.equal(doc.tables.environments['env-a'].resources[0].path, '/work/a3')
  assert.equal(doc.tables.workspaces['ws-a'].path, undefined)
  putWorkspaceRecord(doc, 'ws-b', { path: '/work/b', title: 'B', sessionIds: [] })
  deleteWorkspaceRecord(doc, 'ws-b')
  assert.equal(Object.keys(doc.tables.environments).length, 1)
  assert.equal(Object.keys(doc.tables.workspaces).length, 1)
})

test('workspace v3: 旧版 v2 doc 仍写 path，不升级版本', () => {
  const doc = { unit: { name: 'workspace', version: 2 }, global: { initialized: true, workspaceIds: [] }, tables: { workspaces: {} } }
  putWorkspaceRecord(doc, 'ws-old', { path: '/work/old', title: 'Old', sessionIds: [] })
  assert.equal(doc.unit.version, 2)
  assert.equal(doc.tables.environments, undefined)
  assert.equal(doc.tables.workspaces['ws-old'].path, '/work/old')
})

test('workspace v3: migrateForkWorkspace 迁移 legacy 目录时保留 v3 形状', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-v3-map-'))
  try {
    const doc = v3Doc()
    doc.tables.environments['env-a'].resources[0].path = '/legacy/proj'
    doc.tables.workspaces['ws-a'].workspaceMapping = { keep: true }
    fs.mkdirSync(path.join(home, 'storages'), { recursive: true })
    fs.writeFileSync(path.join(home, 'storages', 'workspace.json'), JSON.stringify(doc))
    const out = migrateForkWorkspace(home, { roots: ['/legacy'] })
    assert.equal(out.ok, true)
    const after = JSON.parse(fs.readFileSync(path.join(home, 'storages', 'workspace.json'), 'utf8'))
    assert.equal(after.unit.version, 3)
    assert.equal(after.tables.workspaces['ws-a'].path, undefined)
    const env = after.tables.environments[after.tables.workspaces['ws-a'].defaultEnvironmentId]
    assert.ok(env.resources[0].path.startsWith(home))
    assert.equal(after.tables.workspaces['ws-a'].workspaceMapping.originalPath, '/legacy/proj')
  } finally {
    fs.rmSync(home, { recursive: true, force: true })
  }
})
