import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Phone,
  Plus,
  Scissors,
  Send,
  Share2,
  Sparkles,
  Star,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest, formatDateTime, formatGHS } from '../utils/api'

const PRODUCT_TYPE_LABELS = {
  ready_made: 'Ready-Made',
  customizable: 'Customizable',
  made_to_order: 'Made to Order',
}

export default function ProductModal({
  product,
  onClose,
  onAddToCart,
  onCustomize,
  showPurchase = true,
  onViewInStore,
  onNotify,
}) {
  const { user, setUser, requireAuthAction } = useAuth()
  const [sizeIdx, setSizeIdx] = useState(0)
  const [colorIdx, setColorIdx] = useState(0)
  const [imageIdx, setImageIdx] = useState(0)

  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewBusy, setReviewBusy] = useState(false)
  const [saveBusy, setSaveBusy] = useState(false)

  const gallery = product
    ? Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : []
    : []

  const isSaved = Boolean(product && user?.savedProductIds?.includes(product.id))
  const hasDiscount =
    product &&
    Number(product.discountPrice) > 0 &&
    Number(product.discountPrice) < Number(product.price)
  const displayPrice = hasDiscount ? Number(product.discountPrice) : Number(product?.price || 0)
  const isOutOfStock =
    product?.availabilityStatus === 'out_of_stock' ||
    (product?.productType === 'ready_made' && typeof product?.stock === 'number' && product.stock <= 0)

  useEffect(() => {
    setSizeIdx(0)
    setColorIdx(0)
    setImageIdx(0)
    setReviewComment('')
    setReviewRating(5)
    if (!product?.id) return
    let active = true
    setReviewsLoading(true)
    apiRequest(`/api/reviews/${encodeURIComponent(product.id)}`).then((res) => {
      if (!active) return
      if (res.ok && Array.isArray(res.data?.reviews)) setReviews(res.data.reviews)
      else setReviews([])
      setReviewsLoading(false)
    })
    return () => {
      active = false
    }
  }, [product?.id])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (gallery.length > 1) {
        if (e.key === 'ArrowRight') setImageIdx((prev) => (prev + 1) % gallery.length)
        if (e.key === 'ArrowLeft') setImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
      }
    }
    if (product) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [product, onClose, gallery.length])

  const handleToggleSave = () => {
    if (!product) return
    requireAuthAction('Sign in to save this item to your favourites', async () => {
      setSaveBusy(true)
      const res = await apiRequest(`/api/saved/products/${encodeURIComponent(product.id)}`, {
        method: 'POST',
      })
      setSaveBusy(false)
      if (res.ok && Array.isArray(res.data?.savedProductIds)) {
        setUser((prev) =>
          prev ? { ...prev, savedProductIds: res.data.savedProductIds } : prev
        )
        onNotify?.(res.data.saved ? 'Saved to favourites' : 'Removed from saved')
      }
    })
  }

  const handleShare = async () => {
    if (!product) return
    const url = `${window.location.origin}/store?category=${encodeURIComponent(product.category || '')}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `${product.name} — ${formatGHS(displayPrice)} at Porsils Studio`,
          url,
        })
      } else {
        await navigator.clipboard.writeText(url)
        onNotify?.('Link copied to share!')
      }
    } catch {}
  }

  const handleSubmitReview = (e) => {
    e.preventDefault()
    if (!product || !reviewComment.trim()) return
    requireAuthAction('Sign in to submit a review', async () => {
      setReviewBusy(true)
      const res = await apiRequest('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          targetId: product.id,
          targetType: 'product',
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      })
      setReviewBusy(false)
      if (res.ok && res.data?.review) {
        setReviews((prev) => [res.data.review, ...prev])
        setReviewComment('')
        setReviewRating(5)
        onNotify?.('Thank you for your review!')
      } else {
        onNotify?.(res.error || 'Could not submit review.')
      }
    })
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 dark:bg-black/85 p-3 sm:p-5 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-w-4xl w-full grid-cols-1 md:grid-cols-12 overflow-hidden rounded-[1.75rem] sm:rounded-[2.25rem] border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-[#121216] shadow-2xl max-h-[92vh]"
          >
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 bg-white/85 dark:bg-black/60 text-zinc-900 dark:text-white backdrop-blur-md hover:border-[#EC4899] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Photo Gallery */}
            <div className="md:col-span-5 flex flex-col bg-[#0E0E12]">
              <div className="relative flex-1 aspect-[16/10] sm:aspect-[4/3] md:aspect-auto md:min-h-[380px] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={gallery[imageIdx] || product.image}
                    src={gallery[imageIdx] || product.image}
                    alt={`${product.name} photo ${imageIdx + 1}`}
                    initial={{ opacity: 0.25, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.25 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>

                <span className="absolute top-3 left-3 sm:top-4 sm:left-4 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#FBCFE8] backdrop-blur-md">
                  {product.badge || PRODUCT_TYPE_LABELS[product.productType] || 'Atelier'}
                </span>

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:border-[#F472B6] cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageIdx((prev) => (prev + 1) % gallery.length)}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md hover:border-[#F472B6] cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md tabular-nums">
                      {imageIdx + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-2 p-2.5 bg-black/50 border-t border-white/10 overflow-x-auto no-scrollbar">
                  {gallery.map((src, idx) => (
                    <button
                      key={`${product.id}-thumb-${idx}`}
                      type="button"
                      onClick={() => setImageIdx(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      className={`relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                        imageIdx === idx
                          ? 'border-[#EC4899] ring-1 ring-[#FBCFE8]/50'
                          : 'border-white/15 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Specs + Interactions + Reviews */}
            <div className="md:col-span-7 p-5 sm:p-7 md:p-8 flex flex-col overflow-y-auto max-h-[60vh] md:max-h-[92vh]">
              <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 pr-10">
                {product.department && (
                  <span className="rounded-full bg-[#EC4899]/12 px-2 py-0.5 text-[#BE185D] dark:text-[#FBCFE8] font-medium">
                    {product.department}
                  </span>
                )}
                <span>{product.category}</span>
                <span className="h-1 w-1 rounded-full bg-[#EC4899]" />
                <span className="text-[#DB2777] dark:text-[#F472B6]">{product.occasion}</span>
              </div>

              <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl md:text-4xl font-light text-zinc-950 dark:text-white leading-tight">
                {product.name}
              </h3>

              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <span className="font-serif text-2xl sm:text-3xl text-[#DB2777] dark:text-[#FBCFE8]">
                  {formatGHS(displayPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-sm line-through text-zinc-400">
                    {formatGHS(product.price)}
                  </span>
                )}
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{product.unit}</span>

                <div className="ml-auto flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    disabled={saveBusy}
                    aria-label={isSaved ? 'Remove from saved' : 'Save product'}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition cursor-pointer ${
                      isSaved
                        ? 'border-[#EC4899] bg-[#EC4899]/15 text-[#EC4899]'
                        : 'border-zinc-900/15 dark:border-white/15 text-zinc-600 dark:text-zinc-300 hover:border-[#EC4899]'
                    }`}
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#EC4899]' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share product"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 text-zinc-600 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Availability, Type & Rating */}
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                {product.productType && (
                  <span className="rounded-full border border-zinc-900/10 dark:border-white/10 px-2.5 py-0.5 text-zinc-700 dark:text-zinc-300">
                    {PRODUCT_TYPE_LABELS[product.productType] || product.productType}
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 font-medium ${
                    isOutOfStock
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                      : product.availabilityStatus === 'low_stock'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : typeof product.stock === 'number' && product.productType === 'ready_made'
                      ? `${product.stock} in stock`
                      : product.productType === 'made_to_order'
                        ? 'Made to Order'
                        : 'Available'}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 ml-auto">
                  <Star className="h-3.5 w-3.5 fill-[#EC4899] text-[#EC4899] dark:fill-[#F472B6] dark:text-[#F472B6]" />
                  {Number(product.rating || 5).toFixed(1)} ({reviews.length || product.reviews || 0})
                </span>
              </div>

              <p className="mt-3.5 text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {product.description}
              </p>

              {/* Ideal Uses */}
              {Array.isArray(product.uses) && product.uses.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 sm:gap-2">
                  {product.uses.map((u) => (
                    <span
                      key={u}
                      className="inline-flex items-center gap-1 rounded-full border border-zinc-900/10 dark:border-white/10 bg-zinc-900/[0.03] dark:bg-white/[0.03] px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] text-zinc-700 dark:text-zinc-300"
                    >
                      <Sparkles className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                      {u}
                    </span>
                  ))}
                </div>
              )}

              {/* Color Swatches */}
              {Array.isArray(product.colors) && product.colors.length > 0 && (
                <div className="mt-5">
                  <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-2">
                    Colorway —{' '}
                    <span className="text-zinc-900 dark:text-white font-medium">
                      {product.colorNames?.[colorIdx] || 'Signature'}
                    </span>
                  </span>
                  <div className="flex items-center gap-2.5">
                    {product.colors.map((hex, i) => (
                      <button
                        key={`${product.id}-m-c-${i}`}
                        onClick={() => setColorIdx(i)}
                        className={`h-7 w-7 sm:h-8 sm:w-8 rounded-full border transition cursor-pointer flex items-center justify-center ${
                          colorIdx === i
                            ? 'ring-2 ring-[#EC4899] ring-offset-2 ring-offset-white dark:ring-offset-[#121216] border-white/50 scale-105'
                            : 'border-zinc-900/20 dark:border-white/20 opacity-85 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {colorIdx === i && (
                          <Check
                            className={`h-3.5 w-3.5 ${
                              hex.toLowerCase().includes('fff') ||
                              hex.toLowerCase().includes('faf') ||
                              hex.toLowerCase().includes('fbc')
                                ? 'text-[#0A0A0C]'
                                : 'text-white'
                            }`}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Picker */}
              {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                <div className="mt-5">
                  <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-2">
                    Size / Format
                  </span>
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {product.sizes.map((sz, i) => (
                      <button
                        key={sz}
                        onClick={() => setSizeIdx(i)}
                        className={`rounded-xl border px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs transition cursor-pointer ${
                          sizeIdx === i
                            ? 'border-[#EC4899] bg-[#EC4899]/15 text-[#BE185D] dark:text-white font-medium'
                            : 'border-zinc-900/12 dark:border-white/10 bg-zinc-900/[0.02] dark:bg-white/[0.02] text-zinc-600 dark:text-zinc-400 hover:border-zinc-900/30 dark:hover:border-white/25'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Posted By / Worker Info */}
              {product.postedBy && (
                <div className="mt-5 rounded-2xl border border-zinc-900/10 dark:border-white/10 bg-zinc-900/[0.025] dark:bg-white/[0.03] p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={product.postedBy.avatar}
                      alt={product.postedBy.fullName}
                      className="h-10 w-10 rounded-full object-cover border border-[#EC4899]/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-[0.2em] text-[#DB2777] dark:text-[#F472B6]">
                        Listed by
                      </span>
                      <p className="text-sm font-medium text-zinc-950 dark:text-white truncate">
                        {product.postedBy.fullName}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                        {product.postedBy.role}
                      </p>
                    </div>
                  </div>
                  {product.postedBy.phone && (
                    <a
                      href={`tel:${product.postedBy.phone.replace(/\s+/g, '')}`}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/35 bg-[#EC4899]/10 px-3 py-1.5 text-[10px] font-medium text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899] hover:text-white transition"
                    >
                      <Phone className="h-3 w-3" />
                      <span className="hidden sm:inline">{product.postedBy.phone}</span>
                      <span className="sm:hidden">Call</span>
                    </a>
                  )}
                </div>
              )}

              {/* Add CTA */}
              {showPurchase ? (
                <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                  <motion.button
                    whileHover={{ scale: isOutOfStock ? 1 : 1.01 }}
                    whileTap={{ scale: isOutOfStock ? 1 : 0.97 }}
                    disabled={isOutOfStock}
                    onClick={() => {
                      onAddToCart({
                        ...product,
                        price: displayPrice,
                        selectedSize: product.sizes?.[sizeIdx] || 'Standard',
                        selectedColor: product.colorNames?.[colorIdx] || 'Signature',
                      })
                      onClose()
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 sm:py-4 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_12px_36px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    {isOutOfStock ? 'Out of Stock' : `Add to Bag — ${formatGHS(displayPrice)}`}
                  </motion.button>
                  {onCustomize &&
                    (product.allowCustomSewing ||
                      product.department === 'fashion' ||
                      String(product.category || '').toLowerCase().includes('embroider') ||
                      String(product.category || '').toLowerCase().includes('sewing')) && (
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          const selected = product
                          onClose()
                          onCustomize(selected)
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#EC4899]/55 bg-[#EC4899]/10 px-5 py-3.5 sm:py-4 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
                      >
                        <Scissors className="h-4 w-4" /> Customize &amp; Sew
                      </motion.button>
                    )}
                </div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    onClose()
                    onViewInStore?.()
                  }}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 sm:py-4 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_12px_36px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer"
                >
                  Shop in Store
                  <ChevronRight className="h-4 w-4" />
                </motion.button>
              )}

              {/* Live Customer Reviews */}
              <div className="mt-7 pt-5 border-t border-zinc-900/10 dark:border-white/10 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-300 font-semibold">
                    Customer Reviews ({reviews.length})
                  </h4>
                </div>

                <form onSubmit={handleSubmitReview} className="space-y-2.5">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        aria-label={`Rate ${star} star`}
                        className="cursor-pointer p-0.5"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= reviewRating
                              ? 'fill-[#EC4899] text-[#EC4899]'
                              : 'text-zinc-300 dark:text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your experience with this piece..."
                      className="flex-1 rounded-full border border-zinc-900/12 dark:border-white/12 bg-zinc-50 dark:bg-black/45 px-4 py-2 text-xs text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                    <button
                      type="submit"
                      disabled={reviewBusy || !reviewComment.trim()}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white cursor-pointer disabled:opacity-50"
                      aria-label="Post review"
                    >
                      {reviewBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </form>

                {reviewsLoading ? (
                  <p className="text-xs text-zinc-500">Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <p className="text-xs text-zinc-500">Be the first to review this item.</p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {reviews.map((r) => (
                      <div
                        key={r.reviewId}
                        className="rounded-xl border border-zinc-900/[0.06] dark:border-white/[0.06] bg-zinc-50/70 dark:bg-white/[0.025] p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-zinc-950 dark:text-white">
                            {r.userName}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[#EC4899]">
                            {r.rating} <Star className="h-3 w-3 fill-[#EC4899]" />
                          </span>
                        </div>
                        <p className="text-zinc-700 dark:text-zinc-300">{r.comment}</p>
                        <p className="text-[10px] text-zinc-500">{formatDateTime(r.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
