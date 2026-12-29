import { useState, useCallback, useEffect, useMemo } from 'react'
import { MotionConfig, AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import AmbientBackdrop from './components/AmbientBackdrop'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import ImpactSection from './components/ImpactSection'
import MarqueeStrip from './components/MarqueeStrip'
import AboutSection from './components/AboutSection'
import FeaturedShowcase from './components/FeaturedShowcase'
import CraftShowcase from './components/CraftShowcase'
import TestimonialsSection from './components/TestimonialsSection'
import LookbookSection from './components/LookbookSection'
import FaqSection from './components/FaqSection'
import StorePage from './components/StorePage'
import ConsultationPage from './components/ConsultationPage'
import OwnerStudioPage from './components/OwnerStudioPage'
import TrackOrderPage from './components/TrackOrderPage'
import DecorationPage from './components/DecorationPage'
import FeedPage from './components/FeedPage'
import CustomerDashboardPage from './components/CustomerDashboardPage'
import AdminDashboardPage from './components/AdminDashboardPage'
import CustomOrderWizard from './components/CustomOrderWizard'
import AuthPromptModal from './components/AuthPromptModal'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProductModal from './components/ProductModal'
import CartDrawer from './components/CartDrawer'
import Footer from './components/Footer'
import { PRODUCTS } from './data/catalog'
import { enrichProduct, getOwnerAvatar, getOwnerFullName } from './data/owners'
import {
  generateOrderId,
  loadLocalOrders,
  persistLocalOrders,
  createOrderInDb,
  fetchOrdersFromDb,
  saveLastTrackedOrderId,
  updateOrderStatusInDb,
} from './utils/orderUtils'
import {
  fetchProductsFromDb,
  saveProductToDb,
  updateProductInDb,
  deleteProductFromDb,
} from './utils/productsApi'
import { apiRequest } from './utils/api'

import {
  fetchRegistrationSetting,
  loadRegistrationEnabled,
  loadRememberedWorker,
  saveRememberedWorker,
  updateRegistrationSetting,
  updateWorkerProfileOnBackend,
} from './utils/workerAuth'

const OWNERS_STORAGE_KEY = 'perle-noir-owners'
const CUSTOM_PRODUCTS_KEY = 'perle-noir-custom-products'

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

function readLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  }
}

export default function App() {
  const [toast, setToast] = useState(null)
  const notify = useCallback((message) => {
    setToast({ id: Date.now(), message })
  }, [])

  return (
    <AuthProvider onNotify={notify}>
      <AppShell toast={toast} setToast={setToast} notify={notify} />
    </AuthProvider>
  )
}

