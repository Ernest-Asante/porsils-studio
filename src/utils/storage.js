import { apiRequest } from './api'

/**
 * Uploads a JPEG/PNG/WebP data URL to Firebase Storage through the backend.
 * Resolves with the public download URL to save in Firestore.
 */
export async function uploadImageToStorage(dataUrl, folder = 'products') {
  const res = await apiRequest('/api/uploads/image', {
    method: 'POST',
    body: JSON.stringify({ dataUrl, folder }),
  })
  if (!res.ok || !res.data?.url) {
    throw new Error(res.error || 'Could not upload image.')
  }
  return res.data.url
}
