# Sistema de Control de Biblioteca Universitaria — Web (React + Vite)

Aplicación **Single Page Application (SPA)** desarrollada para el **Proyecto A: Sistema de Control de Biblioteca Universitaria** de la **Universidad Tecnológica El Retoño (UTR)** — Ingeniería en Desarrollo y Gestión de Software (9° Cuatrimestre), **Equipo `equipo-a2`**.

---

## Tecnologías Utilizadas

- **React 19** + **Vite 8**
- **React Router DOM 7** (rutas públicas, protegidas y control de acceso por rol)
- **Fetch API** mediante cliente HTTP genérico (`apiFetch`)
- **localStorage** para persistencia de sesión JWT
- **oxlint** para análisis estático de código

---

## Arquitectura de Seguridad y Manejo de Errores

Todas las peticiones hacia la API RESTful incluyen el esquema de **doble token JWT**:

- `x-api-token`: Token de aplicación del equipo (`equipo-a2`) leído desde variables de entorno.
- `Authorization: Bearer <token>`: JWT de sesión del usuario autenticado.

El cliente genérico [`src/utils/apiFetch.js`](src/utils/apiFetch.js) gestiona de forma centralizada las respuestas HTTP:

| Código | Comportamiento implementado |
| :--- | :--- |
| **`400`** | Muestra mensajes de validación por campo debajo de cada input y alerta general. |
| **`401`** | Limpia automáticamente `localStorage`, cierra la sesión y redirige a `/login` (excepto en credenciales inválidas del login). |
| **`403`** | Muestra alerta de error o vista dedicada de **403 — Acceso Restringido**. |
| **`404`** | Muestra mensaje de recurso no encontrado o vista **404**. |
| **`409`** | Informa al usuario el conflicto exacto devuelto por la API (sin stock, duplicado, préstamo ya devuelto, etc.). |
| **`429`** | Indica al usuario esperar unos segundos antes de reintentar por límite de peticiones. |

---

## Pantallas y Flujos Implementados

### Flujo Público
- **Iniciar Sesión (`/login`):** Formulario controlado con validación de campos y almacenamiento del JWT.
- **Registro (`/register`):** Alta de nuevos estudiantes con rol `USER` por defecto.

### Flujo Autenticado (`USER` y `ADMIN`)
- **Catálogo de Libros (`/`):** Búsqueda en tiempo real (título, autor, ISBN), filtro por categoría (`/api/books/categories`) y disponibilidad, más solicitud de préstamo mediante modal.
- **Mis Préstamos (`/mis-prestamos`):** Historial y préstamos activos con filtro por estatus (`PRESTADO`, `DEVUELTO`) e indicador de `Vencido`.
- **Mi Perfil (`/perfil`):** Consulta de datos del usuario autenticado, rol, estatus y cierre de sesión.

### Flujo Exclusivo `ADMIN` (`/admin`)
- **Libros:** Alta y edición de libros (`isbn`, `titulo`, `autor`, `categoria`, `stockTotal`).
- **Préstamos Activos:** Listado general con filtro por estatus, observaciones y registro de devoluciones.
- **Gestión de Usuarios:** Buscador por nombre/matrícula/correo, filtros por rol y estatus, cambio de rol (`USER` / `ADMIN`) y activación/desactivación de cuentas.

---

## Estructura del Proyecto

```text
├── public/
├── src/
│   ├── components/
│   │   ├── admin/
│   │   │   ├── ActiveLoansTab.jsx
│   │   │   ├── BookFormModal.jsx
│   │   │   └── UsersManagementTab.jsx
│   │   ├── LoanRequestModal.jsx
│   │   ├── NavBar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── AdminPanel.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── MyLoans.jsx
│   │   ├── NotFound.jsx
│   │   ├── Perfil.jsx
│   │   └── Register.jsx
│   ├── services/
│   │   ├── authService.js
│   │   ├── booksService.js
│   │   ├── loansService.js
│   │   └── usersService.js
│   ├── utils/
│   │   ├── apiFetch.js
│   │   └── storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Instalación y Ejecución Local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia `.env.example` a `.env` en la raíz del proyecto web y coloca tus valores:
   ```env
   VITE_API_URL=https://proyecto-idgs9-v1.onrender.com
   VITE_API_APP_TOKEN=tu-token-de-aplicacion
   ```
   *(Nota: `apiFetch.js` también es compatible con `VITE_API_BASE_URL`.)*

3. **Ejecutar en modo desarrollo:**
   ```bash
   npm run dev
   ```

4. **Validar linter y generar compilación de producción:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Despliegue en Vercel

El proyecto incluye el archivo [`vercel.json`](vercel.json) con la regla de reescritura hacia `/index.html` para evitar errores `404` al recargar rutas de la SPA.

1. Importa el repositorio en [Vercel](https://vercel.com/).
2. Selecciona **Framework Preset: Vite**.
3. Configura las variables de entorno en **Settings > Environment Variables**:
   - `VITE_API_URL`
   - `VITE_API_APP_TOKEN`
4. Haz clic en **Deploy**.

---

## Flujo de Trabajo GitFlow

- `main`: Rama de producción (código estable y desplegado).
- `develop`: Rama de integración continua.
- `feature/*`: Nuevas pantallas o módulos.
- `fix/*`: Corrección de errores puntuales.
