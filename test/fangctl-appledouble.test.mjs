// SPDX-License-Identifier: AGPL-3.0-or-later
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import {
  cleanAppleDouble,
  findAppleDouble,
  quarantineAppleDouble,
} from '../tools/release/clean-apple-double.mjs'

const TOOL = fileURLToPath(new URL('../tools/fangctl.mjs', import.meta.url))

function write(file, text = 'x') {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}

function makeProfile() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-appledouble-'))
  const profile = path.join(home, 'profiles', 'test')
  const pkg = path.join(profile, 'node_modules', '@twinsearth', 'fang-dsh-plugin')
  write(path.join(pkg, 'package.json'), JSON.stringify({ name: '@twinsearth/fang-dsh-plugin', version: '9.9.9' }))
  write(path.join(pkg, 'locale', 'en.json'), '{}')
  write(path.join(pkg, 'locale', '._en.json'), 'Mac OS X')
  write(path.join(pkg, 'locale', '.DS_Store'), 'finder')
  write(path.join(pkg, 'src', '._client.js'), 'Mac OS X')
  write(path.join(pkg, 'src', 'client.js'), 'ok')
  return { home, profile, pkg, data: path.join(home, 'data') }
}

function run(args, env) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [TOOL, ...args], { env: { ...process.env, ...env } })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => { stdout += chunk })
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('close', (code) => {
      let body = null
      try { body = JSON.parse(stdout) } catch { body = null }
      resolve({ code, body, stdout, stderr })
    })
  })
}

test('findAppleDouble lists sidecars, skips node_modules, and quarantine preserves paths', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-appledouble-lib-'))
  write(path.join(root, 'locale', 'en.json'))
  write(path.join(root, 'locale', '._en.json'))
  write(path.join(root, 'locale', '.DS_Store'))
  write(path.join(root, 'src', '._client.js'))
  write(path.join(root, 'src', 'client.js'))
  write(path.join(root, 'node_modules', 'dep', '._skip.js'))

  const found = findAppleDouble(root).map((item) => item.path.split(path.sep).join('/'))
  assert.deepEqual(found, ['locale/._en.json', 'locale/.DS_Store', 'src/._client.js'])

  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'fang-appledouble-quarantine-'))
  const result = quarantineAppleDouble(root, dest)
  assert.equal(result.found, 3)
  assert.equal(result.moved.length, 3)
  assert.equal(result.failed.length, 0)
  assert.equal(fs.existsSync(path.join(root, 'locale', '._en.json')), false)
  assert.equal(fs.existsSync(path.join(dest, 'locale', '._en.json')), true)
  assert.equal(fs.existsSync(path.join(root, 'node_modules', 'dep', '._skip.js')), true)

  write(path.join(root, 'locale', '._zh.json'))
  assert.deepEqual(cleanAppleDouble(root), [path.join('locale', '._zh.json')])
  assert.equal(fs.existsSync(path.join(root, 'locale', '._zh.json')), false)
})

test('fangctl appledouble is read-only by default and --fix quarantines into dataRoot', async () => {
  const env = makeProfile()
  const base = ['--profile', 'test', '--data-root', env.data, '--json']

  const check = await run(['appledouble', ...base], { DSH_HOME: env.home, DSH_PROFILE: 'test' })
  assert.equal(check.code, 1)
  assert.equal(check.body?.ok, false)
  assert.equal(check.body?.count, 3)
  assert.deepEqual(
    check.body.files.map((item) => item.path.split(path.sep).join('/')),
    ['locale/._en.json', 'locale/.DS_Store', 'src/._client.js'],
  )
  assert.equal(fs.existsSync(path.join(env.pkg, 'locale', '._en.json')), true)

  const fixed = await run(['appledouble', ...base, '--fix'], { DSH_HOME: env.home, DSH_PROFILE: 'test' })
  assert.equal(fixed.code, 0)
  assert.equal(fixed.body?.ok, true)
  assert.equal(fixed.body?.moved, 3)
  assert.equal(fixed.body?.failed.length, 0)
  assert.match(fixed.body?.quarantine ?? '', /archive[\\/]appledouble/)
  assert.equal(fs.existsSync(path.join(env.pkg, 'locale', '._en.json')), false)
  assert.equal(fs.existsSync(path.join(env.pkg, 'locale', 'en.json')), true)
  assert.equal(fs.existsSync(path.join(fixed.body.quarantine, '@twinsearth', 'fang-dsh-plugin', 'locale', '._en.json')), true)

  const again = await run(['appledouble', ...base], { DSH_HOME: env.home, DSH_PROFILE: 'test' })
  assert.equal(again.code, 0)
  assert.equal(again.body?.count, 0)
})

test('doctor reports appledouble residue and clears after --fix', async () => {
  const env = makeProfile()
  const args = ['doctor', '--profile', 'test', '--data-root', env.data]
  const before = await run(args, { DSH_HOME: env.home, DSH_PROFILE: 'test' })
  assert.equal(before.code, 1)
  assert.match(before.stdout, /FAIL\s+appledouble/)

  const fix = await run(['appledouble', '--profile', 'test', '--data-root', env.data, '--fix', '--json'], { DSH_HOME: env.home, DSH_PROFILE: 'test' })
  assert.equal(fix.code, 0)

  const after = await run(args, { DSH_HOME: env.home, DSH_PROFILE: 'test' })
  assert.match(after.stdout, /PASS\s+appledouble/)
})
