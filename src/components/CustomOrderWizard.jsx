import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gem,
  ImagePlus,
  Loader2,
  Ruler,
  Scissors,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest, formatGHS } from '../utils/api'
import { readAndCompressImage } from '../utils/imageUtils'
import { uploadImageToStorage } from '../utils/storage'

const FALLBACK_SCHEMAS = {
  dress: {
    label: 'Dress / Gown',
    fields: [
      { key: 'bust', label: 'Bust', required: true, hint: 'Fullest part of chest' },
      { key: 'waist', label: 'Waist', required: true, hint: 'Narrowest part of torso' },
      { key: 'hips', label: 'Hips', required: true, hint: 'Fullest part of hips' },
      { key: 'shoulder', label: 'Shoulder Width', required: true, hint: 'Bone to bone' },
      { key: 'sleeveLength', label: 'Sleeve Length', required: false, hint: 'Shoulder to cuff' },
      { key: 'armCircumference', label: 'Arm Circumference', required: false, hint: 'Upper arm' },
      { key: 'dressLength', label: 'Dress Length', required: true, hint: 'Shoulder to hem' },
      { key: 'neckCircumference', label: 'Neck Circumference', required: false, hint: 'Base of neck' },
    ],
  },
  shirt: {
    label: 'Shirt / Top / Corset',
    fields: [
      { key: 'bust', label: 'Bust / Chest', required: true, hint: 'Fullest part of chest' },
      { key: 'waist', label: 'Waist', required: true, hint: 'Natural waistline' },
      { key: 'shoulder', label: 'Shoulder Width', required: true, hint: 'Bone to bone' },
      { key: 'sleeveLength', label: 'Sleeve Length', required: true, hint: 'Shoulder to cuff' },
      { key: 'topLength', label: 'Top Length', required: true, hint: 'Shoulder to hem' },
    ],
  },
  trousers: {
    label: 'Trousers / Pants',
    fields: [
      { key: 'waist', label: 'Waist', required: true, hint: 'Where waistband sits' },
      { key: 'hips', label: 'Hips', required: true, hint: 'Fullest part of hips' },
      { key: 'trouserLength', label: 'Trouser Length', required: true, hint: 'Waist to hem' },
      { key: 'inseam', label: 'Inseam', required: true, hint: 'Inner thigh to ankle' },
    ],
  },
  traditional: {
    label: 'Traditional / Kente',
    fields: [
      { key: 'bust', label: 'Bust', required: true, hint: 'Fullest part of chest' },
      { key: 'waist', label: 'Waist', required: true, hint: 'Natural waistline' },
      { key: 'hips', label: 'Hips', required: true, hint: 'Fullest part of hips' },
      { key: 'shoulder', label: 'Shoulder Width', required: true, hint: 'Bone to bone' },
      { key: 'dressLength', label: 'Full / Skirt Length', required: true, hint: 'Desired length' },
      { key: 'topLength', label: 'Top Length', required: false, hint: 'Shoulder to hem' },
    ],
  },
}

