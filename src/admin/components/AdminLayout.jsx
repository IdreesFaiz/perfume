import { LogOut } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import useAuth from '../../auth/useAuth'

const navItems = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Login', path: '/admin/login' },
]

function AdminLayout() {
  const { logout, admin } = useAuth()

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-8 pt-24 sm:px-6 lg:px-8">
        <aside className="hidden w-64 shrink-0 rounded-2xl border border-white/10 bg-[var(--bg-glass)]/70 p-4 backdrop-blur md:block">
          <p className="mb-1 text-xs uppercase tracking-[0.3em] text-[var(--neon-cyan)]">Admin Panel</p>
          <p className="text-sm text-[var(--text-muted)]">{admin?.email}</p>
          <nav className="mt-6 space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `block rounded-xl px-3 py-2 text-sm transition ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-[var(--text-muted)] hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button type="button" className="btn-outline mt-8 w-full justify-center" onClick={logout}>
            <LogOut size={16} />
            <span className="ml-2">Logout</span>
          </button>
        </aside>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
