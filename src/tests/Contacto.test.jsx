/* TIPOS: ESTADO del formulario, RENDERIZADO CONDICIONAL (errores / éxito), EVENTOS
   y llamada a la API (POST /mensajes mockeado). */
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { Contacto } from '../pages/Contacto.jsx'
import { enviarMensaje } from '../services/mensajesService.js'
import { errorApi } from './datosPrueba.js'

vi.mock('../services/mensajesService.js')

async function llenarYEnviar() {
  await userEvent.type(screen.getByLabelText(/Nombre completo/), 'Segas')
  await userEvent.type(screen.getByLabelText(/^Correo/), 'segas@duoc.cl')
  await userEvent.type(screen.getByLabelText(/Comentario/), 'Necesito cotizar cemento')
  await userEvent.click(screen.getByRole('button', { name: /enviar mensaje/i }))
}

describe('Página Contacto', () => {
  it('al enviar vacío muestra los 3 errores y NO llama a la API', async () => {
    render(<Contacto />)
    await userEvent.click(screen.getByRole('button', { name: /enviar mensaje/i }))
    expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('El correo es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('El comentario es obligatorio.')).toBeInTheDocument()
    expect(enviarMensaje).not.toHaveBeenCalled()
  })

  it('con datos válidos hace POST /mensajes, muestra el éxito y limpia el formulario', async () => {
    enviarMensaje.mockResolvedValue({ id: 'abc' })
    render(<Contacto />)
    await llenarYEnviar()

    expect(enviarMensaje).toHaveBeenCalledWith({ nombre: 'Segas', correo: 'segas@duoc.cl', comentario: 'Necesito cotizar cemento' })
    expect(await screen.findByRole('status')).toHaveTextContent('¡Mensaje enviado!')
    expect(screen.getByLabelText(/Nombre completo/)).toHaveValue('')
  })

  it('si la API falla muestra el error', async () => {
    enviarMensaje.mockRejectedValue(errorApi(400, 'Datos del mensaje inválidos'))
    render(<Contacto />)
    await llenarYEnviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Datos del mensaje inválidos')
  })
})
