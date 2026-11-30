/* TIPOS: RENDERIZADO CONDICIONAL, PROPS, ESTADO (cupón), EVENTOS y
   llamada a la API para pagar (POST /boletas mockeado). */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Carrito } from '../pages/Carrito.jsx'
import { comprar } from '../services/boletasService.js'
import { listarProductos } from '../services/productosService.js'
import { BOLETA, CLIENTE, errorApi, PRODUCTOS } from './datosPrueba.js'

vi.mock('../services/productosService.js')
vi.mock('../services/boletasService.js')

function dibujar(props) {
  const funciones = { onCambiarCantidad: vi.fn(), onEliminar: vi.fn(), onVaciar: vi.fn() }
  render(
    <MemoryRouter initialEntries={['/carrito']}>
      <Routes>
        <Route path="/carrito" element={<Carrito carrito={[]} sesion={CLIENTE} {...funciones} {...props} />} />
        <Route path="/login" element={<h1>Página de login</h1>} />
      </Routes>
    </MemoryRouter>,
  )
  return funciones
}

// 2 martillos ($7.990 c/u) + 1 cemento ($5.990) = $21.970
const carritoConProductos = [
  { codigo: 'HM001', cantidad: 2 },
  { codigo: 'MC001', cantidad: 1 },
]

describe('Página Carrito', () => {
  beforeEach(() => {
    listarProductos.mockResolvedValue(PRODUCTOS)
  })

  it('si está vacío muestra el mensaje de carrito vacío', async () => {
    dibujar()
    expect(await screen.findByText('Tu carrito está vacío.')).toBeInTheDocument()
  })

  it('lista los productos y calcula el total', async () => {
    dibujar({ carrito: carritoConProductos })
    expect(await screen.findByText('Martillo carpintero 500g')).toBeInTheDocument()
    expect(screen.getByText('Cemento Polpaico gris 25 kg')).toBeInTheDocument()
    expect(screen.getAllByText('$21.970')).toHaveLength(2)   // subtotal y total
  })

  it('aplica un cupón válido (vista previa del descuento)', async () => {
    dibujar({ carrito: carritoConProductos })
    await userEvent.type(await screen.findByLabelText('¿Tienes un cupón?'), 'MAESTRO10')
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByText('¡Cupón aplicado! 10% de descuento.')).toBeInTheDocument()
    expect(screen.getByText('-$2.197')).toBeInTheDocument()
    expect(screen.getByText('$19.773')).toBeInTheDocument()
  })

  it('rechaza un cupón inválido', async () => {
    dibujar({ carrito: carritoConProductos })
    await userEvent.type(await screen.findByLabelText('¿Tienes un cupón?'), 'TRUCHO')
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByText('El cupón no es válido.')).toBeInTheDocument()
  })

  it('pagar envía SOLO códigos, cantidades y cupón; muestra la boleta del backend', async () => {
    comprar.mockResolvedValue(BOLETA)
    const { onVaciar } = dibujar({ carrito: carritoConProductos })
    await userEvent.type(await screen.findByLabelText('¿Tienes un cupón?'), 'maestro10')
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Pagar' }))

    expect(comprar).toHaveBeenCalledWith(carritoConProductos, 'MAESTRO10')
    expect(await screen.findByText('¡Gracias por tu compra!')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()   // número de boleta
    expect(onVaciar).toHaveBeenCalledTimes(1)
  })

  it('si el backend responde sin stock, muestra el error y NO vacía el carrito', async () => {
    comprar.mockRejectedValue(errorApi(409, 'No hay stock suficiente de "Martillo carpintero 500g"'))
    const { onVaciar } = dibujar({ carrito: carritoConProductos })
    await userEvent.click(await screen.findByRole('button', { name: 'Pagar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay stock suficiente')
    expect(onVaciar).not.toHaveBeenCalled()
  })

  it('si se pide más que el stock, avisa cuántas quedan y no deja pagar', async () => {
    dibujar({ carrito: [{ codigo: 'EL011', cantidad: 9 }] })   // ampolleta: stock 8
    expect(await screen.findByText('Solo quedan 8 disponibles.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pagar' })).toBeDisabled()
  })

  it('sin sesión, el botón lleva al login', async () => {
    dibujar({ carrito: carritoConProductos, sesion: null })
    await userEvent.click(await screen.findByRole('button', { name: 'Inicia sesión para pagar' }))
    expect(screen.getByText('Página de login')).toBeInTheDocument()
    expect(comprar).not.toHaveBeenCalled()
  })

  it('el botón de quitar avisa al padre', async () => {
    const { onEliminar } = dibujar({ carrito: carritoConProductos })
    await userEvent.click(await screen.findByRole('button', { name: 'Quitar Martillo carpintero 500g' }))
    expect(onEliminar).toHaveBeenCalledWith('HM001')
  })
})
