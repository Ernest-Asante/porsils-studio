import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Sparkles,
  Check,
  Copy,
  ArrowLeft,
  Database,
  Loader2,
  Smartphone,
  ShieldCheck,
  MessageSquareText,
  PackageSearch,
} from 'lucide-react'
import {
  GHANA_MOMO_PROVIDERS,
  launchGhanaMomoPayment,
  toLocalGhanaPhone,
  verifyPaymentWithBackend,
} from '../utils/paystack'
import { useAuth } from '../context/AuthContext'

const FREE_SHIPPING_THRESHOLD = 250

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
  onMarkOrderPaid,
  onNavigate,
  onNotify,
}) {
  const { user, openAuthPrompt } = useAuth()
  const [step, setStep] = useState('bag') // 'bag' | 'checkout' | 'confirmed'
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [momoProvider, setMomoProvider] = useState('mtn')
  const [customerAddress, setCustomerAddress] = useState('')
  const [customerNote, setCustomerNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isOpen && user) {
      setCustomerName((prev) => prev || user.fullName || '')
      setCustomerPhone((prev) => prev || user.phone || '')
      setCustomerEmail((prev) => prev || user.email || '')
    }
  }, [isOpen, user])

  useEffect(() => {
    if (!isOpen) {
      setCopied(false)
      setStatusMessage('')
      if (step === 'confirmed') {
        setStep('bag')
        setConfirmedOrder(null)
      }
      if (step === 'checkout' && items.length === 0 && !submitting) {
        setStep('bag')
      }
    }
  }, [isOpen, step, items.length, submitting])

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const totalCount = items.reduce((sum, i) => sum + i.qty, 0)
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  const handleClose = () => {
    setFormError('')
    setStatusMessage('')
    setCopied(false)
    if (step === 'confirmed') {
      setStep('bag')
      setConfirmedOrder(null)
    }
    onClose()
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault()
    setFormError('')
    setStatusMessage('')

    if (!user) {
      openAuthPrompt('Sign in with your phone number to complete checkout')
      return
    }

    if (!customerName.trim() || !toLocalGhanaPhone(customerPhone)) {
      setFormError('Enter your name and a valid MoMo number.')
      return
    }
    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      setFormError('Enter a valid email address.')
      return
    }

    setSubmitting(true)
    setStatusMessage('Placing order...')

    try {
      const order = await onPlaceOrder({
        name: customerName.trim(),
        phone: customerPhone.trim(),
        email: customerEmail.trim(),
        provider: momoProvider,
        address: customerAddress.trim(),
        note: customerNote.trim(),
      })

      if (!order) {
        throw new Error('Could not create order')
      }

      setStatusMessage('Opening MoMo checkout...')

      const launchResult = await launchGhanaMomoPayment({
        order,
        email: customerEmail.trim(),
        phone: customerPhone.trim(),
        provider: momoProvider,
        onLoad: () => {
          setStatusMessage('Complete the MoMo prompt...')
        },
        onSuccess: async (tx) => {
          setStatusMessage('Verifying payment...')
          const verified = await verifyPaymentWithBackend(tx.reference)

          // Only mark the order paid when the backend confirms the Paystack
          // transaction status, currency and exact amount against the saved order.
          if (!verified?.verified) {
            setSubmitting(false)
            setStatusMessage('')
            setConfirmedOrder({
              ...order,
              paymentStatus: 'pending_verification',
              paymentReference: tx.reference,
              smsNotice:
                'We could not confirm this payment yet. If you were charged, keep your payment reference and contact Porsils Studio.',
            })
            setStep('confirmed')
            setCustomerName('')
            setCustomerPhone('')
            setCustomerEmail('')
            setCustomerAddress('')
            setCustomerNote('')
            onNotify?.(`Payment for Order #${order.orderId} could not be confirmed yet.`)
            return
          }

          const fulfillment = verified?.fulfillment || {}
          const serverPaymentStatus = fulfillment.paymentStatus || 'paid'
          const serverAmountPaid = Number(fulfillment.amountPaidGHS || verified.amountGHS || order.totalAmount)
          const serverBalanceDue = Number(fulfillment.balanceDueGHS || 0)

          const paymentInfo = {
            provider: 'paystack',
            channel: verified.channel || 'mobile_money',
            reference: tx.reference,
            amountGHS: serverAmountPaid,
            currency: verified.currency || 'GHS',
            mobileMoneyNumber: tx.phone,
            mobileMoneyProvider: tx.provider,
            email: customerEmail.trim(),
            paidAt: new Date().toISOString(),
            verifiedBy: 'paystack_verify',
          }
          onMarkOrderPaid?.(order.orderId, paymentInfo)
          const customerSmsSent = Boolean(fulfillment?.sms?.customer)
          setConfirmedOrder({
            ...order,
            paymentStatus: serverPaymentStatus,
            amountPaidGHS: serverAmountPaid,
            balanceDueGHS: serverBalanceDue,
            paymentReference: tx.reference,
            payment: paymentInfo,
            smsNotice: customerSmsSent
              ? 'Confirmation sent by SMS.'
              : 'Payment confirmed. Your confirmation SMS is queued.',
          })
          setStep('confirmed')
          setSubmitting(false)
          setStatusMessage('')
          setCustomerName('')
          setCustomerPhone('')
          setCustomerEmail('')
          setCustomerAddress('')
          setCustomerNote('')
        },
        onCancel: () => {
          setSubmitting(false)
          setStatusMessage('')
          setConfirmedOrder({
            ...order,
            paymentStatus: 'unpaid',
            smsNotice: 'Payment cancelled.',
          })
          setStep('confirmed')
        },
        onError: (err) => {
          setSubmitting(false)
          setStatusMessage('')
          const message = err?.message || 'Checkout error.'
          setFormError('')
          onNotify?.(message)
          setConfirmedOrder({
            ...order,
            paymentStatus: 'unpaid',
            smsNotice: 'Payment not completed.',
          })
          setStep('confirmed')
        },
      })

      if (!launchResult.started && launchResult.mode === 'unconfigured') {
        // Keys not added yet — show order saved cleanly with Paystack setup note
        setSubmitting(false)
        setStatusMessage('')
        setConfirmedOrder({
          ...order,
          paymentStatus: 'awaiting_keys',
          smsNotice: 'Mobile Money is not available yet.',
        })
        setStep('confirmed')
        setCustomerName('')
        setCustomerPhone('')
        setCustomerEmail('')
        setCustomerAddress('')
        setCustomerNote('')
      }
    } catch (err) {
      setSubmitting(false)
      setStatusMessage('')
      setFormError(err?.message || 'Could not place your order right now. Please try again.')
    }
  }

  const handleCopyOrderId = async () => {
    if (!confirmedOrder?.orderId) return
    try {
      await navigator.clipboard.writeText(confirmedOrder.orderId)
      setCopied(true)
      onNotify?.(`Copied Order ID #${confirmedOrder.orderId}`)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      onNotify?.(`Order ID: ${confirmedOrder.orderId}`)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-[90] bg-black/55 dark:bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-[95] flex w-full max-w-md flex-col border-l border-zinc-900/10 dark:border-white/12 bg-[#FCF7F9]/98 dark:bg-[#0E0E12]/96 backdrop-blur-2xl shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-900/10 dark:border-white/10 px-5 sm:px-6 py-4 sm:py-5">
              <div className="flex items-center gap-2.5 sm:gap-3">
                {step === 'checkout' ? (
                  <button
                    type="button"
                    onClick={() => setStep('bag')}
                    aria-label="Back to bag"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-900/12 dark:border-white/12 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                ) : (
                  <ShoppingBag className="h-5 w-5 text-[#DB2777] dark:text-[#F472B6]" />
                )}
                <h3 className="font-serif text-xl sm:text-2xl text-zinc-950 dark:text-white">
                  {step === 'checkout'
                    ? 'Checkout'
                    : step === 'confirmed'
                      ? 'Order Received'
                      : 'Your Bag'}
                </h3>
                {step !== 'confirmed' && (
                  <span className="rounded-full bg-[#EC4899]/16 px-2.5 py-0.5 text-[11px] font-medium text-[#BE185D] dark:text-[#FBCFE8]">
                    {totalCount}
                  </span>
                )}
              </div>
              <button
                onClick={handleClose}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-300 hover:border-[#EC4899] hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Shipping Meter */}
            {items.length > 0 && step === 'bag' && (
              <div className="border-b border-zinc-900/[0.08] dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.02] px-5 sm:px-6 py-3">
                <p className="text-[11px] sm:text-xs text-zinc-700 dark:text-zinc-300">
                  {remaining === 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-[#BE185D] dark:text-[#FBCFE8] font-medium">
                      <Sparkles className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
                      Free delivery unlocked!
                    </span>
                  ) : (
                    <>
                      Add{' '}
                      <span className="font-semibold text-[#DB2777] dark:text-[#FBCFE8]">
                        GHS {remaining}
                      </span>{' '}
                      more for free delivery.
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-900/10 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6]"
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 sm:py-5">
              {step === 'confirmed' && confirmedOrder ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center text-center py-4"
                >
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-full text-white shadow-[0_0_40px_rgba(236,72,153,0.55)] ${
                      confirmedOrder.paymentStatus === 'paid'
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
                        : 'bg-gradient-to-br from-[#EC4899] to-[#F472B6]'
                    }`}
                  >
                    <Check className="h-8 w-8" />
                  </div>
                  <h4 className="mt-4 font-serif text-3xl text-zinc-950 dark:text-white">
                    {confirmedOrder.paymentStatus === 'paid'
                      ? 'Payment Confirmed'
                      : 'Order Saved'}
                  </h4>
                  <p className="mt-1.5 max-w-xs text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Thanks,{' '}
                    <strong className="text-zinc-900 dark:text-white">
                      {confirmedOrder.customer.name}
                    </strong>
                    . Save your Order ID.
                  </p>

                  {/* 10-Digit Order ID Card */}
                  <div className="mt-5 w-full rounded-2xl border border-[#EC4899]/40 bg-[#EC4899]/[0.07] p-4">
                    <span className="block text-[10px] uppercase tracking-[0.22em] text-[#BE185D] dark:text-[#FBCFE8]">
                      Order ID
                    </span>
                    <div className="mt-2 flex items-center justify-center gap-2.5">
                      <span className="font-mono text-2xl sm:text-3xl font-bold tracking-[0.14em] text-zinc-950 dark:text-white select-all">
                        {confirmedOrder.orderId}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyOrderId}
                        aria-label="Copy Order ID"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EC4899]/40 bg-white dark:bg-black/40 text-[#DB2777] dark:text-[#F472B6] hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </button>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/80 dark:bg-black/40 px-2.5 py-1 text-[10px] text-zinc-700 dark:text-zinc-300">
                        <Database className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                        {confirmedOrder.savedTo === 'firestore'
                          ? 'Saved'
                          : 'Device Only'}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium ${
                          confirmedOrder.paymentStatus === 'paid'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        <Smartphone className="h-3 w-3" />
                        {confirmedOrder.paymentStatus === 'paid'
                          ? 'Paid'
                          : confirmedOrder.paymentStatus === 'awaiting_keys'
                            ? 'Payment Pending'
                            : 'Payment Pending'}
                      </span>
                    </div>

                    {confirmedOrder.paymentReference && (
                      <p className="mt-2 text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                        Ref: {confirmedOrder.paymentReference}
                      </p>
                    )}
                  </div>

                  {confirmedOrder.smsNotice && (
                    <div className="mt-3 w-full rounded-xl border border-zinc-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] px-3 py-2 flex items-start gap-2 text-left text-[11px] text-zinc-600 dark:text-zinc-300">
                      <MessageSquareText className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6] shrink-0 mt-0.5" />
                      <span>{confirmedOrder.smsNotice}</span>
                    </div>
                  )}

                  {/* Ordered Items Summary */}
                  <div className="mt-4 w-full rounded-2xl border border-zinc-900/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] p-4 text-left space-y-2.5">
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                      Items ({confirmedOrder.itemCount})
                    </span>
                    {confirmedOrder.items.map((item, i) => (
                      <div
                        key={`${confirmedOrder.orderId}-item-${i}`}
                        className="flex items-center gap-2.5 text-xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-10 w-10 rounded-lg object-cover shrink-0 bg-[#18181B]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-zinc-950 dark:text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                            Qty {item.qty} · {item.selectedSize} · {item.selectedColor}
                          </p>
                        </div>
                        <span className="font-medium text-zinc-950 dark:text-white shrink-0">
                          GHS {(item.price * item.qty).toLocaleString()}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2.5 border-t border-zinc-900/[0.08] dark:border-white/[0.08] flex items-center justify-between">
                      <span className="text-xs uppercase tracking-[0.14em] text-zinc-500">Total</span>
                      <span className="font-serif text-2xl text-[#DB2777] dark:text-[#FBCFE8]">
                        GHS {confirmedOrder.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex w-full flex-col gap-2">
                    <button
                      onClick={handleClose}
                      className="w-full rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer"
                    >
                      Done
                    </button>
                    <button
                      onClick={() => {
                        handleClose()
                        onNavigate?.(`/track?orderId=${confirmedOrder.orderId}`)
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/[0.07] py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8] hover:border-[#EC4899] cursor-pointer"
                    >
                      <PackageSearch className="h-3.5 w-3.5" />
                      Track Order
                    </button>
                  </div>
                </motion.div>
              ) : step === 'checkout' ? (
                <form id="atelier-order-form" onSubmit={handleSubmitOrder} className="space-y-4">
                  {/* Ghana Mobile Money Only Banner */}
                  <div className="rounded-2xl border border-[#EC4899]/35 bg-[#EC4899]/[0.07] p-3 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white shrink-0">
                      <Smartphone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8]">
                        Mobile Money (GHS)
                      </p>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                        Secure payment
                      </p>
                    </div>
                  </div>

                  {/* Provider Picker */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Network *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {GHANA_MOMO_PROVIDERS.map((p) => {
                        const active = momoProvider === p.id
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setMomoProvider(p.id)}
                            className={`rounded-xl border px-2 py-2 text-[11px] font-medium transition cursor-pointer flex flex-col items-center gap-1 ${
                              active
                                ? 'border-[#EC4899] bg-[#EC4899]/15 text-zinc-950 dark:text-white'
                                : 'border-zinc-900/12 dark:border-white/10 bg-white/60 dark:bg-white/[0.02] text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/40'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: p.accent }}
                            />
                            <span>{p.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Efua Darko"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      MoMo Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="024 412 8890"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Delivery / Pickup
                    </label>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="East Legon, Accra or Pickup"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Note
                    </label>
                    <textarea
                      rows={2}
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Measurements, event date, etc."
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] resize-none"
                    />
                  </div>

                  {statusMessage && (
                    <div className="flex items-center gap-2 rounded-xl border border-[#EC4899]/35 bg-[#EC4899]/10 px-3.5 py-2 text-xs text-[#BE185D] dark:text-[#FBCFE8]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                      <span>{statusMessage}</span>
                    </div>
                  )}

                  {formError && (
                    <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-300">
                      {formError}
                    </p>
                  )}

                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>Payment confirms automatically.</span>
                  </div>
                </form>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-zinc-900/12 dark:border-white/10 bg-zinc-900/[0.03] dark:bg-white/[0.03] text-zinc-400 dark:text-zinc-500">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h4 className="mt-5 font-serif text-2xl text-zinc-950 dark:text-white">
                    Your bag is empty
                  </h4>
                  <p className="mt-2 max-w-xs text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Add items from the Store to get started.
                  </p>
                  <a
                    href="/store"
                    onClick={(e) => {
                      e.preventDefault()
                      handleClose()
                      if (onNavigate) onNavigate('/store')
                    }}
                    className="mt-6 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
                  >
                    Go to Store
                  </a>
                </div>
              ) : (
                <div className="flex flex-col gap-3.5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.cartKey}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24, height: 0 }}
                        className="flex gap-3.5 rounded-2xl border border-zinc-900/[0.08] dark:border-white/[0.08] bg-white dark:bg-white/[0.03] p-3"
                      >
                        <img
                          src={item.images?.[0] || item.image}
                          alt={item.name}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover bg-[#18181B]"
                        />
                        <div className="flex flex-1 flex-col min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-serif text-lg text-zinc-950 dark:text-white leading-tight truncate">
                              {item.name}
                            </h4>
                            <button
                              onClick={() => onRemove(item.cartKey)}
                              aria-label="Remove item"
                              className="text-zinc-400 dark:text-zinc-500 hover:text-[#DB2777] dark:hover:text-[#F472B6] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                            {item.selectedColor} · {item.selectedSize}
                          </p>
                          {item.customization?.customSewing && (
                            <p className="text-[10px] text-[#DB2777] dark:text-[#F472B6] font-medium mt-0.5">
                              Custom Sewing{item.customization?.beadIntegration?.enabled ? ' + Beadwork' : ''}
                            </p>
                          )}
                          <div className="mt-auto pt-2 flex items-center justify-between">
                            <div className="flex items-center gap-2 rounded-full border border-zinc-900/12 dark:border-white/12 bg-zinc-900/[0.03] dark:bg-black/40 px-1.5 py-0.5">
                              <button
                                onClick={() => onUpdateQty(item.cartKey, -1)}
                                className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-700 dark:text-zinc-300 hover:bg-zinc-900/10 dark:hover:bg-white/10 cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-5 text-center text-xs text-zinc-950 dark:text-white font-medium">
                                {item.qty}
                              </span>
                              <button
                                onClick={() => onUpdateQty(item.cartKey, 1)}
                                className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-700 dark:text-zinc-300 hover:bg-zinc-900/10 dark:hover:bg-white/10 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-serif text-lg text-[#DB2777] dark:text-[#FBCFE8] font-medium">
                              GHS {(item.price * item.qty).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && step !== 'confirmed' && (
              <div className="border-t border-zinc-900/10 dark:border-white/10 bg-white dark:bg-[#121216] p-5 sm:p-6 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 text-xs">
                    {step === 'checkout' ? 'Total (GHS)' : 'Subtotal'}
                  </span>
                  <span className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                    GHS {subtotal.toLocaleString()}
                  </span>
                </div>

                {step === 'bag' ? (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setStep('checkout')}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#EC4899] py-3.5 sm:py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_12px_36px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer"
                  >
                    <Smartphone className="h-4 w-4" />
                    Pay with MoMo ({totalCount})
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    form="atelier-order-form"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#EC4899] py-3.5 sm:py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_12px_36px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer disabled:opacity-65"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Smartphone className="h-4 w-4" />
                        Pay GHS {subtotal.toLocaleString()}
                      </>
                    )}
                  </motion.button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
