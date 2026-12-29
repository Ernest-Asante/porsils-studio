import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Loader2,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  XCircle,
} from 'lucide-react'
import { getOwnerAvatar } from '../data/owners'
import { normalizeGhanaPhoneClient } from '../utils/workerAuth'
import {
  ORDER_STATUS_META,
  findLocalOrderForTracking,
  formatOrderTime,
  loadLastTrackedOrderId,
  saveLastTrackedOrderId,
  trackOrderOnBackend,
} from '../utils/orderUtils'

const STATUS_FLOW = [
  {
    key: 'pending',
    label: 'Order Placed',
    desc: 'We received your order.',
    icon: ClipboardList,
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    desc: 'We are preparing your pieces.',
    icon: UserCheck,
  },
  {
    key: 'completed',
    label: 'Completed',
    desc: 'Your order is ready.',
    icon: CheckCircle2,
  },
]

function formatGhs(value) {
  return `GHS ${Number(value || 0).toLocaleString()}`
}

function formatCheckedTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  } catch {
    return ''
  }
}

function workerAvatar(worker) {
  if (!worker) return ''
  if (worker.avatar) return worker.avatar
  const parts = String(worker.fullName || '').trim().split(/\s+/)
  return getOwnerAvatar({
    firstName: parts[0] || 'P',
    lastName: parts.slice(1).join(' ') || 'N',
  })
}

function sanitizeOrderId(raw) {
  return String(raw || '').replace(/\D/g, '').slice(0, 10)
}

