import { apiFetch } from '../utils/apiFetch';

/** Solicita el préstamo de un libro indicando fecha de devolución estimada. */
export function requestLoan({ bookId, userId, fechaDevolucionEstimada }) {
  const payload = { bookId, fechaDevolucionEstimada };
  if (userId) {
    payload.userId = Number(userId);
  }
  return apiFetch('/api/loans/books', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Obtiene los préstamos registrados con filtro opcional por estatus (ADMIN ve todos; USER solo propios). */
export function getLoans({ estatus = '' } = {}) {
  const params = new URLSearchParams();
  if (estatus) params.set('estatus', estatus);
  const query = params.toString();
  return apiFetch(`/api/loans/books${query ? `?${query}` : ''}`);
}

/** Registra la devolución de un préstamo activo con observaciones opcionales (ADMIN). */
export function returnLoan(loanId, { observaciones = '' } = {}) {
  return apiFetch(`/api/loans/books/${loanId}/return`, {
    method: 'PATCH',
    body: JSON.stringify({ observaciones }),
  });
}
