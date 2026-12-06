// SPDX-License-Identifier: AGPL-3.0-or-later
// v3.13.4: a `.cmd` launcher that points at a renamed/removed host exe must not kill the fork.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {
  DEFAULT_HOST_EXE_NAME,
  MIN_HOST_EXE_BYTES,
  inspectLauncher,
  installRootOfLauncher,
  parseLauncherTarget,
  pickHostExe,
  resolveHostDirectLaunch,
} from '../src/lib/launcher-probe.mjs'
import { planLauncherFallback } from '../src/plugins/forker.mjs'

// The exact launcher shipped by the 2026-12-06 E:\Weng install (renamed Electron binary).
const SHIPPED_CMD = [
  '@echo off',
  'setlocal DisableDelayedExpansion',
  'set "ELECTRON_RUN_AS_NODE=1"',
  '"%~dp0..\\..\\..\\..\\DeepSeek Harness.exe" --expose-internals "%~dp0..\\..\\..\\app.asar\\dsh\\node_modules\\@deepseek-ai\\dsh-desktop-host\\lib\\cli.js" %*',
  'exit /b %errorlevel%',
  '',
].join('\r\n')

function makeInstall({ hostExeName = '脚手架+.exe', hostSize = 246523904, appAsar = true } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-launcher-'))
  const bin = path.join(root, 'resources', 'runtime', 'cli', 'bin')
  fs.mkdirSync(bin, { recursive: true })
  fs.writeFileSync(path.join(bin, 'dsh.cmd'), SHIPPED_CMD, 'utf8')
  if (appAsar) {
    fs.mkdirSync(path.join(root, 'resources'), { recursive: true })
    fs.writeFileSync(path.join(root, 'resources', 'app.asar'), '')
  }
  fs.writeFileSync(path.join(root, hostExeName), '')
  return { root, bin, launcher: path.join(bin, 'dsh.cmd'), hostExeName, hostSize }
}

