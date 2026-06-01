# Sistema de Gestión de Biblioteca - BuenaVentura

Universidad Panamericana de Guatemala  
Programación V

---

## Tecnologías

- **Backend:** Flask (Python)
- **Base de Datos:** MySQL
- **ORM:** SQLAlchemy
- **Autenticación:** JWT (Flask-JWT-Extended)
- **Contenedores:** Docker + Docker Compose
- **Frontend:** React JS 

---

## Requisitos previos

Antes de instalar el proyecto se debe de tener instalado lo siguiente:

- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Node.js](https://nodejs.org) Esto es para el frontend
- [Git](https://git-scm.com)

---

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/DianaMBM/buenaventura.git
cd buenaventura
```

### 2. Configurar el archivo `.env`

Creá un archivo `.env` en la raíz del proyecto con este contenido:

```
URL_BD=mysql+pymysql://root:TU_PROPIA_CONTRASEÑA@bd:3306/buenaventura
JWT_KEY=CLAVE
MYSQL_ROOT_PASSWORD=TU_PROPIA_CONTRASEÑA
MYSQL_DATABASE=buenaventura
```

>  Reemplazá `TU_POPIA_CONTRASEÑA` y `CLAVE` con tus propios datos.

### 3. Configurar el `docker-compose.yml`

Creá un archivo `docker-compose.yml` en la raíz del proyecto:

```yaml
services:
  bd:
    image: mysql:8.0
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: TU_CONTRASEÑA
      MYSQL_DATABASE: buenaventura
    ports:
      - "3307:3306"
    volumes:
      - bd_datos:/var/lib/mysql

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    env_file: ./backend/.env
    depends_on:
      - bd
    volumes:
      - ./backend:/app

volumes:
  bd_datos:
```

### 4. Copiar el `.env` dentro de backend

Creá también un archivo `.env` dentro de la carpeta `backend/` con el mismo contenido del paso 2.

### 5. Levantar los contenedores

```bash
docker-compose up --build
```

Espera a ver este mensaje en la terminal:

```
* Running on http://0.0.0.0:5000
* Debugger is active!
```

### 6. Correr el Seed (Solo en la primera vez)

Abrí una terminal nueva y ejecutá:

```bash
docker-compose exec backend sh -c "URL_BD=mysql+pymysql://root:TU_CONTRASEÑA@bd:3306/buenaventura JWT_KEY=TU_CLAVE_SECRETA python seed.py"
```

Deberías ver:
```
Roles creados correctamente
Usuario administrador creado
Usuario gestor creado
Seed completado
```

---

## Usuarios iniciales del sistema

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| admin | Esta definido en seed.py | Administrador |
| gestor | Esta definido en seed.py | Gestor |

> Las contraseñas se definen en el seed por cada uno: `seed.py`.

---

## Endpoints disponibles

La URL base del API es: `http://localhost:5000`

Para ver todos los endpoints:
```
http://localhost:5000/apidocs
```

### Autenticación

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| POST | `/api/auth/login` | Iniciar sesión | Todos |

**Body del login:**
```json
{
    "nombre_usuario": "admin",
    "contrasena": "tu_contraseña"
}
```

**Respuesta:**
```json
{
    "token": "eyJhbGci...",
    "rol": "Administrador"
}
```

> Para usar los demás endpoints se debe de agregar en los Headers:
> `Authorization: Bearer TU_TOKEN`

---

### Libros

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/libros/` | Obtener todos los libros | Admin, Gestor |
| GET | `/api/libros/<id>` | Obtener un libro | Admin, Gestor |
| POST | `/api/libros/` | Crear un libro | Admin, Gestor |
| PUT | `/api/libros/<id>` | Actualizar un libro | Admin, Gestor |
| DELETE | `/api/libros/<id>` | Desactivar un libro | Admin |

**Body para crear libro:**
```json
{
    "titulo": "Cien años de soledad",
    "autor": "Gabriel García Márquez",
    "editorial": "Sudamericana",
    "fecha_publicacion": "1967-05-30",
    "isbn": "978-0307474728",
    "stock": 5,
    "id_genero": 1
}
```

---

### Géneros

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/generos/` | Obtener todos los géneros | Admin, Gestor |
| POST | `/api/generos/` | Crear un género | Admin |
| DELETE | `/api/generos/<id>` | Desactivar un género | Admin |

**Body para crear género:**
```json
{
    "nombre_genero": "Ficción"
}
```

---

### Clientes

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/clientes/` | Obtener todos los clientes | Admin, Gestor |
| GET | `/api/clientes/<id>` | Obtener un cliente | Admin, Gestor |
| POST | `/api/clientes/` | Crear un cliente | Admin, Gestor |
| PUT | `/api/clientes/<id>` | Actualizar un cliente | Admin, Gestor |
| DELETE | `/api/clientes/<id>` | Desactivar un cliente | Admin |

**Body para crear cliente:**
```json
{
    "nombre": "Juan",
    "apellido": "García",
    "telefono": "55551234",
    "correo": "juan@gmail.com",
    "dpi": "1234567890101"
}
```

---

### Préstamos

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/prestamos/` | Obtener todos los préstamos | Admin, Gestor |
| POST | `/api/prestamos/` | Crear un préstamo | Admin, Gestor |
| PUT | `/api/prestamos/<id>` | Devolver un libro | Admin, Gestor |

**Body para crear préstamo:**
```json
{
    "id_cliente": 1,
    "id_libro": 1,
    "fecha_devolucion_esperada": "2024-06-15"
}
```

---

### Reportes

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/reportes/` | Obtener reportes con filtros | Admin |

**Filtros disponibles (opcionales):**
```
/api/reportes/?isbn=978-0307474728
/api/reportes/?titulo=cien
/api/reportes/?nombre=juan
/api/reportes/?genero=ficcion
/api/reportes/?fecha_inicio=2024-01-01&fecha_fin=2024-12-31
```

---

### Usuarios del sistema

| Método | Endpoint | Descripción | Roles |
|--------|----------|-------------|-------|
| GET | `/api/usuarios/` | Obtener todos los usuarios | Admin |
| GET | `/api/usuarios/roles` | Obtener todos los roles | Admin |
| POST | `/api/usuarios/` | Crear un usuario | Admin |
| PUT | `/api/usuarios/<id>` | Actualizar un usuario | Admin |
| DELETE | `/api/usuarios/<id>` | Desactivar un usuario | Admin |

**Body para crear usuario:**
```json
{
    "nombre_usuario": "nuevo_gestor",
    "contrasena": "Clave123!",
    "id_rol": 2
}
```

---

## Estructura del proyecto

```
buenaventura/
├── backend/
│   ├── app/
│   │   ├── modelos/
│   │   │   ├── __init__.py
│   │   │   ├── libro.py
│   │   │   ├── cliente.py
│   │   │   ├── usuario.py
│   │   │   └── prestamo.py
│   │   ├── rutas/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── libros.py
│   │   │   ├── clientes.py
│   │   │   ├── prestamos.py
│   │   │   ├── reportes.py
│   │   │   ├── usuarios.py
│   │   │   └── generos.py
│   │   ├── utilidades/
│   │   │   ├── __init__.py
│   │   │   └── decoradores.py
│   │   ├── __init__.py
│   │   └── config.py
│   ├── run.py
│   ├── seed.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/          en desarrollo
├── docker-compose.yml  crearlo manualmente
└── .env                crearlo manualmente
```

---

## Reglas de negocio implementadas

- Un cliente no puede tener más de un préstamo activo al mismo tiempo
- Un libro no puede prestarse si no hay stock disponible
- Al devolver un libro el stock aumenta automáticamente
- No se permiten libros con ISBN duplicado
- No se permiten clientes con DPI o correo duplicado
- Solo el Administrador puede acceder a reportes
- Eliminación lógica en libros, clientes y usuarios

---

## Roles del sistema

| Administrador = Acceso total al sistema 
| Gestor = Libros, clientes y préstamos. Sin acceso a reportes ni gestión de usuarios 
