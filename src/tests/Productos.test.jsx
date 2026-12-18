/* TIPOS: datos desde la API (servicio mockeado), ESTADO (buscador y filtro) y EVENTOS. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Productos } from '../pages/Productos.jsx'
import { listarProductos } from '../services/productosService.js'
import { errorApi, PRODUCTOS } from './datosPrueba.js'

vi.mock('../services/productosService.js')

function dibujar() {
  return render(
    <MemoryRouter>
      <Productos onAgregar={() => {}} />
    </MemoryRouter>,
  )
}

describe('Página Productos', () => {
  beforeEach(() => {
    listarProductos.mockResolvedValue(PRODUCTOS)
  })

  it('el buscador SUGIERE los nombres de los productos (datalist)', async () => {
    dibujar()
    await screen.findByText('6 producto(s)')
    const buscador = screen.getByRole('combobox', { name: 'Buscar productos' })
    const lista = document.getElementById(buscador.getAttribute('list'))
    expect(lista.tagName).toBe('DATALIST')
    expect([...lista.querySelectorAll('option')].map((o) => o.value)).toEqual(PRODUCTOS.map((p) => p.nombre))
  })

  it('muestra "Cargando" y luego los productos que responde GET /productos', async () => {
    dibujar()
    expect(screen.getByText('Cargando productos...')).toBeInTheDocument()
    expect(await screen.findByText('6 producto(s)')).toBeInTheDocument()
    expect(listarProductos).toHaveBeenCalledTimes(1)
  })

  it('al escribir en el buscador, el estado cambia y se filtra la lista', async () => {
    dibujar()
    await screen.findByText('6 producto(s)')
    const buscador = screen.getByLabelText('Buscar productos')
    await userEvent.type(buscador, 'taladro')

    expect(buscador).toHaveValue('taladro')
    expect(screen.getByText('1 producto(s)')).toBeInTheDocument()
    expect(screen.getByText('Taladro percutor 650W 13mm')).toBeInTheDocument()
    expect(screen.queryByText('Martillo carpintero 500g')).not.toBeInTheDocument()
  })

  it('al elegir una categoría muestra solo esos productos', async () => {
    dibujar()
    await screen.findByText('6 producto(s)')
    await userEvent.selectOptions(screen.getByLabelText('Filtrar por categoría'), 'Herramientas')
    expect(screen.getByText('2 producto(s)')).toBeInTheDocument()
  })

  it('si no hay coincidencias muestra "No se encontraron productos."', async () => {
    dibujar()
    await screen.findByText('6 producto(s)')
    await userEvent.type(screen.getByLabelText('Buscar productos'), 'zzz')
    expect(screen.getByText('No se encontraron productos.')).toBeInTheDocument()
  })

  it('si la API falla muestra el error y permite reintentar', async () => {
    listarProductos.mockRejectedValueOnce(errorApi(500, 'Error interno del servidor'))
    dibujar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Error interno del servidor')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('6 producto(s)')).toBeInTheDocument()
  })
})
