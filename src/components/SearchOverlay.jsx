import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, ArrowUpRight } from 'lucide-react'

const SUGGESTIONS = [
  'Bridal',
  'Slippers',
  'Clutch',
  'Corset',
  'Pearl',
  'Crystal',
  'Sewing',
]

export default function SearchOverlay({ isOpen, onClose, query, onChangeQuery }) {
  const inputRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const submitSearch = (e) => {
    e?.preventDefault()
    onClose()
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/65 dark:bg-black/82 pt-20 sm:pt-24 md:pt-32 px-3 sm:px-4 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[1.5rem] sm:rounded-[2rem] border border-zinc-900/12 dark:border-white/15 bg-white/98 dark:bg-[#121216]/95 p-4 sm:p-6 shadow-2xl"
          >
            <form
              onSubmit={submitSearch}
              className="flex items-center gap-2.5 sm:gap-3 border-b border-zinc-900/12 dark:border-white/12 pb-3.5 sm:pb-4"
            >
              <Search className="h-4 w-4 sm:h-5 sm:w-5 text-[#DB2777] dark:text-[#F472B6] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => onChangeQuery(e.target.value)}
                placeholder="Search beads, slippers, bags, bridal sewing..."
                className="flex-1 min-w-0 bg-transparent text-sm sm:text-base md:text-lg text-zinc-950 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-zinc-900/12 dark:border-white/10 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 sm:mt-5">
              <span className="text-[10px] uppercase tracking-[0.22em] text-zinc-500">
                Popular Searches
              </span>
              <div className="mt-2.5 flex flex-wrap gap-1.5 sm:gap-2">
                {SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      onChangeQuery(term)
                      submitSearch()
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-zinc-900/12 dark:border-white/10 bg-zinc-900/[0.025] dark:bg-white/[0.03] px-3.5 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]/60 hover:text-[#BE185D] dark:hover:text-[#FBCFE8] cursor-pointer"
                  >
                    {term}
                    <ArrowUpRight className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
