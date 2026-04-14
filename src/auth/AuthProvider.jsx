import { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../api/client'
import AuthContext from './AuthContext'

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('xyz-admin-token'))
  const [admin, setAdmin] = useState(() => {
    const email = localStorage.getItem('xyz-admin-email')
    return email ? { email, role: 'admin' } : null
  })
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    let active = true

    const bootstrapAuth = async () => {
      const storedToken = localStorage.getItem('xyz-admin-token')
      const storedEmail = localStorage.getItem('xyz-admin-email')

      if (!storedToken) {
        if (active) {
          setToken(null)
          setAdmin(null)
          setIsReady(true)
        }
        return
      }

      try {
        const data = await apiClient.get('/auth/me')
        if (!active) return

        setToken(storedToken)
        setAdmin(data.admin || (storedEmail ? { email: storedEmail, role: 'admin' } : { email: 'admin', role: 'admin' }))
      } catch {
        localStorage.removeItem('xyz-admin-token')
        localStorage.removeItem('xyz-admin-email')

        if (active) {
          setToken(null)
          setAdmin(null)
        }
      } finally {
        if (active) {
          setIsReady(true)
        }
      }
    }

    void bootstrapAuth()

    return () => {
      active = false
    }
  }, [])

  const login = async (email, password) => {
    const data = await apiClient.post('/auth/login', { email, password })
    localStorage.setItem('xyz-admin-token', data.token)
    localStorage.setItem('xyz-admin-email', data.admin.email)
    setToken(data.token)
    setAdmin(data.admin)
    setIsReady(true)
  }

  const logout = () => {
    localStorage.removeItem('xyz-admin-token')
    localStorage.removeItem('xyz-admin-email')
    setToken(null)
    setAdmin(null)
  }

  const value = useMemo(
    () => ({ token, admin, isAuthenticated: Boolean(token), isReady, login, logout }),
    [token, admin, isReady],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider