import { api } from './api.js'

/* Devuelven { token, usuario }. */
export const iniciarSesion = (correo, password) =>
  api.post('/auth/login', { correo, password }).then((r) => r.data)

export const registrar = (datos) => api.post('/auth/registro', datos).then((r) => r.data)

/* Usuario dueño del token actual (sirve para validar la sesión al recargar). */
export const obtenerPerfil = () => api.get('/auth/perfil').then((r) => r.data)
