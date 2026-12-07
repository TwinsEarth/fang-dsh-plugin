// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 dsh-Fang contributors — see LICENSE-CORE.
// P0: accelerated core install / resolution (no real npm, no real CLI spawn).
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {
  ACCEL_PACKAGE,
  ACCEL_REGISTRY,
  accelNodeModulesRoot,
  acceleratedCoreInfo,
  acceleratedLayout,
  buildInstallArgs,
  buildInstallCommand,
  checkCliCandidate,
  installAcceleratedCore,
  installedAcceleratedVersion,
  isScriptEntry,
  nodeDirForNpm,
  readAcceleratedState,
  resolveAcceleratedCore,
  resolveNpmInvocation,
  withNodeOnPath,
  writeAcceleratedState,
} from '../src/lib/accelerated-install.mjs'

test('accelNodeModulesRoot: resolves <cli>/node_modules from the @twinsearth/dsh entry', () => {
  const cli = path.resolve(os.tmpdir(), 'accel', 'cli')
  const entry = path.join(cli, 'node_modules', '@twinsearth', 'dsh', 'lib', 'bin.js')
  assert.equal(accelNodeModulesRoot(entry), path.join(cli, 'node_modules'))
  assert.equal(accelNodeModulesRoot(''), '')
  // arbitrary entry shape: falls back to walking up to a node_modules directory
  const plain = path.join(cli, 'node_modules', 'some-pkg', 'bin.js')
  assert.equal(accelNodeModulesRoot(plain), path.join(cli, 'node_modules'))
  assert.equal(accelNodeModulesRoot(path.join(os.tmpdir(), 'nowhere', 'bin.js')), '')
})

function tmp(prefix = 'fang-accel-install-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix))
}

function fakeInstall(root, version = '3.5.0') {
  const layout = acceleratedLayout(root)
  fs.mkdirSync(path.dirname(layout.cliPath), { recursive: true })
  fs.writeFileSync(layout.packageFile, JSON.stringify({ name: ACCEL_PACKAGE, version }))
  fs.writeFileSync(layout.cliPath, '// fake accelerated cli\n')
  return layout
}

test('layout: install root, state file and JS entry path', () => {
  const layout = acceleratedLayout('C:/fang-home')
  assert.equal(layout.root, path.join('C:/fang-home', 'accel'))
  assert.equal(layout.cliDir, path.join('C:/fang-home', 'accel', 'cli'))
  assert.equal(layout.cliPath, path.join('C:/fang-home', 'accel', 'cli', 'node_modules', '@twinsearth', 'dsh', 'lib', 'bin.js'))
})

test('checkCliCandidate: JS entry accepted, .cmd shim and missing file rejected', () => {
  const root = tmp()
  const layout = fakeInstall(root)
  assert.equal(isScriptEntry(layout.cliPath), true)
  assert.deepEqual(checkCliCandidate(layout.cliPath), { ok: true, cliPath: path.resolve(layout.cliPath) })
  assert.equal(checkCliCandidate(path.join(root, 'dsh.cmd')).ok, false)
  assert.equal(checkCliCandidate(path.join(root, 'dsh.cmd')).reason, 'not-a-js-entry')
  assert.equal(checkCliCandidate(path.join(root, 'nope.js')).reason, 'missing')
})

test('resolveAcceleratedCore: config → env → state → layout, with search trail', () => {
  const root = tmp()
  const missing = resolveAcceleratedCore({ cliPath: '', env: {}, fangHome: root })
  assert.equal(missing.ok, false)
  assert.equal(missing.error, 'accelerated-cli-missing')
  assert.equal(missing.searched.length, 4)
  assert.equal(missing.searched.at(-1).reason, 'missing')

  const layout = fakeInstall(root)
  const byLayout = resolveAcceleratedCore({ cliPath: '', env: {}, fangHome: root })
  assert.equal(byLayout.ok, true)
  assert.equal(byLayout.source, 'layout')
  assert.equal(byLayout.cliPath, path.resolve(layout.cliPath))

  const other = path.join(root, 'other', 'bin.js')
  fs.mkdirSync(path.dirname(other), { recursive: true })
  fs.writeFileSync(other, '// other\n')
  const byConfig = resolveAcceleratedCore({ cliPath: other, env: { FANG_ACCEL_CLI: layout.cliPath }, fangHome: root })
  assert.equal(byConfig.ok, true)
  assert.equal(byConfig.source, 'config')

  const byEnv = resolveAcceleratedCore({ cliPath: '', env: { FANG_ACCEL_CLI: other }, fangHome: root })
  assert.equal(byEnv.ok, true)
  assert.equal(byEnv.source, 'env:FANG_ACCEL_CLI')

  writeAcceleratedState(root, { version: '3.5.0', cliPath: path.resolve(layout.cliPath), installedAt: 'now' })
  const byState = resolveAcceleratedCore({ cliPath: '', env: {}, fangHome: root })
  assert.equal(byState.ok, true)
  assert.equal(byState.source, 'state')
})

