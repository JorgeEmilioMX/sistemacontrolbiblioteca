import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Vista de perfil del usuario autenticado con sus datos y cierre de sesión. */
export default function Perfil() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  /** Cierra la sesión actual y redirige al formulario de inicio de sesión. */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="container">
      <div className="card profile-card">
        <h1>Mi Perfil</h1>
        <div className="profile-details">
          <p>
            <strong>Nombre:</strong> {user?.nombre || 'No disponible'}
          </p>
          <p>
            <strong>Matrícula:</strong> {user?.matricula || 'No disponible'}
          </p>
          <p>
            <strong>Correo:</strong> {user?.email || 'No disponible'}
          </p>
          <p>
            <strong>Rol:</strong> <span className="badge badge-role">{user?.rol}</span>
          </p>
          <p>
            <strong>Estatus:</strong>{' '}
            <span className={`badge ${user?.activo !== false ? 'badge-success' : 'badge-danger'}`}>
              {user?.activo !== false ? 'Activo' : 'Inactivo'}
            </span>
          </p>
        </div>
        <button type="button" className="btn btn-danger" onClick={handleLogout}>
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
}
