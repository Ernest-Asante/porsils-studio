import { useEffect, useState } from 'react'
import {
  BarChart3,
  CheckCircle2,
  KeyRound,
  Loader2,
  Settings,
  Shield,
  Users,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { apiRequest, formatDateTime, formatGHS } from '../utils/api'

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'owners', label: 'Owners & Invites', icon: Users },
  { id: 'payments', label: 'Payments & Payouts', icon: Wallet },
  { id: 'settings', label: 'Commissions', icon: Settings },
  { id: 'audit', label: 'Audit Logs', icon: Shield },
]

export default function AdminDashboardPage({ onNavigate, onNotify }) {
  const { user, openAuthPrompt } = useAuth()
  const [tab, setTab] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [owners, setOwners] = useState([])
  const [invites, setInvites] = useState([])
  const [payments, setPayments] = useState([])
  const [withdrawals, setWithdrawals] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(false)

  const [inviteDepts, setInviteDepts] = useState(['fashion'])
  const [inviteRole, setInviteRole] = useState('department_owner')
  const [commissions, setCommissions] = useState({ fashion: 0, beads: 0, decoration: 0 })

  const loadAll = async () => {
    setLoading(true)
    const [ov, ow, inv, pay, wd, al] = await Promise.all([
      apiRequest('/api/admin/overview'),
      apiRequest('/api/admin/owners'),
      apiRequest('/api/admin/invites'),
      apiRequest('/api/admin/payments'),
      apiRequest('/api/admin/withdrawals'),
      apiRequest('/api/admin/audit-logs'),
    ])
    if (ov.ok) {
      setOverview(ov.data)
      if (ov.data.settings?.commissions) setCommissions(ov.data.settings.commissions)
    }
    if (ow.ok) setOwners(ow.data.owners || [])
    if (inv.ok) setInvites(inv.data.invites || [])
    if (pay.ok) setPayments(pay.data.payments || [])
    if (wd.ok) setWithdrawals(wd.data.withdrawals || [])
    if (al.ok) setLogs(al.data.logs || [])
    setLoading(false)
  }

  useEffect(() => {
    if (user?.role === 'super_admin') loadAll()
  }, [user?.role])

  if (!user || user.role !== 'super_admin') {
    return (
      <div className="relative z-10 min-h-screen pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="glass-panel rounded-[2rem] p-8 max-w-md w-full text-center space-y-4">
          <Shield className="h-10 w-10 mx-auto text-[#EC4899]" />
          <h1 className="font-serif text-3xl text-zinc-950 dark:text-white">Super Admin</h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            This dashboard is restricted to verified Super Administrators.
          </p>
          <button
            onClick={() => openAuthPrompt('Sign in with your Super Admin account')}
            className="w-full rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white cursor-pointer"
          >
            Sign In
          </button>
          <button
            onClick={() => onNavigate('/')}
            className="text-xs text-zinc-500 underline cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  const handleUpdateOwner = async (ownerId, updates) => {
    const res = await apiRequest(`/api/admin/owners/${ownerId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    })
    if (res.ok) {
      onNotify?.('Owner updated.')
      loadAll()
    } else {
      onNotify?.(res.error || 'Update failed.')
    }
  }

  const handleCreateInvite = async () => {
    const res = await apiRequest('/api/admin/invites', {
      method: 'POST',
      body: JSON.stringify({ role: inviteRole, departments: inviteDepts }),
    })
    if (res.ok) {
      onNotify?.(`Invite code created: ${res.data.invite.code}`)
      loadAll()
    }
  }

  const handleSaveCommissions = async (e) => {
    e.preventDefault()
    const res = await apiRequest('/api/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify({ commissions }),
    })
    if (res.ok) onNotify?.('Platform commissions saved.')
    else onNotify?.(res.error || 'Failed to save settings.')
  }

  const toggleInviteDept = (dept) => {
    setInviteDepts((prev) =>
      prev.includes(dept) ? (prev.length > 1 ? prev.filter((d) => d !== dept) : prev) : [...prev, dept]
    )
  }

  return (
    <div className="relative z-10 min-h-screen pt-24 sm:pt-28 pb-20 px-4 sm:px-6 md:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.24em] text-[#DB2777] dark:text-[#F472B6]">
              Platform Command
            </span>
            <h1 className="mt-1 font-serif text-4xl sm:text-5xl text-zinc-950 dark:text-white">
              Super <span className="italic text-[#BE185D] dark:text-[#FBCFE8]">Admin</span>
            </h1>
          </div>
          <button
            onClick={() => onNavigate('/owner')}
            className="rounded-full border border-[#EC4899]/45 bg-[#EC4899]/10 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#BE185D] dark:text-[#FBCFE8] cursor-pointer"
          >
            Open Owner Studio
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] cursor-pointer ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-[#EC4899] to-[#F472B6] text-white font-semibold'
                    : 'border border-zinc-900/12 dark:border-white/12 text-zinc-600 dark:text-zinc-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            )
          })}
        </div>

        {loading && !overview ? (
          <div className="glass-panel rounded-3xl py-16 text-center text-zinc-500">
            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-[#EC4899]" /> Loading platform metrics...
          </div>
        ) : tab === 'overview' && overview ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: 'Total Revenue', val: formatGHS(overview.kpis.totalRevenueGHS) },
                { label: 'Total Orders', val: overview.kpis.totalOrders },
                { label: 'Pending Orders', val: overview.kpis.pendingOrders },
                { label: 'Pending Quotes', val: overview.kpis.pendingQuotes },
                { label: 'Active Customers', val: overview.kpis.activeCustomers },
                { label: 'Registered Owners', val: overview.kpis.registeredOwners },
                { label: 'Approvals Needed', val: overview.kpis.ownersPendingApproval },
                { label: 'Pending Payouts', val: overview.kpis.pendingWithdrawals },
              ].map((s) => (
                <div key={s.label} className="glass-panel rounded-2xl p-4">
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-zinc-500">{s.label}</span>
                  <span className="mt-1 block font-serif text-2xl sm:text-3xl text-zinc-950 dark:text-white">{s.val}</span>
                </div>
              ))}
            </div>

            <div className="glass-panel rounded-[1.75rem] p-5">
              <h2 className="font-serif text-2xl text-zinc-950 dark:text-white mb-4">Sales by Department</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {['fashion', 'beads', 'decoration'].map((dept) => (
                  <div key={dept} className="rounded-2xl bg-zinc-900/[0.03] dark:bg-white/[0.03] p-4">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#DB2777] dark:text-[#F472B6]">
                      {dept}
                    </span>
                    <p className="mt-1 font-serif text-2xl text-zinc-950 dark:text-white">
                      {formatGHS(overview.salesByDepartment?.[dept] || 0)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : tab === 'owners' ? (
          <div className="space-y-6">
            <div className="glass-panel rounded-[1.75rem] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#EC4899]" />
                <h2 className="font-serif text-2xl text-zinc-950 dark:text-white">Generate Invite Code</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-[#141418] px-3 py-2 text-xs text-zinc-950 dark:text-white"
                >
                  <option value="department_owner">Department Owner</option>
                  <option value="staff">Staff</option>
                </select>
                {['fashion', 'beads', 'decoration'].map((d) => (
                  <button
                    key={d}
                    onClick={() => toggleInviteDept(d)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase cursor-pointer ${
                      inviteDepts.includes(d)
                        ? 'bg-[#EC4899] text-white font-semibold'
                        : 'border border-zinc-900/12 dark:border-white/12 text-zinc-500'
                    }`}
                  >
                    {d}
                  </button>
                ))}
                <button
                  onClick={handleCreateInvite}
                  className="rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white cursor-pointer"
                >
                  Create Code
                </button>
              </div>
              {invites.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {invites.slice(0, 8).map((inv) => (
                    <span key={inv.code} className="rounded-full border border-zinc-900/15 dark:border-white/15 px-3 py-1 font-mono text-xs">
                      {inv.code} · {inv.departments?.join('/')} · {inv.used ? 'used' : 'active'}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3">
              {owners.map((ow) => (
                <div key={ow.phoneNormalized} className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-serif text-xl text-zinc-950 dark:text-white">{ow.fullName}</p>
                    <p className="text-xs text-zinc-500">
                      {ow.phone} · {ow.role} · Depts: {(ow.departments || []).join(', ') || 'none'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-2.5 py-0.5 text-[10px] uppercase">
                      {ow.approvalStatus}
                    </span>
                    {ow.approvalStatus !== 'approved' && (
                      <button
                        onClick={() => handleUpdateOwner(ow.phoneNormalized, { approvalStatus: 'approved' })}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-semibold uppercase text-white cursor-pointer"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Approve
                      </button>
                    )}
                    <button
                      onClick={() => handleUpdateOwner(ow.phoneNormalized, { suspended: !ow.suspended })}
                      className="rounded-full border border-zinc-900/15 dark:border-white/15 px-3 py-1 text-[10px] uppercase cursor-pointer"
                    >
                      {ow.suspended ? 'Unsuspend' : 'Suspend'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'payments' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-panel rounded-[1.75rem] p-5 space-y-2.5">
              <h2 className="font-serif text-2xl text-zinc-950 dark:text-white">Recent Payments</h2>
              {payments.slice(0, 20).map((p) => (
                <div key={p.reference} className="flex justify-between text-xs border-b border-zinc-900/[0.06] dark:border-white/[0.06] pb-2">
                  <div>
                    <p className="font-mono text-zinc-950 dark:text-white">{p.reference}</p>
                    <p className="text-zinc-500">Order #{p.orderId} · {p.status}</p>
                  </div>
                  <span className="font-semibold text-zinc-950 dark:text-white">{formatGHS(p.amountGHS)}</span>
                </div>
              ))}
            </div>
            <div className="glass-panel rounded-[1.75rem] p-5 space-y-2.5">
              <h2 className="font-serif text-2xl text-zinc-950 dark:text-white">Owner Withdrawals</h2>
              {withdrawals.slice(0, 20).map((wd) => (
                <div key={wd.reference} className="flex justify-between text-xs border-b border-zinc-900/[0.06] dark:border-white/[0.06] pb-2">
                  <div>
                    <p className="font-mono text-zinc-950 dark:text-white">{wd.reference}</p>
                    <p className="text-zinc-500">{wd.ownerId} · {wd.status}</p>
                  </div>
                  <span className="font-semibold text-zinc-950 dark:text-white">{formatGHS(wd.amountGHS)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : tab === 'settings' ? (
          <form onSubmit={handleSaveCommissions} className="glass-panel rounded-[1.75rem] p-6 max-w-md space-y-4">
            <h2 className="font-serif text-2xl text-zinc-950 dark:text-white">Department Commissions (%)</h2>
            {['fashion', 'beads', 'decoration'].map((d) => (
              <div key={d}>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1">{d} (%)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={commissions[d] ?? 0}
                  onChange={(e) => setCommissions({ ...commissions, [d]: Number(e.target.value) })}
                  className="w-full rounded-xl border border-zinc-900/12 dark:border-white/12 bg-white dark:bg-black/45 px-4 py-2.5 text-sm text-zinc-950 dark:text-white"
                />
              </div>
            ))}
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-[#EC4899] to-[#F472B6] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white cursor-pointer"
            >
              Save Settings
            </button>
          </form>
        ) : (
          <div className="glass-panel rounded-[1.75rem] p-5 space-y-2">
            <h2 className="font-serif text-2xl text-zinc-950 dark:text-white mb-2">Audit Logs</h2>
            {logs.map((l) => (
              <div key={l.logId} className="text-xs border-b border-zinc-900/[0.06] dark:border-white/[0.06] pb-2">
                <strong className="text-zinc-950 dark:text-white">{l.action}</strong> by {l.actorName} ({l.actorRole}) · {formatDateTime(l.createdAt)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
