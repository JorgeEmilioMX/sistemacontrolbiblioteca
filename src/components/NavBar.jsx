import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Barra de navegación principal con enlaces condicionales según el rol del usuario. */
export default function NavBar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  /** Cierra la sesión del usuario y redirige a la pantalla de inicio de sesión. */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          Biblioteca UTR
        </Link>
        <nav className="navbar-links">
          <NavLink to="/" end>
            Catálogo
          </NavLink>
          <NavLink to="/mis-prestamos">Mis Préstamos</NavLink>
          {isAdmin && <NavLink to="/admin">Panel Admin</NavLink>}
          <NavLink to="/perfil">Perfil</NavLink>
        </nav>
        <div className="navbar-user">
          <span className="badge badge-role">{user?.rol}</span>
          <span className="navbar-username">{user?.nombre}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}
