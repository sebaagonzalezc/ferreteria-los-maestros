/* TIPO: LÓGICA de la sesión persistente (utils/sesion.js). */
import { describe, expect, it } from 'vitest'
import { borrarSesion, guardarSesion, leerSesion, leerToken, tokenVencido } from '../utils/sesion.js'
import { CLIENTE, tokenDePrueba } from './datosPrueba.js'

describe('Sesión en localStorage', () => {
  it('guarda token y usuario, y los recupera (sobrevive a una recarga)', () => {
    const token = tokenDePrueba(CLIENTE)
    guardarSesion(token, CLIENTE)
    expect(leerSesion()).toEqual({ token, usuario: CLIENTE })
    expect(leerToken()).toBe(token)
  })

  it('descarta un token vencido', () => {
    guardarSesion(tokenDePrueba(CLIENTE, -60), CLIENTE)   // venció hace 1 minuto
    expect(leerSesion()).toBeNull()
  })

  it('cerrar sesión borra todo', () => {
    guardarSesion(tokenDePrueba(CLIENTE), CLIENTE)
    borrarSesion()
    expect(leerSesion()).toBeNull()
  })

  it('un texto que no es JWT se trata como vencido', () => {
    expect(tokenVencido('esto-no-es-un-token')).toBe(true)
  })
})
