import { Cargando, MensajeError } from '../../components/EstadoCarga.jsx'
import { useDatos } from '../../hooks/useDatos.js'
import { listarMensajes } from '../../services/mensajesService.js'

/* Mensajes recibidos desde el formulario de Contacto (GET /mensajes).
   Lo ven administrador y vendedor; el backend responde 403 a otros roles. */
export function AdminMensajes() {
  const { datos: mensajes, cargando, error, recargar } = useDatos(listarMensajes)

  if (error) return <MensajeError mensaje={error} onReintentar={recargar} />
  if (cargando) return <Cargando texto="Cargando mensajes..." />

  return (
    <>
      <div className="admin-topbar">
        <h1>Mensajes de contacto <span className="badge bg-secondary fs-6 align-middle">{mensajes.length}</span></h1>
      </div>

      {mensajes.length === 0 ? (
        <p className="text-muted">Todavía no hay mensajes.</p>
      ) : (
        <div className="list-group shadow-sm">
          {mensajes.map((m) => (
            <div key={m.id} className="list-group-item">
              <div className="d-flex justify-content-between">
                <strong>{m.nombre} <small className="text-muted fw-normal">({m.correo})</small></strong>
                <small className="text-muted">{new Date(m.fecha).toLocaleString('es-CL')}</small>
              </div>
              <p className="mb-0 mt-1">{m.comentario}</p>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
