import { useCallback, useEffect, useState } from 'react';
import LoanRequestModal from '../components/LoanRequestModal';
import { getBookCategories, getBooks } from '../services/booksService';

/** Pantalla A1: Catálogo de Libros con búsqueda en tiempo real y filtros por categoría y disponibilidad. */
export default function Dashboard() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoria, setCategoria] = useState('');
  const [disponible, setDisponible] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);

  /** Carga las categorías disponibles desde /api/books/categories. */
  const loadCategories = useCallback(async () => {
    try {
      const data = await getBookCategories();
      if (Array.isArray(data)) {
        setCategories(data);
      }
    } catch {
      setCategories([]);
    }
  }, []);

  /** Consulta el catálogo de libros aplicando los filtros actuales. */
  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBooks({
        search: search.trim(),
        categoria,
        disponible,
      });
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar el catálogo de libros.');
    } finally {
      setLoading(false);
    }
  }, [search, categoria, disponible]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  /** Selecciona un libro para abrir el modal de solicitud de préstamo. */
  const handleSelect = (book) => {
    setSuccessMsg('');
    setSelectedBook(book);
  };

  /** Actualiza el catálogo tras confirmar un préstamo exitoso. */
  const handleLoanSuccess = () => {
    setSelectedBook(null);
    setSuccessMsg('Préstamo solicitado correctamente.');
    loadBooks();
  };

  const categoryOptions =
    categories.length > 0
      ? categories
      : Array.from(new Set(books.map((b) => b.categoria).filter(Boolean)));

  return (
    <div className="container">
      <div className="page-header">
        <h1>Catálogo de Libros</h1>
        <p className="subtitle">Explora los títulos disponibles y solicita tu préstamo</p>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título, autor o ISBN..."
          className="search-input"
        />
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="select-input"
          aria-label="Filtrar por categoría"
        >
          <option value="">Todas las categorías</option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={disponible}
          onChange={(e) => setDisponible(e.target.value)}
          className="select-input"
          aria-label="Filtrar por disponibilidad"
        >
          <option value="">Toda disponibilidad</option>
          <option value="true">Disponibles</option>
          <option value="false">Sin stock</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {loading ? (
        <div className="loading-box">
          <div className="spinner" />
          <span>Cargando catálogo...</span>
        </div>
      ) : books.length === 0 ? (
        <div className="card empty-state">No se encontraron libros con los filtros actuales.</div>
      ) : (
        <div className="books-grid">
          {books.map((book) => {
            const isAvailable = Number(book.stockDisponible) > 0;
            return (
              <article key={book.id} className="card book-card">
                <div className="book-card-header">
                  <span className="badge badge-category">{book.categoria}</span>
                  <span className={`badge ${isAvailable ? 'badge-success' : 'badge-danger'}`}>
                    Stock: {book.stockDisponible} / {book.stockTotal}
                  </span>
                </div>
                <h3>{book.titulo}</h3>
                <p className="book-author">{book.autor}</p>
                <p className="book-isbn">ISBN: {book.isbn}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!isAvailable}
                  onClick={() => handleSelect(book)}
                >
                  {isAvailable ? 'Solicitar Préstamo' : 'Sin stock'}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {selectedBook && (
        <LoanRequestModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onSuccess={handleLoanSuccess}
        />
      )}
    </div>
  );
}
