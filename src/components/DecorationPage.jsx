import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Calendar,
  Check,
  ImagePlus,
  Loader2,
  MapPin,
  PartyPopper,
  Send,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest, formatGHS } from '../utils/api'
import { readAndCompressImage } from '../utils/imageUtils'
import { uploadImageToStorage } from '../utils/storage'

const DECOR_CATEGORIES = ['All', 'Weddings', 'Engagements', 'Birthdays', 'Corporate Events', 'Parties', 'Other Occasions']

export default function DecorationPage({ onNavigate, onNotify }) {
  const { user, requireAuthAction } = useAuth()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [activeService, setActiveService] = useState(null)
  const [quoteModalOpen, setQuoteModalOpen] = useState(false)

  // Quotation request form
  const [form, setForm] = useState({
    eventType: 'Weddings',
    eventDate: '',
    location: '',
    venueType: 'Indoor Hall',
    guestCount: '',
    scale: 'Medium',
    preferredStyle: '',
    colorPreferences: '',
    budgetRange: '',
    requirements: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
  })
  const [referenceImages, setReferenceImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [submittedRequest, setSubmittedRequest] = useState(null)
  const fileRef = useRef(null)

  useEffect(() => {
    setLoading(true)
    apiRequest('/api/decoration/services').then((res) => {
      if (res.ok && Array.isArray(res.data?.services)) {
        setServices(res.data.services)
      }
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        contactName: prev.contactName || user.fullName || '',
        contactPhone: prev.contactPhone || user.phone || '',
        contactEmail: prev.contactEmail || user.email || '',
      }))
    }
  }, [user])

  const openQuoteModal = (service = null) => {
    requireAuthAction('Sign in to request a custom event decoration quotation', () => {
      setActiveService(service)
      setSubmittedRequest(null)
      setFormError('')
      setForm((prev) => ({
        ...prev,
        eventType: service?.category || prev.eventType || 'Weddings',
        preferredStyle: service?.styles?.[0] || prev.preferredStyle,
      }))
      setQuoteModalOpen(true)
    })
  }

  const handleUploadRef = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    setUploading(true)
    setFormError('')
    try {
      const dataUrl = await readAndCompressImage(file, { maxWidth: 1000, quality: 0.8 })
      const url = await uploadImageToStorage(dataUrl, 'references')
      setReferenceImages((prev) => [...prev, url].slice(0, 6))
    } catch (err) {
      setFormError(err?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmitQuote = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.eventType || !form.eventDate || !form.location.trim()) {
      setFormError('Enter event type, date, and location.')
      return
    }
    setSubmitting(true)
    const res = await apiRequest('/api/decoration/quotation-requests', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        serviceId: activeService?.serviceId || null,
        serviceTitle: activeService?.title || form.eventType,
        referenceImages,
      }),
    })
    setSubmitting(false)
    if (!res.ok) {
      setFormError(res.error || 'Could not submit quotation request.')
      return
    }
    setSubmittedRequest(res.data.request)
    setReferenceImages([])
    onNotify?.('Decoration quotation request submitted!')
  }

  const filtered = services.filter(
    (s) => category === 'All' || String(s.category || '').toLowerCase() === category.toLowerCase()
  )

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-7xl">
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition cursor-pointer mb-3 py-2 -mt-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </button>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#DB2777] dark:text-[#F472B6]">
              <PartyPopper className="h-3.5 w-3.5" /> Event Decoration Department
            </span>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.04]">
              Bespoke Event{' '}
              <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Decoration</span>
            </h1>
            <p className="mt-2.5 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl">
              Every event is custom-priced around your venue, guest count, and vision. Explore our
              estimated ranges below and request a tailored quotation.
            </p>
          </div>
          <button
            onClick={() => openQuoteModal(null)}
            className="self-start md:self-auto shrink-0 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_10px_28px_-8px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" /> Request Custom Quote
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="mb-8 flex flex-wrap gap-2">
          {DECOR_CATEGORIES.map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.14em] transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold shadow'
                    : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/50'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Services List */}
        {loading ? (
          <div className="glass-panel rounded-3xl py-16 text-center text-zinc-500">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-[#EC4899]" />
            Loading decoration packages...
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 text-center">
            <p className="font-serif text-2xl text-zinc-950 dark:text-white">No services in this category yet.</p>
            <button
              onClick={() => openQuoteModal(null)}
              className="mt-5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-white font-semibold cursor-pointer"
            >
              Request Custom Decoration
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((svc, idx) => (
              <motion.article
                key={svc.serviceId}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-panel glass-panel-hover rounded-[2rem] overflow-hidden flex flex-col"
              >
                <div className="relative h-60 sm:h-64 bg-[#141418] overflow-hidden">
                  <img
                    src={svc.gallery?.[0] || '/images/bridal-occasion.jpg'}
                    alt={svc.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/85 via-transparent to-black/20" />
                  <span className="absolute top-4 left-4 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#FBCFE8] backdrop-blur-md">
                    {svc.category}
                  </span>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 space-y-4">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                      {svc.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {svc.description}
                    </p>
                  </div>

                  {Array.isArray(svc.styles) && svc.styles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {svc.styles.map((style) => (
                        <span
                          key={style}
                          className="rounded-full border border-zinc-900/10 dark:border-white/10 bg-zinc-900/[0.03] dark:bg-white/[0.03] px-3 py-1 text-[10px] text-zinc-700 dark:text-zinc-300"
                        >
                          {style}
                        </span>
                      ))}
                    </div>
                  )}

                  {Array.isArray(svc.priceRanges) && svc.priceRanges.length > 0 && (
                    <div className="rounded-2xl border border-zinc-900/10 dark:border-white/10 overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-zinc-900/[0.04] dark:bg-white/[0.04] text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                            <th className="py-2 px-3 text-left font-medium">Event Size</th>
                            <th className="py-2 px-3 text-left font-medium hidden sm:table-cell">Scale</th>
                            <th className="py-2 px-3 text-right font-medium">Est. Range</th>
                          </tr>
                        </thead>
                        <tbody>
                          {svc.priceRanges.map((r, rIdx) => (
                            <tr
                              key={`${svc.serviceId}-r-${rIdx}`}
                              className="border-t border-zinc-900/[0.07] dark:border-white/[0.07]"
                            >
                              <td className="py-2 px-3 font-medium text-zinc-950 dark:text-white">{r.size}</td>
                              <td className="py-2 px-3 text-zinc-500 hidden sm:table-cell">{r.label}</td>
                              <td className="py-2 px-3 text-right text-[#DB2777] dark:text-[#FBCFE8] font-medium">
                                {r.isCustom || (!r.minGHS && !r.maxGHS)
                                  ? 'Custom Quote'
                                  : `${formatGHS(r.minGHS)} – ${formatGHS(r.maxGHS)}`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="mt-auto pt-2">
                    <button
                      onClick={() => openQuoteModal(svc)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:brightness-110 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" /> Request a Quotation
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Quotation Request Modal */}
      <AnimatePresence>
        {quoteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuoteModalOpen(false)}
            className="fixed inset-0 z-[105] flex items-center justify-center bg-black/80 backdrop-blur-xl p-3 sm:p-5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-[2rem] border border-zinc-900/15 dark:border-white/15 bg-[#FCF7F9] dark:bg-[#121216] p-6 sm:p-7 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setQuoteModalOpen(false)}
                className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {submittedRequest ? (
                <div className="py-10 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white">
                    <Check className="h-8 w-8" />
                  </div>
                  <h2 className="font-serif text-3xl text-zinc-950 dark:text-white">Quotation Requested</h2>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                    Reference <strong>{submittedRequest.requestId}</strong> has been sent to our
                    Decoration team. You&apos;ll receive your custom quote in your account and via SMS.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        setQuoteModalOpen(false)
                        onNavigate('/account?tab=quotations')
                      }}
                      className="rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white cursor-pointer"
                    >
                      View My Quotations
                    </button>
                    <button
                      onClick={() => setQuoteModalOpen(false)}
                      className="rounded-full border border-zinc-900/15 dark:border-white/15 px-6 py-2.5 text-xs uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitQuote} className="space-y-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.22em] text-[#DB2777] dark:text-[#F472B6]">
                      Custom Quotation Request
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                      {activeService ? activeService.title : 'Tell Us About Your Event'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">Event Type *</label>
                      <select
                        value={form.eventType}
                        onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      >
                        {DECOR_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">
                        <Calendar className="h-3 w-3 text-[#EC4899]" /> Event Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={form.eventDate}
                        onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] dark:[color-scheme:dark]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">
                        <MapPin className="h-3 w-3 text-[#EC4899]" /> Event Location / Venue *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        placeholder="e.g. Kempinski Hotel, Accra"
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">Venue Type</label>
                      <input
                        type="text"
                        value={form.venueType}
                        onChange={(e) => setForm({ ...form, venueType: e.target.value })}
                        placeholder="Indoor Hall / Garden / Home"
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">
                        <Users className="h-3 w-3 text-[#EC4899]" /> Estimated Guests
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={form.guestCount}
                        onChange={(e) => setForm({ ...form, guestCount: e.target.value })}
                        placeholder="150"
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">Scale / Size</label>
                      <select
                        value={form.scale}
                        onChange={(e) => setForm({ ...form, scale: e.target.value })}
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      >
                        <option value="Small">Small</option>
                        <option value="Medium">Medium</option>
                        <option value="Large">Large</option>
                        <option value="Premium">Premium / Custom</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">Budget Range (GHS)</label>
                      <input
                        type="text"
                        value={form.budgetRange}
                        onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                        placeholder="e.g. GHS 5,000 – 10,000"
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">Preferred Style</label>
                      <input
                        type="text"
                        value={form.preferredStyle}
                        onChange={(e) => setForm({ ...form, preferredStyle: e.target.value })}
                        placeholder="Romantic, Minimal, Royal..."
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">Color Palette</label>
                      <input
                        type="text"
                        value={form.colorPreferences}
                        onChange={(e) => setForm({ ...form, colorPreferences: e.target.value })}
                        placeholder="Blush, Ivory & Gold"
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500 mb-1">Additional Requirements</label>
                    <textarea
                      rows={3}
                      value={form.requirements}
                      onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                      placeholder="Backdrop details, stage setup, floral preferences, lighting..."
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] resize-none"
                    />
                  </div>

                  <div>
                    <input ref={fileRef} type="file" accept="image/*" onChange={handleUploadRef} className="hidden" />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-4 py-2 text-[11px] font-medium text-[#BE185D] dark:text-[#FBCFE8] cursor-pointer"
                      >
                        {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                        Upload Inspiration ({referenceImages.length}/6)
                      </button>
                      {referenceImages.map((url, i) => (
                        <img key={url} src={url} alt={`Ref ${i + 1}`} className="h-10 w-10 rounded-lg object-cover border border-white/20" />
                      ))}
                    </div>
                  </div>

                  {formError && (
                    <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {submitting ? 'Submitting...' : 'Submit Quotation Request'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
