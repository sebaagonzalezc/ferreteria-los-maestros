/* ============================================================
   permisos.js  —  Qué puede hacer cada rol en el FRONTEND
   ------------------------------------------------------------
   Un solo lugar define los permisos; menús, botones y rutas preguntan
   aquí con puede(sesion, 'permiso'). Esconder un botón es comodidad
   para el usuario: la seguridad REAL está en el backend, que responde
   403 si el rol no tiene permiso aunque alguien llame a la API a mano.
   ============================================================ */

export const PERMISOS = {
  verPanel: ['administrador', 'vendedor'],
  gestionarProductos: ['administrador'],   // crear, editar y eliminar
  gestionarUsuarios: ['administrador'],
  verBoletas: ['administrador', 'vendedor'],
  verMensajes: ['administrador', 'vendedor'],
}

export function puede(sesion, permiso) {
  return Boolean(sesion) && (PERMISOS[permiso] ?? []).includes(sesion.rol)
}
