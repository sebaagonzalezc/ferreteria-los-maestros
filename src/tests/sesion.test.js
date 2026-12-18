/* TIPO: LÓGICA de la sesión persistente (utils/sesion.js). */
import { describe, expect, it } from 'vitest'
import { borrarSesion, guardarSesion, leerSesion, leerToken, MARGEN_RENOVACION_MS, msHastaRenovar, tokenVencido } from '../utils/sesion.js'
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

  it('calcula cuándo renovar: unos minutos ANTES de que venza el token', () => {
    const espera = msHastaRenovar(tokenDePrueba(CLIENTE, 3600))   // vence en 1 hora
    const esperado = 3600 * 1000 - MARGEN_RENOVACION_MS
    expect(espera).toBeGreaterThan(esperado - 2000)
    expect(espera).toBeLessThanOrEqual(esperado)
  })

  it('si ya está dentro del margen, renueva de inmediato (0 ms)', () => {
    expect(msHastaRenovar(tokenDePrueba(CLIENTE, 60))).toBe(0)
  })

  it('un token ilegible no se renueva (null)', () => {
    expect(msHastaRenovar('esto-no-es-un-token')).toBeNull()
  })
})
