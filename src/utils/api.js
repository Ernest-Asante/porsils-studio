const DEFAULT_API_URL = 'https://cjuchxrswitvkzbbqwaffkgi3a0zxjoa.lambda-url.eu-north-1.on.aws'
export const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '')
const SESSION_TOKEN_KEY = 'porsils-session-token'

export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return API_BASE ? `${API_BASE}${normalizedPath}` : normalizedPath
}

export function getStoredToken() {
  try {
    return localStorage.getItem(SESSION_TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(SESSION_TOKEN_KEY, token)
    else localStorage.removeItem(SESSION_TOKEN_KEY)
  } catch {}
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken()
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  let res
  try {
    res = await fetch(apiUrl(path), {
      ...options,
      credentials: 'include',
      headers,
    })
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Could not reach the server. Check your connection and try again.',
      data: null,
    }
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error: data?.error || data?.message || `Request failed (HTTP ${res.status})`,
      code: data?.code || null,
      data,
    }
  }
  return { ok: true, status: res.status, data }
}

// Helper: format Ghana Cedis consistently across the entire platform
export function formatGHS(value) {
  const num = Number(value) || 0
  return `GHS ${num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`
}

export function formatDateTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return String(iso)
  }
}
