# Biblioteca Casa de la Cultura de Minas

Sistema moderno de gestion bibliotecaria publica para la Casa de la Cultura de Minas, dependiente de la Intendencia Departamental de Lavalleja, Uruguay.

El proyecto tiene un frontend React/Vite en la raiz del repositorio y un backend Flask en `backend/`. No existe una carpeta `frontend/`: la aplicacion publica y el panel administrativo viven en `src/`.

## Funcionalidades

- Catalogo publico con busqueda por titulo, autor, ISBN, categoria, disponibilidad y ordenamiento.
- Detalle de libros con ejemplares fisicos, disponibilidad, ubicacion y mapa Leaflet/OpenStreetMap.
- Sitio ciudadano con servicios, actividades culturales, prestamos, reservas, ubicaciones y contacto.
- Panel administrativo protegido por JWT para libros, ejemplares, ubicaciones, lectores, prestamos, reservas, actividades y usuarios.
- Modelo relacional para autores, categorias, editoriales, ubicaciones, libros, ejemplares, lectores, prestamos, reservas y eventos.
- Seeds de demo para iniciar rapido con datos de Minas/Lavalleja.
- Migraciones Alembic incluidas para levantar el esquema inicial.

## Stack

| Capa | Tecnologia |
|---|---|
| Frontend | Vite, React 19, TypeScript, React Router, TanStack Query, Zustand |
| UI | Fluent UI React Components v9, Fluent Icons, CSS institucional |
| Mapas | Leaflet, React Leaflet, OpenStreetMap |
| Backend | Flask 3, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended |
| Base de datos | SQLite para desarrollo, MariaDB recomendado para produccion |
| Seguridad | JWT, rate limiting, sanitizacion de entradas, 2FA opcional |

## Puesta En Marcha Local

### 1. Frontend

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Frontend: `http://localhost:5173`

Por defecto el frontend usa llamadas relativas (`/api/...`) y Vite las proxya a `http://localhost:5000`. Si preferis llamar directo al backend, configura `VITE_API_URL=http://localhost:5000` y defini CORS en el backend.

### 2. Backend

```powershell
python -m venv backend\venv
.\backend\venv\Scripts\python -m pip install --upgrade pip
.\backend\venv\Scripts\pip install -r backend\requirements.txt
copy backend\.env.example backend\.env
```

Inicializar base local y datos demo:

```powershell
Set-Location backend
$env:FLASK_APP = 'wsgi.py'
.\venv\Scripts\flask db upgrade
.\venv\Scripts\flask seed-demo
.\venv\Scripts\flask run --host 0.0.0.0 --port 5000
```

Backend API: `http://localhost:5000`

Credenciales demo creadas por seed:

- Email: `admin@biblioteca.uy`
- Password: `Admin1234!`

`AUTH_2FA_ENABLED` esta en `False` por defecto para desarrollo. En produccion debe activarse junto con SMTP valido.

## Scripts Utiles

```powershell
npm run lint
npm run build
.\backend\venv\Scripts\python -m compileall backend\app
Set-Location backend; $env:FLASK_APP='wsgi.py'; .\venv\Scripts\flask routes
```

Migraciones nuevas:

```powershell
Set-Location backend
$env:FLASK_APP = 'wsgi.py'
.\venv\Scripts\flask db migrate -m "descripcion del cambio"
.\venv\Scripts\flask db upgrade
```

## Rutas Principales

### Publico

- `/` inicio ciudadano.
- `/catalogo` catalogo publico.
- `/catalogo/:id` detalle del libro.
- `/ubicaciones` mapa y sedes/sectores.
- `/actividades` agenda cultural.
- `/prestamos` solicitud de prestamo o reserva.
- `/contacto` datos institucionales.

### Administracion React

- `/login` acceso de funcionarios.
- `/admin/dashboard` metricas operativas.
- `/admin/libros` catalogacion.
- `/admin/ejemplares` inventario fisico.
- `/admin/ubicaciones` sedes, salas y coordenadas.
- `/admin/lectores` lectores.
- `/admin/prestamos` flujo de prestamos.
- `/admin/reservas` reservas.
- `/admin/actividades` eventos culturales.
- `/admin/configuracion` usuarios y configuracion operativa.

El panel HTML Flask heredado conserva login, usuarios y logs para compatibilidad, pero la gestion bibliotecaria canonica esta en el panel React.

## API Resumida

Publico:

- `GET /api/public/books`
- `GET /api/public/books/:id`
- `GET /api/public/categories`
- `GET /api/public/authors`
- `GET /api/public/locations`
- `GET /api/public/events`
- `POST /api/public/loan-requests`
- `POST /api/public/reservations`

Admin con JWT:

- `POST /api/auth/login`
- `GET /api/admin/dashboard`
- CRUD `/api/admin/books`, `/api/admin/book-copies`, `/api/admin/locations`, `/api/admin/readers`, `/api/admin/events`
- Flujos `/api/admin/loans/:id/approve`, `/return`, `/renew`, `/reject`
- Flujos `/api/admin/reservations/:id/approve`, `/cancel`

## Produccion

- Usar `DATABASE_URL` con MariaDB.
- Definir `SECRET_KEY` y `JWT_SECRET_KEY` con valores aleatorios de al menos 32 bytes.
- Configurar `FRONTEND_URL` y `CORS_ORIGINS` con origins reales.
- Configurar `REDIS_URL` para rate limiting persistente.
- Activar `AUTH_2FA_ENABLED=True` con SMTP real si se requiere doble factor.
- Ejecutar `flask db upgrade` en cada despliegue antes de iniciar Gunicorn.

## Validacion Actual

Durante la reestructura se valido:

- `npm run lint`
- `npm run build`
- `python -m compileall backend\app`
- `flask routes`
- `flask db upgrade`
- `flask seed-demo`
- Smoke test de endpoints publicos, login y dashboard admin con Flask `test_client`.
