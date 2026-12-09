import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { requestLoan } from '../services/loansService';
import { getUsers } from '../services/usersService';

/** Pantalla A2: Modal de solicitud de préstamo de libro. */
export default function LoanRequestModal({ book, onClose, onSuccess }) {
  const { user, isAdmin } = useAuth();
  const [formData, setFormData] = useState({
    fechaDevolucionEstimada: '',
    userId: String(user?.id || ''),
  });
  const [users, setUsers] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    /** Carga la lista de usuarios cuando un ADMIN solicita un préstamo a nombre de otro estudiante. */
    const loadUsersForAdmin = async () => {
      if (!isAdmin) return;
      try {
        const data = await getUsers({ activo: 'true' });
        setUsers(Array.isArray(data) ? data : []);
      } catch {
        setUsers([]);
      }
    };

    loadUsersForAdmin();
  }, [isAdmin]);

  /** Actualiza los campos controlados del formulario de solicitud de préstamo. */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /** Envía la solicitud de préstamo a POST /api/loans/books. */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!formData.fechaDevolucionEstimada) {
      setFieldErrors({ fechaDevolucionEstimada: 'Selecciona una fecha estimada de devolución.' });
      setError('Selecciona una fecha estimada de devolución.');
      return;
    }

    setSubmitting(true);
    try {
      await requestLoan({
        bookId: book.id,
        userId: isAdmin ? Number(formData.userId || user.id) : user.id,
        fechaDevolucionEstimada: formData.fechaDevolucionEstimada,
      });
      onSuccess();
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(err.message || 'No se pudo registrar el préstamo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card modal-card" onClick={(e) => e.stopPropagation()}>
        <h2>Solicitar Préstamo</h2>
        <div className="modal-book-info">
          <p>
            <strong>Título:</strong> {book.titulo}
          </p>
          <p>
            <strong>Autor:</strong> {book.autor}
          </p>
          <p>
            <strong>ISBN:</strong> {book.isbn}
          </p>
          <p>
            <strong>Categoría:</strong> {book.categoria}
          </p>
          <p>
            <strong>Stock disponible:</strong> {book.stockDisponible} de {book.stockTotal}
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          {isAdmin && users.length > 0 && (
            <div className="form-group">
              <label htmlFor="userId">Usuario solicitante</label>
              <select
                id="userId"
                name="userId"
                value={formData.userId}
                onChange={handleChange}
                className={fieldErrors.userId ? 'input-error' : ''}
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre} ({u.matricula})
                  </option>
                ))}
              </select>
              {fieldErrors.userId && <span className="field-error">{fieldErrors.userId}</span>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="fechaDevolucionEstimada">Fecha de devolución estimada</label>
            <input
              id="fechaDevolucionEstimada"
              name="fechaDevolucionEstimada"
              type="date"
              min={today}
              value={formData.fechaDevolucionEstimada}
              onChange={handleChange}
              className={fieldErrors.fechaDevolucionEstimada ? 'input-error' : ''}
            />
            {fieldErrors.fechaDevolucionEstimada && (
              <span className="field-error">{fieldErrors.fechaDevolucionEstimada}</span>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Enviando...' : 'Confirmar Préstamo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
