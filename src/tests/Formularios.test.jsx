/* TIPO: ACCESIBILIDAD y USABILIDAD de los formularios (pauta IE1.2):
   etiquetas asociadas (label + htmlFor), AUTOCOMPLETAR del navegador
   (atributo autocomplete) y SUGERENCIAS (textos de ayuda y datalist). */
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { Contacto } from '../pages/Contacto.jsx'
import { Login } from '../pages/Login.jsx'
import { Registro } from '../pages/Registro.jsx'

vi.mock('../services/authService.js')
vi.mock('../services/mensajesService.js')

const enRouter = (pagina) => render(<MemoryRouter>{pagina}</MemoryRouter>)

describe('Formularios: autocompletar y sugerencias', () => {
  it('Login: el navegador puede autocompletar el correo y la contraseña guardada', () => {
    enRouter(<Login onIniciarSesion={vi.fn()} />)
    // getByLabelText solo funciona si el <label> está ASOCIADO al input (htmlFor = id)
    expect(screen.getByLabelText('Correo')).toHaveAttribute('autocomplete', 'email')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('autocomplete', 'current-password')
  })

  it('Registro: autocompletar por campo y contraseña NUEVA (el gestor sugiere una segura)', () => {
    enRouter(<Registro onIniciarSesion={vi.fn()} />)
    expect(screen.getByLabelText(/^Nombre/)).toHaveAttribute('autocomplete', 'given-name')
    expect(screen.getByLabelText(/^Apellidos/)).toHaveAttribute('autocomplete', 'family-name')
    expect(screen.getByLabelText(/^Correo/)).toHaveAttribute('autocomplete', 'email')
    expect(screen.getByLabelText(/^Contraseña/)).toHaveAttribute('autocomplete', 'new-password')
    expect(screen.getByLabelText(/^Dirección/)).toHaveAttribute('autocomplete', 'street-address')
    expect(screen.getByLabelText(/^Fecha de nacimiento/)).toHaveAttribute('autocomplete', 'bday')
  })

  it('Registro: el RUN y la contraseña muestran una sugerencia de formato ligada al campo', () => {
    enRouter(<Registro onIniciarSesion={vi.fn()} />)
    // aria-describedby conecta el campo con su texto de ayuda (lo leen los lectores de pantalla)
    expect(screen.getByLabelText(/^RUN/)).toHaveAccessibleDescription(/sin puntos ni guion/i)
    expect(screen.getByLabelText(/^Contraseña/)).toHaveAccessibleDescription(/entre 4 y 10 caracteres/i)
  })

  it('Contacto: autocompleta nombre y correo', () => {
    render(<Contacto />)
    expect(screen.getByLabelText(/^Nombre completo/)).toHaveAttribute('autocomplete', 'name')
    expect(screen.getByLabelText(/^Correo/)).toHaveAttribute('autocomplete', 'email')
  })
})
