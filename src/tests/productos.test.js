/* TIPO: pruebas de LÓGICA (funciones puras de utils/productos.js). */
import { describe, it, expect } from 'vitest'
import { esStockCritico, filtrarProductos, nivelStock, obtenerCategorias } from '../utils/productos.js'
import { PRODUCTOS } from './datosPrueba.js'

describe('Filtros del catálogo', () => {
  it('filtra por texto (nombre o código) y por categoría', () => {
    expect(filtrarProductos(PRODUCTOS, 'taladro', '')).toHaveLength(1)
    expect(filtrarProductos(PRODUCTOS, 'mc001', '')).toHaveLength(1)
    expect(filtrarProductos(PRODUCTOS, '', 'Herramientas')).toHaveLength(2)
    expect(filtrarProductos(PRODUCTOS, 'xyz', '')).toHaveLength(0)
  })

  it('obtiene categorías sin repetir', () => {
    const categorias = obtenerCategorias(PRODUCTOS)
    expect(categorias).toContain('Herramientas')
    expect(categorias.filter((c) => c === 'Herramientas')).toHaveLength(1)
  })

  it('detecta stock crítico (stock <= mínimo)', () => {
    expect(esStockCritico({ stock: 8, stockMinimo: 20 })).toBe(true)
    expect(esStockCritico({ stock: 30, stockMinimo: 10 })).toBe(false)
  })

  it('nivelStock: agotado, crítico, bajo (hasta 25 % sobre el mínimo) y normal', () => {
    // mínimo 20 -> stock bajo entre 21 y 25
    expect(nivelStock({ stock: 0, stockMinimo: 20 })).toBe('agotado')
    expect(nivelStock({ stock: 20, stockMinimo: 20 })).toBe('critico')
    expect(nivelStock({ stock: 25, stockMinimo: 20 })).toBe('bajo')
    expect(nivelStock({ stock: 26, stockMinimo: 20 })).toBe('normal')
  })
})
