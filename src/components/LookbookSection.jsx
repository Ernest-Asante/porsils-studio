import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, X, Maximize2 } from 'lucide-react'
import AutoHorizontalRail from './AutoHorizontalRail'

const LOOKBOOK_ITEMS = [
  {
    id: 'lb-1',
    title: 'Obsidian Rose Shoulder',
    tag: 'Couture Embroidery',
    image: '/images/hero-couture.jpg',
  },
  {
    id: 'lb-2',
    title: 'Velvet Crystal Mules',
    tag: 'Beaded Slippers',
    image: '/images/beaded-slippers.jpg',
  },
  {
    id: 'lb-3',
    title: 'Faceted Evening Clutch',
    tag: 'Beaded Bags',
    image: '/images/beaded-bag.jpg',
  },
  {
    id: 'lb-4',
    title: 'Cascading Bridal Cape',
    tag: 'Bridal Occasion',
    image: '/images/bridal-occasion.jpg',
  },
  {
    id: 'lb-5',
    title: 'Layered Pearl Choker',
    tag: 'Wearable Jewelry',
    image: '/images/wearable-jewelry.jpg',
  },
  {
    id: 'lb-6',
    title: 'Nocturne Corset Bodice',
    tag: 'Bespoke Sewing',
    image: '/images/embroidered-gown.jpg',
  },
  {
    id: 'lb-7',
    title: 'Atelier Cutting Table',
    tag: 'Hand Craftsmanship',
    image: '/images/sewing-atelier.jpg',
  },
]

export default function LookbookSection({ onNavigate }) {
  const [lightboxItem, setLightboxItem] = useState(null)

  return (
    <section
      id="lookbook"
      className="relative z-10 py-14 sm:py-20 md:py-24 border-t border-zinc-900/[0.08] dark:border-white/[0.06] overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#DB2777] dark:text-[#F472B6]">
              <Sparkles className="h-3.5 w-3.5" />
              Editorial Lookbook
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
              Captured in <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">After-Dark</span> Light
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400">
            Hover or tap any sliding frame to pause and inspect the hand-stitched
            beadwork, crystal sheen, and silhouette detail up close.
          </p>
        </motion.div>
      </div>

      {/* Horizontal Auto-Scrolling Lookbook Strip (compact height, moves right -> left) */}
      <AutoHorizontalRail speedSeconds={32}>
        {LOOKBOOK_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxItem(item)}
            className="group relative h-[195px] sm:h-[225px] md:h-[245px] w-[260px] sm:w-[310px] md:w-[340px] shrink-0 overflow-hidden rounded-[1.4rem] sm:rounded-[1.75rem] border border-zinc-900/10 dark:border-white/10 bg-[#121216] text-left cursor-pointer shadow-[0_14px_34px_-18px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-1"
          >
            <img
              src={item.image}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/90 via-[#0A0A0C]/18 to-transparent" />

            <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white opacity-85 sm:opacity-0 sm:group-hover:opacity-100 backdrop-blur-md transition">
              <Maximize2 className="h-3.5 w-3.5 text-[#FBCFE8]" />
            </span>

            <div className="absolute bottom-3.5 left-4 right-4">
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#F472B6]">
                {item.tag}
              </span>
              <h3 className="font-serif text-lg sm:text-xl text-white leading-tight mt-0.5 truncate">
                {item.title}
              </h3>
            </div>
          </button>
        ))}
      </AutoHorizontalRail>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/88 p-3 sm:p-6 md:p-8 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] border border-white/15 bg-[#121216] shadow-2xl"
            >
              <button
                onClick={() => setLightboxItem(null)}
                aria-label="Close preview"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md hover:border-[#F472B6] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="max-h-[68vh] sm:max-h-[75vh] overflow-hidden bg-black">
                <img
                  src={lightboxItem.image}
                  alt={lightboxItem.title}
                  className="h-full max-h-[68vh] sm:max-h-[75vh] w-full object-contain"
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-t border-white/10">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#F472B6]">
                    {lightboxItem.tag}
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-white">
                    {lightboxItem.title}
                  </h3>
                </div>
                <a
                  href="/consultation"
                  onClick={(e) => {
                    e.preventDefault()
                    setLightboxItem(null)
                    if (onNavigate) onNavigate('/consultation')
                  }}
                  className="text-center rounded-full bg-[#EC4899] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white hover:bg-[#F472B6] transition"
                >
                  Commission Similar
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
