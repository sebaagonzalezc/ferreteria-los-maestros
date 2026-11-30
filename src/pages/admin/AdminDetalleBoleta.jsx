import { Link, useParams } from 'react-router'
import { DetalleBoleta } from '../../components/DetalleBoleta.jsx'
import { Cargando, MensajeError } from '../../components/EstadoCarga.jsx'
import { useDatos } from '../../hooks/useDatos.js'
import { obtenerBoleta } from '../../services/boletasService.js'

/* Detalle de una boleta (GET /boletas/:numero): administrador y vendedor. */
export function AdminDetalleBoleta() {
  const { numero } = useParams()
  const { datos: boleta, cargando, error } = useDatos(() => obtenerBoleta(numero), [numero])

  if (cargando) return <Cargando />
  if (error) return <MensajeError mensaje={error} />

  return (
    <>
      <div className="admin-topbar">
        <h1>Boleta N° {boleta.numero}</h1>
        <Link to="/admin/boletas" className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-arrow-left"></i> Volver
        </Link>
      </div>
      <div className="card shadow-sm">
        <div className="card-body">
          <DetalleBoleta boleta={boleta} />
        </div>
      </div>
    </>
  )
}
