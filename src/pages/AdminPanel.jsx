import { useState } from 'react';
import ActiveLoansTab from '../components/admin/ActiveLoansTab';
import BookFormModal from '../components/admin/BookFormModal';
import UsersManagementTab from '../components/admin/UsersManagementTab';

/** Pantalla A4: Panel de Administrador dividido en 3 pestañas (Libros, Préstamos y Usuarios). */
export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('books');

  return (
    <div className="container">
      <div className="page-header">
        <h1>Panel de Administrador</h1>
        <p className="subtitle">Gestión de catálogo, devoluciones y usuarios</p>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'books' ? 'active' : ''}`}
          onClick={() => setActiveTab('books')}
        >
          Libros
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'loans' ? 'active' : ''}`}
          onClick={() => setActiveTab('loans')}
        >
          Préstamos Activos
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Usuarios
        </button>
      </div>

      {activeTab === 'books' && <BookFormModal />}
      {activeTab === 'loans' && <ActiveLoansTab />}
      {activeTab === 'users' && <UsersManagementTab />}
    </div>
  );
}
