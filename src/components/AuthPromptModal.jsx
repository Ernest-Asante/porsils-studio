import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  Loader2,
  Phone,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../utils/api'
import { requestWorkerOtp, verifyWorkerOtp } from '../utils/workerAuth'

function sanitizeLocalGhanaPhone(raw) {
  return String(raw || '').replace(/\D/g, '').slice(0, 10)
}

function isValidLocalGhanaPhone(raw) {
  return /^0\d{9}$/.test(String(raw || ''))
}

export default function AuthPromptModal({ onNotify }) {
  const { authModalOpen, authModalReason, closeAuthPrompt, completeLogin } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [step, setStep] = useState('form') // 'form' | 'otp'

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (authModalOpen) {
      setError('')
      setStep('form')
      setOtpCode('')
      setBusy(false)
    }
  }, [authModalOpen])

  const handleStartOtp = async (e) => {
    e.preventDefault()
    setError('')

    if (mode === 'register' && !fullName.trim()) {
      setError('Enter your full name.')
      return
    }
    if (!isValidLocalGhanaPhone(phone)) {
      setError('Phone number must be 10 digits and start with 0 (e.g. 0244128890).')
      return
    }

    const purpose = mode === 'register' ? 'register_customer' : 'login_customer'
    setBusy(true)
    const res = await requestWorkerOtp(phone, purpose)
    setBusy(false)
    if (!res.ok) {
      setError(res.message || 'Could not send verification code.')
      return
    }
    setOtpCode('')
    setStep('otp')
    onNotify?.('Verification code sent by SMS.')
  }

  const handleVerifyOtpAndFinish = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Enter the 6-digit SMS code.')
      return
    }

    const purpose = mode === 'register' ? 'register_customer' : 'login_customer'
    setBusy(true)
    const verify = await verifyWorkerOtp(phone, otpCode, purpose)
    if (!verify.ok) {
      setBusy(false)
      setError(verify.message || 'Invalid or expired code.')
      return
    }

    const endpoint = mode === 'register' ? '/api/auth/customer/register' : '/api/auth/customer/login'
    const payload =
      mode === 'register'
        ? {
            fullName: fullName.trim(),
            phone,
            verificationToken: verify.verificationToken,
          }
        : {
            phone,
            verificationToken: verify.verificationToken,
          }

    const res = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    setBusy(false)

    if (!res.ok) {
      setError(res.error || 'Could not complete authentication.')
      return
    }

    onNotify?.(
      mode === 'register'
        ? `Account created! Welcome, ${res.data.user.firstName || res.data.user.fullName}.`
        : `Welcome back, ${res.data.user.fullName}!`
    )
    completeLogin(res.data.user, res.data.token)
  }

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthPrompt}
          className="fixed inset-0 z-[110] flex items-start sm:items-center justify-center overflow-y-auto overscroll-contain bg-black/75 backdrop-blur-xl px-4 py-8 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-[2rem] border border-zinc-900/15 dark:border-white/15 bg-[#FCF7F9] dark:bg-[#121216] p-5 sm:p-7 shadow-2xl"
          >
            <button
              type="button"
              onClick={closeAuthPrompt}
              aria-label="Close sign in"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/35 bg-[#EC4899]/10 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-[#BE185D] dark:text-[#FBCFE8]">
                <Sparkles className="h-3 w-3" /> Porsils Account
              </span>
              <h2 className="mt-3 font-serif text-3xl font-light text-zinc-950 dark:text-white">
                {step === 'otp'
                  ? 'Verify Your Phone'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Sign In'}
              </h2>
              {authModalReason && step === 'form' && (
                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {authModalReason}
                </p>
              )}
            </div>

            {step === 'form' && (
              <div className="mt-5 grid grid-cols-2 gap-2 rounded-full border border-zinc-900/10 dark:border-white/10 p-1 bg-white/70 dark:bg-black/30">
                {[
                  { id: 'login', label: 'Sign In', icon: Phone },
                  { id: 'register', label: 'Register', icon: UserPlus },
                ].map((tab) => {
                  const Icon = tab.icon
                  const active = mode === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setMode(tab.id)
                        setError('')
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] uppercase tracking-[0.14em] transition cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold shadow'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            )}

            {step === 'otp' ? (
              <form onSubmit={handleVerifyOtpAndFinish} className="mt-6 space-y-4">
                <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
                  Enter the 6-digit SMS code sent to <strong>{phone}</strong>.
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full rounded-xl border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/45 px-4 py-3 text-center font-mono text-2xl tracking-[0.35em] text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                />
                {error && (
                  <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {busy ? 'Verifying...' : 'Verify & Continue'}
                </button>
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="block mx-auto text-[11px] text-zinc-500 underline underline-offset-4 cursor-pointer"
                >
                  Back
                </button>
              </form>
            ) : (
              <form onSubmit={handleStartOtp} className="mt-5 space-y-4">
                {mode === 'register' && (
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Akosua Mensah"
                      className="w-full rounded-xl border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/45 px-4 py-3 text-base sm:text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Phone Number * (10 digits, starts with 0)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#DB2777] dark:text-[#F472B6]" />
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      required
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(sanitizeLocalGhanaPhone(e.target.value))}
                      placeholder="0244128890"
                      className="w-full rounded-xl border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/45 pl-10 pr-4 py-3 text-base sm:text-sm font-mono tracking-[0.06em] text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                    We&apos;ll send a one-time SMS code to verify your number. No PIN needed.
                  </p>
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                  {busy ? 'Sending Code...' : 'Send Verification Code'}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
