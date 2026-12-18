import { api } from './api.js'

/* Devuelven { token, usuario }. */
export const iniciarSesion = (correo, password) =>
  api.post('/auth/login', { correo, password }).then((r) => r.data)

export const registrar = (datos) => api.post('/auth/registro', datos).then((r) => r.data)

/* Usuario dueño del token actual (sirve para validar la sesión al recargar). */
export const obtenerPerfil = () => api.get('/auth/perfil').then((r) => r.data)

/* Con el token actual (todavía válido) pide uno nuevo. Devuelve { token, usuario }. */
export const renovarToken = () => api.post('/auth/renovar').then((r) => r.data)
