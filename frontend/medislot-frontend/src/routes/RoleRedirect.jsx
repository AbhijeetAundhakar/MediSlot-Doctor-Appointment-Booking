import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { HOME_BY_ROLE } from '../constants/roles';

export default function RoleRedirect() {
  const { user } = useAuth();
  return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
}
