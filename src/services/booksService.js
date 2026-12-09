import { apiFetch } from '../utils/apiFetch';

/** Obtiene el catálogo de libros con filtros opcionales de búsqueda, categoría y disponibilidad. */
export function getBooks({ search = '', categoria = '', disponible = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (categoria) params.set('categoria', categoria);
  if (disponible !== '') params.set('disponible', disponible);
  const query = params.toString();
  return apiFetch(`/api/books${query ? `?${query}` : ''}`);
}

/** Obtiene la lista de categorías únicas de libros para poblar los filtros. */
export function getBookCategories() {
  return apiFetch('/api/books/categories');
}

/** Obtiene el detalle de un libro específico por su identificador. */
export function getBookById(id) {
  return apiFetch(`/api/books/${id}`);
}

/** Registra un nuevo libro en el catálogo universitario (ADMIN). */
export function createBook(bookData) {
  return apiFetch('/api/books', {
    method: 'POST',
    body: JSON.stringify(bookData),
  });
}

/** Actualiza los datos o el stock de un libro existente (ADMIN). */
export function updateBook(id, bookData) {
  return apiFetch(`/api/books/${id}`, {
    method: 'PUT',
    body: JSON.stringify(bookData),
  });
}
