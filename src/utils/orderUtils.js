import { normalizeGhanaPhoneClient } from './workerAuth'
import { apiUrl, getStoredToken } from './api'

export const ORDERS_STORAGE_KEY = 'perle-noir-orders'
export const LAST_TRACKED_ORDER_KEY = 'perle-noir-last-tracked-order'

export const ORDER_STATUS_META = {
  pending: {
    label: 'Pending',
    badgeClass:
      'border-amber-500/40 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  },
  in_progress: {
    label: 'In Progress',
    badgeClass:
      'border-[#EC4899]/45 bg-[#EC4899]/14 text-[#BE185D] dark:text-[#FBCFE8]',
  },
  completed: {
    label: 'Completed',
    badgeClass:
      'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass:
      'border-zinc-400/40 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400',
  },
}

/**
 * Generates a 10-digit numeric order ID (first digit 1-9 so it always has 10 digits).
 */
export function generateOrderId(existingIds = []) {
  const taken = new Set(existingIds)
  for (let attempt = 0; attempt < 25; attempt += 1) {
    let id = ''
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const buf = new Uint32Array(2)
      crypto.getRandomValues(buf)
      const first = 1 + (buf[0] % 9)
      const rest = String(buf[1]).padStart(9, '0').slice(-9)
      id = `${first}${rest}`
    } else {
      id = String(Math.floor(1000000000 + Math.random() * 9000000000))
    }
    if (!taken.has(id)) return id
  }
  return String(Date.now()).slice(-10).padStart(10, '1')
}

export function loadLocalOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((order) => order && !order.isSample)
  } catch {
    return []
  }
}

export function persistLocalOrders(orders) {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
  } catch {}
}

export async function createOrderInDb(orderPayload) {
  const endpoint = apiUrl('/api/orders')
  const token = getStoredToken()
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(orderPayload),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data?.order) {
      return { ok: true, order: { ...data.order, savedTo: 'firestore' } }
    }
    return {
      ok: false,
      status: res.status,
      error: data?.error || data?.message || `Could not place order (HTTP ${res.status}).`,
    }
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Could not reach the server. Check your connection and try again.',
    }
  }
}

export async function fetchOrdersFromDb() {
  const endpoint = apiUrl('/api/orders')
  const token = getStoredToken()
  try {
    const res = await fetch(endpoint, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data?.orders)) return data.orders
    }
  } catch {
    // Offline or awaiting serviceAccountKey.json
  }
  return null
}

export async function updateOrderStatusInDb(orderId, status, attendedBy) {
  const endpoint = apiUrl(`/api/orders/${orderId}/status`)
  const token = getStoredToken()
  try {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ status, attendedBy }),
    })
    if (res.ok) {
      const data = await res.json()
      return data?.order || null
    }
  } catch {
    // Handled locally
  }
  return null
}

export function loadLastTrackedOrderId() {
  try {
    const raw = localStorage.getItem(LAST_TRACKED_ORDER_KEY) || ''
    return /^\d{10}$/.test(raw) ? raw : ''
  } catch {
    return ''
  }
}

export function saveLastTrackedOrderId(orderId) {
  try {
    if (/^\d{10}$/.test(String(orderId || ''))) {
      localStorage.setItem(LAST_TRACKED_ORDER_KEY, String(orderId))
    }
  } catch {}
}

/**
 * Looks up an order saved on this device (local-only fallback when the backend
 * is offline or the order was placed without a connection). Requires BOTH the
 * exact Order ID and the matching phone number.
 */
export function findLocalOrderForTracking(orderId, phone) {
  const normalizedOrderId = String(orderId || '').trim()
  const phoneNormalized = normalizeGhanaPhoneClient(phone)
  if (!/^\d{10}$/.test(normalizedOrderId) || !phoneNormalized) return null

  const localOrders = loadLocalOrders()
  const match = localOrders.find(
    (order) =>
      String(order?.orderId || '') === normalizedOrderId &&
      normalizeGhanaPhoneClient(order?.customer?.phone) === phoneNormalized
  )
  return match || null
}

/**
 * Customer-facing order lookup: verifies BOTH the 10-digit Order ID and the
 * checkout phone number against the backend (`POST /api/orders/track`).
 */
export async function trackOrderOnBackend(orderId, phone) {
  const endpoint = apiUrl('/api/orders/track')
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: String(orderId || '').trim(),
        phone: String(phone || '').trim(),
      }),
    })
    const data = await res.json().catch(() => ({}))

    if (res.ok && data?.order) {
      return {
        ok: true,
        order: { ...data.order, savedTo: 'firestore' },
        source: 'server',
      }
    }

    return {
      ok: false,
      status: res.status,
      offline: res.status === 503 || res.status === 502 || res.status === 504,
      error: data?.error || data?.message || 'Could not look up this order.',
    }
  } catch {
    return {
      ok: false,
      status: 0,
      offline: true,
      error: 'Connection problem. Try again.',
    }
  }
}

export function formatOrderTime(isoString) {
  if (!isoString) return ''
  try {
    return new Date(isoString).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return isoString
  }
}
