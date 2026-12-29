import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sparkles,
  Gem,
  Scissors,
  ShoppingBag,
  Footprints,
  HeartHandshake,
  PartyPopper,
} from 'lucide-react'

const DEPARTMENTS = [
  {
    id: 'fashion',
    index: '01',
    title: 'Fashion & Tailoring',
    tagline: 'Ready-made collections & bespoke custom sewing',
    summary:
      'Shop curated ready-made dresses, tops, trousers, and traditional wear — or commission a custom outfit sewn strictly to your saved measurements.',
    readMore:
      'Our Fashion & Tailoring department handles everything from everyday luxe pieces to bridal gowns and woven Kente corsets. When placing a custom order, simply fill in our garment-specific measurement sheet (in inches or centimetres), upload inspiration photos, and optionally add custom beadwork directly from our Beads department — both teams collaborate under one single order timeline.',
    highlights: [
      'Ready-made, customizable & made-to-order outfits',
      'Dynamic measurement sheets saved to your account',
      'Alterations, bridal fittings & traditional wear',
      'Seamless bead integration with our Beads department',
    ],
    ctaLabel: 'Shop Fashion',
    href: '/store',
    icon: Scissors,
    image: '/images/kente-beaded-corset-gown.jpg',
  },
  {
    id: 'beads',
    index: '02',
    title: 'Beads & Accessories',
    tagline: 'Loose beads, waist beads, slippers, bags & jewelry',
    summary:
      'Buy individual beads, packs, and handcrafted accessories independently — or pair custom beadwork seamlessly into your tailored clothing order.',
    readMore:
      'We supply rare Czech glass crystals, seed beads, bugle tubes, pearls, waist bead sets, beaded velvet slippers, woven evening clutches, and matching bridal jewelry. Every bead is hand-sorted for consistent shine and color. Order standalone pieces for personal wear or bulk packs for fashion designers, or select any bead design to be hand-stitched onto a custom Fashion order.',
    highlights: [
      'Individual beads, sets & bulk packs for makers',
      'Necklaces, bracelets, waist beads & earrings',
      'Hand-beaded velvet slippers & woven clutches',
      'Collaborative beadwork for custom gowns & tops',
    ],
    ctaLabel: 'Shop Beads & Accessories',
    href: '/store?category=Loose%20Beads',
    icon: Gem,
    image: '/images/beaded-bag.jpg',
  },
  {
    id: 'decoration',
    index: '03',
    title: 'Event Decoration',
    tagline: 'Weddings, engagements, birthdays & corporate events',
    summary:
      'Transform any venue into an unforgettable experience with custom floral arches, stage drapery, lighting, tablescapes, and bespoke event styling.',
    readMore:
      'Because every event is unique in venue size, guest count, location, and theme, our Event Decoration department operates on tailored custom quotations instead of rigid fixed prices. Browse our estimated price ranges (Small, Medium, Large, and Premium), upload your inspiration photos, and submit your event date and location. Our decoration managers review your request, send an itemized quote with deposit options to your account and phone via SMS, and bring your vision to life from setup to completion.',
    highlights: [
      'Weddings, traditional engagements & Kente backdrops',
      'Milestone birthdays, private parties & celebrations',
      'Corporate galas, launches & brand experiences',
      'Configurable price ranges & tailored itemized quotes',
      'Flexible deposit & balance payment via Mobile Money',
    ],
    ctaLabel: 'Explore Decoration & Get a Quote',
    href: '/decoration',
    icon: PartyPopper,
    image: '/images/bridal-occasion.jpg',
    featured: true,
  },
]

const OFFERINGS = [
  {
    title: 'Loose Beads & Crystals',
    href: '/store?category=Loose%20Beads',
    desc: 'Seed, teardrop, pearl, bugle & hex cuts in every size for clothes, crafts & jewelry.',
    icon: Gem,
    image: '/images/sewing-atelier.jpg',
    action: 'Shop in Store →',
  },
  {
    title: 'Embroidered Clothing',
    href: '/store?category=Embroidered%20Wear',
    desc: 'Hand-sewn floral & crystal beadwork on silk corsets, capes, lace & gowns.',
    icon: Sparkles,
    image: '/images/embroidered-gown.jpg',
    action: 'Shop in Store →',
  },
  {
    title: 'Beaded Slippers & Mules',
    href: '/store?category=Beaded%20Slippers',
    desc: 'Plush velvet & satin footwear heavily beaded for comfort and lasting sparkle.',
    icon: Footprints,
    image: '/images/beaded-slippers.jpg',
    action: 'Shop in Store →',
  },
  {
    title: 'Woven Beaded Bags',
    href: '/store?category=Beaded%20Bags',
    desc: 'Structured clutches & crossbody bags hand-woven from faceted crystal beads.',
    icon: ShoppingBag,
    image: '/images/beaded-bag.jpg',
    action: 'Shop in Store →',
  },
  {
    title: 'Wearable Jewelry Sets',
    href: '/store?category=Jewelry',
    desc: 'Layered pearl chokers, rose quartz drops & custom matching occasion pieces.',
    icon: HeartHandshake,
    image: '/images/wearable-jewelry.jpg',
    action: 'Shop in Store →',
  },
  {
    title: 'Event Decoration',
    href: '/decoration',
    desc: 'Weddings, engagements, birthdays & corporate events styled with custom quotations.',
    icon: PartyPopper,
    image: '/images/bridal-occasion.jpg',
    action: 'Request a Quote →',
  },
]

