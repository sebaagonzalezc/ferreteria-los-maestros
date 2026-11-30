/* ============================================================
   api.js  —  Cliente HTTP (axios) para hablar con el backend
   ------------------------------------------------------------
   Todas las llamadas a la API pasan por esta instancia:
   - baseURL: la dirección del backend, leída de VITE_API_URL (.env).
   - Interceptor de PETICIÓN: si hay sesión, agrega el token en la
     cabecera Authorization: Bearer <token>. Se escribe UNA vez aquí
     y no en cada llamada.
   - Interceptor de RESPUESTA: si el backend responde 401 a una petición
     que llevaba token (token vencido o inválido), avisa a la App con un
     evento para que cierre la sesión.
   ============================================================ */
import axios from 'axios'
import { leerToken } from '../utils/sesion.js'

export const EVENTO_SESION_EXPIRADA = 'flm:sesion-expirada'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = leerToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const llevabaToken = Boolean(error.config?.headers?.Authorization)
    if (error.response?.status === 401 && llevabaToken) {
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA))
    }
    return Promise.reject(error)
  },
)

/* Convierte un error de axios en un texto para mostrar al usuario. */
export function mensajeDeError(error) {
  if (error.response?.data?.error) return error.response.data.error // mensaje del backend
  if (error.request) return 'No se pudo conectar con el servidor. ¿Está encendida la API?'
  return error.message
}

/* Errores por campo que manda el backend en un 400 ({ detalles: { precio: '...' } }). */
export function detallesDeError(error) {
  return error.response?.data?.detalles ?? {}
}
