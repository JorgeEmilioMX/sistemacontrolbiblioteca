import { useEffect, useState } from 'react';
import { createBook, getBooks, updateBook } from '../../services/booksService';

const INITIAL_FORM = {
  isbn: '',
  titulo: '',
  autor: '',
  categoria: '',
  stockTotal: '',
};

/** Pestaña 1 de A4: Registrar y editar libros del catálogo universitario. */
export default function BookFormModal() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  /** Carga la lista completa de libros desde la API. */
  const loadBooks = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBooks();
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los libros.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  /** Actualiza los campos del formulario controlado y limpia errores del campo editado. */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /** Carga los datos de un libro existente en el formulario para editarlo. */
  const handleSelect = (book) => {
    setError('');
    setSuccess('');
    setFieldErrors({});
    setEditingId(book.id);
    setForm({
      isbn: book.isbn || '',
      titulo: book.titulo || '',
      autor: book.autor || '',
      categoria: book.categoria || '',
      stockTotal: String(book.stockTotal ?? book.stockDisponible ?? ''),
    });
  };

  /** Cancela el modo edición y reinicia el formulario. */
  const handleCancelEdit = () => {
    setEditingId(null);
    setFieldErrors({});
    setForm(INITIAL_FORM);
  };

  /** Valida y envía el formulario para registrar o actualizar un libro. */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setFieldErrors({});

    if (!form.titulo.trim() || !form.autor.trim() || !form.stockTotal) {
      setError('Título, autor y stock total son obligatorios.');
      return;
    }

    if (!editingId && (!form.isbn.trim() || !form.categoria.trim())) {
      setError('ISBN y categoría son obligatorios al registrar un libro.');
      return;
    }

    const parsedStock = Number(form.stockTotal);
    if (!Number.isInteger(parsedStock) || parsedStock < 1) {
      setFieldErrors({ stockTotal: 'El stock total debe ser un número entero mayor o igual a 1.' });
      setError('El stock total debe ser un número entero mayor o igual a 1.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateBook(editingId, {
          titulo: form.titulo.trim(),
          autor: form.autor.trim(),
          categoria: form.categoria.trim(),
          stockTotal: Number(form.stockTotal),
        });
        setSuccess('Libro actualizado correctamente.');
      } else {
        await createBook({
          isbn: form.isbn.trim(),
          titulo: form.titulo.trim(),
          autor: form.autor.trim(),
          categoria: form.categoria.trim(),
          stockTotal: Number(form.stockTotal),
        });
        setSuccess('Libro registrado correctamente.');
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      await loadBooks();
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(err.message || 'No se pudo guardar el libro.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-section">
      <div className="card">
        <h2>{editingId ? 'Editar Libro' : 'Registrar Nuevo Libro'}</h2>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="form form-grid">
          <div className="form-group">
            <label htmlFor="isbn">ISBN</label>
            <input
              id="isbn"
              name="isbn"
              type="text"
              value={form.isbn}
              onChange={handleChange}
              disabled={Boolean(editingId)}
              placeholder="978-0132350884"
              className={fieldErrors.isbn ? 'input-error' : ''}
            />
            {fieldErrors.isbn && <span className="field-error">{fieldErrors.isbn}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="titulo">Título</label>
            <input
              id="titulo"
              name="titulo"
              type="text"
              value={form.titulo}
              onChange={handleChange}
              placeholder="Clean Code"
              className={fieldErrors.titulo ? 'input-error' : ''}
            />
            {fieldErrors.titulo && <span className="field-error">{fieldErrors.titulo}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="autor">Autor</label>
            <input
              id="autor"
              name="autor"
              type="text"
              value={form.autor}
              onChange={handleChange}
              placeholder="Robert C. Martin"
              className={fieldErrors.autor ? 'input-error' : ''}
            />
            {fieldErrors.autor && <span className="field-error">{fieldErrors.autor}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="categoria">Categoría</label>
            <input
              id="categoria"
              name="categoria"
              type="text"
              value={form.categoria}
              onChange={handleChange}
              placeholder="Software"
              className={fieldErrors.categoria ? 'input-error' : ''}
            />
            {fieldErrors.categoria && <span className="field-error">{fieldErrors.categoria}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="stockTotal">Stock Total</label>
            <input
              id="stockTotal"
              name="stockTotal"
              type="number"
              min="1"
              value={form.stockTotal}
              onChange={handleChange}
              placeholder="5"
              className={fieldErrors.stockTotal ? 'input-error' : ''}
            />
            {fieldErrors.stockTotal && <span className="field-error">{fieldErrors.stockTotal}</span>}
          </div>
          <div className="form-actions">
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancelEdit}
                disabled={submitting}
              >
                Cancelar
              </button>
            )}
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Guardando...' : editingId ? 'Actualizar Libro' : 'Registrar Libro'}
            </button>
          </div>
        </form>
      </div>

      <div className="card table-wrapper">
        <h3>Libros Registrados</h3>
        {loading ? (
          <div className="loading-box">
            <div className="spinner" />
            <span>Cargando libros...</span>
          </div>
        ) : books.length === 0 ? (
          <p className="empty-state">No hay libros registrados en el catálogo.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ISBN</th>
                <th>Título</th>
                <th>Autor</th>
                <th>Categoría</th>
                <th>Disponibilidad</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book.id}>
                  <td>{book.isbn}</td>
                  <td>{book.titulo}</td>
                  <td>{book.autor}</td>
                  <td>
                    <span className="badge badge-category">{book.categoria}</span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        Number(book.stockDisponible) > 0 ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {book.stockDisponible} / {book.stockTotal}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleSelect(book)}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
