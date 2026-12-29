import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Scissors,
  Sparkles,
  Check,
  Calendar,
  ArrowRight,
  ArrowLeft,
  Gem,
} from 'lucide-react'
import AutoHorizontalRail from './AutoHorizontalRail'

const SERVICE_TYPES = [
  {
    id: 'gown',
    label: 'Embroidered Gown',
    basePrice: 680,
    timeline: '4–6 weeks',
    desc: 'Bespoke sewing, draping & hand-sewn beadwork',
    image: '/images/embroidered-gown.jpg',
  },
  {
    id: 'slippers',
    label: 'Custom Slippers',
    basePrice: 195,
    timeline: '10–14 days',
    desc: 'Cushioned velvet mules with beaded motifs',
    image: '/images/beaded-slippers.jpg',
  },
  {
    id: 'bag',
    label: 'Woven Beaded Bag',
    basePrice: 260,
    timeline: '2–3 weeks',
    desc: 'Architectural crystal & pearl clutch',
    image: '/images/beaded-bag.jpg',
  },
  {
    id: 'jewelry',
    label: 'Statement Jewelry',
    basePrice: 175,
    timeline: '7–10 days',
    desc: 'Chokers, layered strands & drop earrings',
    image: '/images/wearable-jewelry.jpg',
  },
  {
    id: 'cape',
    label: 'Bridal Tulle Cape',
    basePrice: 410,
    timeline: '3–4 weeks',
    desc: 'Sheer smoky tulle with cascading bead rain',
    image: '/images/bridal-occasion.jpg',
  },
  {
    id: 'sleeve',
    label: 'Couture Sleeve Art',
    basePrice: 320,
    timeline: '2–3 weeks',
    desc: 'Teardrop crystal & pearl shoulder appliqué',
    image: '/images/hero-couture.jpg',
  },
]

const PALETTES = [
  {
    id: 'rose-obsidian',
    name: 'Rose & Obsidian',
    swatches: ['#0A0A0C', '#EC4899', '#FBCFE8', '#FAFAFA'],
    surcharge: 0,
  },
  {
    id: 'pearl-blush',
    name: 'Bridal Pearl Blush',
    swatches: ['#FAFAFA', '#FBCFE8', '#F472B6', '#D4D4D8'],
    surcharge: 40,
  },
  {
    id: 'smoky-pink',
    name: 'Smoky Quartz & Pink',
    swatches: ['#27272A', '#52525B', '#F472B6', '#E4E4E7'],
    surcharge: 25,
  },
  {
    id: 'magenta-noir',
    name: 'Noir Velvet Magenta',
    swatches: ['#0A0A0C', '#BE185D', '#EC4899', '#F472B6'],
    surcharge: 35,
  },
]

const OCCASION_OPTIONS = [
  'Bridal & Wedding',
  'Gala / Red Carpet',
  'Traditional Celebration',
  'Birthday / Dinner',
  'Editorial / Shoot',
]

