
# BiblioWeb - Sistema de Gestión Bibliotecaria

## 1. Descripción del proyecto

BiblioWeb es una aplicación web desarrollada mediante una arquitectura
de microservicios, que permite gestionar usuarios, libros y préstamos
de una biblioteca desde una sola plataforma.

El sistema está compuesto por tres microservicios independientes
que se comunican mediante APIs REST, utilizando el protocolo HTTP
y el formato JSON para el intercambio de información.

Este proyecto fue desarrollado como parte de la Unidad 3,
Actividad 6, de la asignatura Desarrollo de Aplicaciones Web.

## 2. Objetivo

Desarrollar una aplicación web basada en microservicios que permita
administrar usuarios, libros y préstamos, aplicando la comunicación
entre servicios independientes mediante APIs REST.

## 3. Funcionalidades

- Registro y consulta de usuarios.
- Registro y consulta de libros.
- Validación de cédulas y correos duplicados.
- Validación de códigos ISBN duplicados.
- Consulta de libros disponibles.
- Búsqueda de usuarios y libros.
- Filtros por disponibilidad.
- Registro de préstamos.
- Validación de usuarios y libros existentes.
- Control de disponibilidad de libros.
- Prevención de préstamos de libros no disponibles.
- Consulta y búsqueda en el historial de préstamos.
- Panel principal con indicadores estadísticos.
- Visualización del estado de los microservicios.

## 4. Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| HTML5 | Estructura de la interfaz web |
| CSS3 | Diseño y presentación visual |
| JavaScript | Interactividad del frontend |
| Node.js | Entorno de ejecución del backend |
| Express | Desarrollo de las APIs REST |
| MariaDB | Almacenamiento de información |
| MySQL2 | Conexión con las bases de datos |
| Axios | Comunicación entre microservicios |
| CORS | Comunicación entre diferentes orígenes |
| Dotenv | Configuración de variables de entorno |
| Postman | Pruebas de las APIs REST |
| XAMPP | Entorno local de base de datos |
| phpMyAdmin | Administración de bases de datos |
| Visual Studio Code | Desarrollo del código fuente |
| HTTP Server | Ejecución local del frontend |
| Git y GitHub | Control de versiones y distribución |

## 5. Arquitectura del sistema

El proyecto utiliza tres microservicios independientes,
cada uno con su propia base de datos.

| Microservicio | Puerto | Base de datos |
|---|---|---|
| Usuarios | 3001 | bd_usuarios |
| Libros | 3002 | bd_libros |
| Préstamos | 3003 | bd_prestamos |
| Frontend | 8080 | No aplica |

```mermaid
flowchart TD
    F[Frontend BiblioWeb - Puerto 8080]

    U[Microservicio Usuarios - 3001]
    L[Microservicio Libros - 3002]
    P[Microservicio Prestamos - 3003]

    F -->|HTTP y JSON| U
    F -->|HTTP y JSON| L
    F -->|HTTP y JSON| P

    P -->|Validar usuario| U
    P -->|Consultar y actualizar disponibilidad| L

    U --> BU[(bd_usuarios)]
    L --> BL[(bd_libros)]
    P --> BP[(bd_prestamos)]
```

El microservicio de Préstamos se comunica con Usuarios y Libros
mediante peticiones HTTP realizadas con Axios.

Antes de registrar un préstamo, verifica que el usuario exista
y que el libro se encuentre disponible.

## 6. Estructura del proyecto

```text
BiblioWeb/
|
|-- database/
|   |-- bd_usuarios.sql
|   |-- bd_libros.sql
|   |-- bd_prestamos.sql
|
|-- frontend/
|   |-- index.html
|   |-- estilos.css
|   |-- app.js
|
|-- microservicio-usuarios/
|   |-- server.js
|   |-- db.js
|   |-- package.json
|   |-- package-lock.json
|   |-- .env.example
|   |-- .gitignore
|
|-- microservicio-libros/
|   |-- server.js
|   |-- db.js
|   |-- package.json
|   |-- package-lock.json
|   |-- .env.example
|   |-- .gitignore
|
|-- microservicio-prestamos/
|   |-- server.js
|   |-- db.js
|   |-- package.json
|   |-- package-lock.json
|   |-- .env.example
|   |-- .gitignore
|
|-- README.md
```

## 7. Requisitos de instalación

- Node.js y npm.
- XAMPP con MariaDB.
- Visual Studio Code.
- Navegador web.
- Postman (opcional para realizar pruebas).

## 8. Instalación y configuración

### 8.1. Configurar las bases de datos

1. Abrir XAMPP.
2. Iniciar Apache y MySQL.
3. Ingresar a http://localhost/phpmyadmin.
4. Importar individualmente los tres archivos SQL
   ubicados en la carpeta database.

Los archivos SQL contienen las estructuras de las bases de datos,
sin registros personales.

### 8.2. Configurar los microservicios

Abrir la carpeta BiblioWeb en Visual Studio Code.

En cada carpeta de microservicio, ejecutar:

```powershell
npm.cmd install
Copy-Item .env.example .env
```

Editar el archivo .env con las credenciales locales de MariaDB.

