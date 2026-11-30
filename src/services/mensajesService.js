/* Mensajes del formulario de Contacto: enviar (público) y listar (personal). */
import { api } from './api.js'

export const enviarMensaje = (mensaje) => api.post('/mensajes', mensaje).then((r) => r.data)
export const listarMensajes = () => api.get('/mensajes').then((r) => r.data)
