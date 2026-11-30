/* TIPOS: ruta protegida por sesión y datos desde GET /boletas/mias (mock). */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { MisCompras } from '../pages/MisCompras.jsx'
import { listarMisBoletas } from '../services/boletasService.js'
import { BOLETA, CLIENTE } from './datosPrueba.js'

vi.mock('../services/boletasService.js')

function dibujar(sesion) {
  render(
    <MemoryRouter initialEntries={['/mis-compras']}>
      <Routes>
        <Route path="/mis-compras" element={<MisCompras sesion={sesion} verificandoSesion={false} />} />
        <Route path="/login" element={<h1>Página de login</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Página Mis compras', () => {
  it('sin sesión redirige al login', () => {
    dibujar(null)
    expect(screen.getByText('Página de login')).toBeInTheDocument()
  })

  it('lista las boletas del usuario y muestra el detalle al hacer clic', async () => {
    listarMisBoletas.mockResolvedValue([BOLETA])
    dibujar(CLIENTE)
    await userEvent.click(await screen.findByRole('button', { name: /Boleta N° 1/ }))
    expect(screen.getByText(/Cemento Polpaico/)).toBeInTheDocument()
    expect(screen.getByText('Total: $10.782')).toBeInTheDocument()
  })
})
