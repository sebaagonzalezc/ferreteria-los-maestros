/* Mensajes reutilizables mientras se espera a la API o si falla. */

export function Cargando({ texto = 'Cargando...' }) {
  return (
    <div className="text-center text-muted py-5" aria-busy="true">
      <span className="spinner-border spinner-border-sm me-2"></span>
      {texto}
    </div>
  )
}

export function MensajeError({ mensaje, onReintentar }) {
  return (
    <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
      <span><i className="bi bi-exclamation-triangle-fill"></i> {mensaje}</span>
      {onReintentar && (
        <button className="btn btn-sm btn-outline-danger" onClick={onReintentar}>Reintentar</button>
      )}
    </div>
  )
}
