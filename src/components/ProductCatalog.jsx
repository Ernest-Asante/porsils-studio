import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Eye, Star, Sparkles } from 'lucide-react'
import { CATEGORIES, OCCASIONS, PRODUCTS } from '../data/catalog'

export default function ProductCatalog({
  searchQuery,
  onClearSearch,
  onAddToCart,
  onQuickView,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedOccasion, setSelectedOccasion] = useState('All Occasions')

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const catMatch =
        selectedCategory === 'All' || product.category === selectedCategory
      const occMatch =
        selectedOccasion === 'All Occasions' ||
        product.occasion === selectedOccasion
      const q = (searchQuery || '').trim().toLowerCase()
      const searchMatch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.occasion.toLowerCase().includes(q) ||
        product.uses.some((u) => u.toLowerCase().includes(q))
      return catMatch && occMatch && searchMatch
    })
  }, [selectedCategory, selectedOccasion, searchQuery])

  return (
    <section id="collections" className="relative z-10 py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="text-center max-w-3xl mx-auto mb-8 sm:mb-12"
        >
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#DB2777] dark:text-[#F472B6]">
            <Sparkles className="h-3.5 w-3.5" />
            Curated Boutique
          </span>
          <h2 className="mt-2 sm:mt-3 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
            Beads, Couture &{' '}
            <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Adornments</span>
          </h2>
          <p className="mt-3 sm:mt-4 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Shop loose crystal strands, hand-embroidered bodices, velvet beaded
            slippers, sculptural clutches, layered jewelry, and bespoke sewing
            commissions tailored for every occasion.
          </p>
        </motion.div>

        {/* Active Search Banner */}
        {searchQuery && (
          <div className="mb-5 flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-4 py-1.5 text-xs text-[#BE185D] dark:text-[#FBCFE8]">
              Showing results for &ldquo;{searchQuery}&rdquo; ({filteredProducts.length})
            </span>
            <button
              onClick={onClearSearch}
              className="text-xs uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white underline underline-offset-4 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* Primary Category Filter Rail — horizontal scroll on small phones */}
        <div className="flex sm:flex-wrap items-center sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-4 sm:mb-5">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`relative shrink-0 rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.16em] transition cursor-pointer ${
                  active
                    ? 'text-white font-medium'
                    : 'border border-zinc-900/12 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/40 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="catalogCategoryPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] shadow-[0_6px_22px_rgba(236,72,153,0.38)]"
                  />
                )}
                <span className="relative z-10">{category}</span>
              </button>
            )
          })}
        </div>

        {/* Secondary Occasion Filter Chips */}
        <div className="flex sm:flex-wrap items-center sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-2 mb-8 sm:mb-12">
          <span className="shrink-0 text-[10px] uppercase tracking-[0.22em] text-zinc-500 mr-1">
            Occasion:
          </span>
          {OCCASIONS.map((occ) => {
            const active = selectedOccasion === occ
            return (
              <button
                key={occ}
                onClick={() => setSelectedOccasion(occ)}
                className={`shrink-0 rounded-full px-3 sm:px-3.5 py-1.5 text-[10px] sm:text-[11px] tracking-[0.1em] transition cursor-pointer border ${
                  active
                    ? 'border-[#EC4899]/60 bg-[#EC4899]/12 text-[#BE185D] dark:text-[#FBCFE8] font-medium'
                    : 'border-zinc-900/10 dark:border-white/[0.08] bg-zinc-900/[0.02] dark:bg-white/[0.02] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                }`}
              >
                {occ}
              </button>
            )
          })}
        </div>

        {/* Product Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <motion.article
                key={product.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(index * 0.04, 0.2),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group glass-panel glass-panel-hover flex flex-col rounded-[1.5rem] sm:rounded-[1.85rem] overflow-hidden"
              >
                {/* Image Frame */}
                <div className="relative aspect-[4/5] overflow-hidden bg-[#141418]">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/85 via-transparent to-black/20 opacity-80 transition-opacity group-hover:opacity-95" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/15 bg-black/55 px-2.5 sm:px-3 py-1 text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-[#FBCFE8] backdrop-blur-md">
                      {product.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 sm:px-2.5 py-1 text-[10px] text-zinc-200 backdrop-blur-md">
                      <Star className="h-3 w-3 fill-[#F472B6] text-[#F472B6]" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>

                  {/* Action Overlay — always visible on touch/mobile */}
                  <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 flex items-center gap-2 sm:opacity-0 sm:translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onQuickView(product)}
                      className="flex h-9 sm:h-10 flex-1 items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-white/20 bg-[#121216]/85 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-white backdrop-blur-xl hover:border-[#F472B6]/60 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#F472B6]" />
                      Inspect
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      onClick={() =>
                        onAddToCart({
                          ...product,
                          selectedSize: product.sizes[0],
                          selectedColor: product.colorNames[0],
                        })
                      }
                      aria-label={`Add ${product.name} to bag`}
                      className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white shadow-[0_6px_20px_rgba(236,72,153,0.55)] cursor-pointer hover:brightness-110"
                    >
                      <Plus className="h-4 w-4" />
                    </motion.button>
                  </div>
                </div>

                {/* Card Copy */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                    <span>{product.category}</span>
                    <span className="text-[#DB2777] dark:text-[#F472B6]">{product.occasion}</span>
                  </div>

                  <h3 className="mt-1.5 sm:mt-2 font-serif text-lg sm:text-xl font-medium text-zinc-950 dark:text-white leading-snug group-hover:text-[#DB2777] dark:group-hover:text-[#FBCFE8] transition-colors">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {product.subtitle}
                  </p>

                  <div className="mt-auto pt-3.5 sm:pt-4 flex items-center justify-between border-t border-zinc-900/[0.08] dark:border-white/[0.06]">
                    <div className="flex items-center gap-1.5">
                      {product.colors.map((hex, i) => (
                        <span
                          key={`${product.id}-c-${i}`}
                          title={product.colorNames[i]}
                          className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full border border-zinc-900/20 dark:border-white/25"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className="font-serif text-xl sm:text-2xl font-medium text-zinc-950 dark:text-white">
                      ${product.price}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredProducts.length === 0 && (
          <div className="glass-panel rounded-3xl py-14 px-4 text-center">
            <p className="font-serif text-2xl text-zinc-950 dark:text-white">
              No pieces match this filter.
            </p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Try resetting your category, occasion, or search keyword.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All')
                setSelectedOccasion('All Occasions')
                onClearSearch()
              }}
              className="mt-6 rounded-full border border-[#EC4899]/50 px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899]/12 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
