import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Protege rutas autenticadas y muestra vista de Acceso Restringido (403) si el rol no está permitido. */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-center">
        <div className="loading-box">
          <div className="spinner" />
          <span>Cargando sesión...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.rol)) {
    return (
      <div className="container">
        <div className="card error-card">
          <h2>403 — Acceso Restringido</h2>
          <p>No tienes permisos suficientes para acceder a esta sección.</p>
          <Link to="/" className="btn btn-primary">
            Volver al Catálogo
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
