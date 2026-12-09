import { Link } from 'react-router-dom';

/** Página 404 para rutas no encontradas. */
export default function NotFound() {
  return (
    <div className="container">
      <div className="card error-card">
        <h1>404 — Página no encontrada</h1>
        <p>La ruta que estás buscando no existe o fue movida.</p>
        <Link to="/" className="btn btn-primary">
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
}
