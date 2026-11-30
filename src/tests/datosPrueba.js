/* Datos falsos para las pruebas: reemplazan lo que respondería la API.
   Las pruebas del frontend no necesitan el backend encendido: los
   servicios (src/services) se reemplazan por mocks con vi.mock(). */

export const PRODUCTOS = [
  { codigo: 'EL011', categoria: 'Electricidad', subcategoria: 'Iluminación', nombre: 'Ampolleta LED 9W E27 luz fría', marca: 'Philips', unidad: 'Unidad', precio: 3990, stock: 8, stockMinimo: 20, imagen: '/img/ampolleta.jpg', descripcion: '' },
  { codigo: 'GS007', categoria: 'Gasfitería', subcategoria: 'Llaves', nombre: 'Llave de paso esfera 1/2" latón', marca: 'Emmeti', unidad: 'Unidad', precio: 3490, stock: 30, stockMinimo: 10, imagen: '/img/llave-paso.jpg', descripcion: '' },
  { codigo: 'HE001', categoria: 'Herramientas', subcategoria: 'Eléctricas', nombre: 'Taladro percutor 650W 13mm', marca: 'Makita', unidad: 'Unidad', precio: 79990, stock: 8, stockMinimo: 2, imagen: '/img/taladro.jpg', descripcion: '' },
  { codigo: 'HM001', categoria: 'Herramientas', subcategoria: 'Manuales', nombre: 'Martillo carpintero 500g', marca: 'Stanley', unidad: 'Unidad', precio: 7990, stock: 20, stockMinimo: 5, imagen: '/img/martillo.jpg', descripcion: '' },
  { codigo: 'MC001', categoria: 'Mat. Construcción', subcategoria: 'Cementos', nombre: 'Cemento Polpaico gris 25 kg', marca: 'Polpaico', unidad: 'Saco', precio: 5990, stock: 80, stockMinimo: 20, imagen: '/img/cemento.jpg', descripcion: '' },
  { codigo: 'PT001', categoria: 'Pinturas', subcategoria: 'Látex', nombre: 'Pintura látex interior 1 galón blanco', marca: 'Sipa', unidad: 'Galón', precio: 9990, stock: 40, stockMinimo: 10, imagen: '/img/pintura.jpg', descripcion: '' },
]

export const CATEGORIAS = ['Mat. Construcción', 'Pinturas', 'Herramientas', 'Gasfitería', 'Electricidad']
  .map((nombre) => ({ nombre, descripcion: '' }))

const DIRECCION = { region: 'Región de Coquimbo', comuna: 'La Serena', direccion: 'Calle 1' }
export const ADMIN = { run: '111111111', nombre: 'Ana', apellidos: 'Administradora', correo: 'admin@duoc.cl', rol: 'administrador', ...DIRECCION }
export const VENDEDOR = { run: '222222222', nombre: 'Víctor', apellidos: 'Vendedor', correo: 'vendedor@duoc.cl', rol: 'vendedor', ...DIRECCION }
export const CLIENTE = { run: '333333333', nombre: 'Carla', apellidos: 'Cliente', correo: 'cliente@gmail.com', rol: 'cliente', ...DIRECCION }
export const USUARIOS = [ADMIN, CLIENTE, VENDEDOR]

export const BOLETA = {
  numero: 1,
  fecha: '2026-11-27T21:00:00.000Z',
  cliente: { correo: 'cliente@gmail.com', nombre: 'Carla' },
  items: [{ codigo: 'MC001', nombre: 'Cemento Polpaico gris 25 kg', precioUnitario: 5990, cantidad: 2, subtotal: 11980 }],
  subtotal: 11980,
  cupon: 'MAESTRO10',
  porcentajeDescuento: 0.1,
  descuento: 1198,
  total: 10782,
  estado: 'pagada',
}

/* Arma un JWT de prueba (la firma no importa en el frontend: solo se lee "exp"). */
export function tokenDePrueba(usuario, segundosDeVida = 3600) {
  const base64url = (objeto) => btoa(JSON.stringify(objeto)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const exp = Math.floor(Date.now() / 1000) + segundosDeVida
  return `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url({ sub: usuario.correo, rol: usuario.rol, exp })}.firma`
}

/* Imita un error de axios con la respuesta del backend. */
export function errorApi(status, error, detalles) {
  return Object.assign(new Error(error), { response: { status, data: { error, ...(detalles && { detalles }) } } })
}
