import { apiRequest } from './api'

/**
 * Subscribes a phone number to the Private Atelier List (SMS bead-drop alerts).
 */
export async function subscribeToPrivateList(phone) {
  const res = await apiRequest('/api/subscribers', {
    method: 'POST',
    body: JSON.stringify({ phone: String(phone || '').trim() }),
  })
  if (res.ok && res.data?.ok) {
    return {
      ok: true,
      alreadySubscribed: Boolean(res.data.alreadySubscribed),
      subscriber: res.data.subscriber || null,
    }
  }
  return {
    ok: false,
    error: res.error || 'Could not join the private list right now. Please try again.',
  }
}

/**
 * Saves a consultation request in Firestore via the backend.
 */
export async function submitConsultationRequest(payload) {
  const res = await apiRequest('/api/consultations', {
    method: 'POST',
    body: JSON.stringify(payload || {}),
  })
  if (res.ok && res.data?.consultation) {
    return { ok: true, consultation: res.data.consultation }
  }
  return {
    ok: false,
    error: res.error || 'Could not submit your consultation request right now. Please try again.',
  }
}

export async function fetchSubscribersForStaff() {
  const res = await apiRequest('/api/subscribers')
  return res.ok && Array.isArray(res.data?.subscribers)
    ? { ok: true, subscribers: res.data.subscribers }
    : { ok: false, error: res.error || 'Could not load subscribers.' }
}

export async function updateSubscriberForStaff(phoneNormalized, payload) {
  const res = await apiRequest(`/api/subscribers/${encodeURIComponent(phoneNormalized)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload || {}),
  })
  return res.ok
    ? { ok: true, subscriber: res.data?.subscriber }
    : { ok: false, error: res.error || 'Could not update subscriber.' }
}

export async function fetchConsultationsForStaff() {
  const res = await apiRequest('/api/consultations')
  return res.ok && Array.isArray(res.data?.consultations)
    ? { ok: true, consultations: res.data.consultations }
    : { ok: false, error: res.error || 'Could not load consultations.' }
}

export async function updateConsultationForStaff(consultationId, payload) {
  const res = await apiRequest(`/api/consultations/${encodeURIComponent(consultationId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload || {}),
  })
  return res.ok
    ? { ok: true, consultation: res.data?.consultation }
    : { ok: false, error: res.error || 'Could not update consultation.' }
}
