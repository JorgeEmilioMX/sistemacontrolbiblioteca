import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getUsers, updateUserRole, updateUserStatus } from '../../services/usersService';

/** Pantalla 3 / Pestaña 3 de A4: Gestión de usuarios, filtros, roles y estatus. */
export default function UsersManagementTab() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  /** Carga los usuarios del equipo aplicando búsqueda y filtros de rol/estatus. */
  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getUsers({
        search: search.trim(),
        rol: roleFilter,
        activo: activeFilter,
      });
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, activeFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /** Actualiza el rol de un usuario entre USER y ADMIN. */
  const handleRoleChange = async (userId, newRole) => {
    setError('');
    setSuccess('');
    setUpdatingId(userId);
    try {
      await updateUserRole(userId, newRole);
      setSuccess(`Rol actualizado a ${newRole}.`);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, rol: newRole } : u)));
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el rol.');
    } finally {
      setUpdatingId(null);
    }
  };

  /** Activa o desactiva un usuario registrado. */
  const handleToggleStatus = async (targetUser) => {
    setError('');
    setSuccess('');
    setUpdatingId(targetUser.id);
    const nextActive = !targetUser.activo;
    try {
      await updateUserStatus(targetUser.id, nextActive);
      setSuccess(
        nextActive
          ? `Usuario ${targetUser.nombre} activado.`
          : `Usuario ${targetUser.nombre} desactivado.`
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, activo: nextActive } : u))
      );
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el estatus del usuario.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="card table-wrapper">
      <div className="section-header-row">
        <h2>Gestión de Usuarios</h2>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre, matrícula o correo..."
          className="search-input"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="select-input"
          aria-label="Filtrar por rol"
        >
          <option value="">Todos los roles</option>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <select
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value)}
          className="select-input"
          aria-label="Filtrar por estatus"
        >
          <option value="">Todos los estatus</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Cargando usuarios...</span>
        </div>
      ) : users.length === 0 ? (
        <p className="empty-state">No hay usuarios que coincidan con los filtros.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Matrícula</th>
              <th>Correo</th>
              <th>Estatus</th>
              <th>Rol</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isSelf = u.id === currentUser?.id;
              return (
                <tr key={u.id}>
                  <td>{u.nombre}</td>
                  <td>{u.matricula}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className={`badge ${u.activo ? 'badge-success' : 'badge-danger'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <select
                      value={u.rol}
                      disabled={updatingId === u.id || isSelf}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="select-input"
                      title={isSelf ? 'No puedes cambiar tu propio rol' : 'Cambiar rol'}
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn btn-sm ${u.activo ? 'btn-danger' : 'btn-secondary'}`}
                      disabled={updatingId === u.id || isSelf}
                      onClick={() => handleToggleStatus(u)}
                    >
                      {updatingId === u.id
                        ? 'Actualizando...'
                        : u.activo
                        ? 'Desactivar'
                        : 'Activar'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
