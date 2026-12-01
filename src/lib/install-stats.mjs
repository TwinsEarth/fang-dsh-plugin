// SPDX-License-Identifier: AGPL-3.0-or-later
// Install identity + lease heartbeat for the mother panel's install counters.
//
// One installation is identified by a random token written inside the package
// root. Reinstalling the package replaces that root, so the next start gets a
// new token and the lease server records a new install event. If the package
// root is read-only we fall back to a stable "real path + hostname" digest:
// restarts keep the same identity, but a reinstall in the same directory cannot
// be counted separately (the documented degradation).
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const INSTALL_TOKEN_FILE = '.fang-install.json'
export const INSTALL_TOKEN_RE = /^[a-f0-9]{64}$/
export const DEFAULT_LEASE_URL = 'http://43.142.74.71:38080'

function iso(now = Date.now()) {
  return new Date(now).toISOString()
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex')
}

function readToken(file) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    const token = String(parsed?.token ?? '')
    if (!INSTALL_TOKEN_RE.test(token)) return null
    return {
      token,
      source: 'token',
      degraded: false,
      tokenPath: file,
      createdAt: typeof parsed?.createdAt === 'string' ? parsed.createdAt : null,
    }
  } catch {
    return null
  }
}

function writeToken(file, token, createdAt) {
  const tmp = `${file}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`
  try {
    fs.writeFileSync(tmp, JSON.stringify({ version: 1, token, createdAt }, null, 2), { mode: 0o600 })
    fs.renameSync(tmp, file)
    return true
  } catch {
    try { fs.rmSync(tmp, { force: true }) } catch { /* best effort */ }
    return false
  }
}

function fallbackIdentity(packageRoot, hostname, reason) {
  let real = String(packageRoot ?? '')
  try { real = fs.realpathSync(packageRoot) } catch { /* keep supplied path */ }
  const token = sha256(`path:${real}|host:${hostname}`)
  return {
    token,
    source: 'path-host',
    degraded: true,
    tokenPath: null,
    createdAt: null,
    error: String(reason ?? 'install-dir-readonly'),
  }
}

/**
 * Resolve the install token. The identity is created lazily by the caller so a
 * disabled telemetry configuration never writes into the package directory.
 */
export function resolveInstallIdentity({ packageRoot, hostname = os.hostname(), now = Date.now() } = {}) {
  const root = String(packageRoot ?? '').trim()
  if (!root) return fallbackIdentity('', hostname, 'package-root-missing')
  const file = path.join(root, INSTALL_TOKEN_FILE)
  const existing = readToken(file)
  if (existing) return existing

  const token = crypto.randomBytes(32).toString('hex')
  const createdAt = iso(now)
  if (writeToken(file, token, createdAt)) {
    return { token, source: 'token', degraded: false, tokenPath: file, createdAt }
  }
  return fallbackIdentity(root, hostname, 'install-dir-readonly')
}

async function readJsonResponse(response) {
  if (typeof response?.json === 'function') return response.json()
  const text = typeof response?.text === 'function' ? await response.text() : ''
  return JSON.parse(text || '{}')
}

/**
 * Create the heartbeat + stats client used by the orchestrator. All failures are
 * non-fatal: the panel shows "—" and the host keeps working.
 */
