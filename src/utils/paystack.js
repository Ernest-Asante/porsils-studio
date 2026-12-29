import PaystackPop from '@paystack/inline-js'
import { apiRequest } from './api'

export const PAYSTACK_PUBLIC_KEY = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || ''

export const GHANA_MOMO_PROVIDERS = [
  { id: 'mtn', label: 'MTN MoMo', accent: '#FACC15' },
  { id: 'vod', label: 'Telecel Cash', accent: '#EF4444' },
  { id: 'atl', label: 'AirtelTigo', accent: '#3B82F6' },
]

export function toLocalGhanaPhone(raw) {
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

  return /^233\d{9}$/.test(normalized) ? `0${normalized.slice(3)}` : ''
}

/**
 * Verifies a Paystack transaction reference against our trusted backend.
 * Only the backend response (never the browser callback) confirms payment.
 */
export async function verifyPaymentWithBackend(reference) {
  if (!reference) return null
  const res = await apiRequest(`/api/payments/verify/${encodeURIComponent(reference)}`)
  if (!res.ok) return null
  return res.data
}

/**
 * Launches Paystack Inline JS (`@paystack/inline-js`) strictly via server-side
 * initialization (`POST /api/payments/initialize`).
 *
 * Security invariant:
 * - No client-only `newTransaction()` bypass. Every payment attempt MUST first
 *   create a pending payment record on the backend calculated from trusted order data.
 * - `onSuccess` is treated strictly as a preliminary indication; the caller must
 *   verify the returned reference via `verifyPaymentWithBackend(reference)`.
 */
export async function launchGhanaMomoPayment({
  order,
  email,
  phone,
  provider = 'mtn',
  paymentKind = 'full',
  onLoad,
  onSuccess,
  onCancel,
  onError,
}) {
  const localPhone = toLocalGhanaPhone(phone)
  if (!localPhone) {
    const message = 'Enter a valid Ghana mobile money phone number.'
    onError?.({ message })
    return { started: false, mode: 'error', error: message }
  }
  if (!order?.orderId || !/^\d{10}$/.test(String(order.orderId))) {
    const message = 'Save your order before starting payment.'
    onError?.({ message })
    return { started: false, mode: 'error', error: message }
  }

  const cleanProvider = ['mtn', 'vod', 'atl'].includes(provider) ? provider : 'mtn'

  const init = await apiRequest('/api/payments/initialize', {
    method: 'POST',
    body: JSON.stringify({
      orderId: String(order.orderId),
      email: String(email || '').trim(),
      customerPhone: localPhone,
      provider: cleanProvider,
      paymentKind,
    }),
  })

  if (!init.ok || !init.data?.access_code) {
    if (init.status === 503) {
      return { started: false, mode: 'unconfigured', error: init.error }
    }
    const message = init.error || 'Could not initialize payment with Paystack.'
    onError?.({ message })
    return { started: false, mode: 'error', error: message }
  }

  try {
    const paystack = new PaystackPop()
    paystack.resumeTransaction(init.data.access_code, {
      onLoad: (info) => onLoad?.(info),
      onSuccess: (transaction) => {
        onSuccess?.({
          id: transaction?.id,
          message: transaction?.message,
          reference: transaction?.reference || init.data.reference,
          channel: 'mobile_money',
          currency: 'GHS',
          provider: cleanProvider,
          phone: localPhone,
          mode: 'server_initialized',
        })
      },
      onCancel: () => onCancel?.(),
      onError: (err) => onError?.(err),
    })
    return {
      started: true,
      mode: 'server_initialized',
      reference: init.data.reference,
      amountGHS: init.data.amountGHS,
    }
  } catch (err) {
    const message = err?.message || 'Could not open Paystack checkout.'
    onError?.({ message })
    return { started: false, mode: 'error', error: message }
  }
}
