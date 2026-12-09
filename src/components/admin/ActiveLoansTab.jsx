import { useCallback, useEffect, useState } from 'react';
import { getLoans, returnLoan } from '../../services/loansService';

/** Pestaña 2 de A4: Control de préstamos activos y registro de devoluciones. */
export default function ActiveLoansTab() {
  const [loans, setLoans] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [observationsById, setObservationsById] = useState({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  /** Obtiene los préstamos de la biblioteca aplicando el filtro de estatus seleccionado. */
  const loadLoans = useCallback(async (estatus = statusFilter) => {
    setLoading(true);
    setError('');
    try {
      const data = await getLoans({ estatus });
      setLoans(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los préstamos.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadLoans(statusFilter);
  }, [loadLoans, statusFilter]);

  /** Actualiza el texto de observaciones para un préstamo específico. */
  const handleChange = (loanId, value) => {
    setObservationsById((prev) => ({ ...prev, [loanId]: value }));
  };

  /** Registra la devolución de un préstamo activo mediante PATCH /api/loans/books/{id}/return. */
  const handleReturn = async (loanId) => {
    setError('');
    setSuccess('');
    setProcessingId(loanId);
    try {
      await returnLoan(loanId, {
        observaciones: observationsById[loanId]?.trim() || 'Entregado en buen estado',
      });
      setSuccess(`Devolución registrada para el préstamo #${loanId}.`);
      await loadLoans(statusFilter);
    } catch (err) {
      setError(err.message || 'Error al registrar la devolución.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="card table-wrapper">
      <div className="section-header-row">
        <h2>Control de Préstamos</h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select-input"
          aria-label="Filtrar préstamos por estatus"
        >
          <option value="">Todos los estatus</option>
          <option value="PRESTADO">PRESTADO</option>
          <option value="DEVUELTO">DEVUELTO</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Cargando préstamos...</span>
        </div>
      ) : loans.length === 0 ? (
        <p className="empty-state">No hay préstamos registrados con este filtro.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Libro</th>
              <th>Usuario</th>
              <th>Préstamo</th>
              <th>Fecha Límite</th>
              <th>Estatus</th>
              <th>Observaciones</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((loan) => {
              const id = loan.loanId ?? loan.id;
              const isReturned = loan.estatus === 'DEVUELTO';
              const isOverdue = Boolean(loan.vencido) && !isReturned;
              return (
                <tr key={id}>
                  <td>
                    <div>{loan.libro}</div>
                    <small className="subtitle">{loan.isbn}</small>
                  </td>
                  <td>
                    <div>{loan.usuario}</div>
                    <small className="subtitle">{loan.matricula}</small>
                  </td>
                  <td>{loan.fechaPrestamo || '-'}</td>
                  <td>{loan.fechaDevolucionEstimada || '-'}</td>
                  <td>
                    <div className="badge-row">
                      <span className={`badge ${isReturned ? 'badge-success' : 'badge-warning'}`}>
                        {loan.estatus}
                      </span>
                      {isOverdue && <span className="badge badge-danger">VENCIDO</span>}
                    </div>
                  </td>
                  <td>
                    {isReturned ? (
                      <span>{loan.observaciones || 'Devuelto'}</span>
                    ) : (
                      <input
                        type="text"
                        placeholder="Observaciones..."
                        value={observationsById[id] || ''}
                        onChange={(e) => handleChange(id, e.target.value)}
                        disabled={processingId === id}
                      />
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={isReturned || processingId === id}
                      onClick={() => handleReturn(id)}
                    >
                      {processingId === id
                        ? 'Procesando...'
                        : isReturned
                        ? 'Devuelto'
                        : 'Registrar Devolución'}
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
