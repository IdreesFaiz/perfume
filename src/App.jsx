import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import AdminLayout from './admin/components/AdminLayout'
import AdminDashboardPage from './admin/pages/AdminDashboardPage'
import AdminLoginPage from './admin/pages/AdminLoginPage'
import ProtectedRoute from './auth/ProtectedRoute'
import Footer from './components/Footer'
import Loader from './components/Loader'
import Navbar from './components/Navbar'

const MotionDiv = motion.div

const HomePage = lazy(() => import('./pages/HomePage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const GamesPage = lazy(() => import('./pages/GamesPage'))
const GameDetailsPage = lazy(() => import('./pages/GameDetailsPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const SupportPage = lazy(() => import('./pages/SupportPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])

  return null
}

function PageShell({ children }) {
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {children}
    </MotionDiv>
  )
}

function App() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('xyz-theme')
    return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark'
  })
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 900)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('xyz-theme', theme)
  }, [theme])

  const toggleTheme = useMemo(
    () => () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    [],
  )

  if (booting) {
    return <Loader fullscreen />
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-300">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,var(--neon-cyan-glow),transparent_26%),radial-gradient(circle_at_80%_0%,var(--neon-purple-glow),transparent_28%),linear-gradient(135deg,var(--bg),var(--bg-alt))]" />
      <ScrollToTop />
      {!isAdminRoute ? <Navbar theme={theme} onToggleTheme={toggleTheme} /> : null}
      <Suspense fallback={<Loader />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><HomePage /></PageShell></main>} />
            <Route path="/about" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><AboutPage /></PageShell></main>} />
            <Route path="/games" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><GamesPage /></PageShell></main>} />
            <Route path="/games/:slug" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><GameDetailsPage /></PageShell></main>} />
            <Route path="/contact" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><ContactPage /></PageShell></main>} />
            <Route path="/privacy-policy" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><PrivacyPolicyPage /></PageShell></main>} />
            <Route path="/terms-and-conditions" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><TermsPage /></PageShell></main>} />
            <Route path="/support" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><SupportPage /></PageShell></main>} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
            </Route>
            <Route path="*" element={<main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8"><PageShell><NotFoundPage /></PageShell></main>} />
          </Routes>
        </AnimatePresence>
      </Suspense>
      {!isAdminRoute ? <Footer /> : null}
    </div>
  )
}

export default App