export default function AboutSection({ onNavigate }) {
  // Default Event Decoration expanded slightly or let user toggle cleanly — keep toggle per card
  const [expanded, setExpanded] = useState({ decoration: true })

  const toggleReadMore = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <section
      id="about"
      className="relative z-10 py-16 sm:py-24 md:py-32 px-4 sm:px-6 md:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Story Split Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#DB2777] dark:text-[#F472B6]">
              <Sparkles className="h-3.5 w-3.5" />
              One Studio · Three Departments
            </span>
            <h2 className="mt-2.5 font-serif text-3xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.06]">
              Fashion, Beads &amp;{' '}
              <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">
                Event Decoration
              </span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <p className="text-xs sm:text-sm md:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Porsils Studio brings three interconnected creative departments under
              one roof: bespoke fashion &amp; tailoring, luxury beads &amp;
              accessories, and full-service event decoration — all accessible with
              one unified account.
            </p>
            <div className="mt-4 flex flex-wrap gap-4">
              <button
                onClick={() => onNavigate('/store')}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#DB2777] dark:text-[#F472B6] hover:underline underline-offset-4 cursor-pointer"
              >
                Browse Store <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onNavigate('/decoration')}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-zinc-800 dark:text-zinc-200 hover:text-[#DB2777] dark:hover:text-[#F472B6] hover:underline underline-offset-4 cursor-pointer"
              >
                Decoration Quotes <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Three Core Departments with Read More */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 mb-14 sm:mb-20">
          {DEPARTMENTS.map((dept, idx) => {
            const Icon = dept.icon
            const isOpen = Boolean(expanded[dept.id])
            return (
              <motion.article
                key={dept.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className={`glass-panel flex flex-col rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden ${
                  dept.featured ? 'ring-1 ring-[#EC4899]/35' : ''
                }`}
              >
                <div className="relative h-52 sm:h-56 overflow-hidden bg-[#121216]">
                  <img
                    src={dept.image}
                    alt={dept.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/88 via-[#0A0A0C]/20 to-transparent" />
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-black/60 backdrop-blur-md">
                      <Icon className="h-4 w-4 text-[#F472B6]" />
                    </span>
                    <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#FBCFE8] backdrop-blur-md">
                      Dept {dept.index}
                    </span>
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4">
                    <h3 className="font-serif text-2xl sm:text-3xl text-white leading-tight">
                      {dept.title}
                    </h3>
                    <p className="text-[11px] text-zinc-200/90 mt-0.5">{dept.tagline}</p>
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {dept.summary}
                  </p>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 pt-4 border-t border-zinc-900/10 dark:border-white/10 space-y-3">
                          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {dept.readMore}
                          </p>
                          <ul className="space-y-1.5">
                            {dept.highlights.map((h) => (
                              <li
                                key={h}
                                className="flex items-start gap-2 text-[11px] sm:text-xs text-zinc-700 dark:text-zinc-300"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#DB2777] dark:text-[#F472B6]" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleReadMore(dept.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DB2777] dark:text-[#F472B6] hover:underline underline-offset-4 cursor-pointer"
                    >
                      {isOpen ? 'Read Less' : 'Read More'}
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate(dept.href)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:brightness-110 transition cursor-pointer"
                    >
                      {dept.ctaLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Sub-heading for Detailed Offerings Grid */}
        <div className="mb-6 sm:mb-8">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#DB2777] dark:text-[#F472B6]">
            Explore Everything We Offer
          </span>
          <h3 className="mt-1 font-serif text-2xl sm:text-4xl font-light text-zinc-950 dark:text-white">
            Products &amp; Services Across Our Studio
          </h3>
        </div>

        {/* What We Sell Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {OFFERINGS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.button
                key={item.title}
                type="button"
                onClick={() => onNavigate(item.href)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="group glass-panel glass-panel-hover text-left rounded-[1.5rem] sm:rounded-[1.9rem] overflow-hidden flex flex-col cursor-pointer"
              >
                <div className="relative h-44 sm:h-48 overflow-hidden bg-[#121216]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/80 via-[#0A0A0C]/15 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-black/55 text-[#FBCFE8] backdrop-blur-md">
                    <Icon className="h-4 w-4 text-[#F472B6]" />
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl sm:text-2xl text-zinc-950 dark:text-white group-hover:text-[#DB2777] dark:group-hover:text-[#FBCFE8] transition-colors">
                      {item.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0 mt-1 text-zinc-400 group-hover:text-[#EC4899] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                  <span className="mt-auto pt-3.5 text-[10px] uppercase tracking-[0.2em] text-[#DB2777] dark:text-[#F472B6] font-medium">
                    {item.action}
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
