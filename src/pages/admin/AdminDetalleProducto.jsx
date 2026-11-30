import { Link, useParams } from 'react-router'
import { Cargando, MensajeError } from '../../components/EstadoCarga.jsx'
import { ImagenProducto } from '../../components/ImagenProducto.jsx'
import { useDatos } from '../../hooks/useDatos.js'
import { obtenerProducto } from '../../services/productosService.js'
import { formatearPrecio } from '../../utils/formato.js'
import { puede } from '../../utils/permisos.js'
import { esStockCritico } from '../../utils/productos.js'

/* Detalle de un producto en el panel (GET /productos/:codigo).
   Lo usan administrador y vendedor; solo el administrador ve "Editar". */
export function AdminDetalleProducto({ sesion }) {
  const { codigo } = useParams()
  const { datos: producto, cargando, error, status } = useDatos(() => obtenerProducto(codigo), [codigo])

  if (cargando) return <Cargando />
  if (status === 404) {
    return (
      <div className="alert alert-warning">
        Producto no encontrado. <Link to="/admin/productos">Volver al listado</Link>.
      </div>
    )
  }
  if (error) return <MensajeError mensaje={error} />

  const filas = [
    ['Código', producto.codigo],
    ['Categoría', `${producto.categoria}${producto.subcategoria ? ` · ${producto.subcategoria}` : ''}`],
    ['Marca', producto.marca || '—'],
    ['Unidad', producto.unidad],
    ['Precio', formatearPrecio(producto.precio)],
    ['Stock', `${producto.stock} (mínimo ${producto.stockMinimo})`],
  ]

  return (
    <>
      <div className="admin-topbar">
        <h1>{producto.nombre}</h1>
        <div>
          {puede(sesion, 'gestionarProductos') && (
            <Link to={`/admin/productos/${producto.codigo}/editar`} className="btn btn-outline-primary btn-sm me-2">
              <i className="bi bi-pencil"></i> Editar
            </Link>
          )}
          <Link to="/admin/productos" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left"></i> Volver
          </Link>
        </div>
      </div>
      <div className="card shadow-sm">
        <div className="card-body row g-4">
          <div className="col-md-4">
            <ImagenProducto producto={producto} className="detalle-imagen" />
          </div>
          <div className="col-md-8">
            <table className="table table-sm mb-3">
              <tbody>
                {filas.map(([etiqueta, valor]) => (
                  <tr key={etiqueta}><th style={{ width: '140px' }}>{etiqueta}</th><td>{valor}</td></tr>
                ))}
              </tbody>
            </table>
            {esStockCritico(producto) && <span className="badge bg-danger mb-2">Stock crítico</span>}
            <p className="mb-0">{producto.descripcion || 'Sin descripción.'}</p>
          </div>
        </div>
      </div>
    </>
  )
}
