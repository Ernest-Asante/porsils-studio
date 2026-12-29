import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { CRAFT_WORLDS } from '../data/catalog'

export default function CraftShowcase() {
  const [activeIndex, setActiveIndex] = useState(0)
  const world = CRAFT_WORLDS[activeIndex]

  return (
    <section
      id="atelier"
      className="relative z-10 py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-10 border-t border-zinc-900/[0.08] dark:border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="mb-8 sm:mb-14 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[#DB2777] dark:text-[#F472B6]">
              <Sparkles className="h-3.5 w-3.5" />
              Our Craft Disciplines
            </span>
            <h2 className="mt-2 sm:mt-3 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
              Fashion, Beads &amp; <br />
              <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Event Decoration</span>
            </h2>
          </div>
          <p className="max-w-md text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            From delicate embroidery stitched onto couture silk to sculptural
            evening bags, cushioned beaded slippers, and unforgettable event
            styling — explore every discipline inside our studio.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-stretch">
          {/* Left Interactive Chapter List */}
          <div className="lg:col-span-6 flex flex-col gap-3">
            {CRAFT_WORLDS.map((item, idx) => {
              const active = idx === activeIndex
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveIndex(idx)}
                  className={`group text-left rounded-[1.4rem] sm:rounded-[1.75rem] border p-4 sm:p-6 transition-all duration-400 cursor-pointer ${
                    active
                      ? 'border-[#EC4899]/55 bg-gradient-to-br from-[#EC4899]/10 via-white to-[#FCF2F7] dark:from-[#EC4899]/14 dark:via-[#18181F]/90 dark:to-[#111115] shadow-[0_18px_42px_-20px_rgba(236,72,153,0.28)]'
                      : 'border-zinc-900/[0.08] dark:border-white/[0.08] bg-white/75 dark:bg-white/[0.02] hover:border-zinc-900/20 dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 sm:gap-3">
                    <div className="flex items-baseline gap-2 sm:gap-4 min-w-0">
                      <span
                        className={`font-serif text-lg min-[390px]:text-xl sm:text-2xl transition-colors ${
                          active ? 'text-[#DB2777] dark:text-[#F472B6]' : 'text-zinc-400 dark:text-zinc-600'
                        }`}
                      >
                        {item.index}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-serif text-lg min-[390px]:text-xl sm:text-2xl md:text-3xl font-light text-zinc-950 dark:text-white leading-snug break-words">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-[10px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 mt-1 transition-transform duration-300 ${
                        active
                          ? 'text-[#DB2777] dark:text-[#F472B6] translate-x-1'
                          : 'text-zinc-400 dark:text-zinc-600 group-hover:text-zinc-700 dark:group-hover:text-zinc-300'
                      }`}
                    />
                  </div>

                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="mt-3 pt-3 sm:mt-4 sm:pt-4 border-t border-zinc-900/10 dark:border-white/10 text-xs sm:text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                          {item.description}
                        </p>
                        <div className="mt-3 sm:mt-4 flex flex-wrap gap-1.5 sm:gap-2">
                          {item.highlights.map((h) => (
                            <span
                              key={h}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#EC4899]/[0.08] dark:bg-white/[0.05] px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] text-[#BE185D] dark:text-[#FBCFE8]"
                            >
                              <CheckCircle2 className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                              {h}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              )
            })}
          </div>

          {/* Right Dynamic Editorial Image Frame */}
          <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[440px] lg:min-h-[580px] rounded-[1.75rem] sm:rounded-[2.25rem] overflow-hidden border border-zinc-900/10 dark:border-white/12 bg-[#121216] shadow-[0_28px_75px_-20px_rgba(0,0,0,0.45)] dark:shadow-[0_35px_90px_-20px_rgba(0,0,0,0.85)]">
            <AnimatePresence mode="wait">
              <motion.img
                key={world.id}
                src={world.image}
                alt={world.title}
                initial={{ opacity: 0, scale: 1.07 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full object-cover"
              />
            </AnimatePresence>

            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/20 to-transparent" />

            <AnimatePresence mode="wait">
              <motion.div
                key={world.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4 }}
                className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 rounded-[1.25rem] sm:rounded-[1.5rem] border border-white/12 bg-[#111115]/82 p-4 sm:p-5 backdrop-blur-xl"
              >
                <div>
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#F472B6]">
                    Chapter {world.index} · {world.title}
                  </span>
                  <div className="mt-0.5 sm:mt-1 font-serif text-xl sm:text-2xl text-white">
                    {world.subtitle}
                  </div>
                </div>
                <div className="sm:text-right shrink-0 border-t sm:border-t-0 sm:border-l border-white/12 pt-2.5 sm:pt-0 sm:pl-5 flex sm:block items-baseline gap-2">
                  <div className="font-serif text-2xl sm:text-3xl font-medium text-[#FBCFE8]">
                    {world.stat}
                  </div>
                  <div className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    {world.statLabel}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
