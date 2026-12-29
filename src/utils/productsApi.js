import { apiRequest } from './api'

export async function fetchProductsFromDb() {
  const res = await apiRequest('/api/products')
  return res.ok && Array.isArray(res.data?.products) ? res.data.products : null
}

export async function saveProductToDb(product) {
  const res = await apiRequest('/api/products', {
    method: 'POST',
    body: JSON.stringify({ product }),
  })
  if (res.ok && res.data?.product) {
    return { ok: true, product: res.data.product }
  }
  return { ok: false, error: res.error || 'Could not publish product.' }
}

export async function updateProductInDb(productId, product) {
  const res = await apiRequest(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ product }),
  })
  if (res.ok && res.data?.product) {
    return { ok: true, product: res.data.product }
  }
  return { ok: false, error: res.error || 'Could not update product.' }
}

export async function deleteProductFromDb(productId) {
  const res = await apiRequest(`/api/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  })
  if (res.ok) return { ok: true }
  return { ok: false, error: res.error || 'Could not remove item.' }
}