test('parseLauncherTarget keeps the shipped exe and the entry args', () => {
  const { root, launcher } = makeInstall()
  try {
    const parsed = parseLauncherTarget(SHIPPED_CMD, launcher)
    assert.match(parsed.exe, /DeepSeek Harness\.exe$/u)
    if (process.platform === 'win32') {
      assert.equal(parsed.exe, path.join(root, DEFAULT_HOST_EXE_NAME))
    }
    assert.equal(parsed.entryArgs.length, 2)
    assert.equal(parsed.entryArgs[0], '--expose-internals')
    assert.match(parsed.entryArgs[1], /app\.asar[/\\]dsh[/\\]node_modules[/\\]@deepseek-ai[/\\]dsh-desktop-host[/\\]lib[/\\]cli\.js$/u)
    assert.ok(!parsed.entryArgs.includes('%*'))
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('parseLauncherTarget ignores control lines and unquoted relative entry points', () => {
  const body = [
    '@echo off',
    'set "ELECTRON_RUN_AS_NODE=1"',
    'if not exist "C:\\x\\y.exe" exit /b 1',
    'rem "C:\\old\\gone.exe"',
    'node "%CD%\\cli.js" %*',
  ].join('\n')
  const parsed = parseLauncherTarget(body, '')
  assert.equal(parsed.exe, '')
  assert.deepEqual(parsed.entryArgs, [])
})

test('inspectLauncher reports the missing target instead of guessing', () => {
  const { launcher } = makeInstall()
  try {
    const probe = inspectLauncher(launcher, { platform: 'win32', exists: () => false })
    assert.equal(probe.ok, false)
    assert.equal(probe.error, 'launcher-target-missing')
    assert.match(probe.target, /DeepSeek Harness\.exe$/u)
    assert.equal(probe.entryArgs[0], '--expose-internals')

    const healthy = inspectLauncher(launcher, { platform: 'win32', exists: () => true })
    assert.equal(healthy.ok, true)
    assert.equal(healthy.kind, 'shell')
  } finally {
    fs.rmSync(path.dirname(path.dirname(path.dirname(path.dirname(launcher)))), { recursive: true, force: true })
  }
})

test('inspectLauncher never blocks launchers it cannot judge', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-launcher-'))
  try {
    const plain = path.join(dir, 'dsh.cmd')
    fs.writeFileSync(plain, '@echo off\r\ncall something-else.bat %*\r\n', 'utf8')
    assert.equal(inspectLauncher(plain, { platform: 'win32' }).kind, 'unparsed')
    assert.equal(inspectLauncher(plain, { platform: 'win32' }).ok, true)
    assert.equal(inspectLauncher(path.join(dir, 'missing.cmd'), { platform: 'win32' }).ok, true)
    assert.equal(inspectLauncher('/usr/local/bin/dsh', { platform: 'win32' }).ok, true)
    assert.equal(inspectLauncher(plain, { platform: 'darwin' }).kind, 'not-win32')
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test('pickHostExe prefers the documented name, otherwise the largest real host', () => {
  const root = 'R:\\install'
  const present = new Set([`${root}\\Uninstall DeepSeek Harness.exe`, `${root}\\elevate.exe`])
  const sizes = {
    [`${root}\\Uninstall DeepSeek Harness.exe`]: 301887,
    [`${root}\\elevate.exe`]: 102400,
    [`${root}\\脚手架+.exe`]: 246523904,
    [`${root}\\性能模式—启动器.exe`]: 96256,
  }
  const deps = {
    exists: (file) => present.has(file),
    readdir: () => ['Uninstall DeepSeek Harness.exe', 'elevate.exe', '脚手架+.exe', '性能模式—启动器.exe'],
    stat: (file) => (sizes[file] === undefined ? null : { size: sizes[file] }),
  }
  assert.equal(pickHostExe(root, deps), `${root}\\脚手架+.exe`)
  present.add(`${root}\\DeepSeek Harness.exe`)
  sizes[`${root}\\DeepSeek Harness.exe`] = 246523904
  assert.equal(pickHostExe(root, deps), `${root}\\DeepSeek Harness.exe`)
  assert.equal(pickHostExe(root, { ...deps, exists: () => false, readdir: () => [], stat: () => null }), '')
})

test('pickHostExe refuses helpers that are smaller than a host binary', () => {
  const root = 'R:\\install'
  const small = path.join(root, 'tiny.exe')
  const host = path.join(root, 'renamed.exe')
  const deps = {
    exists: () => false,
    readdir: () => ['tiny.exe', 'renamed.exe'],
    stat: (file) => ({ size: file === host ? MIN_HOST_EXE_BYTES + 1 : MIN_HOST_EXE_BYTES - 1 }),
  }
  assert.equal(pickHostExe(root, deps), host)
})

test('resolveHostDirectLaunch turns a broken launcher into a shell-free host launch', () => {
  const { root, launcher } = makeInstall()
  try {
    assert.equal(installRootOfLauncher(launcher), root)
    const result = resolveHostDirectLaunch({
      launcherPath: launcher,
      entryArgs: ['--expose-internals', path.join(root, 'resources', 'app.asar', 'dsh', 'cli.js')],
      args: ['--profile', 'essence-runtime', '--port', '18000', '--no-open'],
      deps: { platform: 'win32', stat: () => ({ size: 246523904 }) },
    })
    assert.equal(result.ok, true)
    assert.equal(result.installRoot, root)
    assert.equal(path.basename(result.hostExe), '脚手架+.exe')
    assert.equal(result.spec.shell, false)
    assert.equal(result.spec.directHost, true)
    assert.equal(result.spec.nodeScript, false)
    assert.deepEqual(result.spec.args.slice(-5), ['--profile', 'essence-runtime', '--port', '18000', '--no-open'])
    assert.equal(result.spec.args[0], '--expose-internals')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('resolveHostDirectLaunch fails closed without an install root', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-launcher-'))
  try {
    const launcher = path.join(root, 'resources', 'runtime', 'cli', 'bin', 'dsh.cmd')
    fs.mkdirSync(path.dirname(launcher), { recursive: true })
    fs.writeFileSync(launcher, SHIPPED_CMD, 'utf8')
    const result = resolveHostDirectLaunch({ launcherPath: launcher, deps: { platform: 'win32' } })
    assert.equal(result.ok, false)
    assert.equal(result.error, 'install-root-missing')
    assert.equal(resolveHostDirectLaunch({ launcherPath: launcher, deps: { platform: 'darwin' } }).error, 'unsupported-platform')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('planLauncherFallback leaves a healthy launcher exactly as it was', () => {
  const { root, launcher } = makeInstall()
  try {
    const base = { command: launcher, args: ['--profile', 'essence-runtime'], shell: true, windowsHide: true }
    const planned = planLauncherFallback({ spec: base, cliPath: launcher, deps: { platform: 'win32', exists: () => true } })
    assert.equal(planned.spec, base)
    assert.equal(planned.launcher, null)
    assert.equal(planLauncherFallback({ spec: { command: 'node', args: [], shell: false }, cliPath: 'x.mjs' }).launcher, null)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('planLauncherFallback switches to a direct host launch when the target is gone', () => {
  const { root, launcher } = makeInstall()
  try {
    const planned = planLauncherFallback({
      spec: { command: launcher, args: [], shell: true, windowsHide: true },
      cliPath: launcher,
      profile: 'essence-runtime',
      port: 18002,
      deps: { platform: 'win32', stat: () => ({ size: 246523904 }) },
    })
    assert.equal(planned.spec.shell, false)
    assert.equal(planned.spec.directHost, true)
    assert.match(planned.spec.command, /脚手架\+\.exe$/u)
    assert.ok(planned.spec.args.includes('--expose-internals'))
    assert.deepEqual(planned.spec.args.slice(-5), ['--profile', 'essence-runtime', '--port', '18002', '--no-open'])
    assert.equal(planned.launcher.error, 'launcher-target-missing')
    assert.match(planned.launcher.launcherTarget, /DeepSeek Harness\.exe$/u)
    assert.equal(planned.launcher.installRoot, root)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test('planLauncherFallback reports why it could not fall back and keeps the old spec', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-launcher-'))
  try {
    const launcher = path.join(root, 'resources', 'runtime', 'cli', 'bin', 'dsh.cmd')
    fs.mkdirSync(path.dirname(launcher), { recursive: true })
    fs.writeFileSync(launcher, SHIPPED_CMD, 'utf8')
    const base = { command: launcher, args: [], shell: true, windowsHide: true }
    const planned = planLauncherFallback({ spec: base, cliPath: launcher, deps: { platform: 'win32' } })
    assert.equal(planned.spec, base)
    assert.equal(planned.launcher.error, 'launcher-target-missing')
    assert.equal(planned.launcher.fallbackError, 'install-root-missing')
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})
