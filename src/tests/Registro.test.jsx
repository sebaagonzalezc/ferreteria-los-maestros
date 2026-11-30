/* TIPOS: ESTADO (validación en tiempo real y selects dependientes) y EVENTOS. */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, it, expect, vi } from 'vitest'
import { Registro } from '../pages/Registro.jsx'
import { registrar } from '../services/authService.js'
import { errorApi } from './datosPrueba.js'

vi.mock('../services/authService.js')

function dibujar(onIniciarSesion = vi.fn()) {
  render(
    <MemoryRouter>
      <Registro onIniciarSesion={onIniciarSesion} />
    </MemoryRouter>,
  )
  return onIniciarSesion
}

async function llenarFormulario() {
  await userEvent.type(screen.getByLabelText(/RUN/), '123456785')
  await userEvent.type(screen.getByLabelText(/^Nombre/), 'Segas')
  await userEvent.type(screen.getByLabelText(/Apellidos/), 'González')
  await userEvent.type(screen.getByLabelText(/^Correo/), 'segas@gmail.com')
  await userEvent.type(screen.getByLabelText(/^Contraseña/), 'abc12')
  await userEvent.type(screen.getByLabelText(/Confirmar/), 'abc12')
  await userEvent.selectOptions(screen.getByLabelText(/Región/), 'Región de Coquimbo')
  await userEvent.selectOptions(screen.getByLabelText(/Comuna/), 'La Serena')
  await userEvent.type(screen.getByLabelText(/Dirección/), 'Av. del Mar 123')
  await userEvent.click(screen.getByRole('button', { name: 'Registrar' }))
}

describe('Página Registro', () => {
  it('valida el RUN mientras se escribe (tiempo real)', async () => {
    dibujar()
    const run = screen.getByLabelText(/RUN/)
    await userEvent.type(run, '19011022K')
    expect(run).toHaveClass('is-invalid')
    expect(screen.getByText('El RUN no es válido (dígito verificador incorrecto).')).toBeInTheDocument()

    await userEvent.clear(run)
    await userEvent.type(run, '123456785')
    expect(run).toHaveClass('is-valid')
  })

  it('al elegir una región se cargan sus comunas', async () => {
    dibujar()
    const comuna = screen.getByLabelText(/Comuna/)
    expect(comuna.querySelectorAll('option')).toHaveLength(1)   // solo "-- Seleccione --"

    await userEvent.selectOptions(screen.getByLabelText(/Región/), 'Región de Coquimbo')
    expect(screen.getByRole('option', { name: 'La Serena' })).toBeInTheDocument()
    expect(comuna.querySelectorAll('option').length).toBeGreaterThan(1)
  })

  it('con todo válido llama a POST /auth/registro e inicia sesión con la respuesta', async () => {
    const respuesta = { token: 'token.jwt.prueba', usuario: { nombre: 'Segas', rol: 'cliente' } }
    registrar.mockResolvedValue(respuesta)
    const onIniciarSesion = dibujar()
    await llenarFormulario()

    expect(registrar).toHaveBeenCalledWith(expect.objectContaining({ correo: 'segas@gmail.com', run: '123456785' }))
    expect(registrar.mock.calls[0][0]).not.toHaveProperty('rol')   // el rol lo decide el backend
    expect(onIniciarSesion).toHaveBeenCalledWith(respuesta)
  })

  it('si el correo ya existe (409) muestra el mensaje del backend', async () => {
    registrar.mockRejectedValue(errorApi(409, 'Ya existe una cuenta con ese correo'))
    const onIniciarSesion = dibujar()
    await llenarFormulario()
    expect(await screen.findByRole('alert')).toHaveTextContent('Ya existe una cuenta con ese correo')
    expect(onIniciarSesion).not.toHaveBeenCalled()
  })
})
