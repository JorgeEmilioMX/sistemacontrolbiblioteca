const TOKEN_KEY = 'biblioteca_token';
const USER_KEY = 'biblioteca_user';

/** Guarda el token JWT y los datos del usuario en localStorage. */
export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Obtiene el token JWT almacenado en localStorage. */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/** Obtiene el objeto de usuario almacenado en localStorage. */
export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Limpia el token JWT y los datos de usuario de localStorage. */
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
