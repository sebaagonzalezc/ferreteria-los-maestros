import { nivelStock } from '../utils/productos.js'

/* Etiqueta de stock según QUIÉN mira:
   - Cliente: "¡Últimas unidades!" suena a oportunidad de compra.
   - Personal (vendedor y admin): "Stock crítico" en rojo y además "Stock bajo"
     en naranja, para reponer antes de que sea un problema.
   Prop vistaPersonal: true si la sesión es de administrador o vendedor. */
export function EtiquetaStock({ producto, vistaPersonal = false, className = '' }) {
  const nivel = nivelStock(producto)

  if (nivel === 'agotado') {
    return <span className={`badge bg-secondary ${className}`}>Sin stock</span>
  }
  if (nivel === 'critico') {
    return vistaPersonal
      ? <span className={`badge bg-danger ${className}`}>Stock crítico</span>
      : <span className={`badge badge-stock-critico ${className}`}>¡Últimas unidades!</span>
  }
  if (nivel === 'bajo' && vistaPersonal) {
    return <span className={`badge badge-stock-bajo ${className}`}>Stock bajo</span>
  }
  return null
}
