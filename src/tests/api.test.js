/* TIPO: INTEGRACIÓN con la API — revisa los interceptores de axios
   (services/api.js) sin servidor: se reemplaza el "adapter" de axios,
   que es la pieza que hace la petición HTTP real. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, EVENTO_SESION_EXPIRADA, mensajeDeError } from '../services/api.js'
import { guardarSesion } from '../utils/sesion.js'
import { CLIENTE, tokenDePrueba } from './datosPrueba.js'

const adapterOriginal = api.defaults.adapter

afterEach(() => {
  api.defaults.adapter = adapterOriginal
})

describe('Cliente axios (services/api.js)', () => {
  it('agrega "Authorization: Bearer <token>" cuando hay sesión', async () => {
    const token = tokenDePrueba(CLIENTE)
    guardarSesion(token, CLIENTE)
    api.defaults.adapter = async (config) => ({ data: config.headers.Authorization, status: 200, headers: {}, config })
    const respuesta = await api.get('/boletas/mias')
    expect(respuesta.data).toBe(`Bearer ${token}`)
  })

  it('sin sesión no envía la cabecera Authorization', async () => {
    api.defaults.adapter = async (config) => ({ data: config.headers.Authorization ?? null, status: 200, headers: {}, config })
    const respuesta = await api.get('/productos')
    expect(respuesta.data).toBeNull()
  })

  it('un 401 con token avisa a la App que la sesión expiró', async () => {
    guardarSesion(tokenDePrueba(CLIENTE), CLIENTE)
    const escuchar = vi.fn()
    window.addEventListener(EVENTO_SESION_EXPIRADA, escuchar)
    api.defaults.adapter = async (config) => {
      throw Object.assign(new Error('401'), { config, response: { status: 401, data: { error: 'La sesión expiró' } } })
    }
    await expect(api.get('/auth/perfil')).rejects.toThrow()
    expect(escuchar).toHaveBeenCalledTimes(1)
    window.removeEventListener(EVENTO_SESION_EXPIRADA, escuchar)
  })

  it('mensajeDeError usa el texto que manda el backend', () => {
    expect(mensajeDeError({ response: { data: { error: 'No existe el producto X' } } })).toBe('No existe el producto X')
    expect(mensajeDeError({ request: {} })).toMatch(/No se pudo conectar/)
  })
})
