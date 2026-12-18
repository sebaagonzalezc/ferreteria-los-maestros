import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router'
import { LayoutTienda } from './components/LayoutTienda.jsx'
import { Aviso } from './components/Aviso.jsx'
import { Inicio } from './pages/Inicio.jsx'
import { Productos } from './pages/Productos.jsx'
import { DetalleProducto } from './pages/DetalleProducto.jsx'
import { Carrito } from './pages/Carrito.jsx'
import { MisCompras } from './pages/MisCompras.jsx'
import { Login } from './pages/Login.jsx'
import { Registro } from './pages/Registro.jsx'
import { Nosotros } from './pages/Nosotros.jsx'
import { Blogs } from './pages/Blogs.jsx'
import { Blog1 } from './pages/Blog1.jsx'
import { Blog2 } from './pages/Blog2.jsx'
import { Contacto } from './pages/Contacto.jsx'
import { NoEncontrado } from './pages/NoEncontrado.jsx'
import { AdminLayout, RequierePermiso } from './pages/admin/AdminLayout.jsx'
import { AdminDashboard } from './pages/admin/AdminDashboard.jsx'
import { AdminProductos } from './pages/admin/AdminProductos.jsx'
import { AdminDetalleProducto } from './pages/admin/AdminDetalleProducto.jsx'
import { FormularioProducto } from './pages/admin/FormularioProducto.jsx'
import { AdminUsuarios } from './pages/admin/AdminUsuarios.jsx'
import { FormularioUsuario } from './pages/admin/FormularioUsuario.jsx'
import { AdminBoletas } from './pages/admin/AdminBoletas.jsx'
import { AdminDetalleBoleta } from './pages/admin/AdminDetalleBoleta.jsx'
import { AdminMensajes } from './pages/admin/AdminMensajes.jsx'
import { EVENTO_SESION_EXPIRADA } from './services/api.js'
import { obtenerPerfil, renovarToken } from './services/authService.js'
import {
  agregarItem,
  cambiarCantidadItem,
  contarItems,
  guardarCarrito,
  leerCarrito,
  quitarItem,
} from './utils/carrito.js'
import { puede } from './utils/permisos.js'
import { borrarSesion, guardarSesion, leerSesion, msHastaRenovar } from './utils/sesion.js'

/* App GUARDA EL ESTADO compartido (carrito y sesión) y define las rutas.
   El estado vive en el "padre común" y baja a cada hijo por PROPS.

   SESIÓN (entrega 3):
   - Al iniciar sesión se guardan { token, usuario } en localStorage.
   - Al recargar, la sesión se lee de localStorage (si el token no venció)
     y además se VALIDA contra el backend con GET /auth/perfil. Mientras
     tanto "verificandoSesion" es true y el panel espera antes de decidir.
   - Si el backend responde 401 (token vencido o inválido), api.js lanza
     un evento y aquí se cierra la sesión.
   - RENOVACIÓN (EFT): unos minutos antes de que venza el token, se pide uno
     nuevo con POST /auth/renovar, así la sesión no se corta mientras se usa. */
