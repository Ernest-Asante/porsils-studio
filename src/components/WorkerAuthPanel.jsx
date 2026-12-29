import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Camera,
  Check,
  KeyRound,
  Loader2,
  Lock,
  Phone,
  ShieldCheck,
  Smartphone,
  UserPlus,
} from 'lucide-react'
import { getOwnerAvatar, getOwnerFullName } from '../data/owners'
import { readAndCompressImage } from '../utils/imageUtils'
import { uploadImageToStorage } from '../utils/storage'
import {
  hashPinClient,
  lookupWorkerOnBackend,
  normalizeGhanaPhoneClient,
  registerWorkerOnBackend,
  requestWorkerOtp,
  verifyWorkerOtp,
  verifyWorkerPinOnBackend,
} from '../utils/workerAuth'

function FourDigitPinInput({ value, onChange, label = '4-Digit PIN', autoFocus = false }) {
  const inputsRef = useRef([])
  const digits = [0, 1, 2, 3].map((i) => value[i] || '')

  const handleDigitChange = (index, rawVal) => {
    const clean = rawVal.replace(/\D/g, '')
    if (!clean) {
      const next = [...digits]
      next[index] = ''
      onChange(next.join(''))
      return
    }
    // Support pasting 4 digits at once
    if (clean.length > 1) {
      const merged = clean.slice(0, 4)
      onChange(merged)
      const nextIdx = Math.min(3, merged.length - 1)
      inputsRef.current[nextIdx]?.focus()
      return
    }
    const next = [...digits]
    next[index] = clean[0]
    onChange(next.join(''))
    if (index < 3) inputsRef.current[index + 1]?.focus()
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
  }

  return (
    <div>
      <label className="block text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 mb-2">
        {label}
      </label>
      <div className="flex items-center justify-center gap-3">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputsRef.current[idx] = el
            }}
            type="password"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus={autoFocus && idx === 0}
            maxLength={4}
            value={digit}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            aria-label={`PIN digit ${idx + 1}`}
            className="h-14 w-14 rounded-2xl border-2 border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/50 text-center font-mono text-2xl font-bold text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] focus:ring-2 focus:ring-[#EC4899]/25 transition"
          />
        ))}
      </div>
    </div>
  )
}

