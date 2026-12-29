import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  X,
  Eye,
  Star,
  Sparkles,
  SlidersHorizontal,
  ArrowLeft,
  ArrowUpDown,
  Images,
  ShoppingBag,
} from 'lucide-react'
import { CATEGORIES, OCCASIONS, PRICE_RANGES, PRODUCTS } from '../data/catalog'

const QUICK_TAGS = ['Slippers', 'Pearl', 'Bridal', 'Clutch', 'Seed', 'Corset', 'Sewing']

export default function StorePage({
  products = PRODUCTS,
  initialCategory = 'All',
  onNavigate,
  onAddToCart,
  onQuickView,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'All')
  const [selectedOccasion, setSelectedOccasion] = useState('All Occasions')
  const [selectedPriceId, setSelectedPriceId] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    if (initialCategory && CATEGORIES.includes(initialCategory)) {
      setSelectedCategory(initialCategory)
    } else {
      setSelectedCategory('All')
    }
  }, [initialCategory])

  const priceRange =
    PRICE_RANGES.find((r) => r.id === selectedPriceId) || PRICE_RANGES[0]

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = products.filter((product) => {
      const lowerCat = String(product.category || '').toLowerCase()
      const inferredDept =
        product.department ||
        (lowerCat.includes('bead') || lowerCat.includes('jewel') || lowerCat.includes('slipper') || lowerCat.includes('bag')
          ? 'beads'
          : 'fashion')
      const deptMatch = selectedDepartment === 'all' || inferredDept === selectedDepartment
      const catMatch =
        selectedCategory === 'All' || product.category === selectedCategory
      const occMatch =
        selectedOccasion === 'All Occasions' ||
        product.occasion === selectedOccasion
      const priceMatch =
        product.price >= priceRange.min && product.price <= priceRange.max
      const searchMatch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.occasion.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.uses.some((u) => u.toLowerCase().includes(q)) ||
        product.colorNames.some((c) => c.toLowerCase().includes(q)) ||
        product.postedBy?.fullName?.toLowerCase().includes(q)
      return deptMatch && catMatch && occMatch && priceMatch && searchMatch
    })

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    }
    if (sortBy === 'featured') {
      return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    }
    return list
  }, [products, searchQuery, selectedDepartment, selectedCategory, selectedOccasion, priceRange, sortBy])

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (selectedOccasion !== 'All Occasions' ? 1 : 0) +
    (selectedPriceId !== 'all' ? 1 : 0)

  const clearAll = () => {
    setSearchQuery('')
    setSelectedCategory('All')
    setSelectedOccasion('All Occasions')
    setSelectedPriceId('all')
    setSortBy('newest')
  }

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 sm:pb-28 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb & Header */}
        <div className="mb-8 sm:mb-10">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition cursor-pointer mb-3 py-2 -mt-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#DB2777] dark:text-[#F472B6]">
                <Sparkles className="h-3.5 w-3.5" />
                Store
              </span>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.04]">
                Explore the{' '}
                <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Full Store</span>
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 max-w-xl">
                Beads, outfits, slippers, bags and custom pieces.
              </p>
            </div>
            <div className="shrink-0 text-xs uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
              {filteredProducts.length} of {products.length} pieces
            </div>
          </div>
        </div>

        {/* Department Switcher Tabs */}
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Departments' },
            { id: 'fashion', label: 'Fashion & Tailoring' },
            { id: 'beads', label: 'Beads & Accessories' },
          ].map((dept) => {
            const active = selectedDepartment === dept.id
            return (
              <button
                key={dept.id}
                onClick={() => setSelectedDepartment(dept.id)}
                className={`rounded-full px-5 py-2 text-xs uppercase tracking-[0.14em] transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold shadow-[0_6px_20px_rgba(236,72,153,0.4)]'
                    : 'border border-zinc-900/12 dark:border-white/12 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]/50'
                }`}
              >
                {dept.label}
              </button>
            )
          })}
          <button
            onClick={() => onNavigate('/decoration')}
            className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
          >
            Event Decoration Quotes →
          </button>
        </div>

        {/* Dedicated Store Search Bar + Sort + Mobile Filter Trigger */}
        <div className="glass-panel rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 mb-6 sm:mb-8">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 flex items-center">
              <Search className="absolute left-4 h-4 w-4 text-[#DB2777] dark:text-[#F472B6] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search store products"
                className="w-full rounded-full border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 pl-11 pr-10 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900/10 dark:bg-white/10 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Filter Toggle on mobile */}
              <button
                onClick={() => setFiltersOpen((prev) => !prev)}
                className="flex md:hidden flex-1 items-center justify-center gap-2 rounded-full border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-white/[0.04] px-4 py-3 text-xs uppercase tracking-[0.16em] text-zinc-900 dark:text-white cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EC4899] px-1 text-[10px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort Dropdown */}
              <div className="relative flex items-center flex-1 md:flex-initial">
                <ArrowUpDown className="absolute left-3.5 h-3.5 w-3.5 text-zinc-500 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="w-full md:w-auto appearance-none rounded-full border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-[#141418] pl-9 pr-8 py-3 text-xs uppercase tracking-[0.12em] text-zinc-900 dark:text-white outline-none focus:border-[#EC4899] cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Search Chips */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-zinc-500 mr-1">
              Quick:
            </span>
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => setSearchQuery(tag)}
                className="shrink-0 rounded-full border border-zinc-900/10 dark:border-white/10 bg-zinc-900/[0.025] dark:bg-white/[0.03] px-3 py-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]/50 hover:text-[#BE185D] dark:hover:text-[#FBCFE8] cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Desktop Always-Visible / Mobile Collapsible Filter Rows */}
          <div className={`${filtersOpen ? 'block' : 'hidden'} md:block mt-4 pt-4 border-t border-zinc-900/[0.08] dark:border-white/[0.08] space-y-3`}>
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mr-1 w-full sm:w-auto">
                Category:
              </span>
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`relative rounded-full px-3.5 sm:px-4 py-2 text-[11px] uppercase tracking-[0.12em] transition cursor-pointer ${
                      active
                        ? 'text-white font-medium'
                        : 'border border-zinc-900/12 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/40 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="storeCategoryPill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] shadow-[0_4px_18px_rgba(236,72,153,0.38)]"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                )
              })}
            </div>

            {/* Occasion + Price Row */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mr-1">
                  Occasion:
                </span>
                {OCCASIONS.map((occ) => {
                  const active = selectedOccasion === occ
                  return (
                    <button
                      key={occ}
                      onClick={() => setSelectedOccasion(occ)}
                      className={`rounded-full px-3 py-2 text-[11px] transition cursor-pointer border ${
                        active
                          ? 'border-[#EC4899]/60 bg-[#EC4899]/12 text-[#BE185D] dark:text-[#FBCFE8] font-medium'
                          : 'border-zinc-900/10 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                      }`}
                    >
                      {occ}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mr-1">
                  Price:
                </span>
                {PRICE_RANGES.map((range) => {
                  const active = selectedPriceId === range.id
                  return (
                    <button
                      key={range.id}
                      onClick={() => setSelectedPriceId(range.id)}
                      className={`rounded-full px-3 py-2 text-[11px] transition cursor-pointer border ${
                        active
                          ? 'border-[#EC4899]/60 bg-[#EC4899]/12 text-[#BE185D] dark:text-[#FBCFE8] font-medium'
                          : 'border-zinc-900/10 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                      }`}
                    >
                      {range.label}
                    </button>
                  )
                })}

                {(activeFilterCount > 0 || searchQuery) && (
                  <button
                    onClick={clearAll}
                    className="ml-1 text-[11px] uppercase tracking-[0.14em] text-[#DB2777] dark:text-[#F472B6] underline underline-offset-4 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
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
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.03, 0.18),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group glass-panel glass-panel-hover flex flex-col rounded-[1.5rem] sm:rounded-[1.85rem] overflow-hidden"
              >
                <div
                  onClick={() => onQuickView(product)}
                  className="relative aspect-[4/5] overflow-hidden bg-[#141418] cursor-pointer"
                >
                  <img
                    src={product.images?.[0] || product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/85 via-transparent to-black/20" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-[#FBCFE8] backdrop-blur-md">
                      {product.badge}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {product.images?.length > 1 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] text-white backdrop-blur-md">
                          <Images className="h-3 w-3 text-[#F472B6]" />
                          {product.images.length}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] text-zinc-200 backdrop-blur-md">
                        <Star className="h-3 w-3 fill-[#F472B6] text-[#F472B6]" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute inset-x-3 bottom-3 flex items-center gap-2"
                  >
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => onQuickView(product)}
                      aria-label={`Inspect ${product.name}`}
                      className="flex h-9 sm:h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#121216]/80 px-3 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-white backdrop-blur-xl hover:border-[#F472B6]/60 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#F472B6]" /> Inspect
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() =>
                        onAddToCart({
                          ...product,
                          selectedSize: product.sizes[0],
                          selectedColor: product.colorNames[0],
                        })
                      }
                      aria-label={`Add ${product.name} to cart`}
                      className="flex h-9 sm:h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-3 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_8px_24px_rgba(236,72,153,0.55)] cursor-pointer hover:brightness-110"
                    >
                      <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                      Add to Cart
                    </motion.button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                    <span>{product.category}</span>
                    <span className="text-[#DB2777] dark:text-[#F472B6]">
                      {product.occasion}
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-serif text-lg sm:text-xl font-medium text-zinc-950 dark:text-white leading-snug group-hover:text-[#DB2777] dark:group-hover:text-[#FBCFE8] transition-colors">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-[11px] sm:text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {product.subtitle}
                  </p>

                  <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-zinc-900/[0.08] dark:border-white/[0.06]">
                    {product.postedBy ? (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <img
                          src={product.postedBy.avatar}
                          alt={product.postedBy.fullName}
                          className="h-5 w-5 rounded-full object-cover border border-[#EC4899]/35 shrink-0"
                        />
                        <span className="text-[11px] text-zinc-600 dark:text-zinc-400 truncate">
                          {product.postedBy.fullName}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        {product.colors.map((hex, i) => (
                          <span
                            key={`${product.id}-c-${i}`}
                            title={product.colorNames[i]}
                            className="h-3 w-3 rounded-full border border-zinc-900/20 dark:border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    )}
                    <span className="text-right shrink-0">
                      {Number(product.discountPrice) > 0 && Number(product.discountPrice) < Number(product.price) && (
                        <span className="block text-[10px] line-through text-zinc-400">
                          GHS {Number(product.price).toLocaleString()}
                        </span>
                      )}
                      <span className="font-serif text-xl sm:text-2xl font-medium text-zinc-950 dark:text-white">
                        GHS {(Number(product.discountPrice) > 0 && Number(product.discountPrice) < Number(product.price)
                          ? Number(product.discountPrice)
                          : Number(product.price || 0)
                        ).toLocaleString()}
                      </span>
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredProducts.length === 0 && (
          <div className="glass-panel rounded-3xl py-16 px-4 text-center mt-4">
            <p className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
              No items found.
            </p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Try another search or clear filters.
            </p>
            <button
              onClick={clearAll}
              className="mt-6 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white cursor-pointer"
            >
              Show All
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
