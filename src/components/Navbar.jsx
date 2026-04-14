import { motion } from 'framer-motion'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { apiClient } from '../api/client'

const MotionDiv = motion.div

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Games', path: '/games' },
  { label: 'Support', path: '/support' },
  { label: 'Contact', path: '/contact' },
]

function Navbar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const [site, setSite] = useState({ companyName: 'XYZ Games Studio', publisherTagline: 'Play Store Publisher' })

  useEffect(() => {
    apiClient.get('/public/site').then(setSite).catch(() => null)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[var(--bg-glass)]/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-content-center rounded-xl bg-gradient-to-br from-[var(--neon-cyan)] to-[var(--neon-purple)] text-sm font-black text-slate-950 shadow-[0_0_24px_var(--neon-cyan-glow)]">
            XG
          </div>
          <div>
            <p className="font-heading text-lg tracking-wide text-white">{site.companyName || 'XYZ Games Studio'}</p>
            <p className="text-xs text-[var(--text-muted)]">{site.publisherTagline || 'Play Store Publisher'}</p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-[var(--text-muted)] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={onToggleTheme}
            className="ml-2 rounded-lg border border-white/10 bg-white/5 p-2 text-[var(--text-muted)] transition hover:text-white"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <button
          type="button"
          className="rounded-lg border border-white/10 bg-white/5 p-2 text-[var(--text-muted)] md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {open && (
        <MotionDiv
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-t border-white/10 bg-[var(--bg)] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm ${
                    isActive
                      ? 'bg-white/10 text-white'
                        : 'text-[var(--text-muted)] hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={onToggleTheme}
              className="mt-1 flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-[var(--text-muted)]"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              Toggle Theme
            </button>
          </div>
        </MotionDiv>
      )}
    </header>
  )
}

export default Navbar