export default function WorkerAuthPanel({
  owners,
  rememberedWorker,
  registrationEnabled,
  onAuthSuccess,
  onRegisterWorker,
  onNotify,
}) {
  // Only expose 'register' tab if registrationEnabled === true
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const effectiveMode = registrationEnabled ? mode : 'login'

  // Login flow state:
  // If rememberedWorker exists in localStorage -> go straight to 'pin' step
  // Otherwise -> 'otp_phone' -> 'otp_code' -> 'new_device_pin'
  const [loginStep, setLoginStep] = useState(rememberedWorker ? 'pin' : 'otp_phone')
  const [loginPhone, setLoginPhone] = useState(rememberedWorker?.phone || '')
  const [loginOtpCode, setLoginOtpCode] = useState('')
  const [loginPin, setLoginPin] = useState('')
  const [verifiedLoginWorker, setVerifiedLoginWorker] = useState(rememberedWorker || null)
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState('')

  // Registration flow state
  const [regStep, setRegStep] = useState('details') // 'details' | 'otp'
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [role, setRole] = useState('Co-Owner')
  const [avatar, setAvatar] = useState('')
  const [regPin, setRegPin] = useState('')
  const [regConfirmPin, setRegConfirmPin] = useState('')
  const [regOtpCode, setRegOtpCode] = useState('')
  const [regBusy, setRegBusy] = useState(false)
  const [regError, setRegError] = useState('')
  const [avatarLoading, setAvatarLoading] = useState(false)
  const avatarInputRef = useRef(null)

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarLoading(true)
    try {
      const compressed = await readAndCompressImage(file, { maxWidth: 280, quality: 0.82 })
      const url = await uploadImageToStorage(compressed, 'avatars')
      setAvatar(url)
    } catch (err) {
      onNotify?.(err?.message || 'Could not upload that image.')
    } finally {
      setAvatarLoading(false)
      e.target.value = ''
    }
  }

  // ==================== LOGIN: STEP 1 (OTP for unknown device) ====================
  const handleSendLoginOtp = async (e) => {
    e.preventDefault()
    setLoginError('')
    if (!normalizeGhanaPhoneClient(loginPhone)) {
      setLoginError('Enter a valid Ghana phone number.')
      return
    }
    setLoginBusy(true)
    const result = await requestWorkerOtp(loginPhone, 'login_owner')
    setLoginBusy(false)

    if (!result.ok) {
      setLoginError(result.message || 'Could not send code.')
      return
    }
    setLoginOtpCode('')
    setLoginStep('otp_code')
    onNotify?.('Code sent by SMS.')
  }

  // ==================== LOGIN: STEP 2 (Verify OTP -> find worker) ====================
  const handleVerifyLoginOtp = async (e) => {
    e.preventDefault()
    setLoginError('')
    if (!/^\d{6}$/.test(loginOtpCode.trim())) {
      setLoginError('Enter the 6-digit code.')
      return
    }
    setLoginBusy(true)
    const verification = await verifyWorkerOtp(loginPhone, loginOtpCode, 'login_owner')
    if (!verification.ok) {
      setLoginBusy(false)
      setLoginError(verification.message || 'Invalid or expired code.')
      return
    }

    const normalized = normalizeGhanaPhoneClient(loginPhone)
    const backendWorker = await lookupWorkerOnBackend(
      loginPhone,
      verification.verificationToken
    )
    const localWorker = owners.find(
      (o) => normalizeGhanaPhoneClient(o.phone) === normalized
    )
    const matched = backendWorker || localWorker
    setLoginBusy(false)

    if (!matched) {
      setLoginError(
        registrationEnabled
          ? 'No account found. Register above.'
          : 'No account found for this number.'
      )
      return
    }

    setVerifiedLoginWorker(matched)
    setLoginPin('')
    setLoginStep('new_device_pin')
    onNotify?.(`Verified. Enter your PIN, ${matched.firstName}.`)
  }

  // ==================== LOGIN: STEP 3 (Compare 4-digit PIN) ====================
  const handleVerifyLoginPin = async (e) => {
    e.preventDefault()
    setLoginError('')
    if (!/^\d{4}$/.test(loginPin)) {
      setLoginError('Enter your 4-digit PIN.')
      return
    }
    const target = verifiedLoginWorker || rememberedWorker
    if (!target) {
      setLoginStep('otp_phone')
      return
    }

    setLoginBusy(true)

    // 1. Check backend salted scrypt hash if available
    const backendCheck = await verifyWorkerPinOnBackend(target.phone, loginPin)
    if (backendCheck.checked) {
      setLoginBusy(false)
      if (!backendCheck.valid) {
        setLoginError('Incorrect PIN.')
        setLoginPin('')
        return
      }
      const localPinHash = await hashPinClient(loginPin)
      const workerToSave = {
        ...target,
        ...(backendCheck.worker || {}),
        pinHash: localPinHash,
      }
      onAuthSuccess(workerToSave)
      return
    }

    // 2. Offline fallback for a worker already verified on this device: compare the local PIN hash
    const enteredHash = await hashPinClient(loginPin)
    const expectedHash = target.pinHash || owners.find((o) => o.id === target.id)?.pinHash
    setLoginBusy(false)

    if (!expectedHash) {
      // Legacy local profile without a PIN yet — reject gracefully and ask to re-register
      setLoginError('No PIN set for this account.')
      return
    }

    if (enteredHash !== expectedHash) {
      setLoginError('Incorrect PIN.')
      setLoginPin('')
      return
    }

    onAuthSuccess({ ...target, pinHash: expectedHash })
  }

  // ==================== REGISTER: STEP 1 (Validate & send Arkesel OTP) ====================
  const handleStartRegistration = async (e) => {
    e.preventDefault()
    setRegError('')

    if (!firstName.trim() || !lastName.trim() || !regPhone.trim()) {
      setRegError('Enter first name, last name and phone.')
      return
    }
    if (!normalizeGhanaPhoneClient(regPhone)) {
      setRegError('Enter a valid Ghana phone number.')
      return
    }
    if (!/^\d{4}$/.test(regPin)) {
      setRegError('Create a 4-digit PIN.')
      return
    }
    if (regPin !== regConfirmPin) {
      setRegError('PINs do not match.')
      return
    }

    setRegBusy(true)
    const result = await requestWorkerOtp(regPhone, 'register_owner')
    setRegBusy(false)

    if (!result.ok) {
      setRegError(result.message || 'Could not send code.')
      return
    }
    setRegOtpCode('')
    setRegStep('otp')
    onNotify?.('Code sent by SMS.')
  }

  // ==================== REGISTER: STEP 2 (Verify Arkesel OTP & create worker) ====================
  const handleCompleteRegistration = async (e) => {
    e.preventDefault()
    setRegError('')
    if (!/^\d{6}$/.test(regOtpCode.trim())) {
      setRegError('Enter the 6-digit code.')
      return
    }
    setRegBusy(true)

    const verification = await verifyWorkerOtp(regPhone, regOtpCode, 'register_owner')
    if (!verification.ok) {
      setRegBusy(false)
      setRegError(verification.message || 'Invalid or expired code.')
      return
    }

    const phoneNormalized = normalizeGhanaPhoneClient(regPhone)
    const localPinHash = await hashPinClient(regPin)

    const registration = await registerWorkerOnBackend({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: regPhone.trim(),
      role: role.trim() || 'Co-Owner',
      avatar,
      pin: regPin,
      verificationToken: verification.verificationToken || '',
    })

    if (!registration.ok || !registration.worker) {
      setRegBusy(false)
      setRegError(registration.error || 'Could not create account. Try again.')
      return
    }

    const backendWorker = registration.worker

    const newWorker = {
      id: backendWorker?.id || `owner-${phoneNormalized}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: regPhone.trim(),
      phoneNormalized,
      role: role.trim() || 'Co-Owner',
      avatar,
      pinHash: localPinHash,
      joinedAt: backendWorker?.joinedAt || new Date().toISOString().slice(0, 10),
      updatedAt: backendWorker?.updatedAt || new Date().toISOString(),
    }

    setRegBusy(false)
    onRegisterWorker(newWorker)
    onAuthSuccess(newWorker)
    onNotify?.(`Welcome, ${newWorker.firstName}`)
  }

  const displayTarget = verifiedLoginWorker || rememberedWorker

  return (
    <div className="mx-auto max-w-lg">
      {/* Subtle mode switcher ONLY when registration is enabled */}
      {registrationEnabled && (
        <div className="mb-5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs uppercase tracking-[0.12em] transition cursor-pointer ${
              effectiveMode === 'login'
                ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold'
                : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/50'
            }`}
          >
            <Lock className="h-3.5 w-3.5" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs uppercase tracking-[0.12em] transition cursor-pointer ${
              effectiveMode === 'register'
                ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold'
                : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/50'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" /> Register
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {effectiveMode === 'login' ? (
          <motion.div
            key={`login-${loginStep}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-panel rounded-[1.75rem] p-5 sm:p-7"
          >
            {/* LOGIN: Remembered device or OTP-verified worker -> 4-digit PIN */}
            {(loginStep === 'pin' || loginStep === 'new_device_pin') && displayTarget ? (
              <form onSubmit={handleVerifyLoginPin} className="space-y-5 text-center">
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <img
                      src={getOwnerAvatar(displayTarget)}
                      alt={getOwnerFullName(displayTarget)}
                      className="h-20 w-20 rounded-full object-cover border-2 border-[#EC4899]/60 shadow-lg"
                    />
                    <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#121216] border border-[#EC4899]/50 text-[#F472B6]">
                      <Lock className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <h2 className="mt-4 font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                    {getOwnerFullName(displayTarget)}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {displayTarget.role || 'Co-Owner'}
                    {displayTarget.phone ? ` · ${displayTarget.phone}` : ''}
                  </p>
                </div>

                <FourDigitPinInput
                  value={loginPin}
                  onChange={setLoginPin}
                  label="4-Digit PIN"
                />

                {loginError && (
                  <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {loginError}
                  </p>
                )}

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={loginBusy || loginPin.length !== 4}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer disabled:opacity-50"
                >
                  {loginBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Checking...
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" /> Unlock
                    </>
                  )}
                </motion.button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginError('')
                    setLoginPin('')
                    setLoginOtpCode('')
                    setLoginPhone('')
                    setVerifiedLoginWorker(null)
                    setLoginStep('otp_phone')
                  }}
                  className="text-[11px] text-zinc-500 dark:text-zinc-400 hover:text-[#DB2777] dark:hover:text-[#F472B6] underline underline-offset-4 cursor-pointer"
                >
                  Use another number
                </button>
              </form>
            ) : loginStep === 'otp_code' ? (
              /* LOGIN: Enter Arkesel OTP */
              <form onSubmit={handleVerifyLoginOtp} className="space-y-5">
                <div className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EC4899]/15 text-[#DB2777] dark:text-[#F472B6]">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h2 className="mt-3 font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                    Enter Code
                  </h2>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    6-digit code sent to <strong>{loginPhone}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={loginOtpCode}
                    onChange={(e) => setLoginOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full rounded-xl border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/45 px-4 py-3 text-center font-mono text-2xl tracking-[0.35em] text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                  />
                </div>

                {loginError && (
                  <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-60"
                >
                  {loginBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" /> Verify
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setLoginStep('otp_phone')}
                  className="block mx-auto text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Change number
                </button>
              </form>
            ) : (
              /* LOGIN: Device not recognized in localStorage -> Ask phone for Arkesel OTP */
              <form onSubmit={handleSendLoginOtp} className="space-y-5">
                <div className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EC4899]/15 text-[#DB2777] dark:text-[#F472B6]">
                    <Smartphone className="h-6 w-6" />
                  </div>
                  <h2 className="mt-3 font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                    Staff Sign In
                  </h2>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    Enter your registered phone number.
                  </p>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#DB2777] dark:text-[#F472B6]" />
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="024 412 8890"
                      className="w-full rounded-xl border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/45 pl-10 pr-4 py-3 text-base sm:text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>

                {loginError && (
                  <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-60"
                >
                  {loginBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" /> Send Code
                    </>
                  )}
                </button>

                {!registrationEnabled && (
                  <p className="text-center text-[11px] text-zinc-500 dark:text-zinc-500">
                    Registration is closed.
                  </p>
                )}
              </form>
            )}
          </motion.div>
        ) : (
          /* ==================== REGISTRATION FLOW (ONLY WHEN ENABLED) ==================== */
          <motion.div
            key={`register-${regStep}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-panel rounded-[1.75rem] p-5 sm:p-7"
          >
            {regStep === 'details' ? (
              <form onSubmit={handleStartRegistration} className="space-y-5">
                <div className="text-center">
                  <h2 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                    Create Account
                  </h2>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    Verify your phone with a one-time code.
                  </p>
                </div>

                {/* Profile Picture Upload */}
                <div className="flex flex-col items-center gap-2">
                  <div className="relative">
                    <img
                      src={avatar || getOwnerAvatar({ firstName, lastName, avatar: '' })}
                      alt="Profile preview"
                      className="h-20 w-20 rounded-full object-cover border-2 border-[#EC4899]/50"
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      aria-label="Upload profile picture"
                      className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#EC4899] to-[#F472B6] text-white shadow cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {avatarLoading ? 'Uploading...' : avatar ? 'Photo ready' : 'Add photo'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ama"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Mensah"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="024 000 0000"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1">
                      Role
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Co-Owner"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2.5 text-base sm:text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>

                <div className="pt-2 space-y-4 border-t border-zinc-900/[0.08] dark:border-white/[0.08]">
                  <FourDigitPinInput
                    value={regPin}
                    onChange={setRegPin}
                    label="Create 4-Digit PIN *"
                  />
                  <FourDigitPinInput
                    value={regConfirmPin}
                    onChange={setRegConfirmPin}
                    label="Confirm PIN *"
                  />
                </div>

                {regError && (
                  <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {regError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={regBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-60"
                >
                  {regBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" /> Send Code
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCompleteRegistration} className="space-y-5">
                <div className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EC4899]/15 text-[#DB2777] dark:text-[#F472B6]">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h2 className="mt-3 font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                    Verify Phone
                  </h2>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    6-digit code sent to <strong>{regPhone}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={regOtpCode}
                    onChange={(e) => setRegOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full rounded-xl border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-black/45 px-4 py-3 text-center font-mono text-2xl tracking-[0.35em] text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                  />
                </div>

                {regError && (
                  <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300">
                    {regError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={regBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer disabled:opacity-60"
                >
                  {regBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" /> Create Account
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setRegStep('details')}
                  className="block mx-auto text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Back
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
