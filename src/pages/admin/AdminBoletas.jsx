import { Link } from 'react-router'
import { Cargando, MensajeError } from '../../components/EstadoCarga.jsx'
import { useDatos } from '../../hooks/useDatos.js'
import { listarBoletas } from '../../services/boletasService.js'
import { formatearPrecio } from '../../utils/formato.js'

/* Lista de órdenes/boletas (GET /boletas): administrador y vendedor. */
export function AdminBoletas() {
  const { datos: boletas, cargando, error, recargar } = useDatos(listarBoletas)

  if (error) return <MensajeError mensaje={error} onReintentar={recargar} />
  if (cargando) return <Cargando texto="Cargando boletas..." />

  return (
    <>
      <div className="admin-topbar">
        <h1>Boletas <span className="badge bg-secondary fs-6 align-middle">{boletas.length}</span></h1>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>N°</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Productos</th>
                <th className="text-end">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {boletas.length === 0 && (
                <tr><td colSpan={6} className="text-center text-muted py-4">Todavía no hay compras.</td></tr>
              )}
              {boletas.map((b) => (
                <tr key={b.numero}>
                  <td>{b.numero}</td>
                  <td>{new Date(b.fecha).toLocaleString('es-CL')}</td>
                  <td>{b.cliente.nombre} <small className="text-muted">({b.cliente.correo})</small></td>
                  <td>{b.items.reduce((suma, item) => suma + item.cantidad, 0)}</td>
                  <td className="text-end">{formatearPrecio(b.total)}</td>
                  <td className="text-end">
                    <Link to={`/admin/boletas/${b.numero}`} className="btn btn-sm btn-outline-secondary" aria-label={`Ver boleta ${b.numero}`}>
                      <i className="bi bi-eye"></i>
                    </Link>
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
