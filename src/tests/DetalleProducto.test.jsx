/* TIPOS: parámetro de ruta (useParams) + datos desde la API (mock),
   RENDERIZADO CONDICIONAL, ESTADO (cantidad) y EVENTOS (+ mock vi.fn). */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DetalleProducto } from '../pages/DetalleProducto.jsx'
import { listarProductos, obtenerProducto } from '../services/productosService.js'
import { errorApi, PRODUCTOS } from './datosPrueba.js'

vi.mock('../services/productosService.js')

function abrirDetalle(codigo, onAgregar = vi.fn()) {
  render(
    <MemoryRouter initialEntries={[`/producto/${codigo}`]}>
      <Routes>
        <Route path="/producto/:codigo" element={<DetalleProducto onAgregar={onAgregar} />} />
      </Routes>
    </MemoryRouter>,
  )
  return onAgregar
}

describe('Página DetalleProducto', () => {
  beforeEach(() => {
    listarProductos.mockResolvedValue(PRODUCTOS)
    obtenerProducto.mockImplementation(async (codigo) => {
      const producto = PRODUCTOS.find((p) => p.codigo === codigo)
      if (!producto) throw errorApi(404, `No existe el producto ${codigo}`)
      return producto
    })
  })

  it('pide a la API el producto del código que viene en la URL', async () => {
    abrirDetalle('HE001')
    expect(await screen.findByRole('heading', { level: 1, name: 'Taladro percutor 650W 13mm' })).toBeInTheDocument()
    expect(obtenerProducto).toHaveBeenCalledWith('HE001')
    expect(screen.getByText('$79.990')).toBeInTheDocument()
    // Relacionados: el otro producto de "Herramientas"
    expect(await screen.findByText('Martillo carpintero 500g')).toBeInTheDocument()
  })

  it('agrega la cantidad elegida al carrito', async () => {
    const onAgregar = abrirDetalle('HM001')
    const cantidad = await screen.findByLabelText('Cantidad:')
    await userEvent.clear(cantidad)
    await userEvent.type(cantidad, '3')
    await userEvent.click(screen.getByRole('button', { name: /añadir al carrito/i }))
    expect(onAgregar).toHaveBeenCalledWith(expect.objectContaining({ codigo: 'HM001' }), 3)
  })

  it('avisa "stock crítico" cuando corresponde', async () => {
    abrirDetalle('EL011')   // ampolleta: stock 8, mínimo 20
    expect(await screen.findByText(/¡Solo quedan 8 unidad!/)).toBeInTheDocument()
  })

  it('si la API responde 404 muestra "Producto no encontrado"', async () => {
    abrirDetalle('NOEXISTE')
    expect(await screen.findByText(/Producto no encontrado/)).toBeInTheDocument()
  })
})
