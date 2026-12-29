import { apiUrl, getStoredToken, setStoredToken } from './api'

export const REMEMBERED_WORKER_KEY = 'perle-noir-remembered-worker'
export const REGISTRATION_ENABLED_KEY = 'perle-noir-registration-enabled'

export function normalizeGhanaPhoneClient(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (!digits) return ''

  let normalized = ''
  if (digits.startsWith('00233')) {
    normalized = digits.slice(2)
  } else if (digits.startsWith('233')) {
    normalized = digits
  } else if (digits.startsWith('0') && digits.length === 10) {
    normalized = `233${digits.slice(1)}`
  } else if (digits.length === 9) {
    normalized = `233${digits}`
  }

  return /^233\d{9}$/.test(normalized) ? normalized : ''
}

/**
 * Deterministic SHA-256 PIN hash for localStorage comparison.
 * Avoids keeping raw 4-digit PINs in plaintext.
 */
export async function hashPinClient(pin, salt = 'perle-noir-v1') {
  const text = `${salt}:${String(pin)}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text)
    const digest = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Minimal deterministic fallback if crypto.subtle unavailable (non-HTTPS LAN testing)
  let h = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `fnv-${(h >>> 0).toString(16)}`
}

export function loadRememberedWorker() {
  try {
    const raw = localStorage.getItem(REMEMBERED_WORKER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.phone ? parsed : null
  } catch {
    return null
  }
}

export function saveRememberedWorker(worker) {
  try {
    if (!worker) {
      localStorage.removeItem(REMEMBERED_WORKER_KEY)
      return
    }
    localStorage.setItem(REMEMBERED_WORKER_KEY, JSON.stringify(worker))
  } catch {}
}

export function loadRegistrationEnabled() {
  try {
    const raw = localStorage.getItem(REGISTRATION_ENABLED_KEY)
    // Default OFF so only login is exposed until a worker opens registration
    if (raw === null) return false
    return raw === 'true'
  } catch {
    return false
  }
}

export function saveRegistrationEnabled(enabled) {
  try {
    localStorage.setItem(REGISTRATION_ENABLED_KEY, enabled ? 'true' : 'false')
  } catch {}
}

export async function fetchRegistrationSetting() {
  const endpoint = apiUrl('/api/settings/registration')
  try {
    const res = await fetch(endpoint)
    if (res.ok) {
      const data = await res.json()
      if (typeof data?.registrationEnabled === 'boolean') {
        saveRegistrationEnabled(data.registrationEnabled)
        return data.registrationEnabled
      }
    }
  } catch {}
  return loadRegistrationEnabled()
}

export async function updateRegistrationSetting(enabled) {
  saveRegistrationEnabled(enabled)
  const endpoint = apiUrl('/api/settings/registration')
  const token = getStoredToken()
  try {
    await fetch(endpoint, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ registrationEnabled: Boolean(enabled) }),
    })
  } catch {}
  return Boolean(enabled)
}

/**
 * Requests a 6-digit OTP via backend Arkesel OTP API (`POST /api/otp/generate`).
 */
export async function requestWorkerOtp(phone, purpose = 'any') {
  const endpoint = apiUrl('/api/otp/generate')
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, length: 6, expiry: 5, medium: 'sms', purpose }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data?.ok) return data
    return {
      ok: false,
      code: data?.code,
      message: data?.message || data?.error || 'Could not send code. Try again.',
    }
  } catch {
    return { ok: false, message: 'Could not reach the server. Try again.' }
  }
}

/**
 * Verifies a 6-digit OTP via backend Arkesel OTP API (`POST /api/otp/verify`).
 */
export async function verifyWorkerOtp(phone, code, purpose = 'any') {
  const endpoint = apiUrl('/api/otp/verify')
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, code: String(code || '').trim(), purpose }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data?.ok) return data
    return {
      ok: false,
      code: data?.code,
      message: data?.message || data?.error || 'Invalid or expired code.',
    }
  } catch {
    return { ok: false, message: 'Could not reach the server. Try again.' }
  }
}

export async function registerWorkerOnBackend(payload) {
  const endpoint = apiUrl('/api/workers/register')
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data?.worker) {
      if (data.token) setStoredToken(data.token)
      return { ok: true, worker: data.worker, pendingApproval: Boolean(data.pendingApproval) }
    }
    return {
      ok: false,
      error: data?.error || data?.message || `Could not create worker account (HTTP ${res.status}).`,
    }
  } catch {
    return { ok: false, error: 'Could not reach the backend to register. Please try again.' }
  }
}

export async function updateWorkerProfileOnBackend(payload) {
  const endpoint = apiUrl('/api/workers/profile')
  const token = getStoredToken()
  try {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data?.worker) {
      return { ok: true, worker: data.worker }
    }
    return {
      ok: false,
      error: data?.error || data?.message || 'Could not update profile. Try again.',
    }
  } catch {
    return { ok: false, error: 'Could not reach the server. Try again.' }
  }
}

export async function lookupWorkerOnBackend(phone, verificationToken) {
  const endpoint = apiUrl('/api/workers/lookup')
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, verificationToken }),
    })
    if (res.ok) {
      const data = await res.json()
      if (data?.found && data.worker) return data.worker
    }
  } catch {}
  return null
}

export async function verifyWorkerPinOnBackend(phone, pin) {
  const endpoint = apiUrl('/api/workers/verify-pin')
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, pin }),
    })
    if (res.ok) {
      const data = await res.json()
      if (data?.token) setStoredToken(data.token)
      return { checked: true, valid: Boolean(data?.valid), worker: data?.worker || null }
    }
    if (res.status === 401) {
      return { checked: true, valid: false, worker: null }
    }
  } catch {}
  return { checked: false, valid: false, worker: null }
}
