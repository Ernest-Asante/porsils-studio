import { useEffect, useRef, useState } from 'react'
import {
  CheckCircle2,
  Copy,
  ImagePlus,
  Loader2,
  Mail,
  MessageSquareText,
  PartyPopper,
  Phone,
  RefreshCw,
  Send,
  Smartphone,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react'
import { apiRequest, formatDateTime, formatGHS } from '../utils/api'
import {
  fetchConsultationsForStaff,
  fetchSubscribersForStaff,
  updateConsultationForStaff,
  updateSubscriberForStaff,
} from '../utils/leadApi'
import { readAndCompressImage } from '../utils/imageUtils'
import { uploadImageToStorage } from '../utils/storage'
import { GHANA_MOMO_PROVIDERS } from '../utils/paystack'

// ==================== DEPARTMENTAL TASKS (COLLABORATIVE ORDERS) ====================
export function OwnerTasksPanel({ departmentFilter = '', onNotify }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  const loadTasks = async () => {
    setLoading(true)
    const res = await apiRequest(`/api/tasks${departmentFilter ? `?department=${departmentFilter}` : ''}`)
    if (res.ok) setTasks(res.data.tasks || [])
    setLoading(false)
  }

  useEffect(() => {
    loadTasks()
  }, [departmentFilter])

  const updateStatus = async (taskId, status) => {
    const res = await apiRequest(`/api/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      onNotify?.(`Task updated to ${status.replace(/_/g, ' ')}.`)
      loadTasks()
    } else {
      onNotify?.(res.error || 'Could not update task.')
    }
  }

  if (loading) {
    return (
      <div className="glass-panel rounded-3xl py-12 text-center text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-[#EC4899]" /> Loading tasks...
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {tasks.length === 0 ? (
        <div className="glass-panel rounded-3xl py-12 text-center">
          <p className="font-serif text-2xl text-zinc-950 dark:text-white">No departmental tasks yet.</p>
        </div>
      ) : (
        tasks.map((t) => (
          <div key={t.taskId} className="glass-panel rounded-[1.75rem] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8] mr-2">
                  {t.department}
                </span>
                <span className="font-mono text-xs text-zinc-500">Order #{t.orderId}</span>
                <h3 className="mt-1 font-serif text-xl text-zinc-950 dark:text-white">{t.title}</h3>
                <p className="text-xs text-zinc-500">
                  Client: {t.customerName} ({t.customerPhone}) · Qty {t.qty}
                </p>
              </div>
              <span className="rounded-full border border-zinc-900/15 dark:border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300">
                {String(t.status || 'pending').replace(/_/g, ' ')}
              </span>
            </div>

            {/* Department-scoped payload */}
            {t.department === 'fashion' && t.payload?.measurements && (
              <div className="rounded-2xl bg-zinc-900/[0.03] dark:bg-white/[0.03] p-3 text-xs space-y-1.5">
                <p className="font-semibold text-[#BE185D] dark:text-[#FBCFE8] uppercase tracking-[0.14em] text-[10px]">
                  Measurements ({t.payload.measurements.unit || 'in'})
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(t.payload.measurements.values || {}).map(([k, v]) => (
                    <span key={k} className="rounded-lg border border-zinc-900/10 dark:border-white/10 px-2 py-1">
                      <span className="capitalize text-zinc-500">{k}:</span> <strong>{v}</strong>
                    </span>
                  ))}
                </div>
                {t.payload.designModifications && (
                  <p className="text-zinc-600 dark:text-zinc-300">Mods: {t.payload.designModifications}</p>
                )}
              </div>
            )}

            {t.department === 'beads' && t.payload?.beadIntegration && (
              <div className="rounded-2xl bg-zinc-900/[0.03] dark:bg-white/[0.03] p-3 text-xs space-y-1">
                <p className="font-semibold text-[#BE185D] dark:text-[#FBCFE8] uppercase tracking-[0.14em] text-[10px]">
                  Beadwork Instructions
                </p>
                {t.payload.beadIntegration.placementNotes && (
                  <p className="text-zinc-700 dark:text-zinc-300">
                    Placement: {t.payload.beadIntegration.placementNotes}
                  </p>
                )}
                {t.payload.beadIntegration.preferredStyle && (
                  <p className="text-zinc-600 dark:text-zinc-400">
                    Style: {t.payload.beadIntegration.preferredStyle}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-900/[0.07] dark:border-white/[0.07]">
              {['measurements_confirmed', 'in_progress', 'quality_inspection', 'ready', 'completed'].map((st) => (
                <button
                  key={st}
                  onClick={() => updateStatus(t.taskId, st)}
                  className={`rounded-full px-3.5 py-1.5 text-[10px] uppercase tracking-[0.12em] transition cursor-pointer ${
                    t.status === st
                      ? 'bg-[#EC4899] text-white font-semibold'
                      : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-300 hover:border-[#EC4899]'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

// ==================== DECORATION QUOTATIONS MANAGER ====================
export function OwnerQuotationsPanel({ onNotify }) {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState(null)
  const [quoteTotal, setQuoteTotal] = useState('')
  const [depositPct, setDepositPct] = useState('50')
  const [quoteNotes, setQuoteNotes] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setLoading(true)
    const res = await apiRequest('/api/decoration/quotation-requests')
    if (res.ok) setRequests(res.data.requests || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const handleSendQuote = async (requestId) => {
    if (!Number(quoteTotal)) return onNotify?.('Enter a valid quotation total.')
    setBusy(true)
    const res = await apiRequest(`/api/decoration/quotation-requests/${requestId}/quote`, {
      method: 'POST',
      body: JSON.stringify({
        totalGHS: Number(quoteTotal),
        depositPct: Number(depositPct) || 0,
        notes: quoteNotes.trim(),
      }),
    })
    setBusy(false)
    if (res.ok) {
      onNotify?.('Quotation sent to customer!')
      setActiveId(null)
      setQuoteTotal('')
      setQuoteNotes('')
      load()
    } else {
      onNotify?.(res.error || 'Could not send quote.')
    }
  }

  if (loading) {
    return (
      <div className="glass-panel rounded-3xl py-12 text-center text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-[#EC4899]" /> Loading quotation requests...
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {requests.length === 0 ? (
        <div className="glass-panel rounded-3xl py-12 text-center">
          <PartyPopper className="h-8 w-8 mx-auto text-[#EC4899] mb-2" />
          <p className="font-serif text-2xl text-zinc-950 dark:text-white">No quotation requests yet.</p>
        </div>
      ) : (
        requests.map((r) => (
          <div key={r.requestId} className="glass-panel rounded-[1.75rem] p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-xl text-zinc-950 dark:text-white">
                  {r.eventType} · {r.eventDate}
                </h3>
                <p className="text-xs text-zinc-500">
                  {r.customerName} ({r.customerPhone}) · {r.location} · {r.guestCount || '?'} guests · {r.scale}
                </p>
                {r.requirements && <p className="mt-1.5 text-xs text-zinc-700 dark:text-zinc-300">{r.requirements}</p>}
              </div>
              <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8]">
                {r.status}
              </span>
            </div>

            {r.quotation ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-300 font-medium">
                Quoted: {formatGHS(r.quotation.totalGHS)} (Deposit: {formatGHS(r.quotation.depositAmountGHS)}) — {r.quotation.status}
              </p>
            ) : activeId === r.requestId ? (
              <div className="rounded-2xl border border-[#EC4899]/30 bg-[#EC4899]/[0.05] p-4 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="1"
                    placeholder="Total Quote (GHS)"
                    value={quoteTotal}
                    onChange={(e) => setQuoteTotal(e.target.value)}
                    className="rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="Deposit %"
                    value={depositPct}
                    onChange={(e) => setDepositPct(e.target.value)}
                    className="rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Cost breakdown & terms..."
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] resize-none"
                />
                <div className="flex gap-2">
                  <button
                    disabled={busy}
                    onClick={() => handleSendQuote(r.requestId)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" /> Send Quote
                  </button>
                  <button
                    onClick={() => setActiveId(null)}
                    className="rounded-full border border-zinc-900/15 dark:border-white/15 px-4 py-2 text-xs uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setActiveId(r.requestId)}
                className="rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
              >
                Prepare Quotation
              </button>
            )}
          </div>
        ))
      )}
    </div>
  )
}

// ==================== OWNER POSTS MANAGER ====================
export function OwnerPostsPanel({ owner, products = [], onNotify }) {
  const [posts, setPosts] = useState([])
  const [department, setDepartment] = useState(owner?.departments?.[0] || 'fashion')
  const [caption, setCaption] = useState('')
  const [promoLabel, setPromoLabel] = useState('')
  const [priceLabel, setPriceLabel] = useState('')
  const [relatedProductId, setRelatedProductId] = useState('')
  const [media, setMedia] = useState([])
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  const load = async () => {
    const res = await apiRequest('/api/posts')
    if (res.ok) setPosts(res.data.posts || [])
  }

  useEffect(() => {
    load()
  }, [])

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    setUploading(true)
    try {
      const dataUrl = await readAndCompressImage(file, { maxWidth: 1080, quality: 0.82 })
      const url = await uploadImageToStorage(dataUrl, 'posts')
      setMedia((prev) => [...prev, url].slice(0, 6))
    } catch (err) {
      onNotify?.(err?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handlePublish = async (e) => {
    e.preventDefault()
    if (!caption.trim() && media.length === 0) return onNotify?.('Add a caption or image.')
    setBusy(true)
    const res = await apiRequest('/api/posts', {
      method: 'POST',
      body: JSON.stringify({
        department,
        caption: caption.trim(),
        promoLabel: promoLabel.trim(),
        priceLabel: priceLabel.trim(),
        relatedProductIds: relatedProductId ? [relatedProductId] : [],
        media,
      }),
    })
    setBusy(false)
    if (res.ok) {
      setCaption('')
      setPromoLabel('')
      setPriceLabel('')
      setRelatedProductId('')
      setMedia([])
      onNotify?.('Post published to Atelier Feed!')
      load()
    } else {
      onNotify?.(res.error || 'Could not publish post.')
    }
  }

  const handleDelete = async (postId) => {
    const res = await apiRequest(`/api/posts/${postId}`, { method: 'DELETE' })
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.postId !== postId))
      onNotify?.('Post deleted.')
    }
  }

  const allowedDepts =
    owner?.role === 'super_admin'
      ? ['fashion', 'beads', 'decoration']
      : owner?.departments?.length
        ? owner.departments
        : ['fashion']

  return (
    <div className="space-y-6">
      <form onSubmit={handlePublish} className="glass-panel rounded-[1.75rem] p-5 sm:p-6 space-y-4">
        <h2 className="font-serif text-2xl text-zinc-950 dark:text-white">Publish Studio Post</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
          >
            {allowedDepts.map((d) => (
              <option key={d} value={d}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Promo badge (optional)"
            value={promoLabel}
            onChange={(e) => setPromoLabel(e.target.value)}
            className="rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
          />
          <input
            type="text"
            placeholder="Price label (e.g. GHS 450)"
            value={priceLabel}
            onChange={(e) => setPriceLabel(e.target.value)}
            className="rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
          />
        </div>
        <textarea
          rows={3}
          placeholder="Share what your department just crafted..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
        />
        <select
          value={relatedProductId}
          onChange={(e) => setRelatedProductId(e.target.value)}
          className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
        >
          <option value="">Link a product (optional)</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({formatGHS(p.price)})
            </option>
          ))}
        </select>

        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-4 py-2 text-xs text-[#BE185D] dark:text-[#FBCFE8] cursor-pointer"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
            Add Image ({media.length}/6)
          </button>
          {media.map((url) => (
            <img key={url} src={url} alt="" className="h-10 w-10 rounded-lg object-cover" />
          ))}
          <button
            type="submit"
            disabled={busy}
            className="ml-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white cursor-pointer"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Publish Post
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((p) => (
          <div key={p.postId} className="glass-panel rounded-2xl p-4 flex gap-3">
            {p.media?.[0] && (
              <img src={p.media[0]} alt="" className="h-20 w-20 rounded-xl object-cover shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#DB2777] dark:text-[#F472B6]">
                {p.department}
              </span>
              <p className="text-xs text-zinc-800 dark:text-zinc-200 line-clamp-2 mt-0.5">{p.caption}</p>
              <p className="text-[10px] text-zinc-500 mt-1">
                {p.likesCount || 0} likes · {p.commentsCount || 0} comments
              </p>
            </div>
            <button
              onClick={() => handleDelete(p.postId)}
              className="self-start text-zinc-400 hover:text-rose-500 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==================== OWNER WALLET & MOMO WITHDRAWALS ====================
export function OwnerWalletPanel({ onNotify }) {
  const [data, setData] = useState(null)
  const [teamEvents, setTeamEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [provider, setProvider] = useState('mtn')
  const [accountName, setAccountName] = useState('')
  const [momoPhone, setMomoPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    setLoading(true)
    const [res, notifRes] = await Promise.all([
      apiRequest('/api/wallets/me'),
      apiRequest('/api/wallets/notifications'),
    ])
    if (res.ok) {
      setData(res.data)
      if (res.data.payoutDestination) {
        setProvider(res.data.payoutDestination.provider || 'mtn')
        setAccountName(res.data.payoutDestination.accountName || '')
        setMomoPhone(res.data.payoutDestination.phone || '')
      }
    }
    if (notifRes.ok && Array.isArray(notifRes.data?.events)) {
      setTeamEvents(notifRes.data.events)
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const handleSaveRecipient = async (e) => {
    e.preventDefault()
    setBusy(true)
    const res = await apiRequest('/api/wallets/recipient', {
      method: 'POST',
      body: JSON.stringify({ provider, accountName, phone: momoPhone }),
    })
    setBusy(false)
    if (res.ok) {
      onNotify?.('Mobile Money payout account verified & saved!')
      load()
    } else {
      onNotify?.(res.error || 'Could not register Mobile Money account.')
    }
  }

  const handleWithdraw = async (e) => {
    e.preventDefault()
    setBusy(true)
    const res = await apiRequest('/api/wallets/withdraw', {
      method: 'POST',
      body: JSON.stringify({ amountGHS: Number(amount) }),
    })
    setBusy(false)
    if (res.ok) {
      setAmount('')
      onNotify?.(res.data.message || 'Withdrawal initiated!')
      load()
    } else {
      onNotify?.(res.error || 'Withdrawal could not be processed.')
      load()
    }
  }

  const handleVerifyWithdrawal = async (reference) => {
    const res = await apiRequest(`/api/wallets/withdrawals/${reference}/verify`)
    if (res.ok) {
      onNotify?.(`Status: ${res.data.status}`)
      load()
    } else {
      onNotify?.(res.error || 'Could not verify status.')
    }
  }

  if (loading) {
    return (
      <div className="glass-panel rounded-3xl py-12 text-center text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-[#EC4899]" /> Loading wallet...
      </div>
    )
  }

  const w = data?.wallet || {}

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Available Balance', val: w.availableGHS, tone: 'text-emerald-600 dark:text-emerald-300' },
          { label: 'Pending Settlement', val: w.pendingGHS, tone: 'text-amber-600 dark:text-amber-300' },
          { label: 'Total Earned (Net)', val: w.totalEarnedGHS, tone: 'text-zinc-950 dark:text-white' },
          { label: 'Total Withdrawn', val: w.totalWithdrawnGHS, tone: 'text-[#DB2777] dark:text-[#FBCFE8]' },
        ].map((card) => (
          <div key={card.label} className="glass-panel rounded-2xl p-4">
            <span className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500">{card.label}</span>
            <span className={`mt-1 block font-serif text-2xl sm:text-3xl ${card.tone}`}>
              {formatGHS(card.val)}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MoMo Destination Setup */}
        <form onSubmit={handleSaveRecipient} className="glass-panel rounded-[1.75rem] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-[#EC4899]" />
            <h3 className="font-serif text-2xl text-zinc-950 dark:text-white">
              Mobile Money Destination
            </h3>
          </div>
          {data?.hasRecipient && (
            <p className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active: {data.payoutDestination?.providerLabel} ({data.payoutDestination?.maskedPhone})
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {GHANA_MOMO_PROVIDERS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProvider(p.id)}
                className={`rounded-xl border py-2 text-[11px] font-medium cursor-pointer ${
                  provider === p.id
                    ? 'border-[#EC4899] bg-[#EC4899]/15 text-zinc-950 dark:text-white'
                    : 'border-zinc-900/12 dark:border-white/12 text-zinc-500'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            required
            placeholder="MoMo Account Holder Name"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
          />
          <input
            type="tel"
            required
            placeholder="MoMo Number (e.g. 024 412 8890)"
            value={momoPhone}
            onChange={(e) => setMomoPhone(e.target.value)}
            className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full border border-[#EC4899]/50 bg-[#EC4899]/12 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
          >
            Save MoMo Account
          </button>
        </form>

        {/* Withdraw Form */}
        <form onSubmit={handleWithdraw} className="glass-panel rounded-[1.75rem] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-[#EC4899]" />
            <h3 className="font-serif text-2xl text-zinc-950 dark:text-white">
              Request Withdrawal
            </h3>
          </div>
          <p className="text-xs text-zinc-500">
            Funds are held safely while Paystack transfers to your Ghana Mobile Money wallet.
            Failed or reversed transfers return automatically to your available balance.
          </p>
          {!data?.hasRecipient && (
            <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
              Save your Mobile Money recipient account first to withdraw.
            </p>
          )}
          <input
            type="number"
            min="1"
            step="0.01"
            required
            placeholder="Amount (GHS)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-base text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
          />
          <button
            type="submit"
            disabled={busy || !data?.hasRecipient}
            className="w-full rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-50"
          >
            Withdraw to MoMo
          </button>
          {w.lockedWithdrawalGHS > 0 && (
            <p className="text-xs text-amber-600 dark:text-amber-300">
              In transit: {formatGHS(w.lockedWithdrawalGHS)}
            </p>
          )}
        </form>
      </div>

      {/* Team-wide Payout Notifications (Visible to ALL Workers) */}
      <div className="glass-panel rounded-[1.75rem] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl text-zinc-950 dark:text-white">
              Team Payout Notifications
            </h3>
            <p className="text-[11px] text-zinc-500">
              Visible to all workers — tracks who withdrew, their phone number, and the destination MoMo account.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" /> Refresh
          </button>
        </div>

        {teamEvents.length === 0 ? (
          <p className="text-xs text-zinc-500 py-3">No team withdrawal notifications yet.</p>
        ) : (
          <div className="space-y-2.5">
            {teamEvents.map((ev) => {
              const statusTone =
                ev.status === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : ev.status === 'failed' || ev.status === 'reversed'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              return (
                <div
                  key={ev.reference}
                  className="rounded-xl border border-zinc-900/[0.08] dark:border-white/[0.08] px-4 py-3 text-xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-zinc-950 dark:text-white">{ev.ownerName}</span>
                      <span className="font-mono text-[11px] text-zinc-500">{ev.ownerPhone}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-zinc-950 dark:text-white">
                        {formatGHS(ev.amountGHS)}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 uppercase text-[10px] ${statusTone}`}>
                        {ev.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                    Transferred to:{' '}
                    <strong className="text-zinc-900 dark:text-zinc-200">
                      {ev.destination?.providerLabel || 'MoMo'}
                      {ev.destination?.accountName ? ` — ${ev.destination.accountName}` : ''}
                    </strong>{' '}
                    {ev.destination?.phone ? `(${ev.destination.phone})` : ''}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-500">
                    <span className="font-mono">Ref: {ev.reference}</span>
                    <span>{formatDateTime(ev.updatedAt || ev.createdAt)}</span>
                  </div>
                  {ev.failureReason && (
                    <p className="text-[11px] text-rose-500">{ev.failureReason}</p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Withdrawal History */}
      <div className="glass-panel rounded-[1.75rem] p-5 space-y-3">
        <h3 className="font-serif text-2xl text-zinc-950 dark:text-white">Withdrawal History</h3>
        {(data?.withdrawals || []).length === 0 ? (
          <p className="text-xs text-zinc-500 py-4">No withdrawals yet.</p>
        ) : (
          <div className="space-y-2">
            {data.withdrawals.map((wd) => (
              <div
                key={wd.reference}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-900/[0.07] dark:border-white/[0.07] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-zinc-950 dark:text-white">{wd.reference}</span>
                  <span className="ml-2 text-zinc-500">{formatDateTime(wd.createdAt)}</span>
                  {wd.failureReason && (
                    <p className="text-[11px] text-rose-500 mt-0.5">{wd.failureReason}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-zinc-950 dark:text-white">{formatGHS(wd.amountGHS)}</span>
                  <span className="rounded-full border border-zinc-900/15 dark:border-white/15 px-2.5 py-0.5 uppercase text-[10px]">
                    {wd.status}
                  </span>
                  {['initiated', 'pending', 'otp'].includes(wd.status) && (
                    <button
                      onClick={() => handleVerifyWithdrawal(wd.reference)}
                      className="text-[#DB2777] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" /> Check
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ==================== STAFF LEADS: CONSULTATIONS & PRIVATE ATELIER LIST ====================
export function OwnerLeadsPanel({ onNotify }) {
  const [section, setSection] = useState('consultations') // 'consultations' | 'subscribers'
  const [consultations, setConsultations] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    const [cRes, sRes] = await Promise.all([
      fetchConsultationsForStaff(),
      fetchSubscribersForStaff(),
    ])
    if (cRes.ok) setConsultations(cRes.consultations)
    else setError(cRes.error || '')
    if (sRes.ok) setSubscribers(sRes.subscribers)
    else if (!cRes.ok) setError(sRes.error || '')
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text)
      onNotify?.(`Copied ${label}`)
    } catch {
      onNotify?.(text)
    }
  }

  const handleUpdateConsultation = async (consultationId, status) => {
    const res = await updateConsultationForStaff(consultationId, { status })
    if (res.ok && res.consultation) {
      setConsultations((prev) =>
        prev.map((c) => (c.consultationId === consultationId ? res.consultation : c))
      )
      onNotify?.(`Consultation marked as ${status}.`)
    } else {
      onNotify?.(res.error || 'Could not update consultation.')
    }
  }

  const handleUpdateSubscriber = async (phoneNormalized, status) => {
    const res = await updateSubscriberForStaff(phoneNormalized, { status })
    if (res.ok && res.subscriber) {
      setSubscribers((prev) =>
        prev.map((s) => (s.phoneNormalized === phoneNormalized ? res.subscriber : s))
      )
      onNotify?.(`Subscriber marked as ${status}.`)
    } else {
      onNotify?.(res.error || 'Could not update subscriber.')
    }
  }

  if (loading) {
    return (
      <div className="glass-panel rounded-3xl py-12 text-center text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-[#EC4899]" /> Loading leads &amp; inquiries...
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSection('consultations')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition cursor-pointer ${
              section === 'consultations'
                ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold'
                : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-300'
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Consultations ({consultations.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('subscribers')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition cursor-pointer ${
              section === 'subscribers'
                ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold'
                : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-300'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Private Atelier List ({subscribers.length})
          </button>
        </div>

        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/15 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {section === 'consultations' ? (
        consultations.length === 0 ? (
          <div className="glass-panel rounded-3xl py-12 text-center">
            <MessageSquareText className="h-8 w-8 mx-auto text-[#EC4899] mb-2" />
            <p className="font-serif text-2xl text-zinc-950 dark:text-white">No consultation requests yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {consultations.map((c) => (
              <div key={c.consultationId} className="glass-panel rounded-[1.75rem] p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-2xl text-zinc-950 dark:text-white">{c.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                      <a
                        href={`tel:${String(c.phone || '').replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 text-[#DB2777] dark:text-[#F472B6] hover:underline font-medium"
                      >
                        <Phone className="h-3.5 w-3.5" /> {c.phone}
                      </a>
                      <a
                        href={`mailto:${c.email}`}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <Mail className="h-3.5 w-3.5" /> {c.email}
                      </a>
                      <span>{formatDateTime(c.createdAt)}</span>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8]">
                    {c.status || 'new'}
                  </span>
                </div>

                {Array.isArray(c.services) && c.services.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {c.services.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-zinc-900/10 dark:border-white/10 bg-zinc-900/[0.03] dark:bg-white/[0.03] px-3 py-1 text-[10px] text-zinc-700 dark:text-zinc-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Preferred: <strong>{c.preferredDate || 'Flexible'}</strong> · {c.timeSlot}
                </p>

                {c.notes && (
                  <p className="rounded-xl bg-zinc-900/[0.03] dark:bg-white/[0.03] px-3 py-2 text-xs italic text-zinc-700 dark:text-zinc-300">
                    &ldquo;{c.notes}&rdquo;
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-900/[0.07] dark:border-white/[0.07]">
                  <button
                    type="button"
                    onClick={() => copyText(c.phone, c.phone)}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-900/12 dark:border-white/12 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-zinc-700 dark:text-zinc-300 cursor-pointer"
                  >
                    <Copy className="h-3 w-3" /> Copy Number
                  </button>
                  {['contacted', 'scheduled', 'completed'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleUpdateConsultation(c.consultationId, st)}
                      className={`rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] cursor-pointer ${
                        c.status === st
                          ? 'bg-[#EC4899] text-white font-semibold'
                          : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-300 hover:border-[#EC4899]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : subscribers.length === 0 ? (
        <div className="glass-panel rounded-3xl py-12 text-center">
          <Users className="h-8 w-8 mx-auto text-[#EC4899] mb-2" />
          <p className="font-serif text-2xl text-zinc-950 dark:text-white">No Private Atelier List subscribers yet.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-[1.75rem] p-5 space-y-2.5">
          {subscribers.map((s) => (
            <div
              key={s.phoneNormalized || s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-900/[0.07] dark:border-white/[0.07] px-4 py-3"
            >
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${String(s.phone || '').replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#DB2777] dark:text-[#F472B6] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" /> {s.phone}
                </a>
                <span className="text-[11px] text-zinc-500">
                  Joined {formatDateTime(s.createdAt)}
                </span>
                <span className="rounded-full border border-zinc-900/12 dark:border-white/12 px-2.5 py-0.5 text-[10px] uppercase">
                  {s.status || (s.active === false ? 'unsubscribed' : 'active')}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(s.phone, s.phone)}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-900/12 dark:border-white/12 px-3 py-1 text-[10px] uppercase text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateSubscriber(s.phoneNormalized, 'contacted')}
                  className={`rounded-full px-3 py-1 text-[10px] uppercase cursor-pointer ${
                    s.status === 'contacted'
                      ? 'bg-[#EC4899] text-white font-semibold'
                      : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-300 hover:border-[#EC4899]'
                  }`}
                >
                  Mark Contacted
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
