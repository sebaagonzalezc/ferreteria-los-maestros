/* TIPO: LÓGICA de permisos por rol (utils/permisos.js). */
import { describe, expect, it } from 'vitest'
import { puede } from '../utils/permisos.js'

describe('puede(sesion, permiso)', () => {
  it('el administrador puede todo', () => {
    const admin = { rol: 'administrador' }
    expect(puede(admin, 'gestionarProductos')).toBe(true)
    expect(puede(admin, 'gestionarUsuarios')).toBe(true)
  })

  it('el vendedor solo ve el panel y las boletas', () => {
    const vendedor = { rol: 'vendedor' }
    expect(puede(vendedor, 'verPanel')).toBe(true)
    expect(puede(vendedor, 'verBoletas')).toBe(true)
    expect(puede(vendedor, 'verMensajes')).toBe(true)
    expect(puede(vendedor, 'gestionarProductos')).toBe(false)
    expect(puede(vendedor, 'gestionarUsuarios')).toBe(false)
  })

  it('el cliente y quien no inició sesión no entran al panel', () => {
    expect(puede({ rol: 'cliente' }, 'verPanel')).toBe(false)
    expect(puede(null, 'verPanel')).toBe(false)
  })
})