Para una instalación local de XAMPP con su configuración
predeterminada, los parámetros pueden ser:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
```

Mantener el nombre de la base de datos y el puerto correspondiente
a cada microservicio, según su archivo .env.example.

Si MariaDB utiliza una contraseña, debe ingresarse en DB_PASSWORD.

### 8.3. Ejecutar el microservicio de Usuarios

Desde la carpeta principal, abrir una terminal y ejecutar:

```powershell
cd microservicio-usuarios
node server.js
```

Dirección:

http://127.0.0.1:3001

### 8.4. Ejecutar el microservicio de Libros

Abrir una nueva terminal desde la carpeta principal:

```powershell
cd microservicio-libros
node server.js
```

Dirección:

http://127.0.0.1:3002

### 8.5. Ejecutar el microservicio de Préstamos

Abrir una nueva terminal desde la carpeta principal:

```powershell
cd microservicio-prestamos
node server.js
```

Dirección:

http://127.0.0.1:3003

### 8.6. Ejecutar el frontend

Abrir una cuarta terminal desde la carpeta principal:

```powershell
cd frontend
npx.cmd http-server . -p 8080 -a 127.0.0.1
```

Abrir en el navegador:

http://127.0.0.1:8080

Los tres microservicios, el servidor frontend y MariaDB
deben permanecer activos durante el funcionamiento del sistema.

## 9. Endpoints de las APIs REST

### Microservicio de Usuarios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | / | Verificar funcionamiento |
| GET | /usuarios | Consultar usuarios |
| GET | /usuarios/:id | Consultar usuario por ID |
| POST | /usuarios | Registrar usuario |

### Microservicio de Libros

| Método | Endpoint | Descripción |
|---|---|---|
| GET | / | Verificar funcionamiento |
| GET | /libros | Consultar libros |
| GET | /libros/disponibles | Consultar libros disponibles |
| GET | /libros/:id | Consultar libro por ID |
| POST | /libros | Registrar libro |
| PATCH | /libros/:id/disponibilidad | Actualizar disponibilidad |

### Microservicio de Préstamos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | / | Verificar funcionamiento |
| GET | /prestamos | Consultar préstamos |
| POST | /prestamos | Registrar préstamo |

## 10. Códigos de respuesta HTTP

| Código | Descripción |
|---|---|
| 200 OK | Solicitud procesada correctamente |
| 201 Created | Registro creado correctamente |
| 400 Bad Request | Datos incorrectos o incompletos |
| 404 Not Found | Recurso no encontrado |
| 409 Conflict | Registro duplicado o libro no disponible |
| 500 Internal Server Error | Error interno del servidor |

## 11. Pruebas realizadas

### Pruebas mediante Postman

| Prueba | Respuesta obtenida |
|---|---|
| Registrar usuario | 201 Created |
| Registrar usuario duplicado | 409 Conflict |
| Consultar usuario existente | 200 OK |
| Consultar usuario inexistente | 404 Not Found |
| Registrar libro | 201 Created |
| Registrar ISBN duplicado | 409 Conflict |
| Consultar libro existente | 200 OK |
| Actualizar disponibilidad | 200 OK |
| Solicitar libro no disponible | 409 Conflict |
| Registrar préstamo con usuario inexistente | 404 Not Found |
| Registrar préstamo con libro inexistente | 404 Not Found |
| Registrar préstamo válido | 201 Created |
| Intentar prestar nuevamente el mismo libro | 409 Conflict |
| Consultar préstamos | 200 OK |

### Pruebas mediante el frontend

- Conexión de los tres microservicios: exitosa.
- Registro de usuarios: exitoso.
- Registro de libros: exitoso.
- Filtros de disponibilidad: exitosos.
- Búsqueda de libros: exitosa.
- Registro de préstamos: exitoso.
- Actualización de indicadores: exitosa.
- Consulta del historial: exitosa.
- Búsqueda de préstamos: exitosa.

Los resultados obtenidos permitieron comprobar la comunicación
entre el frontend, los microservicios y sus respectivas bases de datos.

## 12. Seguridad y validaciones

El sistema incorpora las siguientes medidas:

- Validación de campos obligatorios.
- Restricciones de registros duplicados.
- Validación de existencia de usuarios y libros.
- Control de disponibilidad antes de realizar préstamos.
- Manejo de respuestas y errores HTTP.
- Uso de variables de entorno para la configuración.
- Exclusión de archivos .env y node_modules del repositorio.

La aplicación está destinada a un entorno local académico.
Para utilizarla en producción sería necesario incorporar
autenticación, autorización, HTTPS y otras medidas de seguridad.

## 13. Información académica

- Facultad: Ciencias Informáticas.
- Carrera: Ingeniería en Tecnologías de la Información.
- Asignatura: Desarrollo de Aplicaciones Web.
- Unidad: 3.
- Actividad: 6.
- Proyecto: BiblioWeb.
- Año: 2026.

## 14. Integrantes
El desarrollo de BiblioWeb se organizó mediante la
distribución de responsabilidades entre los integrantes
del grupo, considerando las diferentes etapas del proyecto.

| Integrante | Responsabilidad asignada |
|---|---|
| Ruiz Pastas Celeste Maribel | Desarrollo e integración de los microservicios, implementación del frontend y publicación del proyecto en GitHub. |
| Laje Coello Vanessa Paola | Investigación, planificación y definición de los requerimientos del sistema. |
| Montaño Angulo John Diego | Diseño de las bases de datos y elaboración de los scripts SQL. |
| Vinces Chavez Angel Paul | Funcionalidades de registro y consulta de usuarios y libros, y validación de datos. |
| Bailon Loor Miguel Ángel | Lógica de préstamos, comunicación entre microservicios y control de disponibilidad de libros. |
| Cuenca Vergara Kenneth Dustin | Pruebas funcionales con Postman, verificación de resultados y documentación técnica. |

## 15. Conclusión

El desarrollo de BiblioWeb permitió aplicar los conocimientos
sobre servicios web y arquitectura de microservicios en una
solución práctica para la gestión bibliotecaria.

Las pruebas realizadas demostraron que los tres microservicios
pueden trabajar de manera independiente y comunicarse entre sí
para completar operaciones como el registro de préstamos.

Asimismo, la interfaz web facilita la administración de la
información mediante un diseño organizado y sencillo de utilizar.

---

BiblioWeb | Proyecto académico | 2026
