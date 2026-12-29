import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Sun, Moon, Store, User } from 'lucide-react'

export default function Navbar({
  cartCount,
  onOpenCart,
  theme,
  onToggleTheme,
  currentPath,
  onNavigate,
  isAuthenticated = false,
}) {
  const [scrolled, setScrolled] = useState(false)
  const isLight = theme === 'light'
  const isStore = currentPath.startsWith('/store')
  const isDecoration = currentPath.startsWith('/decoration')
  const isFeed = currentPath.startsWith('/feed')
  const isAccount = currentPath.startsWith('/account')
  const isConsultation = currentPath.startsWith('/consultation')
  const isTrack = currentPath.startsWith('/track')
  const isOwner = currentPath.startsWith('/owner')
  const isAdmin = currentPath.startsWith('/admin')
  const isAppRoute = isStore || isDecoration || isFeed || isAccount || isConsultation || isTrack || isOwner || isAdmin

  // App pages use a focused workspace nav; the homepage keeps its full marketing nav.
  const navItems = isAppRoute
    ? [
        { label: 'Store', href: '/store', active: isStore },
        { label: 'Decoration', href: '/decoration', active: isDecoration },
        { label: 'Feed', href: '/feed', active: isFeed },
        { label: 'Track', href: '/track', active: isTrack },
        { label: 'Consult', href: '/consultation', active: isConsultation },
      ]
    : [
        { label: 'Store', href: '/store', active: false },
        { label: 'Decoration', href: '/decoration', active: false },
        { label: 'Feed', href: '/feed', active: false },
        { label: 'Track', href: '/track', active: false },
        { label: 'Consult', href: '/consultation', active: false },
      ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLinkClick = (e, href) => {
    e.preventDefault()
    onNavigate(href)
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-2.5 px-2.5 sm:py-3 sm:px-4 md:px-8'
          : 'py-3 px-2.5 sm:py-5 sm:px-4 md:px-10'
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-1.5 sm:gap-2 rounded-full px-2.5 py-3 min-[390px]:px-3.5 sm:px-5 md:px-7 transition-all duration-500 ${
          scrolled
            ? 'bg-white/90 dark:bg-[#101014]/84 backdrop-blur-2xl border border-zinc-900/10 dark:border-white/10 shadow-[0_14px_45px_-20px_rgba(190,24,93,0.22)] dark:shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]'
            : 'bg-white/78 dark:bg-[#0A0A0C]/48 backdrop-blur-md border border-zinc-900/[0.08] dark:border-white/[0.06]'
        }`}
      >
        {/* Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="group flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0"
        >
          <motion.span
            whileHover={{ rotate: 45, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="relative flex h-7 w-7 min-[390px]:h-8 min-[390px]:w-8 shrink-0 items-center justify-center rounded-full border border-[#EC4899]/45 bg-gradient-to-br from-[#F472B6]/25 to-white dark:to-[#18181B]"
          >
            <span className="h-2.5 w-2.5 rotate-45 bg-gradient-to-tr from-[#EC4899] via-[#F472B6] to-[#FBCFE8] dark:to-white shadow-[0_0_10px_rgba(244,114,182,0.8)]" />
          </motion.span>
          <div className="leading-none">
            <span className="block font-serif text-[17px] min-[390px]:text-[19px] sm:text-[25px] md:text-[29px] font-semibold sm:font-medium tracking-[0.03em] min-[390px]:tracking-[0.06em] sm:tracking-[0.12em] text-zinc-900 dark:text-white whitespace-nowrap">
              PORSILS <span className="text-[#DB2777] dark:text-[#F472B6]">STUDIO</span>
            </span>
            <span className="hidden sm:block text-[9px] uppercase tracking-[0.32em] text-zinc-500 dark:text-zinc-400 mt-0.5">
              Beads & Couture Atelier
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className={`group relative text-xs uppercase tracking-[0.2em] transition-colors py-1 whitespace-nowrap ${
                item.active
                  ? 'text-[#DB2777] dark:text-[#F472B6] font-semibold'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 bottom-0 h-[1px] bg-gradient-to-r from-[#EC4899] to-[#F472B6] dark:to-white transition-all duration-300 ${
                  item.active ? 'w-full' : 'w-0 group-hover:w-full'
                }`}
              />
            </a>
          ))}
        </nav>

        {/* Right Actions — NO hamburger menu anywhere */}
        <div className="flex items-center gap-1.5 min-[390px]:gap-2 sm:gap-2.5 shrink-0">
          {/* Light / Dark Mode Toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onToggleTheme}
            aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            title={isLight ? 'Dark mode' : 'Light mode'}
            className="flex h-9 w-9 min-[390px]:h-10 min-[390px]:w-10 items-center justify-center rounded-full border border-zinc-900/12 dark:border-white/10 bg-zinc-900/[0.03] dark:bg-white/[0.03] text-zinc-700 dark:text-zinc-200 transition hover:border-[#EC4899]/55 hover:text-[#DB2777] dark:hover:text-[#FBCFE8] cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isLight ? (
                <motion.span
                  key="moon"
                  initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="h-4 w-4" />
                </motion.span>
              ) : (
                <motion.span
                  key="sun"
                  initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="h-4 w-4 text-[#FBCFE8]" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Unified Account Shortcut */}
          <motion.a
            whileTap={{ scale: 0.94 }}
            href="/account"
            onClick={(e) => handleLinkClick(e, '/account')}
            aria-label="Account"
            title="Account"
            className={`flex h-9 w-9 min-[390px]:h-10 min-[390px]:w-10 items-center justify-center rounded-full border transition cursor-pointer ${
              isAccount
                ? 'border-[#EC4899]/60 bg-[#EC4899]/15 text-[#DB2777] dark:text-[#F472B6]'
                : isAuthenticated
                  ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                  : 'border-zinc-900/12 dark:border-white/10 bg-zinc-900/[0.03] dark:bg-white/[0.03] text-zinc-700 dark:text-zinc-200 hover:border-[#EC4899]/55 hover:text-[#DB2777] dark:hover:text-[#FBCFE8]'
            }`}
          >
            <User className="h-4 w-4" />
          </motion.a>

          {/* Store pill on non-store app routes (never on homepage mobile) */}
          {isAppRoute && !isStore && (
            <motion.a
              whileTap={{ scale: 0.94 }}
              href="/store"
              onClick={(e) => handleLinkClick(e, '/store')}
              aria-label="Go to Store"
              title="Go to Store"
              className="inline-flex lg:hidden h-9 min-[390px]:h-10 items-center gap-1 sm:gap-1.5 rounded-full border border-[#EC4899]/40 bg-gradient-to-r from-[#EC4899]/16 to-[#F472B6]/10 dark:from-[#EC4899]/24 dark:to-[#18181B]/90 px-2.5 sm:px-4 text-[10px] sm:text-xs font-medium uppercase tracking-[0.14em] text-[#BE185D] dark:text-white transition hover:border-[#EC4899]/70 whitespace-nowrap"
            >
              <Store className="h-4 w-4 shrink-0 text-[#DB2777] dark:text-[#F472B6]" />
              <span className="hidden sm:inline">Store</span>
            </motion.a>
          )}

          {/* Bag Button on app pages (store, etc.) — never on the marketing homepage */}
          {isAppRoute && (isStore || cartCount > 0) && (
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={onOpenCart}
              aria-label={`Open bag (${cartCount} items)`}
              className="group relative flex h-9 min-[390px]:h-10 items-center gap-1 sm:gap-2 rounded-full border border-[#EC4899]/35 bg-gradient-to-r from-[#EC4899]/14 via-white/80 to-white/95 dark:from-[#EC4899]/20 dark:via-[#1C1C22]/80 dark:to-[#18181B]/90 px-2.5 sm:px-4 text-xs uppercase tracking-[0.16em] text-zinc-900 dark:text-white transition hover:border-[#EC4899]/70 hover:shadow-[0_0_22px_rgba(236,72,153,0.25)] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 text-[#DB2777] dark:text-[#F472B6] transition-transform group-hover:-translate-y-0.5" />
              <span className="hidden sm:inline">Bag</span>
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className={`flex h-4 min-w-[15px] sm:h-5 sm:min-w-[20px] items-center justify-center rounded-full px-0.5 sm:px-1 text-[8px] sm:text-[10px] font-semibold ${
                    cartCount > 0
                      ? 'bg-[#EC4899] text-white shadow-[0_0_10px_rgba(236,72,153,0.65)]'
                      : 'bg-zinc-900/10 dark:bg-white/10 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          )}
        </div>
      </div>
    </header>
  )
}
