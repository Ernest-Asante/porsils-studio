import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Sparkles, Play, Pause, MessageCircle } from 'lucide-react'

const REEL_SLIDE_MS = 3200 // 3.2s per shot across 10 unique frames

const HERO_SLIDES = [
  {
    id: 'shot-01',
    label: 'Gown Embroidery',
    image: '/images/hero-couture.jpg',
    tag: 'Signature Couture',
    pos: 'center center',
    from: { scale: 1.04, x: '-1.5%', y: '0%' },
    to: { scale: 1.14, x: '1.5%', y: '-1%' },
  },
  {
    id: 'shot-02',
    label: 'Velvet Crystal Mules',
    image: '/images/beaded-slippers.jpg',
    tag: 'Luxury Footwear',
    pos: 'center center',
    from: { scale: 1.12, x: '1.2%', y: '0.5%' },
    to: { scale: 1.03, x: '-1.2%', y: '-0.5%' },
  },
  {
    id: 'shot-03',
    label: 'Evening Clutch Weave',
    image: '/images/beaded-bag.jpg',
    tag: 'Beaded Bags',
    pos: 'center center',
    from: { scale: 1.04, x: '1.5%', y: '0%' },
    to: { scale: 1.15, x: '-1.5%', y: '-0.8%' },
  },
  {
    id: 'shot-04',
    label: 'Nocturne Corset',
    image: '/images/embroidered-gown.jpg',
    tag: 'Bespoke Gown',
    pos: 'center 25%',
    from: { scale: 1.05, x: '0%', y: '1.4%' },
    to: { scale: 1.14, x: '0%', y: '-1.4%' },
  },
  {
    id: 'shot-05',
    label: 'Pearl & Rose Choker',
    image: '/images/wearable-jewelry.jpg',
    tag: 'Wearable Jewelry',
    pos: 'center 35%',
    from: { scale: 1.14, x: '-1%', y: '0%' },
    to: { scale: 1.04, x: '1%', y: '0.5%' },
  },
  {
    id: 'shot-06',
    label: 'Atelier Cutting Table',
    image: '/images/sewing-atelier.jpg',
    tag: 'Bespoke Sewing',
    pos: 'center center',
    from: { scale: 1.04, x: '-1.4%', y: '0.8%' },
    to: { scale: 1.15, x: '1.4%', y: '-0.8%' },
  },
  {
    id: 'shot-07',
    label: 'Bridal Tulle Cape',
    image: '/images/bridal-occasion.jpg',
    tag: 'Bridal Couture',
    pos: 'center center',
    from: { scale: 1.13, x: '0%', y: '-1.2%' },
    to: { scale: 1.04, x: '0%', y: '1.2%' },
  },
  {
    id: 'shot-08',
    label: 'Royal Kente Corset',
    image: '/images/kente-beaded-corset-gown.jpg',
    tag: 'New Arrival',
    pos: 'center 25%',
    from: { scale: 1.04, x: '-1.4%', y: '0.6%' },
    to: { scale: 1.14, x: '1.4%', y: '-0.8%' },
  },
  {
    id: 'shot-09',
    label: 'Ankara Gold Beaded Top',
    image: '/images/ankara-gold-beaded-top.jpg',
    tag: 'New Arrival',
    pos: 'center 20%',
    from: { scale: 1.12, x: '1.2%', y: '0.5%' },
    to: { scale: 1.04, x: '-1.2%', y: '-0.6%' },
  },
  {
    id: 'shot-10',
    label: 'Burnt Orange Corset',
    image: '/images/burnt-orange-beaded-corset.jpg',
    tag: 'New Arrival',
    pos: 'center 20%',
    from: { scale: 1.05, x: '0%', y: '1.2%' },
    to: { scale: 1.14, x: '0%', y: '-1.2%' },
  },
]

