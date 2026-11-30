/* Llamadas REST de productos: GET, POST, PUT y DELETE sobre /productos. */
import { api } from './api.js'

export const listarProductos = () => api.get('/productos').then((r) => r.data)
export const obtenerProducto = (codigo) => api.get(`/productos/${encodeURIComponent(codigo)}`).then((r) => r.data)
export const crearProducto = (producto) => api.post('/productos', producto).then((r) => r.data)
export const actualizarProducto = (codigo, producto) =>
  api.put(`/productos/${encodeURIComponent(codigo)}`, producto).then((r) => r.data)
export const eliminarProducto = (codigo) => api.delete(`/productos/${encodeURIComponent(codigo)}`)
