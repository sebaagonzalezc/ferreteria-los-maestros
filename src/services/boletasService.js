/* Flujo de compra y consulta de boletas. */
import { api } from './api.js'

/* Solo se envían códigos y cantidades: el backend calcula precios y total. */
export const comprar = (carrito, cupon) =>
  api.post('/boletas', { items: carrito, cupon }).then((r) => r.data)

export const listarMisBoletas = () => api.get('/boletas/mias').then((r) => r.data)
export const listarBoletas = () => api.get('/boletas').then((r) => r.data)
export const obtenerBoleta = (numero) => api.get(`/boletas/${numero}`).then((r) => r.data)
