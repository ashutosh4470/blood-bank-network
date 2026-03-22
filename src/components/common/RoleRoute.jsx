import { Navigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const RoleRoute = ({ children, allowedRoles }) => {
  const { user, token } = useAuthStore()
  if (!token) return <Navigate to="/login" replace />
  if (!allowedRoles.includes(user?.role))
    return <Navigate to="/login" replace />
  return children
}

export default RoleRoute