import { motion } from 'framer-motion'
import { Star, Quote, Sparkles, CheckCircle2 } from 'lucide-react'
import { TESTIMONIALS } from '../data/catalog'
import AutoHorizontalRail from './AutoHorizontalRail'

const EXTENDED_TESTIMONIALS = [
  ...TESTIMONIALS,
  {
    id: 't4',
    quote:
      'Ordered beaded slippers for myself and all five bridesmaids. Every single pair stayed immaculate after eight hours of dancing.',
    author: 'Zainab M.',
    role: 'Bride · Abuja & Dubai',
    occasion: 'Bridal Party Slippers Order',
    impact: '6 matching velvet pairs delivered early',
    rating: 5,
  },
  {
    id: 't5',
    quote:
      'Their bugle fringe tubes and crystal teardrops gave our runway jacket collection the exact luxury flash glow our buyers loved.',
    author: 'Elena R.',
    role: 'Lead Designer · Maison R.',
    occasion: 'Wholesale Loose Beads',
    impact: 'Sold out debut evening capsule',
    rating: 5,
  },
]

export default function TestimonialsSection() {
  return (
    <section
      id="stories"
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
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#DB2777] dark:text-[#F472B6]">
            <Sparkles className="h-3.5 w-3.5" />
            Client Voices
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
            What People Are{' '}
            <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">
              Saying About Us
            </span>
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400">
            Real stories from brides, stylists, and fashion designers around the
            world—hover or tap any card to pause and read.
          </p>
        </motion.div>
      </div>

      {/* Horizontal Auto-Scrolling Client Voices (compact height, moves right -> left) */}
      <AutoHorizontalRail speedSeconds={34}>
        {EXTENDED_TESTIMONIALS.map((t) => (
          <article
            key={t.id}
            className="glass-panel glass-panel-hover w-[285px] sm:w-[350px] md:w-[380px] shrink-0 rounded-[1.4rem] sm:rounded-[1.75rem] p-4 sm:p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3 w-3 fill-[#EC4899] text-[#EC4899] dark:fill-[#F472B6] dark:text-[#F472B6]"
                    />
                  ))}
                </div>
                <Quote className="h-4 w-4 text-[#EC4899]/35 dark:text-[#F472B6]/45" />
              </div>

              <p className="font-serif text-base sm:text-lg italic leading-snug text-zinc-800 dark:text-zinc-100 line-clamp-3">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/[0.09] px-2.5 py-1 text-[10px] text-[#BE185D] dark:text-[#FBCFE8]">
                <CheckCircle2 className="h-3 w-3 shrink-0 text-[#DB2777] dark:text-[#F472B6]" />
                <span className="truncate">{t.impact}</span>
              </div>
            </div>

            <div className="mt-3.5 pt-3 border-t border-zinc-900/10 dark:border-white/10 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                  {t.author}
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {t.role}
                </div>
              </div>
              <span className="shrink-0 text-[9px] uppercase tracking-[0.12em] text-[#DB2777] dark:text-[#F472B6] text-right max-w-[130px] truncate">
                {t.occasion}
              </span>
            </div>
          </article>
        ))}
      </AutoHorizontalRail>
    </section>
  )
}
