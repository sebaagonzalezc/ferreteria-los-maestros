import { useEffect, useState } from 'react'
import { mensajeDeError } from '../services/api.js'

/* ============================================================
   useDatos  —  Hook propio para pedir datos a la API
   ------------------------------------------------------------
   const { datos, cargando, error, recargar } = useDatos(listarProductos)
   const { datos, status } = useDatos(() => obtenerProducto(codigo), [codigo])

   - Llama a la función al montar la página y cada vez que cambian las
     dependencias (ej. el código de la URL).
   - "vigente" evita guardar una respuesta vieja: si el usuario cambió
     de producto antes de que llegara la respuesta anterior, se descarta.
   - "cargando" se calcula comparando la clave del último resultado con
     la clave actual (no hace falta otro estado).
   ============================================================ */
export function useDatos(cargar, dependencias = []) {
  const [version, setVersion] = useState(0)
  const clave = `${JSON.stringify(dependencias)}#${version}`
  const [resultado, setResultado] = useState({ clave: null, datos: null, error: '', status: null })

  useEffect(() => {
    let vigente = true
    cargar()
      .then((datos) => vigente && setResultado({ clave, datos, error: '', status: 200 }))
      .catch((error) => {
        // status = código HTTP del error (404, 403...) o null si no hubo respuesta
        if (vigente) setResultado({ clave, datos: null, error: mensajeDeError(error), status: error.response?.status ?? null })
      })
    return () => {
      vigente = false
    }
    // La función "cargar" cambia en cada render: se vuelve a pedir solo si cambia la clave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave])

  return {
    datos: resultado.datos,
    error: resultado.error,
    status: resultado.status,
    cargando: resultado.clave !== clave,
    recargar: () => setVersion((v) => v + 1),
  }
}