export default function CustomOrderWizard({
  product,
  beadProducts = [],
  onClose,
  onAddCustomizedToCart,
  onNotify,
}) {
  const { user, requireAuthAction } = useAuth()
  const [step, setStep] = useState(1) // 1: options, 2: measurements, 3: bead integration, 4: review
  const [schemas, setSchemas] = useState(FALLBACK_SCHEMAS)
  const [savedProfiles, setSavedProfiles] = useState([])

  // Step 1: Sewing options
  const [fabricOption, setFabricOption] = useState('')
  const [preferredColor, setPreferredColor] = useState(product?.colorNames?.[0] || '')
  const [designModifications, setDesignModifications] = useState('')
  const [instructions, setInstructions] = useState('')
  const [referenceImages, setReferenceImages] = useState([])
  const [uploadingRef, setUploadingRef] = useState(false)

  // Step 2: Measurements
  const [garmentType, setGarmentType] = useState(product?.garmentType || 'dress')
  const [unit, setUnit] = useState('in')
  const [measurements, setMeasurements] = useState({})
  const [sheetUrl, setSheetUrl] = useState('')
  const [profileLabel, setProfileLabel] = useState('')
  const [saveProfile, setSaveProfile] = useState(true)
  const [uploadingSheet, setUploadingSheet] = useState(false)

  // Step 3: Bead integration
  const [includeBeads, setIncludeBeads] = useState(false)
  const [selectedBeadIds, setSelectedBeadIds] = useState([])
  const [beadPlacementNotes, setBeadPlacementNotes] = useState('')
  const [beadPreferredStyle, setBeadPreferredStyle] = useState('')
  const [beadColors, setBeadColors] = useState('')
  const [beadRefImages, setBeadRefImages] = useState([])
  const [uploadingBeadRef, setUploadingBeadRef] = useState(false)

  const [error, setError] = useState('')
  const refInputRef = useRef(null)
  const sheetInputRef = useRef(null)
  const beadRefInputRef = useRef(null)

  useEffect(() => {
    apiRequest('/api/measurements/schemas').then((res) => {
      if (res.ok && res.data?.schemas) setSchemas(res.data.schemas)
    })
  }, [])

  useEffect(() => {
    if (!user) return
    apiRequest('/api/measurements').then((res) => {
      if (res.ok && Array.isArray(res.data?.profiles)) setSavedProfiles(res.data.profiles)
    })
  }, [user])

  const activeSchema = useMemo(
    () => schemas[garmentType] || schemas.dress || FALLBACK_SCHEMAS.dress,
    [schemas, garmentType]
  )

  const selectedBeads = useMemo(
    () => beadProducts.filter((b) => selectedBeadIds.includes(b.id)),
    [beadProducts, selectedBeadIds]
  )

  const beadAddOnTotal = useMemo(
    () =>
      selectedBeads.reduce((sum, b) => {
        const p = b.discountPrice > 0 && b.discountPrice < b.price ? b.discountPrice : b.price
        return sum + (Number(p) || 0)
      }, 0),
    [selectedBeads]
  )

  const basePrice =
    product?.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : Number(product?.price) || 0
  const grandTotal = basePrice + (includeBeads ? beadAddOnTotal : 0)

  const handleUploadImage = async (e, folder, onSuccess, setBusy) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    requireAuthAction('Sign in to upload reference or measurement images', async () => {
      setBusy(true)
      setError('')
      try {
        const dataUrl = await readAndCompressImage(file, { maxWidth: 1000, quality: 0.8 })
        const url = await uploadImageToStorage(dataUrl, folder)
        onSuccess(url)
      } catch (err) {
        setError(err?.message || 'Upload failed.')
      } finally {
        setBusy(false)
      }
    })
  }

  const applySavedProfile = (profile) => {
    setGarmentType(profile.garmentType || garmentType)
    setUnit(profile.unit === 'cm' ? 'cm' : 'in')
    setMeasurements(profile.values || {})
    setSheetUrl(profile.sheetUrl || '')
    setProfileLabel(profile.label || '')
    onNotify?.(`Loaded measurement profile "${profile.label}"`)
  }

  const toggleBead = (beadId) => {
    setSelectedBeadIds((prev) =>
      prev.includes(beadId) ? prev.filter((id) => id !== beadId) : [...prev, beadId]
    )
  }

  const handleConfirm = async () => {
    setError('')
    requireAuthAction('Sign in to save your custom sewing request and add it to your bag', async () => {
      // Save reusable measurement profile if requested
      if (saveProfile && Object.keys(measurements).length > 0) {
        await apiRequest('/api/measurements', {
          method: 'POST',
          body: JSON.stringify({
            label: profileLabel.trim() || `${product.name} (${garmentType})`,
            garmentType,
            unit,
            values: measurements,
            sheetUrl,
          }),
        }).catch(() => {})
      }

      const customization = {
        customSewing: true,
        fabricOption: fabricOption.trim(),
        preferredColors: preferredColor ? [preferredColor] : [],
        designModifications: designModifications.trim(),
        instructions: instructions.trim(),
        referenceImages,
        measurements: {
          garmentType,
          unit,
          values: measurements,
          sheetUrl,
          label: profileLabel.trim() || activeSchema.label,
        },
        beadIntegration: includeBeads
          ? {
              enabled: true,
              selectedBeadProducts: selectedBeads.map((b) => ({
                productId: b.id,
                name: b.name,
                price: b.discountPrice > 0 && b.discountPrice < b.price ? b.discountPrice : b.price,
                qty: 1,
                image: b.images?.[0] || b.image || '',
                ownerId: b.ownerId || '',
              })),
              referenceImages: beadRefImages,
              placementNotes: beadPlacementNotes.trim(),
              preferredColors: beadColors
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
              preferredStyle: beadPreferredStyle.trim(),
              addOnPrice: beadAddOnTotal,
            }
          : { enabled: false },
      }

      onAddCustomizedToCart({
        ...product,
        price: basePrice,
        selectedSize: 'Custom Fit',
        selectedColor: preferredColor || product.colorNames?.[0] || 'Custom',
        customization,
        beadAddOnTotal: includeBeads ? beadAddOnTotal : 0,
      })
      onClose()
    })
  }

  if (!product) return null

  const steps = [
    { id: 1, label: 'Design', icon: Scissors },
    { id: 2, label: 'Measurements', icon: Ruler },
    { id: 3, label: 'Beadwork', icon: Gem },
    { id: 4, label: 'Review', icon: Check },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[105] flex items-center justify-center bg-black/80 backdrop-blur-xl p-3 sm:p-5"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col w-full max-w-3xl max-h-[92vh] rounded-[2rem] border border-zinc-900/15 dark:border-white/15 bg-[#FCF7F9] dark:bg-[#121216] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-900/10 dark:border-white/10 p-5 sm:p-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#DB2777] dark:text-[#F472B6]">
              <Sparkles className="h-3.5 w-3.5" /> Custom Sewing Studio
            </span>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white leading-tight">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customizer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-1.5 border-b border-zinc-900/[0.07] dark:border-white/[0.07] bg-white/50 dark:bg-black/25 px-4 sm:px-6 py-3">
          {steps.map((s) => {
            const Icon = s.icon
            const active = step === s.id
            const done = step > s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 px-2 text-[10px] sm:text-[11px] uppercase tracking-[0.12em] transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold'
                    : done
                      ? 'bg-[#EC4899]/15 text-[#BE185D] dark:text-[#FBCFE8]'
                      : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            )
          })}
        </div>

        {/* Step Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5">
                      Preferred Color / Palette
                    </label>
                    <input
                      type="text"
                      value={preferredColor}
                      onChange={(e) => setPreferredColor(e.target.value)}
                      placeholder="e.g. Royal Gold & Obsidian"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5">
                      Fabric Preference (Optional)
                    </label>
                    <input
                      type="text"
                      value={fabricOption}
                      onChange={(e) => setFabricOption(e.target.value)}
                      placeholder="e.g. Satin, Kente, Silk, Lace"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5">
                    Design Modifications (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={designModifications}
                    onChange={(e) => setDesignModifications(e.target.value)}
                    placeholder="Neckline changes, slit height, sleeve style, train length..."
                    className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5">
                    Additional Tailoring Notes
                  </label>
                  <textarea
                    rows={2}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Event date, fitting preferences, comfort notes..."
                    className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">
                    Reference / Inspiration Photos (Optional)
                  </label>
                  <input
                    ref={refInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(
                        e,
                        'references',
                        (url) => setReferenceImages((prev) => [...prev, url].slice(0, 5)),
                        setUploadingRef
                      )
                    }
                  />
                  <div className="flex flex-wrap gap-2.5">
                    {referenceImages.map((url, idx) => (
                      <div key={url} className="relative h-20 w-20 rounded-xl overflow-hidden border border-white/15">
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setReferenceImages((p) => p.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => refInputRef.current?.click()}
                      disabled={uploadingRef}
                      className="flex h-20 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#EC4899]/40 bg-[#EC4899]/[0.04] text-[10px] text-[#BE185D] dark:text-[#FBCFE8] cursor-pointer"
                    >
                      {uploadingRef ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                      <span>{uploadingRef ? 'Uploading' : 'Add Photo'}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                {savedProfiles.length > 0 && (
                  <div className="rounded-2xl border border-[#EC4899]/30 bg-[#EC4899]/[0.06] p-3.5">
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-[#BE185D] dark:text-[#FBCFE8] mb-2">
                      Reuse Saved Measurements
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {savedProfiles.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => applySavedProfile(p)}
                          className="rounded-full border border-[#EC4899]/40 bg-white dark:bg-black/40 px-3.5 py-1.5 text-xs text-zinc-900 dark:text-white hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
                        >
                          {p.label} ({p.unit})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
                      Garment Type
                    </label>
                    <select
                      value={garmentType}
                      onChange={(e) => setGarmentType(e.target.value)}
                      className="rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-3.5 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    >
                      {Object.entries(schemas).map(([k, s]) => (
                        <option key={k} value={k}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
                      Unit
                    </label>
                    <div className="inline-flex rounded-full border border-zinc-900/12 dark:border-white/12 p-1 bg-white dark:bg-black/40">
                      {['in', 'cm'].map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setUnit(u)}
                          className={`rounded-full px-4 py-1 text-xs uppercase cursor-pointer ${
                            unit === u ? 'bg-[#EC4899] text-white font-semibold' : 'text-zinc-500'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activeSchema.fields.map((field) => (
                    <div key={field.key}>
                      <label className="block text-[10px] uppercase tracking-[0.15em] text-zinc-500 mb-1">
                        {field.label} ({unit}){field.required ? ' *' : ''}
                      </label>
                      <input
                        type="number"
                        step="0.25"
                        min="0"
                        value={measurements[field.key] ?? ''}
                        onChange={(e) =>
                          setMeasurements((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.hint}
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                  ))}
                </div>

                {/* Upload measurement sheet option */}
                <div className="rounded-2xl border border-zinc-900/10 dark:border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-zinc-950 dark:text-white">
                      Already have a measurement sheet?
                    </p>
                    <p className="text-[11px] text-zinc-500">Upload a clear photo instead of typing every field.</p>
                  </div>
                  <input
                    ref={sheetInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(e, 'measurements', (url) => setSheetUrl(url), setUploadingSheet)
                    }
                  />
                  <button
                    type="button"
                    onClick={() => sheetInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-4 py-2 text-[11px] font-medium text-[#BE185D] dark:text-[#FBCFE8] cursor-pointer"
                  >
                    {uploadingSheet ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                    {sheetUrl ? 'Sheet Uploaded ✓' : 'Upload Sheet'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveProfile}
                      onChange={(e) => setSaveProfile(e.target.checked)}
                      className="accent-[#EC4899]"
                    />
                    Save to my measurement profiles
                  </label>
                  {saveProfile && (
                    <input
                      type="text"
                      value={profileLabel}
                      onChange={(e) => setProfileLabel(e.target.value)}
                      placeholder="Profile name (e.g. Wedding Gown)"
                      className="flex-1 min-w-[180px] rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3 py-1.5 text-xs text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  )}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIncludeBeads(false)}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                      !includeBeads
                        ? 'border-[#EC4899] bg-[#EC4899]/12'
                        : 'border-zinc-900/12 dark:border-white/12 bg-white/50 dark:bg-white/[0.02]'
                    }`}
                  >
                    <Scissors className="h-5 w-5 text-[#DB2777] dark:text-[#F472B6]" />
                    <h3 className="mt-2 font-serif text-xl text-zinc-950 dark:text-white">
                      Sewing Only
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      Tailored by our Fashion & Tailoring department.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIncludeBeads(true)}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                      includeBeads
                        ? 'border-[#EC4899] bg-[#EC4899]/12'
                        : 'border-zinc-900/12 dark:border-white/12 bg-white/50 dark:bg-white/[0.02]'
                    }`}
                  >
                    <Gem className="h-5 w-5 text-[#DB2777] dark:text-[#F472B6]" />
                    <h3 className="mt-2 font-serif text-xl text-zinc-950 dark:text-white">
                      Sewing + Bead Integration
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      Fashion & Beads collaborate on one unified order.
                    </p>
                  </button>
                </div>

                {includeBeads && (
                  <div className="space-y-4 pt-2 border-t border-zinc-900/[0.08] dark:border-white/[0.08]">
                    {beadProducts.length > 0 && (
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">
                          Select Bead Design / Materials (Optional)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto pr-1">
                          {beadProducts.map((b) => {
                            const selected = selectedBeadIds.includes(b.id)
                            const bPrice = b.discountPrice > 0 && b.discountPrice < b.price ? b.discountPrice : b.price
                            return (
                              <button
                                key={b.id}
                                type="button"
                                onClick={() => toggleBead(b.id)}
                                className={`flex items-center gap-2 rounded-xl border p-2 text-left transition cursor-pointer ${
                                  selected
                                    ? 'border-[#EC4899] bg-[#EC4899]/15'
                                    : 'border-zinc-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.02]'
                                }`}
                              >
                                <img
                                  src={b.images?.[0] || b.image}
                                  alt={b.name}
                                  className="h-10 w-10 rounded-lg object-cover shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-[11px] font-medium text-zinc-950 dark:text-white truncate">
                                    {b.name}
                                  </p>
                                  <p className="text-[10px] text-[#DB2777] dark:text-[#F472B6]">
                                    +{formatGHS(bPrice)}
                                  </p>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
                          Preferred Bead Colors
                        </label>
                        <input
                          type="text"
                          value={beadColors}
                          onChange={(e) => setBeadColors(e.target.value)}
                          placeholder="Gold, Pearl White, Rose"
                          className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
                          Bead Style
                        </label>
                        <input
                          type="text"
                          value={beadPreferredStyle}
                          onChange={(e) => setBeadPreferredStyle(e.target.value)}
                          placeholder="Floral, geometric, cascading rain..."
                          className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">
                        Where Should Beads Be Placed?
                      </label>
                      <textarea
                        rows={2}
                        value={beadPlacementNotes}
                        onChange={(e) => setBeadPlacementNotes(e.target.value)}
                        placeholder="e.g. Sweetheart bodice, shoulder straps, waist belt, and cuff edges..."
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3.5 py-2 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] resize-none"
                      />
                    </div>

                    <div>
                      <input
                        ref={beadRefInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadImage(
                            e,
                            'references',
                            (url) => setBeadRefImages((p) => [...p, url].slice(0, 4)),
                            setUploadingBeadRef
                          )
                        }
                      />
                      <button
                        type="button"
                        onClick={() => beadRefInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-4 py-2 text-[11px] font-medium text-[#BE185D] dark:text-[#FBCFE8] cursor-pointer"
                      >
                        {uploadingBeadRef ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                        Upload Bead Reference ({beadRefImages.length}/4)
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                className="space-y-4"
              >
                <div className="rounded-2xl border border-zinc-900/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] p-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">Garment Base Price</span>
                    <span className="font-medium text-zinc-950 dark:text-white">{formatGHS(basePrice)}</span>
                  </div>
                  {includeBeads && (
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-600 dark:text-zinc-400">
                        Bead Integration ({selectedBeads.length} selected)
                      </span>
                      <span className="font-medium text-[#DB2777] dark:text-[#F472B6]">
                        +{formatGHS(beadAddOnTotal)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-zinc-900/10 dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.16em] text-zinc-500">Estimated Total</span>
                    <span className="font-serif text-2xl text-zinc-950 dark:text-white">{formatGHS(grandTotal)}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#EC4899]/30 bg-[#EC4899]/[0.06] p-4 text-xs space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  <p className="font-semibold text-[#BE185D] dark:text-[#FBCFE8] uppercase tracking-[0.14em] text-[10px]">
                    Departments Assigned
                  </p>
                  <p>• <strong>Fashion & Tailoring:</strong> Sewing & fitting ({activeSchema.label}, {Object.keys(measurements).length} measurements entered{sheetUrl ? ' + sheet uploaded' : ''})</p>
                  {includeBeads && (
                    <p>• <strong>Beads & Accessories:</strong> Integrated beadwork linked to this same parent order.</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}
        </div>

        {/* Footer Nav */}
        <div className="flex items-center justify-between gap-3 border-t border-zinc-900/10 dark:border-white/10 bg-white dark:bg-[#0E0E12] p-4 sm:px-6">
          <button
            type="button"
            onClick={() => (step === 1 ? onClose() : setStep((s) => s - 1))}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/15 px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {step === 1 ? 'Cancel' : 'Back'}
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white cursor-pointer"
            >
              Next <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_8px_24px_rgba(236,72,153,0.45)] cursor-pointer"
            >
              <Check className="h-4 w-4" /> Add Custom Order · {formatGHS(grandTotal)}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
