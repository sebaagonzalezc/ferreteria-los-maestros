import { useState } from 'react'
import { Link } from 'react-router'
import { useFormulario } from '../hooks/useFormulario.js'
import { REGIONES } from '../data/regiones.js'
import { detallesDeError, mensajeDeError } from '../services/api.js'
import { registrar } from '../services/authService.js'
import {
  validarConfirmacion,
  validarCorreo,
  validarPassword,
  validarRun,
  validarSeleccion,
  validarTexto,
} from '../utils/validaciones.js'

const VALORES_INICIALES = {
  run: '',
  nombre: '',
  apellidos: '',
  correo: '',
  password: '',
  password2: '',
  region: '',
  comuna: '',
  direccion: '',
  fechaNacimiento: '',   // opcional: no se valida
}

/* Reglas del formulario: un error por campo ("" = válido). */
function validarRegistro(v) {
  return {
    run: validarRun(v.run),
    nombre: validarTexto(v.nombre, 50, 'El nombre'),
    apellidos: validarTexto(v.apellidos, 100, 'Los apellidos'),
    correo: validarCorreo(v.correo),
    password: validarPassword(v.password),
    password2: validarConfirmacion(v.password2, v.password),
    region: validarSeleccion(v.region, 'una región'),
    comuna: validarSeleccion(v.comuna, 'una comuna'),
    direccion: validarTexto(v.direccion, 300, 'La dirección'),
  }
}

/* Registro de usuario (POST /auth/registro). El backend crea la cuenta
   como CLIENTE, cifra la contraseña y devuelve un token: el usuario queda
   con la sesión iniciada sin tener que escribir sus datos otra vez.
   Prop onIniciarSesion: la misma función de App que usa el Login. */
