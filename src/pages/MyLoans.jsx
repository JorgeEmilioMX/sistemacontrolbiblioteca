import { useCallback, useEffect, useState } from 'react';
import { getLoans } from '../services/loansService';

/** Pantalla A3: Mis Préstamos con filtro por estatus e indicador de vencimiento. */
export default function MyLoans() {
  const [loans, setLoans] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /** Obtiene el historial de préstamos del usuario autenticado. */
  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getLoans({ estatus: statusFilter });
      setLoans(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar tus préstamos.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  return (
    <div className="container">
      <div className="page-header">
        <h1>Mis Préstamos</h1>
        <p className="subtitle">Consulta el estado, vencimientos y fechas límite de tus libros</p>
      </div>

      <div className="filters-bar">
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

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Cargando préstamos...</span>
        </div>
      ) : loans.length === 0 ? (
        <div className="card empty-state">Aún no tienes préstamos registrados con este filtro.</div>
      ) : (
        <div className="table-wrapper card">
          <table className="table">
            <thead>
              <tr>
                <th>Libro</th>
                <th>ISBN</th>
                <th>Fecha Préstamo</th>
                <th>Fecha Límite</th>
                <th>Estatus</th>
                <th>Observaciones</th>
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
                      {loan.autor && <small className="subtitle">{loan.autor}</small>}
                    </td>
                    <td>{loan.isbn || '-'}</td>
                    <td>{loan.fechaPrestamo || '-'}</td>
                    <td>{loan.fechaDevolucionEstimada || '-'}</td>
                    <td>
                      <div className="badge-row">
                        <span className={`badge ${isReturned ? 'badge-success' : 'badge-warning'}`}>
                          {loan.estatus}
                        </span>
                        {isOverdue && <span className="badge badge-danger">Vencido</span>}
                      </div>
                    </td>
                    <td>{loan.observaciones || (isReturned ? 'Devuelto' : '-')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
