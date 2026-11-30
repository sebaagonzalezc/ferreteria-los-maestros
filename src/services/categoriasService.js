import { api } from './api.js'

export const listarCategorias = () => api.get('/categorias').then((r) => r.data)
