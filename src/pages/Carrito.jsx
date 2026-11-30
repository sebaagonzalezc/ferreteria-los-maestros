import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Cargando, MensajeError } from '../components/EstadoCarga.jsx'
import { useDatos } from '../hooks/useDatos.js'
import { mensajeDeError } from '../services/api.js'
import { comprar } from '../services/boletasService.js'
import { listarProductos } from '../services/productosService.js'
import { calcularSubtotal, porcentajeCupon } from '../utils/carrito.js'
import { formatearPrecio, iconoCategoria } from '../utils/formato.js'

/* Carrito de compras.
   Props (vienen de App, que es quien guarda el estado del carrito):
     carrito            -> arreglo [{ codigo, cantidad }]
     sesion             -> usuario logeado o null (para poder pagar)
     onCambiarCantidad  -> (codigo, cantidad)
     onEliminar         -> (codigo)
     onVaciar           -> ()
   Los precios se muestran con los datos de GET /productos, pero al pagar
   solo se envían códigos y cantidades: el BACKEND calcula el total real,
   valida el cupón y descuenta el stock (POST /boletas). */
export function Carrito({ carrito, sesion, onCambiarCantidad, onEliminar, onVaciar }) {
  const navegar = useNavigate()
  const [cupon, setCupon] = useState('')
  const [descuento, setDescuento] = useState(0)          // 0.10 = 10% (vista previa)
  const [mensajeCupon, setMensajeCupon] = useState(null) // { ok, texto }
  const [boleta, setBoleta] = useState(null)             // respuesta del backend al pagar
  const [pagando, setPagando] = useState(false)
  const [errorPago, setErrorPago] = useState('')
  const { datos, cargando, error, recargar } = useDatos(listarProductos)

  const productos = datos ?? []
  // Unimos cada ítem del carrito con los datos de su producto.
  const lineas = carrito
    .map((item) => ({ ...item, producto: productos.find((p) => p.codigo === item.codigo) }))
    .filter((linea) => linea.producto)

  const subtotal = calcularSubtotal(carrito, productos)
  // ¿Algún producto pide más unidades de las que hay? (stock de GET /productos)
  const faltaStock = lineas.some((l) => l.cantidad > l.producto.stock)
  const montoDescuento = Math.round(subtotal * descuento)
  const total = subtotal - montoDescuento

  function aplicarCupon() {
    const porcentaje = porcentajeCupon(cupon)
    if (porcentaje) {
      setDescuento(porcentaje)
      setMensajeCupon({ ok: true, texto: `¡Cupón aplicado! ${Math.round(porcentaje * 100)}% de descuento.` })
    } else {
      setDescuento(0)
      setMensajeCupon({ ok: false, texto: 'El cupón no es válido.' })
    }
  }

  async function pagar() {
    // Sin sesión no se puede comprar: al login, y después vuelve al carrito.
    if (!sesion) {
      navegar('/login', { state: { desde: '/carrito' } })
      return
    }
    setPagando(true)
    setErrorPago('')
    try {
      const items = lineas.map(({ codigo, cantidad }) => ({ codigo, cantidad }))
      const nueva = await comprar(items, descuento > 0 ? cupon.trim().toUpperCase() : '')
      setBoleta(nueva)
      onVaciar()
    } catch (e) {
      setErrorPago(mensajeDeError(e)) // ej. 409 "No hay stock suficiente de ..."
      recargar()                       // stock actualizado
    } finally {
      setPagando(false)
    }
  }

  // Después de pagar mostramos la boleta que devolvió el backend.
  if (boleta) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-bag-check text-success" style={{ fontSize: '4rem' }}></i>
        <h1 className="h3 mt-3">¡Gracias por tu compra!</h1>
        <p className="mb-1">Boleta N° <strong>{boleta.numero}</strong> por <strong>{formatearPrecio(boleta.total)}</strong></p>
        <p className="text-muted">Puedes revisar el detalle en "Mis compras".</p>
        <Link to="/mis-compras" className="btn btn-outline-dark me-2">Ver mis compras</Link>
        <Link to="/productos" className="btn btn-marca">Seguir comprando</Link>
      </div>
    )
  }

  if (error) return <MensajeError mensaje={error} onReintentar={recargar} />
  if (cargando && !datos && carrito.length > 0) return <Cargando texto="Cargando carrito..." />

  // Carrito vacío.
  if (lineas.length === 0) {
    return (
      <>
        <h1 className="titulo-seccion">Mi carrito de compras</h1>
        <div className="text-center text-muted py-5">
          <i className="bi bi-cart-x" style={{ fontSize: '4rem' }}></i>
          <p className="mt-3">Tu carrito está vacío.</p>
          <Link to="/productos" className="btn btn-marca">Ir a comprar</Link>
        </div>
      </>
    )
  }

  return (
    <>
      <h1 className="titulo-seccion">Mi carrito de compras</h1>

      <div className="row g-4">
        {/* Columna izquierda: una fila por producto */}
        <div className="col-lg-8">
          {lineas.map(({ codigo, cantidad, producto }) => (
            <div key={codigo} className="carrito-item d-flex align-items-center gap-3 border-bottom py-3">
              <div className="imagen-mini"><i className={`bi ${iconoCategoria(producto.categoria)}`}></i></div>
              <div className="flex-grow-1">
                <h6 className="mb-0">{producto.nombre}</h6>
                <small className="text-muted">{codigo} · {formatearPrecio(producto.precio)} c/u</small>
                {/* Stock leído de la API: avisa si se pide más de lo que hay */}
                {cantidad > producto.stock && (
                  <div className="small text-danger" role="alert">
                    {producto.stock === 0
                      ? 'Agotado: quítalo del carrito para poder pagar.'
                      : `Solo quedan ${producto.stock} disponibles.`}
                  </div>
                )}
              </div>
              <input
                type="number"
                min={1}
                max={producto.stock}
                className="form-control control-cantidad"
                aria-label={`Cantidad de ${producto.nombre}`}
                value={cantidad}
                onChange={(e) => onCambiarCantidad(codigo, e.target.value)}
              />
              <div className="fw-bold" style={{ width: '90px', textAlign: 'right' }}>
                {formatearPrecio(producto.precio * cantidad)}
              </div>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => onEliminar(codigo)}
                title="Quitar"
                aria-label={`Quitar ${producto.nombre}`}
              >
                <i className="bi bi-trash"></i>
              </button>
            </div>
          ))}
        </div>

        {/* Columna derecha: resumen, cupón y pagar */}
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Resumen</h5>
              <div className="d-flex justify-content-between"><span>Subtotal</span><span>{formatearPrecio(subtotal)}</span></div>
              {montoDescuento > 0 && (
                <div className="d-flex justify-content-between text-success"><span>Descuento</span><span>-{formatearPrecio(montoDescuento)}</span></div>
              )}
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold"><span>Total</span><span>{formatearPrecio(total)}</span></div>

              {/* Cupón de descuento */}
              <label htmlFor="cupon" className="form-label mt-3 small">¿Tienes un cupón?</label>
              <div className="input-group">
                <input
                  type="text"
                  id="cupon"
                  className="form-control"
                  placeholder="Ej: MAESTRO10"
                  value={cupon}
                  onChange={(e) => setCupon(e.target.value)}
                />
                <button className="btn btn-outline-secondary" onClick={aplicarCupon}>Aplicar</button>
              </div>
              {mensajeCupon && (
                <div className={`small mt-1 ${mensajeCupon.ok ? 'text-success' : 'text-danger'}`}>
                  {mensajeCupon.texto}
                </div>
              )}

              {errorPago && <div className="alert alert-danger small mt-3 mb-0" role="alert">{errorPago}</div>}
              <button className="btn btn-success w-100 mt-3" onClick={pagar} disabled={pagando || faltaStock}>
                <i className="bi bi-bag-check"></i> {pagando ? 'Procesando...' : sesion ? 'Pagar' : 'Inicia sesión para pagar'}
              </button>
              <button className="btn btn-link text-danger w-100 mt-1" onClick={onVaciar}>
                Vaciar carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
