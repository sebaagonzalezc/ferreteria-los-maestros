/* TIPO: prueba de INTEGRACIÓN — renovación automática del JWT.
   App programa un temporizador: unos minutos antes de que venza el token,
   llama a POST /auth/renovar y guarda el token nuevo sin cerrar la sesión. */
import { render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App.jsx'
import { obtenerPerfil, renovarToken } from '../services/authService.js'
import { listarProductos } from '../services/productosService.js'
import { guardarSesion, leerSesion, MARGEN_RENOVACION_MS } from '../utils/sesion.js'
import { CLIENTE, PRODUCTOS, tokenDePrueba } from './datosPrueba.js'

vi.mock('../services/authService.js')
vi.mock('../services/productosService.js')

function dibujarApp() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )
}

describe('Renovación del token', () => {
  beforeEach(() => {
    listarProductos.mockResolvedValue(PRODUCTOS)
    obtenerPerfil.mockResolvedValue(CLIENTE)
  })

  it('poco antes de vencer pide un token nuevo y lo guarda (la sesión sigue activa)', async () => {
    // El token vence en (margen + 1 s): la renovación se programa para dentro de ~1 segundo
    const tokenViejo = tokenDePrueba(CLIENTE, MARGEN_RENOVACION_MS / 1000 + 1)
    const tokenNuevo = tokenDePrueba(CLIENTE, 7200)
    guardarSesion(tokenViejo, CLIENTE)
    renovarToken.mockResolvedValue({ token: tokenNuevo, usuario: CLIENTE })

    dibujarApp()

    await waitFor(() => expect(renovarToken).toHaveBeenCalledTimes(1), { timeout: 3000 })
    await waitFor(() => expect(leerSesion()?.token).toBe(tokenNuevo))
  })

  it('sin sesión no intenta renovar', async () => {
    dibujarApp()
    await new Promise((r) => setTimeout(r, 50))
    expect(renovarToken).not.toHaveBeenCalled()
  })
})
