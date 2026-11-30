import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { DetalleBoleta } from '../components/DetalleBoleta.jsx'
import { Cargando, MensajeError } from '../components/EstadoCarga.jsx'
import { useDatos } from '../hooks/useDatos.js'
import { listarMisBoletas } from '../services/boletasService.js'
import { formatearPrecio } from '../utils/formato.js'

/* Historial de compras del usuario de la sesión (GET /boletas/mias).
   Ruta protegida: sin sesión redirige al login. */
export function MisCompras({ sesion, verificandoSesion }) {
  if (verificandoSesion) return <Cargando texto="Verificando sesión..." />
  if (!sesion) return <Navigate to="/login" replace state={{ desde: '/mis-compras' }} />
  return <ListaMisCompras />
}

function ListaMisCompras() {
  const { datos: boletas, cargando, error, recargar } = useDatos(listarMisBoletas)
  const [abierta, setAbierta] = useState(null) // número de la boleta desplegada

  if (cargando) return <Cargando texto="Cargando tus compras..." />
  if (error) return <MensajeError mensaje={error} onReintentar={recargar} />

  return (
    <>
      <h1 className="titulo-seccion">Mis compras</h1>
      {boletas.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-receipt" style={{ fontSize: '3rem' }}></i>
          <p className="mt-2">Aún no tienes compras.</p>
          <Link to="/productos" className="btn btn-marca">Ir a comprar</Link>
        </div>
      ) : (
        <div className="list-group shadow-sm">
          {boletas.map((boleta) => (
            <div key={boleta.numero} className="list-group-item">
              <button
                className="btn btn-link text-decoration-none text-dark w-100 d-flex justify-content-between p-0"
                onClick={() => setAbierta(abierta === boleta.numero ? null : boleta.numero)}
                aria-expanded={abierta === boleta.numero}
              >
                <span>Boleta N° {boleta.numero} · {new Date(boleta.fecha).toLocaleDateString('es-CL')}</span>
                <strong>{formatearPrecio(boleta.total)}</strong>
              </button>
              {abierta === boleta.numero && (
                <div className="mt-3"><DetalleBoleta boleta={boleta} /></div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
