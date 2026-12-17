import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Spinner } from './ui/States.jsx';

/** Обмеження доступу до маршрутів: лише авторизовані, за потреби — лише майстер. */
export default function ProtectedRoute({ role }) {
  const { session, user, loading } = useAuth();
  const location = useLocation();

  if (loading || (session && !user)) return <Spinner />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return <Outlet />;
}
