import { useEffect, useState } from 'react'
import {
  Bell,
  Bookmark,
  Check,
  CheckCircle2,
  ClipboardList,
  Loader2,
  LogOut,
  PackageSearch,
  PartyPopper,
  Ruler,
  Smartphone,
  Trash2,
  User,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest, formatDateTime, formatGHS } from '../utils/api'
import { launchGhanaMomoPayment, verifyPaymentWithBackend } from '../utils/paystack'

const TABS = [
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'track', label: 'Track Order', icon: PackageSearch },
  { id: 'measurements', label: 'Measurements', icon: Ruler },
  { id: 'quotations', label: 'Quotations', icon: PartyPopper },
  { id: 'saved', label: 'Saved', icon: Bookmark },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
]

export default function CustomerDashboardPage({ initialTab = 'orders', products = [], onNavigate, onQuickView, onNotify }) {
  const { user, openAuthPrompt, logout, setUser } = useAuth()
  const [tab, setTab] = useState(TABS.some((t) => t.id === initialTab) ? initialTab : 'orders')
  const [orders, setOrders] = useState([])
  const [profiles, setProfiles] = useState([])
  const [requests, setRequests] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [payingOrderId, setPayingOrderId] = useState(null)

  const [profileName, setProfileName] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  useEffect(() => {
    if (TABS.some((t) => t.id === initialTab)) setTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (!user) return
    setProfileName(user.fullName || '')
    setProfileEmail(user.email || '')
    loadAll()
  }, [user?.phoneNormalized])

  const loadAll = async () => {
    setLoading(true)
    const [oRes, mRes, qRes, nRes] = await Promise.all([
      apiRequest('/api/orders/mine'),
      apiRequest('/api/measurements'),
      apiRequest('/api/decoration/quotation-requests/mine'),
      apiRequest('/api/notifications'),
    ])
    if (oRes.ok) setOrders(oRes.data.orders || [])
    if (mRes.ok) setProfiles(mRes.data.profiles || [])
    if (qRes.ok) setRequests(qRes.data.requests || [])
    if (nRes.ok) setNotifications(nRes.data.notifications || [])
    setLoading(false)
  }

  const handlePayOrder = async (order, paymentKind = 'full') => {
    const email = user?.email || `${user?.phoneNormalized || 'client'}@porsilsstudio.com`
    const phone = order.customer?.phone || user?.phone
    setPayingOrderId(order.orderId)
    const amountGHS =
      paymentKind === 'deposit' && order.depositAmountGHS > 0
        ? order.depositAmountGHS
        : order.balanceDueGHS > 0
          ? order.balanceDueGHS
          : order.totalAmount

    await launchGhanaMomoPayment({
      order: { ...order, totalAmount: amountGHS },
      email,
      phone,
      provider: 'mtn',
      paymentKind,
      onSuccess: async (tx) => {
        const verified = await verifyPaymentWithBackend(tx.reference)
        setPayingOrderId(null)
        if (verified?.verified) {
          onNotify?.(`Payment confirmed for Order #${order.orderId}!`)
          loadAll()
        } else {
          onNotify?.('Payment is still verifying. Refresh shortly.')
        }
      },
      onCancel: () => {
        setPayingOrderId(null)
        onNotify?.('Payment cancelled.')
      },
      onError: (err) => {
        setPayingOrderId(null)
        onNotify?.(err?.message || 'Could not launch payment.')
      },
    })
  }

  const handleQuoteResponse = async (quoteId, action) => {
    const res = await apiRequest(`/api/decoration/quotations/${quoteId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    })
    if (!res.ok) {
      onNotify?.(res.error || 'Could not respond to quote.')
      return
    }
    if (action === 'accept' && res.data?.order) {
      onNotify?.(`Quote accepted! Order #${res.data.order.orderId} created.`)
      await loadAll()
      const deposit = Number(res.data.order.depositAmountGHS) || 0
      handlePayOrder(res.data.order, deposit > 0 ? 'deposit' : 'full')
    } else {
      onNotify?.(`Quotation ${action}d.`)
      loadAll()
    }
  }

  const handleDeleteProfile = async (id) => {
    const res = await apiRequest(`/api/measurements/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setProfiles((prev) => prev.filter((p) => p.id !== id))
      onNotify?.('Measurement profile deleted.')
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    const res = await apiRequest('/api/auth/customer/profile', {
      method: 'PATCH',
      body: JSON.stringify({ fullName: profileName, email: profileEmail }),
    })
    setSavingProfile(false)
    if (res.ok && res.data?.user) {
      setUser(res.data.user)
      onNotify?.('Profile saved.')
    } else {
      onNotify?.(res.error || 'Could not save profile.')
    }
  }

  const handleMarkAllRead = async () => {
    await apiRequest('/api/notifications/read-all', { method: 'POST' })
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  if (!user) {
    return (
      <div className="relative z-10 min-h-screen pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="glass-panel rounded-[2rem] p-8 sm:p-10 max-w-md w-full text-center space-y-4">
          <User className="h-10 w-10 mx-auto text-[#EC4899]" />
          <h1 className="font-serif text-3xl text-zinc-950 dark:text-white">Your Account</h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Sign in to view your orders, saved measurements, decoration quotations, and favourites.
          </p>
          <button
            onClick={() => openAuthPrompt('Sign in to access your Porsils Studio account')}
            className="w-full rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer"
          >
            Sign In / Register
          </button>
          <button
            onClick={() => onNavigate('/track')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/[0.07] py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8] hover:border-[#EC4899] cursor-pointer"
          >
            <PackageSearch className="h-4 w-4" />
            Track an Order
          </button>
        </div>
      </div>
    )
  }

  const savedProducts = products.filter((p) => (user.savedProductIds || []).includes(p.id))
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="glass-panel rounded-[1.75rem] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#DB2777] dark:text-[#F472B6]">
              Unified Customer Account
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-zinc-950 dark:text-white">
              {user.fullName}
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">{user.phone}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['super_admin', 'department_owner', 'staff'].includes(user.role) && (
              <button
                onClick={() => onNavigate('/owner')}
                className="rounded-full border border-[#EC4899]/45 bg-[#EC4899]/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8] cursor-pointer"
              >
                Owner Studio
              </button>
            )}
            {user.role === 'super_admin' && (
              <button
                onClick={() => onNavigate('/admin')}
                className="rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
              >
                Super Admin
              </button>
            )}
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/15 px-4 py-2 text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold'
                    : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
                {t.id === 'notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-white/25 px-1.5 text-[10px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="glass-panel rounded-3xl py-16 text-center text-zinc-500">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-[#EC4899]" />
            Loading your account...
          </div>
        ) : tab === 'orders' ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="glass-panel rounded-3xl py-14 text-center">
                <p className="font-serif text-2xl text-zinc-950 dark:text-white">No orders yet.</p>
                <button
                  onClick={() => onNavigate('/store')}
                  className="mt-4 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white cursor-pointer"
                >
                  Browse Store
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.orderId} className="glass-panel rounded-[1.75rem] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono font-bold text-zinc-950 dark:text-white">
                        #{order.orderId}
                      </span>
                      <span className="ml-2 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8]">
                        {String(order.status || 'pending').replace(/_/g, ' ')}
                      </span>
                      <span className="ml-2 text-[11px] text-zinc-500">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-serif text-2xl text-zinc-950 dark:text-white">
                        {formatGHS(order.totalAmount)}
                      </span>
                      {order.balanceDueGHS > 0 && order.paymentStatus !== 'paid' && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-300">
                          Balance due: {formatGHS(order.balanceDueGHS)}
                        </p>
                      )}
                    </div>
                  </div>

                  {Array.isArray(order.tasks) && order.tasks.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {order.tasks.map((t) => (
                        <span
                          key={t.taskId}
                          className="rounded-full border border-zinc-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] px-3 py-1 text-[10px] text-zinc-700 dark:text-zinc-300"
                        >
                          <strong className="uppercase">{t.department}:</strong> {t.status.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-900/[0.07] dark:border-white/[0.07]">
                    <button
                      onClick={() => onNavigate(`/track?orderId=${order.orderId}`)}
                      className="rounded-full border border-zinc-900/15 dark:border-white/15 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300 cursor-pointer"
                    >
                      View Timeline
                    </button>
                    {order.balanceDueGHS > 0 && order.paymentStatus !== 'paid' && (
                      <button
                        disabled={payingOrderId === order.orderId}
                        onClick={() =>
                          handlePayOrder(
                            order,
                            order.amountPaidGHS === 0 && order.depositAmountGHS > 0 ? 'deposit' : 'balance'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                        {payingOrderId === order.orderId
                          ? 'Processing...'
                          : order.amountPaidGHS === 0 && order.depositAmountGHS > 0
                            ? `Pay Deposit ${formatGHS(order.depositAmountGHS)}`
                            : `Pay Balance ${formatGHS(order.balanceDueGHS)}`}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : tab === 'track' ? (
          <div className="glass-panel rounded-[1.75rem] p-6 sm:p-8 space-y-5 max-w-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EC4899]/15 text-[#DB2777] dark:text-[#F472B6]">
                <PackageSearch className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                  Track Your Order
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  Check live sewing, beadwork, decoration, or delivery progress by Order ID and phone number.
                </p>
              </div>
            </div>

            {orders.length > 0 && (
              <div className="space-y-2">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  Your Recent Orders
                </span>
                <div className="flex flex-wrap gap-2">
                  {orders.slice(0, 5).map((o) => (
                    <button
                      key={o.orderId}
                      onClick={() => onNavigate(`/track?orderId=${o.orderId}`)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-3.5 py-1.5 font-mono text-xs text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
                    >
                      #{o.orderId}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => onNavigate('/track')}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer"
            >
              <PackageSearch className="h-4 w-4" />
              Open Full Order Tracker
            </button>
          </div>
        ) : tab === 'measurements' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profiles.length === 0 ? (
              <div className="md:col-span-2 glass-panel rounded-3xl py-14 text-center">
                <p className="font-serif text-2xl text-zinc-950 dark:text-white">No saved measurements yet.</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Save measurements during custom sewing to reuse them anytime.
                </p>
              </div>
            ) : (
              profiles.map((p) => (
                <div key={p.id} className="glass-panel rounded-[1.75rem] p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-serif text-xl text-zinc-950 dark:text-white">{p.label}</h3>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#DB2777] dark:text-[#F472B6]">
                        {p.garmentType} · {p.unit}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteProfile(p.id)}
                      className="text-zinc-400 hover:text-rose-500 cursor-pointer"
                      aria-label="Delete profile"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(p.values || {}).map(([k, v]) => (
                      <div key={k} className="rounded-lg bg-zinc-900/[0.03] dark:bg-white/[0.04] px-2.5 py-1.5 flex justify-between">
                        <span className="text-zinc-500 capitalize">{k}</span>
                        <span className="font-medium text-zinc-950 dark:text-white">{v} {p.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : tab === 'quotations' ? (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="glass-panel rounded-3xl py-14 text-center">
                <p className="font-serif text-2xl text-zinc-950 dark:text-white">No decoration requests yet.</p>
                <button
                  onClick={() => onNavigate('/decoration')}
                  className="mt-4 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white cursor-pointer"
                >
                  Explore Decoration
                </button>
              </div>
            ) : (
              requests.map((r) => (
                <div key={r.requestId} className="glass-panel rounded-[1.75rem] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-xl text-zinc-950 dark:text-white">
                        {r.eventType} · {r.eventDate}
                      </h3>
                      <p className="text-xs text-zinc-500">{r.location} · {r.scale}</p>
                    </div>
                    <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8]">
                      {r.status}
                    </span>
                  </div>

                  {r.quotation && (
                    <div className="rounded-2xl border border-zinc-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
                          Quote {r.quotation.quoteId}
                        </span>
                        <span className="font-serif text-2xl text-[#DB2777] dark:text-[#FBCFE8]">
                          {formatGHS(r.quotation.totalGHS)}
                        </span>
                      </div>
                      {Array.isArray(r.quotation.lineItems) &&
                        r.quotation.lineItems.map((li, i) => (
                          <div key={i} className="flex justify-between text-xs text-zinc-600 dark:text-zinc-300">
                            <span>{li.label}</span>
                            <span>{formatGHS(li.amountGHS)}</span>
                          </div>
                        ))}
                      {r.quotation.depositAmountGHS > 0 && (
                        <p className="text-xs text-zinc-500 pt-1">
                          Deposit required: <strong>{formatGHS(r.quotation.depositAmountGHS)}</strong> · Balance: {formatGHS(r.quotation.balanceDueGHS)}
                        </p>
                      )}
                      {r.quotation.status === 'sent' && (
                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            onClick={() => handleQuoteResponse(r.quotation.quoteId, 'accept')}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Accept & Proceed
                          </button>
                          <button
                            onClick={() => handleQuoteResponse(r.quotation.quoteId, 'decline')}
                            className="rounded-full border border-zinc-900/15 dark:border-white/15 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        ) : tab === 'saved' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedProducts.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3 glass-panel rounded-3xl py-14 text-center">
                <p className="font-serif text-2xl text-zinc-950 dark:text-white">No saved products yet.</p>
              </div>
            ) : (
              savedProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onQuickView?.(p)}
                  className="glass-panel rounded-2xl p-3 flex items-center gap-3 text-left cursor-pointer hover:border-[#EC4899]/50"
                >
                  <img src={p.images?.[0] || p.image} alt={p.name} className="h-16 w-14 rounded-xl object-cover" />
                  <div className="min-w-0">
                    <p className="font-serif text-lg text-zinc-950 dark:text-white truncate">{p.name}</p>
                    <p className="text-xs text-[#DB2777] dark:text-[#F472B6]">{formatGHS(p.price)}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        ) : tab === 'notifications' ? (
          <div className="glass-panel rounded-[1.75rem] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-zinc-950 dark:text-white">Notifications</h2>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-xs text-[#DB2777] underline cursor-pointer">
                  Mark all read
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="text-sm text-zinc-500 py-8 text-center">You&apos;re all caught up.</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.notifId}
                  className={`rounded-2xl border p-3.5 ${
                    n.read
                      ? 'border-zinc-900/[0.06] dark:border-white/[0.06]'
                      : 'border-[#EC4899]/35 bg-[#EC4899]/[0.06]'
                  }`}
                >
                  <p className="text-sm font-medium text-zinc-950 dark:text-white">{n.title}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">{n.body}</p>
                  <p className="text-[10px] text-zinc-500 mt-1">{formatDateTime(n.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="glass-panel rounded-[1.75rem] p-6 max-w-lg space-y-4">
            <h2 className="font-serif text-2xl text-zinc-950 dark:text-white">Edit Profile</h2>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">Email</label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white cursor-pointer"
            >
              {savingProfile ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              Save Changes
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
