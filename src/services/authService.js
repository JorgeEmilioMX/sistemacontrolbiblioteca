import { apiFetch } from '../utils/apiFetch';

/** Inicia sesión con email y contraseña y devuelve el JWT y usuario autenticado. */
export function loginRequest({ email, password }) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/** Registra un nuevo usuario en la plataforma con rol USER por defecto. */
export function registerRequest({ nombre, matricula, email, password }) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      nombre,
      matricula,
      email,
      password,
      rol: 'USER',
    }),
  });
}

/** Obtiene el perfil del usuario autenticado para validar y restaurar la sesión. */
export function meRequest() {
  return apiFetch('/api/auth/me');
}
