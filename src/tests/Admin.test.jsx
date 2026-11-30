/* TIPOS: RESTRICCIONES POR ROL en el frontend (rutas, menú y botones),
   SESIÓN persistente, llamadas a la API (servicios mockeados) y MOCK de
   window.confirm con vi.spyOn. Se renderiza App completo en rutas /admin. */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App.jsx'
import { obtenerPerfil } from '../services/authService.js'
import { listarBoletas, obtenerBoleta } from '../services/boletasService.js'
import { listarCategorias } from '../services/categoriasService.js'
import { crearProducto, eliminarProducto, listarProductos, obtenerProducto } from '../services/productosService.js'
import { crearUsuario, listarUsuarios } from '../services/usuariosService.js'
import { listarMensajes } from '../services/mensajesService.js'
import { guardarSesion, leerSesion } from '../utils/sesion.js'
import { ADMIN, BOLETA, CATEGORIAS, CLIENTE, errorApi, PRODUCTOS, tokenDePrueba, USUARIOS, VENDEDOR } from './datosPrueba.js'

vi.mock('../services/authService.js')
vi.mock('../services/productosService.js')
vi.mock('../services/usuariosService.js')
vi.mock('../services/boletasService.js')
vi.mock('../services/categoriasService.js')
vi.mock('../services/mensajesService.js')

/* Simula que el usuario ya había iniciado sesión y recargó la página en "ruta". */
function abrirEn(ruta, usuario) {
  if (usuario) {
    guardarSesion(tokenDePrueba(usuario), usuario)
    obtenerPerfil.mockResolvedValue(usuario)   // el backend confirma el token
  }
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  listarProductos.mockResolvedValue(PRODUCTOS)
  obtenerProducto.mockImplementation(async (codigo) => PRODUCTOS.find((p) => p.codigo === codigo))
  listarUsuarios.mockResolvedValue(USUARIOS)
  listarBoletas.mockResolvedValue([BOLETA])
  obtenerBoleta.mockResolvedValue(BOLETA)
  listarCategorias.mockResolvedValue(CATEGORIAS)
  listarMensajes.mockResolvedValue([{ id: 'm1', nombre: 'Pedro', correo: 'pedro@gmail.com', comentario: '¿Tienen cemento?', fecha: '2026-11-30T12:00:00.000Z' }])
})

