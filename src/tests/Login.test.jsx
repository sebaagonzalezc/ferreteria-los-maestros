/* TIPOS: ESTADO del formulario, RENDERIZADO CONDICIONAL de errores, EVENTOS
   y llamada a la API (POST /auth/login mockeado). */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { Login } from '../pages/Login.jsx'
import { iniciarSesion } from '../services/authService.js'
import { ADMIN, errorApi } from './datosPrueba.js'

vi.mock('../services/authService.js')

function dibujar(onIniciarSesion = vi.fn()) {
  render(
    <MemoryRouter>
      <Login onIniciarSesion={onIniciarSesion} />
    </MemoryRouter>,
  )
  return onIniciarSesion
}

async function escribir(correo, password) {
  await userEvent.type(screen.getByLabelText('Correo'), correo)
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
}

describe('Página Login', () => {
  it('el estado del formulario cambia cuando el usuario escribe', async () => {
    dibujar()
    const correo = screen.getByLabelText('Correo')
    await userEvent.type(correo, 'ana@duoc.cl')
    expect(correo).toHaveValue('ana@duoc.cl')
  })

  it('muestra errores SOLO después de intentar enviar vacío (y no llama a la API)', async () => {
    dibujar()
    expect(screen.queryByText('El correo es obligatorio.')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
    expect(screen.getByText('El correo es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument()
    expect(iniciarSesion).not.toHaveBeenCalled()
  })

  it('si la API responde 401 muestra el mensaje y NO inicia sesión', async () => {
    iniciarSesion.mockRejectedValue(errorApi(401, 'Correo o contraseña incorrectos'))
    const onIniciarSesion = dibujar()
    await escribir('admin@duoc.cl', 'malaclave')
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos')
    expect(onIniciarSesion).not.toHaveBeenCalled()
  })

  it('con datos correctos entrega a App el token y el usuario que respondió la API', async () => {
    const respuesta = { token: 'token.jwt.prueba', usuario: ADMIN }
    iniciarSesion.mockResolvedValue(respuesta)
    const onIniciarSesion = dibujar()
    await escribir('admin@duoc.cl', 'admin123')
    expect(iniciarSesion).toHaveBeenCalledWith('admin@duoc.cl', 'admin123')
    expect(onIniciarSesion).toHaveBeenCalledWith(respuesta, undefined)
  })
})
