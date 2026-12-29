import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Instagram,
  Mail,
  MapPin,
  Phone,
  ArrowRight,
  Check,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { normalizeGhanaPhoneClient } from '../utils/workerAuth'
import { subscribeToPrivateList } from '../utils/leadApi'

export default function Footer({ onNavigate }) {
  const [phone, setPhone] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [alreadySubscribed, setAlreadySubscribed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (submitting) return
    setError('')

    if (!normalizeGhanaPhoneClient(phone)) {
      setError('Enter a valid Ghana phone number (e.g. 024 412 8890).')
      return
    }

    setSubmitting(true)
    const result = await subscribeToPrivateList(phone)
    setSubmitting(false)

    if (!result.ok) {
      setError(result.error || 'Could not join the private list right now. Please try again.')
      return
    }

    setAlreadySubscribed(Boolean(result.alreadySubscribed))
    setSubscribed(true)
    setPhone('')
  }

  return (
    <footer className="relative z-10 border-t border-zinc-900/[0.08] dark:border-white/[0.08] bg-[#F6EEF2] dark:bg-[#08080A] pt-14 sm:pt-20 pb-10 sm:pb-12 px-4 sm:px-6 md:px-10 transition-colors">
      <div className="mx-auto max-w-7xl">
        {/* Newsletter Banner */}
        <div className="glass-panel rounded-[1.75rem] sm:rounded-[2.25rem] p-6 sm:p-8 md:p-12 mb-12 sm:mb-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8 overflow-hidden relative">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#EC4899]/16 blur-[100px] pointer-events-none" />
          <div className="relative z-10 max-w-xl">
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#DB2777] dark:text-[#F472B6]">
              Private Atelier List
            </span>
            <h3 className="mt-2 font-serif text-2xl sm:text-4xl md:text-5xl font-light text-zinc-950 dark:text-white leading-tight">
              First Access to Rare{' '}
              <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">
                Bead Drops
              </span>
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Seasonal crystal collections, limited slipper releases, and bridal
              fitting openings straight to your phone by SMS.
            </p>
          </div>

          <div className="relative z-10 w-full max-w-md">
            <form
              onSubmit={handleSubscribe}
              className="flex w-full flex-col sm:flex-row gap-2.5 sm:gap-3"
              noValidate
            >
              {subscribed ? (
                <div className="flex w-full items-center justify-center gap-2 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/12 px-5 py-3.5 text-center text-xs uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8]">
                  <Check className="h-4 w-4 shrink-0" />
                  {alreadySubscribed
                    ? 'You are already on the SMS list'
                    : 'Welcome to Porsils Studio — SMS drops unlocked'}
                </div>
              ) : (
                <>
                  <div className="relative flex-1">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#DB2777] dark:text-[#F472B6]" />
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value)
                        if (error) setError('')
                      }}
                      aria-label="Phone number for SMS bead drop alerts"
                      placeholder="Phone number (e.g. 024 412 8890)"
                      className="w-full rounded-full border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/50 py-3 sm:py-3.5 pl-11 pr-5 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 sm:px-7 py-3 sm:py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_10px_28px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer shrink-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Joining
                      </>
                    ) : (
                      <>
                        Join <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </motion.button>
                </>
              )}
            </form>
            {error && (
              <p
                role="alert"
                className="mt-2.5 flex items-start gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </p>
            )}
            <p className="mt-2.5 text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400">
              {subscribed
                ? 'You will receive an SMS whenever a new bead drop opens.'
                : 'We only text you when new bead drops open. Standard SMS rates may apply.'}
            </p>
          </div>
        </div>

        {/* Multi-column Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pb-10 sm:pb-14 border-b border-zinc-900/10 dark:border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[#EC4899]/45 bg-[#EC4899]/10">
                <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rotate-45 bg-gradient-to-tr from-[#EC4899] to-white" />
              </span>
              <span className="font-serif text-xl sm:text-2xl tracking-[0.08em] text-zinc-950 dark:text-white whitespace-nowrap">
                PORSILS <span className="text-[#DB2777] dark:text-[#F472B6]">STUDIO</span>
              </span>
            </div>
            <p className="mt-3.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-xs">
              Luxury bead house, hand embroidery studio, beaded footwear &
              accessories, and bespoke sewing atelier crafting luminous pieces
              for unforgettable occasions.
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              {[
                { icon: Instagram, label: 'Instagram' },
                { icon: Mail, label: 'Email' },
                { icon: Phone, label: 'Phone' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#top"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/60 hover:text-[#DB2777] dark:hover:text-[#FBCFE8] transition"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BE185D] dark:text-[#FBCFE8] mb-3.5 font-medium">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {[
                ['About Porsils Studio', '/#about'],
                ['Visit the Store', '/store'],
                ['Event Decoration', '/decoration'],
                ['Studio Feed', '/feed'],
                ['My Account', '/account'],
                ['Track Your Order', '/track'],
                ['Book Consultation', '/consultation'],
              ].map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault()
                        onNavigate(href)
                      }
                    }}
                    className="hover:text-zinc-950 dark:hover:text-white transition"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BE185D] dark:text-[#FBCFE8] mb-3.5 font-medium">
              Disciplines
            </h4>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>Seed, Bugle & Crystal Beads</li>
              <li>Hand-Embroidered Gowns</li>
              <li>Beaded Velvet Slippers</li>
              <li>Woven Evening Clutches</li>
              <li>Bridal & Gala Jewelry</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#BE185D] dark:text-[#FBCFE8] mb-3.5 font-medium">
              Atelier Studio
            </h4>
            <div className="space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#DB2777] dark:text-[#F472B6] shrink-0 mt-0.5" />
                <span>24 Rue de la Perle, Fashion Quarter · Worldwide Shipping</span>
              </p>
              <p className="text-xs text-zinc-500">
                Mon – Sat · 10:00 AM – 7:00 PM
                <br />
                Private Bridal Fittings by Appointment
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal — Staff login subtly tucked here */}
        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500 text-center">
          <span>© 2026 Porsils Studio. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <span className="tracking-[0.16em] uppercase text-[10px]">
              Hand-Beaded · Custom Sewn · Timeless
            </span>
            <a
              href="/owner"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault()
                  onNavigate('/owner')
                }
              }}
              aria-label="Staff Login"
              className="inline-flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase text-zinc-400/50 dark:text-zinc-600/70 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition-colors"
            >
              <Lock className="h-2.5 w-2.5" />
              Staff
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
