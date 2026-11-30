/* Funciones puras sobre productos (los datos ahora vienen de la API). */

export const UNIDADES = ['Unidad', 'Saco', 'Galón', 'Litro', 'Metro', 'Kilo', 'Caja']

/* Categorías únicas (sin repetir) de una lista de productos, para el filtro. */
export function obtenerCategorias(productos) {
  return [...new Set(productos.map((p) => p.categoria))]
}

/* Filtra por texto (nombre o código) y por categoría ("" = todas).
   Se filtra en el navegador: el catálogo se pide una vez y no se hace
   una petición al servidor por cada letra escrita. */
export function filtrarProductos(productos, texto, categoria) {
  const buscado = texto.toLowerCase().trim()
  return productos.filter((p) => {
    const coincideTexto =
      p.nombre.toLowerCase().includes(buscado) || p.codigo.toLowerCase().includes(buscado)
    const coincideCategoria = categoria === '' || p.categoria === categoria
    return coincideTexto && coincideCategoria
  })
}

/* ¿Está en stock crítico? (stock menor o igual al mínimo) */
export function esStockCritico(producto) {
  return producto.stock <= producto.stockMinimo
}

/* Regla INTERNA del negocio: "stock bajo" = el stock ya está cerca del mínimo
   (hasta un 25 % por sobre él). Es un aviso solo para el personal, para reponer
   antes de llegar a crítico. Se cambia aquí y aplica en toda la app. */
export const MARGEN_STOCK_BAJO = 0.25

/* Nivel de stock: 'agotado' | 'critico' | 'bajo' | 'normal'.
   Ej. mínimo 20: 0 = agotado · 1 a 20 = crítico · 21 a 25 = bajo · 26 o más = normal */
export function nivelStock(producto) {
  if (producto.stock <= 0) return 'agotado'
  if (producto.stock <= producto.stockMinimo) return 'critico'
  if (producto.stock <= producto.stockMinimo * (1 + MARGEN_STOCK_BAJO)) return 'bajo'
  return 'normal'
}