export default function HeroSection({ onNavigate }) {
  const ref = useRef(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -24])
  const current = HERO_SLIDES[activeSlide]
  const displayIndex = String(activeSlide + 1).padStart(2, '0')
  const totalCount = String(HERO_SLIDES.length).padStart(2, '0')

  useEffect(() => {
    if (!isPlaying) return
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
    }, REEL_SLIDE_MS)
    return () => clearInterval(timer)
  }, [isPlaying])

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[100svh] min-h-[100svh] w-full bg-[#0A0A0C] overflow-hidden"
    >
      {/* Full 100% Viewport Background Animation Stage */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={current.id}
            src={current.image}
            alt={current.label}
            style={{ objectPosition: current.pos }}
            initial={{
              opacity: 0,
              scale: current.from.scale,
              x: current.from.x,
              y: current.from.y,
            }}
            animate={{
              opacity: 1,
              scale: isPlaying ? current.to.scale : current.from.scale + 0.03,
              x: isPlaying ? current.to.x : '0%',
              y: isPlaying ? current.to.y : '0%',
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1, ease: 'easeInOut' },
              scale: { duration: REEL_SLIDE_MS / 1000 + 1, ease: 'linear' },
              x: { duration: REEL_SLIDE_MS / 1000 + 1, ease: 'linear' },
              y: { duration: REEL_SLIDE_MS / 1000 + 1, ease: 'linear' },
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        {/* Minimal edge scrims so center photograph stays vivid & unobstructed */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0A0A0C]/62 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[50%] sm:h-[46%] bg-gradient-to-t from-[#0A0A0C]/95 via-[#0A0A0C]/48 to-transparent" />
      </motion.div>

      {/* Bottom-Anchored Minimal Content & 10-Frame Reel Timeline */}
      <div className="relative z-10 h-full flex flex-col justify-end pb-7 sm:pb-11 md:pb-14 px-4 sm:px-6 md:px-10">
        <motion.div
          style={{ y: contentY }}
          className="mx-auto max-w-7xl w-full flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6"
        >
          {/* Concise Left Content */}
          <div className="max-w-xl flex flex-col items-start">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-2 sm:mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#F472B6]/40 bg-black/40 px-3 py-1 text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-[#FBCFE8] backdrop-blur-md"
            >
              <Sparkles className="h-3 w-3 text-[#F472B6]" />
              {current.tag}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="font-serif text-[2rem] min-[390px]:text-[2.2rem] leading-[1.04] sm:text-5xl lg:text-6xl font-light text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.55)]"
            >
              Every Bead{' '}
              <span className="italic font-normal bg-gradient-to-r from-white via-[#FBCFE8] to-[#F472B6] bg-clip-text text-transparent">
                Woven Into
              </span>{' '}
              High Fashion.
            </motion.h1>

            {/* Hidden on mobile */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="hidden sm:block mt-3 max-w-md text-sm md:text-base leading-relaxed text-zinc-200/95 font-light"
            >
              Curated beads in every shape, cut, and size—embroidered on clothes,
              slippers, evening bags, and bespoke couture.
            </motion.p>

            {/* Primary CTAs in one row */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="mt-4 sm:mt-6 flex flex-row flex-nowrap items-center gap-2 sm:gap-3"
            >
              <motion.a
                href="/store"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('/store')
                  }
                }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex items-center justify-center gap-1.5 sm:gap-2.5 rounded-full bg-gradient-to-r from-[#EC4899] via-[#F472B6] to-[#EC4899] bg-[length:200%_auto] px-4 sm:px-7 py-2.5 sm:py-3.5 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.18em] text-white shadow-[0_12px_32px_-8px_rgba(236,72,153,0.75)] transition-all hover:bg-right whitespace-nowrap"
              >
                Visit Store
                <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
              </motion.a>

              <motion.a
                href="/consultation"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault()
                    onNavigate('/consultation')
                  }
                }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-white/30 bg-black/40 px-4 sm:px-6 py-2.5 sm:py-3.5 text-[10px] sm:text-xs font-medium uppercase tracking-[0.12em] sm:tracking-[0.18em] text-white backdrop-blur-md transition hover:border-[#F472B6] hover:bg-[#EC4899]/25 whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#FBCFE8] shrink-0" />
                Consult Us
              </motion.a>
            </motion.div>
          </div>

          {/* Slim 10-Shot Reel Progress Controller */}
          <div className="w-full md:w-[320px] shrink-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <AnimatePresence mode="wait">
                <motion.span
                  key={current.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="font-serif text-base sm:text-lg text-white leading-none truncate"
                >
                  {current.label}
                </motion.span>
              </AnimatePresence>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] tracking-[0.16em] text-zinc-300 tabular-nums">
                  {displayIndex} / {totalCount}
                </span>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause hero reel' : 'Play hero reel'}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md hover:border-[#F472B6] hover:bg-[#EC4899]/30 transition cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="h-3 w-3" />
                  ) : (
                    <Play className="h-3 w-3 translate-x-[0.5px]" />
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-10 gap-1">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlide
                const isPast = idx < activeSlide
                return (
                  <button
                    key={slide.id}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Show ${slide.label} (${idx + 1} of ${HERO_SLIDES.length})`}
                    className="relative py-2 cursor-pointer after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']"
                  >
                    <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                      {isActive && isPlaying ? (
                        <motion.div
                          key={`${slide.id}-playing`}
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{
                            duration: REEL_SLIDE_MS / 1000,
                            ease: 'linear',
                          }}
                          className="h-full rounded-full bg-gradient-to-r from-[#EC4899] to-[#FBCFE8]"
                        />
                      ) : (
                        <div
                          className={`h-full rounded-full transition-all ${
                            isActive || isPast ? 'w-full bg-[#F472B6]' : 'w-0'
                          }`}
                        />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
