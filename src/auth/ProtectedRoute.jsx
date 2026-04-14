import { Navigate, useLocation } from 'react-router-dom'
import Loader from '../components/Loader'
import useAuth from './useAuth'

function ProtectedRoute({ children }) {
  const { isAuthenticated, isReady } = useAuth()
  const location = useLocation()

  if (!isReady) {
    return <Loader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />
  }

  return children || <Loader />
}

export default ProtectedRoute
