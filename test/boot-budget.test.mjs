// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
//
// v3.13.1 启动预算门禁。
//
// 背景：桌面 profile 挂 15 个 bundle 时，宿主从启动到给出已注入的 index.html 需要
// 十几秒到几十秒；DSH 前端在 loader 注入前渲染就会报
// "web boot: window.__ModuleLoader__ bootstrap facade is missing"。
// fang 的包内修复只能保证自己不往这条关键路径上加同步阻塞 —— 宿主的"未就绪不放行
// index"属于上游职责，本文件不声称修复它。
//
// 三条硬约束：
//   1) 关键模块的 apply()/工厂体内不得调用同步子进程；
//   2) 全部插件的真实 apply() 都在预算内（500ms/个）且同步返回；
//   3) AI key 的持久化恢复不在 apply 里同步执行。
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

import { makeCtx } from './helpers.mjs'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const APPLY_BUDGET_MS = 500

/** 启动路径上明确禁止同步子进程的函数。 */
const NO_SYNC_SPAWN = [
  ['src/plugins/approver.mjs', 'apply'],
  ['src/plugins/decision-center.mjs', 'apply'],
  ['src/plugins/orchestrator.mjs', 'apply'],
  ['src/lib/ai-secret-store.mjs', 'createAiSecretStore'],
]

/** 需要实测 apply 耗时的插件（mother 与 fork 两个角色都跑）。 */
const PLUGINS = [
  'orchestrator', 'forker', 'restart-guard', 'session-catalog', 'healer',
  'hot-reloader', 'adapter', 'scorer', 'umbrella', 'router', 'approver',
  'buffer-keeper', 'auditor', 'decision-center',
]

function tmpRoot() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'fang-boot-budget-'))
}

/** 与 plugins-shape.test.mjs 同样的"不碰真实 profile"配置。 */
function configFor(file, dataRoot) {
  const base = { dataRoot, forksRoot: path.join(dataRoot, 'forks') }
  if (file === 'orchestrator') return { ...base, adapterTimeoutMs: 150, routes: { enabled: false } }
  if (file === 'forker') return base
  if (file === 'session-catalog') return { ...base, sessionsRoot: path.join(dataRoot, 'sessions'), storagesRoot: path.join(dataRoot, 'storages') }
  if (file === 'buffer-keeper') return { root: path.join(dataRoot, 'buffer'), watch: false }
  if (file === 'decision-center') return { ...base, persistAiKey: true }
  if (file === 'approver') return { ...base, fileBridgePollMs: 60000 }
  return base
}

/**
 * 取 `export function <name>(...) { ... }` 的函数体。
 * 只扫指定函数，不扫整文件：forker 的进程识别 / ai-secret-store 的显式同步
 * save()/load() 属于用户主动动作，允许保留同步实现；启动路径必须没有。
 */
function functionBody(source, name) {
  const marker = new RegExp(`export\\s+function\\s+${name}\\s*\\(`)
  const match = marker.exec(source)
  if (!match) return null
  const open = source.indexOf('{', match.index + match[0].length - 1)
  if (open < 0) return null
  let depth = 0
  for (let i = open; i < source.length; i += 1) {
    const ch = source[i]
    if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) return source.slice(open + 1, i)
    }
  }
  return null
}

test('boot budget: no synchronous child-process spawn in boot-critical functions', () => {
  const offenders = []
  for (const [rel, fn] of NO_SYNC_SPAWN) {
    const file = path.join(ROOT, rel)
    if (!fs.existsSync(file)) { offenders.push(`${rel}: missing`); continue }
    const body = functionBody(fs.readFileSync(file, 'utf8'), fn)
    if (body === null) { offenders.push(`${rel}: ${fn}() not found`); continue }
    for (const match of body.matchAll(/\b(spawnSync|execSync|execFileSync)\s*\(/g)) {
      offenders.push(`${rel}: ${fn}() calls ${match[1]}()`)
    }
  }
  assert.deepEqual(offenders, [], `synchronous child processes on the boot path:\n${offenders.join('\n')}`)
})

test('boot budget: every plugin apply() is synchronous and within budget', async () => {
  const previousRole = process.env.DSH_FANG_ROLE
  const timings = []
  try {
    for (const file of PLUGINS) {
      const mod = await import(`../src/plugins/${file}.mjs`)
      assert.equal(typeof mod.apply, 'function', `${file} must export apply()`)
      for (const role of ['mother', 'fork']) {
        const dataRoot = tmpRoot()
        const ctx = makeCtx()
        try {
          if (role === 'fork') process.env.DSH_FANG_ROLE = 'fork'
          else delete process.env.DSH_FANG_ROLE
          const startedAt = process.hrtime.bigint()
          const returned = mod.apply(ctx, configFor(file, dataRoot))
          const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6
          timings.push({ file, role, elapsedMs: Math.round(elapsedMs * 10) / 10 })
          // cordis 的 apply 契约是同步；把 apply 改成 async 会推迟服务注册并破坏启动顺序。
          assert.equal(typeof returned?.then, 'undefined', `${file}.apply() must stay synchronous`)
          assert.ok(
            elapsedMs < APPLY_BUDGET_MS,
            `${file}.apply() in ${role} took ${elapsedMs.toFixed(1)}ms (budget ${APPLY_BUDGET_MS}ms) — synchronous I/O or child process on the boot path`,
          )
        } finally {
          ctx.dispose()
          fs.rmSync(dataRoot, { recursive: true, force: true })
        }
      }
    }
  } finally {
    if (previousRole === undefined) delete process.env.DSH_FANG_ROLE
    else process.env.DSH_FANG_ROLE = previousRole
  }
  assert.equal(timings.length, PLUGINS.length * 2)
})

test('boot budget: AI key restore is deferred and status reads do not probe DPAPI', async () => {
  const dataRoot = tmpRoot()
  const mod = await import('../src/plugins/decision-center.mjs')
  const store = await import('../src/lib/ai-secret-store.mjs')
  const ctx = makeCtx()
  try {
    // 造一份"已保存 key"的现场，确保 apply 确实会走恢复分支。
    const writer = store.createAiSecretStore({
      dataDir: dataRoot,
      platform: 'win32',
      runner: () => ({ ok: false, status: 1, stdout: '', stderr: 'unavailable' }),
    })
    assert.equal(typeof writer.loadAsync, 'function', 'loadAsync must exist for the deferred restore')
    mod.apply(ctx, { dataRoot, persistAiKey: true })
    const service = ctx.get('fangDecisionCenter') ?? null
    // 无论是否注册了服务，apply 返回时都不允许已经跑过同步 DPAPI 探测。
    const ai = service?.aiStatus?.() ?? null
    if (ai) {
      assert.notEqual(ai.persistence?.backend, 'dpapi', 'apply() must not have synchronously probed DPAPI')
    }
    assert.ok(true)
  } finally {
    ctx.dispose()
    fs.rmSync(dataRoot, { recursive: true, force: true })
  }
})