function AppShell({ toast, setToast, notify }) {
  const { user, isAuthenticated, requireAuthAction, completeLogin, logout } = useAuth()
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('perle-noir-theme') === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })
  const [loc, setLoc] = useState(() => readLocation())
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [customizingProduct, setCustomizingProduct] = useState(null)
  const [owners, setOwners] = useState(() => {
    const stored = readJsonStorage(OWNERS_STORAGE_KEY, [])
    if (!Array.isArray(stored)) return []
    return stored.filter(
      (owner) =>
        owner &&
        typeof owner === 'object' &&
        /^owner-\d{12}$/.test(String(owner.id || ''))
    )
  })
  // Remembered worker lives in localStorage; dashboard itself starts LOCKED every visit
  // so the 4-digit PIN is always required before unlocking.
  const [rememberedWorker, setRememberedWorker] = useState(() => loadRememberedWorker())
  const [activeOwnerId, setActiveOwnerId] = useState(null)
  const [registrationEnabled, setRegistrationEnabled] = useState(() =>
    loadRegistrationEnabled()
  )
  const [customProducts, setCustomProducts] = useState(() => {
    const stored = readJsonStorage(CUSTOM_PRODUCTS_KEY, [])
    return Array.isArray(stored) ? stored : []
  })
  const [orders, setOrders] = useState(() => loadLocalOrders())
  const [cartHydratedFor, setCartHydratedFor] = useState(null)

  // Hydrate cart from backend when a user signs in
  useEffect(() => {
    if (!user?.phoneNormalized) {
      setCartHydratedFor(null)
      return
    }
    let active = true
    apiRequest('/api/cart').then((res) => {
      if (!active) return
      if (res.ok && Array.isArray(res.data?.items) && res.data.items.length > 0) {
        setCart((prev) => {
          if (prev.length === 0) return res.data.items
          const seen = new Set(prev.map((i) => i.cartKey))
          return [...prev, ...res.data.items.filter((i) => !seen.has(i.cartKey))]
        })
      }
      setCartHydratedFor(user.phoneNormalized)
    })
    return () => {
      active = false
    }
  }, [user?.phoneNormalized])

  // Persist cart changes to backend for signed-in users
  useEffect(() => {
    if (!user?.phoneNormalized || cartHydratedFor !== user.phoneNormalized) return
    const timer = setTimeout(() => {
      apiRequest('/api/cart', {
        method: 'PUT',
        body: JSON.stringify({ items: cart }),
      })
    }, 350)
    return () => clearTimeout(timer)
  }, [cart, user?.phoneNormalized, cartHydratedFor])

  // Sync orders ONLY when an owner/staff dashboard session is unlocked
  useEffect(() => {
    if (!activeOwnerId) return
    let active = true
    fetchOrdersFromDb().then((remoteOrders) => {
      if (!active || !remoteOrders) return
      setOrders(remoteOrders)
      persistLocalOrders(remoteOrders)
    })
    return () => {
      active = false
    }
  }, [activeOwnerId])

  useEffect(() => {
    try {
      localStorage.setItem(OWNERS_STORAGE_KEY, JSON.stringify(owners))
    } catch {}
  }, [owners])

  // Sync registration gate setting from backend/Firestore
  useEffect(() => {
    let active = true
    fetchRegistrationSetting().then((enabled) => {
      if (active) setRegistrationEnabled(enabled)
    })
    return () => {
      active = false
    }
  }, [])

  // Load owner-published products from Firestore (local cache is kept as fallback)
  useEffect(() => {
    let active = true
    fetchProductsFromDb().then((remoteProducts) => {
      if (!active || !remoteProducts) return
      setCustomProducts(remoteProducts)
      try {
        localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(remoteProducts))
      } catch {}
    })
    return () => {
      active = false
    }
  }, [])

  // Lock dashboard whenever the user leaves /owner so returning requests the 4-digit PIN
  useEffect(() => {
    if (!loc.pathname.startsWith('/owner') && activeOwnerId) {
      setActiveOwnerId(null)
    }
  }, [loc.pathname, activeOwnerId])

  const activeOwner = useMemo(
    () => owners.find((o) => o.id === activeOwnerId) || null,
    [owners, activeOwnerId]
  )

  // Deduplicate products by ID — live Firestore records always take precedence over static catalog fallback
  const allProducts = useMemo(() => {
    const byId = new Map()
    for (const item of customProducts) {
      if (item?.id) byId.set(item.id, item)
    }
    for (const item of PRODUCTS) {
      if (item?.id && !byId.has(item.id)) byId.set(item.id, item)
    }
    return Array.from(byId.values()).map((item) => enrichProduct(item, owners))
  }, [customProducts, owners])

  const enrichedCustomProducts = useMemo(
    () => customProducts.map((item) => enrichProduct(item, owners)),
    [customProducts, owners]
  )

  // Overlay the workers' latest profile info onto orders so names, avatars and
  // titles always reflect current data instead of old checkout snapshots.
  const currentOrders = useMemo(() => {
    const byKey = new Map()
    for (const owner of owners) {
      if (!owner) continue
      const info = {
        id: owner.id,
        firstName: owner.firstName,
        lastName: owner.lastName,
        fullName: getOwnerFullName(owner),
        phone: owner.phone,
        role: owner.role || 'Co-Owner',
        avatar: getOwnerAvatar(owner),
        updatedAt: String(owner.updatedAt || ''),
      }
      if (owner.id) byKey.set(String(owner.id), info)
      if (owner.phoneNormalized) byKey.set(String(owner.phoneNormalized), info)
      const phoneDigits = String(owner.phone || '').replace(/\D/g, '')
      if (phoneDigits) byKey.set(phoneDigits, info)
    }

    const resolvePoster = (snapshot) => {
      if (!snapshot || typeof snapshot !== 'object') return snapshot
      const idKey = String(snapshot.id || '')
      const phoneKey = String(snapshot.phone || '').replace(/\D/g, '')
      const localOwner = byKey.get(idKey) || byKey.get(phoneKey)
      if (!localOwner) return snapshot
      const snapshotUpdatedAt = String(snapshot.updatedAt || '')
      const localUpdatedAt = String(localOwner.updatedAt || '')
      const localIsNewer =
        !snapshotUpdatedAt || (localUpdatedAt && localUpdatedAt >= snapshotUpdatedAt)
      return localIsNewer ? localOwner : snapshot
    }

    return orders.map((order) => ({
      ...order,
      attendedBy: order.attendedBy ? resolvePoster(order.attendedBy) : order.attendedBy,
      items: Array.isArray(order.items)
        ? order.items.map((item) =>
            item.postedBy ? { ...item, postedBy: resolvePoster(item.postedBy) } : item
          )
        : order.items,
    }))
  }, [orders, owners])

  const handleAuthSuccess = useCallback((worker) => {
    setOwners((prev) => {
      const exists = prev.some((o) => o.id === worker.id)
      return exists
        ? prev.map((o) => (o.id === worker.id ? { ...o, ...worker } : o))
        : [...prev, worker]
    })
    setRememberedWorker(worker)
    saveRememberedWorker(worker)
    setActiveOwnerId(worker.id)
    completeLogin(worker)
    notify(`Welcome back, ${getOwnerFullName(worker)}`)
  }, [notify, completeLogin])

  const handleRegisterWorker = useCallback((newWorker) => {
    setOwners((prev) => {
      const exists = prev.some((o) => o.id === newWorker.id)
      return exists
        ? prev.map((o) => (o.id === newWorker.id ? { ...o, ...newWorker } : o))
        : [...prev, newWorker]
    })
    setRememberedWorker(newWorker)
    saveRememberedWorker(newWorker)
  }, [])

  const handleUpdateProfile = useCallback(
    async (updates) => {
      if (!activeOwner) return { ok: false, error: 'Sign in first.' }

      const result = await updateWorkerProfileOnBackend({
        phone: activeOwner.phone,
        firstName: updates.firstName,
        lastName: updates.lastName,
        role: updates.role,
        avatar: updates.avatar,
      })
      if (!result.ok) return result

      const updatedOwner = {
        ...activeOwner,
        ...result.worker,
        pinHash: activeOwner.pinHash || '',
      }

      setOwners((prev) =>
        prev.map((owner) =>
          owner.id === updatedOwner.id ||
          (owner.phoneNormalized && owner.phoneNormalized === updatedOwner.phoneNormalized)
            ? { ...owner, ...updatedOwner }
            : owner
        )
      )
      setRememberedWorker(updatedOwner)
      saveRememberedWorker(updatedOwner)
      notify('Profile updated')
      return { ok: true, worker: updatedOwner }
    },
    [activeOwner, notify]
  )

  const handleLockDashboard = useCallback(() => {
    setActiveOwnerId(null)
    notify('Dashboard locked — enter your 4-digit PIN to return.')
  }, [notify])

  const handleForgetDevice = useCallback(async () => {
    setActiveOwnerId(null)
    setRememberedWorker(null)
    saveRememberedWorker(null)
    await logout()
    notify('Device forgotten — OTP and PIN will be required on next login.')
  }, [logout, notify])

  const handleToggleRegistration = useCallback(
    async (enabled) => {
      setRegistrationEnabled(enabled)
      await updateRegistrationSetting(enabled)
      notify(
        enabled
          ? 'Worker registration is now OPEN.'
          : 'Worker registration is now LOCKED (login only).'
      )
    },
    [notify]
  )

  const handleAddProduct = useCallback(async (newProduct) => {
    const result = await saveProductToDb(newProduct)
    if (!result.ok) return { ok: false, error: result.error }

    const savedProduct = result.product
    setCustomProducts((prev) => {
      const next = [savedProduct, ...prev.filter((item) => item.id !== savedProduct.id)]
      try {
        localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
    return { ok: true, product: savedProduct }
  }, [])

  const handleUpdateProduct = useCallback(async (productId, updates) => {
    const result = await updateProductInDb(productId, updates)
    if (!result.ok) return { ok: false, error: result.error }

    const savedProduct = result.product
    setCustomProducts((prev) => {
      const next = [savedProduct, ...prev.filter((item) => item.id !== savedProduct.id)]
      try {
        localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
    return { ok: true, product: savedProduct }
  }, [])

  const handleDeleteProduct = useCallback(async (productId) => {
    const result = await deleteProductFromDb(productId)
    if (!result.ok) {
      notify(result.error || 'Could not remove item.')
      return
    }
    setCustomProducts((prev) => {
      const next = prev.filter((item) => item.id !== productId)
      try {
        localStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
    notify('Removed item from Store')
  }, [notify])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.remove('dark')
      root.classList.add('light')
    } else {
      root.classList.remove('light')
      root.classList.add('dark')
    }
    try {
      localStorage.setItem('perle-noir-theme', theme)
    } catch {}
  }, [theme])

  useEffect(() => {
    const onPopState = () => setLoc(readLocation())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((target) => {
    const [pathWithQuery, hash] = target.split('#')
    const [pathnameRaw, searchRaw] = (pathWithQuery || '/').split('?')
    const nextPathname = pathnameRaw || '/'
    const nextSearch = searchRaw ? `?${searchRaw}` : ''
    const nextUrl = `${nextPathname}${nextSearch}${hash ? `#${hash}` : ''}`

    const changedRoute =
      nextPathname !== window.location.pathname ||
      nextSearch !== window.location.search

    if (changedRoute) {
      window.history.pushState({}, '', nextUrl)
      setLoc({ pathname: nextPathname, search: nextSearch })
    }

    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
      }, changedRoute ? 90 : 0)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const handleAddToCart = useCallback(
    (item) => {
      requireAuthAction(`Sign in to add "${item.name}" to your bag`, () => {
        const selectedSize = item.selectedSize || item.sizes?.[0] || 'Standard'
        const selectedColor = item.selectedColor || item.colorNames?.[0] || 'Signature'
        const customKey = item.customization?.customSewing ? `-custom-${Date.now()}` : ''
        const cartKey = `${item.id}-${selectedSize}-${selectedColor}${customKey}`
        const unitPrice = Number(item.price) + (Number(item.beadAddOnTotal) || 0)

        setCart((prev) => {
          if (!customKey) {
            const existing = prev.find((i) => i.cartKey === cartKey)
            if (existing) {
              return prev.map((i) =>
                i.cartKey === cartKey ? { ...i, qty: i.qty + 1 } : i
              )
            }
          }
          return [
            ...prev,
            {
              ...item,
              price: unitPrice,
              cartKey,
              selectedSize,
              selectedColor,
              qty: 1,
            },
          ]
        })
        notify(`Added ${item.name} to your bag`)
      })
    },
    [notify, requireAuthAction]
  )

  const handleUpdateQty = useCallback((cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    )
  }, [])

  const handleRemove = useCallback((cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey))
  }, [])

  const handleClearCart = useCallback(() => {
    setCart([])
  }, [])

  const handlePlaceOrder = useCallback(
    async (customer) => {
      const orderId = generateOrderId(orders.map((o) => o.orderId))
      const normalizedItems = cart.map((item) => ({
        productId: item.id,
        name: item.name,
        category: item.category,
        department: item.department || undefined,
        productType: item.productType || undefined,
        price: item.price,
        qty: item.qty,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        image: item.images?.[0] || item.image || '',
        postedBy: item.postedBy || null,
        customization: item.customization || null,
      }))
      const itemCount = normalizedItems.reduce((sum, i) => sum + i.qty, 0)
      const totalAmount = normalizedItems.reduce((sum, i) => sum + i.price * i.qty, 0)
      const now = new Date().toISOString()

      const draftOrder = {
        orderId,
        status: 'pending',
        items: normalizedItems,
        itemCount,
        totalAmount,
        customer,
        attendedBy: null,
        createdAt: now,
        updatedAt: now,
      }

      const res = await createOrderInDb({
        ...draftOrder,
        idempotencyKey: `ord-${user?.phoneNormalized || 'anon'}-${orderId}`,
      })
      if (!res.ok || !res.order) {
        throw new Error(res.error || 'Could not place your order.')
      }
      const savedOrder = res.order
      saveLastTrackedOrderId(savedOrder.orderId)

      setOrders((prev) => {
        const next = [savedOrder, ...prev.filter((o) => o.orderId !== savedOrder.orderId)]
        persistLocalOrders(next)
        return next
      })
      setCart([])
      notify(`Order #${savedOrder.orderId} placed!`)
      return savedOrder
    },
    [cart, orders, notify, user?.phoneNormalized]
  )

  const handleMarkOrderPaid = useCallback(
    (orderId, paymentInfo) => {
      setOrders((prev) => {
        const next = prev.map((order) =>
          order.orderId === orderId
            ? {
                ...order,
                paymentStatus: 'paid',
                paymentReference: paymentInfo.reference,
                payment: paymentInfo,
                updatedAt: new Date().toISOString(),
              }
            : order
        )
        persistLocalOrders(next)
        return next
      })
      notify(`Payment confirmed for Order #${orderId}!`)
    },
    [notify]
  )

  const handleUpdateOrderStatus = useCallback(
    async (orderId, nextStatus) => {
      const worker =
        nextStatus === 'pending'
          ? null
          : activeOwner
            ? {
                id: activeOwner.id,
                fullName: getOwnerFullName(activeOwner),
                phone: activeOwner.phone,
                role: activeOwner.role,
                avatar: getOwnerAvatar(activeOwner),
              }
            : null

      setOrders((prev) => {
        const next = prev.map((order) =>
          order.orderId === orderId
            ? {
                ...order,
                status: nextStatus,
                attendedBy: worker || (nextStatus === 'pending' ? null : order.attendedBy),
                updatedAt: new Date().toISOString(),
              }
            : order
        )
        persistLocalOrders(next)
        return next
      })

      updateOrderStatusInDb(orderId, nextStatus, worker)
      const label =
        nextStatus === 'in_progress'
          ? 'Attending to'
          : nextStatus === 'completed'
            ? 'Completed'
            : nextStatus === 'cancelled'
              ? 'Cancelled'
              : 'Reopened'
      notify(`${label} order #${orderId}`)
    },
    [activeOwner, notify]
  )

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const isStore = loc.pathname.startsWith('/store')
  const isDecoration = loc.pathname.startsWith('/decoration')
  const isFeed = loc.pathname.startsWith('/feed')
  const isAccount = loc.pathname.startsWith('/account')
  const isAdmin = loc.pathname.startsWith('/admin')
  const isConsultation = loc.pathname.startsWith('/consultation')
  const isOwner = loc.pathname.startsWith('/owner')
  const isTrack = loc.pathname.startsWith('/track')
  const isAppView =
    isStore || isDecoration || isFeed || isAccount || isAdmin || isConsultation || isOwner || isTrack
  const searchParams = new URLSearchParams(loc.search)
  const initialCategory = searchParams.get('category') || 'All'
  const initialOwnerTab = searchParams.get('tab') || 'upload'
  const initialAccountTab = searchParams.get('tab') || 'orders'
  const initialTrackOrderId = searchParams.get('orderId') || ''

  const beadProducts = useMemo(
    () =>
      allProducts.filter((p) => {
        const lowerCat = String(p.category || '').toLowerCase()
        return (
          p.department === 'beads' ||
          lowerCat.includes('bead') ||
          lowerCat.includes('jewel')
        )
      }),
    [allProducts]
  )

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#FCF7F9] dark:bg-[#0A0A0C] text-zinc-900 dark:text-[#FAFAFA] overflow-x-clip transition-colors duration-300">
        <AmbientBackdrop isLight={theme === 'light'} />

        <Navbar
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          currentPath={loc.pathname}
          onNavigate={navigate}
          isAuthenticated={isAuthenticated}
        />

        <main className="relative z-10">
          {isStore ? (
            <StorePage
              products={allProducts}
              initialCategory={initialCategory}
              onNavigate={navigate}
              onAddToCart={handleAddToCart}
              onQuickView={(product) => setQuickViewProduct(product)}
            />
          ) : isDecoration ? (
            <DecorationPage onNavigate={navigate} onNotify={notify} />
          ) : isFeed ? (
            <FeedPage
              products={allProducts}
              onNavigate={navigate}
              onQuickView={(product) => setQuickViewProduct(product)}
              onNotify={notify}
            />
          ) : isAccount ? (
            <CustomerDashboardPage
              initialTab={initialAccountTab}
              products={allProducts}
              onNavigate={navigate}
              onQuickView={(product) => setQuickViewProduct(product)}
              onNotify={notify}
            />
          ) : isAdmin ? (
            <AdminDashboardPage onNavigate={navigate} onNotify={notify} />
          ) : isOwner ? (
            <OwnerStudioPage
              owners={owners}
              activeOwner={activeOwner}
              rememberedWorker={rememberedWorker}
              registrationEnabled={registrationEnabled}
              products={allProducts}
              customProducts={enrichedCustomProducts}
              orders={currentOrders}
              initialTab={initialOwnerTab}
              onAuthSuccess={handleAuthSuccess}
              onRegisterWorker={handleRegisterWorker}
              onUpdateProfile={handleUpdateProfile}
              onLockDashboard={handleLockDashboard}
              onForgetDevice={handleForgetDevice}
              onToggleRegistration={handleToggleRegistration}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onQuickView={(product) => setQuickViewProduct(product)}
              onNavigate={navigate}
              onNotify={notify}
            />
          ) : isTrack ? (
            <TrackOrderPage
              initialOrderId={initialTrackOrderId}
              onNavigate={navigate}
              onNotify={notify}
            />
          ) : isConsultation ? (
            <ConsultationPage onNavigate={navigate} onNotify={notify} />
          ) : (
            <>
              <HeroSection onNavigate={navigate} />
              <ImpactSection />
              <MarqueeStrip />
              <AboutSection onNavigate={navigate} />
              <FeaturedShowcase
                onNavigate={navigate}
                onQuickView={(product) => setQuickViewProduct(product)}
              />
              <CraftShowcase />
              <TestimonialsSection />
              <LookbookSection onNavigate={navigate} />
              <FaqSection />
            </>
          )}
        </main>

        {/* Marketing footer + Private Atelier List live on the homepage only */}
        {!isAppView && <Footer onNavigate={navigate} />}

        <ProductModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          onCustomize={(product) => setCustomizingProduct(product)}
          showPurchase={isAppView}
          onViewInStore={() => navigate('/store')}
          onNotify={notify}
        />

        <AnimatePresence>
          {customizingProduct && (
            <CustomOrderWizard
              product={customizingProduct}
              beadProducts={beadProducts}
              onClose={() => setCustomizingProduct(null)}
              onAddCustomizedToCart={handleAddToCart}
              onNotify={notify}
            />
          )}
        </AnimatePresence>

        <AuthPromptModal onNotify={notify} />

        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemove}
          onClearCart={handleClearCart}
          onPlaceOrder={handlePlaceOrder}
          onMarkOrderPaid={handleMarkOrderPaid}
          onNavigate={navigate}
          onNotify={notify}
        />

        {/* Floating Toast Notification */}
        <AnimatePresence>
          {toast && !cartOpen && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] max-w-[92vw] flex items-center gap-2 rounded-full border border-[#EC4899]/40 bg-white/95 dark:bg-[#141418]/92 px-4 sm:px-5 py-2.5 sm:py-3 text-[11px] sm:text-xs tracking-[0.04em] text-zinc-900 dark:text-white shadow-[0_16px_40px_-10px_rgba(236,72,153,0.35)] backdrop-blur-xl truncate"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#DB2777] dark:text-[#F472B6]" />
              <span className="truncate">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
