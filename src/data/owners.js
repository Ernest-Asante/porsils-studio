export function makeAvatarSvg(initials, startHex, endHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${startHex}" />
        <stop offset="100%" stop-color="${endHex}" />
      </linearGradient>
    </defs>
    <rect width="160" height="160" rx="80" fill="url(#g)" />
    <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2" />
    <text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="Georgia, serif" font-size="54" font-weight="500" letter-spacing="2">${initials}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function getOwnerFullName(owner) {
  if (!owner) return 'Porsils Studio'
  return `${owner.firstName || ''} ${owner.lastName || ''}`.trim() || 'Co-Owner'
}

export function getOwnerAvatar(owner) {
  if (owner?.avatar) return owner.avatar
  const initials = `${owner?.firstName?.[0] || 'P'}${owner?.lastName?.[0] || 'N'}`.toUpperCase()
  return makeAvatarSvg(initials, '#DB2777', '#18181B')
}

export function enrichProduct(product, owners = []) {
  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images.slice(0, 5)
      : product.image
        ? [product.image]
        : []

  const coverImage = images[0] || product.image || ''

  let poster = product.postedBy || null
  if (poster?.id) {
    const liveOwner = owners.find((o) => o.id === poster.id)
    if (liveOwner) {
      const snapshotUpdatedAt = String(poster.updatedAt || '')
      const liveUpdatedAt = String(liveOwner.updatedAt || '')
      const liveIsNewer =
        !snapshotUpdatedAt || (liveUpdatedAt && liveUpdatedAt >= snapshotUpdatedAt)
      if (liveIsNewer) poster = liveOwner
    }
  }

  return {
    ...product,
    image: coverImage,
    images,
    postedBy: poster
      ? {
          id: poster.id,
          firstName: poster.firstName,
          lastName: poster.lastName,
          fullName: getOwnerFullName(poster),
          phone: poster.phone,
          role: poster.role || 'Co-Owner',
          avatar: getOwnerAvatar(poster),
          updatedAt: poster.updatedAt || '',
        }
      : null,
    postedAt: product.postedAt || '2026-12-20',
  }
}
