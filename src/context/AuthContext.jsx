import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { apiRequest, getStoredToken, setStoredToken } from '../utils/api'

const AuthContext = createContext(null)
const SAVED_USER_KEY = 'porsils-saved-customer'

function readSavedUser() {
  try {
    const raw = localStorage.getItem(SAVED_USER_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && (parsed.phoneNormalized || parsed.phone) ? parsed : null
  } catch {
    return null
  }
}

function writeSavedUser(userObj) {
  try {
    if (!userObj) {
      localStorage.removeItem(SAVED_USER_KEY)
      return
    }
    // Store only safe identity & profile fields — NEVER raw PINs, passwords, or OTP codes
    const safe = {
      id: userObj.id || '',
      fullName: userObj.fullName || '',
      firstName: userObj.firstName || '',
      lastName: userObj.lastName || '',
      phone: userObj.phone || '',
      phoneNormalized: userObj.phoneNormalized || '',
      email: userObj.email || '',
      avatar: userObj.avatar || '',
      role: userObj.role || 'customer',
      accountType: userObj.accountType || 'customer',
      departments: Array.isArray(userObj.departments) ? userObj.departments : [],
      savedProductIds: Array.isArray(userObj.savedProductIds) ? userObj.savedProductIds : [],
      savedPostIds: Array.isArray(userObj.savedPostIds) ? userObj.savedPostIds : [],
    }
    localStorage.setItem(SAVED_USER_KEY, JSON.stringify(safe))
  } catch {}
}

export function AuthProvider({ children, onNotify }) {
  // Hydrate cached customer profile immediately on reload so they stay logged in until sign-out
  const [user, setUserState] = useState(() => {
    const token = getStoredToken()
    return token ? readSavedUser() : null
  })
  const [authReady, setAuthReady] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalReason, setAuthModalReason] = useState('')
  const pendingActionRef = useRef(null)

  const setUser = useCallback((nextOrFn) => {
    setUserState((prev) => {
      const next = typeof nextOrFn === 'function' ? nextOrFn(prev) : nextOrFn
      if (!next || next.role === 'customer') {
        writeSavedUser(next)
      }
      return next
    })
  }, [])

  const refreshSession = useCallback(async () => {
    const token = getStoredToken()
    const res = await apiRequest('/api/auth/me')
    if (res.ok && res.data?.user) {
      setUserState(res.data.user)
      // Persist customer profile locally (workers stay gated by their 4-digit PIN on /owner)
      writeSavedUser(res.data.user)
    } else if (res.status === 401 || (!token && res.status !== 0)) {
      // Only sign out if the backend explicitly invalidated/rejected the session
      setStoredToken('')
      writeSavedUser(null)
      setUserState(null)
    }
    // Note: if res.status === 0 (temporary offline), keep cached customer details until back online
    setAuthReady(true)
  }, [])

  useEffect(() => {
    refreshSession()
  }, [refreshSession])

  const completeLogin = useCallback((loggedInUser, token) => {
    if (token) setStoredToken(token)
    setUserState(loggedInUser)
    writeSavedUser(loggedInUser)
    setAuthModalOpen(false)
    setAuthModalReason('')
    const pending = pendingActionRef.current
    pendingActionRef.current = null
    if (typeof pending === 'function') {
      setTimeout(() => {
        try {
          pending(loggedInUser)
        } catch {}
      }, 60)
    }
  }, [])

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' })
    setStoredToken('')
    writeSavedUser(null)
    setUserState(null)
    pendingActionRef.current = null
    onNotify?.('Signed out.')
  }, [onNotify])

  const openAuthPrompt = useCallback((reason = 'Sign in to continue', afterLogin = null) => {
    setAuthModalReason(reason)
    pendingActionRef.current = typeof afterLogin === 'function' ? afterLogin : null
    setAuthModalOpen(true)
  }, [])

  const closeAuthPrompt = useCallback(() => {
    setAuthModalOpen(false)
    setAuthModalReason('')
    pendingActionRef.current = null
  }, [])

  const requireAuthAction = useCallback(
    (reason, action) => {
      if (user) return action(user)
      openAuthPrompt(reason, action)
      return undefined
    },
    [user, openAuthPrompt]
  )

  const value = {
    user,
    setUser,
    authReady,
    isAuthenticated: Boolean(user),
    isOwner: Boolean(user && ['super_admin', 'department_owner', 'staff'].includes(user.role)),
    isSuperAdmin: user?.role === 'super_admin',
    authModalOpen,
    authModalReason,
    refreshSession,
    completeLogin,
    logout,
    openAuthPrompt,
    closeAuthPrompt,
    requireAuthAction,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
