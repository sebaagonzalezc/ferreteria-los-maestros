/* ============================================================
   sesion.js  —  Persistencia de la sesión en localStorage
   ------------------------------------------------------------
   Se guarda { token, usuario } para que la sesión siga activa al
   recargar la página. Nunca se guarda la contraseña.
   Seguridad:
   - El token es la credencial: el backend lo verifica en cada petición,
     así que editar el "usuario" o el rol en localStorage no da permisos
     reales en la API.
   - Al iniciar la app se descarta un token vencido y se valida contra
     GET /auth/perfil (ver App.jsx).
   ============================================================ */

const CLAVE_SESION = 'flm_sesion'

/* Lee el campo "exp" (vencimiento, en segundos) del token.
   El payload de un JWT es JSON en base64url: se puede leer sin la clave
   (lo que no se puede es FALSIFICAR la firma). */
export function tokenVencido(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()
  } catch {
    return true // si no se puede leer, se trata como vencido
  }
}

export function leerSesion() {
  try {
    const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION))
    if (!sesion?.token || !sesion?.usuario || tokenVencido(sesion.token)) return null
    return sesion
  } catch {
    return null
  }
}

export function leerToken() {
  return leerSesion()?.token ?? null
}

export function guardarSesion(token, usuario) {
  try {
    localStorage.setItem(CLAVE_SESION, JSON.stringify({ token, usuario }))
  } catch (error) {
    console.warn('No se pudo guardar la sesión:', error)
  }
}

export function borrarSesion() {
  try {
    localStorage.removeItem(CLAVE_SESION)
  } catch {
    // nada que borrar
  }
}
