# Backend - Biblioteca Casa de la Cultura de Minas

API Flask para el sistema de gestion bibliotecaria publica de la Casa de la Cultura de Minas, Intendencia Departamental de Lavalleja.

## Responsabilidades

- Autenticacion de funcionarios con JWT y 2FA opcional.
- Catalogo publico de libros, autores, categorias, editoriales y ejemplares.
- Ubicaciones fisicas con coordenadas para mapas Leaflet/OpenStreetMap.
- Gestion administrativa de libros, inventario, lectores, prestamos, reservas y actividades culturales.
- Seeds de demo y migraciones Alembic.

## Estructura

```text
backend/
  app/
    api/
      auth.py      # Login, 2FA opcional, perfil y refresh
      public.py    # API ciudadana sin JWT
      admin.py     # API administrativa protegida por JWT
      helpers.py   # Envelope, sanitizacion, validaciones, paginacion
    models/
      catalog.py      # Autores, categorias, editoriales, ubicaciones, libros, ejemplares
      circulation.py  # Lectores, prestamos, reservas
      events.py       # Actividades culturales
      settings.py     # Configuracion extensible
      user.py         # Usuarios, 2FA, auditoria
    admin/        # Panel HTML heredado para compatibilidad basica
    commands.py   # CLI: create-admin, init-db, seed-demo, repair-alembic
    config.py     # Configuracion desde env
    extensions.py # db, migrate, mail, jwt, limiter, login_manager, csrf
  migrations/     # Alembic
  requirements.txt
  wsgi.py
```

## Setup Local

Desde la raiz del repo:

```powershell
python -m venv backend\venv
.\backend\venv\Scripts\python -m pip install --upgrade pip
.\backend\venv\Scripts\pip install -r backend\requirements.txt
copy backend\.env.example backend\.env
```

Desde `backend/`:

```powershell
$env:FLASK_APP = 'wsgi.py'
.\venv\Scripts\flask db upgrade
.\venv\Scripts\flask seed-demo
.\venv\Scripts\flask run --host 0.0.0.0 --port 5000
```

Credenciales demo:

- `admin@biblioteca.uy`
- `Admin1234!`

## Variables De Entorno

Usar `backend/.env.example` o `backend/example-env.txt` como base.

Claves minimas para desarrollo:

```env
FLASK_APP=wsgi.py
FLASK_ENV=development
FLASK_DEBUG=1
SECRET_KEY=dev-secret-change-me-32-bytes-minimum
JWT_SECRET_KEY=dev-jwt-secret-change-me-32-bytes-minimum
DATABASE_URL=sqlite:///gvl.db
FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173
AUTH_2FA_ENABLED=False
```

Para produccion:

- `DATABASE_URL=mariadb+mariadbconnector://user:password@host:3306/database`
- `REDIS_URL=redis://redis:6379/0`
- `MAIL_SERVER`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_DEFAULT_SENDER`
- `AUTH_2FA_ENABLED=True` si el correo transaccional esta configurado.

## Migraciones

La carpeta `migrations/` ya existe con el esquema inicial.

```powershell
Set-Location backend
$env:FLASK_APP = 'wsgi.py'
.\venv\Scripts\flask db current
.\venv\Scripts\flask db migrate -m "descripcion del cambio"
.\venv\Scripts\flask db upgrade
```

Solo usar `flask db init` si la carpeta `migrations/` no existe.

## Seeds

```powershell
.\venv\Scripts\flask seed-demo
```

El seed crea:

- Usuario admin demo.
- Sede Casa de la Cultura de Minas y espacios internos.
- Categorias, autores y editoriales iniciales.
- Cinco libros con ejemplares fisicos.
- Una lectora demo.
- Tres actividades culturales proximas.

## API Publica

| Metodo | Ruta | Descripcion |
|---|---|---|
| GET | `/api/public/books` | Catalogo paginado y filtrable |
| GET | `/api/public/books/search` | Alias de busqueda |
| GET | `/api/public/books/<id>` | Detalle con ejemplares y relacionados |
| GET | `/api/public/categories` | Categorias con conteos |
| GET | `/api/public/authors` | Autores con conteos |
| GET | `/api/public/locations` | Ubicaciones activas |
| GET | `/api/public/events` | Actividades publicadas |
| POST | `/api/public/loan-requests` | Solicitud ciudadana de prestamo |
| POST | `/api/public/reservations` | Reserva ciudadana |

## API Admin

Todas requieren `Authorization: Bearer <token>` con usuario admin.

| Area | Rutas |
|---|---|
| Dashboard | `GET /api/admin/dashboard` |
| Libros | `GET/POST /api/admin/books`, `GET/PUT/DELETE /api/admin/books/<id>` |
| Ejemplares | `GET/POST /api/admin/book-copies`, `GET/PUT/DELETE /api/admin/book-copies/<id>` |
| Ubicaciones | `GET/POST /api/admin/locations`, `GET/PUT/DELETE /api/admin/locations/<id>` |
| Lectores | `GET/POST /api/admin/readers`, `GET/PUT/DELETE /api/admin/readers/<id>` |
| Prestamos | `GET/POST /api/admin/loans`, `PATCH /api/admin/loans/<id>/approve|return|renew|reject` |
| Reservas | `GET/POST /api/admin/reservations`, `PATCH /api/admin/reservations/<id>/approve|cancel` |
| Actividades | `GET/POST /api/admin/events`, `GET/PUT/DELETE /api/admin/events/<id>` |
| Usuarios | `GET /api/admin/users` |

Las respuestas usan el envelope:

```json
{
  "success": true,
  "data": {},
  "message": null,
  "errors": null
}
```

## Validacion

```powershell
Set-Location backend
.\venv\Scripts\python -m compileall app
$env:FLASK_APP = 'wsgi.py'
.\venv\Scripts\flask routes
.\venv\Scripts\flask db current
```