test('installAcceleratedCore: reuses a matching install without spawning npm', async () => {
  const root = tmp()
  fakeInstall(root, '3.5.0')
  writeAcceleratedState(root, { version: '3.5.0', cliPath: path.resolve(acceleratedLayout(root).cliPath), installedAt: 'first' })
  let spawned = 0
  const result = await installAcceleratedCore({
    fangHome: root,
    version: '3.5.0',
    spawnImpl: () => { spawned += 1; throw new Error('must not spawn') },
  })
  assert.equal(result.ok, true)
  assert.equal(result.reused, true)
  assert.equal(spawned, 0)
  assert.equal(installedAcceleratedVersion(root), '3.5.0')
  assert.equal(readAcceleratedState(root).version, '3.5.0')
})

test('installAcceleratedCore: reports npm failure and keeps no state', async () => {
  const root = tmp()
  const result = await installAcceleratedCore({
    fangHome: root,
    version: '9.9.9',
    spawnImpl: () => ({
      stdout: { on: () => {} },
      stderr: { on: () => {} },
      once(event, cb) { if (event === 'exit') setTimeout(() => cb(1), 0); return this },
      kill: () => {},
    }),
  })
  assert.equal(result.ok, false)
  assert.equal(result.error, 'install-failed')
  assert.equal(readAcceleratedState(root), null)
})

test('installAcceleratedCore: resolves npm and passes npmjs registry isolation to the child', async () => {
  const root = tmp('fang-accel-npm-')
  const tools = tmp('fang-accel-npm-bin-')
  const npmBin = path.join(tools, 'fake-npm')
  fs.writeFileSync(npmBin, '#!/bin/sh\n')
  let captured = null
  const result = await installAcceleratedCore({
    fangHome: root,
    version: '3.5.0',
    npmBin,
    env: {},
    spawnImpl: (command, args, options) => {
      captured = { command, args, options }
      fakeInstall(root, '3.5.0')
      return {
        stdout: { on: () => {} },
        stderr: { on: () => {} },
        once(event, cb) { if (event === 'exit') setTimeout(() => cb(0), 0); return this },
        kill: () => {},
      }
    },
  })
  assert.equal(result.ok, true, JSON.stringify(result).slice(0, 1000))
  assert.equal(result.npm.source, 'env:FANG_NPM_BIN')
  assert.equal(result.npm.registry, ACCEL_REGISTRY)
  assert.ok(captured.args.includes(`--registry=${ACCEL_REGISTRY}`))
  assert.ok(captured.args.includes(`--@twinsearth:registry=${ACCEL_REGISTRY}`))
  assert.ok(captured.args.includes('--replace-registry-host=never'))
  assert.equal(captured.options.env.npm_config_registry, ACCEL_REGISTRY)
  assert.equal(readAcceleratedState(root).registry, ACCEL_REGISTRY)
  assert.equal(readAcceleratedState(root).npmSource, 'env:FANG_NPM_BIN')
})

test('installAcceleratedCore: an unusable explicit npm fails before spawn', async () => {
  const root = tmp()
  let spawned = 0
  const result = await installAcceleratedCore({
    fangHome: root,
    npmBin: path.join(root, 'missing', 'npm'),
    spawnImpl: () => { spawned += 1 },
  })
  assert.equal(result.ok, false)
  assert.equal(result.error, 'npm-not-found')
  assert.equal(spawned, 0)
  assert.match(result.detail, /FANG_NPM_BIN/)
})

test('installAcceleratedCore: requires fangHome', async () => {
  const result = await installAcceleratedCore({ fangHome: '' })
  assert.equal(result.ok, false)
  assert.equal(result.error, 'fang-home-missing')
})

test('buildInstallCommand: pinned spec, npmjs registry and no mirror rewrite', () => {
  const spec = buildInstallCommand({ cliDir: 'C:/fang-home/accel/cli', version: '3.5.0', npmBin: 'npm' })
  assert.equal(spec.command, 'npm')
  assert.equal(spec.spec, '@twinsearth/dsh@3.5.0')
  assert.equal(spec.registry, ACCEL_REGISTRY)
  assert.deepEqual(spec.args, [
    'install', '--prefix', path.resolve('C:/fang-home/accel/cli'),
    '--no-audit', '--no-fund', '--loglevel=error',
    `--registry=${ACCEL_REGISTRY}`,
    `--@twinsearth:registry=${ACCEL_REGISTRY}`,
    '--replace-registry-host=never',
    '@twinsearth/dsh@3.5.0',
  ])
  assert.deepEqual(buildInstallArgs({ cliDir: 'C:/fang-home/accel/cli', version: '3.5.0' }), spec.args)
})