export default function BespokeBuilder({ onNotify }) {
  const [step, setStep] = useState(1)
  const [serviceId, setServiceId] = useState(SERVICE_TYPES[0].id)
  const [paletteId, setPaletteId] = useState(PALETTES[0].id)
  const [density, setDensity] = useState('rich')
  const [occasion, setOccasion] = useState(OCCASION_OPTIONS[0])
  const [form, setForm] = useState({ name: '', email: '', date: '', notes: '' })
  const [submitted, setSubmitted] = useState(false)

  const service = SERVICE_TYPES.find((s) => s.id === serviceId) || SERVICE_TYPES[0]
  const palette = PALETTES.find((p) => p.id === paletteId) || PALETTES[0]
  const densityMultiplier = density === 'subtle' ? 0 : density === 'rich' ? 95 : 190
  const estimate = service.basePrice + palette.surcharge + densityMultiplier

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    setSubmitted(true)
    if (onNotify) {
      onNotify(`Bespoke request received for ${service.label}!`)
    }
  }

  const resetBuilder = () => {
    setSubmitted(false)
    setStep(1)
    setForm({ name: '', email: '', date: '', notes: '' })
  }

  return (
    <section
      id="bespoke"
      className="relative z-10 py-14 sm:py-20 md:py-24 border-t border-zinc-900/[0.08] dark:border-white/[0.06] overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-8 sm:mb-10"
        >
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#DB2777] dark:text-[#F472B6]">
            <Scissors className="h-3.5 w-3.5" />
            Private Commission Studio
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
            Design Your <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Bespoke</span> Piece
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Tap any gliding creation below to select it, then customize palette,
            beadwork density, and consultation notes for an instant estimate.
          </p>
        </motion.div>
      </div>

      {/* Horizontal Auto-Scrolling Commission Showcase (compact height, moves right -> left) */}
      <div className="mb-8 sm:mb-10">
        <AutoHorizontalRail speedSeconds={30}>
          {SERVICE_TYPES.map((item) => {
            const active = item.id === serviceId
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  setServiceId(item.id)
                  setSubmitted(false)
                }}
                className={`group relative h-[155px] sm:h-[175px] w-[240px] sm:w-[275px] shrink-0 overflow-hidden rounded-[1.35rem] sm:rounded-[1.6rem] border text-left cursor-pointer transition-all duration-300 hover:-translate-y-1 ${
                  active
                    ? 'border-[#EC4899] ring-2 ring-[#EC4899]/40 shadow-[0_14px_34px_-12px_rgba(236,72,153,0.45)]'
                    : 'border-zinc-900/12 dark:border-white/12'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.label}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/92 via-[#0A0A0C]/35 to-transparent" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[9px] uppercase tracking-[0.14em] backdrop-blur-md ${
                      active
                        ? 'bg-[#EC4899] text-white font-semibold'
                        : 'bg-black/55 text-[#FBCFE8] border border-white/15'
                    }`}
                  >
                    {active ? 'Selected' : item.timeline}
                  </span>
                  <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                    ${item.basePrice}+
                  </span>
                </div>

                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <div className="font-serif text-lg sm:text-xl text-white leading-tight truncate">
                    {item.label}
                  </div>
                  <p className="text-[10px] text-zinc-300 truncate mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </button>
            )
          })}
        </AutoHorizontalRail>
      </div>

      {/* Compact Bespoke Configurator Card */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
        <div className="glass-panel rounded-[1.75rem] sm:rounded-[2.25rem] overflow-hidden p-4 sm:p-7 md:p-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Left Live Estimate Card (reduced height) */}
            <div className="lg:col-span-4 flex flex-col">
              <div className="relative flex-1 min-h-[220px] sm:min-h-[250px] lg:min-h-[290px] rounded-[1.35rem] sm:rounded-[1.6rem] overflow-hidden border border-zinc-900/10 dark:border-white/10 bg-[#121216]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={service.id}
                    src={service.image}
                    alt={service.label}
                    initial={{ opacity: 0, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.03 }}
                    transition={{ duration: 0.45 }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/25 to-transparent" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-[#FBCFE8] backdrop-blur-md">
                    Live Estimate
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-zinc-200 backdrop-blur-md">
                    <Calendar className="h-3 w-3 text-[#F472B6]" />
                    {service.timeline}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-white/12 bg-[#111115]/84 p-3.5 backdrop-blur-xl">
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[9px] uppercase tracking-[0.18em] text-[#F472B6] truncate">
                        {occasion}
                      </div>
                      <div className="font-serif text-xl text-white leading-tight truncate">
                        {service.label}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[9px] uppercase tracking-[0.14em] text-zinc-400 block">
                        Est.
                      </span>
                      <span className="font-serif text-2xl text-[#FBCFE8]">
                        ${estimate}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-zinc-300 truncate">{palette.name}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {palette.swatches.map((hex, i) => (
                        <span
                          key={`${palette.id}-${i}`}
                          className="h-3.5 w-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Stepper */}
            <div className="lg:col-span-8 flex flex-col justify-between">
              {!submitted && (
                <div className="flex items-center gap-2 sm:gap-3 mb-5">
                  {[
                    { n: 1, title: 'Creation' },
                    { n: 2, title: 'Palette' },
                    { n: 3, title: 'Details' },
                  ].map((s, idx) => (
                    <div key={s.n} className="flex items-center gap-2 sm:gap-3 flex-1 last:flex-none">
                      <button
                        type="button"
                        onClick={() => setStep(s.n)}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition ${
                            step === s.n
                              ? 'bg-[#EC4899] text-white shadow-[0_0_16px_rgba(236,72,153,0.55)]'
                              : step > s.n
                                ? 'bg-[#EC4899]/18 text-[#BE185D] dark:text-[#FBCFE8] border border-[#EC4899]/50'
                                : 'bg-zinc-900/[0.04] dark:bg-white/[0.04] text-zinc-500 border border-zinc-900/12 dark:border-white/10'
                          }`}
                        >
                          {step > s.n ? <Check className="h-3.5 w-3.5" /> : s.n}
                        </span>
                        <span
                          className={`hidden sm:inline text-[11px] uppercase tracking-[0.16em] ${
                            step === s.n
                              ? 'text-zinc-950 dark:text-white font-medium'
                              : 'text-zinc-500'
                          }`}
                        >
                          {s.title}
                        </span>
                      </button>
                      {idx < 2 && (
                        <div className="h-[1px] flex-1 bg-zinc-900/12 dark:bg-white/10" />
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex-1">
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div
                      key="submitted"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-center py-8 px-4 rounded-2xl border border-[#EC4899]/30 bg-gradient-to-b from-[#EC4899]/10 to-transparent"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white shadow-[0_0_30px_rgba(236,72,153,0.55)]">
                        <Check className="h-6 w-6" />
                      </div>
                      <h3 className="mt-4 font-serif text-3xl text-zinc-950 dark:text-white">
                        Commission Requested
                      </h3>
                      <p className="mt-2 max-w-md text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                        Thank you, <span className="font-medium text-zinc-950 dark:text-white">{form.name}</span>.
                        Our designer will email <span className="text-[#DB2777] dark:text-[#FBCFE8]">{form.email}</span>{' '}
                        within 24 hours with sketches and bead swatches for your{' '}
                        <span className="font-medium text-zinc-950 dark:text-white">{service.label}</span>.
                      </p>
                      <button
                        type="button"
                        onClick={resetBuilder}
                        className="mt-5 rounded-full border border-zinc-900/20 dark:border-white/20 px-6 py-2.5 text-xs uppercase tracking-[0.18em] text-zinc-900 dark:text-white hover:border-[#EC4899]/60 cursor-pointer"
                      >
                        Start Another Design
                      </button>
                    </motion.div>
                  ) : step === 1 ? (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.25 }}
                    >
                      <h3 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white mb-1">
                        Choose Your Occasion & Base Style
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                        Pick any creation from the sliding rail above or below.
                      </p>
                      <div className="flex flex-wrap gap-2 mb-5">
                        {SERVICE_TYPES.map((item) => {
                          const active = item.id === serviceId
                          return (
                            <button
                              type="button"
                              key={item.id}
                              onClick={() => setServiceId(item.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs transition cursor-pointer ${
                                active
                                  ? 'border-[#EC4899] bg-[#EC4899]/14 text-[#BE185D] dark:text-white font-medium'
                                  : 'border-zinc-900/12 dark:border-white/10 text-zinc-600 dark:text-zinc-300 hover:border-[#EC4899]/40'
                              }`}
                            >
                              <Gem className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                              {item.label}
                              <span className="opacity-70">${item.basePrice}</span>
                            </button>
                          )
                        })}
                      </div>

                      <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 mb-2">
                        Occasion
                      </label>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {OCCASION_OPTIONS.map((occ) => (
                          <button
                            type="button"
                            key={occ}
                            onClick={() => setOccasion(occ)}
                            className={`rounded-full border px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs transition cursor-pointer ${
                              occasion === occ
                                ? 'border-[#EC4899] bg-[#EC4899]/14 text-[#BE185D] dark:text-[#FBCFE8] font-medium'
                                : 'border-zinc-900/12 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                            }`}
                          >
                            {occ}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ) : step === 2 ? (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.25 }}
                    >
                      <h3 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white mb-1">
                        Palette & Beadwork Density
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 mb-5">
                        {PALETTES.map((p) => {
                          const active = p.id === paletteId
                          return (
                            <button
                              type="button"
                              key={p.id}
                              onClick={() => setPaletteId(p.id)}
                              className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                                active
                                  ? 'border-[#EC4899] bg-[#EC4899]/12 dark:bg-[#EC4899]/15'
                                  : 'border-zinc-900/10 dark:border-white/10 hover:border-zinc-900/25'
                              }`}
                            >
                              <div className="text-xs font-medium text-zinc-900 dark:text-white truncate">
                                {p.name}
                              </div>
                              <div className="text-[10px] text-[#DB2777] dark:text-[#FBCFE8] mt-0.5 mb-2">
                                {p.surcharge === 0 ? 'Included' : `+$${p.surcharge}`}
                              </div>
                              <div className="flex items-center gap-1">
                                {p.swatches.map((hex, i) => (
                                  <span
                                    key={`${p.id}-sw-${i}`}
                                    className="h-4 flex-1 rounded border border-zinc-900/15 dark:border-white/15"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                            </button>
                          )
                        })}
                      </div>

                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { id: 'subtle', name: 'Delicate', note: 'Trim & accents', add: 'Base' },
                          { id: 'rich', name: 'Signature', note: 'Layered floral', add: '+$95' },
                          { id: 'couture', name: 'Full Couture', note: 'Encrusted shine', add: '+$190' },
                        ].map((opt) => (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => setDensity(opt.id)}
                            className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                              density === opt.id
                                ? 'border-[#EC4899] bg-[#EC4899]/12 dark:bg-[#EC4899]/15'
                                : 'border-zinc-900/10 dark:border-white/10 hover:border-zinc-900/25'
                            }`}
                          >
                            <div className="font-serif text-lg text-zinc-950 dark:text-white">
                              {opt.name}
                            </div>
                            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                              {opt.note}
                            </div>
                            <div className="text-[11px] text-[#DB2777] dark:text-[#FBCFE8] font-medium mt-1">
                              {opt.add}
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      id="bespoke-form"
                      key="step-3"
                      onSubmit={handleSubmit}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-3"
                    >
                      <h3 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                        Consultation Details
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your Name *"
                          className="rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-[#EC4899]"
                        />
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="Email Address *"
                          className="rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-[#EC4899]"
                        />
                        <input
                          type="date"
                          value={form.date}
                          onChange={(e) => setForm({ ...form, date: e.target.value })}
                          className="rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-900 dark:text-white outline-none focus:border-[#EC4899] dark:[color-scheme:dark]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="Measurements, preferred bead shapes, shoe size, or design notes..."
                        className="w-full rounded-xl border border-zinc-900/15 dark:border-white/12 bg-white dark:bg-black/40 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none focus:border-[#EC4899] resize-none"
                      />
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>

              {/* Navigation Controls */}
              {!submitted && (
                <div className="mt-5 pt-4 border-t border-zinc-900/10 dark:border-white/10 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={step === 1}
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    className={`inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/12 px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition ${
                      step === 1
                        ? 'opacity-35 cursor-not-allowed text-zinc-400'
                        : 'text-zinc-800 dark:text-zinc-200 hover:border-zinc-900/35 cursor-pointer'
                    }`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>

                  {step < 3 ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setStep((s) => Math.min(3, s + 1))}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_10px_28px_-8px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer"
                    >
                      Continue <ArrowRight className="h-3.5 w-3.5" />
                    </motion.button>
                  ) : (
                    <motion.button
                      type="submit"
                      form="bespoke-form"
                      whileTap={{ scale: 0.96 }}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_10px_28px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Request Commission
                    </motion.button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
