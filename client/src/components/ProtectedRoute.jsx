import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from './Navbar.jsx';

export function ProtectedLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="splash"><div className="spinner" aria-label="Loading" /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <>
      <Navbar />
      <main className="container page">
        <Outlet />
      </main>
    </>
  );
}

export function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash"><div className="spinner" aria-label="Loading" /></div>;
  return user ? <Navigate to="/dashboard" replace /> : children;
}