export function App() {
  const navegar = useNavigate()
  const [carrito, setCarrito] = useState(leerCarrito)
  const [sesion, setSesion] = useState(() => leerSesion()?.usuario ?? null)
  const [verificandoSesion, setVerificandoSesion] = useState(() => leerSesion() !== null)
  const [aviso, setAviso] = useState('')

  // Cada vez que el carrito cambia, lo guardamos en localStorage.
  useEffect(() => {
    guardarCarrito(carrito)
  }, [carrito])

  // Al montar la App: si había una sesión guardada, se valida con el backend.
  useEffect(() => {
    const guardada = leerSesion()
    if (!guardada) return
    obtenerPerfil()
      .then((usuario) => {
        guardarSesion(guardada.token, usuario) // datos frescos (por si el admin le cambió el rol)
        setSesion(usuario)
      })
      .catch(() => {
        borrarSesion()
        setSesion(null)
      })
      .finally(() => setVerificandoSesion(false))
  }, [])

  // Renovación del JWT: con sesión activa, se programa un temporizador que pide
  // un token nuevo poco antes del vencimiento. Al guardarlo, "sesion" cambia y
  // este efecto se vuelve a ejecutar con el token nuevo (siguiente renovación).
  useEffect(() => {
    if (!sesion) return
    const token = leerSesion()?.token
    const espera = token ? msHastaRenovar(token) : null
    if (espera === null) return
    const temporizador = setTimeout(() => {
      renovarToken()
        .then(({ token: nuevo, usuario }) => {
          guardarSesion(nuevo, usuario)
          setSesion(usuario)
        })
        .catch(() => {
          // Si falla (sin red o usuario eliminado), el token actual sigue hasta vencer;
          // al vencer, el interceptor de api.js cierra la sesión con un aviso.
        })
    }, espera)
    return () => clearTimeout(temporizador)
  }, [sesion])

  // Si cualquier petición recibe 401 con token, la sesión ya no sirve.
  useEffect(() => {
    function alExpirar() {
      borrarSesion()
      setSesion(null)
      setAviso('Tu sesión expiró. Inicia sesión nuevamente.')
    }
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar)
  }, [])

  function agregarAlCarrito(producto, cantidad = 1) {
    setCarrito((actual) => agregarItem(actual, producto.codigo, cantidad))
    setAviso(`${cantidad} x ${producto.nombre} añadido al carrito`)
  }

  function cambiarCantidad(codigo, cantidad) {
    setCarrito((actual) => cambiarCantidadItem(actual, codigo, cantidad))
  }

  function eliminarDelCarrito(codigo) {
    setCarrito((actual) => quitarItem(actual, codigo))
  }

  function vaciarCarrito() {
    setCarrito([])
  }

  /* Recibe la respuesta del backend ({ token, usuario }) del login o del registro. */
  function iniciarSesion({ token, usuario }, destino) {
    guardarSesion(token, usuario)
    setSesion(usuario)
    setAviso(`¡Bienvenido/a, ${usuario.nombre}!`)
    // Según el rol: el personal va al panel; el cliente, a donde venía o a la tienda.
    navegar(destino ?? (usuario.rol === 'cliente' ? '/' : '/admin'))
  }

  function cerrarSesion() {
    borrarSesion()
    setSesion(null)
    navegar('/')
  }

  // useCallback mantiene la MISMA función entre renders, para que el
  // temporizador del Aviso no se reinicie cada vez que App se redibuja.
  const cerrarAviso = useCallback(() => setAviso(''), [])

  // Vendedor y admin ven avisos internos de stock en la tienda (utils/permisos.js)
  const vistaPersonal = puede(sesion, 'verPanel')

  return (
    <>
      <Routes>
        {/* ---------- TIENDA ---------- */}
        <Route
          element={
            <LayoutTienda cantidadCarrito={contarItems(carrito)} sesion={sesion} onCerrarSesion={cerrarSesion} />
          }
        >
          <Route path="/" element={<Inicio onAgregar={agregarAlCarrito} vistaPersonal={vistaPersonal} />} />
          <Route path="/productos" element={<Productos onAgregar={agregarAlCarrito} vistaPersonal={vistaPersonal} />} />
          <Route path="/producto/:codigo" element={<DetalleProducto onAgregar={agregarAlCarrito} />} />
          <Route
            path="/carrito"
            element={
              <Carrito
                carrito={carrito}
                sesion={sesion}
                onCambiarCantidad={cambiarCantidad}
                onEliminar={eliminarDelCarrito}
                onVaciar={vaciarCarrito}
              />
            }
          />
          <Route path="/mis-compras" element={<MisCompras sesion={sesion} verificandoSesion={verificandoSesion} />} />
          <Route path="/login" element={<Login onIniciarSesion={iniciarSesion} />} />
          <Route path="/registro" element={<Registro onIniciarSesion={iniciarSesion} />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/blogs/1" element={<Blog1 />} />
          <Route path="/blogs/2" element={<Blog2 />} />
          <Route path="/contacto" element={<Contacto />} />
          {/* "*" = cualquier otra URL que no esté arriba */}
          <Route path="*" element={<NoEncontrado />} />
        </Route>

        {/* ---------- PANEL ADMIN (protegido por rol) ----------
            AdminLayout deja entrar a administrador y vendedor.
            RequierePermiso restringe cada página según utils/permisos.js. */}
        <Route
          path="/admin"
          element={<AdminLayout sesion={sesion} verificandoSesion={verificandoSesion} onCerrarSesion={cerrarSesion} />}
        >
          <Route index element={<AdminDashboard sesion={sesion} />} />
          <Route path="productos" element={<AdminProductos sesion={sesion} />} />
          <Route path="productos/:codigo" element={<AdminDetalleProducto sesion={sesion} />} />
          <Route
            path="productos/nuevo"
            element={<RequierePermiso sesion={sesion} permiso="gestionarProductos"><FormularioProducto key="nuevo" /></RequierePermiso>}
          />
          <Route
            path="productos/:codigo/editar"
            element={<RequierePermiso sesion={sesion} permiso="gestionarProductos"><FormularioProducto key="editar" /></RequierePermiso>}
          />
          <Route
            path="usuarios"
            element={<RequierePermiso sesion={sesion} permiso="gestionarUsuarios"><AdminUsuarios sesion={sesion} /></RequierePermiso>}
          />
          <Route
            path="usuarios/nuevo"
            element={<RequierePermiso sesion={sesion} permiso="gestionarUsuarios"><FormularioUsuario key="nuevo" /></RequierePermiso>}
          />
          <Route
            path="usuarios/:correo/editar"
            element={<RequierePermiso sesion={sesion} permiso="gestionarUsuarios"><FormularioUsuario key="editar" /></RequierePermiso>}
          />
          <Route
            path="boletas"
            element={<RequierePermiso sesion={sesion} permiso="verBoletas"><AdminBoletas /></RequierePermiso>}
          />
          <Route
            path="boletas/:numero"
            element={<RequierePermiso sesion={sesion} permiso="verBoletas"><AdminDetalleBoleta /></RequierePermiso>}
          />
          <Route
            path="mensajes"
            element={<RequierePermiso sesion={sesion} permiso="verMensajes"><AdminMensajes /></RequierePermiso>}
          />
        </Route>
      </Routes>
      <Aviso mensaje={aviso} onCerrar={cerrarAviso} />
    </>
  )
}
