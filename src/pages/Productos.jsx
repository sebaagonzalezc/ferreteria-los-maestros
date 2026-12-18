import { useState } from 'react'
import { GrillaProductos } from '../components/GrillaProductos.jsx'
import { Cargando, MensajeError } from '../components/EstadoCarga.jsx'
import { useDatos } from '../hooks/useDatos.js'
import { listarProductos } from '../services/productosService.js'
import { filtrarProductos, obtenerCategorias } from '../utils/productos.js'

/* Catálogo completo con buscador y filtro por categoría.
   Los productos llegan de la API (GET /productos) una sola vez; el texto
   buscado y la categoría son ESTADO y se filtra en el navegador. */
export function Productos({ onAgregar, vistaPersonal = false }) {
  const [texto, setTexto] = useState('')
  const [categoria, setCategoria] = useState('')
  const { datos: productos, cargando, error, recargar } = useDatos(listarProductos)

  const lista = productos ?? []
  const categorias = obtenerCategorias(lista)
  const filtrados = filtrarProductos(lista, texto, categoria)

  return (
    <>
      <h1 className="titulo-seccion text-center">Nuestros productos</h1>

      {/* Barra de búsqueda + filtro por categoría (inputs controlados) */}
      <div className="row g-2 mb-4 justify-content-center">
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text"><i className="bi bi-search"></i></span>
            {/* list + <datalist>: el navegador SUGIERE los nombres mientras se escribe */}
            <input
              type="search"
              className="form-control"
              placeholder="Buscar por nombre o código..."
              aria-label="Buscar productos"
              list="sugerencias-productos"
              autoComplete="off"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <datalist id="sugerencias-productos">
              {lista.map((p) => (
                <option key={p.codigo} value={p.nombre} />
              ))}
            </datalist>
          </div>
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            aria-label="Filtrar por categoría"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <MensajeError mensaje={error} onReintentar={recargar} />}
      {cargando && !productos ? (
        <Cargando texto="Cargando productos..." />
      ) : (
        !error && (
          <>
            <p className="text-muted small">{filtrados.length} producto(s)</p>
            <GrillaProductos productos={filtrados} onAgregar={onAgregar} vistaPersonal={vistaPersonal} />
          </>
        )
      )}
    </>
  )
}
