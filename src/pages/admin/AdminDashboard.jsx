import { Link } from 'react-router'
import { Cargando, MensajeError } from '../../components/EstadoCarga.jsx'
import { useDatos } from '../../hooks/useDatos.js'
import { listarBoletas } from '../../services/boletasService.js'
import { listarProductos } from '../../services/productosService.js'
import { listarUsuarios } from '../../services/usuariosService.js'
import { formatearPrecio } from '../../utils/formato.js'
import { puede } from '../../utils/permisos.js'
import { EtiquetaStock } from '../../components/EtiquetaStock.jsx'
import { nivelStock } from '../../utils/productos.js'

/* Tarjeta de indicador reutilizable (props: titulo, valor, icono, color). */
function Indicador({ titulo, valor, icono, color }) {
  return (
    <div className="card shadow-sm h-100">
      <div className="card-body d-flex justify-content-between align-items-center">
        <div>
          <h2 className="h6 text-muted mb-1">{titulo}</h2>
          <p className="fs-3 fw-bold mb-0">{valor}</p>
        </div>
        <i className={`bi ${icono} fs-1 ${color}`}></i>
      </div>
    </div>
  )
}

/* Dashboard: indicadores y alerta de stock crítico.
   Cada indicador se pide a la API solo si el rol tiene permiso:
   el vendedor no llama a /usuarios (el backend le respondería 403). */
export function AdminDashboard({ sesion }) {
  const verUsuarios = puede(sesion, 'gestionarUsuarios')
  const verBoletas = puede(sesion, 'verBoletas')
  const productos = useDatos(listarProductos)
  const usuarios = useDatos(() => (verUsuarios ? listarUsuarios() : Promise.resolve([])), [verUsuarios])
  const boletas = useDatos(() => (verBoletas ? listarBoletas() : Promise.resolve([])), [verBoletas])

  if (productos.error) return <MensajeError mensaje={productos.error} onReintentar={productos.recargar} />
  if (productos.cargando) return <Cargando />

  // Agotados y críticos primero, después los de stock bajo (aviso interno)
  const ORDEN = { agotado: 0, critico: 1, bajo: 2 }
  const conAlerta = productos.datos
    .filter((p) => nivelStock(p) !== 'normal')
    .sort((a, b) => ORDEN[nivelStock(a)] - ORDEN[nivelStock(b)])
  const criticos = conAlerta.filter((p) => nivelStock(p) !== 'bajo')
  const ventas = (boletas.datos ?? []).reduce((suma, b) => suma + b.total, 0)

  return (
    <>
      <div className="admin-topbar">
        <h1>¡Hola, {sesion.nombre}!</h1>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <Indicador titulo="Productos" valor={productos.datos.length} icono="bi-box-seam" color="text-primary" />
        </div>
        {verUsuarios && (
          <div className="col-md-3">
            <Indicador titulo="Usuarios" valor={usuarios.datos?.length ?? '…'} icono="bi-people" color="text-success" />
          </div>
        )}
        {verBoletas && (
          <div className="col-md-3">
            <Indicador
              titulo={`Ventas (${boletas.datos?.length ?? 0} boletas)`}
              valor={boletas.datos ? (ventas > 0 ? formatearPrecio(ventas) : '$0') : '…'}
              icono="bi-receipt"
              color="text-info"
            />
          </div>
        )}
        <div className="col-md-3">
          <Indicador titulo="Stock crítico" valor={criticos.length} icono="bi-exclamation-triangle" color="text-danger" />
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h2 className="h5">Alertas de stock</h2>
          {conAlerta.length === 0 ? (
            <p className="text-muted mb-0">No hay productos con stock bajo ni crítico. 👍</p>
          ) : (
            <ul className="list-group list-group-flush">
              {conAlerta.map((p) => (
                <li key={p.codigo} className="list-group-item d-flex justify-content-between align-items-center">
                  <span>
                    {p.nombre} <small className="text-muted">({p.codigo})</small>
                  </span>
                  <span>
                    <EtiquetaStock producto={p} vistaPersonal className="me-2" />
                    <small className="text-muted me-2">{p.stock} / mín. {p.stockMinimo}</small>
                    {puede(sesion, 'gestionarProductos') ? (
                      <Link to={`/admin/productos/${p.codigo}/editar`} className="btn btn-sm btn-outline-primary">Reponer</Link>
                    ) : (
                      <Link to={`/admin/productos/${p.codigo}`} className="btn btn-sm btn-outline-secondary">Ver</Link>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
