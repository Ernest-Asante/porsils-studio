import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, Sparkles } from 'lucide-react'
import { FAQS } from '../data/catalog'

export default function FaqSection() {
  const [openId, setOpenId] = useState(FAQS[0].id)

  return (
    <section
      id="faq"
      className="relative z-10 py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-10 border-t border-zinc-900/[0.08] dark:border-white/[0.06]"
    >
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 sm:mb-14"
        >
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#DB2777] dark:text-[#F472B6]">
            <Sparkles className="h-3.5 w-3.5" />
            Questions & Answers
          </span>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-light text-zinc-950 dark:text-white leading-[1.08]">
            Frequently Asked{' '}
            <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Questions</span>
          </h2>
          <p className="mt-3 text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-400">
            Everything you need to know about bead sizing, wholesale orders,
            bespoke sewing timelines, care, and worldwide delivery.
          </p>
        </motion.div>

        <div className="space-y-3">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id
            return (
              <div
                key={faq.id}
                className={`rounded-[1.4rem] sm:rounded-[1.6rem] border transition-colors ${
                  isOpen
                    ? 'border-[#EC4899]/45 bg-white dark:bg-[#14141A] shadow-[0_14px_34px_-18px_rgba(236,72,153,0.22)]'
                    : 'border-zinc-900/10 dark:border-white/[0.08] bg-white/75 dark:bg-white/[0.02] hover:border-zinc-900/20 dark:hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left cursor-pointer"
                >
                  <span className="font-serif text-lg sm:text-2xl text-zinc-950 dark:text-white leading-snug">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                      isOpen
                        ? 'border-[#EC4899] bg-[#EC4899] text-white'
                        : 'border-zinc-900/15 dark:border-white/15 text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 border-t border-zinc-900/[0.06] dark:border-white/[0.06]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
