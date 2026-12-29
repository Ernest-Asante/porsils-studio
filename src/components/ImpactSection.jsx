import { motion } from 'framer-motion'
import { IMPACT_STATS } from '../data/catalog'

export default function ImpactSection() {
  return (
    <section
      id="impact"
      className="relative z-10 py-10 sm:py-14 px-4 sm:px-6 md:px-10 border-b border-zinc-900/[0.08] dark:border-white/[0.06] bg-white/55 dark:bg-[#0D0D11]/90 backdrop-blur-md transition-colors"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {IMPACT_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="glass-panel rounded-[1.25rem] sm:rounded-[1.6rem] px-4 py-4 sm:py-6 text-center"
            >
              <div className="font-serif text-3xl sm:text-4xl md:text-5xl font-light text-[#DB2777] dark:text-[#FBCFE8]">
                {stat.value}
              </div>
              <div className="mt-1 text-[9px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-zinc-600 dark:text-zinc-400">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