export default function TrackOrderPage({ initialOrderId = '', onNavigate, onNotify }) {
  const [orderIdInput, setOrderIdInput] = useState(() => {
    const fromUrl = sanitizeOrderId(initialOrderId)
    if (/^\d{10}$/.test(fromUrl)) return fromUrl
    return loadLastTrackedOrderId()
  })
  const [phoneInput, setPhoneInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [tracking, setTracking] = useState(null)
  const [copied, setCopied] = useState(false)
  const lastLookupRef = useRef(null)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    const fromUrl = sanitizeOrderId(initialOrderId)
    if (/^\d{10}$/.test(fromUrl)) {
      setOrderIdInput(fromUrl)
    }
  }, [initialOrderId])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopyOrderId = async (orderId) => {
    try {
      await navigator.clipboard.writeText(String(orderId))
      setCopied(true)
      onNotify?.(`Copied Order ID #${orderId}`)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      onNotify?.(`Order ID: ${orderId}`)
    }
  }

  const handleTrack = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')

    const cleanId = sanitizeOrderId(orderIdInput)
    if (!/^\d{10}$/.test(cleanId)) {
      setError('Enter a 10-digit Order ID.')
      return
    }
    if (!normalizeGhanaPhoneClient(phoneInput)) {
      setError('Enter the phone number used at checkout.')
      return
    }

    setLoading(true)
    const res = await trackOrderOnBackend(cleanId, phoneInput)
    setLoading(false)
    lastLookupRef.current = { orderId: cleanId, phone: phoneInput }

    if (res.ok) {
      saveLastTrackedOrderId(cleanId)
      setCopied(false)
      setTracking({
        order: res.order,
        source: 'server',
        note: '',
        checkedAt: new Date().toISOString(),
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    // Fallback: order placed on this device while the backend was offline,
    // or the live service is temporarily unreachable.
    const localOrder = findLocalOrderForTracking(cleanId, phoneInput)
    if (localOrder) {
      const localOnly = localOrder.savedTo !== 'firestore'
      if (res.offline || localOnly) {
        saveLastTrackedOrderId(cleanId)
        setCopied(false)
        setTracking({
          order: localOrder,
          source: 'device',
          note: res.offline
            ? 'Offline — showing saved copy.'
            : 'Saved on this device.',
          checkedAt: new Date().toISOString(),
        })
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
    }

    if (res.status === 404) {
      setError('No order matches that ID and phone number.')
    } else {
      setError(res.error || 'Could not look up this order.')
    }
  }

  const refreshOrder = useCallback(
    async ({ silent = false } = {}) => {
      const lookup = lastLookupRef.current
      if (!lookup) return
      if (!silent) setRefreshing(true)
      const res = await trackOrderOnBackend(lookup.orderId, lookup.phone)
      if (!silent) setRefreshing(false)

      if (res.ok) {
        saveLastTrackedOrderId(lookup.orderId)
        setTracking((prev) =>
          prev
            ? {
                ...prev,
                order: res.order,
                source: 'server',
                note: '',
                checkedAt: new Date().toISOString(),
              }
            : prev
        )
        if (!silent) onNotify?.(`Order #${lookup.orderId} is ${ORDER_STATUS_META[res.order.status]?.label || res.order.status}.`)
      } else if (!silent) {
        onNotify?.(
          res.offline
            ? 'Offline. Showing last status.'
            : res.error || 'Could not refresh.'
        )
      }
    },
    [onNotify]
  )

  const trackedStatus = tracking?.order?.status
  const trackedSource = tracking?.source
  useEffect(() => {
    if (!tracking || trackedSource !== 'server') return
    if (trackedStatus !== 'pending' && trackedStatus !== 'in_progress') return
    const timer = setInterval(() => refreshOrder({ silent: true }), 30000)
    return () => clearInterval(timer)
  }, [tracking, trackedSource, trackedStatus, refreshOrder])

  const resetTracking = () => {
    setTracking(null)
    setError('')
    setPhoneInput('')
    lastLookupRef.current = null
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const order = tracking?.order || null
  const meta = order
    ? ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending
    : ORDER_STATUS_META.pending
  const isCancelled = order?.status === 'cancelled'
  const statusIndex = order
    ? order.status === 'completed'
      ? 2
      : order.status === 'in_progress'
        ? 1
        : 0
    : 0
  const isPaid = order?.paymentStatus === 'paid'

  const statusMessage = !order
    ? ''
    : order.status === 'completed'
      ? 'Order complete. Thank you.'
      : order.status === 'in_progress'
        ? order.attendedBy?.fullName
          ? `${order.attendedBy.fullName} is handling your order.`
          : 'We are preparing your order.'
        : order.status === 'cancelled'
          ? 'This order was cancelled.'
          : isPaid
            ? 'Payment received. We will start soon.'
            : 'Awaiting Mobile Money payment.'

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 sm:pb-28 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => onNavigate('/store')}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition cursor-pointer mb-3 py-2 -mt-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Store
        </button>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="mb-8 sm:mb-10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#DB2777] dark:text-[#F472B6]">
                <Sparkles className="h-3.5 w-3.5" />
                Order Tracking
              </span>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.04]">
                Track Your{' '}
                <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Order</span>
              </h1>
              <p className="mt-3 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                Enter your Order ID and phone.
              </p>
            </div>
            <span className="self-start md:self-auto md:mb-1 shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/35 bg-[#EC4899]/10 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure Lookup
            </span>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {!tracking ? (
            <motion.div
              key="track-form"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="glass-panel mx-auto max-w-2xl rounded-[2rem] p-5 sm:p-8"
            >
              <form onSubmit={handleTrack} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="track-order-id"
                    className="mb-2 block text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400"
                  >
                    Order ID *
                  </label>
                  <div className="relative">
                    <ClipboardList className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DB2777] dark:text-[#F472B6]" />
                    <input
                      id="track-order-id"
                      name="orderId"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={10}
                      value={orderIdInput}
                      onChange={(e) => setOrderIdInput(sanitizeOrderId(e.target.value))}
                      placeholder="10-digit Order ID"
                      className="w-full rounded-full border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 py-3.5 pl-11 pr-4 font-mono text-base tracking-[0.18em] text-zinc-950 dark:text-white placeholder:font-sans placeholder:tracking-normal placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="track-phone"
                    className="mb-2 block text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400"
                  >
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DB2777] dark:text-[#F472B6]" />
                    <input
                      id="track-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="e.g. 024 412 8890"
                      className="w-full rounded-full border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 py-3.5 pl-11 pr-4 text-base text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_14px_34px_-12px_rgba(236,72,153,0.7)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Track Order
                    </>
                  )}
                </motion.button>
              </form>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-zinc-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-4 py-3 text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#DB2777] dark:text-[#F472B6]" />
                <span>Order ID and phone number must match your order.</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="track-result"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-5"
            >
              {tracking.note && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{tracking.note}</span>
                </div>
              )}

              {/* Summary + Progress */}
              <div className="glass-panel rounded-[2rem] p-5 sm:p-8">
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                          isPaid
                            ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                            : 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {isPaid
                          ? `Paid${order.payment?.mobileMoneyProvider ? ` · ${order.payment.mobileMoneyProvider.toUpperCase()}` : ''}`
                          : 'Unpaid'}
                      </span>
                      {tracking.source === 'server' && (
                        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                          <ShieldCheck className="h-3 w-3 text-emerald-500" />
                          Live status
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <h2 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                        Order #{order.orderId}
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleCopyOrderId(order.orderId)}
                        aria-label="Copy Order ID"
                        title="Copy Order ID"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EC4899]/40 bg-white/80 dark:bg-black/40 text-[#DB2777] dark:text-[#F472B6] transition hover:bg-[#EC4899] hover:text-white cursor-pointer"
                      >
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>

                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400">
                      <Clock className="h-3.5 w-3.5" />
                      Placed {formatOrderTime(order.createdAt)}
                      {order.updatedAt &&
                        order.updatedAt !== order.createdAt &&
                        ` · Updated ${formatOrderTime(order.updatedAt)}`}
                    </p>
                  </div>

                  <div className="shrink-0 md:text-right">
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                      {order.itemCount} {order.itemCount === 1 ? 'piece' : 'pieces'}
                    </span>
                    <span className="font-serif text-3xl sm:text-4xl font-medium text-zinc-950 dark:text-white">
                      {formatGhs(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div
                  className={`mt-5 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
                    isCancelled
                      ? 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-[#EC4899]/30 bg-[#EC4899]/[0.07] text-zinc-700 dark:text-zinc-200'
                  }`}
                >
                  <p className="flex items-start gap-2">
                    {isCancelled ? (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : order.status === 'completed' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    ) : order.status === 'in_progress' ? (
                      <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#DB2777] dark:text-[#F472B6]" />
                    ) : (
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#DB2777] dark:text-[#F472B6]" />
                    )}
                    <span>{statusMessage}</span>
                  </p>
                </div>

                {/* Status Progress */}
                {!isCancelled && (
                  <div className="mt-7">
                    <div className="relative">
                      <div className="absolute left-[16.67%] right-[16.67%] top-4 h-0.5 rounded-full bg-zinc-900/10 dark:bg-white/10" />
                      <div
                        className="absolute left-[16.67%] top-4 h-0.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] transition-all duration-500"
                        style={{ width: `${(statusIndex / 2) * 66.66}%` }}
                      />
                      <div className="relative grid grid-cols-3 gap-2">
                        {STATUS_FLOW.map((step, idx) => {
                          const reached = idx <= statusIndex
                          const current = idx === statusIndex && order.status !== 'completed'
                          const StepIcon = step.icon
                          return (
                            <div key={step.key} className="flex flex-col items-center text-center">
                              <span
                                className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                                  reached
                                    ? 'border-transparent bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white shadow-[0_0_18px_rgba(236,72,153,0.45)]'
                                    : 'border-zinc-900/15 bg-white text-zinc-400 dark:border-white/15 dark:bg-[#141418] dark:text-zinc-500'
                                } ${current ? 'ring-4 ring-[#EC4899]/20' : ''}`}
                              >
                                {idx < statusIndex || order.status === 'completed' ? (
                                  <Check className="h-4 w-4" />
                                ) : (
                                  <StepIcon className="h-4 w-4" />
                                )}
                              </span>
                              <span
                                className={`mt-2 text-[10px] sm:text-xs font-medium uppercase tracking-[0.14em] ${
                                  reached
                                    ? 'text-zinc-950 dark:text-white'
                                    : 'text-zinc-500 dark:text-zinc-500'
                                }`}
                              >
                                {step.label}
                              </span>
                              <span className="mt-0.5 hidden sm:block text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug max-w-[190px]">
                                {step.desc}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
                {/* Ordered Items */}
                <div className="glass-panel rounded-[1.75rem] p-5 sm:p-6 lg:col-span-3">
                  <div className="mb-4 flex items-center gap-2">
                    <Package className="h-4 w-4 text-[#DB2777] dark:text-[#F472B6]" />
                    <h3 className="text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-300">
                      Items ({order.itemCount})
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {order.items?.map((item, idx) => (
                      <div
                        key={`${order.orderId}-item-${idx}`}
                        className="flex items-center gap-3 rounded-2xl border border-zinc-900/[0.08] dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.025] p-3"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-16 w-14 shrink-0 rounded-xl object-cover bg-[#141418]"
                          />
                        ) : (
                          <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl bg-zinc-900/[0.05] dark:bg-white/[0.04]">
                            <Package className="h-5 w-5 text-zinc-400" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-base sm:text-lg text-zinc-950 dark:text-white leading-tight">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                            Qty {item.qty}
                            {item.selectedSize ? ` · ${item.selectedSize}` : ''}
                            {item.selectedColor ? ` · ${item.selectedColor}` : ''}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                            {formatGhs(item.price)} each
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-medium text-zinc-950 dark:text-white">
                          {formatGhs(item.price * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-zinc-900/[0.08] dark:border-white/[0.08] pt-4">
                    <span className="text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                      Total
                    </span>
                    <span className="font-serif text-2xl sm:text-3xl text-[#DB2777] dark:text-[#FBCFE8]">
                      {formatGhs(order.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Customer, Attending Worker & Payment */}
                <div className="space-y-5 lg:col-span-2">
                  {order.attendedBy?.fullName && (
                    <div className="glass-panel rounded-[1.75rem] p-5">
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-[#DB2777] dark:text-[#F472B6]">
                        Handler
                      </span>
                      <div className="mt-3 flex items-center gap-3">
                        <img
                          src={workerAvatar(order.attendedBy)}
                          alt={order.attendedBy.fullName}
                          className="h-11 w-11 rounded-full object-cover border border-[#EC4899]/35"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-zinc-950 dark:text-white">
                            {order.attendedBy.fullName}
                          </p>
                          {order.attendedBy.role && (
                            <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                              {order.attendedBy.role}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="glass-panel rounded-[1.75rem] p-5">
                    <h3 className="text-[10px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-300 mb-3">
                      Contact &amp; Delivery
                    </h3>
                    <div className="space-y-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                      <p className="font-medium text-zinc-950 dark:text-white">
                        {order.customer?.name}
                      </p>
                      {order.customer?.phone && (
                        <p className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6] shrink-0" />
                          <span>{order.customer.phone}</span>
                        </p>
                      )}
                      {order.customer?.address && (
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6] shrink-0" />
                          <span>{order.customer.address}</span>
                        </p>
                      )}
                      {order.customer?.note && (
                        <p className="flex items-start gap-2 rounded-xl bg-zinc-900/[0.03] dark:bg-white/[0.03] px-3 py-2 text-[11px] italic text-zinc-600 dark:text-zinc-300">
                          <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DB2777] dark:text-[#F472B6]" />
                          <span>{order.customer.note}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="glass-panel rounded-[1.75rem] p-5">
                    <h3 className="text-[10px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-300 mb-3">
                      Payment
                    </h3>
                    <div className="space-y-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                      <p
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                          isPaid
                            ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                            : 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {isPaid ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {isPaid ? 'Paid' : 'Payment Pending'}
                      </p>
                      {order.payment?.paidAt && (
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          Paid {formatOrderTime(order.payment.paidAt)}
                        </p>
                      )}
                      {order.paymentReference && (
                        <p className="break-all font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          Ref: {order.paymentReference}
                        </p>
                      )}
                      {!isPaid && (
                        <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                          Complete the Mobile Money prompt to confirm payment.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => refreshOrder()}
                  disabled={refreshing}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_-12px_rgba(236,72,153,0.65)] transition hover:brightness-110 disabled:opacity-70 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
                <button
                  type="button"
                  onClick={resetTracking}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-zinc-900/15 dark:border-white/15 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 transition hover:border-[#EC4899] cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5" />
                  Track Another
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/store')}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-zinc-900/15 dark:border-white/15 px-5 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 transition hover:border-[#EC4899] cursor-pointer"
                >
                  <Store className="h-3.5 w-3.5" />
                  Back to Store
                </button>
              </div>

              {tracking.checkedAt && (
                <p className="text-center sm:text-left text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-500">
                  Last checked {formatCheckedTime(tracking.checkedAt)}
                  {tracking.source === 'server' &&
                    (order.status === 'pending' || order.status === 'in_progress') &&
                    ' · auto-refreshes every 30 seconds'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
