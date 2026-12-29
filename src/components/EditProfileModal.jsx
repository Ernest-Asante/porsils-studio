import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Loader2, Save, X } from 'lucide-react'
import { getOwnerAvatar, getOwnerFullName } from '../data/owners'
import { readAndCompressImage } from '../utils/imageUtils'
import { uploadImageToStorage } from '../utils/storage'

export default function EditProfileModal({ open, owner, onClose, onSave }) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [role, setRole] = useState('')
  const [pendingAvatar, setPendingAvatar] = useState('')
  const [previewAvatar, setPreviewAvatar] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!open || !owner) return
    setFirstName(owner.firstName || '')
    setLastName(owner.lastName || '')
    setRole(owner.role || '')
    setPendingAvatar('')
    setPreviewAvatar(owner.avatar || '')
    setError('')
    setBusy(false)
  }, [open, owner?.id])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, busy, onClose])

  if (!open || !owner) return null

  const handleChooseAvatar = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const dataUrl = await readAndCompressImage(file, { maxWidth: 320, quality: 0.84 })
      setPendingAvatar(dataUrl)
      setPreviewAvatar(dataUrl)
    } catch {
      setError('Could not read that image. Try another photo.')
    } finally {
      e.target.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (busy) return
    setError('')

    const cleanFirst = firstName.trim()
    const cleanLast = lastName.trim()
    const cleanRole = role.trim()
    if (!cleanFirst || !cleanLast) {
      setError('Enter your first and last name.')
      return
    }
    if (!cleanRole) {
      setError('Enter your title or role.')
      return
    }

    setBusy(true)
    try {
      let avatarUrl = String(owner.avatar || '')
      if (pendingAvatar) {
        avatarUrl = await uploadImageToStorage(pendingAvatar, 'avatars')
      } else if (avatarUrl && !avatarUrl.startsWith('https://firebasestorage.googleapis.com/')) {
        avatarUrl = ''
      }

      const result = await onSave?.({
        firstName: cleanFirst,
        lastName: cleanLast,
        role: cleanRole,
        avatar: avatarUrl,
      })
      if (!result?.ok) {
        setError(result?.error || 'Could not update profile.')
        return
      }
      onClose?.()
    } catch (err) {
      setError(err?.message || 'Could not update profile.')
    } finally {
      setBusy(false)
    }
  }

  const previewSrc =
    previewAvatar ||
    getOwnerAvatar({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      avatar: '',
    })
  const previewName =
    `${firstName.trim()} ${lastName.trim()}`.trim() || getOwnerFullName(owner)
  const previewRole = role.trim() || 'Co-Owner'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !busy && onClose?.()}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 dark:bg-black/85 p-3 sm:p-5 backdrop-blur-xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-[1.75rem] sm:rounded-[2rem] border border-zinc-900/15 dark:border-white/15 bg-white dark:bg-[#121216] shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => !busy && onClose?.()}
              aria-label="Close profile editor"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 bg-white/85 dark:bg-black/60 text-zinc-900 dark:text-white backdrop-blur-md hover:border-[#EC4899] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-5 sm:p-7">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#DB2777] dark:text-[#F472B6]">
                Staff Profile
              </p>
              <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-light text-zinc-950 dark:text-white">
                Edit <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Profile</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                Your updated name, photo and title will appear on every item you posted and on
                orders you attend.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Avatar */}
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-900/10 dark:border-white/10 bg-zinc-50/80 dark:bg-white/[0.03] px-4 py-5">
                  <div className="relative">
                    <img
                      src={previewSrc}
                      alt="Profile preview"
                      className="h-24 w-24 rounded-full object-cover border-2 border-[#EC4899]/60 shadow-lg"
                    />
                    <button
                      type="button"
                      onClick={() => !busy && fileInputRef.current?.click()}
                      aria-label="Change profile photo"
                      className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white shadow-lg hover:brightness-110 cursor-pointer disabled:opacity-60"
                      disabled={busy}
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="text-center">
                    <p className="font-serif text-lg text-zinc-950 dark:text-white leading-tight">
                      {previewName}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{previewRole}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => !busy && fileInputRef.current?.click()}
                    disabled={busy}
                    className="rounded-full border border-zinc-900/15 dark:border-white/15 px-4 py-1.5 text-[10px] uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer disabled:opacity-60"
                  >
                    {pendingAvatar ? 'Choose Another Photo' : 'Change Photo'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleChooseAvatar}
                  />
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 text-center">
                    {pendingAvatar
                      ? 'New photo ready — it uploads when you save.'
                      : 'JPG, PNG or WebP. Uploaded securely to Firebase Storage.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Title / Role *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Lead Stylist, Co-Owner"
                    className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                  />
                  <p className="mt-1.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                    Shown under your name on products and orders.
                  </p>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                    {error}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={busy}
                    className="rounded-full border border-zinc-900/15 dark:border-white/15 px-5 py-3 text-[11px] uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer disabled:opacity-60"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" /> Save Changes
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
