import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Cargando, MensajeError } from '../../components/EstadoCarga.jsx'
import { useDatos } from '../../hooks/useDatos.js'
import { mensajeDeError } from '../../services/api.js'
import { eliminarProducto, listarProductos } from '../../services/productosService.js'
import { formatearPrecio } from '../../utils/formato.js'
import { puede } from '../../utils/permisos.js'
import { esStockCritico } from '../../utils/productos.js'

/* Listado de productos del panel (GET /productos).
   - Administrador: ve "Nuevo", "Editar" y "Eliminar".
   - Vendedor: solo puede ver la lista y el detalle (botón "Ver").
   Al eliminar (DELETE /productos/:codigo) se vuelve a pedir la lista. */
export function AdminProductos({ sesion }) {
  const { datos: productos, cargando, error, recargar } = useDatos(listarProductos)
  const [errorAccion, setErrorAccion] = useState('')
  const puedeGestionar = puede(sesion, 'gestionarProductos')
  // Mensaje que manda el formulario al volver ("Producto guardado").
  const mensaje = useLocation().state?.mensaje

  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return
    setErrorAccion('')
    try {
      await eliminarProducto(producto.codigo)
      recargar()
    } catch (e) {
      setErrorAccion(mensajeDeError(e))
    }
  }

  if (error) return <MensajeError mensaje={error} onReintentar={recargar} />
  if (cargando && !productos) return <Cargando texto="Cargando productos..." />

  return (
    <>
      <div className="admin-topbar">
        <h1>Productos <span className="badge bg-secondary fs-6 align-middle">{productos.length}</span></h1>
        {puedeGestionar && (
          <Link to="/admin/productos/nuevo" className="btn btn-marca">
            <i className="bi bi-plus-lg"></i> Nuevo producto
          </Link>
        )}
      </div>

      {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}
      {errorAccion && <MensajeError mensaje={errorAccion} />}

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.codigo}>
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td>{p.categoria}</td>
                  <td>{formatearPrecio(p.precio)}</td>
                  <td>
                    {p.stock}{' '}
                    {esStockCritico(p) && <span className="badge bg-danger">Stock crítico</span>}
                  </td>
                  <td className="text-nowrap">
                    <Link
                      to={`/admin/productos/${p.codigo}`}
                      className="btn btn-sm btn-outline-secondary me-1"
                      aria-label={`Ver ${p.nombre}`}
                    >
                      <i className="bi bi-eye"></i>
                    </Link>
                    {puedeGestionar && (
                      <>
                        <Link
                          to={`/admin/productos/${p.codigo}/editar`}
                          className="btn btn-sm btn-outline-primary me-1"
                          aria-label={`Editar ${p.nombre}`}
                        >
                          <i className="bi bi-pencil"></i>
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => eliminar(p)}
                          aria-label={`Eliminar ${p.nombre}`}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
