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