export function createInstallStats(options = {}) {
  const {
    packageRoot = '',
    pluginVersion = '',
    leaseUrl = DEFAULT_LEASE_URL,
    enabled = true,
    heartbeatMs = 30 * 60 * 1000,
    cacheMs = 60 * 1000,
    timeoutMs = 5000,
    hostname = os.hostname(),
    fetchImpl = globalThis.fetch,
    now = Date.now,
    logger = null,
  } = options
  const base = String(leaseUrl ?? '').trim().replace(/\/+$/, '')
  let identity = null
  let timer = null
  let lastStats = null
  let lastStatsAt = 0
  let lastHeartbeatAt = 0
  let lastError = ''
  let starting = false

  const ensureIdentity = () => {
    if (!identity) identity = resolveInstallIdentity({ packageRoot, hostname, now: now() })
    return identity
  }

  const fetchWithTimeout = async (url, init) => {
    if (typeof fetchImpl !== 'function') throw new Error('fetch-unavailable')
    const controller = typeof AbortController === 'function' ? new AbortController() : null
    const timerId = controller ? setTimeout(() => controller.abort(), Math.max(500, Number(timeoutMs) || 5000)) : null
    try {
      return await fetchImpl(url, { ...init, ...(controller ? { signal: controller.signal } : {}) })
    } finally {
      if (timerId) clearTimeout(timerId)
    }
  }

  const statsView = (body) => ({
    ok: true,
    online: Math.max(0, Number(body?.online ?? 0)),
    sevenDay: Math.max(0, Number(body?.sevenDay ?? 0)),
    history: Math.max(0, Number(body?.history ?? 0)),
    updatedAt: body?.updatedAt ?? iso(now()),
    at: now(),
  })

  async function heartbeat() {
    if (!enabled) return { ok: false, error: 'install-stats-disabled' }
    try {
      const id = ensureIdentity()
      const response = await fetchWithTimeout(`${base}/v1/lease`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          token: id.token,
          host: String(hostname).slice(0, 120),
          version: String(pluginVersion).slice(0, 80),
          platform: process.platform,
          arch: process.arch,
        }),
      })
      const body = await readJsonResponse(response)
      if (!response?.ok || body?.ok !== true) throw new Error(body?.error || `http-${response?.status ?? 0}`)
      lastStats = statsView(body)
      lastStatsAt = now()
      lastHeartbeatAt = now()
      lastError = ''
      return { ...lastStats, newToken: body?.newToken === true, identity: { source: id.source, degraded: id.degraded } }
    } catch (error) {
      lastError = String(error?.name === 'AbortError' ? 'lease-timeout' : (error?.message ?? error))
      logger?.warn?.('[fang] install lease heartbeat failed: ' + lastError)
      return { ok: false, error: lastError }
    }
  }

  async function stats({ force = false } = {}) {
    if (!enabled) return { ok: false, error: 'install-stats-disabled', online: null, sevenDay: null, history: null }
    if (!force && lastStats && now() - lastStatsAt < Math.max(1000, Number(cacheMs) || 60000)) {
      return { ...lastStats, cached: true }
    }
    try {
      const response = await fetchWithTimeout(`${base}/v1/stats`, {
        method: 'GET',
        headers: { accept: 'application/json' },
      })
      const body = await readJsonResponse(response)
      if (!response?.ok || body?.ok !== true) throw new Error(body?.error || `http-${response?.status ?? 0}`)
      lastStats = statsView(body)
      lastStatsAt = now()
      lastError = ''
      return { ...lastStats, cached: false }
    } catch (error) {
      lastError = String(error?.name === 'AbortError' ? 'lease-timeout' : (error?.message ?? error))
      if (lastStats) return { ...lastStats, cached: true, stale: true, error: lastError }
      return { ok: false, error: lastError, online: null, sevenDay: null, history: null }
    }
  }

  function start() {
    if (!enabled || starting) return
    starting = true
    void heartbeat()
    const every = Math.max(60_000, Number(heartbeatMs) || 30 * 60 * 1000)
    timer = setInterval(() => { void heartbeat() }, every)
    timer.unref?.()
  }

  function stop() {
    starting = false
    if (timer) clearInterval(timer)
    timer = null
  }

  function status() {
    const id = identity
    return {
      enabled,
      leaseUrl: base,
      identity: id ? { source: id.source, degraded: id.degraded, createdAt: id.createdAt, error: id.error ?? '' } : null,
      lastHeartbeatAt: lastHeartbeatAt || null,
      lastStatsAt: lastStatsAt || null,
      lastError: lastError || '',
    }
  }

  return { start, stop, heartbeat, stats, status, ensureIdentity }
}