test('resolveNpmInvocation: explicit npm path wins and a JS CLI is spawned by its node', () => {
  const root = tmp('fang-npm-resolve-')
  const nodeBin = path.join(root, 'bin', 'node')
  const npmCli = path.join(root, 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')
  fs.mkdirSync(path.dirname(nodeBin), { recursive: true })
  fs.mkdirSync(path.dirname(npmCli), { recursive: true })
  fs.writeFileSync(nodeBin, '// fake node\n')
  fs.writeFileSync(npmCli, '// fake npm cli\n')

  const resolved = resolveNpmInvocation({ npmBin: npmCli, execPath: nodeBin, platform: 'test', env: {}, home: root })
  assert.equal(resolved.ok, true)
  assert.equal(resolved.command, nodeBin)
  assert.deepEqual(resolved.argsPrefix, [npmCli])
  assert.equal(resolved.source, 'env:FANG_NPM_BIN')
  assert.equal(resolved.kind, 'node-cli')

  const missing = resolveNpmInvocation({ npmBin: path.join(root, 'missing.js'), platform: 'test', env: {}, home: root })
  assert.equal(missing.ok, false)
  assert.equal(missing.error, 'npm-not-found')
})

test('resolveNpmInvocation: sees Node-bundled npm when the host PATH has no npm', () => {
  const root = tmp('fang-npm-node-')
  const binDir = path.join(root, 'bin')
  const nodeBin = path.join(binDir, 'node')
  const npmCli = path.join(root, 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')
  fs.mkdirSync(binDir, { recursive: true })
  fs.mkdirSync(path.dirname(npmCli), { recursive: true })
  fs.writeFileSync(nodeBin, '// fake node\n')
  fs.writeFileSync(npmCli, '// fake npm cli\n')

  const resolved = resolveNpmInvocation({
    execPath: nodeBin, platform: 'test', env: { PATH: '/usr/bin:/bin' }, home: root,
  })
  assert.equal(resolved.ok, true)
  assert.equal(resolved.source, 'node-bundled')
  assert.equal(resolved.command, nodeBin)
  assert.deepEqual(resolved.argsPrefix, [npmCli])
})

test('resolveNpmInvocation: falls back to the Doubao sandbox runtime, then PATH', () => {
  const root = tmp('fang-npm-sandbox-')
  const base = path.join(root, 'Library', 'Application Support', 'Doubao', 'sandbox_runtime', 'bases', 'base-1')
  const nodeBin = path.join(base, 'bin', 'node')
  const npmCli = path.join(base, 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js')
  fs.mkdirSync(path.dirname(nodeBin), { recursive: true })
  fs.mkdirSync(path.dirname(npmCli), { recursive: true })
  fs.writeFileSync(nodeBin, '// sandbox node\n')
  fs.writeFileSync(npmCli, '// sandbox npm\n')

  const bySandbox = resolveNpmInvocation({ execPath: path.join(root, 'no-node'), platform: 'darwin', env: {}, home: root })
  assert.equal(bySandbox.ok, true)
  assert.equal(bySandbox.source, 'doubao-sandbox')
  assert.equal(bySandbox.command, nodeBin)
  assert.deepEqual(bySandbox.argsPrefix, [npmCli])

  const winRoot = tmp('fang-npm-sandbox-win-')
  const winBase = path.join(winRoot, 'Doubao', 'sandbox_runtime', 'bases', 'base-win')
  const winNode = path.join(winBase, 'node', 'node.exe')
  const winNpm = path.join(winBase, 'node', 'node_modules', 'npm', 'bin', 'npm-cli.js')
  fs.mkdirSync(path.dirname(winNode), { recursive: true })
  fs.mkdirSync(path.dirname(winNpm), { recursive: true })
  fs.writeFileSync(winNode, '// win sandbox node\n')
  fs.writeFileSync(winNpm, '// win sandbox npm\n')
  const byWinSandbox = resolveNpmInvocation({
    execPath: path.join(winRoot, 'no-node'), platform: 'win32', env: { LOCALAPPDATA: winRoot }, home: winRoot,
  })
  assert.equal(byWinSandbox.ok, true)
  assert.equal(byWinSandbox.source, 'doubao-sandbox')
  assert.equal(byWinSandbox.command, winNode)
  assert.deepEqual(byWinSandbox.argsPrefix, [winNpm])

  const pathRoot = fs.mkdtempSync(path.join(process.cwd(), '.fang-npm-path-'))
  const binDir = path.join(pathRoot, 'bin')
  const npmBin = path.join(binDir, 'npm')
  fs.mkdirSync(binDir, { recursive: true })
  fs.writeFileSync(npmBin, '#!/bin/sh\n')
  // Keep the PATH hint drive-letter-free so the POSIX delimiter branch is
  // exercised even when TMP lives on a Windows drive. The temp root is under
  // cwd so path.relative cannot fall back to an absolute drive path.
  const pathHint = path.relative(process.cwd(), binDir)
  const byPath = resolveNpmInvocation({
    execPath: path.join(pathRoot, 'no-node'), platform: 'test', env: { PATH: pathHint }, home: pathRoot,
  })
  assert.equal(byPath.ok, true)
  assert.equal(byPath.source, 'path')
  assert.equal(path.resolve(byPath.command), path.resolve(npmBin))
  fs.rmSync(pathRoot, { recursive: true, force: true })
})

test('resolveNpmInvocation: no npm anywhere returns a structured search trail', () => {
  const root = tmp('fang-npm-empty-')
  const resolved = resolveNpmInvocation({
    execPath: path.join(root, 'missing', 'node'), platform: 'test', env: {}, home: root,
  })
  assert.equal(resolved.ok, false)
  assert.equal(resolved.error, 'npm-not-found')
  assert.ok(resolved.searched.length > 0)
  assert.match(resolved.detail, /npm not found/)
})

test('acceleratedCoreInfo: same truth as the resolver, plus install metadata', () => {
  const root = tmp()
  fakeInstall(root, '3.5.0')
  const info = acceleratedCoreInfo({ fangHome: root, env: {} })
  assert.equal(info.installed, true)
  assert.equal(info.version, '3.5.0')
  assert.equal(info.error, null)
  assert.equal(info.layout.root, path.join(root, 'accel'))

  const empty = acceleratedCoreInfo({ fangHome: tmp(), env: {} })
  assert.equal(empty.installed, false)
  assert.equal(empty.error, 'accelerated-cli-missing')
  assert.ok(Array.isArray(empty.searched))
})

test('nodeDirForNpm: only returns a directory that really holds the node binary', () => {
  const nodeDir = path.dirname(process.execPath)
  assert.equal(nodeDirForNpm({ ok: true, kind: 'node-cli', command: process.execPath }), nodeDir)
  assert.equal(nodeDirForNpm({ ok: true, kind: 'bin', npmPath: path.join(nodeDir, 'npm.cmd') }), nodeDir)
  assert.equal(nodeDirForNpm({ ok: false, error: 'npm-not-found' }), '')
  assert.equal(nodeDirForNpm({ ok: true, kind: 'bin', npmPath: path.join(tmp(), 'npm') }), '')
})

test('withNodeOnPath: prepends once, keeps the rest of PATH and never mutates the input', () => {
  const delimiter = process.platform === 'win32' ? ';' : ':'
  const dir = path.join(tmp(), 'node-bin')
  const base = { PATH: ['/usr/bin', '/bin'].join(delimiter), KEEP: '1' }
  const env = withNodeOnPath(base, dir)
  const parts = env.PATH.split(delimiter)
  assert.equal(parts[0], dir)
  assert.deepEqual(parts.slice(1), ['/usr/bin', '/bin'])
  assert.equal(env.KEEP, '1')
  assert.deepEqual(base, { PATH: ['/usr/bin', '/bin'].join(delimiter), KEEP: '1' })
  assert.equal(withNodeOnPath(env, dir).PATH, env.PATH)
  assert.deepEqual(withNodeOnPath(base, ''), base)
})

test('installAcceleratedCore: puts the npm node directory on the child PATH (koffi postinstall)', async () => {
  const root = tmp('fang-accel-path-')
  const tools = tmp('fang-accel-path-npm-')
  const npmCli = path.join(tools, 'npm-cli.js')
  fs.writeFileSync(npmCli, '// fake npm cli\n')
  let captured = null
  const result = await installAcceleratedCore({
    fangHome: root,
    version: '3.5.0',
    npmBin: npmCli,
    env: { PATH: '' },
    spawnImpl: (command, args, options) => {
      captured = { command, args, options }
      fakeInstall(root, '3.5.0')
      return {
        stdout: { on: () => {} },
        stderr: { on: () => {} },
        once(event, cb) { if (event === 'exit') setTimeout(() => cb(0), 0); return this },
        kill: () => {},
      }
    },
  })
  assert.equal(result.ok, true, JSON.stringify(result).slice(0, 1000))
  assert.equal(captured.command, process.execPath)
  const first = String(captured.options.env.PATH ?? captured.options.env.Path ?? '').split(path.delimiter)[0]
  assert.equal(first, path.dirname(process.execPath))
})

