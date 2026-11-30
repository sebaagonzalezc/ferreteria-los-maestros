import { Link, NavLink } from 'react-router'
import { puede } from '../utils/permisos.js'

/* Barra de navegación de la tienda.
   NavLink (en vez de <a href>) cambia de página SIN recargar, y le pone
   sola la clase "active" al enlace de la página actual.
   Props (el estado vive en App y llega aquí por props):
     cantidadCarrito -> número del globito del carrito
     sesion          -> usuario logeado o null
     onCerrarSesion  -> función para cerrar sesión */
export function Header({ cantidadCarrito, sesion, onCerrarSesion }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-marca fixed-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <i className="bi bi-hammer"></i> Ferretería Los Maestros
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menu"
          aria-controls="menu"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="menu">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/" end>Home</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/productos">Productos</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/nosotros">Nosotros</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/blogs">Blogs</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/contacto">Contacto</NavLink></li>
          </ul>
          <div className="d-flex align-items-center gap-3">
            {/* Renderizado condicional: con sesión se saluda; sin sesión, botones de acceso */}
            <div className="d-flex align-items-center text-white small">
              {sesion ? (
                <>
                  <span className="me-2">Hola, {sesion.nombre}</span>
                  <Link to="/mis-compras" className="btn btn-sm btn-outline-light me-2">
                    <i className="bi bi-receipt"></i> Mis compras
                  </Link>
                  {/* Solo administrador y vendedor ven el acceso al panel (utils/permisos.js) */}
                  {puede(sesion, 'verPanel') && (
                    <Link to="/admin" className="btn btn-sm btn-marca me-2">
                      <i className="bi bi-speedometer2"></i> Panel
                    </Link>
                  )}
                  <button className="btn btn-sm btn-outline-light" onClick={onCerrarSesion}>
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline-light btn-sm me-2">Iniciar sesión</Link>
                  <Link to="/registro" className="btn btn-light btn-sm fw-semibold">Registrarse</Link>
                </>
              )}
            </div>
            <Link to="/carrito" className="btn btn-outline-light position-relative" aria-label="Ver carrito">
              <i className="bi bi-cart"></i>
              <span
                className="badge rounded-pill bg-danger"
                style={{ position: 'absolute', top: '-8px', right: '-8px' }}
                data-testid="contador-carrito"
              >
                {cantidadCarrito}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
