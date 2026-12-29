import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  ImagePlus,
  Images,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Store,
  Trash2,
  UserCheck,
  UserPlus,
  ShieldCheck,
  X,
  Eye,
} from 'lucide-react'
import { CATEGORIES, OCCASIONS } from '../data/catalog'
import { getOwnerAvatar, getOwnerFullName } from '../data/owners'
import { readAndCompressImage } from '../utils/imageUtils'
import { uploadImageToStorage } from '../utils/storage'
import { ORDER_STATUS_META, formatOrderTime } from '../utils/orderUtils'
import WorkerAuthPanel from './WorkerAuthPanel'
import EditProfileModal from './EditProfileModal'
import {
  OwnerLeadsPanel,
  OwnerPostsPanel,
  OwnerQuotationsPanel,
  OwnerTasksPanel,
  OwnerWalletPanel,
} from './OwnerExtrasPanels'

const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All')
const PRODUCT_OCCASIONS = OCCASIONS.filter((o) => o !== 'All Occasions')
const BADGE_OPTIONS = [
  'New Arrival',
  'Limited Edition',
  'Atelier Exclusive',
  'Signature Piece',
  'Made to Order',
]
const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'Custom Fit']
const MAX_IMAGES = 5

export default function OwnerStudioPage({
  owners,
  activeOwner,
  rememberedWorker,
  registrationEnabled,
  products,
  customProducts,
  orders = [],
  initialTab = 'upload',
  onAuthSuccess,
  onRegisterWorker,
  onUpdateProfile,
  onLockDashboard,
  onForgetDevice,
  onToggleRegistration,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onQuickView,
  onNavigate,
  onNotify,
}) {
  const validTabs = ['upload', 'orders', 'tasks', 'quotations', 'leads', 'posts', 'wallet']
  const [studioTab, setStudioTab] = useState(validTabs.includes(initialTab) ? initialTab : 'upload')
  const [profileOpen, setProfileOpen] = useState(false)

  useEffect(() => {
    if (validTabs.includes(initialTab)) setStudioTab(initialTab)
  }, [initialTab])

  useEffect(() => {
    if (!activeOwner) setProfileOpen(false)
  }, [activeOwner])

  const [orderSearch, setOrderSearch] = useState('')
  const [orderStatusFilter, setOrderStatusFilter] = useState('all')

  // Product upload / edit form state
  const [editingProductId, setEditingProductId] = useState(null)
  const [prodName, setProdName] = useState('')
  const [prodSubtitle, setProdSubtitle] = useState('')
  const [prodDepartment, setProdDepartment] = useState('fashion')
  const [prodCategory, setProdCategory] = useState('Embroidered Wear')
  const [prodOccasion, setProdOccasion] = useState('Celebration')
  const [prodType, setProdType] = useState('ready_made')
  const [prodPrice, setProdPrice] = useState('')
  const [prodDiscountPrice, setProdDiscountPrice] = useState('')
  const [prodStock, setProdStock] = useState('')
  const [prodSku, setProdSku] = useState('')
  const [prodUnit, setProdUnit] = useState('per piece')
  const [prodBadge, setProdBadge] = useState('New Arrival')
  const [prodGarmentType, setProdGarmentType] = useState('dress')
  const [prodAllowCustomSewing, setProdAllowCustomSewing] = useState(false)
  const [prodAllowBeadIntegration, setProdAllowBeadIntegration] = useState(false)
  const [prodAvailability, setProdAvailability] = useState('available')
  const [prodDescription, setProdDescription] = useState('')
  const [prodSizes, setProdSizes] = useState(['S', 'M', 'L', 'Custom Fit'])
  const [prodImages, setProdImages] = useState([])
  const [imagesLoading, setImagesLoading] = useState(false)
  const [publishBusy, setPublishBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const productImagesInputRef = useRef(null)

  const resetProductForm = () => {
    setEditingProductId(null)
    setProdName('')
    setProdSubtitle('')
    setProdDepartment('fashion')
    setProdCategory('Embroidered Wear')
    setProdOccasion('Celebration')
    setProdType('ready_made')
    setProdPrice('')
    setProdDiscountPrice('')
    setProdStock('')
    setProdSku('')
    setProdUnit('per piece')
    setProdBadge('New Arrival')
    setProdGarmentType('dress')
    setProdAllowCustomSewing(false)
    setProdAllowBeadIntegration(false)
    setProdAvailability('available')
    setProdDescription('')
    setProdSizes(['S', 'M', 'L', 'Custom Fit'])
    setProdImages([])
    setFormError('')
  }

  const startEditingProduct = (item) => {
    setEditingProductId(item.id)
    setProdName(item.name || '')
    setProdSubtitle(item.subtitle || '')
    setProdDepartment(item.department || 'fashion')
    setProdCategory(item.category || 'Embroidered Wear')
    setProdOccasion(item.occasion || 'Celebration')
    setProdType(item.productType || 'ready_made')
    setProdPrice(item.price !== undefined ? String(item.price) : '')
    setProdDiscountPrice(item.discountPrice ? String(item.discountPrice) : '')
    setProdStock(item.stock !== null && item.stock !== undefined ? String(item.stock) : '')
    setProdSku(item.sku || '')
    setProdUnit(item.unit || 'per piece')
    setProdBadge(item.badge || 'New Arrival')
    setProdGarmentType(item.garmentType || 'dress')
    setProdAllowCustomSewing(Boolean(item.allowCustomSewing))
    setProdAllowBeadIntegration(Boolean(item.allowBeadIntegration))
    setProdAvailability(item.availabilityStatus || 'available')
    setProdDescription(item.description || '')
    setProdSizes(Array.isArray(item.sizes) && item.sizes.length ? item.sizes : ['Custom Fit'])
    setProdImages(Array.isArray(item.images) && item.images.length ? item.images : item.image ? [item.image] : [])
    setFormError('')
    setStudioTab('upload')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleProductImagesSelect = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    const remaining = MAX_IMAGES - prodImages.length
    if (remaining <= 0) {
      onNotify?.(`Max ${MAX_IMAGES} photos.`)
      e.target.value = ''
      return
    }
    const slice = files.slice(0, remaining)
    setImagesLoading(true)
    setFormError('')
    try {
      const compressedResults = await Promise.allSettled(
        slice.map((file) => readAndCompressImage(file, { maxWidth: 960, quality: 0.78 }))
      )
      const compressed = compressedResults
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value)
      let failed = compressed.length !== compressedResults.length

      const uploadResults = await Promise.allSettled(
        compressed.map((dataUrl) => uploadImageToStorage(dataUrl, 'products'))
      )
      const uploadedUrls = uploadResults
        .filter((result) => result.status === 'fulfilled')
        .map((result) => result.value)
      if (uploadedUrls.length !== uploadResults.length) failed = true

      if (uploadedUrls.length > 0) {
        setProdImages((prev) => [...prev, ...uploadedUrls].slice(0, MAX_IMAGES))
      }
      if (failed) {
        setFormError('Could not upload one or more photos.')
      }
      if (files.length > remaining) {
        onNotify?.(`Max ${MAX_IMAGES} photos.`)
      }
    } finally {
      setImagesLoading(false)
      e.target.value = ''
    }
  }

  const handleSetCover = (idx) => {
    if (idx === 0) return
    setProdImages((prev) => {
      const next = [...prev]
      const [picked] = next.splice(idx, 1)
      next.unshift(picked)
      return next
    })
  }

  const handleRemoveImage = (idx) => {
    setProdImages((prev) => prev.filter((_, i) => i !== idx))
  }

  const toggleSize = (size) => {
    setProdSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    )
  }

  const handlePublishProduct = async (e) => {
    e.preventDefault()
    if (publishBusy || imagesLoading) return
    setFormError('')

    if (!activeOwner) {
      setFormError('Sign in first.')
      return
    }
    if (prodImages.length === 0) {
      setFormError('Add at least 1 photo.')
      return
    }
    if (!prodName.trim()) {
      setFormError('Enter a product name.')
      return
    }
    const numericPrice = Number(prodPrice)
    if (!prodPrice || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setFormError('Enter a valid price.')
      return
    }
    if (!prodDescription.trim()) {
      setFormError('Add a description.')
      return
    }

    const payload = {
      ...(editingProductId ? {} : { id: `custom-${Date.now()}` }),
      name: prodName.trim(),
      subtitle:
        prodSubtitle.trim() || `${prodCategory} piece hand-selected by Porsils Studio`,
      department: prodDepartment,
      category: prodCategory,
      occasion: prodOccasion,
      productType: prodType,
      price: Math.round(numericPrice * 100) / 100,
      discountPrice: prodDiscountPrice !== '' && Number(prodDiscountPrice) > 0 ? Math.round(Number(prodDiscountPrice) * 100) / 100 : null,
      stock: prodStock !== '' ? Math.max(0, Math.floor(Number(prodStock) || 0)) : null,
      sku: prodSku.trim(),
      unit: prodUnit.trim() || (prodType === 'made_to_order' ? 'made to measure' : 'per piece'),
      unitOfSale: prodUnit.trim() || 'piece',
      badge: prodBadge,
      availabilityStatus: prodAvailability,
      garmentType: prodDepartment === 'fashion' ? prodGarmentType : null,
      allowCustomSewing: prodDepartment === 'fashion' ? prodAllowCustomSewing : false,
      allowBeadIntegration: prodDepartment === 'fashion' ? prodAllowBeadIntegration : false,
      image: prodImages[0],
      images: prodImages,
      sizes: prodSizes.length > 0 ? prodSizes : ['Custom Fit'],
      colors: ['#EC4899', '#18181B', '#EAB308'],
      colorNames: ['Signature Finish', 'Obsidian', 'Gold Accent'],
      description: prodDescription.trim(),
      uses: [prodOccasion, prodCategory, 'Atelier Craft'],
      isCustom: true,
      postedAt: new Date().toISOString().slice(0, 10),
      postedBy: {
        id: activeOwner.id,
        firstName: activeOwner.firstName,
        lastName: activeOwner.lastName,
        fullName: getOwnerFullName(activeOwner),
        phone: activeOwner.phone,
        role: activeOwner.role,
        avatar: getOwnerAvatar(activeOwner),
      },
    }

    setPublishBusy(true)
    try {
      const result = editingProductId
        ? await onUpdateProduct?.(editingProductId, payload)
        : await onAddProduct(payload)
      if (!result?.ok) {
        setFormError(result?.error || 'Could not save product.')
        return
      }

      onNotify?.(editingProductId ? `Updated ${payload.name}` : `Published ${payload.name}`)
      resetProductForm()
    } finally {
      setPublishBusy(false)
    }
  }

  const getPostedCount = (ownerId) =>
    products.filter((p) => p.postedBy?.id === ownerId).length

  const previewOwner = activeOwner

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length
  const attendingOrdersCount = orders.filter((o) => o.status === 'in_progress').length
  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length

  const filteredOrders = orders.filter((order) => {
    const statusMatch =
      orderStatusFilter === 'all' || order.status === orderStatusFilter
    const q = orderSearch.trim().toLowerCase()
    const searchMatch =
      !q ||
      order.orderId?.toLowerCase().includes(q) ||
      order.customer?.name?.toLowerCase().includes(q) ||
      order.customer?.phone?.toLowerCase().includes(q) ||
      order.items?.some((item) => item.name?.toLowerCase().includes(q))
    return statusMatch && searchMatch
  })

  const handleCopyOrderId = async (orderId) => {
    try {
      await navigator.clipboard.writeText(orderId)
      onNotify?.(`Copied Order ID #${orderId}`)
    } catch {
      onNotify?.(`Order ID: ${orderId}`)
    }
  }

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 sm:pb-28 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 sm:mb-10">
          <button
            onClick={() => onNavigate('/store')}
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 hover:text-[#DB2777] dark:hover:text-[#F472B6] transition cursor-pointer mb-3 py-2 -mt-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Store
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#DB2777] dark:text-[#F472B6]">
                <Sparkles className="h-3.5 w-3.5" />
                Staff Workspace
              </span>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-light text-zinc-950 dark:text-white leading-[1.04]">
                Owner{' '}
                <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Studio</span>
              </h1>
            </div>
            <span className="self-start md:self-auto shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/35 bg-[#EC4899]/10 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Staff Only
            </span>
          </div>
        </div>

        {/* Active Owner Status Strip + Registration Gate Control */}
        {activeOwner && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-[1.5rem] sm:rounded-[1.85rem] p-4 sm:p-5 mb-6 sm:mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5">
              <img
                src={getOwnerAvatar(activeOwner)}
                alt={getOwnerFullName(activeOwner)}
                className="h-12 w-12 sm:h-14 sm:w-14 rounded-full object-cover border-2 border-[#EC4899]/60 shadow-md"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-lg sm:text-xl text-zinc-950 dark:text-white leading-none">
                    {getOwnerFullName(activeOwner)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EC4899]/15 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8]">
                    <UserCheck className="h-3 w-3" /> Unlocked
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                    {activeOwner.phone}
                  </span>
                  <span>·</span>
                  <span>{activeOwner.role}</span>
                  <span>·</span>
                  <span>{getPostedCount(activeOwner.id)} items</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/10 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899]/20 transition cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit Profile
              </button>

              {/* Toggle Staff Registration Open / Closed */}
              <button
                type="button"
                onClick={() => onToggleRegistration(!registrationEnabled)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition cursor-pointer ${
                  registrationEnabled
                    ? 'border-emerald-500/50 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                    : 'border-zinc-900/15 dark:border-white/15 bg-white/60 dark:bg-white/[0.03] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Registration {registrationEnabled ? 'Open' : 'Locked'}
              </button>

              <button
                type="button"
                onClick={onLockDashboard}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/15 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-800 dark:text-zinc-200 hover:border-[#EC4899] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" /> Lock
              </button>

              <button
                type="button"
                onClick={onForgetDevice}
                title="Sign out and forget this device"
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/15 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-400/50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" /> Forget Device
              </button>

              {activeOwner.role === 'super_admin' && (
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Super Admin
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Locked / Login / Registration View */}
        {!activeOwner && (
          <WorkerAuthPanel
            owners={owners}
            rememberedWorker={rememberedWorker}
            registrationEnabled={registrationEnabled}
            onAuthSuccess={onAuthSuccess}
            onRegisterWorker={onRegisterWorker}
            onNotify={onNotify}
          />
        )}

        {/* Studio Mode Tabs (Upload Product vs Customer Orders) */}
        {activeOwner && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStudioTab('upload')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition cursor-pointer ${
                studioTab === 'upload'
                  ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold shadow-[0_6px_22px_rgba(236,72,153,0.4)]'
                  : 'border border-zinc-900/12 dark:border-white/12 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]/50'
              }`}
            >
              <ImagePlus className="h-3.5 w-3.5" /> Upload
            </button>
            <button
              type="button"
              onClick={() => setStudioTab('orders')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition cursor-pointer ${
                studioTab === 'orders'
                  ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold shadow-[0_6px_22px_rgba(236,72,153,0.4)]'
                  : 'border border-zinc-900/12 dark:border-white/12 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]/50'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Orders
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  studioTab === 'orders'
                    ? 'bg-white/25 text-white'
                    : pendingOrdersCount > 0
                      ? 'bg-[#EC4899] text-white'
                      : 'bg-zinc-900/10 dark:bg-white/10 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                {orders.length}
              </span>
            </button>
            {[
              { id: 'tasks', label: 'Tasks' },
              { id: 'quotations', label: 'Quotations' },
              { id: 'leads', label: 'Consults & List' },
              { id: 'posts', label: 'Posts' },
              { id: 'wallet', label: 'Wallet' },
            ].map((extra) => (
              <button
                key={extra.id}
                type="button"
                onClick={() => setStudioTab(extra.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.16em] transition cursor-pointer ${
                  studioTab === extra.id
                    ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold shadow-[0_6px_22px_rgba(236,72,153,0.4)]'
                    : 'border border-zinc-900/12 dark:border-white/12 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899]/50'
                }`}
              >
                {extra.label}
              </button>
            ))}
          </div>
        )}

        {/* New Modular Department Panels */}
        {activeOwner && studioTab === 'tasks' && (
          <OwnerTasksPanel onNotify={onNotify} />
        )}
        {activeOwner && studioTab === 'quotations' && (
          <OwnerQuotationsPanel onNotify={onNotify} />
        )}
        {activeOwner && studioTab === 'leads' && (
          <OwnerLeadsPanel onNotify={onNotify} />
        )}
        {activeOwner && studioTab === 'posts' && (
          <OwnerPostsPanel owner={activeOwner} products={products} onNotify={onNotify} />
        )}
        {activeOwner && studioTab === 'wallet' && (
          <OwnerWalletPanel onNotify={onNotify} />
        )}

        {/* Customer Orders Inbox */}
        {activeOwner && studioTab === 'orders' && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: 'Total', value: orders.length, tone: 'text-zinc-950 dark:text-white' },
                { label: 'Pending', value: pendingOrdersCount, tone: 'text-amber-600 dark:text-amber-300' },
                { label: 'In Progress', value: attendingOrdersCount, tone: 'text-[#DB2777] dark:text-[#FBCFE8]' },
                { label: 'Completed', value: completedOrdersCount, tone: 'text-emerald-600 dark:text-emerald-300' },
              ].map((stat) => (
                <div key={stat.label} className="glass-panel rounded-2xl p-4">
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </span>
                  <span className={`mt-1 block font-serif text-3xl font-medium ${stat.tone}`}>
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Search & Status Filter */}
            <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#DB2777] dark:text-[#F472B6] pointer-events-none" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search orders..."
                  className="w-full rounded-full border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 pl-10 pr-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'in_progress', label: 'In Progress' },
                  { id: 'completed', label: 'Completed' },
                  { id: 'cancelled', label: 'Cancelled' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderStatusFilter(f.id)}
                    className={`rounded-full border px-3 py-1.5 text-[11px] transition cursor-pointer ${
                      orderStatusFilter === f.id
                        ? 'border-[#EC4899] bg-[#EC4899]/14 text-[#BE185D] dark:text-[#FBCFE8] font-medium'
                        : 'border-zinc-900/10 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/40'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Order Cards */}
            {filteredOrders.length === 0 ? (
              <div className="glass-panel rounded-3xl py-14 px-4 text-center">
                <p className="font-serif text-2xl text-zinc-950 dark:text-white">
                  No orders found.
                </p>
                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  New customer orders will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending
                  return (
                    <div
                      key={order.orderId}
                      className="glass-panel rounded-[1.75rem] p-5 sm:p-6 space-y-4"
                    >
                      {/* Top Row: Order ID, Status, Total */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-900/[0.08] dark:border-white/[0.08]">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleCopyOrderId(order.orderId)}
                            title="Click to copy Order ID"
                            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/12 dark:border-white/12 bg-white/80 dark:bg-black/45 px-3 py-1 font-mono text-sm font-semibold tracking-[0.08em] text-zinc-950 dark:text-white hover:border-[#EC4899] cursor-pointer"
                          >
                            #{order.orderId}
                            <Copy className="h-3 w-3 text-[#DB2777] dark:text-[#F472B6]" />
                          </button>

                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>

                          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                            <Clock className="h-3 w-3" />
                            {formatOrderTime(order.createdAt)}
                          </span>

                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                              order.paymentStatus === 'paid'
                                ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                : 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {order.paymentStatus === 'paid'
                              ? `Paid${order.payment?.mobileMoneyProvider ? ` · ${order.payment.mobileMoneyProvider.toUpperCase()}` : ''}`
                              : 'Unpaid'}
                          </span>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                            {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                          </span>
                          <span className="font-serif text-2xl sm:text-3xl font-medium text-zinc-950 dark:text-white">
                            GHS {Number(order.totalAmount || 0).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Customer Details */}
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1 text-xs sm:text-sm">
                          <p className="font-medium text-zinc-950 dark:text-white text-base">
                            {order.customer?.name}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-zinc-600 dark:text-zinc-400">
                            {order.customer?.phone && (
                              <a
                                href={`tel:${order.customer.phone.replace(/\s+/g, '')}`}
                                className="inline-flex items-center gap-1.5 text-[#DB2777] dark:text-[#F472B6] hover:underline"
                              >
                                <Phone className="h-3.5 w-3.5" />
                                {order.customer.phone}
                              </a>
                            )}
                            {order.customer?.address && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                                {order.customer.address}
                              </span>
                            )}
                          </div>
                          {order.customer?.note && (
                            <p className="mt-1 rounded-xl bg-zinc-900/[0.03] dark:bg-white/[0.03] px-3 py-2 text-xs italic text-zinc-600 dark:text-zinc-300">
                              &ldquo;{order.customer.note}&rdquo;
                            </p>
                          )}
                        </div>

                        {/* Attending Worker Badge */}
                        {order.attendedBy && (
                          <div className="shrink-0 flex items-center gap-2.5 rounded-2xl border border-[#EC4899]/30 bg-[#EC4899]/[0.06] px-3 py-2">
                            <img
                              src={getOwnerAvatar(order.attendedBy)}
                              alt={order.attendedBy.fullName}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                            <div>
                              <span className="block text-[9px] uppercase tracking-[0.18em] text-[#DB2777] dark:text-[#F472B6]">
                                Handled by
                              </span>
                              <span className="text-xs font-medium text-zinc-950 dark:text-white">
                                {order.attendedBy.fullName}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Ordered Items Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {order.items?.map((item, idx) => (
                          <div
                            key={`${order.orderId}-oi-${idx}`}
                            className="flex items-center gap-3 rounded-xl border border-zinc-900/[0.08] dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.025] p-2.5"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-14 w-12 rounded-lg object-cover shrink-0 bg-[#141418]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-serif text-base text-zinc-950 dark:text-white leading-tight truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                {item.qty} × ${item.price} · {item.selectedSize} · {item.selectedColor}
                              </p>
                              {item.postedBy?.fullName && (
                                <p className="text-[10px] text-[#DB2777] dark:text-[#F472B6] truncate">
                                  By {item.postedBy.fullName}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Worker Actions */}
                      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-zinc-900/[0.07] dark:border-white/[0.07]">
                        {order.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus?.(order.orderId, 'in_progress')}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white hover:brightness-110 cursor-pointer"
                          >
                            <UserCheck className="h-3.5 w-3.5" /> Start
                          </button>
                        )}
                        {(order.status === 'pending' || order.status === 'in_progress') && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus?.(order.orderId, 'completed')}
                            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/45 bg-emerald-500/12 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500 hover:text-white transition cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                          </button>
                        )}
                        {(order.status === 'pending' || order.status === 'in_progress') && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus?.(order.orderId, 'cancelled')}
                            className="rounded-full border border-zinc-900/15 dark:border-white/15 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 hover:border-rose-400 hover:text-rose-500 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        {(order.status === 'completed' || order.status === 'cancelled') && (
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus?.(order.orderId, 'pending')}
                            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/15 dark:border-white/15 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reopen
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Product Upload Studio (visible when signed in and on Upload tab) */}
        {activeOwner && studioTab === 'upload' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Upload Form */}
              <form
                onSubmit={handlePublishProduct}
                className="lg:col-span-8 glass-panel rounded-[1.75rem] p-5 sm:p-7 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                      {editingProductId ? 'Edit Product' : 'New Product'}
                    </h2>
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={resetProductForm}
                        className="rounded-full border border-zinc-900/15 dark:border-white/15 px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-300 cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-900/10 dark:border-white/10 bg-white/60 dark:bg-white/[0.04] px-3 py-1.5 text-[11px] text-zinc-700 dark:text-zinc-300">
                    <Images className="h-3.5 w-3.5 text-[#DB2777] dark:text-[#F472B6]" />
                    {prodImages.length} / {MAX_IMAGES}
                  </span>
                </div>

                {/* Multi-Image Upload Zone */}
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-2">
                    Photos * · First is cover
                  </label>
                  <input
                    ref={productImagesInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleProductImagesSelect}
                    className="hidden"
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {prodImages.map((src, idx) => (
                      <div
                        key={`upload-${idx}`}
                        className={`relative group aspect-[4/5] rounded-2xl overflow-hidden border-2 ${
                          idx === 0
                            ? 'border-[#EC4899]'
                            : 'border-zinc-900/12 dark:border-white/12'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Upload ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/35 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex flex-col justify-between p-1.5">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              aria-label="Remove image"
                              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-white hover:bg-rose-600 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetCover(idx)}
                              className="w-full rounded-full bg-white/95 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-900 cursor-pointer hover:bg-[#FBCFE8]"
                            >
                              Set Cover
                            </button>
                          )}
                        </div>
                        {idx === 0 && (
                          <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#EC4899] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white shadow">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}

                    {prodImages.length < MAX_IMAGES && (
                      <button
                        type="button"
                        onClick={() => productImagesInputRef.current?.click()}
                        className="aspect-[4/5] flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#EC4899]/40 bg-[#EC4899]/[0.04] text-[#BE185D] dark:text-[#FBCFE8] hover:border-[#EC4899] hover:bg-[#EC4899]/[0.08] transition cursor-pointer p-2 text-center"
                      >
                        <ImagePlus className="h-5 w-5" />
                        <span className="text-[10px] font-medium uppercase tracking-[0.12em]">
                          {imagesLoading ? 'Uploading...' : 'Add Photo'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Product Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="Emerald Kente Gown"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={prodSubtitle}
                      onChange={(e) => setProdSubtitle(e.target.value)}
                      placeholder="Hand-beaded crystal bodice"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Department *
                    </label>
                    <select
                      value={prodDepartment}
                      onChange={(e) => setProdDepartment(e.target.value)}
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] cursor-pointer"
                    >
                      <option value="fashion">Fashion &amp; Tailoring</option>
                      <option value="beads">Beads &amp; Accessories</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Product Type
                    </label>
                    <select
                      value={prodType}
                      onChange={(e) => setProdType(e.target.value)}
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] cursor-pointer"
                    >
                      <option value="ready_made">Ready-Made (Fixed Stock)</option>
                      <option value="customizable">Customizable</option>
                      <option value="made_to_order">Made to Order (Sewn on Order)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Category *
                    </label>
                    <input
                      list="owner-category-options"
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      placeholder="Dresses, Necklaces, Loose Beads..."
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                    <datalist id="owner-category-options">
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                      <option value="Dresses" />
                      <option value="Shirts" />
                      <option value="Trousers" />
                      <option value="Traditional Wear" />
                      <option value="Wedding Wear" />
                      <option value="Casual Wear" />
                      <option value="Necklaces" />
                      <option value="Bracelets" />
                      <option value="Waist Beads" />
                      <option value="Earrings" />
                      <option value="Bead Materials" />
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Occasion
                    </label>
                    <select
                      value={prodOccasion}
                      onChange={(e) => setProdOccasion(e.target.value)}
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] cursor-pointer"
                    >
                      {PRODUCT_OCCASIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {occ}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Price (GHS) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder="420"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Discount Price (Optional GHS)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={prodDiscountPrice}
                      onChange={(e) => setProdDiscountPrice(e.target.value)}
                      placeholder="380"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Stock Qty (Optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      placeholder="Leave blank if unlimited/custom"
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Unit of Sale / SKU
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={prodUnit}
                        onChange={(e) => setProdUnit(e.target.value)}
                        placeholder="per piece / pack"
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                      <input
                        type="text"
                        value={prodSku}
                        onChange={(e) => setProdSku(e.target.value)}
                        placeholder="SKU (optional)"
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-3 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Availability
                    </label>
                    <select
                      value={prodAvailability}
                      onChange={(e) => setProdAvailability(e.target.value)}
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                    >
                      <option value="available">Available</option>
                      <option value="low_stock">Low Stock</option>
                      <option value="made_to_order">Made to Order</option>
                      <option value="out_of_stock">Out of Stock</option>
                      <option value="hidden">Hidden (Draft)</option>
                    </select>
                  </div>

                  {prodDepartment === 'fashion' && (
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                        Garment Type (for Measurements)
                      </label>
                      <select
                        value={prodGarmentType}
                        onChange={(e) => setProdGarmentType(e.target.value)}
                        className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-4 py-2.5 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899]"
                      >
                        <option value="dress">Dress / Gown</option>
                        <option value="shirt">Shirt / Top / Corset</option>
                        <option value="trousers">Trousers / Pants</option>
                        <option value="skirt">Skirt / Wrapper</option>
                        <option value="traditional">Traditional / Kente</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  )}

                  {prodDepartment === 'fashion' && (
                    <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prodAllowCustomSewing}
                          onChange={(e) => setProdAllowCustomSewing(e.target.checked)}
                          className="accent-[#EC4899]"
                        />
                        Allow Custom Sewing &amp; Measurements
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prodAllowBeadIntegration}
                          onChange={(e) => setProdAllowBeadIntegration(e.target.checked)}
                          className="accent-[#EC4899]"
                        />
                        Allow Beadwork Integration (Beads Dept)
                      </label>
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Badge
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {BADGE_OPTIONS.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setProdBadge(b)}
                          className={`rounded-full border px-3 py-1 text-[11px] transition cursor-pointer ${
                            prodBadge === b
                              ? 'border-[#EC4899] bg-[#EC4899]/15 text-[#BE185D] dark:text-[#FBCFE8] font-medium'
                              : 'border-zinc-900/10 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-[#EC4899]/40'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Sizes
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_SIZES.map((sz) => {
                        const active = prodSizes.includes(sz)
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => toggleSize(sz)}
                            className={`rounded-xl border px-3 py-1.5 text-xs transition cursor-pointer ${
                              active
                                ? 'border-[#EC4899] bg-[#EC4899]/15 text-[#BE185D] dark:text-white font-medium'
                                : 'border-zinc-900/10 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-zinc-900/30'
                            }`}
                          >
                            {sz}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                      Description *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={prodDescription}
                      onChange={(e) => setProdDescription(e.target.value)}
                      placeholder="Fabric, beadwork, fit & details..."
                      className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-3 text-sm text-zinc-950 dark:text-white outline-none focus:border-[#EC4899] resize-y"
                    />
                  </div>
                </div>

                {formError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                    {formError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <img
                      src={getOwnerAvatar(activeOwner)}
                      alt={getOwnerFullName(activeOwner)}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                    <span>
                      Posting as <strong className="text-zinc-950 dark:text-white">{getOwnerFullName(activeOwner)}</strong>
                    </span>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={publishBusy || imagesLoading}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_12px_30px_-10px_rgba(236,72,153,0.6)] hover:brightness-110 cursor-pointer disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />{' '}
                    {publishBusy
                      ? 'Saving...'
                      : editingProductId
                        ? 'Save Changes'
                        : 'Publish'}
                  </motion.button>
                </div>
              </form>

              {/* Live Store Card Preview */}
              <div className="lg:col-span-4 space-y-4">
                <div className="sticky top-28 space-y-4">
                  <span className="block text-[10px] uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
                    Store Preview
                  </span>

                  <article className="glass-panel flex flex-col rounded-[1.85rem] overflow-hidden">
                    <div className="relative aspect-[4/5] bg-[#141418] overflow-hidden flex items-center justify-center">
                      {prodImages[0] ? (
                        <img
                          src={prodImages[0]}
                          alt="Cover preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="text-center px-6 text-zinc-500">
                          <Images className="h-10 w-10 mx-auto mb-2 opacity-50" />
                          <p className="text-xs">Add photos to preview</p>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/80 via-transparent to-black/20 pointer-events-none" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-[#FBCFE8] backdrop-blur-md">
                          {prodBadge}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] text-zinc-200 backdrop-blur-md">
                          <Star className="h-3 w-3 fill-[#F472B6] text-[#F472B6]" />
                          5.0
                        </span>
                      </div>

                      {prodImages.length > 1 && (
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] text-white backdrop-blur-md">
                          <Images className="h-3 w-3 text-[#F472B6]" />
                          {prodImages.length} photos
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex flex-col">
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                        <span>{prodCategory}</span>
                        <span className="text-[#DB2777] dark:text-[#F472B6]">
                          {prodOccasion}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-xl font-medium text-zinc-950 dark:text-white leading-snug">
                        {prodName || 'Product title'}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                        {prodSubtitle || 'Short subtitle'}
                      </p>

                      <div className="mt-3.5 pt-3 border-t border-zinc-900/[0.08] dark:border-white/[0.06] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={getOwnerAvatar(previewOwner)}
                            alt={getOwnerFullName(previewOwner)}
                            className="h-5 w-5 rounded-full object-cover shrink-0"
                          />
                          <span className="text-[11px] text-zinc-600 dark:text-zinc-400 truncate">
                            {getOwnerFullName(previewOwner)}
                          </span>
                        </div>
                        <span className="font-serif text-2xl font-medium text-zinc-950 dark:text-white shrink-0">
                          GHS {prodPrice || '0'}
                        </span>
                      </div>
                    </div>
                  </article>

                  <button
                    type="button"
                    onClick={() => onNavigate('/store')}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#EC4899]/45 bg-[#EC4899]/10 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#BE185D] dark:text-[#FBCFE8] hover:bg-[#EC4899] hover:text-white transition cursor-pointer"
                  >
                    <Store className="h-4 w-4" /> View Store ({products.length})
                  </button>
                </div>
              </div>
            </div>

            {/* Uploaded Products Manager */}
            <div className="glass-panel rounded-[1.75rem] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">
                  Your Products ({customProducts.length})
                </h2>
              </div>

              {customProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-900/15 dark:border-white/15 py-10 px-4 text-center">
                  <p className="font-serif text-xl text-zinc-950 dark:text-white">
                    No products yet.
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    Uploaded items will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customProducts.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 rounded-2xl border border-zinc-900/10 dark:border-white/10 bg-white/50 dark:bg-white/[0.025] p-3"
                    >
                      <div className="relative h-20 w-16 rounded-xl overflow-hidden shrink-0 bg-[#141418]">
                        <img
                          src={item.images?.[0] || item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                        {item.images?.length > 1 && (
                          <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] text-white">
                            {item.images.length}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] uppercase tracking-[0.16em] text-[#DB2777] dark:text-[#F472B6]">
                          {item.category}
                        </p>
                        <h3 className="font-serif text-lg text-zinc-950 dark:text-white truncate">
                          {item.name}
                        </h3>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-400">
                          <span className="font-semibold text-zinc-950 dark:text-white">
                            GHS {item.price}
                          </span>
                          <span>·</span>
                          <img
                            src={getOwnerAvatar(item.postedBy)}
                            alt={item.postedBy?.fullName || 'Owner'}
                            className="h-4 w-4 rounded-full object-cover"
                          />
                          <span className="truncate">
                            {item.postedBy?.fullName || 'Co-Owner'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditingProduct(item)}
                          aria-label={`Edit ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickView(item)}
                          aria-label={`Inspect ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 text-zinc-700 dark:text-zinc-300 hover:border-[#EC4899] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-900/15 dark:border-white/15 text-zinc-600 dark:text-zinc-400 hover:border-rose-500 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <EditProfileModal
        open={profileOpen}
        owner={activeOwner}
        onClose={() => setProfileOpen(false)}
        onSave={onUpdateProfile}
      />
    </div>
  )
}
