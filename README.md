# Ferretería Los Maestros — Frontend (React + Vite)

Proyecto académico **DSY1104 – Desarrollo FullStack II** (DuocUC).
Tienda web y panel de administración en **React 19 + Vite**, con **React Router**, **Bootstrap 5** y pruebas con
**Vitest + Testing Library**.

**Entrega 3:** los datos ya no viven en `localStorage`. El frontend se comunica por REST con la API
[ferreteria-los-maestros-api](https://github.com/sebaagonzalezc/Ferreteria-los-maestros-api) usando **axios**,
con autenticación **JWT** y permisos por rol.

- **Entrega 2 (React sin backend):** tag `entrega-2`
- **Entrega 1 (HTML):** commit `f2177b8`

## Cómo correrlo

Primero levanta la API (ver su README: `npm run seed` y `npm run dev`). Después:

```powershell
npm install
Copy-Item .env.example .env   # VITE_API_URL=http://localhost:3000/api/v1
npm run dev                   # http://localhost:5173
npm test                      # pruebas (no necesitan la API encendida: los servicios se mockean)
npm run test:coverage         # pruebas + reporte de cobertura (coverage/index.html)
npm run build                 # versión de producción en dist/
```

### Usuarios de prueba (los crea `npm run seed` en la API)

| Rol | Correo | Contraseña | Qué puede hacer |
|---|---|---|---|
| Administrador | admin@duoc.cl | admin123 | Panel completo: productos, boletas y usuarios |
| Vendedor | vendedor@duoc.cl | venta123 | Ver productos y boletas (lista y detalle), sin editar |
| Cliente | cliente@gmail.com | cliente123 | Tienda, comprar y ver "Mis compras" |

Cupones: `MAESTRO10` (10 %) y `BIENVENIDO` (5 %).

## Comunicación con la API

| Archivo | Qué hace |
|---|---|
| `src/services/api.js` | Instancia de axios: `baseURL` desde `VITE_API_URL`, interceptor que agrega `Authorization: Bearer <token>` y aviso de sesión expirada cuando el backend responde 401 |
| `src/services/*Service.js` | Una función por endpoint (`listarProductos` → `GET /productos`, `comprar` → `POST /boletas`...) |
| `src/hooks/useDatos.js` | Pide datos al montar la página y entrega `datos`, `cargando`, `error` y `recargar` |

Flujo de una página: componente → `useDatos(servicio)` → axios → API → MongoDB → respuesta JSON → estado → render.

## Sesión y permisos

- **Login / registro:** la API devuelve `{ token, usuario }` y se guarda en `localStorage` (`utils/sesion.js`).
- **Recarga de página:** se descarta un token vencido y se valida el resto con `GET /auth/perfil`. Mientras tanto el
  panel muestra "Verificando sesión...". Si el backend rechaza el token, la sesión se borra.
- **Permisos:** `utils/permisos.js` define qué puede hacer cada rol. Lo usan el menú, los botones y
  `RequierePermiso` (rutas del panel). Esconder botones es comodidad: la seguridad real está en la API, que responde
  403 aunque alguien llame a la URL a mano.

## Rutas

| Ruta | Página | Acceso |
|---|---|---|
| `/`, `/productos`, `/producto/:codigo` | Tienda | Público |
| `/carrito` | Carrito con cupón y pago (`POST /boletas`) | Público; pagar exige sesión |
| `/mis-compras` | Historial de boletas del usuario | Con sesión |
| `/login`, `/registro` | Inicio de sesión y registro | Público |
| `/nosotros`, `/blogs`, `/blogs/1`, `/blogs/2` | Páginas informativas | Público |
| `/contacto` | Formulario que guarda el mensaje en la API (`POST /mensajes`) | Público |
| `/admin` | Dashboard | Administrador y vendedor |
| `/admin/productos`, `/admin/productos/:codigo` | Lista y detalle de productos | Administrador y vendedor |
| `/admin/productos/nuevo`, `/admin/productos/:codigo/editar` | Crear y editar productos | Administrador |
| `/admin/boletas`, `/admin/boletas/:numero` | Lista y detalle de boletas | Administrador y vendedor |
| `/admin/mensajes` | Mensajes del formulario de Contacto | Administrador y vendedor |
| `/admin/usuarios`, `/admin/usuarios/nuevo`, `/admin/usuarios/:correo/editar` | CRUD de usuarios | Administrador |

## Estructura

```
src/
├── services/     Cliente axios (api.js) y un servicio por recurso de la API
├── hooks/        useDatos (peticiones) y useFormulario (valores, errores y campos tocados)
├── components/   Header, Footer, TarjetaProducto, GrillaProductos, DetalleBoleta, EstadoCarga, Aviso...
├── pages/        Una página por ruta de la tienda
│   └── admin/    Panel: layout con permisos, dashboard, productos, boletas y usuarios
├── utils/        sesion, permisos, productos, carrito, validaciones, formato (funciones puras)
├── data/         regiones.js (regiones y comunas para los formularios)
├── tests/        Pruebas (Vitest + Testing Library) y datosPrueba.js
├── App.jsx       Estado global (carrito, sesión, avisos) y rutas
└── main.jsx      Punto de entrada
public/img/       Imágenes de los productos
vercel.json       Redirige todas las rutas a index.html (necesario en una SPA)
```

Si se publica en Vercel, hay que definir la variable `VITE_API_URL` con la URL pública de la API y agregar el dominio
de Vercel a `CORS_ORIGIN` en el backend.
