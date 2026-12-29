const ITEMS = [
  'Crystal Teardrops',
  'Embroidered Gowns',
  'Baroque Pearls',
  'Beaded Velvet Slippers',
  'Woven Evening Clutches',
  'Iridescent Seed Beads',
  'Bespoke Sewing & Draping',
  'Bugle Fringe Tubes',
  'Bridal Neckpieces',
  'Faceted Hex Crystals',
]

export default function MarqueeStrip() {
  const repeated = [...ITEMS, ...ITEMS]

  return (
    <div className="relative z-10 overflow-hidden border-y border-zinc-900/[0.08] dark:border-white/[0.08] bg-white/75 dark:bg-[#101014]/75 py-3.5 sm:py-4 backdrop-blur-md transition-colors">
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-12 sm:w-20 bg-gradient-to-r from-[#FCF7F9] dark:from-[#0A0A0C] to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-12 sm:w-20 bg-gradient-to-l from-[#FCF7F9] dark:from-[#0A0A0C] to-transparent" />

      <div className="animate-marquee flex items-center gap-7 sm:gap-10">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-7 sm:gap-10 shrink-0">
            <span className="font-serif text-base sm:text-lg md:text-xl italic tracking-[0.06em] text-zinc-700 dark:text-zinc-200/90 hover:text-[#DB2777] dark:hover:text-[#FBCFE8] transition-colors whitespace-nowrap">
              {label}
            </span>
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rotate-45 bg-gradient-to-tr from-[#EC4899] to-[#FBCFE8] shadow-[0_0_10px_rgba(244,114,182,0.8)] shrink-0" />
          </div>
        ))}
      </div>
    </div>
  )
}
