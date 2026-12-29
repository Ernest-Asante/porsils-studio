import { motion } from 'framer-motion'
import { ArrowUpRight, Eye, Star, Sparkles } from 'lucide-react'
import { PRODUCTS } from '../data/catalog'

export default function FeaturedShowcase({ onNavigate, onQuickView }) {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4)

  return (
    <section
      id="featured"
      className="relative z-10 py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-10 border-t border-zinc-900/[0.08] dark:border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10 sm:mb-14"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#DB2777] dark:text-[#F472B6]">
              <Sparkles className="h-3.5 w-3.5" />
              Signature Highlights
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
              Loved by Our <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Community</span>
            </h2>
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate('/store')}
            className="self-start md:self-auto inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 sm:px-7 py-3 sm:py-3.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_12px_30px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer"
          >
            Open Full Store ({PRODUCTS.length} Items)
            <ArrowUpRight className="h-4 w-4" />
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {featured.map((product, index) => (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              className="group glass-panel glass-panel-hover flex flex-col rounded-[1.5rem] sm:rounded-[1.85rem] overflow-hidden"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#141418]">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/85 via-transparent to-black/20" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-[#FBCFE8] backdrop-blur-md">
                    {product.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] text-zinc-200 backdrop-blur-md">
                    <Star className="h-3 w-3 fill-[#F472B6] text-[#F472B6]" />
                    {product.rating.toFixed(1)}
                  </span>
                </div>

                <div className="absolute inset-x-3 bottom-3">
                  <button
                    type="button"
                    onClick={() => onQuickView(product)}
                    aria-label={`Inspect ${product.name}`}
                    className="flex h-9 sm:h-10 w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#121216]/80 px-3 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-white backdrop-blur-xl hover:border-[#F472B6]/60 hover:bg-[#18181C]/90 transition cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#F472B6]" /> Inspect Piece
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-center justify-between text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                  <span>{product.category}</span>
                  <span className="text-[#DB2777] dark:text-[#F472B6]">{product.occasion}</span>
                </div>
                <h3 className="mt-1.5 font-serif text-lg sm:text-xl font-medium text-zinc-950 dark:text-white leading-snug">
                  {product.name}
                </h3>
                <div className="mt-auto pt-3 flex items-center justify-between border-t border-zinc-900/[0.08] dark:border-white/[0.06]">
                  <span className="text-[11px] text-zinc-500">{product.unit}</span>
                  <span className="font-serif text-xl sm:text-2xl text-zinc-950 dark:text-white">
                    GHS {Number(product.price || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Bottom Store Banner Callout */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          className="mt-10 sm:mt-12 glass-panel rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#DB2777] dark:text-[#F472B6]">
              Want to see everything?
            </p>
            <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
              Search, filter & shop our full catalog in the Store.
            </h3>
          </div>
          <button
            onClick={() => onNavigate('/store')}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/10 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
          >
            Go to /store <ArrowUpRight className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    </section>
  )
}
