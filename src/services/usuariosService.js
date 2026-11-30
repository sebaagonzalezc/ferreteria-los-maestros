/* Llamadas REST de usuarios (el backend exige rol administrador). */
import { api } from './api.js'

const ruta = (correo) => `/usuarios/${encodeURIComponent(correo)}`

export const listarUsuarios = () => api.get('/usuarios').then((r) => r.data)
export const obtenerUsuario = (correo) => api.get(ruta(correo)).then((r) => r.data)
export const crearUsuario = (usuario) => api.post('/usuarios', usuario).then((r) => r.data)
export const actualizarUsuario = (correo, usuario) => api.put(ruta(correo), usuario).then((r) => r.data)
export const eliminarUsuario = (correo) => api.delete(ruta(correo))