describe('Protección del panel y sesión', () => {
  it('sin sesión, /admin redirige al login', async () => {
    abrirEn('/admin')
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('un cliente tampoco puede entrar al panel', async () => {
    abrirEn('/admin', CLIENTE)
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(screen.queryByText('¡Hola, Carla!')).not.toBeInTheDocument()
  })

  it('al recargar con sesión guardada, valida el token con GET /auth/perfil y entra', async () => {
    abrirEn('/admin', ADMIN)
    expect(screen.getByText('Verificando sesión...')).toBeInTheDocument()
    expect(await screen.findByText('¡Hola, Ana!')).toBeInTheDocument()
    expect(obtenerPerfil).toHaveBeenCalledTimes(1)
  })

  it('si el backend rechaza el token guardado, borra la sesión y manda al login', async () => {
    guardarSesion(tokenDePrueba(ADMIN), ADMIN)
    obtenerPerfil.mockRejectedValue(errorApi(401, 'Token inválido'))
    abrirEn('/admin')
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
    expect(leerSesion()).toBeNull()
  })
})

describe('Administrador', () => {
  it('ve el dashboard, el menú completo y la alerta de stock crítico', async () => {
    abrirEn('/admin', ADMIN)
    expect(await screen.findByText('¡Hola, Ana!')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /usuarios/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /boletas/i })).toBeInTheDocument()
    expect(screen.getByText(/Ampolleta LED/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Reponer' })).toBeInTheDocument()
  })

  it('eliminar un producto pide confirmación, llama a DELETE y recarga la lista', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true)
    abrirEn('/admin/productos', ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Martillo carpintero 500g' }))

    expect(confirmar).toHaveBeenCalled()
    expect(eliminarProducto).toHaveBeenCalledWith('HM001')
    expect(listarProductos).toHaveBeenCalledTimes(2)   // carga inicial + recarga
    confirmar.mockRestore()
  })

  it('si se cancela la confirmación, NO se llama a la API', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false)
    abrirEn('/admin/productos', ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar Martillo carpintero 500g' }))
    expect(eliminarProducto).not.toHaveBeenCalled()
    confirmar.mockRestore()
  })

  it('crear un producto: valida en el formulario y luego hace POST /productos', async () => {
    crearProducto.mockImplementation(async (producto) => producto)
    abrirEn('/admin/productos/nuevo', ADMIN)
    await userEvent.click(await screen.findByRole('button', { name: /guardar producto/i }))
    expect(screen.getByText('El código es obligatorio.')).toBeInTheDocument()
    expect(crearProducto).not.toHaveBeenCalled()

    await userEvent.type(screen.getByLabelText(/^Código/), 'SR001')
    await userEvent.type(screen.getByLabelText(/^Nombre/), 'Sierra de costilla')
    await userEvent.selectOptions(screen.getByLabelText(/^Categoría/), 'Herramientas')
    await userEvent.type(screen.getByLabelText(/^Precio/), '12990')
    await userEvent.type(screen.getByLabelText(/^Stock \*/), '15')
    await userEvent.click(screen.getByRole('button', { name: /guardar producto/i }))

    expect(crearProducto).toHaveBeenCalledWith(expect.objectContaining({ codigo: 'SR001', precio: 12990, stock: 15 }))
    expect(await screen.findByRole('status')).toHaveTextContent('Producto "Sierra de costilla" guardado correctamente.')
  })

  it('si el backend rechaza el producto, muestra su mensaje', async () => {
    crearProducto.mockRejectedValue(errorApi(409, 'Ya existe un producto con el código MC001'))
    abrirEn('/admin/productos/nuevo', ADMIN)
    await userEvent.type(await screen.findByLabelText(/^Código/), 'MC001')
    await userEvent.type(screen.getByLabelText(/^Nombre/), 'Cemento')
    await userEvent.selectOptions(screen.getByLabelText(/^Categoría/), 'Herramientas')
    await userEvent.type(screen.getByLabelText(/^Precio/), '100')
    await userEvent.type(screen.getByLabelText(/^Stock \*/), '1')
    await userEvent.click(screen.getByRole('button', { name: /guardar producto/i }))
    expect(await screen.findByText(/Ya existe un producto con el código MC001/)).toBeInTheDocument()
  })

  it('editar un producto carga sus datos desde la API', async () => {
    abrirEn('/admin/productos/HM001/editar', ADMIN)
    expect(await screen.findByLabelText(/^Nombre/)).toHaveValue('Martillo carpintero 500g')
    expect(screen.getByLabelText(/^Código/)).toBeDisabled()
  })

  it('crea un usuario vendedor con POST /usuarios', async () => {
    crearUsuario.mockImplementation(async (usuario) => usuario)
    abrirEn('/admin/usuarios/nuevo', ADMIN)
    await userEvent.type(await screen.findByLabelText(/RUN/), '123456785')
    await userEvent.type(screen.getByLabelText(/^Nombre/), 'Pedro')
    await userEvent.type(screen.getByLabelText(/Apellidos/), 'Pérez')
    await userEvent.type(screen.getByLabelText(/^Correo/), 'pedro@duoc.cl')
    await userEvent.selectOptions(screen.getByLabelText(/Tipo de usuario/), 'vendedor')
    await userEvent.selectOptions(screen.getByLabelText(/Región/), 'Región de Coquimbo')
    await userEvent.selectOptions(screen.getByLabelText(/Comuna/), 'Ovalle')
    await userEvent.type(screen.getByLabelText(/Dirección/), 'Calle Uno 123')
    await userEvent.type(screen.getByLabelText(/Contraseña/), 'pedro1')
    await userEvent.click(screen.getByRole('button', { name: /guardar usuario/i }))

    expect(crearUsuario).toHaveBeenCalledWith(expect.objectContaining({ correo: 'pedro@duoc.cl', rol: 'vendedor', password: 'pedro1' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Usuario Pedro guardado correctamente.')
  })

  it('no puede eliminarse a sí mismo', async () => {
    abrirEn('/admin/usuarios', ADMIN)
    expect(await screen.findByRole('button', { name: 'Eliminar Ana' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Eliminar Carla' })).toBeEnabled()
  })
})

describe('Vendedor (solo lectura de productos y boletas)', () => {
  it('no ve "Usuarios" en el menú y si escribe la URL vuelve al dashboard', async () => {
    abrirEn('/admin/usuarios', VENDEDOR)
    expect(await screen.findByText('¡Hola, Víctor!')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /usuarios/i })).not.toBeInTheDocument()
    expect(listarUsuarios).not.toHaveBeenCalled()
  })

  it('ve la lista de productos SIN botones de crear, editar ni eliminar', async () => {
    abrirEn('/admin/productos', VENDEDOR)
    expect(await screen.findByText('Martillo carpintero 500g')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver Martillo carpintero 500g' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /nuevo producto/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Editar/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Eliminar/ })).not.toBeInTheDocument()
  })

  it('si escribe la URL de editar un producto, vuelve al dashboard', async () => {
    abrirEn('/admin/productos/HM001/editar', VENDEDOR)
    expect(await screen.findByText('¡Hola, Víctor!')).toBeInTheDocument()
    expect(screen.queryByLabelText(/^Nombre/)).not.toBeInTheDocument()
  })

  it('puede leer los mensajes de contacto (GET /mensajes)', async () => {
    abrirEn('/admin/mensajes', VENDEDOR)
    expect(await screen.findByText('¿Tienen cemento?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /mensajes/i })).toBeInTheDocument()
  })

  it('puede ver la lista de boletas y su detalle', async () => {
    abrirEn('/admin/boletas', VENDEDOR)
    const fila = (await screen.findByText(/cliente@gmail.com/)).closest('tr')
    expect(within(fila).getByText('$10.782')).toBeInTheDocument()
    await userEvent.click(within(fila).getByRole('link', { name: 'Ver boleta 1' }))
    expect(await screen.findByRole('heading', { name: 'Boleta N° 1' })).toBeInTheDocument()
  })
})
