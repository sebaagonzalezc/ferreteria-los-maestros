import { Link } from 'react-router'
import { ImagenProducto } from './ImagenProducto.jsx'
import { formatearPrecio } from '../utils/formato.js'
import { EtiquetaStock } from './EtiquetaStock.jsx'

/* Tarjeta de UN producto. Recibe por props:
   - producto:  el objeto con los datos a mostrar
   - onAgregar: la función que se ejecuta al apretar "Añadir"
   - vistaPersonal: true si mira un vendedor o admin (cambia la etiqueta de stock)
   El componente no sabe CÓMO funciona el carrito; solo avisa "agrégame"
   y entrega el producto completo (App usa su código y su nombre). */
export function TarjetaProducto({ producto, onAgregar, vistaPersonal = false }) {
  const rutaDetalle = `/producto/${producto.codigo}`

  return (
    <div className="col-6 col-md-4 col-lg-3">
      <div className="card card-producto shadow-sm">
        <Link to={rutaDetalle} className="text-decoration-none">
          <ImagenProducto producto={producto} className="imagen-producto card-img-top" />
        </Link>
        <div className="card-body d-flex flex-column">
          <small className="text-muted">{producto.categoria}</small>
          <h6 className="card-title">
            <Link to={rutaDetalle} className="text-dark text-decoration-none">
              {producto.nombre}
            </Link>
          </h6>
          {/* Renderizado condicional: la etiqueta depende del stock y de quién mira */}
          <EtiquetaStock producto={producto} vistaPersonal={vistaPersonal} className="mb-2 align-self-start" />
          <div className="mt-auto">
            <p className="precio mb-2">{formatearPrecio(producto.precio)}</p>
            <button
              className="btn btn-marca w-100"
              onClick={() => onAgregar(producto)}
              disabled={producto.stock === 0}
            >
              <i className="bi bi-cart-plus"></i> {producto.stock === 0 ? 'Agotado' : 'Añadir'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
