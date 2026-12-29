import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Loader2,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react'
import { normalizeGhanaPhoneClient } from '../utils/workerAuth'
import { submitConsultationRequest } from '../utils/leadApi'

const SERVICES = [
  'Bespoke Gown Sewing',
  'Hand Embroidery',
  'Custom Beaded Slippers',
  'Woven Beaded Bag',
  'Wearable Jewelry Set',
  'Bulk / Wholesale Beads',
  'Event Decoration',
]

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  date: '',
  timeSlot: 'Afternoon (12pm – 4pm)',
  notes: '',
}

export default function ConsultationPage({ onNavigate, onNotify }) {
  const [selectedServices, setSelectedServices] = useState(['Bespoke Gown Sewing'])
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const toggleService = (service) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.length > 1
          ? prev.filter((s) => s !== service)
          : prev
        : [...prev, service]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitError('')

    if (!form.name.trim()) {
      setSubmitError('Enter your name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setSubmitError('Enter a valid email address.')
      return
    }
    if (!normalizeGhanaPhoneClient(form.phone)) {
      setSubmitError('Enter a valid Ghana phone number.')
      return
    }

    setSubmitting(true)
    const result = await submitConsultationRequest({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      services: selectedServices,
      preferredDate: form.date || '',
      timeSlot: form.timeSlot,
      notes: form.notes.trim(),
    })
    setSubmitting(false)

    if (!result.ok) {
      setSubmitError(
        result.error || 'Could not send request. Try again.'
      )
      return
    }

    setConfirmed(result.consultation)
    onNotify?.('Request sent.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setConfirmed(null)
    setForm(EMPTY_FORM)
    setSelectedServices(['Bespoke Gown Sewing'])
    setSubmitError('')
  }

  const submittedServices = confirmed?.services?.length
    ? confirmed.services
    : selectedServices
  const submittedDate = confirmed?.preferredDate || form.date
  const submittedTimeSlot = confirmed?.timeSlot || form.timeSlot
  const submittedName = confirmed?.name || form.name
  const submittedPhone = confirmed?.phone || form.phone

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 sm:pb-28 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-5xl">
        {/* Back link & Heading */}
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition cursor-pointer mb-3 py-2 -mt-2"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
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
                Consultation
              </span>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.04]">
                Book a{' '}
                <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">
                  Session
                </span>
              </h1>
              <p className="mt-3 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                Tell us what you need and when to talk.
              </p>
            </div>
            <span className="self-start md:self-auto md:mb-1 shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/35 bg-[#EC4899]/10 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8]">
              <Clock className="h-3.5 w-3.5" />
              Replies in 24h
            </span>
          </div>
        </motion.div>

        {confirmed ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel rounded-[2rem] p-8 sm:p-12 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white shadow-[0_0_40px_rgba(236,72,153,0.55)]"
            >
              <Check className="h-8 w-8" />
            </motion.div>

            <h2 className="mt-6 font-serif text-3xl sm:text-5xl font-light text-zinc-950 dark:text-white">
              Request Sent
            </h2>
            <p className="mt-3 max-w-lg mx-auto text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Thanks,{' '}
              <span className="font-semibold text-zinc-950 dark:text-white">
                {submittedName}
              </span>
              . We&apos;ll contact you on{' '}
              <span className="font-medium text-[#DB2777] dark:text-[#FBCFE8]">
                {submittedPhone}
              </span>{' '}
              within 24 hours.
            </p>

            {/* Summary Pills */}
            <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
              {submittedServices.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-[#EC4899]/35 bg-[#EC4899]/10 px-3.5 py-1 text-xs text-[#BE185D] dark:text-[#FBCFE8]"
                >
                  {s}
                </span>
              ))}
              {submittedDate && (
                <span className="rounded-full border border-zinc-900/12 dark:border-white/15 px-3.5 py-1 text-xs text-zinc-700 dark:text-zinc-300">
                  {submittedDate} · {submittedTimeSlot}
                </span>
              )}
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => onNavigate('/store')}
                className="rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_10px_28px_-8px_rgba(236,72,153,0.6)] cursor-pointer"
              >
                Go to Store
              </button>
              <button
                onClick={resetForm}
                className="rounded-full border border-zinc-900/18 dark:border-white/20 px-7 py-3 text-xs uppercase tracking-[0.18em] text-zinc-900 dark:text-white hover:border-[#EC4899] cursor-pointer"
              >
                New Request
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Main Consultation Form */}
            <motion.form
              onSubmit={handleSubmit}
              noValidate
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06 }}
              className="lg:col-span-8 glass-panel rounded-[1.75rem] sm:rounded-[2.25rem] p-5 sm:p-8 space-y-6"
            >
              {/* Services Multi-Select */}
              <div>
                <label className="block text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400 mb-3">
                  Services
                </label>
                <div className="flex flex-wrap gap-2">
                  {SERVICES.map((service) => {
                    const active = selectedServices.includes(service)
                    return (
                      <button
                        type="button"
                        key={service}
                        onClick={() => toggleService(service)}
                        className={`rounded-full border px-3.5 py-2 text-xs transition cursor-pointer ${
                          active
                            ? 'border-[#EC4899] bg-[#EC4899] text-white font-medium shadow-[0_6px_18px_-6px_rgba(236,72,153,0.55)]'
                            : 'border-zinc-900/12 dark:border-white/12 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]/50'
                        }`}
                      >
                        {service}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Personal Details */}
              <div>
                <label className="block text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400 mb-3">
                  Your Details
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full Name *"
                    aria-label="Full Name"
                    className="rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899]"
                  />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email Address *"
                    aria-label="Email Address"
                    className="rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899]"
                  />
                  <div className="relative sm:col-span-2">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DB2777] dark:text-[#F472B6]" />
                    <input
                      type="tel"
                      required
                      inputMode="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="Phone / WhatsApp *"
                      aria-label="Phone or WhatsApp Number"
                      className="w-full rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/45 py-3 pl-11 pr-4 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>
              </div>

              {/* Preferred Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="consult-date"
                    className="flex items-center gap-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-2"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
                    Date
                  </label>
                  <input
                    id="consult-date"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] dark:[color-scheme:dark]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="consult-time"
                    className="flex items-center gap-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-2"
                  >
                    <Clock className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
                    Time
                  </label>
                  <select
                    id="consult-time"
                    value={form.timeSlot}
                    onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                    className="w-full rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-[#141418] px-4 py-3 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                  >
                    <option>Morning (9am – 12pm)</option>
                    <option>Afternoon (12pm – 4pm)</option>
                    <option>Evening (4pm – 7pm)</option>
                  </select>
                </div>
              </div>

              {/* Project Notes */}
              <div>
                <label
                  htmlFor="consult-notes"
                  className="block text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-2"
                >
                  Notes
                </label>
                <textarea
                  id="consult-notes"
                  rows={4}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Colors, sizes, event date, inspiration..."
                  className="w-full rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899] resize-none"
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <motion.button
                whileHover={{ scale: submitting ? 1 : 1.01 }}
                whileTap={{ scale: submitting ? 1 : 0.97 }}
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#EC4899] py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_12px_34px_-10px_rgba(236,72,153,0.65)] hover:brightness-110 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Request
                  </>
                )}
              </motion.button>
            </motion.form>

            {/* Right Info Panel */}
            <motion.aside
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="lg:col-span-4 flex flex-col gap-4"
            >
              <div className="relative h-52 sm:h-60 rounded-[1.75rem] overflow-hidden border border-zinc-900/10 dark:border-white/12 bg-[#121216]">
                <img
                  src="/images/sewing-atelier.jpg"
                  alt="Porsils Studio consultation table"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/90 via-[#0A0A0C]/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#F472B6]">
                    What Happens Next
                  </span>
                  <div className="font-serif text-2xl text-white mt-0.5">
                    How It Works
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-[1.75rem] p-5 sm:p-6 space-y-4">
                {[
                  {
                    step: '01',
                    title: 'We Review Your Request',
                    desc: 'We review your style, colors and timeline.',
                  },
                  {
                    step: '02',
                    title: 'Ideas & Quote',
                    desc: 'You get suggestions and a quote within 24 hours.',
                  },
                  {
                    step: '03',
                    title: 'We Make & Deliver',
                    desc: 'We sew, bead and ship your piece.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-3.5">
                    <span className="font-serif text-xl text-[#DB2777] dark:text-[#F472B6] shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.aside>
          </div>
        )}
      </div>
    </div>
  )
}