export function Registro({ onIniciarSesion }) {
  const form = useFormulario(VALORES_INICIALES, validarRegistro)
  const [mensaje, setMensaje] = useState(null)   // { ok, texto }
  const [enviando, setEnviando] = useState(false)

  // Selects dependientes: las comunas salen de la región elegida.
  const regionElegida = REGIONES.find((r) => r.nombre === form.valores.region)
  const comunas = regionElegida ? regionElegida.comunas : []

  function cambiarRegion(evento) {
    form.cambiar(evento)
    form.asignar('comuna', '', false)   // la comuna anterior ya no corresponde
  }

  async function enviar(evento) {
    evento.preventDefault()
    setMensaje(null)
    form.marcarTodos()
    if (!form.esValido) return

    const v = form.valores
    setEnviando(true)
    try {
      const respuesta = await registrar({
        run: v.run.trim().toUpperCase(),
        nombre: v.nombre.trim(),
        apellidos: v.apellidos.trim(),
        correo: v.correo.trim(),
        password: v.password,
        region: v.region,
        comuna: v.comuna,
        direccion: v.direccion.trim(),
        fechaNacimiento: v.fechaNacimiento,
      })
      onIniciarSesion(respuesta)
    } catch (error) {
      // 409 = correo ya registrado; 400 = el backend trae el detalle por campo
      const detalles = Object.values(detallesDeError(error))
      setMensaje({ ok: false, texto: [mensajeDeError(error), ...detalles].join(' ') })
      setEnviando(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h1 className="h4 mb-4">Registro de usuario</h1>

            <form noValidate onSubmit={enviar}>
              <div className="row g-3">

                <div className="col-md-6">
                  <label htmlFor="reg-run" className="form-label">RUN <span className="text-danger">*</span></label>
                  <input type="text" id="reg-run" name="run" className={form.claseDe('run')}
                    autoComplete="off" inputMode="numeric" aria-describedby="ayuda-run"
                    placeholder="Ej: 123456785"
                    value={form.valores.run} onChange={form.cambiar} />
                  <div id="ayuda-run" className="form-text">Sin puntos ni guion; si termina en K, escríbela al final.</div>
                  <div className="invalid-feedback">{form.errorDe('run')}</div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="reg-nombre" className="form-label">Nombre <span className="text-danger">*</span></label>
                  <input type="text" id="reg-nombre" name="nombre" className={form.claseDe('nombre')} maxLength={50} autoComplete="given-name"
                    value={form.valores.nombre} onChange={form.cambiar} />
                  <div className="invalid-feedback">{form.errorDe('nombre')}</div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="reg-apellidos" className="form-label">Apellidos <span className="text-danger">*</span></label>
                  <input type="text" id="reg-apellidos" name="apellidos" className={form.claseDe('apellidos')} maxLength={100} autoComplete="family-name"
                    value={form.valores.apellidos} onChange={form.cambiar} />
                  <div className="invalid-feedback">{form.errorDe('apellidos')}</div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="reg-correo" className="form-label">Correo <span className="text-danger">*</span></label>
                  <input type="email" id="reg-correo" name="correo" className={form.claseDe('correo')} autoComplete="email"
                    placeholder="tucorreo@gmail.com"
                    value={form.valores.correo} onChange={form.cambiar} />
                  <div className="invalid-feedback">{form.errorDe('correo')}</div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="reg-password" className="form-label">Contraseña <span className="text-danger">*</span></label>
                  <input type="password" id="reg-password" name="password" className={form.claseDe('password')}
                    autoComplete="new-password" aria-describedby="ayuda-password"
                    value={form.valores.password} onChange={form.cambiar} />
                  <div id="ayuda-password" className="form-text">Entre 4 y 10 caracteres.</div>
                  <div className="invalid-feedback">{form.errorDe('password')}</div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="reg-password2" className="form-label">Confirmar contraseña <span className="text-danger">*</span></label>
                  <input type="password" id="reg-password2" name="password2" className={form.claseDe('password2')} autoComplete="new-password"
                    value={form.valores.password2} onChange={form.cambiar} />
                  <div className="invalid-feedback">{form.errorDe('password2')}</div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="reg-region" className="form-label">Región <span className="text-danger">*</span></label>
                  <select id="reg-region" name="region" className={form.claseDe('region', 'form-select')}
                    value={form.valores.region} onChange={cambiarRegion}>
                    <option value="">-- Seleccione la región --</option>
                    {REGIONES.map((r) => (
                      <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                    ))}
                  </select>
                  <div className="invalid-feedback">{form.errorDe('region')}</div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="reg-comuna" className="form-label">Comuna <span className="text-danger">*</span></label>
                  <select id="reg-comuna" name="comuna" className={form.claseDe('comuna', 'form-select')}
                    value={form.valores.comuna} onChange={form.cambiar}>
                    <option value="">-- Seleccione la comuna --</option>
                    {comunas.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <div className="invalid-feedback">{form.errorDe('comuna')}</div>
                </div>

                <div className="col-12">
                  <label htmlFor="reg-direccion" className="form-label">Dirección <span className="text-danger">*</span></label>
                  <input type="text" id="reg-direccion" name="direccion" className={form.claseDe('direccion')} maxLength={300} autoComplete="street-address"
                    value={form.valores.direccion} onChange={form.cambiar} />
                  <div className="invalid-feedback">{form.errorDe('direccion')}</div>
                </div>

                <div className="col-12">
                  <label htmlFor="reg-fecha" className="form-label">Fecha de nacimiento (opcional)</label>
                  <input type="date" id="reg-fecha" name="fechaNacimiento" className="form-control" autoComplete="bday"
                    value={form.valores.fechaNacimiento} onChange={form.cambiar} />
                </div>

              </div>

              <button type="submit" className="btn btn-marca mt-4 w-100" disabled={enviando}>
                {enviando ? 'Registrando...' : 'Registrar'}
              </button>

              {mensaje && (
                <div className={`alert mt-3 mb-0 ${mensaje.ok ? 'alert-success' : 'alert-danger'}`} role="alert">
                  {mensaje.texto}{' '}
                  {mensaje.ok && <Link to="/login">Ir a iniciar sesión</Link>}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
