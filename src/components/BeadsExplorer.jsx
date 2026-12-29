import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Sparkles, Layers, Check } from 'lucide-react'
import { BEAD_SHAPES } from '../data/catalog'

function BeadVector({ shapeId, color, isLight }) {
  const holeFill = isLight ? '#F8EDF2' : '#0A0A0C'
  const glow = `${color}88`

  if (shapeId === 'seed') {
    return (
      <svg viewBox="0 0 180 180" className="h-32 w-32 sm:h-44 sm:w-44 md:h-52 md:w-52 drop-shadow-2xl">
        <defs>
          <radialGradient id="seedGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="35%" stopColor={color} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#27272A" stopOpacity="0.95" />
          </radialGradient>
        </defs>
        <circle cx="90" cy="90" r="62" fill="url(#seedGrad)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
        <ellipse cx="90" cy="90" rx="22" ry="20" fill={holeFill} stroke="rgba(24,24,27,0.18)" strokeWidth="2" />
        <ellipse cx="66" cy="58" rx="18" ry="8" fill="#ffffff" opacity="0.58" transform="rotate(-32 66 58)" />
        {[0, 60, 120, 180, 240, 300].map((deg) => {
          const rad = (deg * Math.PI) / 180
          const cx = 90 + Math.cos(rad) * 78
          const cy = 90 + Math.sin(rad) * 78
          return <circle key={deg} cx={cx} cy={cy} r="5.5" fill={color} opacity="0.72" />
        })}
      </svg>
    )
  }

  if (shapeId === 'teardrop') {
    return (
      <svg viewBox="0 0 180 180" className="h-32 w-32 sm:h-44 sm:w-44 md:h-52 md:w-52">
        <defs>
          <linearGradient id="dropGrad" x1="20%" y1="10%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="35%" stopColor={color} stopOpacity="0.95" />
            <stop offset="78%" stopColor="#831843" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#121216" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M90 16 C90 16 142 82 142 114 C142 144 119 164 90 164 C61 164 38 144 38 114 C38 82 90 16 90 16 Z"
          fill="url(#dropGrad)"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.5"
        />
        <path d="M90 18 L90 162" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.2" />
        <path d="M90 22 L62 118 L90 162 L118 118 Z" fill="#ffffff" opacity="0.14" stroke="#ffffff" strokeOpacity="0.3" />
        <path d="M40 112 L90 96 L140 112" stroke="#ffffff" strokeOpacity="0.25" fill="none" />
        <circle cx="90" cy="36" r="3.5" fill={holeFill} stroke="rgba(255,255,255,0.55)" />
        <ellipse cx="70" cy="90" rx="6" ry="18" fill="#ffffff" opacity="0.52" transform="rotate(16 70 90)" />
      </svg>
    )
  }

  if (shapeId === 'pearl') {
    return (
      <svg viewBox="0 0 180 180" className="h-32 w-32 sm:h-44 sm:w-44 md:h-52 md:w-52">
        <defs>
          <radialGradient id="pearlGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="45%" stopColor={color} stopOpacity="0.92" />
            <stop offset="80%" stopColor="#71717A" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#18181B" stopOpacity="0.88" />
          </radialGradient>
        </defs>
        <path
          d="M92 26 C128 24 152 54 148 92 C145 128 124 154 88 156 C52 158 28 134 32 94 C36 58 56 28 92 26 Z"
          fill="url(#pearlGrad)"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="1.5"
        />
        <ellipse cx="68" cy="60" rx="22" ry="12" fill="#ffffff" opacity="0.7" transform="rotate(-24 68 60)" />
        <ellipse cx="118" cy="118" rx="14" ry="8" fill={glow} opacity="0.45" transform="rotate(-20 118 118)" />
      </svg>
    )
  }

  if (shapeId === 'bugle') {
    return (
      <svg viewBox="0 0 180 180" className="h-32 w-32 sm:h-44 sm:w-44 md:h-52 md:w-52">
        <defs>
          <linearGradient id="bugleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#27272A" />
            <stop offset="28%" stopColor={color} />
            <stop offset="48%" stopColor="#ffffff" />
            <stop offset="72%" stopColor={color} />
            <stop offset="100%" stopColor="#27272A" />
          </linearGradient>
        </defs>
        <g transform="rotate(28 90 90)">
          <rect x="66" y="18" width="48" height="144" rx="8" fill="url(#bugleGrad)" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
          <line x1="78" y1="22" x2="78" y2="158" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1="102" y1="22" x2="102" y2="158" stroke="#000000" strokeOpacity="0.3" strokeWidth="1.2" />
          <ellipse cx="90" cy="22" rx="14" ry="5" fill={holeFill} stroke="rgba(255,255,255,0.4)" />
        </g>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 180 180" className="h-32 w-32 sm:h-44 sm:w-44 md:h-52 md:w-52">
      <defs>
        <linearGradient id="hexGrad" x1="15%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="40%" stopColor={color} stopOpacity="0.95" />
          <stop offset="100%" stopColor="#18181B" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <polygon
        points="90,18 152,54 152,126 90,162 28,126 28,54"
        fill="url(#hexGrad)"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.5"
      />
      <polygon
        points="90,44 128,66 128,114 90,136 52,114 52,66"
        fill="#ffffff"
        opacity="0.16"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.2"
      />
      <line x1="90" y1="18" x2="90" y2="44" stroke="#fff" strokeOpacity="0.55" />
      <line x1="152" y1="54" x2="128" y2="66" stroke="#fff" strokeOpacity="0.45" />
      <line x1="152" y1="126" x2="128" y2="114" stroke="#fff" strokeOpacity="0.35" />
      <line x1="90" y1="162" x2="90" y2="136" stroke="#fff" strokeOpacity="0.35" />
      <line x1="28" y1="126" x2="52" y2="114" stroke="#fff" strokeOpacity="0.4" />
      <line x1="28" y1="54" x2="52" y2="66" stroke="#fff" strokeOpacity="0.55" />
      <circle cx="90" cy="90" r="10" fill={holeFill} opacity="0.72" />
    </svg>
  )
}

export default function BeadsExplorer({ onAddToCart, isLight = false }) {
  const [selectedShapeId, setSelectedShapeId] = useState(BEAD_SHAPES[1].id)
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(1)
  const [selectedColorIdx, setSelectedColorIdx] = useState(0)
  const [justAdded, setJustAdded] = useState(false)

  const shape = BEAD_SHAPES.find((s) => s.id === selectedShapeId) || BEAD_SHAPES[0]
  const size = shape.sizes[selectedSizeIdx] || shape.sizes[0]
  const color = shape.colorOptions[selectedColorIdx] || shape.colorOptions[0]

  const handleSelectShape = (id) => {
    setSelectedShapeId(id)
    setSelectedSizeIdx(0)
    setSelectedColorIdx(0)
  }

  const handleAddPack = () => {
    onAddToCart({
      id: `bead-${shape.id}-${size.label}-${color.name}`,
      name: `${shape.name} (${size.label})`,
      subtitle: `${color.name} · ${size.code}`,
      category: 'Loose Beads',
      price: size.price,
      unit: size.weight,
      selectedSize: `${size.label} · ${size.weight}`,
      selectedColor: color.name,
      image: '/images/sewing-atelier.jpg',
    })
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1600)
  }

  return (
    <section id="beads-lab" className="relative z-10 py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-14"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#DB2777] dark:text-[#F472B6]">
              <Layers className="h-3.5 w-3.5" />
              Interactive Beads Vault
            </span>
            <h2 className="mt-2 sm:mt-3 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
              Every <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Shape</span>, Cut &{' '}
              <span className="italic text-[#DB2777] dark:text-[#F472B6]">Size</span>
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Inspect our precision bead silhouettes below. Pick a shape, choose
            millimeter sizing, preview color reflections, and add atelier packs
            directly to your bag.
          </p>
        </motion.div>

        {/* Shape Selector Rail */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-6 sm:mb-8">
          {BEAD_SHAPES.map((item) => {
            const active = item.id === selectedShapeId
            return (
              <button
                key={item.id}
                onClick={() => handleSelectShape(item.id)}
                className={`relative shrink-0 rounded-full px-4 sm:px-6 py-2 sm:py-3 text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.2em] transition cursor-pointer ${
                  active
                    ? 'text-[#BE185D] dark:text-white font-medium'
                    : 'text-zinc-600 dark:text-zinc-400 border border-zinc-900/12 dark:border-white/10 hover:border-[#EC4899]/40 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="beadShapePill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#EC4899]/18 to-[#F472B6]/12 dark:from-[#EC4899]/30 dark:to-[#F472B6]/15 border border-[#EC4899]/60 shadow-[0_0_20px_rgba(236,72,153,0.22)]"
                  />
                )}
                <span className="relative z-10">{item.name}</span>
              </button>
            )
          })}
        </div>

        {/* Interactive Stage Card */}
        <div className="glass-panel rounded-[1.75rem] sm:rounded-[2.5rem] overflow-hidden p-4 sm:p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
            {/* Left Animated Bead Preview */}
            <div className="lg:col-span-5 relative flex flex-col items-center justify-center min-h-[250px] sm:min-h-[340px] md:min-h-[420px] rounded-[1.4rem] sm:rounded-[2rem] border border-zinc-900/[0.08] dark:border-white/[0.08] bg-gradient-to-b from-[#FDF2F8] via-[#FAF2F5] to-[#F3E5EC] dark:from-[#17171D] dark:via-[#0E0E12] dark:to-[#0A0A0C] overflow-hidden p-5 sm:p-8">
              <motion.div
                animate={{
                  backgroundColor: color.hex,
                  scale: [1, 1.12, 1],
                  opacity: isLight ? [0.22, 0.36, 0.22] : [0.16, 0.28, 0.16],
                }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute h-44 w-44 sm:h-56 sm:w-56 rounded-full blur-[70px] sm:blur-[90px] pointer-events-none"
              />

              <div className="absolute h-56 w-56 sm:h-72 sm:w-72 rounded-full border border-zinc-900/[0.07] dark:border-white/[0.05] pointer-events-none" />
              <div className="absolute h-40 w-40 sm:h-52 sm:w-52 rounded-full border border-dashed border-[#EC4899]/25 dark:border-[#F472B6]/20 pointer-events-none" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${shape.id}-${color.hex}-${size.label}`}
                  initial={{ opacity: 0, scale: 0.72, rotate: -18 }}
                  animate={{
                    opacity: 1,
                    scale: 0.88 + selectedSizeIdx * 0.11,
                    rotate: 0,
                  }}
                  exit={{ opacity: 0, scale: 0.8, rotate: 14 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  className="relative z-10"
                >
                  <motion.div
                    animate={{ y: [-6, 6, -6], rotate: [-2, 2, -2] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <BeadVector shapeId={shape.id} color={color.hex} isLight={isLight} />
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              <div className="relative z-10 mt-5 flex flex-wrap justify-center gap-1.5 sm:gap-2">
                <span className="rounded-full border border-zinc-900/10 dark:border-white/12 bg-white/80 dark:bg-black/50 px-3 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#BE185D] dark:text-[#FBCFE8]">
                  {size.label} · {size.code}
                </span>
                <span className="rounded-full border border-zinc-900/10 dark:border-white/12 bg-white/80 dark:bg-black/50 px-3 py-1 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-zinc-700 dark:text-zinc-300">
                  {color.name}
                </span>
              </div>
            </div>

            {/* Right Controls & Specs */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
                <span>{shape.origin}</span>
                <span className="h-1 w-1 rounded-full bg-[#EC4899]" />
                <span className="text-[#DB2777] dark:text-[#FBCFE8]">{shape.finish}</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={shape.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="mt-2 sm:mt-3 font-serif text-3xl sm:text-4xl md:text-5xl font-light text-zinc-950 dark:text-white">
                    {shape.name}
                  </h3>
                  <p className="mt-3 text-xs sm:text-sm md:text-base leading-relaxed text-zinc-600 dark:text-zinc-300/90 max-w-xl">
                    {shape.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-zinc-500 mr-1">
                  Ideal for:
                </span>
                {shape.bestFor.map((use) => (
                  <span
                    key={use}
                    className="inline-flex items-center gap-1 rounded-full border border-[#EC4899]/25 bg-[#EC4899]/[0.08] px-3 py-1 text-[11px] sm:text-xs text-[#BE185D] dark:text-[#FBCFE8]"
                  >
                    <Sparkles className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                    {use}
                  </span>
                ))}
              </div>

              {/* Size Selector */}
              <div className="mt-6 sm:mt-8">
                <label className="block text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 mb-2.5 sm:mb-3">
                  Select Size & Pack
                </label>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {shape.sizes.map((s, idx) => {
                    const active = idx === selectedSizeIdx
                    return (
                      <button
                        key={s.label}
                        onClick={() => setSelectedSizeIdx(idx)}
                        className={`rounded-xl sm:rounded-2xl border p-2.5 sm:p-3.5 text-left transition cursor-pointer ${
                          active
                            ? 'border-[#EC4899] bg-[#EC4899]/12 dark:bg-[#EC4899]/15 shadow-[0_0_20px_rgba(236,72,153,0.16)]'
                            : 'border-zinc-900/10 dark:border-white/10 bg-zinc-900/[0.02] dark:bg-white/[0.02] hover:border-zinc-900/25 dark:hover:border-white/25'
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-1">
                          <span className="font-serif text-lg sm:text-xl text-zinc-950 dark:text-white">
                            {s.label}
                          </span>
                          <span className="text-[11px] sm:text-xs font-medium text-[#DB2777] dark:text-[#FBCFE8]">
                            ${s.price}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[10px] sm:text-[11px] text-zinc-600 dark:text-zinc-400 truncate">
                          {s.code}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-zinc-500 truncate">
                          {s.weight}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Color Swatches */}
              <div className="mt-6 sm:mt-7">
                <label className="block text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 mb-2.5 sm:mb-3">
                  Finish Palette —{' '}
                  <span className="text-zinc-900 dark:text-white font-medium">
                    {color.name}
                  </span>
                </label>
                <div className="flex items-center gap-3">
                  {shape.colorOptions.map((c, idx) => {
                    const active = idx === selectedColorIdx
                    return (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColorIdx(idx)}
                        title={c.name}
                        className={`relative h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-zinc-900/15 dark:border-white/20 transition cursor-pointer ${
                          active
                            ? 'ring-2 ring-[#EC4899] ring-offset-2 ring-offset-[#FCF7F9] dark:ring-offset-[#121216] scale-110'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      >
                        <span className="sr-only">Select {c.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Price & Add CTA */}
              <div className="mt-7 sm:mt-9 pt-5 sm:pt-6 border-t border-zinc-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-zinc-500 block">
                    Atelier Price
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-3xl sm:text-4xl text-zinc-950 dark:text-white">
                      ${size.price}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      / {size.weight}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleAddPack}
                  className={`inline-flex items-center justify-center gap-2 rounded-full px-6 sm:px-8 py-3.5 sm:py-4 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] transition cursor-pointer ${
                    justAdded
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-[#0A0A0C]'
                      : 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white shadow-[0_12px_36px_-10px_rgba(236,72,153,0.6)] hover:brightness-110'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Bag
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Add Custom Bead Pack
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
