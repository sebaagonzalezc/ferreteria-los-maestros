import { formatearPrecio } from '../utils/formato.js'

/* Tabla con el detalle de una boleta (se reutiliza en "Mis compras"
   y en el panel de administración). Los precios son los guardados
   en la boleta al momento de la compra. */
export function DetalleBoleta({ boleta }) {
  return (
    <>
      <p className="small text-muted mb-2">
        {new Date(boleta.fecha).toLocaleString('es-CL')} · Cliente: {boleta.cliente.nombre} ({boleta.cliente.correo})
      </p>
      <div className="table-responsive">
        <table className="table table-sm align-middle mb-2">
          <thead className="table-light">
            <tr>
              <th>Producto</th>
              <th className="text-end">Precio</th>
              <th className="text-end">Cant.</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {boleta.items.map((item) => (
              <tr key={item.codigo}>
                <td>{item.nombre} <small className="text-muted">({item.codigo})</small></td>
                <td className="text-end">{formatearPrecio(item.precioUnitario)}</td>
                <td className="text-end">{item.cantidad}</td>
                <td className="text-end">{formatearPrecio(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-end">
        <div>Subtotal: {formatearPrecio(boleta.subtotal)}</div>
        {boleta.descuento > 0 && (
          <div className="text-success">Descuento ({boleta.cupon}): -{formatearPrecio(boleta.descuento)}</div>
        )}
        <div className="fw-bold fs-5">Total: {formatearPrecio(boleta.total)}</div>
      </div>
    </>
  )
}
